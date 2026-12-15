// Aba Clientes do painel (somente administradoras): seletor "Ordenar por" e marcação de clientes inativas
// (sem nenhuma movimentação há mais de 6 meses), com a aba "Inativas".
// Mesmo ponto de extensão de fichaDados/painelBotox: altera o código do cofre depois de aberto, antes de rodar.
// Se o painel mudar e algum trecho não for encontrado, nada é alterado (o painel continua como antes).

const extra = String.raw`
/* ---- Clientes: ordenação e inativas (6 meses sem movimentação) ---- */
var clCache=null,clCacheT=0;
function clUlt(){
  if(clCache&&Date.now()-clCacheT<1500)return clCache;
  const u={};const v=(cli,d)=>{if(cli&&d&&d<=T&&(!u[cli]||d>u[cli]))u[cli]=d};
  for(const k of ['caixa','agenda','conta','pend','vendas'])for(const x of (S[k]||[]))v(x.cli,x.data);
  for(const p of (S.pacotes||[])){v(p.cli,p.data);for(const d of (p.datas||[]))v(p.cli,d)}
  const d=new Date(T+'T12:00:00');d.setMonth(d.getMonth()-6);
  clCache={u,corte:ymd(d)};clCacheT=Date.now();return clCache;
}
function clInat(id){const c=clUlt();return !c.u[id]||c.u[id]<c.corte}
function clInatN(){return S.clientes.filter(c=>clInat(c.id)).length}
function clTag(id){
  if(!clInat(id))return '';
  const d=clUlt().u[id];
  if(!d)return ' <span class="chip" title="Nenhuma movimentação registrada">Inativa</span>';
  const m=Math.floor((new Date(T)-new Date(d))/2629746e3);
  return ' <span class="chip" title="Última movimentação em '+fd(d)+'">Inativa há '+m+' meses</span>';
}
function clSel(){
  const o=[['','Maiores gastos'],['nome','Nome (A a Z)'],['novas','Cadastro mais recente'],['ult','Última visita'],['aberto','Maior valor em aberto'],['visitas','Mais visitas'],['sumidas','Há mais tempo sem vir']];
  return '<label style="display:flex;align-items:center;gap:6px;font-size:13px">Ordenar por <select id="clOrd" style="width:auto">'+
    o.map(([k,n])=>'<option value="'+k+'"'+((ui.clOrd||'')===k?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';
}
function clOrd(st){
  const k=ui.clOrd||'',nm=(a,b)=>(a.nome||'').localeCompare(b.nome||'','pt-BR');
  if(k==='nome')return nm;
  if(k==='novas'){const ix=new Map(S.clientes.map((c,i)=>[c.id,i]));return (a,b)=>ix.get(b.id)-ix.get(a.id)}
  if(k==='ult')return (a,b)=>(st[b.id].ult||'').localeCompare(st[a.id].ult||'')||nm(a,b);
  if(k==='aberto')return (a,b)=>st[b.id].ab-st[a.id].ab||nm(a,b);
  if(k==='visitas')return (a,b)=>st[b.id].n-st[a.id].n||nm(a,b);
  if(k==='sumidas'){const u=clUlt().u;return (a,b)=>(u[a.id]||'').localeCompare(u[b.id]||'')||nm(a,b)}
  return (a,b)=>ui.cf==='deve'?st[b.id].ab-st[a.id].ab:st[b.id].tot-st[a.id].tot;
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='clOrd'){ui.clOrd=e.target.value;render()}});
`;

const trocas: [string, string][] = [
  [
    "cs.sort((a,b)=>ui.cf==='deve'?st[b.id].ab-st[a.id].ab:st[b.id].tot-st[a.id].tot);",
    "cs.sort(clOrd(st));",
  ],
  [
    "if(ui.cf==='pac')cs=cs.filter(c=>S.pacotes.some(p=>p.cli===c.id&&p.usadas<p.total));",
    "if(ui.cf==='pac')cs=cs.filter(c=>S.pacotes.some(p=>p.cli===c.id&&p.usadas<p.total));if(ui.cf==='inat')cs=cs.filter(c=>clInat(c.id));",
  ],
  [
    "['pac','Com pacote em andamento']].map(([k,n])=>`<button data-act=\"cf\" data-k=\"${k}\" class=\"${ui.cf===k?'on':''}\">${n}</button>`).join('')}</div>",
    "['pac','Com pacote em andamento'],['inat','Inativas ('+clInatN()+')']].map(([k,n])=>`<button data-act=\"cf\" data-k=\"${k}\" class=\"${ui.cf===k?'on':''}\">${n}</button>`).join('')}</div><div class=\"row\" style=\"margin:8px 0;justify-content:flex-end\">${clSel()}</div>",
  ],
  [
    '<td><b>${esc(c.nome)}</b></td><td class="num">${i.n}</td>',
    '<td><b>${esc(c.nome)}</b>${clTag(c.id)}</td><td class="num">${i.n}</td>',
  ],
];

const js = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

export function incluirClientes(html: string): string {
  const alvo = "fichaDados(payload.js)";
  const inicio = "function start(payload)";
  if (html.split(alvo).length !== 2 || html.split(inicio).length !== 2) return html;
  const fn = `const clientesExtra = js => {
    if (window.CLINICA_ROLE !== 'admin') return js;
    const pares = ${js(trocas)};
    if (!pares.every(([de]) => js.includes(de))) { console.error("Versão do painel incompatível com a ordenação de clientes"); return js; }
    for (const [de, para] of pares) js = js.split(de).join(para);
    const fim = js.lastIndexOf('}');
    return js.slice(0, fim) + ${js(extra)} + js.slice(fim);
  };
  `;
  return html.replace(inicio, () => fn + inicio).replace(alvo, () => "clientesExtra(" + alvo + ")");
}
