// Extensão do painel v46. Os trechos só são aplicados em conjunto após abrir o cofre.
const vendas = String.raw`
// Valores monetários do carrinho e da gaveta em centavos.
function vCent(v){return Math.round((Number(v)+Number.EPSILON)*100)}
function vLer(v){
  const t=String(v??'').trim();
  if(!/^(?:\d{1,9}|\d{1,3}(?:\.\d{3}){1,2})(?:[.,]\d\d?)?$/.test(t))return NaN;
  return vCent(num(t));
}
function vFmt(v){return brl(v/100)}
function vDecimal(v){return (v/100).toFixed(2).replace('.',',')}
function vBruto(i){return vCent(i.preco)*i.qtd}
function vDesconto(i){
  if(!i.red)return 0;
  const n=vLer(i.red);
  return i.percentual?Math.round(vBruto(i)*n/10000):n;
}
function vLiquido(i){return vBruto(i)-(vDesconto(i)||0)}
function vFuncionario(){
  const tipo=val('vfTipo'),q=Math.max(1,parseInt(val('vfQtd'))||1);
  if(tipo==='serv')return val('vfServ')?vCent(precoDe(SV(val('vfServ'))).v)*q:0;
  if(tipo==='prod')return val('vfProd')?vCent(P(val('vfProd')).preco)*q:0;
  return vLer(val('vfVal'))||0;
}
function vTotal(){if(EHF)return vFuncionario();return ui.cart.reduce((t,i)=>t+vLiquido(i),0)+ui.cartS.reduce((t,i)=>t+vBruto(i),0)}
function vItem(i,k){
  return '<div class="row" style="gap:6px;align-items:end;margin-top:6px">'+
    '<label style="width:100px;margin:0">Desconto<input inputmode="decimal" placeholder="0,00" data-reducao="'+k+'" value="'+esc(i.red||'')+'" aria-label="Desconto em '+esc(P(i.prod).nome)+'"></label>'+
    '<select style="width:72px" aria-label="Unidade do desconto" data-unidade="'+k+'"><option>R$</option><option '+(i.percentual?'selected':'')+'>%</option></select></div>';
}
function vLinhas(){
  const itens=[];
  // Divide apenas quando o desconto da linha não é divisível pela quantidade.
  for(const i of ui.cart){
    const valor=vLiquido(i), unit=Math.floor(valor/i.qtd), resto=valor%i.qtd;
    for(const [qtd,preco] of [[i.qtd-resto,unit],[resto,unit+1]])if(qtd){
      itens.push({prod:i.prod,qtd,preco:preco/100,lista:i.preco,custo:+P(i.prod).custo||0,dsc:(vCent(i.preco)-preco)*qtd/100});
    }
  }
  return itens;
}
function vPlanos(nome){
  const clientes=S.clientes.filter(c=>norm(c.nome)===norm(nome));
  if(!norm(nome)||!clientes.length)return '';
  if(clientes.length>1)return '<p class="err">Clientes com o mesmo nome. Confira o cadastro antes de vender.</p>';
  const c=clientes[0], ativos=S.pacotes.filter(p=>vAtivo(p,c.id));
  const nivel=['VIP','Premium'].includes(c.nivelBotox)?c.nivelBotox:'';
  return '<div class="card" style="margin:8px 0"><b>'+(ativos.length?'Planos ativos ('+ativos.length+')':'Sem pacotes ativos')+'</b>'+
    (nivel?' <span class="chip acc">Botox · '+nivel+' no cadastro</span>':'')+
    ativos.map(p=>{
      const s=SV(p.serv), t=norm(s.nome+' '+(p.obs||'')), bx=/\b(botox|toxina botulinica)\b/.test(t);
      const nivelPac=bx?(nivel||p.bxPlano||(/\bvip\b/.test(t)?'VIP':/\bpremium\b/.test(t)?'Premium':['VIP','Premium'].find(k=>S.precosBotox?.[k]>0&&S.precosBotox[k]===Number(p.valor))||'Premium')):'';
      return '<div style="margin-top:6px">'+esc(s.nome)+(nivelPac?' · '+esc(nivelPac):'')+' · <b>'+(p.total-(+p.usadas||0))+' de '+(+p.total)+' restantes</b>'+(p.ate?' · até '+esc(fd(p.ate)):'')+vOpcaoPlano(p)+'</div>';
    }).join('')+(ativos.length?'<small class="mut">A cobrança não consome sessões. Registre a sessão na agenda.</small>':'')+'</div>';
}
function vServico(){
  return '<div class="row" style="align-items:end;margin-top:10px"><label style="flex:1 1 190px;margin:0">Serviço<input id="vsNome" maxlength="120" list="vCatalogo" placeholder="Digite o serviço" autocomplete="off"></label>'+
    '<datalist id="vCatalogo">'+S.servs.filter(s=>s.cat!=='Exames').map(s=>'<option value="'+esc(s.nome)+'">'+brl(precoDe(s).v)+'</option>').join('')+'</datalist>'+
    '<label style="width:110px;margin:0">Preço unitário<input id="vsVal" inputmode="decimal" placeholder="0,00"></label><label style="width:72px;margin:0">Qtd<input id="vsQtd" type="number" min="1" value="1"></label>'+
    '<button class="btn" type="button" data-loja-v="serv">Adicionar serviço</button></div>';
}
function vBusca(t){return S.servs.find(s=>s.cat!=='Exames'&&norm(s.nome)===norm(t))}
function vResumo(d){
  const totais={Pix:0,Cartão:0,Dinheiro:0,Crediário:0,Outros:0};
  for(const x of S.caixa){
    if(x.data!==d||x.tipo!=='entrada'&&x.cat!=='Estorno de venda')continue;
    const f=norm(x.forma), k=/credito|debito|cartao/.test(f)?'Cartão':f==='dinheiro'?'Dinheiro':f==='pix'?'Pix':f==='crediario'?'Crediário':'Outros';
    totais[k]+=vCent(x.valor)*(x.tipo==='entrada'?1:-1);
  }
  for(const x of S.conta)if(x.data===d&&(x.valor>0||x.estornoVenda))totais.Crediário+=vCent(x.valor);
  const caixa=S.conferencias||[], ultima=caixa[caixa.length-1];
  return '<style>#vResumo .kpi b{font-size:clamp(16px,2vw,24px);overflow-wrap:anywhere}#fVenda td:first-child{white-space:normal;min-width:180px}#fVenda td select{padding-inline:8px}#vResumo .kpis{margin-top:8px}@media(max-width:600px){#vResumo .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#fVenda table,#fVenda tbody,#fVenda td,#fVenda tr{display:block;width:100%;min-width:0}#fVenda thead{display:none}#fVenda tr{position:relative;border-top:1px solid var(--line);padding:8px 0}#fVenda td{padding:4px;border:0;text-align:left}#fVenda td:first-child{padding-right:34px}#fVenda td:nth-child(2):before{content:"Quantidade "}#fVenda td:nth-child(3):before{content:"Subtotal "}#fVenda td:last-child{position:absolute;right:0;top:8px;width:auto}}</style><section id="vResumo" style="margin-bottom:14px"><div class="card" style="margin-bottom:12px;border-top:3px solid var(--acc)">'+
    '<div class="row" style="justify-content:space-between"><div><span class="mut">Caixa físico · saldo atual</span><h2 style="font-size:26px;margin:4px 0">'+vFmt(vSaldo())+'</h2></div><button type="button" class="btn" data-loja-v="caixa">Conferir e ajustar</button></div>'+
    '<small class="mut">'+(ultima?'Última conferência em '+esc(fd(ultima.data))+' às '+esc(ultima.hora):'Sem conferência. Estimativa pelos movimentos em dinheiro de hoje.')+'</small></div>'+
    '<div class="row" style="justify-content:space-between"><h2>Recebimentos do dia</h2><input style="width:auto" aria-label="Dia dos recebimentos" type="date" id="vDia" value="'+esc(d)+'"></div>'+
    '<div class="kpis">'+Object.entries(totais).filter(([k,v])=>k!=='Outros'||v).map(([k,v])=>'<div class="kpi"><span>'+k+'</span><b>'+vFmt(v)+'</b><span>'+({Cartão:'Crédito e débito',Dinheiro:'Recebido em espécie',Crediário:'Lançado a receber',Pix:'Recebido via Pix',Outros:'Outras entradas'}[k])+'</span></div>').join('')+'</div></section>';
}
function vDinheiro(desde){
  return S.caixa.reduce((s,c)=>c.data>=desde&&c.data<=T&&norm(c.forma)==='dinheiro'?s+vCent(c.valor)*(c.tipo==='saida'?-1:1):s,0);
}
function vSaldo(){
  const c=(S.conferencias||[]).at(-1);
  return c?c.contado+vDinheiro(c.data)-c.movimentos:vDinheiro(T);
}
function vConferir(){
  openM('<div class="mh"><h2>Caixa físico</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>'+
    '<form id="vContar"><p>Saldo calculado <b>'+vFmt(vSaldo())+'</b></p><label>Dinheiro contado (R$)<input id="vReal" inputmode="decimal" required placeholder="0,00"></label>'+
    '<label>Motivo<input id="vMotivo" maxlength="120" required placeholder="Abertura, retirada, troco ou conferência"></label><p class="mut">O ajuste não altera vendas nem receitas.</p><div class="err" id="vErroCaixa"></div><button class="btn p">Salvar saldo</button></form>'+
    '<h2 style="margin-top:18px">Últimas conferências</h2><ul class="list">'+(S.conferencias||[]).slice(-10).reverse().map(c=>'<li><span>'+esc(fd(c.data))+' · '+esc(c.hora)+'<br>'+esc(c.motivo)+'</span><span>'+vFmt(c.contado)+'<br>Diferença '+vFmt(c.contado-c.antes)+'</span></li>').join('')+'</ul>');
}

function vAtivo(p,id){
  return p.cli===id&&+p.total>(+p.usadas||0)&&(!p.ate||p.ate>=T)&&(!p.data||p.data<=T)&&!p.cancelado&&p.status!=='cancelado';
}
// Vendas antigas não tinham ID do pacote. Só associa uma venda pelo histórico
// se cliente, dia, descrição, preço e pacote forem inequívocos.
function vContaPlano(p){
  const pessoa=C(p.cli), nome=SV(p.serv).nome, total=vCent(p.valor)||0;
  const chave='pacote '+norm(nome);
  const igual=x=>x.cli===p.cli&&x.data===p.data&&vCent(x.valor)===total;
  const unico=p.data&&S.pacotes.filter(x=>igual(x)&&x.serv===p.serv).length===1;
  function bate(x,conta){
    if(x.pacoteId)return x.pacoteId===p.id;
    if(!unico||!igual(x))return false;
    const desc=norm(x.desc);
    return conta?desc===chave+', '+p.total+' sessoes':desc===norm(pessoa.nome)+', '+chave||desc===chave;
  }
  const titulos=S.conta.filter(x=>x.valor>0&&bate(x,true));
  const entradas=S.caixa.filter(x=>x.tipo==='entrada'&&bate(x,false));
  // O abatimento é guardado uma única vez, mesmo quando há mais de uma forma de pagamento.
  const recebido=entradas.reduce((s,x)=>s+vCent(x.valor)+(x.descontoPlanoCent||0),0);
  const aberto=Math.max(0,vCent(saldo(p.cli)));
  const credito=titulos.length===1;
  const ambigua=titulos.length>1||credito&&entradas.some(x=>!x.recebePlano);
  const origem=entradas.some(x=>!x.recebePlano);
  const valor=credito?vCent(titulos[0].valor):origem?total:(p.bxSess?.liquido??total);
  const pago=credito?-S.conta.filter(x=>x.pacoteId===p.id&&x.valor<0).reduce((s,x)=>s+vCent(x.valor),0):recebido;
  const pendente=Math.max(0,valor-pago);
  const limite=credito?Math.min(aberto,pendente):pendente;
  const revisar=!credito||S.conta.some(x=>x.cli===p.cli&&x.valor<0&&!x.pacoteId&&(!p.data||x.data>=p.data));
  return {credito,limite,valor,pago,revisar,ambigua};
}
function vOpcaoPlano(p){
  if(EHF)return '';
  const r=vContaPlano(p);
  if(r.ambigua)return '<p class="mut">Confira os lançamentos na ficha antes de cobrar.</p>';
  if(!r.valor)return '<p class="mut">Plano sem valor registrado.</p>';
  if(!r.limite)return ' <span class="chip ok">Sem saldo a cobrar</span>';
  const incluido=ui.cartS.some(i=>i.plano===p.id);
  return '<div class="row" style="margin-top:6px"><span class="mut">'+(r.revisar?'A conferir · ':'Em aberto · ')+vFmt(r.limite)+'</span>'+
    '<button type="button" class="btn s" style="color:var(--acc)" data-loja-v="plano" data-pac="'+esc(p.id)+'" '+(incluido?'disabled':'')+'>'+(incluido?'No carrinho':'Cobrar plano')+'</button></div>';
}
function vClientePlano(p){
  const nome=norm(val('vCli'));
  return p&&vAtivo(p,p.cli)&&nome&&norm(C(p.cli).nome)===nome&&S.clientes.filter(c=>norm(c.nome)===nome).length===1;
}
function vCobrarPlano(id){
  const p=S.pacotes.find(x=>x.id===id);
  if(!vClientePlano(p)||EHF)return;
  const r=vContaPlano(p);
  if(!r.limite||r.ambigua||ui.cartS.some(i=>i.plano===p.id))return;
  openM('<div class="mh"><div><h2>Cobrar plano</h2><p class="sub">'+esc(C(p.cli).nome)+' · '+esc(SV(p.serv).nome)+'</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>'+
    '<p>'+p.total+' sessões · '+(p.data?'Compra em '+esc(fd(p.data))+' · ':'')+'Total '+vFmt(r.valor)+'</p>'+
    '<p>'+(r.credito?'Saldo no crediário':'Valor a conferir')+' <b>'+vFmt(r.limite)+'</b></p>'+
    '<form id="vReceberPlano"><label>Valor da parcela antes do desconto (R$)<input id="vParcelaPlano" inputmode="decimal" required value="'+vDecimal(r.limite)+'"></label>'+
    '<div class="g2"><label>Desconto<input id="vDescPlano" inputmode="decimal" placeholder="0,00" autocomplete="off"></label>'+
    '<label>Tipo de desconto<select id="vTipoPlano"><option value="R$">R$ · Valor fixo</option><option value="%">% · Porcentagem</option></select></label></div>'+
    '<div class="card" id="vResumoPlano" aria-live="polite" style="margin:10px 0"></div>'+
    (r.revisar?'<p class="note">O histórico não identifica todos os pagamentos deste pacote. Confira na ficha quanto ainda falta receber.</p><label class="ck2"><input type="checkbox" id="vConferePlano" required> Conferi que este valor ainda não foi recebido.</label>':'')+
    '<p class="mut">O desconto vale só para esta parcela. O saldo diminui pelo valor da parcela inteira, sem consumir sessões.</p><div role="alert" class="err" id="vFalhaPlano"></div>'+
    '<div class="row"><button class="btn p">Adicionar à venda</button><button type="button" class="btn" data-act="verCli" data-id="'+esc(p.cli)+'">Ver ficha</button></div></form>');
  const f=document.getElementById('vReceberPlano');
  function calcularParcela(){
    const n=vLer(val('vParcelaPlano')),a=vContaPlano(p);
    const desconto=vDesconto({preco:n/100,qtd:1,red:val('vDescPlano').trim(),percentual:val('vTipoPlano')==='%'});
    let erro='';
    if(!vClientePlano(p)||a.ambigua||a.credito!==r.credito||!(n>0&&n<=a.limite)){
      erro='Confira o cliente e informe uma parcela positiva até '+vFmt(a.limite)+'.';
    }else if(!Number.isSafeInteger(desconto)||desconto<0||desconto>=n){
      erro='Informe um desconto válido que deixe pelo menos R$ 0,01 a receber.';
    }
    document.getElementById('vFalhaPlano').textContent=erro;
    const resumo=document.getElementById('vResumoPlano');
    resumo.hidden=!!erro;
    resumo.innerHTML=erro?'':'<div class="row" style="justify-content:space-between"><span>Desconto</span><span>− '+vFmt(desconto)+'</span></div>'+
      '<div class="row" style="justify-content:space-between;margin:8px 0;color:var(--acc)"><b>Receber agora</b><b>'+vFmt(n-desconto)+'</b></div>'+
      '<div class="row mut" style="justify-content:space-between"><span>Saldo após pagamento</span><span>'+vFmt(a.limite-n)+'</span></div>';
    f.querySelector('.btn.p').disabled=!!erro;
    return erro?null:{n,desconto,a};
  }
  f.addEventListener('input',calcularParcela);
  f.addEventListener('change',calcularParcela);
  calcularParcela();
  f.addEventListener('submit',e=>{
    e.preventDefault();e.stopImmediatePropagation();
    const valores=calcularParcela();if(!valores)return;
    const {n,desconto,a}=valores;
    if(ui.cartS.some(i=>i.plano===id))return;
    ui.cartS.push({plano:id,cli:p.cli,credito:a.credito,desc:'Pagamento de plano · '+SV(p.serv).nome+(p.data?' · '+fd(p.data):''),qtd:1,preco:(n-desconto)/100,descontoPlanoCent:desconto});
    ui.vNome=val('vCli');ui.vCpf=val('vCpf');closeM();render();toast('Plano adicionado. Confira o pagamento e finalize a venda.');
  });
}
function vValidarPlanos(){
  for(const i of ui.cartS.filter(x=>x.plano)){
    const p=S.pacotes.find(x=>x.id===i.plano);
    if(!vClientePlano(p)||p.cli!==i.cli)return 'O plano pertence a outro cliente ou está inativo. Remova o item ou confira o nome.';
    const r=vContaPlano(p);
    if(r.ambigua||i.credito!==r.credito||vBruto(i)+(i.descontoPlanoCent||0)>r.limite)return 'O saldo do plano mudou. Remova o item e confira o valor novamente.';
  }
  return '';
}
function vReceberPlano(item,cli,venda,pagamentos){
  const id=uid(), desc=item.desc, pacoteId=item.plano;
  if(item.credito)S.conta.push({id,cli,pacoteId,data:T,valor:-item.preco,desc:desc+' ('+vDescricao(pagamentos)+')'});
  const descontoPlanoCent=item.descontoPlanoCent||0;
  if(item.credito&&descontoPlanoCent)S.conta.push({id:uid(),cli,pacoteId,data:T,valor:-descontoPlanoCent/100,desc:'Desconto no plano · '+SV(pxPac(pacoteId).serv).nome,recebimento:id});
  vMovimentos({id,cli,venda,pacoteId,descontoPlanoCent,recebePlano:true,ts:Date.now(),data:T,desc,tipo:'entrada',cat:item.credito?'Pagamento de conta':'Atendimento'},pagamentos);
}

function vPartes(){return ui.partesVenda||(ui.partesVenda=[{forma:'Pix',valor:''}])}
function vPagamentos(){
  const L=vPartes();
  return L.map((p,i)=>'<div class="row" style="gap:8px;align-items:end;margin-top:8px">'+
    '<label style="flex:1 1 130px;margin:0">Forma de pagamento'+(L.length>1?' '+(i+1):'')+'<select '+(!i?'id="vForma"':'')+' data-meio="'+i+'">'+FORMAS.map(f=>'<option '+(p.forma===f?'selected':'')+'>'+esc(f)+'</option>').join('')+'</select></label>'+
    '<label style="width:112px;margin:0">'+(i===L.length-1&&i?'Restante':'Valor (R$)')+'<input inputmode="decimal" data-parte="'+i+'" '+(i===L.length-1?'readonly id="vRestante"':'')+' value="'+esc(p.valor)+'"></label>'+
    (i?'<button type="button" class="btn s" aria-label="Remover pagamento" data-loja-v="menos" data-i="'+i+'">×</button>':'')+'</div>').join('')+
    (L.length<FORMAS.length?'<button style="margin-top:8px" type="button" class="btn s" data-loja-v="mais">+ Outra forma de pagamento</button>':'')+
    '<div class="err" id="vAviso" role="status"></div>';
}
function vDivisao(){
  const partes=vPartes(), L=[], usadas=new Set();
  let falta=vTotal(), erro='';
  partes.forEach((p,i)=>{
    const n=i===partes.length-1?falta:vLer(p.valor);
    if(usadas.has(p.forma))erro='Escolha formas diferentes para dividir a venda.';
    else if(!Number.isSafeInteger(n)||n<=0)erro='Informe uma parcela positiva e deixe saldo para a última forma.';
    usadas.add(p.forma);L.push({forma:p.forma,cent:n});falta-=n||0;
  });
  return {L,erro};
}
function vAtual(){
  if(!document.getElementById('fVenda')&&!document.getElementById('fVF'))return;
  const {L,erro}=vDivisao(), resto=document.getElementById('vRestante');
  if(resto)resto.value=vDecimal(Math.max(0,L.at(-1).cent));
  const aviso=document.getElementById('vAviso');
  const invalido=ui.cart.some(i=>!(vDesconto(i)>=0&&vDesconto(i)<=vBruto(i)));
  if(aviso)aviso.textContent=invalido?'Confira o desconto de cada produto.':vTotal()||L.length>1?erro:'';
  const planos=document.getElementById('vPlanos');if(planos)planos.innerHTML=vPlanos(val('vCli'));
  const tributo=document.getElementById('vTrib');
  if(tributo&&!invalido){const t=trib(vLinhas());tributo.textContent='Impostos na nota · ICMS '+brl(t.icms)+' · PIS/COFINS '+brl(t.pis+t.cofins)+' · CBS/IBS '+brl(t.cbs+t.ibs)}
}
function vMovimentos(d,L,estorno=false){
  L.forEach(({forma,cent},i)=>{
    const id=i?uid():d.id;
    const x={...d,id,origemVenda:d.id,forma,valor:cent/100};
    if(i&&x.recebePlano)delete x.descontoPlanoCent;
    if(forma==='Crediário')S.conta.push({id,origemVenda:d.id,cli:x.cli,data:x.data,desc:x.desc+' (crediário)',valor:estorno?-x.valor:x.valor,estornoVenda:estorno});
    else S.caixa.push(x);
  });
}
function vDescricao(L){return L.length===1?L[0].forma:L.map(p=>p.forma+' '+vFmt(p.cent)).join(' + ')}
function vFinalizar(){
  const err=document.getElementById('vErr'), erro=t=>{err.textContent=t};
  const {L,erro:aviso}=vDivisao(),cliNome=val('vCli').trim(),cpf=val('vCpf').trim();
  if(!ui.cart.length&&!ui.cartS.length)return;
  if(ui.cart.some(i=>!(vDesconto(i)>=0&&vDesconto(i)<=vBruto(i))))return erro('O desconto deve estar entre zero e o valor do próprio produto.');
  if(aviso)return erro(aviso);
  const msg=vValidarPlanos();if(msg)return erro(msg);
  const cobrancas=ui.cartS.filter(i=>i.plano);
  if(cobrancas.length&&L.some(p=>p.forma==='Crediário'))return erro('Para receber um plano, use Pix, cartão ou dinheiro. Não é possível lançar esse recebimento no crediário.');
  if(!cliNome&&L.some(p=>p.forma==='Crediário'))return erro('Informe o cliente para lançar no crediário.');
  if(cliNome&&S.clientes.filter(c=>norm(c.nome)===norm(cliNome)).length>1)return erro('Há cadastros com o mesmo nome. Confira a ficha do cliente.');
  if(cpf&&!cpfOk(cpf))return erro('CPF inválido.');
  for(const i of ui.cart){
    const p=P(i.prod);
    if(!p.esp&&qt(p)-p.lotes.filter(l=>l.v&&days(l.v)<0).reduce((s,l)=>s+l.q,0)<i.qtd)return erro('Saldo válido insuficiente de '+p.nome+'.');
  }
  const servicos=ui.cartS.slice(), itens=vLinhas(), venda=uid();
  // Consome as parcelas em ordem, primeiro para a nota de produtos, depois por serviço.
  const saldo=L.map(p=>({...p}));
  function separar(total){
    const fatia=[];
    for(const p of saldo){
      const cent=Math.min(p.cent,total);
      if(cent>0){fatia.push({forma:p.forma,cent});p.cent-=cent;total-=cent}
    }
    return fatia;
  }
  const bruto=ui.cart.reduce((s,i)=>s+vLiquido(i),0);
  const produto=separar(bruto);
  function concluir(cli){
    for(const i of servicos){
      const cx=uid(),desc=i.desc+(i.qtd>1?' ×'+i.qtd:''), cent=vBruto(i);
      const pagamentos=separar(cent),forma=vDescricao(pagamentos);
      if(i.plano){vReceberPlano(i,cli,venda,pagamentos);continue}
      (S.pend=S.pend||[]).push({id:uid(),data:T,cli,cliNome,cpf,desc,valor:cent/100,forma,pagamentos,venda,status:'pendente',num:'',ts:Date.now(),cx,serv:i.serv||undefined,qtd:i.qtd});
      vMovimentos({id:cx,data:T,cli,desc:desc+(cliNome?', '+cliNome:''),n:cliNome,s:i.desc,tipo:'entrada',cat:i.ex?'Exame':'Serviços',venda},pagamentos);
    }
    ui.cartS=[];ui.partesVenda=null;ui.vNome='';ui.vCpf='';
  }
  if(itens.length){
    emitir({id:venda,data:T,cliNome,cpf,forma:vDescricao(produto),pagamentos:produto,total:bruto/100,itens,concluir});
  }else{
    const total=vTotal()/100,forma=vDescricao(L);
    concluir(cliPorNome(cliNome));save();render();toast((cobrancas.length?'Recebimento registrado · ':'Serviços registrados · ')+brl(total));
    imprimirRec({clinica:S.fiscal.razao,cnpj:S.fiscal.cnpj,titulo:cobrancas.length?'COMPROVANTE DE PAGAMENTO':'COMPROVANTE DE SERVICO',cliente:cliNome,itens:servicos.map(i=>({nome:i.desc+(i.descontoPlanoCent?' (desconto '+vFmt(i.descontoPlanoCent)+')':''),qtd:i.qtd,preco:i.preco})),total,forma,rodape:cobrancas.length?'Recebimento de plano':'Nota fiscal sera enviada depois'});
  }
}
function vEditar(e){
  const t=e.target,d=t.dataset;
  if(t.id==='vfCli'){const el=document.getElementById('vfPlanos');if(el)el.innerHTML=vPlanos(t.value)}
  if(t.id==='vAno'&&e.type==='change'){ui.anoInicio=t.value;ui.fm=ui.fs=ui.ff='';render();return}
  if(t.id==='vDia'&&e.type==='change'&&t.value){ui.vgd=t.value;render();return}
  if(!t.closest('#fVenda,#fVF'))return;
  if(t.id==='vCli')ui.vNome=t.value;
  else if(t.id==='vCpf')ui.vCpf=t.value;
  else if(t.id==='vsNome'){
    const s=vBusca(t.value);
    if(t.dataset.ultimo!==t.value){document.getElementById('vsVal').value=s? vDecimal(vCent(precoDe(s).v)):'';t.dataset.ultimo=t.value}
  }else if(d.meio!=null)vPartes()[+d.meio].forma=t.value;
  else if(d.parte!=null)vPartes()[+d.parte].valor=t.value;
  else if(d.reducao!=null||d.unidade!=null){
    const k=+(d.reducao??d.unidade),i=ui.cart[k];
    if(d.reducao!=null)i.red=t.value;else i.percentual=t.value==='%';
    const cel=document.querySelector('[data-subtotal="'+k+'"]');
    if(cel)cel.textContent=vFmt(vLiquido(i));
    const total=document.querySelector('#fVenda div[style*="font-size:28px"]');
    if(total)total.textContent=vFmt(vTotal());
    const info=document.getElementById('vdInfo');if(info&&ui.vLucro)info.innerHTML=ui.vLucro();
  }else if(!EHF)return;
  vAtual();
}
document.addEventListener('input',vEditar);
document.addEventListener('change',vEditar);
document.addEventListener('keydown',e=>{
  if(['vsNome','vsVal','vsQtd'].includes(e.target.id)&&e.key==='Enter'){e.preventDefault();document.querySelector('[data-loja-v="serv"]').click()}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-loja-v]');if(!b||EHF&&!['mais','menos'].includes(b.dataset.lojaV))return;
  const k=b.dataset.lojaV;
  if(k==='caixa')return vConferir();
  if(k==='plano')return vCobrarPlano(b.dataset.pac);
  if(k==='serv'){
    const desc=val('vsNome').trim(), cent=vLer(val('vsVal')), qtd=Number(val('vsQtd')), s=vBusca(desc);
    if(!desc||!(cent>0)||!Number.isInteger(qtd)||qtd<1||qtd>9999)return toast('Confira o serviço, o preço e a quantidade.');
    ui.cartS.push({serv:s?.id||null,desc,qtd,preco:cent/100});render();return;
  }
  const L=vPartes();
  if(k==='mais')L.push({forma:FORMAS.find(f=>!L.some(p=>p.forma===f)),valor:''});
  else if(k==='menos')L.splice(+b.dataset.i,1);
  document.getElementById('vDividir').innerHTML=vPagamentos();vAtual();
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='vContar'||EHF)return;
  e.preventDefault();e.stopImmediatePropagation();
  const contado=vLer(val('vReal')),motivo=val('vMotivo').trim();
  if(!(contado>=0)||!motivo){document.getElementById('vErroCaixa').textContent='Informe o saldo e o motivo.';return}
  const antes=vSaldo();
  (S.conferencias=S.conferencias||[]).push({id:uid(),data:T,hora:new Date().toLocaleTimeString('pt-BR'),antes,contado,motivo,movimentos:vDinheiro(T)});
  closeM();save();render();toast('Saldo físico ajustado');
},true);

function vMeios(v){return v.pagamentos?.length?v.pagamentos:[{forma:v.forma,cent:vCent(v.valor)}]}
function vAgrupar(vendas){
  const soma=new Map();
  for(const v of vendas)for(const p of vMeios(v))soma.set(p.forma,(soma.get(p.forma)||0)+p.cent);
  return Array.from(soma,([forma,cent])=>({forma,cent}));
}
function vRetirar(cx){
  if(!cx)return;
  S.caixa=S.caixa.filter(c=>c.id!==cx&&c.origemVenda!==cx);
  S.conta=S.conta.filter(c=>c.origemVenda!==cx);
}
function vAprovarServico(v,cx,data){
  vMovimentos({id:cx,data,cli:v.cli,desc:v.desc+(v.cliNome?', '+v.cliNome:''),n:v.cliNome,s:v.desc,tipo:'entrada',cat:'Serviços',venda:v.id},vMeios(v));
}
`;

