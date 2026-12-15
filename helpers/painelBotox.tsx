// O painel v46 monta seu script após o login. Segue o mesmo ponto de extensão de fichaDados.
// Os seletores do cadastro e o menu são alterados juntos, somente na versão compatível.
const aba = String.raw`
/* Clientes de Botox. Usa o mesmo estado, navegação e sincronização do LED Day. */
function bxCampo(c) {
  if (window.CLINICA_ROLE === 'func') return '';
  return '<label>Nível · plano de Botox<select id="bxCadastro">'+bxOpcoes(c.nivelBotox)+'</select></label>'+
    '<small class="mut">Selecione um nível apenas para confirmar um plano de Botox. Automático usa o histórico.</small>';
}
function bxOpcoes(n) {
  return ['', 'VIP', 'Premium'].map(k=>'<option value="'+k+'" '+(n===k?'selected':'')+'>'+(k||'Automático')+'</option>').join('');
}
function bxNivel(c,v) {
  if (v==='VIP'||v==='Premium') c.nivelBotox=v;
  else delete c.nivelBotox;
  return c;
}
if (window.CLINICA_ROLE !== 'func') {
  const niveis=['VIP','Premium'];
  const precos=()=>S.precosBotox||{};
  const rotulo=k=>precos()[k]?brl(precos()[k]):'Preço a definir';
    const ehBotox=t=>/\b(botox|toxina botulinica)\b/.test(t)&&!/\b(capilar|cabelo|shampoo|mascara|cancelado|cancelada|estorno)\b/.test(t);
  function listar(){
    const porId=new Map(), servicos=new Map(S.servs.map(s=>[s.id,s.nome]));

    const retorno=t=>/\b(retorno|revisao|retoque)\b/.test(t);
    function registrar(x,texto,ultima='',proxima='',pacote=false){
      const t=norm(texto);
      if (!x.cli||!ehBotox(t)) return;
      let r=porId.get(x.cli);
      if(!r) porId.set(x.cli,r={ultima:'',proxima:'',dataPlano:''});
      if(ultima && ultima<=T && ultima>r.ultima && !retorno(t)) r.ultima=ultima;
      if(proxima && proxima>=T && (!r.proxima||proxima<r.proxima)) r.proxima=proxima;
      let plano=/\bvip\b/.test(t)?'VIP':/\bpremium\b/.test(t)?'Premium':'';
      let motivo='Plano no histórico';
      if(!plano && pacote && x.valor>0) {
        plano=niveis.find(k=>precos()[k]===original(x)/100);
        motivo='Valor do pacote';
      }
      const d=x.data||'';
      if(plano && (!r.plano||d>r.dataPlano||(d===r.dataPlano&&plano==='VIP'))) {
        Object.assign(r,{plano,motivo,dataPlano:d});
      }
    }
    for(const a of S.agenda){
      if(a.led||a.prof==='led') continue;
      const t=[servicos.get(a.serv),a.desc].join(' ');
      if(a.status==='concluido'&&a.data<=T) registrar(a,t,a.data);
      else if(['confirmado','agendado'].includes(a.status)&&a.data>=T) registrar(a,t,'',a.data);
    }
    for(const p of S.pacotes){
      const t=servicos.get(p.serv)||'';
      if(!ehBotox(norm(t)) && !ehBotox(norm(p.obs))) continue;
      const datas=(p.datas||[]).filter(Boolean).slice().sort();
      registrar(p,t+' '+(p.bxPlano||p.obs||''),datas.filter(d=>d<=T).pop(),datas.find(d=>d>T),true);
    }
    for(const x of S.caixa){
      if(x.tipo!=='entrada'||x.cat==='LED Day'||x.cat==='Produtos'||x.data>T) continue;
      registrar(x,[servicos.get(x.serv),x.s,x.desc].join(' '));
    }
    for(const x of S.conta){
      if(x.valor<0||x.data>T) continue;
      registrar(x,x.desc,x.valor===0&&String(x.id).startsWith('fx')?x.data:'');
    }
    const lista=[];
    for(const c of S.clientes){
      const r=porId.get(c.id), manual=niveis.includes(c.nivelBotox);
      if(!r&&!manual) continue;
      lista.push({c,ultima:r?.ultima||'',proxima:r?.proxima||'',
        nivel:manual?c.nivelBotox:r.plano||'Premium',
        motivo:manual?'Cadastro':r.motivo||'Automático · sem plano identificado'});
    }
    return lista;
  }
  function linha({c,ultima,proxima,nivel,motivo}){
    const nome=esc(c.nome), id=esc(c.id);
    return '<tr><td><a href="#" style="color:inherit;font-weight:600" data-bxs="abrir" data-id="'+id+'">'+nome+'</a><br><span class="mut">'+esc(c.tel||'Sem telefone')+'</span><br>'+botao('abrir',c.id,'Sessões','s')+'</td>'+
      '<td data-label="Última aplicação">'+(ultima?esc(fd(ultima)):'Sem registro')+'</td>'+
      '<td data-label="Próxima / retorno">'+(proxima?esc(fd(proxima)):'Sem previsão')+'</td>'+
      '<td><span class="chip '+(nivel==='VIP'?'acc':'')+'">'+nivel+'</span><br><small class="mut">'+motivo+'</small></td>'+
      '<td><select aria-label="Nível de '+nome+'" data-bx-nivel="'+id+'">'+bxOpcoes(c.nivelBotox)+'</select></td></tr>';
  }
  function secoes(){
    const q=norm(ui.bxBusca), ordem=ui.bxAsc?1:-1;
    const lista=listar().sort((a,b)=>Number(!a.ultima)-Number(!b.ultima)||ordem*a.ultima.localeCompare(b.ultima)||a.c.nome.localeCompare(b.c.nome,'pt-BR'));
    return niveis.map(k=>{
      const grupo=lista.filter(r=>r.nivel===k), vis=grupo.filter(r=>norm(r.c.nome).includes(q));
      const cont=(q?vis.length+' de ':'')+grupo.length;
      return '<section class="card" style="margin-top:14px;'+(k==='VIP'?'border-top:3px solid var(--acc)':'')+'">'+
        '<div class="row" style="justify-content:space-between"><h2>'+k+' <span class="chip acc">'+cont+'</span></h2><b>'+rotulo(k)+'</b></div>'+
        (vis.length?'<div class="scroll"><table><thead><tr><th>Cliente e telefone</th><th>Última aplicação</th><th>Próxima aplicação / retorno</th><th>Nível</th><th>Classificar</th></tr></thead><tbody>'+
        vis.map(linha).join('')+'</tbody></table></div>':'<p class="mut">'+(q?'Nenhum resultado para esta busca.':'Nenhum cliente '+k+' de Botox.')+'</p>')+'</section>';
    }).join('');
  }
  R.botox=()=>head('Clientes de Botox','VIP é o plano de maior valor. Premium é o plano de entrada.',
    '<button class="btn p" data-bx-precos>Preços dos planos</button>')+
    '<style>#bxLista select{width:auto;max-width:100%}#bxLista td{overflow-wrap:anywhere}'+
    '@media(max-width:780px){#bxLista thead{display:none}#bxLista :is(table,tbody,tr,td){display:block;min-width:0;width:100%;white-space:normal;text-align:left}#bxLista td{border:0;padding:5px 0}#bxLista tr{border-top:1px solid var(--line);padding:10px 0}#bxLista td[data-label]:before{content:attr(data-label);color:var(--mut);margin-right:12px}#bxLista select{width:100%}}</style>'+
    '<div class="g2"><label>Buscar por nome<input type="search" id="bxBusca" placeholder="Nome do cliente" value="'+esc(ui.bxBusca||'')+'"></label>'+
    '<label>Última aplicação<select id="bxOrdem"><option value="desc">Mais recentes primeiro</option><option value="asc" '+(ui.bxAsc?'selected':'')+'>Mais antigas primeiro</option></select></label></div>'+
    '<div id="bxLista">'+secoes()+'</div><p class="note">Automático usa o último plano identificado pelo nome ou pelo valor exato do pacote de Botox. Sem identificação, o nível é Premium. A escolha manual prevalece. Pagamentos não contam como aplicações.</p>';
  function atualizar(){
    const el=document.getElementById('bxLista');
    if(el) el.innerHTML=secoes();
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='bxBusca'){ui.bxBusca=e.target.value;atualizar()}
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='bxOrdem'){ui.bxAsc=el.value==='asc';atualizar()}
    if(el.dataset.bxNivel){
      const c=S.clientes.find(x=>String(x.id)===el.dataset.bxNivel);
      if(!c)return;
      bxNivel(c,el.value);save();atualizar();toast('Classificação de Botox atualizada');
    }
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('[data-bx-precos]'))return;
    openM('<div class="mh"><h2>Preços dos planos de Botox</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>'+
      '<form id="fBxPrecos">'+niveis.map(k=>'<label>'+k+' (R$)<input id="bx'+k+'" inputmode="decimal" required placeholder="0,00" value="'+esc(String(precos()[k]||'').replace('.',','))+'"></label>').join('')+
      '<p class="mut">O VIP deve custar mais que o Premium. Estes valores identificam pacotes no modo automático. Não alteram preços avulsos nem cobranças.</p><div class="err" role="alert" id="bxErro"></div><button class="btn p">Salvar preços</button></form>');
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='fBxPrecos')return;
    e.preventDefault();
    const [VIP,Premium]=niveis.map(k=>{
      const v=val('bx'+k).trim();
      return /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:[.,]\d{1,2})?$/.test(v)?num(v):0;
    });
    if(!(Number.isFinite(VIP)&&VIP>Premium&&Premium>0)){
      document.getElementById('bxErro').textContent='Informe dois preços positivos. VIP precisa ser mais caro que Premium.';return;
    }
    S.precosBotox={VIP,Premium};closeM();save();render();toast('Preços dos planos atualizados');
  });

  // Preços em centavos, vinculados ao número da sessão no pacote.
  const cents=v=>Math.round(Number(v)*100);
  const reais=v=>brl(v/100);
  const decimal=v=>(v/100).toFixed(2).replace('.',',');
  function lerPreco(v){
    return /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:[.,]\d{1,2})?$/.test(v.trim())?cents(num(v)):NaN;
  }
  const botoxPac=p=>ehBotox(norm(SV(p.serv).nome))||ehBotox(norm(p.obs));
  const original=p=>p.bxSess?.base??cents(p.valor);
  const tarifa=(base,n,i)=>Math.floor(base/n)+(i<base%n?1:0);
  const botao=(acao,id,titulo,prim='')=>'<button type="button" class="btn '+prim+'" data-bxs="'+acao+'" data-id="'+esc(id)+'">'+titulo+'</button>';
  const cabecalho=(c,t)=>'<div class="mh"><div><h2>'+t+'</h2><p class="sub">'+esc(c.nome)+'</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>';
  function sessoes(id){
    const c=C(id), r=listar().find(r=>r.c.id===id);
    if(!r)return;
    const pacotes=S.pacotes.filter(p=>p.cli===id&&botoxPac(p)).reverse();
    const agenda=S.agenda.filter(a=>a.cli===id&&!a.pac&&!a.led&&['agendado','confirmado'].includes(a.status)&&ehBotox(norm(SV(a.serv).nome+' '+(a.desc||''))));
    openM(cabecalho(c,'Sessões de Botox')+
      '<div class="row"><span class="chip acc">'+r.nivel+'</span>'+botao('novo',id,'Novo plano','p')+botao('ficha',id,'Ficha do cliente')+'</div>'+
      '<h2 style="margin-top:18px">Planos</h2>'+
      (pacotes.map(p=>'<div class="card" style="margin:10px 0"><b>'+esc(SV(p.serv).nome)+' · '+esc(fd(p.data))+'</b>'+
        '<p class="sub">'+(+p.usadas||0)+' de '+(+p.total)+' feitas · Venda '+brl(p.valor)+'</p>'+
        (p.bxSess?'<p>Original '+reais(p.bxSess.base)+' · Com desconto <b>'+reais(p.bxSess.liquido)+'</b></p>':'')+
        '<div class="row">'+botao('editar',p.id,'Preços por sessão','p s')+botao('datas',p.id,'Sessões e datas','s')+'</div></div>').join('')||
        '<p class="mut">Nenhum pacote registrado. Use Novo plano para definir as sessões e os descontos antes de vender.</p>')+
      (agenda.length?'<h2>Horários sem vínculo com pacote</h2><ul class="list">'+agenda.map(a=>'<li><span>'+esc(fd(a.data))+' · '+esc(a.hora)+'<br>'+esc(SV(a.serv).nome)+' · '+brl(a.bxFinal??precoDe(SV(a.serv),a.data).v)+'</span>'+botao('avulsa',a.id,'Preço avulso','s')+'</li>').join('')+'</ul>':''));
  }
  function novoPlano(id){
    const r=listar().find(x=>x.c.id===id), serv=S.servs.filter(s=>ehBotox(norm(s.nome))&&!/retorno|revisao/.test(norm(s.nome)));
    if(!serv.length){toast('Cadastre o procedimento de Botox primeiro');return}
    const valor=precos()[r.nivel];
    openM(cabecalho(r.c,'Novo plano · '+r.nivel)+'<form id="bxMontar" data-id="'+esc(id)+'">'+
      '<label>Procedimento<select id="bxServ">'+serv.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.nome)+'</option>').join('')+'</select></label>'+
      '<div class="g2"><label>Sessões<input id="bxQt" type="number" required min="1" max="99"></label>'+
      '<label>Total sem desconto (R$)<input id="bxBase" inputmode="decimal" required value="'+(valor?decimal(cents(valor)):'')+'"></label></div>'+
      '<p class="mut">O total será dividido entre as sessões. Você escolhe quais terão desconto na próxima etapa.</p>'+
      '<div class="err" id="bxFalha"></div><div class="row"><button class="btn p">Definir preços</button>'+botao('abrir',id,'Voltar')+'</div></form>');
  }
  function precificar(p,modo){
    const venda=modo==='venda', av=modo==='avulsa', n=+p.total, base=original(p);
    if(!Number.isSafeInteger(base)||!Number.isInteger(n)||n<1||base<n){toast('Confira o valor e a quantidade de sessões primeiro');return}
    const datas=(p.datas||[]).slice().sort(), feitas=+p.usadas||0, planos=venda||av?[]:pxPlan(p);
    const linhas=Array.from({length:n},(_,i)=>{
      const normal=tarifa(base,n,i), salvo=p.bxSess?.finais?.[i], feita=i<feitas, a=planos[i-feitas];
      const estado=av?fd(p.data):feita?'Feita '+fd(datas[i]):a?'Agendada · '+fd(a.data):'Sem data';
      const valor=salvo!=null&&salvo<normal?salvo:normal;
      return '<li style="flex-wrap:wrap;gap:8px"><span><b>Sessão '+(i+1)+'</b> · '+reais(normal)+'<br><small class="mut">'+esc(estado)+'</small></span>'+
        '<div style="max-width:100%;width:160px"><label class="ck2"><input type="checkbox" data-bx-check="'+i+'" '+(valor<normal?'checked ':'')+(feita?'disabled':'')+'> Desconto</label>'+
        '<input aria-label="Preço final da sessão '+(i+1)+' em reais" inputmode="decimal" data-bx-preco="'+i+'" value="'+decimal(valor)+'" '+(feita?'readonly ':'')+(valor===normal?'disabled':'')+'></div></li>';
    }).join('');
    openM(cabecalho(C(p.cli),av?'Preço avulso':'Preços por sessão')+
      '<form id="'+(venda?'fPac':'bxEditar')+'" data-bx-form data-id="'+esc(p.cli)+'">'+
      '<p class="sub">Marque Desconto e digite o preço final em reais. Desmarque para restaurar o preço original.</p>'+
      (av?'':'<p class="mut">O desconto acompanha o número da sessão, mesmo se a data mudar.</p>')+
      '<ul class="list">'+linhas+'</ul><div class="card" id="bxResumo" aria-live="polite"></div>'+
      (venda?'<input type="hidden" id="pkCS" value="'+esc(p.serv)+'"><input type="hidden" id="pkCN" value="'+n+'"><input type="hidden" id="pkCV">'+
        '<label>Forma de pagamento<select id="pkForma"><option value="" selected disabled>Escolha</option>'+FORMAS.map(k=>'<option>'+esc(k)+'</option>').join('')+'</select></label><div class="err" id="pkErr"></div>':
        '<p class="note">'+(av?'O preço será sugerido na conclusão pela agenda. Se usar pacote, não haverá nova cobrança.':'Venda registrada por '+brl(p.valor)+'. Estes ajustes ficam no plano e não alteram caixa, crediário ou pagamentos anteriores. As sessões feitas estão bloqueadas.')+'</p>')+
      '<div class="err" role="alert" id="bxFalha"></div><div class="row"><button class="btn p" id="bxSalvar">'+(venda?'Vender plano':'Salvar preços')+'</button>'+botao('abrir',p.cli,'Voltar')+'</div></form>');
    const f=document.querySelector('[data-bx-form]'), checks=[...f.querySelectorAll('[data-bx-check]')], campos=[...f.querySelectorAll('[data-bx-preco]')];
    function calcular(){
      const finais={}, erro=document.getElementById('bxFalha');
      let liquido=base, mensagem='';
      checks.forEach((el,i)=>{
        const normal=tarifa(base,n,i), input=campos[i];
        input.disabled=!el.checked;
        if(!el.checked){input.value=decimal(normal);return}
        const v=lerPreco(input.value);
        if(!(v>=0&&v<normal)){mensagem='Sessão '+(i+1)+' · informe um preço de zero até '+reais(normal-1)+'.';return}
        finais[i]=v;liquido-=normal-v;
      });
      if(!liquido&&!av)mensagem='O total do plano precisa ser positivo.';
      erro.textContent=mensagem;
      document.getElementById('bxResumo').innerHTML='Original '+reais(base)+(mensagem?'':' · Desconto '+reais(base-liquido)+'<br><b>Total '+reais(liquido)+'</b>');
      document.getElementById('bxSalvar').disabled=!!mensagem;
      if(venda)document.getElementById('pkCV').value=decimal(liquido);
      return mensagem?null:{base,liquido,finais};
    }
    f.oninput=calcular;f.onchange=calcular;calcular();
    f.bxConfirmar=()=>{
      const valores=calcular();if(!valores)return false;
      if(venda){
        if(!val('pkForma')){document.getElementById('bxFalha').textContent='Escolha a forma de pagamento.';return false}
        f.bxValores=valores;f.bxPlano=p.plano;return true;
      }
      if(av){
        const a=S.agenda.find(x=>x.id===p.id);
        if(!a||!['confirmado','agendado'].includes(a.status))return false;
        if(valores.finais[0]!=null)a.bxFinal=valores.liquido/100;else delete a.bxFinal;
      }else p.bxSess=valores;
      save();render();sessoes(p.cli);toast('Preços atualizados');return false;
    };
  }

  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-bxs]');if(!b)return;
    e.preventDefault();
    const id=b.dataset.id, k=b.dataset.bxs;
    if(k==='abrir')sessoes(id);
    if(k==='ficha')verCli(id);
    if(k==='novo')novoPlano(id);
    if(k==='datas')pxSess(id);
    if(k==='editar')precificar(pxPac(id),'pacote');
    if(k==='avulsa'){
      const a=S.agenda.find(a=>a.id===id), v=precoDe(SV(a.serv),a.data).v;
      precificar({...a,valor:v,total:1,bxSess:{base:cents(v),finais:a.bxFinal==null?{}:{0:cents(a.bxFinal)}}},'avulsa');
    }
  });
  document.addEventListener('submit',e=>{
    const f=e.target;
    if(f.id==='bxMontar'){
      e.preventDefault();e.stopImmediatePropagation();
      const base=lerPreco(val('bxBase')),total=Number(val('bxQt')),cli=f.dataset.id;
      if(!Number.isSafeInteger(base)||base<total){document.getElementById('bxFalha').textContent='Confira o preço do plano.';return}
      precificar({cli,serv:val('bxServ'),total,valor:base/100,plano:listar().find(r=>r.c.id===cli).nivel},'venda');
    }else if(f.bxConfirmar&&!f.bxConfirmar()){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  const abrirFicha=verCli;
  verCli=function(id){
    abrirFicha(id);
    const ag=md.querySelector('[data-act="novoAgCli"]');
    if(ag&&listar().some(r=>r.c.id===id)){
      ag.insertAdjacentHTML('afterend',botao('abrir',id,'Sessões de Botox','s'));
    }
  };
  const abrirAgenda=verAg;
  verAg=function(id){
    abrirAgenda(id);
    const a=S.agenda.find(x=>x.id===id), campo=document.getElementById('cVal');
    if(!campo||a?.bxFinal==null||!ehBotox(norm(SV(a.serv).nome+' '+(a.desc||''))))return;
    const pac=document.getElementById('cPac');
    if(!pac?.checked)campo.value=a.bxFinal;
    if(pac)pac.addEventListener('change',()=>queueMicrotask(()=>{if(!pac.checked)campo.value=a.bxFinal}));
  };
}
`;