const blocos = [
  ["  const cats=[...new Set(S.servs.map(s=>s.cat))].filter(c=>c!=='Exames');\n  const opts=cats.map","  <div class=\"row\" style=\"align-items:end;margin-top:10px\"><label style=\"flex:1 1 240px;margin:0\">Exame (tabela","  const add=vServico()+`\n"],
  ["  <details style=\"margin-top:6px\"><summary class=\"mut\" style=\"cursor:pointer\">Serviço fora da tabela","  f=f.replace(/(<div class=\"row\" style=\"align-items:end\">","`;\n"],
  ["document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fVenda'||EHF)return;e.preventDefault();e.stopImmediatePropagation();","/* ===== Pacotes de sessões:","document.addEventListener('submit',e=>{if(e.target.id==='fVenda'&&!EHF){e.preventDefault();e.stopImmediatePropagation();vFinalizar()}},true);\n"],
  ["const vdBox=()=>","const vdNet=()=>","const vdBox=()=>'<div id=\"vdInfo\" class=\"mut\" style=\"font-size:13px;margin-bottom:12px\">'+vdInfo()+'</div>';\n"],
  ["document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='vdVal')","/* ===== Vendas agrupadas:","}\n"],
  ["R.funcoes=()=>head('Funções'","const H0=8,H1=22;",""],
];
const trocas = [
  [",['funcoes','Funções']",""],
  ["const mshort=m=>MES[+m.slice(5)-1].slice(0,3).replace(/^./,c=>c.toUpperCase());","ui.anoInicio=T.slice(0,4);\nconst doAno=x=>!ui.anoInicio||String(x.data).startsWith(ui.anoInicio);\nconst mshort=m=>MES[+m.slice(5)-1].slice(0,3).replace(/^./,c=>c.toUpperCase())+(ui.anoInicio?'':'/'+m.slice(2,4));"],
  ["function dpick(noMonth){return S.caixa.filter(x=>","function dpick(noMonth){return S.caixa.filter(x=>doAno(x)&&"],
  ["R.inicio=()=>{\n  const base=S.caixa.filter(x=>x.tipo==='entrada');","R.inicio=()=>{\n  const anos=[...new Set([T.slice(0,4),...S.caixa.map(x=>String(x.data).slice(0,4)).filter(a=>/^\\d{4}$/.test(a))])].sort().reverse();\n  const base=S.caixa.filter(x=>doAno(x)&&x.tipo==='entrada');"],
  ["const sai=dsum(S.caixa.filter(x=>x.tipo==='saida'&&(!ui.fm","const sai=dsum(S.caixa.filter(x=>doAno(x)&&x.tipo==='saida'&&(!ui.fm"],
  ["else sub=`de ${MES[+MONTHS[0].slice(5)-1]} a ${MES[+MONTHS[MONTHS.length-1].slice(5)-1]}`;","else sub=ui.anoInicio||'Todo o período';"],
  ["<div class=\"chips\" role=\"group\" aria-label=\"Período\">","<label style=\"max-width:220px\">Ano<select id=\"vAno\"><option value=\"\">Todo o período</option>${anos.map(a=>'<option '+(ui.anoInicio===a?'selected':'')+'>'+a+'</option>').join('')}</select></label><div class=\"chips\" role=\"group\" aria-label=\"Período\">"],
  [">Ano todo</button>${MONTHS.map",">${ui.anoInicio?\"Ano todo\":\"Todos os meses\"}</button>${MONTHS.map"],
  ["lançamentos no ano.","lançamentos no período."],
  ["<div class=\"mbars ${ui.fm?","<div class=\"scroll\"><div class=\"mbars ${ui.fm?"],
  ["style=\"--n:${MONTHS.length}\"","style=\"--n:${MONTHS.length||1};min-width:${MONTHS.length*54}px\""],
  ["${mshort(x.m)}</small></button>`).join('')}</div>","${mshort(x.m)}</small></button>`).join('')}</div></div>"],
  ["${abN} clientes devendo","${abN} clientes · saldo atual, todos os anos"],
  ["${esc(P(i.prod).nome)}</td><td class=\"num\">${i.qtd}</td><td class=\"num\">${brl(i.qtd*i.preco)}</td><td class=\"num\"><button type=\"button\" class=\"btn s\" data-act=\"rmItem\"","${esc(P(i.prod).nome)}${vItem(i,k)}</td><td class=\"num\">${i.qtd}</td><td class=\"num\" data-subtotal=\"${k}\">${vFmt(vLiquido(i))}</td><td class=\"num\"><button type=\"button\" class=\"btn s\" data-act=\"rmItem\""],
  ["id=\"vCli\" list=\"dlCli2\"","id=\"vCli\" value=\"${esc(ui.vNome||'')}\" list=\"dlCli2\""],
  ["id=\"vCpf\" inputmode","id=\"vCpf\" value=\"${esc(ui.vCpf||'')}\" inputmode"],
  ["<label>Código de barras<input id=\"vBarcode\"","<div id=\"vPlanos\">${vPlanos(ui.vNome||'')}</div><label>Código de barras<input id=\"vBarcode\""],
  ["<div class=\"pdv\">${ui.vm","${vResumo(ui.vgd||T)}<div class=\"pdv\">${ui.vm"],
  ["<div class=\"g2\"><label>Forma de pagamento<select id=\"vForma\">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label><div style=\"text-align:right\">","<div id=\"vDividir\">${vPagamentos()}</div><div class=\"row\" style=\"justify-content:flex-end\"><div style=\"text-align:right\">"],
  ["<span class=\"mut\" style=\"font-size:13px\">Impostos na nota:","<span id=\"vTrib\" class=\"mut\" style=\"font-size:13px\">Impostos na nota:"],
  ["h=h.replace(/<div class=\"g2\"><label>Forma de pagamento<select id=\"vForma\">/,m=>vdBox()+m);","ui.vLucro=vdInfo;h=h.replace('<div id=\"vDividir\">',m=>vdBox()+m);"],
  ["const vdPedido=sub=>{const v=Math.max(0,num(ui.vd.v));return ui.vd.t==='%'?r2(sub*v/100):r2(v)};","const vdPedido=()=>ui.cart.reduce((s,i)=>s+(vDesconto(i)||0),0)/100;"],
  ["const lista=i=>+P(i.prod).preco||+i.preco||0;","const lista=i=>+i.preco||0;"],
  ["function render(){nav();document.getElementById('main').innerHTML=R[ui.view]();","function render(){nav();document.getElementById('main').innerHTML=R[ui.view]();vAtual();"],
  ["const v={id:d.id,data:T,cli,cpf:d.cpf,forma:d.forma,total:d.total","const v={id:d.id,data:T,cli,cpf:d.cpf,forma:d.forma,pagamentos:d.pagamentos,total:d.total"],
  ["S.nfSeq++;S.vendas.push(v);S.caixa.push({id:uid(),data:T,cli,desc:'Venda NFC-e '","S.nfSeq++;S.vendas.push(v);const lanc={id:uid(),data:T,cli,desc:'Venda NFC-e '"],
  ["valor:d.total,forma:d.forma,cat:'Venda de produtos'});","valor:d.total,forma:d.forma,cat:'Venda de produtos',venda:d.id};if(d.pagamentos){vMovimentos(lanc,d.pagamentos);d.concluir(cli)}else S.caixa.push(lanc);"],
  ["Estoque baixado e valor lançado no caixa.","Estoque baixado e pagamento registrado."],
  ["S.caixa.push({id:uid(),data:T,cli:v.cli,desc:'Estorno NFC-e '+v.nf.num,tipo:'saida',valor:v.total,forma:v.forma,cat:'Estorno de venda'});","const est={id:uid(),data:T,cli:v.cli,desc:'Estorno NFC-e '+v.nf.num,tipo:'saida',valor:v.total,forma:v.forma,cat:'Estorno de venda'};if(v.pagamentos)vMovimentos(est,v.pagamentos,true);else S.caixa.push(est);"],
  ["S.caixa=S.caixa.filter(c=>c.id!==x.cx);render();toast('Serviço excluído')","vRetirar(x.cx);render();toast('Serviço excluído')"],
  ["<pag><detPag><tPag>${TPAG[v.forma]||'03'}</tPag><vPag>${m(v.total)}</vPag></detPag></pag>","<pag>${(v.pagamentos||[{forma:v.forma,cent:vCent(v.total)}]).map(p=>'<detPag><tPag>'+(p.forma==='Crediário'?'05':TPAG[p.forma]||'03')+'</tPag><vPag>'+m(p.cent/100)+'</vPag></detPag>').join('')}</pag>"],
  ["${top}${corpo}<div id=\"vfErr\"","${top}<div id=\"vfPlanos\"></div>${corpo}<div id=\"vfErr\""],
  ["const bsAplicar=()=>['vProd','vfProd','vsEx']","const bsAplicar=()=>['vProd','vfProd','vsEx','vfServ']"],
  ["<select id=\"vfServ\">","<select id=\"vfServ\" data-ph=\"Digite o serviço\">"],
  ["const s=SV(val('vfServ'));if(!s)","const s=SV(val('vfServ'));if(!s.id)"],
  ["const total=dsum(rows),cnt=rows.length;","const total=dsum(rows),cnt=new Set(rows.map((r,i)=>r.venda||r.origemVenda||r.id||i)).size;"],
  ["d.concluir(cli)","d.concluir?.(cli)"],
  ["emitir({id:f.id,data:T,cliNome:f.cliNome,cpf:f.cpf,forma:f.forma,total,itens:PR.flatMap","const meios=vAgrupar(PR);\n  emitir({id:f.id,data:T,cliNome:f.cliNome,cpf:f.cpf,forma:vDescricao(meios),pagamentos:meios,total,itens:PR.flatMap"],
  ["const pg=`<label>Forma de pagamento<select id=\"vfForma\">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label>`;","const pg=`<div id=\"vDividir\">${vPagamentos()}</div>`;"],
  ["v.cli=cliPorNome(cliNome);VP().push(v);","const {L,erro}=vDivisao();if(erro||L.reduce((s,p)=>s+p.cent,0)!==vCent(v.valor)){err.textContent=erro||'Confira o valor da venda.';return}\n    if(!cliNome&&L.some(p=>p.forma==='Crediário')){err.textContent='Informe o cliente para usar o crediário.';return}\n    v.pagamentos=L;v.forma=vDescricao(L);ui.partesVenda=null;v.cli=cliPorNome(cliNome);VP().push(v);"],
  ["emitir({id:v.id,data:T,cliNome:v.cliNome,cpf:v.cpf,forma:v.forma,total:v.valor","emitir({id:v.id,data:T,cliNome:v.cliNome,cpf:v.cpf,forma:v.forma,pagamentos:vMeios(v),total:v.valor"],
  ["S.caixa.push({id:cx,data:T,cli:v.cli,desc:v.desc+(v.cliNome?', '+v.cliNome:''),n:v.cliNome,s:v.desc,tipo:'entrada',valor:v.valor,forma:v.forma,cat:'Serviços'});","vAprovarServico(v,cx,T);"],
  ["S.caixa=S.caixa.filter(c=>c.id!==v.cx);S.pend=","vRetirar(v.cx);S.pend="],
  ["function vpSync(v){const cx=S.caixa.find(c=>c.id===v.cx);if(cx){cx.valor=v.valor;cx.forma=v.forma;cx.cli=v.cli;cx.n=v.cliNome;cx.desc=v.desc+(v.cliNome?', '+v.cliNome:'')}","function vpSync(v){const anterior=S.caixa.find(x=>x.id===v.cx)||S.conta.find(x=>x.id===v.cx);if(v.cx){vRetirar(v.cx);vAprovarServico(v,v.cx,anterior?.data||T)}"],
  ["<select id=\"veForma\">${FORMAS.slice(0,6).map","<select id=\"veForma\">${v.pagamentos?.length>1?`<option selected value=\"manter\">${esc(v.forma)}</option>`:\"\"}${FORMAS.map"],
  ["v.cliNome=val('veCli').trim();v.cli=cliPorNome(v.cliNome);v.cpf=val('veCpf').trim();v.forma=val('veForma');","const meio=val('veForma');\n    if(meio==='manter'&&v.tipo!=='prod'&&vCent(num(val('veVal')))!==vCent(v.valor)){toast('Para alterar o valor, escolha uma forma única.');return}\n    if(!val('veCli').trim()&&(meio==='Crediário'||meio==='manter'&&vMeios(v).some(p=>p.forma==='Crediário'))){toast('Informe o cliente do crediário.');return}\n    v.cliNome=val('veCli').trim();v.cli=cliPorNome(v.cliNome);v.cpf=val('veCpf').trim();if(meio!=='manter')v.forma=meio;"],
  ["if(v.status==='aprovada'&&!EHF)vpSync(v);","if(meio!=='manter')v.pagamentos=[{forma:meio,cent:vCent(v.valor)}];if(v.status==='aprovada'&&!EHF)vpSync(v);"],
  ["render=function(){_renderBs();bsAplicar()};","render=function(){_renderBs();bsAplicar();if(EHF)vAtual()};"],
  ["const cid=f.dataset.id,forma=val('pkForma');S.pacotes.push({id:uid(),","const cid=f.dataset.id,forma=val('pkForma'),pacoteId=uid();S.pacotes.push({id:pacoteId,"],
  ["desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:+p","pacoteId,desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:+p"],
  ["desc:C(cid).nome+', Pacote '+SV(sid).nome,tipo:'entrada',valor:+p","pacoteId,desc:C(cid).nome+', Pacote '+SV(sid).nome,tipo:'entrada',valor:+p"],
  ["desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:v","pacoteId:p.id,desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:v"],
  ["desc:C(cid).nome+', Pacote '+SV(sid).nome,n:C(cid).nome","pacoteId:p.id,desc:C(cid).nome+', Pacote '+SV(sid).nome,n:C(cid).nome"],
  ["${i.ex?'Exame':'Serviço'}</span></td><td class=\"num\">${i.qtd}","${i.plano?'Plano':i.ex?'Exame':'Serviço'}${i.descontoPlanoCent?' · desconto '+vFmt(i.descontoPlanoCent):''}</span></td><td class=\"num\">${i.qtd}"],
  ["${nP&&nS?`Finalizar: emitir NFC-e","${ui.cartS.some(i=>i.plano)?(nP?'Finalizar venda e receber plano':'Finalizar recebimento'):nP&&nS?`Finalizar: emitir NFC-e"],
  ["  for(const v of S.vendas.filter(x=>x.data===d)){const vp=vpBy(v.id)","  for(const x of S.caixa.filter(x=>x.recebePlano&&x.data===d))out.push({ts:x.ts,seller:'Administração',nome:nomeCli(x.cli),tipo:'plano',desc:x.desc,valor:x.valor,dsc:(x.descontoPlanoCent||0)/100,forma:x.forma});\n  for(const v of S.vendas.filter(x=>x.data===d)){const vp=vpBy(v.id)"],
  ["const TIPO={prod:['Produto','acc']","const TIPO={plano:['Plano','acc'],prod:['Produto','acc']"],
  ["f=f.replace(/<p class=\"note\">Toda venda de produto[\\s\\S]*?<\\/p>/,'<p class=\"note\">Produtos emitem","f=f.replace(/<p class=\"note\">Toda venda de produto[\\s\\S]*?<\\/p>/,ui.cartS.some(i=>i.plano)?'<p class=\"note\">O pagamento do plano entra no caixa e abate o saldo identificado no crediário. Não gera nova venda do pacote nem baixa de sessão.</p>':'<p class=\"note\">Produtos emitem"],
];
const serializar = (v: unknown) => JSON.stringify(v).replace(/</g,"\\u003c");

export function incluirVendas(html: string): string {
  const alvo = "s.textContent = js;";
  const aplicar = `
    const prepararVendas = original => {
      let fonte = original.replace(/\\r/g,'');
      for (const [de, ate, texto] of ${serializar(blocos)}) {
        const i = fonte.indexOf(de), j = fonte.indexOf(ate,i);
        if(i < 0 || j < 0 || i !== fonte.lastIndexOf(de)) return original;
        fonte = fonte.slice(0,i) + texto + fonte.slice(j);
      }
      for (const [de, texto] of ${serializar(trocas)}) {
        if(fonte.split(de).length !== 2) return original;
        fonte = fonte.replace(de,()=>texto);
      }
      const fim = fonte.lastIndexOf('}');
      return fonte.slice(0,fim) + ${serializar(vendas)} + fonte.slice(fim);
    };
    s.textContent = prepararVendas(js);
    if(s.textContent === js) console.error("Painel incompatível com a extensão de vendas");
  `;
  return html.replace(alvo,()=>aplicar);
}