const ajustes = [
  ["['led','LED Day'],['procedimentos'","['led','LED Day'],['botox','Botox'],['procedimentos'"],
  ["id=\"ncCpf\" inputmode=\"numeric\"></label></div><button class=\"btn p\">Cadastrar</button></form>`);","id=\"ncCpf\" inputmode=\"numeric\"></label></div>${bxCampo({})}<button class=\"btn p\">Cadastrar</button></form>`);"],
  ["S.clientes.push({id:uid(),nome:val('ncNome'),tel:val('ncTel'),cpf:val('ncCpf')})","S.clientes.push(bxNivel({id:uid(),nome:val('ncNome'),tel:val('ncTel'),cpf:val('ncCpf')},val('bxCadastro')))"],
  ["<label>Observações da cliente<textarea id=\"v43CObs\"","${bxCampo(c)}<label>Observações da cliente<textarea id=\"v43CObs\""],
  ["const obs=val('v43CObs').trim();","bxNivel(c,val('bxCadastro'));const obs=val('v43CObs').trim();"],
  ["S.pacotes.push(p);","if(f.bxValores){p.bxSess=f.bxValores;p.bxPlano=f.bxPlano}S.pacotes.push(p);"],
  ["(async()=>{", aba + "\n(async()=>{"],
];

export function incluirBotox(html: string): string {
  const inicio = "s.textContent = fichaDados(payload.js);";
  const bloco = `{
    let js = fichaDados(payload.js);
    if (window.CLINICA_ROLE === 'admin') {
      const pares = ${JSON.stringify(ajustes).replace(/</g, "\\u003c")};
      if (pares.every(([de]) => js.split(de).length === 2)) {
        for (const [de, para] of pares) js = js.replace(de, () => para);
      } else {
        console.error("Versão do painel incompatível com a aba Botox");
      }
    }
    s.textContent = js;
  }`;
  return html.replace(inicio, () => bloco);
}
