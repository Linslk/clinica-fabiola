
{
const KEY='clinica-modelo-v4';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addD=(n,b)=>{const d=b?new Date(b+'T12:00'):new Date();d.setDate(d.getDate()+n);return ymd(d)};
const T=ymd(new Date());
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>(+n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const brl0=n=>(+n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const fq=n=>(Math.round(n*100)/100).toLocaleString('pt-BR');
const rd=n=>Math.round(n*1000)/1000;
const fd=s=>s?s.split('-').reverse().join('/'):'';
const fv=s=>s?s.slice(5,7)+'/'+s.slice(0,4):'sem validade';
const days=s=>s?Math.round((new Date(s+'T12:00')-new Date(T+'T12:00'))/864e5):99999;
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const DOW=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const FORMAS=['Pix','Dinheiro','Débito','Crédito 1x','Crédito 2x','Crédito 3x','Crediário'];
const ST={agendado:['Agendado',''],confirmado:['Confirmado','acc'],concluido:['Concluído','ok'],cancelado:['Cancelado','bad'],faltou:['Faltou','warn']};

// Tabela "valores dos serviços.xlsx": [nome, categoria, minutos, preço 1 sessão, pacotes [[sessões, preço]], obs]
const SERV=[
['Massagem modeladora','Corporal',60,100,[[4,300],[8,550]],'Com auxílio do aparelho se necessário'],
['Massagem linfática (drenagem)','Corporal',60,100,[[4,300],[8,550]]],
['Massagem relaxante manual','Corporal',60,100,[]],
['Massagem relaxante + ventosa ou pedra quente','Corporal',60,120,[]],
['Massagem pós-operatório','Corporal',90,180,[],'Inclui laserterapia e curativo'],
['Corrente russa','Corporal',40,70,[[8,350]],'2x por semana. Junto com massagem fica 300'],
['Radiofrequência','Corporal',40,null,[[8,350]],'Gordura, celulite, flacidez. 2x por semana'],
['Glúteo Max','Corporal',60,null,[[5,1200]]],
['Pump glúteos','Corporal',60,1800,[]],
['Detox corporal','Corporal',60,120,[]],
['Detox corporal + facial com revitalização','Corporal',90,180,[]],
['Celulite','Corporal',60,150,[]],
['Estrias','Corporal',60,150,[]],
['BCCA + corrente russa','Corporal',60,120,[]],
['Manta térmica','Corporal',40,100,[[6,320],[8,560]]],
['Limpeza de pele (5D)','Facial',60,120,[]],
['Limpeza de pele coreana','Facial',60,150,[]],
['Peeling (rejuvenescimento)','Facial',45,150,[[5,600],[10,800]]],
['Peeling (clareamento)','Facial',45,150,[[10,800]]],
['Revitalização facial','Facial',40,70,[]],
['Peeling (hidratação)','Facial',45,150,[]],
['Peeling coreano','Facial',45,180,[]],
['Peeling (flacidez zero)','Facial',45,null,[[4,350]]],
['Peeling (botutine)','Facial',45,null,[[4,350]]],
['Peeling (olheiras)','Facial',45,null,[[4,350]]],
['Tratamento para acne ativa','Facial',60,150,[[5,650]]],
['Microagulhamento (cicatriz de acne)','Facial',60,180,[],'Pacote acima de 4 sessões: 10% de desconto'],
['Microagulhamento (rejuvenescimento)','Facial',60,180,[],'Pacote acima de 4 sessões: 10% de desconto'],
['Microagulhamento (clareamento)','Facial',60,180,[],'Pacote acima de 4 sessões: 10% de desconto'],
['Microagulhamento (PDRN)','Facial',60,280,[],'Pacote acima de 4 sessões: 10% de desconto'],
['Clareamento (axila)','Facial',40,null,[[5,500],[10,800]]],
['Clareamento (virilha)','Facial',40,null,[[5,600],[10,1000]]],
['Clareamento (virilha + axila)','Facial',50,null,[[5,700],[10,1200]]],
['Preenchimento labial','Injetáveis',60,1000,[]],
['Preenchimento (bigode chinês)','Injetáveis',60,700,[]],
['Botox','Injetáveis',45,850,[],'750 no dia de Botox Day'],
['PDRN (ocular)','Injetáveis',45,280,[]],
['PDRN (facial)','Injetáveis',45,500,[]],
['PDRN (pescoço)','Injetáveis',45,500,[]],
['PDRN (colo)','Injetáveis',45,500,[]],
['Skinbooster','Injetáveis',45,500,[]],
['PEIM (microvasos)','Injetáveis',45,170,[]],
['Enzima (aplicação)','Injetáveis',30,120,[],'Preço tirado da ficha de cliente, não está na tabela'],
['Injetável para emagrecimento','Injetáveis',30,120,[[5,500]]],
['Mounjaro 2,5 mg','Injetáveis',30,300,[],'Acompanha massagem'],
['Mounjaro 5 mg','Injetáveis',30,500,[],'Acompanha detox'],
['Mounjaro 7,5 mg','Injetáveis',30,700,[],'Tabela diz 700 num lugar e 750 em outro'],
['Mounjaro 10 mg','Injetáveis',30,850,[],'Acompanha drenagem'],
['Mounjaro 12,5 mg','Injetáveis',30,1000,[],'Acompanha radiofrequência'],
['Consulta de enfermagem e estética','Saúde',30,50,[]],
['Consulta com nutricionista','Saúde',60,200,[],'Consulta, acompanhamento e retorno. Outra tabela diz 280'],
['Pré-natal humanizado com fisioterapia pélvica e respiratória','Saúde',60,null,[]],
['Curativo simples ou com laserterapia','Saúde',30,50,[],'De 50 a 80'],
['Retirada de ponto','Saúde',20,30,[]],
['Aferição de PA + glicemia','Saúde',15,10,[]],
['Laserterapia (fissuras mamárias, feridas)','Saúde',30,50,[]],
['Reabilitação de fisioterapia no pós-parto','Saúde',60,null,[]],
['Tratamento para imunidade com ILIB','Saúde',30,250,[],'2x por semana, 30 minutos'],
['Taping no pós-parto (normal ou cesárea)','Saúde',30,null,[[4,1200]],'Normal 800'],
['Taping para dor muscular','Saúde',30,70,[]],
['PCCU','Saúde',30,60,[],'Outra tabela diz 55'],
['LED Day, Pacote Essencial','LED Day',20,250,[],'Virilha + perianal + axilas'],
['LED Day, Pacote Intermediário','LED Day',20,320,[],'Meia perna + axilas'],
['LED Day, Pacote Premium','LED Day',25,400,[],'Meia perna + axilas + virilha + perianal'],
['LED Day, Pacote Super Premium','LED Day',30,600,[],'Perna completa + virilha + perianal + axilas'],
['LED Day, Buço','LED Day',10,70,[]],['LED Day, Axilas','LED Day',10,90,[]],['LED Day, Virilha','LED Day',15,200,[]],['LED Day, Meia perna','LED Day',20,250,[]],['LED Day, Perna completa','LED Day',30,350,[]],['LED Day, Nádegas','LED Day',15,180,[]],['LED Day, Braços','LED Day',20,230,[]],['LED Day, Barba completa','LED Day',20,180,[]],['LED Day, Contorno de barba','LED Day',15,120,[]],
['LED Day, atendimento (área não anotada)','LED Day',20,null,[],'Usado nos atendimentos importados da planilha do LED, que não diz a área']];

let RAW=null;
function seed(D){
  const S={v:3,nfSeq:1,profs:[{id:'p1',nome:'Dra. Ana Clara',cor:'var(--color-accent-2)',com:0},{id:'led',nome:'LED Day',cor:'var(--color-led)',com:0}],
    clientes:[],produtos:[],servs:[],agenda:[],vendas:[],caixa:[],movs:[],conta:[],pacotes:[],led:[],rej:[],
    fiscal:{razao:'Clínica Estética Modelo',cnpj:'',ie:'',regime:'Lucro Presumido',provedor:'Focus NFe',cert:'não enviado'},
    rt:{cbs:0.9,ibs:0.1},
    cats:[
      {id:'k1',nome:'Dermocosméticos (rosto e corpo)',ncm:'33049990',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'ICMS já retido por substituição tributária (PA, Dec. 2.910/2023, Conv. 142/2018); PIS/COFINS monofásico (CST 04). Contador confirma.'},
      {id:'k2',nome:'Higiene (sabonetes líquidos, géis de limpeza)',ncm:'34013000',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'ICMS-ST (CST 60); PIS/COFINS monofásico'},
      {id:'k3',nome:'Shampoo',ncm:'33051000',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'ICMS-ST (CST 60); PIS/COFINS monofásico'},
      {id:'k4',nome:'Suplementos alimentares',ncm:'21069030',cfop:'5102',cst:'00',icms:19,pis:0.65,cofins:3,obs:'Sem substituição tributária; PIS/COFINS cumulativo (Lucro Presumido)'},
      {id:'k5',nome:'Pomadas e cuidados de farmácia',ncm:'30049099',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'Medicamento: ICMS retido por substituição tributária (CST 60); PIS/COFINS monofásico'},
      {id:'k6',nome:'Acessórios e aparelhos',ncm:'84231000',cfop:'5102',cst:'00',icms:19,pis:0.65,cofins:3,obs:'Tributado normalmente'},
      {id:'k7',nome:'Produtos da própria clínica',ncm:'33049990',cfop:'5102',cst:'00',icms:19,pis:0.65,cofins:3,obs:'Fabricação própria: o contador confirma NCM e tributação'},
      {id:'k8',nome:'Condicionador e máscara capilar',ncm:'33059000',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'ICMS-ST (CST 60); PIS/COFINS monofásico'},
      {id:'k9',nome:'Sabonetes em barra',ncm:'34011190',cfop:'5405',cst:'60',icms:0,pis:0,cofins:0,obs:'ICMS-ST (CST 60); PIS/COFINS monofásico'},
      {id:'k10',nome:'Vestuário (roupas)',ncm:'61091000',cfop:'5102',cst:'00',icms:19,pis:0.65,cofins:3,obs:'Sem ST. NCM de camiseta de algodão: trocar se a peça for de outro tipo ou tecido'}]};
  S.servs=SERV.map((s,i)=>({id:'s'+i,nome:s[0],cat:s[1],dur:s[2],preco:s[3],pac:s[4]||[],obs:s[5]||'',ins:[]}));
  const sid=n=>S.servs.find(s=>s.nome===n).id;
  const cm={};const cli=n=>{if(!n||/^(nao identificado|loja 10 a 2\d|publicidade|led day)$/.test(norm(n)))return '';const k=norm(n);if(!cm[k]){cm[k]='c'+(S.clientes.length+1);S.clientes.push({id:cm[k],nome:n,tel:'',cpf:''})}return cm[k]};
  const ledDays=new Set(D.led.flatMap(l=>l.dias));
  D.entradas.forEach(e=>{const s=norm(e.s);const cat=(s==='led'||(ledDays.has(e.d)&&e.d>='2026-09'))?'LED Day':s==='conta'?'Pagamento de conta':s.includes('produto')?'Venda de produtos':'Atendimento';
    S.caixa.push({id:uid(),data:e.d,cli:cli(e.n),desc:(e.n||'Sem nome')+(e.s?', '+e.s:''),n:e.n||'',s:e.s||'',tipo:'entrada',valor:e.v,forma:e.f,cat})});
  const sLED=sid('LED Day, atendimento (área não anotada)');
  D.led.forEach(L=>{const antes=L.mes<'2026-09';let br=0,df=0,ds=0;
    L.at.forEach(a=>{const c=cli(a.n);br+=a.v;df+=a.def;
      S.agenda.push({id:uid(),data:a.d,hora:a.h,prof:'led',serv:sLED,cli:c,status:'concluido',dur:20,valor:a.v,forma:a.f,com:false,pct:0});
      if(antes&&a.v-a.def>0)S.caixa.push({id:uid(),data:a.d,cli:c,desc:a.n+', LED Day',n:a.n,s:'Led',tipo:'entrada',valor:a.v-a.def,forma:a.f,cat:'LED Day'});
      if(a.def>0&&c)S.conta.push({id:uid(),cli:c,data:a.d,desc:'LED Day: ficou em aberto ('+a.f+')',valor:a.def})});
    L.desp.forEach(x=>{ds+=x.v;S.caixa.push({id:uid(),data:L.dias[0],desc:'LED Day: '+x.desc,tipo:'saida',valor:x.v,forma:'—',cat:/imposto|cielo/i.test(x.desc)?'Impostos e taxas':'LED Day'})});
    S.led.push({mes:L.mes,dias:L.dias,n:L.at.length,bruto:br,def:df,desp:ds})});
  const catDe=nm=>{const n=norm(nm);return /^clinica /.test(n)?'k7':/balanc/.test(n)?'k6':/suplemento|capsula|gomas/.test(n)?'k4':/pomada|ureia/.test(n)?'k5':/shampoo|condicionador/.test(n)?'k3':/sabonete|gel de limpeza|oleo de limpeza|cleanser|espuma/.test(n)?'k2':'k1'};
  S.produtos=D.produtos.map((p,i)=>({id:'pr'+i,nome:p.nome,cat:catDe(p.nome),tipo:'revenda',un:'un',custo:0,preco:p.preco,min:1,lotes:p.lotes.map(l=>({l:l.v?'VAL-'+l.v.slice(0,7):'SEM-VAL',v:l.v||'',q:l.q}))}));
  S.produtos.push({id:'roupa130',nome:'Roupa R$ 130',codigoBarras:'',cat:'k10',tipo:'revenda',un:'un',custo:0,preco:130,min:0,esp:true,lotes:[]},{id:'roupa200',nome:'Roupa R$ 200',codigoBarras:'',cat:'k10',tipo:'revenda',un:'un',custo:0,preco:200,min:0,esp:true,lotes:[]});
  // Ficha fictícia de demonstração (pacotes + crediário)
  if (D && D.demo !== false) {
    const pc=cli('Mariana Alves');
    S.pacotes.push({id:uid(),cli:pc,serv:sid('PEIM (microvasos)'),total:6,usadas:4,datas:[addD(-60),addD(-45),addD(-30),addD(-15)],valor:900,data:addD(-60)});
    S.pacotes.push({id:uid(),cli:pc,serv:sid('Limpeza de pele coreana'),total:4,usadas:2,datas:[addD(-25),addD(-10)],valor:540,data:addD(-25)});
    [[addD(-60),'Pacote PEIM (microvasos), 6 sessões',900],[addD(-25),'Pacote Limpeza de pele coreana, 4 sessões',540],[addD(-60),'Pagamento (Pix)',-600],[addD(-25),'Pagamento (Cartão)',-540]]
      .forEach(([d,ds,v])=>S.conta.push({id:uid(),cli:pc,data:d,desc:ds,valor:v}));
    // Agenda fictícia de demonstração (de hoje em diante)
    [[0,'09:00','PEIM (microvasos)','Mariana Alves','confirmado'],[0,'10:30','Limpeza de pele coreana','Beatriz Ferreira','agendado'],[0,'14:00','Botox','Camila Rocha','confirmado'],[0,'15:30','Microagulhamento (PDRN)','Juliana Mendes','agendado'],[0,'17:00','Massagem linfática (drenagem)','Larissa Oliveira','agendado'],
     [1,'09:30','Peeling coreano','Helena Castro','agendado'],[1,'14:00','Massagem modeladora','Fernanda Ribeiro','agendado'],[2,'10:00','Skinbooster','Patrícia Gomes','agendado']]
      .forEach(([d,h,s,c,st])=>{const sv=S.servs.find(x=>x.nome===s);if(sv)S.agenda.push({id:uid(),data:addD(d),hora:h,prof:'p1',serv:sv.id,cli:cli(c),status:st,dur:sv.dur,ex:1})});
  }

  return S}
const CT=id=>S.cats.find(c=>c.id===id)||{id:'',nome:'Sem categoria',ncm:'',icms:0,pis:0,cofins:0,cfop:'5102',cst:'00'};
const aliq=p=>{const c=CT(p.cat);return rd(c.icms+c.pis+c.cofins)};
const ICMS_REF=19;
const pct=n=>(+n||0).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
function trib(itens){const t={icms:0,pis:0,cofins:0,cbs:0,ibs:0};itens.forEach(i=>{const c=CT(P(i.prod).cat),b=i.qtd*i.preco;t.icms+=b*c.icms/100;t.pis+=b*c.pis/100;t.cofins+=b*c.cofins/100;t.cbs+=b*S.rt.cbs/100;t.ibs+=b*S.rt.ibs/100});for(const k in t)t[k]=Math.round(t[k]*100)/100;return t}
function cpfOk(s){s=String(s).replace(/\D/g,'');if(s.length!==11||/^(\d)\1+$/.test(s))return false;for(let j=9;j<11;j++){let sm=0;for(let i=0;i<j;i++)sm+=+s[i]*(j+1-i);if(sm*10%11%10!==+s[j])return false}return true}
function chaveNF(n,data){const cnpj=(S.fiscal.cnpj||'').replace(/\D/g,'').padStart(14,'0').slice(-14);const b='15'+data.slice(2,4)+data.slice(5,7)+cnpj+'65001'+String(n).padStart(9,'0')+'1'+String(Math.floor(Math.random()*1e8)).padStart(8,'0');let s=0,w=2;for(let i=b.length-1;i>=0;i--){s+=+b[i]*w;w=w===9?2:w+1}const r=s%11;return (b+(r<2?0:11-r)).replace(/(\d{4})/g,'$1 ').trim()}
const proto=()=>'315'+String(Math.floor(Math.random()*1e12)).padStart(12,'0');
function seedNotas(){
  if(RAW&&RAW.demo===false)return;
  [[-4,'protetor solar facial fps 60',1,'Pix','Mariana Alves'],[-3,'serum vitamina c',2,'Crédito 1x',''],[-2,'gel de limpeza suave',1,'Pix','Camila Rocha'],[-1,'hidratante reparador',1,'Dinheiro','Beatriz Ferreira']].forEach(([d,q,n,f,c])=>{
    const p=S.produtos.find(x=>norm(x.nome).includes(q));if(!p)return;const data=addD(d),itens=[{prod:p.id,qtd:n,preco:p.preco}],num=S.nfSeq++,cli=c?cliPorNome(c):'';
    const used=baixa(p.id,n,'venda','NFC-e '+num+' (exemplo)');S.movs[0].data=data;
    S.vendas.push({id:uid(),data,cli,cpf:'',forma:f,total:n*p.preco,ex:1,itens:[{...itens[0],used}],nf:{num,serie:1,chave:chaveNF(num,data),proto:proto(),status:'Autorizada',ts:new Date(data+'T11:00').getTime(),trib:trib(itens)}});
    S.caixa.push({id:uid(),data,cli,desc:'Venda NFC-e '+num+': '+n+'× '+p.nome+' (exemplo)',tipo:'entrada',valor:n*p.preco,forma:f,cat:'Venda de produtos'})});
  S.rej.push({ts:Date.now(),data:addD(-2),motivo:'Rejeição 237: CPF do destinatário inválido.',total:100})}

let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
let save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ui={view:'inicio',fm:'',ff:'',fs:'',dia:T,est:'todos',eq:'',pcat:'Facial',cf:'todos',cart:[],vm:'prod',busca:'',mes:T.slice(0,7),imp:null,impTipo:'clientes',reset:0,rh:28};
const P=id=>S.produtos.find(x=>x.id===id)||{nome:'?',lotes:[],un:''};
const C=id=>S.clientes.find(x=>x.id===id)||{nome:'Não identificada',id:''};
const SV=id=>S.servs.find(x=>x.id===id)||{nome:'?',ins:[],preco:0,pac:[]};
const PF=id=>S.profs.find(x=>x.id===id)||{nome:'?',cor:'#888',com:0};
const qt=p=>rd(p.lotes.reduce((s,l)=>s+l.q,0));
const prox=p=>p.lotes.filter(l=>l.q>0&&l.v).map(l=>l.v).sort()[0];
function estado(p){const v=prox(p),q=qt(p);const r=[];if(p.esp)return r;
  if(v&&days(v)<0)r.push(['Lote vencido','bad']);else if(v&&days(v)<=90)r.push(['Vence em '+days(v)+' d','warn']);
  if(q<p.min)r.push([q?'Abaixo do mínimo':'Esgotado','bad']);return r}
const alertas=()=>S.produtos.reduce((n,p)=>n+(estado(p).length?1:0),0);
const saldo=cid=>S.conta.filter(x=>x.cli===cid).reduce((s,x)=>s+x.valor,0);
const pacAberto=(cid,sid)=>S.pacotes.find(p=>p.cli===cid&&p.serv===sid&&p.usadas<p.total&&!(p.ate&&p.ate<T));

function baixa(pid,q,tipo,ref){const p=P(pid);if(p.esp){S.movs.unshift({id:uid(),data:T,prod:pid,tipo,qtd:-q,lote:'sem controle',ref});return []}let rest=q;const used=[];p.lotes.sort((a,b)=>(a.v||'9').localeCompare(b.v||'9'));
  for(const l of p.lotes){if(rest<=0)break;if(l.v&&days(l.v)<0)continue;const t=Math.min(l.q,rest);if(t>0){l.q=rd(l.q-t);rest=rd(rest-t);used.push({l:l.l,v:l.v,q:t})}}
  if(rest>0)used.push({l:'sem saldo',v:'',q:rest,falta:true});
  p.lotes=p.lotes.filter(l=>l.q>0);
  S.movs.unshift({id:uid(),data:T,prod:pid,tipo,qtd:-q,lote:used.map(u=>u.l).join(', '),ref});return used}
function entrada(pid,l,v,q,ref){const p=P(pid);const x=p.lotes.find(y=>y.l===l);if(x)x.q=rd(x.q+q);else p.lotes.push({l,v,q});S.movs.unshift({id:uid(),data:T,prod:pid,tipo:'entrada',qtd:q,lote:l,ref})}

const GROUPS=[['Atendimento',[['inicio','Início'],['agenda','Agenda'],['clientes','Clientes'],['led','LED Day'],['procedimentos','Procedimentos']]],['Produtos e notas',[['vendas','Vendas'],['notas','Notas fiscais'],['estoque','Estoque'],['tributacao','Tributação']]],['Dinheiro',[['financeiro','Financeiro'],['comissoes','Comissões']]],['Sistema',[['importar','Importar planilha'],['config','Configurações'],['funcoes','Funções']]]];
const TITLES=Object.fromEntries(GROUPS.flatMap(g=>g[1]));
function nav(){document.getElementById('nav').innerHTML=GROUPS.map(([g,items])=>`<div class="ngroup"><span>${g}</span>${items.map(([k,n])=>`<button data-act="go" data-v="${k}" class="${ui.view===k?'on':''}" ${ui.view===k?'aria-current="page"':''}>${n}${k==='estoque'&&alertas()?`<span class="n">${alertas()}</span>`:''}</button>`).join('')}</div>`).join('')}
function setMenu(open){const s=document.getElementById('side'),c=document.getElementById('scrim'),b=document.getElementById('menuBtn');if(!s)return;s.classList.toggle('open',open);c.classList.toggle('open',open);if(b)b.setAttribute('aria-expanded',open?'true':'false')}
function render(){nav();document.getElementById('main').innerHTML=R[ui.view]();document.title=(TITLES[ui.view]||'Painel')+', Clínica Estética Modelo';setMenu(false);save()}
const head=(t,s,btns='')=>`<div class="head"><div><h1>${t}</h1>${s?`<p class="sub">${s}</p>`:''}</div><div class="row">${btns}</div></div>`;
const dlong=s=>{const d=new Date(s+'T12:00');return DOW[d.getDay()]+', '+d.getDate()+' de '+MES[d.getMonth()]};
const mesNome=m=>MES[+m.slice(5)-1]+' de '+m.slice(0,4);
const mesCurto=m=>MES[+m.slice(5)-1].slice(0,3)+'/'+m.slice(2,4);

const R={};
/* Início: dashboard interativo. As barras dos meses também são o filtro de período. */
const PAYS=['Pix','Dinheiro','Débito','Crédito','Outros'];
const payGroup=f=>/^Cr[eé]dito/i.test(f||'')?'Crédito':(['Pix','Dinheiro','Débito'].includes(f)?f:'Outros');
const svcOf=x=>x.s!==undefined?(!x.s?'Sem descrição':x.s==='Conta'?'Pagamento de crediário':x.s==='Led'?'LED Day':x.s):(x.cat||'Outros');
const whoOf=x=>x.n!==undefined?(x.n||'Sem nome informado'):(x.cli?C(x.cli).nome:'Sem nome informado');
const dsum=a=>a.reduce((s,x)=>s+x.valor,0);
const mshort=m=>MES[+m.slice(5)-1].slice(0,3).replace(/^./,c=>c.toUpperCase());
const cap=s=>s.replace(/^./,c=>c.toUpperCase());
function dpick(noMonth){return S.caixa.filter(x=>x.tipo==='entrada'&&(noMonth||!ui.fm||x.data.slice(0,7)===ui.fm)&&(!ui.ff||payGroup(x.forma)===ui.ff)&&(!ui.fs||svcOf(x)===ui.fs))}
function drank(rows,fn,limit){const m=new Map();rows.forEach(x=>{const k=fn(x);const o=m.get(k)||{k,v:0};o.v+=x.valor;m.set(k,o)});return [...m.values()].sort((a,b)=>b.v-a.v).slice(0,limit)}
function dreadout(x){return x.m?`<b>${brl0(x.v)}</b><span>${cap(MES[+x.m.slice(5)-1])} de ${x.m.slice(0,4)}, ${x.c} lançamentos. Toque de novo para soltar.</span>`:`<b>${brl0(x.v)}</b><span>${x.c} lançamentos no ano. Escolha um mês nas barras.</span>`}
function dmonthSum(m){const a=dpick(true).filter(x=>x.data.slice(0,7)===m);return {m,v:dsum(a),c:a.length}}

/* Visão do Início: listas ou gráficos (lembrada neste aparelho) */
const getDV=()=>{try{return localStorage.getItem('clinica-inicio-vis')==='graf'?'graf':'listas'}catch(e){return 'listas'}};
const PAYCOL={Pix:'var(--color-accent-2)',Dinheiro:'var(--color-success)','Débito':'var(--color-led)','Crédito':'var(--color-warn)',Outros:'var(--color-muted)'};
const kfmt=v=>v>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':String(Math.round(v));
function chartLine(months,ent,sai){
  const W=640,H=230,L=48,R=12,Tp=14,B=30,w=W-L-R,h=H-Tp-B,mx=Math.max(1,...ent,...sai),n=months.length,
    x=i=>L+(n<2?w/2:i*w/(n-1)),y=v=>Tp+h-v/mx*h,
    pts=a=>a.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' '),
    grid=[0,.5,1].map(f=>`<line x1="${L}" x2="${W-R}" y1="${(Tp+h-f*h).toFixed(1)}" y2="${(Tp+h-f*h).toFixed(1)}" class="gl"/><text x="${L-6}" y="${(Tp+h-f*h+4).toFixed(1)}" text-anchor="end" class="gt">${kfmt(mx*f)}</text>`).join('');
  const area=`${pts(ent)} L${x(n-1).toFixed(1)} ${Tp+h} L${x(0).toFixed(1)} ${Tp+h} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Entradas e saídas por mês">${grid}
    <path d="${area}" class="ga"/><path d="${pts(ent)}" class="g1"/><path d="${pts(sai)}" class="g2"/>
    ${ent.map((v,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" class="gp"><title>${mshort(months[i])}: ${brl0(v)}</title></circle>`).join('')}
    ${months.map((m,i)=>`<text x="${x(i).toFixed(1)}" y="${H-8}" text-anchor="middle" class="gt">${mshort(m)}</text>`).join('')}</svg>
    <div class="leg"><span><i class="dot" style="background:var(--color-accent-2)"></i>Entradas</span><span><i class="dot" style="background:var(--color-error)"></i>Saídas</span></div>`;
}
function chartDonut(items,total){
  let acc=0;
  const segs=items.map(x=>{const f=total?x.v/total*100:0,s=`<circle r="15.9155" cx="21" cy="21" class="dseg" stroke="${PAYCOL[x.k]||'var(--color-muted)'}" stroke-dasharray="${Math.max(0,f-.6).toFixed(2)} ${(100-Math.max(0,f-.6)).toFixed(2)}" stroke-dashoffset="${(25-acc).toFixed(2)}"><title>${esc(x.k)}: ${brl0(x.v)}</title></circle>`;acc+=f;return s}).join('');
  return `<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="Formas de pagamento"><circle r="15.9155" cx="21" cy="21" class="dtrack"/>${segs}</svg><div class="dmid"><b>${brl0(total)}</b><span>recebido</span></div></div>
    <ul class="rank dleg">${items.map(x=>`<li><button data-act="dpay" data-v="${esc(x.k)}" aria-pressed="${ui.ff===x.k}"><span class="name"><i class="dot" style="background:${PAYCOL[x.k]||'var(--color-muted)'}"></i>${esc(x.k)}</span><span class="val">${total?Math.round(x.v/total*100):0}%, ${brl0(x.v)}</span></button></li>`).join('')}</ul>`;
}
function chartWeek(rows){
  const D=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],v=D.map(()=>0);
  rows.forEach(x=>{v[new Date(x.data+'T12:00:00').getDay()]+=x.valor});
  const mx=Math.max(1,...v);
  return `<div class="wk" role="img" aria-label="Recebido por dia da semana">${v.map((a,i)=>`<div class="wkc"><b>${a?kfmt(a):''}</b><i style="height:${Math.max(a?2:0,a/mx*100)}%"></i><small>${D[i]}</small></div>`).join('')}</div>`;
}
R.inicio=()=>{
  const base=S.caixa.filter(x=>x.tipo==='entrada');
  const MONTHS=[...new Set(base.map(x=>x.data.slice(0,7)))].sort();
  if(ui.fm&&!MONTHS.includes(ui.fm))ui.fm='';
  const rows=dpick(false),all=dpick(true);
  const byMonth=MONTHS.map(m=>dmonthSum(m)),max=Math.max(1,...byMonth.map(x=>x.v));
  const total=dsum(rows),cnt=rows.length;
  const sai=dsum(S.caixa.filter(x=>x.tipo==='saida'&&(!ui.fm||x.data.slice(0,7)===ui.fm)));
  const ab={};S.conta.forEach(x=>ab[x.cli]=(ab[x.cli]||0)+x.valor);const abT=Object.values(ab).filter(v=>v>0.009).reduce((s,v)=>s+v,0),abN=Object.values(ab).filter(v=>v>0.009).length;
  let sub='';
  if(ui.fm){const i=MONTHS.indexOf(ui.fm);if(i>0){const diff=total-byMonth[i-1].v;if(byMonth[i-1].v)sub=`${brl0(Math.abs(diff))} ${diff>=0?'a mais':'a menos'} que ${MES[+MONTHS[i-1].slice(5)-1]}`}}
  else sub=`de ${MES[+MONTHS[0].slice(5)-1]} a ${MES[+MONTHS[MONTHS.length-1].slice(5)-1]}`;
  const sel=ui.fm?byMonth.find(x=>x.m===ui.fm):null;
  const hoje=S.agenda.filter(a=>a.data===T&&a.status!=='cancelado').sort((a,b)=>a.hora.localeCompare(b.hora));
  const al=S.produtos.filter(p=>estado(p).length).sort((a,b)=>(prox(a)||'9').localeCompare(prox(b)||'9'));
  const services=Object.entries(all.reduce((o,x)=>(o[svcOf(x)]=(o[svcOf(x)]||0)+x.valor,o),{})).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const act=ui.fm||ui.ff||ui.fs,dv=getDV();
  const list=(a,action,cur)=>{const mx=Math.max(1,...a.map(x=>x.v));return a.length?`<ul class="rank">${a.map(x=>`<li><button data-act="${action}" data-v="${esc(x.k)}" aria-pressed="${cur===x.k}"><span class="name">${esc(x.k)}</span><span class="val">${brl0(x.v)}</span><span class="meter"><i style="transform:scaleX(${(x.v/mx).toFixed(3)})"></i></span></button></li>`).join('')}</ul>`:'<p class="mut">Nada por aqui.</p>'};
  return head('Início','Hoje é '+dlong(T)+'.',`<span class="seg" role="group" aria-label="Visão do painel"><button data-act="dv" data-v="listas" aria-pressed="${dv==='listas'}">Listas</button><button data-act="dv" data-v="graf" aria-pressed="${dv==='graf'}">Gráficos</button></span><button class="btn" data-act="novoAg">Novo agendamento</button><button class="btn p" data-act="go" data-v="vendas">Nova venda</button>`)+
  `<div class="filters">
    <div class="chips" role="group" aria-label="Período"><button class="fchip" data-act="dm" data-v="" aria-pressed="${!ui.fm}">Ano todo</button>${MONTHS.map(m=>`<button class="fchip" data-act="dm" data-v="${m}" aria-pressed="${ui.fm===m}">${mshort(m)}</button>`).join('')}</div>
    <div class="row">
      <label>Forma de pagamento<select data-ch="df"><option value="">Todas</option>${PAYS.map(p=>`<option ${ui.ff===p?'selected':''}>${p}</option>`).join('')}</select></label>
      <label>Serviço<select data-ch="ds"><option value="">Todos</option>${services.map(s=>`<option ${ui.fs===s?'selected':''}>${esc(s)}</option>`).join('')}</select></label>
      <button class="btn" data-act="dclear" ${act?'':'disabled'}>Limpar filtros</button>
    </div></div>
  <div class="kpis">
    <div class="kpi"><span>Recebido</span><b>${brl0(total)}</b><span>${esc(sub)}</span></div>
    <div class="kpi"><span>Saídas</span><b>${brl0(sai)}</b><span>só as do LED Day estão nas planilhas</span></div>
    <div class="kpi"><span>Crediário em aberto</span><b style="color:var(--warn)">${brl0(abT)}</b><span>${abN} clientes devendo</span></div>
    <div class="kpi"><span>Ticket médio</span><b>${brl0(cnt?total/cnt:0)}</b><span>${cnt} lançamentos</span></div>
  </div>
  <section class="card" style="margin-bottom:var(--space-md)" aria-labelledby="hm"><h2 id="hm">Recebido por mês</h2>
    <div class="readout" id="readout" aria-live="polite">${dreadout(sel||{v:dsum(all),c:all.length,m:''})}</div>
    <div class="mbars ${ui.fm?'has-sel':''}" style="--n:${MONTHS.length}">${byMonth.map(x=>`<button class="mbar" data-act="dm" data-v="${x.m}" data-tog="1" data-mv="${x.v}" data-mc="${x.c}" aria-pressed="${ui.fm===x.m}" aria-label="${cap(MES[+x.m.slice(5)-1])}: ${brl0(x.v)}"><i style="height:${Math.max(1,x.v/max*100)}%"></i><small>${mshort(x.m)}</small></button>`).join('')}</div>
  </section>
  ${cnt&&dv==='graf'?`<div class="cols cols-g" style="margin-bottom:var(--space-md)">
    <section class="card wide"><h2>Entradas e saídas por mês</h2>${chartLine(MONTHS,byMonth.map(x=>x.v),MONTHS.map(m=>dsum(S.caixa.filter(x=>x.tipo==='saida'&&x.data.slice(0,7)===m))))}</section>
    <section class="card"><h2>Formas de pagamento</h2>${chartDonut(drank(rows,x=>payGroup(x.forma),6),total)}</section>
    <section class="card"><h2>Dia da semana que mais recebe</h2>${chartWeek(rows)}</section>
  </div>`:cnt?`<div class="cols" style="margin-bottom:var(--space-md)">
    <section class="card"><h2>Formas de pagamento</h2>${list(drank(rows,x=>payGroup(x.forma),6),'dpay',ui.ff)}</section>
    <section class="card"><h2>Serviços que mais rendem</h2>${list(drank(rows.filter(x=>svcOf(x)!=='Sem descrição'),svcOf,8),'dserv',ui.fs)}</section>
    <section class="card"><h2>Clientes que mais pagaram</h2>${list(drank(rows.filter(x=>!/^(sem nome informado|led day)$/i.test(whoOf(x))),whoOf,8),'dcli','')}</section>
  </div>`:`<section class="card" style="margin-bottom:var(--space-md)"><div class="empty"><b>Nenhum lançamento com esses filtros</b><span>Mude o período ou tire um filtro.</span><button class="btn" data-act="dclear">Limpar filtros</button></div></section>`}
  <div class="cols">
    <section class="card"><h2>Agenda de hoje</h2><ul class="list">${hoje.map(a=>`<li style="cursor:pointer" data-act="verAg" data-id="${a.id}"><span><b>${a.hora}</b>, ${esc(C(a.cli).nome)}<br><span class="mut">${esc(SV(a.serv).nome)}${pacAberto(a.cli,a.serv)?' <span class="chip acc">pacote</span>':''}</span></span><span class="chip ${ST[a.status][1]}">${ST[a.status][0]}</span></li>`).join('')||'<li class="mut">Nenhum atendimento hoje.</li>'}</ul></section>
    <section class="card"><h2>Validade chegando</h2><ul class="list">${al.slice(0,6).map(p=>`<li style="cursor:pointer" data-act="go" data-v="estoque"><span>${esc(p.nome)}<br><span class="mut">${fq(qt(p))} un, vence ${fv(prox(p))}</span></span><span>${estado(p).map(e=>`<span class="chip ${e[1]}">${e[0]}</span>`).join(' ')}</span></li>`).join('')||'<li class="mut">Tudo em ordem.</li>'}</ul>${al.length>6?`<p class="note">e mais ${al.length-6} no Estoque.</p>`:''}</section>
  </div>
  <p class="note">Entradas, LED Day, produtos, tabela de preços e a ficha de uma cliente vieram das planilhas da clínica. Os agendamentos de hoje em diante e as notas de exemplo são dados de teste.</p>`};

/* Funções: o mapa do que o projeto tem, para planejar */
const FUNCS=[
  ['inicio','Início','Painel do dia com o resumo da clínica.',['Gráfico de recebimentos por mês que também filtra a tela','Filtros por forma de pagamento e serviço','Saídas, crediário em aberto e ticket médio','Agenda de hoje e alertas de validade','Atalhos para novo agendamento e nova venda']],
  ['agenda','Agenda','Grade do dia por profissional ou sala, com horários de 30 minutos.',['Clicar num horário vazio abre o novo agendamento','Cliente nova é cadastrada na hora','Bloqueia horário ocupado pela mesma profissional','Concluir atendimento: valor, forma de pagamento, desconto de pacote e comissão','Marcar confirmado, faltou, cancelar ou reabrir','Linha da hora atual e atalhos para os dias de LED Day']],
  ['clientes','Clientes','Lista e ficha de cada cliente.',['Busca por nome ou telefone','Filtros: com saldo em aberto e com pacote em andamento','Ficha com pacotes, conta da cliente (crediário) e histórico','Nova cliente, vender pacote e receber pagamento direto da ficha']],
  ['led','LED Day','Resumo de cada edição mensal da depilação a laser.',['Vendido, em aberto, despesas e resultado por edição','Barras comparando as edições','Clique no mês abre a agenda daquele LED Day']],
  ['vendas','Vendas e NFC-e','Ponto de venda de produto ao consumidor final.',['Cliente e CPF na nota são opcionais','Carrinho com quantidade e forma de pagamento','Emissão simulada da NFC-e: autorizada baixa o estoque e lança no caixa','Rejeição da SEFAZ não grava nada e libera o número']],
  ['notas','Notas fiscais','Acompanhamento das notas emitidas por mês.',['Totais do mês: ICMS, PIS, COFINS, CBS e IBS','DANFE com QR Code fictício e XML da nota','Cancelar até 30 minutos depois, estornando estoque e caixa','Resumo mensal para o contador','Lista das tentativas rejeitadas']],
  ['estoque','Estoque','Controle de produtos com lote e validade.',['Saldo por produto e validades por lote','Filtros: vence em 90 dias, em 6 meses, sem validade','Categoria fiscal de cada produto','Entrada de estoque com lote, validade e custo','Cadastro de produto e últimas movimentações','Baixa automática pela validade mais próxima']],
  ['tributacao','Tributação','Categorias fiscais dos produtos.',['NCM, CFOP, CST e alíquotas editáveis','CBS e IBS de teste (reforma tributária)','Criar categoria e ver quantos produtos usam cada uma']],
  ['procedimentos','Procedimentos','Tabela de preços dos serviços.',['Separada por categoria','Duração, preço de uma sessão e pacotes','Cadastrar novo procedimento','Lista as divergências entre as tabelas de preço']],
  ['financeiro','Financeiro','Caixa do mês com entradas, saídas e saldo.',['Entradas, saídas, saldo e ticket médio','Entradas por tipo e por forma de pagamento','Despesas por categoria','Lançar entrada e despesa à mão']],
  ['comissoes','Comissões','Comissão por profissional, atendimento a atendimento.',['Liga e desliga a comissão em cada atendimento','Percentual padrão por profissional','Valor a pagar por profissional no mês']],
  ['importar','Importar planilha','Trazer dados de planilhas para dentro do sistema.',['Clientes e produtos com estoque, por CSV ou colando do Excel','Prévia antes de confirmar']],
  ['config','Configurações','Ajustes da clínica.',['Profissionais e salas, com comissão padrão','Dados fiscais e situação do certificado A1','Restaurar os dados de teste']],
];
const OPEN_POINTS=[
  'Preços que divergem entre as tabelas: Mounjaro 7,5 mg (700 ou 750), consulta com nutricionista (200 ou 280), PCCU (60 ou 55), PEIM (170 ou 150) e curativo.',
  'Nomes de clientes escritos de jeitos diferentes nas planilhas, que precisam ser unidos na importação.',
  'A planilha não diz quem fez cada atendimento, nem qual área foi feita em cada cliente do LED Day.',
  'O inventário não tem custo de compra, então não dá para calcular lucro por venda.',
  'LED Day aparece na planilha de entradas desde setembro e na planilha própria: contar uma vez só.',
  'Nota fiscal real depende de certificado A1, CSC da SEFAZ, NCM de cada produto e confirmação do contador.',
];
const PRIO=[['','Sem definir'],['agora','Fazer agora'],['depois','Fazer depois'],['fora','Deixar de fora']];
let PL={};try{PL=JSON.parse(localStorage.getItem('clinica-plano')||'{}')}catch(e){PL={}}
const savePL=()=>{try{localStorage.setItem('clinica-plano',JSON.stringify(PL))}catch(e){}};
const sumHTML=()=>PRIO.map(([k,n])=>`<span class="chip ${k==='agora'?'ok':''}">${n}: ${FUNCS.filter(f=>(PL[f[0]]||'')===k).length}</span>`).join('');
R.funcoes=()=>head('Funções','Tudo que o sistema faz hoje. Marque a prioridade de cada uma para planejar os próximos passos.')+
  `<div class="sum" id="sum" aria-live="polite">${sumHTML()}</div>
  <div class="plan"><nav class="plan-nav" aria-label="Funções">${FUNCS.map(f=>`<button data-act="jump" data-v="${f[0]}">${f[1]}</button>`).join('')}</nav>
  <div class="plan-list">${FUNCS.map(([id,nome,lead,itens])=>`<section class="card fn" id="fn-${id}"><div class="fn-head"><h2>${nome}</h2><button class="btn s" data-act="go" data-v="${id}">Abrir tela</button></div><p class="lead">${lead}</p><ul>${itens.map(i=>`<li>${i}</li>`).join('')}</ul>
    <div class="fn-foot"><label>Prioridade<select data-ch="prio" data-id="${id}">${PRIO.map(([k,n])=>`<option value="${k}" ${(PL[id]||'')===k?'selected':''}>${n}</option>`).join('')}</select></label></div></section>`).join('')}
  <section class="card"><h2>Pontos em aberto levantados nas planilhas</h2><ul class="open-list">${OPEN_POINTS.map(p=>`<li>${p}</li>`).join('')}</ul></section></div></div>`;

const H0=8,H1=22;
const mi=h=>+h.slice(0,2)*60+ +h.slice(3);
const ativo=a=>a.status!=='cancelado'&&a.status!=='faltou';
const lap=(a,i,f)=>mi(a.hora)<f&&i<mi(a.hora)+a.dur;
// salas: 2 atendimentos ao mesmo tempo (LED Day não conta). Devolve a sala livre (1 ou 2) ou 0 se lotado.
function salaLivre(data,i,f,pref,skip){const ov=S.agenda.filter(a=>a.data===data&&a.prof!=='led'&&ativo(a)&&a.id!==skip&&lap(a,i,f));
  const usadas=ov.map(a=>a.sala).filter(Boolean),sem=ov.length-usadas.length;const livres=[1,2].filter(n=>!usadas.includes(n));
  if(livres.length-sem<=0)return 0;if(pref&&livres.includes(pref)&&livres.length-sem>=1&&(sem===0||livres.length-sem>=1))return pref;return livres[0]}
R.agenda=()=>{const d=ui.dia,ags=S.agenda.filter(a=>a.data===d);const hrs=[];for(let h=H0;h<H1;h++)hrs.push(h);
  const RH=ui.rh=ags.some(a=>a.prof==='led')?60:28;const Ht=(H1-H0)*2*RH;
  const nowM=new Date().getHours()*60+new Date().getMinutes();
  const col=p=>`<div class="agc" data-act="slot" data-prof="${p.id}" style="height:${Ht}px;background-image:repeating-linear-gradient(to bottom,var(--line) 0 1px,transparent 1px ${RH*2}px)">${ags.filter(a=>a.prof===p.id).map((a,_,L)=>{const[h,m]=a.hora.split(':').map(Number);const top=((h*60+m)-H0*60)/30*RH;const ht=Math.max(18,a.dur/30*RH-3);
    const par=a.prof!=='led'&&ativo(a)&&L.some(b=>b!==a&&b.prof!=='led'&&ativo(b)&&lap(b,mi(a.hora),mi(a.hora)+a.dur));const lado=par?(a.sala===2?1:a.sala===1?0:(L.filter(b=>b!==a&&ativo(b)&&lap(b,mi(a.hora),mi(a.hora)+a.dur)).some(b=>b.sala!==2)?1:0)):0;
    const pos=par?`left:${lado?'50%':'4px'};right:${lado?'4px':'50%'};`:'';
    return `<div class="blk ${a.status}" data-act="verAg" data-id="${a.id}" style="top:${top+1}px;height:${ht}px;${pos}border-color:${p.cor};background:color-mix(in srgb,${p.cor} 14%,var(--bg))">${a.sala?`<span class="sala">S${a.sala}</span>`:''}<b>${a.hora} ${esc(C(a.cli).nome)}</b>${ht>34?'<br>'+esc(SV(a.serv).nome.replace('LED Day, ','')):''}</div>`}).join('')}</div>`;
  const ok=ags.filter(a=>a.status!=='cancelado');const tot=ok.reduce((s,a)=>s+(a.valor||0),0);
  const sub=ok.length+' atendimento(s)'+(tot?', '+brl0(tot)+' lançados':'')+(d>=T?', clique num horário vazio para agendar':'');
  return head(dlong(d).replace(/^./,c=>c.toUpperCase()),sub,`<button class="btn" data-act="dia" data-n="-1" aria-label="Dia anterior">‹</button><button class="btn" data-act="dia" data-n="0">Hoje</button><button class="btn" data-act="dia" data-n="1" aria-label="Próximo dia">›</button><input type="date" id="agdate" class="btn" value="${d}"><button class="btn p" data-act="novoAg">Novo agendamento</button>`)+
  `<div class="row" style="margin-bottom:12px"><span class="mut" style="font-size:13px">Ir para um LED Day:</span>${S.led.map(l=>`<button class="btn s" data-act="irDia" data-d="${l.dias[0]}">${mesCurto(l.mes)}</button>`).join('')}</div>
  <div class="scroll"><div class="ag" style="grid-template-columns:52px repeat(${S.profs.length},minmax(150px,1fr))"><div class="agh"></div>${S.profs.map(p=>`<div class="agh"><span class="dot" style="background:${p.cor}"></span>${esc(p.nome)}</div>`).join('')}
  <div class="agt" style="height:${Ht}px">${d===T&&nowM>H0*60&&nowM<H1*60?`<i class="agora" title="Agora" style="top:${(nowM-H0*60)/30*RH}px"></i>`:''}${hrs.map((h,i)=>i?`<span style="top:${i*2*RH}px">${pad(h)}:00</span>`:'').join('')}</div>${S.profs.map(col).join('')}</div></div>
  <p class="note">A clínica tem 2 salas: dá para marcar 2 atendimentos no mesmo horário (cada um numa sala, S1 e S2), mesmo com a mesma profissional. O ponto vermelho na coluna das horas mostra a hora de agora.</p>
  <p class="note">${ags.some(a=>a.prof==='led')?'Os horários do LED Day vêm da planilha "TODOS OS LED 2026"; ela não diz qual área foi feita em cada cliente.':ags.some(a=>a.ex)?'Agendamentos fictícios de demonstração do modelo.':''}</p>`};

function formAg(pre={}){const hs=[];for(let h=H0;h<H1;h++){hs.push(pad(h)+':00');hs.push(pad(h)+':30')}
  const cats=[...new Set(S.servs.map(s=>s.cat))];
  return `<div class="mh"><h2>Novo agendamento</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fAg">
  <label>Cliente (digite para procurar)<input id="agCli" list="dlCli" placeholder="Nome da cliente" required autocomplete="off"></label><datalist id="dlCli">${S.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist>
  <label>Procedimento<select id="agServ">${cats.map(c=>`<optgroup label="${esc(c)}">${S.servs.filter(s=>s.cat===c).map(s=>`<option value="${s.id}">${esc(s.nome)}, ${s.dur} min${s.preco?', '+brl0(s.preco):''}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label>Profissional / sala<select id="agProf">${S.profs.map(p=>`<option value="${p.id}" ${pre.prof===p.id?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></label>
  <label>Sala<select id="agSala"><option value="0">Automática (a que estiver livre)</option><option value="1">Sala 1</option><option value="2">Sala 2</option></select></label>
  <div class="g2"><label>Data<input type="date" id="agData" value="${pre.data||ui.dia}" required></label><label>Horário<select id="agHora">${hs.map(h=>`<option ${pre.hora===h?'selected':''}>${h}</option>`).join('')}</select></label></div>
  <p class="mut" style="font-size:13px">Se o nome não existir, a cliente é cadastrada na hora.</p>
  <div id="agErr" class="err"></div><div class="row"><button class="btn p">Agendar</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div></form>`}

function verAg(id){const a=S.agenda.find(x=>x.id===id);if(!a)return;const s=SV(a.serv),p=PF(a.prof),c=C(a.cli),pk=pacAberto(a.cli,a.serv),sd=saldo(a.cli);
  let body=`<div class="mh"><div><h2>${esc(c.nome)}</h2><p class="sub">${esc(s.nome)}, ${fd(a.data)} às ${a.hora}, ${esc(p.nome)}${a.sala?', Sala '+a.sala:''}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <p class="row"><span class="chip ${ST[a.status][1]}">${ST[a.status][0]}</span>${sd>0?`<span class="chip warn">Deve ${brl(sd)}</span>`:''}${c.id?`<button class="btn s" data-act="verCli" data-id="${c.id}">Ver ficha</button>`:''}</p>`;
  if(a.status==='concluido')body+=`<p>${a.forma==='Pacote'?'Sessão descontada do pacote.':`Lançado ${brl(a.valor)}, ${esc(a.forma)}.`}${a.com?` Comissão ${a.pct}% = ${brl(a.valor*a.pct/100)}.`:''}</p>`;
  else if(a.status==='agendado'||a.status==='confirmado')body+=`<form id="fConc" data-id="${a.id}" class="card" style="margin:10px 0"><h2>Concluir atendimento</h2>
    ${pk?`<label class="ck2"><input type="checkbox" id="cPac" checked> Descontar do pacote: sessão ${pk.usadas+1} de ${pk.total}</label>`:''}
    <div class="g2"><label>Valor cobrado<input id="cVal" type="number" step="0.01" value="${pk?0:(s.preco||'')}"></label><label>Forma de pagamento<select id="cForma">${FORMAS.map(f=>`<option>${f}</option>`).join('')}</select></label></div>
    <label class="ck2"><input type="checkbox" id="cCom" ${p.com>0?'checked':''}> Gera comissão para ${esc(p.nome)} (${p.com}%)</label>
    <p class="mut" style="font-size:13px">Crediário vai para a conta da cliente em vez do caixa.</p><button class="btn p">Concluir</button></form>
    <div class="row">${a.status==='agendado'?`<button class="btn" data-act="stAg" data-id="${a.id}" data-s="confirmado">Marcar confirmado</button>`:''}<button class="btn" data-act="stAg" data-id="${a.id}" data-s="faltou">Faltou</button><button class="btn d" data-act="stAg" data-id="${a.id}" data-s="cancelado">Cancelar horário</button></div>`;
  else body+=`<div class="row"><button class="btn" data-act="stAg" data-id="${a.id}" data-s="agendado">Reabrir</button><button class="btn d" data-act="delAg" data-id="${a.id}">Excluir</button></div>`;
  openM(body)}

let CST=null;
function cstats(){const o={};S.clientes.forEach(c=>o[c.id]={n:0,tot:0,ult:'',ab:0});
  S.caixa.forEach(x=>{if(x.tipo==='entrada'&&x.cli&&o[x.cli]){const r=o[x.cli];r.n++;r.tot+=x.valor;if(x.data>r.ult)r.ult=x.data}});
  S.agenda.forEach(a=>{if(a.cli&&o[a.cli]&&a.status==='concluido'&&a.data>o[a.cli].ult)o[a.cli].ult=a.data});
  S.conta.forEach(x=>{if(o[x.cli])o[x.cli].ab+=x.valor});return o}
R.clientes=()=>{const st=cstats();const q=norm(ui.busca);let cs=S.clientes.filter(c=>!q||norm(c.nome).includes(q)||(c.tel||'').includes(q));
  if(ui.cf==='deve')cs=cs.filter(c=>st[c.id].ab>0.009);if(ui.cf==='pac')cs=cs.filter(c=>S.pacotes.some(p=>p.cli===c.id&&p.usadas<p.total));
  cs.sort((a,b)=>ui.cf==='deve'?st[b.id].ab-st[a.id].ab:st[b.id].tot-st[a.id].tot);const shown=cs.slice(0,150);
  return head('Clientes',S.clientes.length+' nomes encontrados nas planilhas',`<input id="busca" class="btn" placeholder="Buscar nome ou telefone" value="${esc(ui.busca)}" style="min-width:220px;font-weight:400"><button class="btn p" data-act="novoCli">Nova cliente</button>`)+
  `<div class="tabs">${[['todos','Todas'],['deve','Com saldo em aberto'],['pac','Com pacote em andamento']].map(([k,n])=>`<button data-act="cf" data-k="${k}" class="${ui.cf===k?'on':''}">${n}</button>`).join('')}</div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Nome</th><th class="num">Visitas</th><th>Última</th><th class="num">Total pago</th><th class="num">Em aberto</th></tr></thead><tbody>${shown.map(c=>{const i=st[c.id];return `<tr class="ck" data-act="verCli" data-id="${c.id}"><td><b>${esc(c.nome)}</b></td><td class="num">${i.n}</td><td class="num">${i.ult?fd(i.ult):'—'}</td><td class="num">${brl(i.tot)}</td><td class="num" style="color:${i.ab>0.009?'var(--warn)':'inherit'}">${i.ab>0.009?brl(i.ab):'—'}</td></tr>`}).join('')||'<tr><td colspan="5" class="mut">Nenhuma cliente encontrada.</td></tr>'}</tbody></table></div>
  <p class="note">${cs.length>150?`Mostrando 150 de ${cs.length}. Use a busca. `:''}As planilhas escrevem o mesmo nome de jeitos diferentes (ex.: "Mariana" e "Mariana Alves"); na importação de verdade a gente junta os repetidos.</p>`};
function verCli(id){const c=C(id),sd=saldo(id);
  const pk=S.pacotes.filter(p=>p.cli===id);const ct=S.conta.filter(x=>x.cli===id).sort((a,b)=>a.data.localeCompare(b.data));
  let run=0;const ev=[...S.caixa.filter(x=>x.cli===id&&x.tipo==='entrada').map(x=>({d:x.data,t:esc(x.desc.replace(c.nome+', ','').replace(c.nome,'Atendimento')),s:brl(x.valor)+', '+esc(x.forma)})),...S.agenda.filter(a=>a.cli===id&&(a.status!=='concluido'||a.prof==='led')).map(a=>({d:a.data,t:esc(SV(a.serv).nome)+' às '+a.hora,s:`<span class="chip ${ST[a.status][1]}">${ST[a.status][0]}</span>`}))].sort((a,b)=>b.d.localeCompare(a.d));
  openM(`<div class="mh"><div><h2>${esc(c.nome)}</h2><p class="sub">${c.tel?esc(c.tel)+', ':''}${sd>0.009?`<b style="color:var(--warn)">Deve ${brl(sd)}</b>`:'Sem saldo em aberto'}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <div class="row" style="margin-bottom:14px"><button class="btn" data-act="novoAgCli" data-id="${id}">Agendar</button><button class="btn" data-act="venderPac" data-id="${id}">Vender pacote</button>${sd>0.009?`<button class="btn p" data-act="receber" data-id="${id}">Receber pagamento</button>`:''}</div>
  ${pk.length?`<h2>Pacotes</h2>${pk.map(p=>`<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><span><b>${esc(SV(p.serv).nome)}</b>, ${brl(p.valor)}</span><span class="chip ${p.usadas<p.total?'acc':'ok'}">${p.usadas} de ${p.total} sessões</span></div><div class="prog"><i style="width:${p.usadas/p.total*100}%"></i></div><span class="mut" style="font-size:13px">${p.datas.map(fd).join(', ')}</span></div>`).join('')}`:''}
  ${ct.length?`<h2 style="margin-top:14px">Conta da cliente</h2><div class="scroll"><table><thead><tr><th>Data</th><th>Lançamento</th><th class="num">Valor</th><th class="num">Saldo</th></tr></thead><tbody>${ct.map(x=>{run+=x.valor;return `<tr><td class="num">${fd(x.data)}</td><td>${esc(x.desc)}</td><td class="num" style="color:${x.valor<0?'var(--ok)':'inherit'}">${x.valor<0?'−':''}${brl(Math.abs(x.valor))}</td><td class="num">${brl(run)}</td></tr>`}).join('')}</tbody></table></div>`:''}
  <h2 style="margin-top:14px">Histórico</h2><ul class="list">${ev.slice(0,40).map(e=>`<li><span><b>${fd(e.d)}</b><br><span class="mut">${e.t}</span></span><span style="text-align:right">${e.s}</span></li>`).join('')||'<li class="mut">Sem histórico.</li>'}</ul>
`)}

R.led=()=>{const L=S.led;if(!L.length)return head('LED Day','Depilação a laser, um fim de semana por mês.')+'<div class="card"><p class="mut">Nenhuma edição registrada ainda.</p></div>';const t=k=>L.reduce((s,l)=>s+l[k],0);const mx=Math.max(1,...L.map(l=>l.bruto));
  return head('LED Day','Depilação a laser com máquina alugada, um fim de semana por mês.')+
  `<div class="kpis"><div class="kpi"><span>Vendido em 2026</span><b>${brl0(t('bruto'))}</b><span>${t('n')} atendimentos em ${L.length} edições</span></div><div class="kpi"><span>Ficou em aberto</span><b style="color:var(--warn)">${brl0(t('def'))}</b><span>${Math.round(t('def')/t('bruto')*100)}% do vendido foi no crediário</span></div><div class="kpi"><span>Despesas</span><b style="color:var(--bad)">${brl0(t('desp'))}</b><span>máquina, equipe, lanche, frete, taxas</span></div><div class="kpi"><span>Resultado</span><b style="color:var(--ok)">${brl0(t('bruto')-t('def')-t('desp'))}</b><span>recebido − despesas</span></div></div>
  <div class="card"><h2>O LED Day vendia ${brl0(L[0].bruto)} em ${MES[+L[0].mes.slice(5)-1]} e agora vende ${brl0(L[L.length-1].bruto)} por edição</h2><div class="leg"><span><span class="dot" style="background:var(--led)"></span>Recebido</span><span><span class="dot" style="background:var(--warn)"></span>Em aberto</span><span><span class="dot" style="background:var(--bad)"></span>Despesas (cabe dentro do recebido)</span></div>
  <div class="scroll"><table><thead><tr><th>Mês</th><th style="width:40%"></th><th class="num">Atend.</th><th class="num">Vendido</th><th class="num">Em aberto</th><th class="num">Despesas</th><th class="num">Resultado</th></tr></thead><tbody>
  ${L.map(l=>{const rec=l.bruto-l.def;return `<tr class="ck" data-act="irDia" data-d="${l.dias[0]}"><td style="white-space:nowrap">${mesCurto(l.mes)}<br><span class="mut" style="font-size:12px">${l.dias.map(d=>d.slice(8)).join(', ')}</span></td><td><div class="bar" style="width:${l.bruto/mx*100}%;height:14px"><i style="width:${l.desp/l.bruto*100}%;background:var(--bad)"></i><i style="width:${(rec-l.desp)/l.bruto*100}%;background:var(--led)"></i><i style="flex:1;background:var(--warn)"></i></div></td><td class="num">${l.n}</td><td class="num">${brl0(l.bruto)}</td><td class="num">${l.def?brl0(l.def):'—'}</td><td class="num">${brl0(l.desp)}</td><td class="num"><b>${brl0(rec-l.desp)}</b></td></tr>`}).join('')}</tbody></table></div></div>
  <p class="note">Clique num mês para abrir a agenda daquele LED Day. A partir de setembro os atendimentos do LED também aparecem na planilha de entradas; a demo conta uma vez só. O "líquido" escrito na planilha às vezes difere deste cálculo, porque lá há linhas com valor negativo e totais digitados à mão.</p>`};

R.vendas=()=>{const rev=S.produtos.filter(p=>p.tipo==='revenda'&&(p.esp||qt(p)>0));const tot=ui.cart.reduce((s,i)=>s+i.qtd*i.preco,0);
  return head('Vendas e NFC-e','Venda de produto ao consumidor final com emissão da nota (simulada).')+
  `<div class="tabs" style="margin-bottom:12px"><button data-act="vmode" data-v="prod" class="${ui.vm!=='serv'?'on':''}">Produto (com NFC-e)</button><button data-act="vmode" data-v="serv" class="${ui.vm==='serv'?'on':''}">Serviço (digitar, nota depois)</button><button class="btn s" data-act="togImp" style="margin-left:auto" title="Vale só para este computador">Impressão automática: ${impOn()?'ligada':'desligada'}</button></div>
  <div class="pdv">${ui.vm==='serv'?vServ():''}<form id="fVenda" class="card" ${ui.vm==='serv'?'hidden':''}><h2>Nova venda</h2>
  <div class="g2"><label>Cliente (opcional)<input id="vCli" list="dlCli2" placeholder="Consumidor final" autocomplete="off"></label><label>CPF na nota (opcional)<input id="vCpf" inputmode="numeric" placeholder="000.000.000-00"></label></div><datalist id="dlCli2">${S.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist>
  <label>Código de barras<input id="vBarcode" type="text" inputmode="numeric" autocomplete="off" placeholder="Digite ou escaneie e pressione Enter"></label>
  <div class="row" style="align-items:end"><label style="flex:1 1 240px;margin:0">Produto<select id="vProd">${rev.map(p=>`<option value="${p.id}">${esc(p.nome)}, ${brl(p.preco)}, ${p.esp?'sem código de barras':fq(qt(p))+' un'}, impostos ${pct(aliq(p))}</option>`).join('')}</select></label><label style="width:80px;margin:0">Qtd<input id="vQtd" type="number" min="1" value="1"></label><button type="button" class="btn" data-act="addItem">Adicionar</button></div>
  <div class="scroll" style="margin:12px 0"><table><thead><tr><th>Item</th><th class="num">Qtd</th><th class="num">Total</th><th></th></tr></thead><tbody>${ui.cart.map((i,k)=>`<tr><td>${esc(P(i.prod).nome)}</td><td class="num">${i.qtd}</td><td class="num">${brl(i.qtd*i.preco)}</td><td class="num"><button type="button" class="btn s" data-act="rmItem" data-k="${k}" aria-label="Remover">×</button></td></tr>`).join('')||'<tr><td colspan="4" class="mut">Adicione produtos acima.</td></tr>'}</tbody></table></div>
  <div class="g2"><label>Forma de pagamento<select id="vForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label><div style="text-align:right"><span class="mut">Total</span><div style="font-size:28px;font-weight:800">${brl(tot)}</div>${ui.cart.length?(()=>{const t=trib(ui.cart);return `<span class="mut" style="font-size:13px">Impostos na nota: ICMS ${brl(t.icms)}, PIS/COFINS ${brl(t.pis+t.cofins)}, CBS/IBS ${brl(t.cbs+t.ibs)}</span>`})():''}</div></div>
  <div id="vErr" class="err"></div><button class="btn p" ${ui.cart.length?'':'disabled'}>Finalizar e emitir NFC-e nº ${S.nfSeq}</button>
  <p class="note">Toda venda de produto emite uma NFC-e automaticamente. Ela só é autorizada se a SEFAZ aceitar: se rejeitar, o estoque não baixa e você corrige. Teste com um CPF inválido para ver a rejeição.</p></form>
  <div class="card"><h2>Vendas com nota</h2>${S.vendas.length?`<div class="scroll"><table><thead><tr><th>Data</th><th>Cliente</th><th>NFC-e</th><th class="num">Total</th></tr></thead><tbody>${S.vendas.slice().reverse().map(v=>`<tr class="ck" data-act="verNF" data-id="${v.id}"><td class="num">${fd(v.data).slice(0,5)}</td><td>${esc(C(v.cli).nome==='Não identificada'?'Consumidor final':C(v.cli).nome)}</td><td>nº ${v.nf.num} <span class="chip ${v.nf.status==='Autorizada'?'ok':'bad'}">${v.nf.status}</span></td><td class="num">${brl(v.total)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Nenhuma venda com nota ainda. Faça uma ao lado para ver a nota sair e o estoque baixar.</p>'}
  <p class="note">Hoje as vendas de produto aparecem nas entradas como "Produtos" ou "Produtos loja", sem dizer qual produto saiu, por isso o inventário não bate sozinho.</p></div></div>`};

function vServ(){const pe=(S.pend||[]).filter(x=>x.status==='pendente').length;
  return `<form id="fVServ" class="card"><h2>Serviço digitado</h2>
  <p class="mut" style="margin-top:0">Para procedimento com nome específico que não está na tabela. O valor entra no caixa agora e a nota fica <b>pendente</b> na aba Notas fiscais, para você lançar depois.</p>
  <div class="g2"><label>Cliente (opcional)<input id="sCli" list="dlCli2" placeholder="Consumidor final" autocomplete="off"></label><label>CPF na nota (opcional)<input id="sCpf" inputmode="numeric" placeholder="000.000.000-00"></label></div>
  <label>Serviço (digite o nome)<input id="sDesc" required maxlength="120" placeholder="Ex.: Peeling de diamante + máscara calmante"></label>
  <div class="g2"><label>Valor (R$)<input id="sVal" inputmode="decimal" required placeholder="0,00"></label><label>Forma de pagamento<select id="sForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label></div>
  <div id="sErr" class="err"></div><button class="btn p">Registrar e deixar nota pendente</button>
  ${pe?`<p class="note">${pe} serviço(s) aguardando nota. <a href="#notas" data-act="go" data-v="notas">Abrir Notas fiscais</a></p>`:''}</form>`}
function qr(seed){let s=seed%2147483646+1;const n=21,c=7;let r='';for(let y=0;y<n;y++)for(let x=0;x<n;x++){s=s*16807%2147483647;const f=(x<c&&y<c)||(x>=n-c&&y<c)||(x<c&&y>=n-c);const X=x%(n-c),Y=y%(n-c);
  const on=f?(X===0||X===6||Y===0||Y===6||(X>1&&X<5&&Y>1&&Y<5)):s%2;if(on)r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
  return `<svg viewBox="-1 -1 23 23" width="110" height="110" fill="currentColor" aria-label="QR Code fictício">${r}</svg>`}
function validar(d){if(d.cpf&&!cpfOk(d.cpf))return 'Rejeição 237: CPF do destinatário inválido ('+d.cpf+').';
  for(const i of d.itens){const p=P(i.prod),c=CT(p.cat);if(!/^\d{8}$/.test(c.ncm||''))return `Rejeição 778: NCM inexistente no item "${p.nome}". Cadastre o NCM da categoria "${c.nome}" em Tributação.`}return ''}
function emitir(d){const n=S.nfSeq;let i=0;const steps=['Montando o XML da NFC-e','Assinando com o certificado digital A1','Enviando para a SEFAZ-PA (homologação)','SEFAZ conferindo CPF, NCM, CFOP e valores','Autorização de uso'];
  const draw=(err,ok)=>{md.innerHTML=`<div class="mh"><h2>${err?'Nota rejeitada':ok?'Nota autorizada':'Emitindo NFC-e nº '+n}</h2></div><ol class="steps">${steps.map((s,k)=>`<li class="${k<i?'done':k===i?(err?'fail':ok?'done':'run'):''}">${esc(k===4&&ok?'Autorizada, protocolo '+ok:s)}</li>`).join('')}</ol>
    ${err?`<p class="err">${esc(err)}</p><p class="mut">Nada foi gravado: o estoque não baixou e o número ${n} continua livre.</p><div class="row"><button class="btn p" data-act="fechar">Corrigir a venda</button>${/NCM/.test(err)?'<button class="btn" data-act="goT">Abrir Tributação</button>':''}</div>`:''}
    ${ok?`<p>${brl(d.total)}, ${esc(d.forma)}. Estoque baixado e valor lançado no caixa.</p><div class="row"><button class="btn p" data-act="verNF" data-id="${d.id}">Ver DANFE</button><button class="btn" data-act="verXML" data-id="${d.id}">Ver XML</button><button class="btn" data-act="impRec" data-id="${d.id}">Imprimir recibo</button><button class="btn" data-act="fechar">Fechar</button></div>`:''}`};
  ov.hidden=false;draw();
  const tick=()=>{if(i===3){const e=validar(d);if(e){S.rej.unshift({ts:Date.now(),data:T,motivo:e,total:d.total});save();draw(e);return}}
    i++;if(i<4){draw();setTimeout(tick,600);return}
    const cli=cliPorNome(d.cliNome||''),pr=proto();
    const v={id:d.id,data:T,cli,cpf:d.cpf,forma:d.forma,total:d.total,itens:d.itens.map(it=>({...it,used:baixa(it.prod,it.qtd,'venda','NFC-e '+n)})),nf:{num:n,serie:1,chave:chaveNF(n,T),proto:pr,status:'Autorizada',ts:Date.now(),trib:trib(d.itens)}};
    S.nfSeq++;S.vendas.push(v);S.caixa.push({id:uid(),data:T,cli,desc:'Venda NFC-e '+n+': '+v.itens.map(x=>x.qtd+'× '+P(x.prod).nome).join(', '),tipo:'entrada',valor:d.total,forma:d.forma,cat:'Venda de produtos'});
    ui.cart=[];render();draw(null,pr);imprimirRec(reciboDe(v))};
  setTimeout(tick,600)}
const TPAG={'Pix':'17','Dinheiro':'01','Débito':'04'};
function xmlNF(v){const f=S.fiscal,t=v.nf.trib||trib(v.itens),k=v.nf.chave.replace(/\s/g,''),m=n=>(+n).toFixed(2);
  const det=v.itens.map((i,ix)=>{const p=P(i.prod),c=CT(p.cat),b=i.qtd*i.preco;return `    <det nItem="${ix+1}">
      <prod><cProd>${p.id.toUpperCase()}</cProd><xProd>${p.nome}</xProd><NCM>${c.ncm||'????????'}</NCM><CFOP>${c.cfop}</CFOP><uCom>UN</uCom><qCom>${i.qtd}</qCom><vUnCom>${m(i.preco)}</vUnCom><vProd>${m(b)}</vProd></prod>
      <imposto>
        <ICMS><ICMS${c.cst}><orig>0</orig><CST>${c.cst}</CST>${c.cst==='00'?`<vBC>${m(b)}</vBC><pICMS>${m(c.icms)}</pICMS><vICMS>${m(b*c.icms/100)}</vICMS>`:''}</ICMS${c.cst}></ICMS>
        <PIS><CST>${c.pis?'01':'04'}</CST><pPIS>${m(c.pis)}</pPIS><vPIS>${m(b*c.pis/100)}</vPIS></PIS>
        <COFINS><CST>${c.cofins?'01':'04'}</CST><pCOFINS>${m(c.cofins)}</pCOFINS><vCOFINS>${m(b*c.cofins/100)}</vCOFINS></COFINS>
        <IBSCBS><CST>000</CST><gIBSCBS><vBC>${m(b)}</vBC><gIBSUF><pIBSUF>${m(S.rt.ibs)}</pIBSUF><vIBSUF>${m(b*S.rt.ibs/100)}</vIBSUF></gIBSUF><gCBS><pCBS>${m(S.rt.cbs)}</pCBS><vCBS>${m(b*S.rt.cbs/100)}</vCBS></gCBS></gIBSCBS></IBSCBS>
      </imposto>
    </det>`}).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<NFe xmlns="http://www.portalfiscal.inf.br/nfe">
  <infNFe Id="NFe${k}" versao="4.00">
    <ide><cUF>15</cUF><mod>65</mod><serie>${v.nf.serie}</serie><nNF>${v.nf.num}</nNF><dhEmi>${v.data}T${new Date(v.nf.ts).toTimeString().slice(0,8)}-03:00</dhEmi><tpNF>1</tpNF><tpAmb>2</tpAmb><finNFe>1</finNFe><indFinal>1</indFinal><indPres>1</indPres></ide>
    <emit><CNPJ>${(f.cnpj||'').replace(/\D/g,'')||'00000000000000'}</CNPJ><xNome>${f.razao}</xNome><IE>${f.ie||''}</IE><CRT>${/simples/i.test(f.regime)?1:3}</CRT></emit>
${v.cpf?`    <dest><CPF>${v.cpf.replace(/\D/g,'')}</CPF></dest>\n`:''}${det}
    <total><ICMSTot><vProd>${m(v.total)}</vProd><vICMS>${m(t.icms)}</vICMS><vPIS>${m(t.pis)}</vPIS><vCOFINS>${m(t.cofins)}</vCOFINS><vNF>${m(v.total)}</vNF><vTotTrib>${m(t.icms+t.pis+t.cofins)}</vTotTrib></ICMSTot><IBSCBSTot><vBCIBSCBS>${m(v.total)}</vBCIBSCBS><vIBS>${m(t.ibs)}</vIBS><vCBS>${m(t.cbs)}</vCBS></IBSCBSTot></total>
    <pag><detPag><tPag>${TPAG[v.forma]||'03'}</tPag><vPag>${m(v.total)}</vPag></detPag></pag>
  </infNFe>
  <Signature>assinatura digital do certificado A1 da clínica</Signature>
</NFe>
<protNFe><infProt><tpAmb>2</tpAmb><chNFe>${k}</chNFe><nProt>${v.nf.proto}</nProt><cStat>${v.nf.status==='Autorizada'?100:135}</cStat><xMotivo>${v.nf.status==='Autorizada'?'Autorizado o uso da NF-e':'Evento registrado: cancelamento'}</xMotivo></infProt></protNFe>`}
function verNF(id){const v=S.vendas.find(x=>x.id===id);if(!v)return;const f=S.fiscal,t=v.nf.trib||trib(v.itens);const podeCanc=v.nf.status==='Autorizada'&&Date.now()-v.nf.ts<30*60e3;
  openM(`<div class="mh"><h2>NFC-e nº ${v.nf.num}${v.ex?' <span class="chip">exemplo</span>':''}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <div class="danfe"><div class="c"><b>${esc(f.razao)}</b><br>CNPJ ${esc(f.cnpj||'(a preencher)')}${f.ie?', IE '+esc(f.ie):''}<br>DANFE NFC-e, Documento auxiliar da nota fiscal de consumidor eletrônica</div><hr>
  ${v.itens.map(i=>{const c=CT(P(i.prod).cat);return `${esc(P(i.prod).nome)}<br>&nbsp; NCM ${esc(c.ncm||'—')}, CFOP ${c.cfop}<br>&nbsp; ${i.qtd} × ${brl(i.preco)} = ${brl(i.qtd*i.preco)}`}).join('<br>')}<hr>
  Qtd. total de itens: ${v.itens.reduce((s,i)=>s+i.qtd,0)}<br><b>Valor a pagar: ${brl(v.total)}</b><br>Forma de pagamento: ${esc(v.forma)}<hr>
  Tributos totais incidentes (Lei 12.741/2012): ${brl(t.icms+t.pis+t.cofins)}<br>&nbsp; Estadual (ICMS) ${brl(t.icms)}, Federal (PIS+COFINS) ${brl(t.pis+t.cofins)}<br>CBS ${brl(t.cbs)}, IBS ${brl(t.ibs)} (fase de teste 2026)<hr>
  Consumidor: ${v.cpf?'CPF '+esc(v.cpf):'não identificado'}<br>Nº ${v.nf.num}, Série ${v.nf.serie}, Emissão ${fd(v.data)}<br>Protocolo de autorização: ${v.nf.proto}<br>Chave de acesso:<div class="k">${v.nf.chave}</div>
  <div class="c">${qr(v.nf.num*7919)}</div><div class="c"><b>${v.nf.status==='Autorizada'?'EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO, SEM VALOR FISCAL':'NOTA CANCELADA'}</b></div></div>
  <div class="row" style="margin-top:12px"><button class="btn" data-act="verXML" data-id="${v.id}">Ver XML</button><button class="btn" data-act="impRec" data-id="${v.id}">Imprimir recibo</button>${podeCanc?`<button class="btn d" data-act="cancNF" data-id="${v.id}">Cancelar nota</button>`:''}<button class="btn" data-act="fechar">Fechar</button></div>
  <p class="note">${v.nf.status!=='Autorizada'?'Cancelamento registrado na SEFAZ; estoque e caixa foram estornados.':podeCanc?'Ainda dá para cancelar: a SEFAZ aceita até 30 minutos depois da autorização.':'Passou o prazo de 30 minutos para cancelar. Se a cliente devolver, o caminho é uma nota de devolução de entrada.'}</p>`)}

function ajustarSaldo(pid,alvo,ref){
 const p=P(pid),atual=qt(p),delta=rd(alvo-atual);if(Math.abs(delta)<0.005)return 0;
 if(delta>0){entrada(pid,'AJUSTE','',delta,ref);if(S.movs[0])S.movs[0].tipo='ajuste'}
 else{let rest=rd(-delta);const lotes=(p.lotes||[]).slice().sort((x,y)=>(x.v||'9').localeCompare(y.v||'9'));
 for(const l of lotes){if(rest<=0)break;const tirar=Math.min(+l.q||0,rest);l.q=rd(l.q-tirar);rest=rd(rest-tirar)}
 p.lotes=(p.lotes||[]).filter(l=>l.q>0);S.movs.unshift({id:uid(),data:T,prod:pid,tipo:'ajuste',qtd:delta,lote:'Vários lotes',ref})}
 return delta;
}
R.estoque=()=>{const F={todos:()=>1,vence:p=>prox(p)&&days(prox(p))<=180,semval:p=>p.lotes.some(l=>!l.v),alertas:p=>estado(p).length};const q0=norm(ui.eq||'');const acha=p=>!q0||[p.nome,p.codigoBarras,CT(p.cat).nome,...(p.lotes||[]).map(l=>l.l)].some(x=>norm(x).includes(q0));const ps=S.produtos.filter(ui.est.startsWith('cat:')?p=>p.cat===ui.est.slice(4):F[ui.est]).filter(acha);
  const val=S.produtos.reduce((s,p)=>s+qt(p)*p.preco,0),un=S.produtos.reduce((s,p)=>s+qt(p),0);
  return head('Estoque',`${fq(un)} unidades de ${S.produtos.length} produtos, ${brl0(val)} a preço de venda`,`<button class="btn p" data-act="novoProd">Novo produto / entrada</button>`)+`<div class="row" style="margin-bottom:12px"><input id="estQ" type="search" autocomplete="off" value="${esc(ui.eq||'')}" placeholder="Pesquisar por nome, código de barras, lote ou categoria" aria-label="Pesquisar no estoque" style="flex:1 1 280px">${ui.eq?`<span class="mut">${ps.length} de ${S.produtos.length} produtos</span><button class="btn s" data-act="limpaQ">Limpar</button>`:''}</div>`+
  `<div class="tabs">${[['todos','Todos'],['alertas','Vence em 90 dias ('+alertas()+')'],['vence','Vence em 6 meses'],['semval','Sem validade']].map(([k,n])=>`<button data-act="est" data-k="${k}" class="${ui.est===k?'on':''}">${n}</button>`).join('')}${ui.est.startsWith('cat:')?`<button class="on" data-act="est" data-k="todos">${esc(CT(ui.est.slice(4)).nome)} ×</button>`:''}</div>
  <style>.est{table-layout:fixed;width:100%}.est th,.est td{padding:8px 6px;overflow-wrap:anywhere}.est .tsel{width:100%;max-width:none;box-sizing:border-box;margin-bottom:4px}.est .tsel:last-child{margin-bottom:0}.est .sm{font-size:12px}</style>
  <div class="card" style="padding:4px 8px"><table class="est"><colgroup><col style="width:20%"><col style="width:23%"><col style="width:14%"><col style="width:18%"><col style="width:9%"><col style="width:16%"></colgroup><thead><tr><th>Produto</th><th>Código de barras e categoria</th><th class="num">Impostos</th><th>Saldo e validades</th><th class="num">Preço</th><th>Situação</th></tr></thead><tbody>
  ${ps.map(p=>{const c=CT(p.cat),st=c.cst==='60',ir=st?ICMS_REF:c.icms,tot=rd(ir+c.pis+c.cofins);return `<tr><td><b>${esc(p.nome)}</b><br><button class="btn s" data-act="editarProd" data-id="${p.id}">Editar produto</button></td><td>${p.esp?'<span class="mut sm">Sem código de barras (produto especial)</span>':`<input class="tsel" data-ch="barcode" data-id="${p.id}" value="${esc(p.codigoBarras||'')}" placeholder="Código manual" aria-label="Código de barras de ${esc(p.nome)}">`}<select class="tsel" data-ch="pcat2" data-id="${p.id}" aria-label="Categoria de ${esc(p.nome)}">${S.cats.map(x=>`<option value="${x.id}" ${p.cat===x.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select>${c.ncm?'':'<br><span class="chip bad">sem NCM</span>'}</td><td class="num" title="ICMS ${pct(ir)} + PIS ${pct(c.pis)} + COFINS ${pct(c.cofins)}"><b style="color:var(${st?'--ok':'--bad'})">ICMS ${pct(ir)}</b>${st?'<br><span class="chip ok sm">ST: já retido na compra</span>':'<br><span class="chip bad sm">Cobrado na venda</span>'}<br><span class="mut sm">${brl(p.preco*ir/100)}/un</span><br><span class="mut sm">Total ${pct(tot)} (${brl(p.preco*tot/100)})</span></td><td>${p.esp?'<span class="chip">sem controle</span>':`<b>${fq(qt(p))} un</b><br>`+(p.lotes.slice().sort((x,y)=>(x.v||'9').localeCompare(y.v||'9')).map(l=>`<span class="sm" style="white-space:nowrap;color:${l.v&&days(l.v)<0?'var(--bad)':l.v&&days(l.v)<=90?'var(--warn)':'inherit'}">${fv(l.v)}, ${fq(l.q)} un</span>`).join('<br>')||'<span class="mut sm">sem saldo</span>')}</td><td class="num">${p.preco?brl(p.preco):'—'}</td><td>${estado(p).map(e=>`<span class="chip ${e[1]}">${e[0]}</span>`).join('<br>')||'<span class="chip ok">OK</span>'}</td></tr>`}).join('')}</tbody></table></div>
  ${S.movs.length?`<h2 style="margin-top:24px">Últimas movimentações</h2><div class="scroll"><table><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="num">Qtd</th><th>Origem</th></tr></thead><tbody>${S.movs.slice(0,15).map(m=>`<tr><td class="num">${fd(m.data).slice(0,5)}</td><td>${esc(P(m.prod).nome)}</td><td><span class="chip ${m.qtd>0?'ok':''}">${m.tipo}</span></td><td class="num">${m.qtd>0?'+':''}${fq(m.qtd)}</td><td class="mut">${esc(m.ref)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <p class="note">Vindo do "INVENTARIO DE TODOS OS PRODUTOS". A planilha tem uma linha por unidade e os dias da validade sobem de 1 em 1 (01/12, 02/12, 03/12…), então aqui agrupei por produto e por mês de validade. Ela não tem custo de compra; com o custo, o sistema mostra o lucro de cada venda.</p>`};

R.notas=()=>{const vs=S.vendas.filter(v=>v.data.startsWith(ui.mes)).slice().sort((a,b)=>b.nf.num-a.nf.num);const au=vs.filter(v=>v.nf.status==='Autorizada');
  const sm=k=>au.reduce((s,v)=>s+((v.nf.trib||trib(v.itens))[k]||0),0);const rj=S.rej.filter(r=>r.data.startsWith(ui.mes));
  return head('Notas fiscais',mesNome(ui.mes)+', NFC-e modelo 65, série 1, ambiente de homologação (teste)',`<input type="month" id="mes" class="btn" value="${ui.mes}"><button class="btn" data-act="resumo">Resumo para o contador</button><button class="btn p" data-act="go" data-v="vendas">Nova venda</button>`)+
  `<div class="flow"><div class="st"><b>1. Venda no caixa</b>produto, cliente, forma de pagamento</div><div class="st"><b>2. XML + assinatura</b>certificado A1 da clínica</div><div class="st"><b>3. SEFAZ-PA</b>confere e autoriza em segundos</div><div class="st"><b>4. DANFE</b>cupom com QR Code para a cliente</div><div><b>5. Contador</b>recebe os XMLs do mês</div><div><b>6. Receita Federal</b>contador declara (SPED, DCTFWeb)</div></div>
  <div class="kpis"><div class="kpi"><span>Notas autorizadas</span><b>${au.length}</b><span>${brl(au.reduce((s,v)=>s+v.total,0))} em produtos</span></div><div class="kpi"><span>ICMS destacado (estadual)</span><b>${brl(sm('icms'))}</b></div><div class="kpi"><span>PIS + COFINS (federal)</span><b>${brl(sm('pis')+sm('cofins'))}</b></div><div class="kpi"><span>CBS + IBS (teste 2026)</span><b>${brl(sm('cbs')+sm('ibs'))}</b><span>informativo, não é cobrado em 2026</span></div><div class="kpi"><span>Rejeitadas / canceladas</span><b>${rj.length} / ${vs.length-au.length}</b></div></div>
  ${pendHTML()}
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Nº</th><th>Data</th><th>Cliente</th><th>Itens</th><th class="num">Valor</th><th class="num">ICMS</th><th class="num">PIS/COFINS</th><th class="num">CBS/IBS</th><th>Situação</th></tr></thead><tbody>
  ${vs.map(v=>{const t=v.nf.trib||trib(v.itens);return `<tr class="ck" data-act="verNF" data-id="${v.id}"><td class="num"><b>${v.nf.num}</b></td><td class="num">${fd(v.data).slice(0,5)}</td><td>${esc(v.cli?C(v.cli).nome:'Consumidor final')}</td><td>${v.itens.map(i=>i.qtd+'× '+esc(P(i.prod).nome)).join('<br>')}</td><td class="num">${brl(v.total)}</td><td class="num">${brl(t.icms)}</td><td class="num">${brl(t.pis+t.cofins)}</td><td class="num">${brl(t.cbs+t.ibs)}</td><td><span class="chip ${v.nf.status==='Autorizada'?'ok':'bad'}">${v.nf.status}</span>${v.ex?' <span class="chip">exemplo</span>':''}</td></tr>`}).join('')||'<tr><td colspan="9" class="mut">Nenhuma nota neste mês.</td></tr>'}</tbody></table></div>
  ${rj.length?`<h2 style="margin-top:22px">Tentativas rejeitadas pela SEFAZ</h2><ul class="list">${rj.map(r=>`<li><span><b>${fd(r.data)}</b>, ${brl(r.total)}<br><span class="mut">${esc(r.motivo)}</span></span><span class="chip bad">não emitida</span></li>`).join('')}</ul>`:''}
  <p class="note">A NFC-e não vai direto para a Receita Federal: quem autoriza é a SEFAZ do Pará. A Receita recebe os dados pela declaração que o contador faz todo mês com os XMLs, e a partir de 2026 a CBS (o imposto federal novo) já vem informada em cada nota. Os produtos das notas de exemplo saíram do estoque de verdade.</p>`};
function pendHTML(){const L=(S.pend||[]).filter(x=>x.status==='pendente'||x.data.startsWith(ui.mes));if(!L.length)return '';
  const pe=L.filter(x=>x.status==='pendente');
  return `<div class="card" style="margin-bottom:16px"><h2>Serviços para lançar nota (${pe.length} pendente${pe.length===1?'':'s'}${pe.length?', '+brl(pe.reduce((t,x)=>t+x.valor,0)):''})</h2><div class="scroll"><table><thead><tr><th>Data</th><th>Cliente</th><th>Serviço</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead><tbody>
  ${L.slice().sort((a,b)=>(a.status===b.status?0:a.status==='pendente'?-1:1)||b.data.localeCompare(a.data)).map(x=>`<tr><td class="num">${fd(x.data).slice(0,5)}</td><td>${esc(x.cliNome||'Consumidor final')}${x.cpf?'<br><span class="mut">CPF '+esc(x.cpf)+'</span>':''}</td><td>${esc(x.desc)}<br><span class="mut">${esc(x.forma)}</span></td><td class="num">${brl(x.valor)}</td><td>${x.status==='pendente'?'<span class="chip bad">pendente</span>':'<span class="chip ok">lançada'+(x.num?' nº '+esc(x.num):'')+'</span>'}</td><td class="num">${x.status==='pendente'?`<button class="btn s p" data-act="pendOk" data-id="${x.id}">Lançada</button> <button class="btn s" data-act="pendDel" data-id="${x.id}" aria-label="Excluir">×</button>`:''}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Esses serviços já estão no caixa. Emita a nota no sistema da prefeitura ou do contador e depois toque em "Lançada" para dar baixa na pendência.</p></div>`}
function resumo(){const m=ui.mes,au=S.vendas.filter(v=>v.data.startsWith(m)&&v.nf.status==='Autorizada');const g={};
  au.forEach(v=>v.itens.forEach(i=>{const c=CT(P(i.prod).cat),b=i.qtd*i.preco;const r=g[c.id||'x']=g[c.id||'x']||{c,b:0,icms:0,pis:0,cofins:0,cbs:0,ibs:0};r.b+=b;r.icms+=b*c.icms/100;r.pis+=b*c.pis/100;r.cofins+=b*c.cofins/100;r.cbs+=b*S.rt.cbs/100;r.ibs+=b*S.rt.ibs/100}));
  const rows=Object.values(g),T2=k=>rows.reduce((s,r)=>s+r[k],0),nums=au.map(v=>v.nf.num).sort((a,b)=>a-b);
  openM(`<div class="mh"><div><h2>Resumo fiscal de ${mesNome(m)}</h2><p class="sub">${au.length} NFC-e autorizadas${nums.length?`, nº ${nums[0]} a ${nums[nums.length-1]}`:''}, ${S.vendas.filter(v=>v.data.startsWith(m)&&v.nf.status!=='Autorizada').length} cancelada(s)</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <div class="scroll"><table><thead><tr><th>Categoria, NCM, CFOP</th><th class="num">Base</th><th class="num">ICMS</th><th class="num">PIS</th><th class="num">COFINS</th><th class="num">CBS/IBS</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.c.nome)}<br><span class="mut">${esc(r.c.ncm||'sem NCM')}, ${r.c.cfop}, CST ${r.c.cst}</span></td><td class="num">${brl(r.b)}</td><td class="num">${brl(r.icms)}</td><td class="num">${brl(r.pis)}</td><td class="num">${brl(r.cofins)}</td><td class="num">${brl(r.cbs+r.ibs)}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">Sem notas no mês.</td></tr>'}
  ${rows.length?`<tr><td><b>Total</b></td><td class="num"><b>${brl(T2('b'))}</b></td><td class="num"><b>${brl(T2('icms'))}</b></td><td class="num"><b>${brl(T2('pis'))}</b></td><td class="num"><b>${brl(T2('cofins'))}</b></td><td class="num"><b>${brl(T2('cbs')+T2('ibs'))}</b></td></tr>`:''}</tbody></table></div>
  <p class="note">No sistema de verdade este resumo vai por e-mail para o contador junto com um .zip de todos os XMLs do mês (autorizados e cancelados), que é o que ele usa para declarar na Receita. Aqui é só a prévia.</p><div class="row"><button class="btn p" data-act="fechar">Fechar</button></div>`)}
R.tributacao=()=>`${head('Tributação','Categorias fiscais dos produtos e as alíquotas que vão em cada nota')}
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Categoria</th><th>NCM</th><th>CFOP</th><th>CST</th><th class="num">ICMS %</th><th class="num">PIS %</th><th class="num">COFINS %</th><th class="num">Total</th><th class="num">Produtos</th></tr></thead><tbody>
  ${S.cats.map(c=>`<tr><td style="min-width:200px"><input class="tin" data-ch="cat" data-id="${c.id}" data-k="nome" value="${esc(c.nome)}"><span class="mut" style="font-size:12px">${esc(c.obs||'')}</span></td><td style="min-width:110px"><input class="tin" data-ch="cat" data-id="${c.id}" data-k="ncm" value="${esc(c.ncm)}" placeholder="8 dígitos" inputmode="numeric">${c.ncm?'':'<span class="chip bad">falta</span>'}</td><td><input class="tin" data-ch="cat" data-id="${c.id}" data-k="cfop" value="${esc(c.cfop)}" inputmode="numeric"></td><td><input class="tin" data-ch="cat" data-id="${c.id}" data-k="cst" value="${esc(c.cst)}" inputmode="numeric"></td>${['icms','pis','cofins'].map(k=>`<td><input class="tin num" type="number" step="0.01" min="0" data-ch="cat" data-id="${c.id}" data-k="${k}" value="${c[k]}"></td>`).join('')}<td class="num"><b id="tot_${c.id}">${pct(c.icms+c.pis+c.cofins)}</b></td><td class="num"><button class="btn s" data-act="estCat" data-id="${c.id}">${S.produtos.filter(p=>p.cat===c.id).length}</button></td></tr>`).join('')}</tbody></table></div>
  <div class="cols" style="margin-top:18px"><form id="fCat" class="card"><h2>Nova categoria</h2><label>Nome<input id="kNome" required></label><div class="g2"><label>NCM<input id="kNcm" inputmode="numeric" placeholder="33049910"></label><label>ICMS %<input id="kIcms" type="number" step="0.01" value="19"></label><label>PIS %<input id="kPis" type="number" step="0.01" value="0.65"></label><label>COFINS %<input id="kCof" type="number" step="0.01" value="3"></label></div><button class="btn p">Criar categoria</button></form>
  <div class="card"><h2>Reforma tributária: CBS e IBS</h2><p class="mut" style="margin-top:0">Em 2026 toda nota já precisa informar os impostos novos, com alíquota de teste. Eles não são cobrados neste ano.</p><div class="g2"><label>CBS (federal) %<input class="tin" type="number" step="0.01" data-ch="rt" data-k="cbs" value="${S.rt.cbs}"></label><label>IBS (estadual/municipal) %<input class="tin" type="number" step="0.01" data-ch="rt" data-k="ibs" value="${S.rt.ibs}"></label></div></div>
  <div class="card"><h2>Antes de valer de verdade</h2><ul class="list"><li>Pensado para Lucro Presumido no Pará (ICMS 19%, PIS 0,65% e COFINS 3%). O contador precisa confirmar cada linha.</li><li>Cosméticos, higiene, cabelo e medicamentos têm o ICMS cobrado antes, por substituição tributária (CST 60, CFOP 5405, ICMS 0 na nota), e PIS/COFINS monofásico (já pago pelo fabricante). Vale quando a compra veio com ST destacada; se o fornecedor não reteve, avise o contador.</li><li>Suplementos, balança e roupa pagam ICMS normal e PIS/COFINS cumulativo. O NCM da roupa (6109.10.00, camiseta de algodão) deve ser trocado se a peça for de outro tipo.</li><li>Se a clínica for do Simples Nacional, a nota não destaca ICMS nem PIS/COFINS (CSOSN 102) e o imposto sai no DAS.</li></ul></div></div>`;
R.procedimentos=()=>{const cats=[...new Set(S.servs.map(s=>s.cat))];const ss=S.servs.filter(s=>s.cat===ui.pcat);
  return head('Procedimentos',S.servs.length+' itens na tabela de preços',`<button class="btn p" data-act="novoServ">Novo procedimento</button>`)+
  `<div class="tabs">${cats.map(c=>`<button data-act="pcat" data-k="${esc(c)}" class="${ui.pcat===c?'on':''}">${esc(c)} (${S.servs.filter(s=>s.cat===c).length})</button>`).join('')}</div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Procedimento</th><th class="num">Duração</th><th class="num">1 sessão</th><th>Pacotes</th><th>Observação</th></tr></thead><tbody>${ss.map(s=>`<tr><td><b>${esc(s.nome.replace('LED Day, ',''))}</b></td><td class="num">${s.dur} min</td><td class="num">${s.preco?brl(s.preco):'—'}</td><td>${s.pac.map(([n,p])=>`<span style="white-space:nowrap">${n} sessões ${brl0(p)} <span class="mut">(${brl0(p/n)} cada)</span></span>`).join('<br>')||'<span class="mut">—</span>'}</td><td class="mut">${esc(s.obs)}</td></tr>`).join('')}</tbody></table></div>
  <div class="card" style="margin-top:18px"><h2>Divergências na tabela de preços</h2><ul class="list"><li>Mounjaro 7,5 mg: 700 numa tabela, 750 na outra.</li><li>Consulta com nutricionista: 200 e 280.</li><li>PCCU: 60 e 55.</li><li>PEIM (microvasos): tabela diz 170, mas em pacotes promocionais sai a 150 por sessão.</li><li>Curativo: "80 a 50" numa tabela e 50 na outra.</li></ul><p class="note">As durações não estão na planilha (só em algumas massagens); coloquei estimativas para a agenda funcionar.</p></div>`};

R.financeiro=()=>{const cx=S.caixa.filter(c=>c.data.startsWith(ui.mes)).sort((a,b)=>b.data.localeCompare(a.data));const E=cx.filter(c=>c.tipo==='entrada'),Sa=cx.filter(c=>c.tipo==='saida');
  const te=E.reduce((s,c)=>s+c.valor,0),ts=Sa.reduce((s,c)=>s+c.valor,0);const by=(arr,k)=>{const o={};arr.forEach(c=>o[c[k]]=(o[c[k]]||0)+c.valor);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
  const bars=(rows,mx,col)=>rows.map(([k,v])=>`<div class="brow"><span>${esc(k)}</span><div class="bar" style="width:${mx?v/mx*100:0}%"><i style="flex:1;background:${col}"></i></div><span class="num">${brl0(v)}</span></div>`).join('')||'<p class="mut">Nada no mês.</p>';
  const bc=by(E,'cat'),bf=by(E,'forma'),bd=by(Sa,'cat'),mx=Math.max(1,...bc.map(x=>x[1]),...bf.map(x=>x[1]));
  return head('Financeiro',mesNome(ui.mes),`<input type="month" id="mes" class="btn" value="${ui.mes}"><button class="btn" data-act="lanc" data-t="entrada">Lançar entrada</button><button class="btn p" data-act="lanc" data-t="saida">Lançar despesa</button>`)+
  `<div class="kpis"><div class="kpi"><span>Entradas</span><b style="color:var(--ok)">${brl(te)}</b><span>${E.length} lançamentos</span></div><div class="kpi"><span>Saídas</span><b style="color:var(--bad)">${brl(ts)}</b></div><div class="kpi"><span>Saldo</span><b>${brl(te-ts)}</b></div><div class="kpi"><span>Ticket médio</span><b>${brl(E.length?te/E.length:0)}</b></div></div>
  <div class="cols" style="margin-bottom:20px"><div class="card"><h2>Entradas por tipo</h2>${bars(bc,mx,'var(--acc)')}</div><div class="card"><h2>Entradas por forma de pagamento</h2>${bars(bf,mx,'var(--ok)')}</div><div class="card"><h2>Despesas</h2>${bars(bd,Math.max(1,...bd.map(x=>x[1])),'var(--bad)')}<p class="note">As planilhas só trazem as despesas do LED Day. Aluguel, contas, compras e salários entram aqui quando forem lançados.</p></div></div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Data</th><th>Descrição</th><th>Tipo</th><th>Forma</th><th class="num">Valor</th></tr></thead><tbody>${cx.slice(0,300).map(c=>`<tr><td class="num">${fd(c.data).slice(0,5)}</td><td>${esc(c.desc)}</td><td class="mut">${esc(c.cat)}</td><td>${esc(c.forma)}</td><td class="num" style="color:${c.tipo==='entrada'?'var(--ok)':'var(--bad)'}">${c.tipo==='entrada'?'':'−'}${brl(c.valor)}</td></tr>`).join('')||'<tr><td colspan="5" class="mut">Nenhum lançamento.</td></tr>'}</tbody></table></div>
  <p class="note">${cx.length>300?'Mostrando os 300 mais recentes. ':''}"Pagamento de conta" são as linhas com serviço "CONTA" na planilha: alguém pagando algo que ficou em aberto. Hoje não dá para saber o que foi pago; no sistema cada pagamento abate a conta da cliente.</p>`};

R.comissoes=()=>{const at=S.agenda.filter(a=>a.status==='concluido'&&a.data.startsWith(ui.mes)&&a.prof!=='led').sort((a,b)=>b.data.localeCompare(a.data));
  return head('Comissões',mesNome(ui.mes)+', marque ou desmarque se cada atendimento gera comissão',`<input type="month" id="mes" class="btn" value="${ui.mes}">`)+
  `<div class="kpis">${S.profs.filter(p=>p.id!=='led').map(p=>{const m=at.filter(a=>a.prof===p.id),c=m.filter(a=>a.com);const v=c.reduce((s,a)=>s+a.valor*a.pct/100,0);
    return `<div class="kpi" style="border-left:4px solid ${p.cor}"><span>${esc(p.nome)}</span><b>${brl(v)}</b><span>${c.length} de ${m.length} atendimento(s) com comissão</span></div>`}).join('')}</div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Data</th><th>Profissional</th><th>Procedimento, cliente</th><th class="num">Valor</th><th class="num">%</th><th>Comissão?</th><th class="num">A pagar</th></tr></thead><tbody>${at.map(a=>`<tr><td class="num">${fd(a.data).slice(0,5)}</td><td><span class="dot" style="background:${PF(a.prof).cor}"></span>${esc(PF(a.prof).nome)}</td><td>${esc(SV(a.serv).nome)}<br><span class="mut">${esc(C(a.cli).nome)}</span></td><td class="num">${brl(a.valor)}</td><td class="num">${a.pct}%</td><td><label class="ck2" style="margin:0"><input type="checkbox" data-ch="com" data-id="${a.id}" ${a.com?'checked':''}> ${a.com?'Sim':'Não'}</label></td><td class="num">${a.com?brl(a.valor*a.pct/100):'—'}</td></tr>`).join('')||'<tr><td colspan="7" class="mut">Nenhum atendimento concluído pela agenda neste mês. Conclua um na Agenda para ver aparecer aqui.</td></tr>'}</tbody></table></div>
  <p class="note">As planilhas não dizem quem fez cada atendimento. Despesas operacionais fixas do evento entram na categoria LED Day. Cadastre as profissionais e o % em Configurações.</p>`};

const IMP={clientes:['nome','telefone','cpf'],produtos:['nome','unidade','preco','minimo','lote','validade','quantidade']};
function parse(txt){const ls=txt.split(/\r?\n/).filter(l=>l.trim());if(ls.length<2)return null;const sp=ls[0].includes('\t')?'\t':ls[0].includes(';')?';':',';
  const h=ls[0].split(sp).map(norm);return ls.slice(1).map(l=>{const c=l.split(sp);const o={};h.forEach((k,i)=>o[k]=(c[i]||'').trim());return o})}
const num=s=>parseFloat(String(s||'0').replace(/[^\d,.-]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'))||0;
const dt=s=>{s=String(s||'');const m=s.match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:/^\d{4}-\d{2}-\d{2}$/.test(s)?s:''};
R.importar=()=>{const cols=IMP[ui.impTipo];const rows=ui.imp;
  return head('Importar planilha','Os dados desta demo já vieram de 5 planilhas da clínica. Aqui dá para trazer mais.')+
  `<div class="cols"><div class="card"><div class="tabs">${['clientes','produtos'].map(k=>`<button data-act="impT" data-k="${k}" class="${ui.impTipo===k?'on':''}">${k==='clientes'?'Clientes':'Produtos e estoque'}</button>`).join('')}</div>
  <p>A primeira linha precisa ter estes títulos (a ordem não importa):</p><p><code>${cols.join(', ')}</code></p>
  <label>Arquivo CSV (Excel: Salvar como → CSV)<input type="file" id="impFile" accept=".csv,.txt"></label>
  <label>…ou copie as células no Excel e cole aqui<textarea id="impTxt" rows="5" placeholder="${cols.join('\t')}"></textarea></label>
  <button class="btn" data-act="impLer">Ler dados colados</button></div>
  <div class="card"><h2>Prévia</h2>${rows?`<div class="scroll"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,15).map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mut">${rows.length} linha(s) lida(s).</p><button class="btn p" data-act="impOk">Importar ${rows.length} linha(s)</button>`:'<p class="mut">Escolha um arquivo ou cole os dados para ver a prévia antes de importar.</p>'}</div>
  <div class="card"><h2>O que veio de cada planilha</h2><ul class="list"><li><span><b>ENTRADA 01-2026</b><br><span class="mut">Entradas de janeiro a novembro e os nomes das clientes</span></span></li><li><span><b>TODOS OS LED 2026</b><br><span class="mut">Horários, valores, crediário e despesas de cada LED Day</span></span></li><li><span><b>INVENTARIO DE TODOS OS PRODUTOS</b><br><span class="mut">Produtos, quantidades, validades e preço de venda</span></span></li><li><span><b>valores dos serviços</b><br><span class="mut">Tabela de procedimentos e pacotes</span></span></li><li><span><b>Ficha de pacotes e crediário</b><br><span class="mut">Modelo de pacotes de sessões e conta corrente de clientes</span></span></li></ul></div></div>`};

R.config=()=>`${head('Configurações','')}<div class="cols"><div class="card"><h2>Profissionais e salas</h2><div class="scroll"><table><thead><tr><th>Nome</th><th class="num">Comissão padrão</th></tr></thead><tbody>${S.profs.map(p=>`<tr><td><span class="dot" style="background:${p.cor}"></span>${esc(p.nome)}</td><td class="num"><input type="number" min="0" max="100" value="${p.com}" data-ch="pct" data-id="${p.id}" style="width:70px;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg)"> %</td></tr>`).join('')}</tbody></table></div>
  <form id="fProf" class="row" style="margin-top:12px"><input id="pfNome" placeholder="Nome da profissional" required class="btn" style="flex:1 1 180px;font-weight:400"><button class="btn">Adicionar</button></form></div>
  <div class="card"><h2>Dados fiscais (para emitir NFC-e)</h2><form id="fFisc">${[['razao','Razão social'],['cnpj','CNPJ'],['ie','Inscrição estadual'],['regime','Regime tributário'],['provedor','Provedor da API de notas']].map(([k,n])=>`<label>${n}<input id="fi_${k}" value="${esc(S.fiscal[k])}"></label>`).join('')}
  <p>Certificado digital A1: <span class="chip ${S.fiscal.cert==='não enviado'?'warn':'ok'}">${esc(S.fiscal.cert)}</span></p><button class="btn p">Salvar</button></form>
  <p class="note">Para emitir de verdade também precisa do CSC (gerado no site da SEFAZ) e do NCM/CFOP de cada produto, que o contador informa. A planilha do LED já lança "6% de imposto gov" e "2% Cielo" como despesa: isso vira automático.</p></div>
  <div class="card"><h2>Dados da demonstração</h2><p class="mut">Desfaz tudo que foi mexido e recarrega os dados das planilhas.</p><button class="btn d" data-act="reset">${ui.reset?'Clique de novo para confirmar':'Restaurar dados originais'}</button></div></div>`;

const ov=document.getElementById('ov'),md=document.getElementById('md');
function openM(h){md.innerHTML=h;ov.hidden=false;md.scrollTop=0}
function closeM(){ov.hidden=true;md.innerHTML=''}
const AGIMP='http://127.0.0.1:3902',impOn=()=>localStorage.getItem('clinica-imp')==='1';
function reciboDe(v){const f=S.fiscal;return {clinica:f.razao,cnpj:f.cnpj,titulo:v.nf?'NFC-e (comprovante)':'COMPROVANTE DE VENDA',numero:v.nf?v.nf.num:'',cliente:v.cliNome||(v.cli&&C(v.cli).nome!=='Não identificada'?C(v.cli).nome:''),itens:v.itens.map(i=>({nome:P(i.prod).nome,qtd:i.qtd,preco:i.preco})),desconto:Math.round(v.itens.reduce((s,i)=>s+(+i.dsc||0),0)*100)/100,subtotal:Math.round((v.total+v.itens.reduce((s,i)=>s+(+i.dsc||0),0))*100)/100,total:v.total,forma:v.forma,rodape:v.nf?'Chave: '+v.nf.chave.replace(/\s/g,''):'Nota fiscal sera enviada depois'}}
function imprimirRec(d,manual){if(!manual&&!impOn())return;try{const b=new Blob([JSON.stringify(d)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='recibo-clinica-'+Date.now()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Recibo enviado para a impressora (o agente imprime em instantes)')}catch(e){toast('Não imprimiu: '+e.message)}}
let tt;function toast(m){const t=document.getElementById('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2800)}
const val=id=>(document.getElementById(id)||{}).value||'';
function go(v){ui.view=v;ui.reset=0;if(location.hash!=='#'+v)try{history.replaceState(null,'','#'+v)}catch(e){}render();window.scrollTo(0,0)}
function cliPorNome(n){n=n.trim();if(!n)return '';const k=norm(n);let c=S.clientes.find(x=>norm(x.nome)===k);if(!c){c={id:uid(),nome:n,tel:'',cpf:''};S.clientes.push(c)}return c.id}
function pacForm(id){const ss=S.servs.filter(s=>s.pac.length||s.preco);
  openM(`<div class="mh"><h2>Vender pacote, ${esc(C(id).nome)}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fPac" data-id="${id}">
  <label>Procedimento e pacote<select id="pkOpt">${ss.map(s=>[...(s.pac.length?s.pac:[]),...(s.preco&&!s.pac.length?[[4,s.preco*4*.9]]:[])].map(([n,p])=>`<option value="${s.id}|${n}|${p}">${esc(s.nome)}, ${n} sessões, ${brl0(p)}</option>`).join('')).join('')}</select></label>
  <label>Forma de pagamento<select id="pkForma">${FORMAS.map(f=>`<option>${f}</option>`).join('')}</select></label>
  <p class="mut" style="font-size:13px">Procedimentos sem pacote na tabela aparecem com 4 sessões e 10% de desconto, como diz a regra do microagulhamento. No crediário, o valor vai para a conta da cliente.</p><button class="btn p">Vender</button></form>`)}

ov.addEventListener('click',e=>{if(e.target===ov)closeM()});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,id=el.dataset.id;
  if(a==='go')go(el.dataset.v);
  else if(a==='fechar')closeM();
  else if(a==='togImp'){localStorage.setItem('clinica-imp',impOn()?'0':'1');render();toast(impOn()?'Impressão automática ligada neste computador':'Impressão automática desligada')}
  else if(a==='impRec'){const v=S.vendas.find(x=>x.id===id);if(v)imprimirRec(reciboDe(v),1)}
  else if(a==='dia'){ui.dia=+el.dataset.n?addD(+el.dataset.n,ui.dia):T;render()}
  else if(a==='irDia'){ui.dia=el.dataset.d;go('agenda')}
  else if(a==='mesFin'){ui.mes=el.dataset.m;go('financeiro')}
  else if(a==='novoAg')openM(formAg());
  else if(a==='novoAgCli'){openM(formAg({data:ui.dia>=T?ui.dia:T}));document.getElementById('agCli').value=C(id).nome}
  else if(a==='slot'){if(e.target!==el)return;const m=H0*60+Math.floor(e.offsetY/ui.rh)*30;openM(formAg({prof:el.dataset.prof,data:ui.dia,hora:pad(Math.floor(m/60))+':'+pad(m%60)}))}
  else if(a==='verAg')verAg(id);
  else if(a==='stAg'){const g=S.agenda.find(x=>x.id===id);g.status=el.dataset.s;closeM();render();toast('Horário: '+ST[g.status][0].toLowerCase())}
  else if(a==='delAg'){S.agenda=S.agenda.filter(x=>x.id!==id);closeM();render();toast('Agendamento excluído')}
  else if(a==='addItem'){const codigo=val('vBarcode').trim(),p=codigo?S.produtos.find(x=>String(x.codigoBarras||'').trim()===codigo):P(val('vProd')),q=Math.max(1,parseInt(val('vQtd'))||1);if(!p||!p.id){if(codigo)toast('Código não encontrado. Cadastre-o no Estoque.');return}if(p.tipo!=='revenda'||(!p.esp&&qt(p)<=0)){toast('Produto sem saldo ou não disponível para venda.');return}const ja=ui.cart.find(i=>i.prod===p.id);if(ja)ja.qtd+=q;else ui.cart.push({prod:p.id,qtd:q,preco:p.preco});const cli=val('vCli'),cpf=val('vCpf'),f=val('vForma');render();document.getElementById('vCli').value=cli;document.getElementById('vCpf').value=cpf;document.getElementById('vForma').value=f;const bc=document.getElementById('vBarcode');if(bc){bc.value='';bc.focus()}}
  else if(a==='vmode'){ui.vm=el.dataset.v==='serv'?'serv':'prod';render()}
  else if(a==='pendOk'){openM(`<div class="mh"><h2>Nota lançada</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fPendOk" data-id="${el.dataset.id}"><label>Número da nota (opcional)<input id="pnNum" maxlength="30" autocomplete="off"></label><div class="row"><button class="btn p">Confirmar</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div></form>`)}
  else if(a==='pendDel'){const x=(S.pend||[]).find(q=>q.id===el.dataset.id);if(x&&confirm('Excluir este serviço? O valor também sai do caixa.')){S.pend=S.pend.filter(q=>q!==x);S.caixa=S.caixa.filter(c=>c.id!==x.cx);render();toast('Serviço excluído')}}
  else if(a==='rmItem'){ui.cart.splice(+el.dataset.k,1);render()}
  else if(a==='verNF')verNF(id);
  else if(a==='verXML'){const v=S.vendas.find(x=>x.id===id);if(v)openM(`<div class="mh"><div><h2>XML da NFC-e nº ${v.nf.num}</h2><p class="sub">É este arquivo que vai assinado para a SEFAZ e depois para o contador.</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><pre class="xml">${esc(xmlNF(v))}</pre><div class="row" style="margin-top:12px"><button class="btn" data-act="verNF" data-id="${v.id}">Voltar ao DANFE</button></div>`)}
  else if(a==='goT'){closeM();go('tributacao')}
  else if(a==='resumo')resumo();
  else if(a==='estCat'){ui.est='cat:'+id;ui.eq='';go('estoque')}
  else if(a==='limpaQ'){ui.eq='';render()}
  else if(a==='cancNF'){const v=S.vendas.find(x=>x.id===id);v.nf.status='Cancelada';v.itens.forEach(i=>i.used.forEach(u=>{if(!u.falta)entrada(i.prod,u.l,u.v,u.q,'Estorno NFC-e '+v.nf.num)}));S.caixa.push({id:uid(),data:T,cli:v.cli,desc:'Estorno NFC-e '+v.nf.num,tipo:'saida',valor:v.total,forma:v.forma,cat:'Estorno de venda'});closeM();render();toast('Nota cancelada, estoque e caixa estornados')}
  else if(a==='est'){ui.est=el.dataset.k;render()}
  else if(a==='pcat'){ui.pcat=el.dataset.k;render()}
  else if(a==='cf'){ui.cf=el.dataset.k;render()}
  else if(a==='verCli')verCli(id);
  else if(a==='venderPac')pacForm(id);
  else if(a==='receber'){const sd=saldo(id);openM(`<div class="mh"><h2>Receber de ${esc(C(id).nome)}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fRec" data-id="${id}"><p>Saldo em aberto: <b>${brl(sd)}</b></p><div class="g2"><label>Valor recebido<input type="number" step="0.01" id="rVal" value="${rd(sd)}" required></label><label>Forma<select id="rForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label></div><button class="btn p">Receber e lançar no caixa</button></form>`)}
  else if(a==='novoProd'||a==='entrada')openM(`<div class="mh"><div><h2>Novo produto / entrada de estoque</h2><p class="sub">Cadastre um produto novo ou dê entrada em um que já existe.</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fEnt"><label>O que você quer fazer?<select id="npAlvo"><option value="novo">Cadastrar um produto novo</option>${S.produtos.filter(p=>!p.esp).slice().sort((x,y)=>x.nome.localeCompare(y.nome)).map(p=>`<option value="${p.id}">Dar entrada em: ${esc(p.nome)}</option>`).join('')}</select></label>
  <div id="npNovo"><label>Nome<input id="npNome" maxlength="160"></label><label class="ck2"><input type="checkbox" id="npEsp"> Produto especial: não tem código de barras nem controle de saldo (ex.: roupa)</label><label id="npBcL">Código de barras (opcional)<input id="npBarcode" inputmode="numeric" autocomplete="off" placeholder="Digite ou escaneie"></label><label>Categoria fiscal<select id="npCat">${S.cats.map(c=>`<option value="${c.id}">${esc(c.nome)}, ${pct(c.icms+c.pis+c.cofins)}</option>`).join('')}</select></label><div class="g2"><label>Tipo<select id="npTipo"><option value="revenda">Revenda (vende ao cliente)</option><option value="insumo">Insumo (usa nos procedimentos)</option></select></label><label>Unidade<input id="npUn" value="un"></label><label>Preço de venda<input type="number" step="0.01" min="0" id="npPreco" value="0"></label><label id="npMinL">Estoque mínimo<input type="number" step="1" min="0" id="npMin" value="1"></label></div></div>
  <div id="npEnt"><h3 style="margin:14px 0 6px">Entrada no estoque</h3><div class="g2"><label>Quantidade<input type="number" step="1" min="0" id="eQtd"></label><label>Custo unitário<input type="number" step="0.01" min="0" id="eCusto"></label><label>Lote<input id="eLote" placeholder="se vazio, usa a data de hoje"></label><label>Validade<input type="date" id="eVal"></label></div><label>Nota de compra / fornecedor<input id="eRef" placeholder="NF 12345, Distribuidora"></label><label class="ck2"><input type="checkbox" id="eCx" checked> Lançar como despesa no financeiro</label></div>
  <div id="eErr" class="err"></div><button class="btn p">Salvar</button></form><p class="note">Para mudar nome, preço ou saldo de um produto que já existe, use "Editar produto" na lista. Aqui, produto novo sem quantidade fica cadastrado com saldo zero.</p>`);
  else if(a==='editarProd'){
    const p=P(id);if(!p||!p.id)return;
    openM('<div class="mh"><div><h2>Editar produto</h2><p class="sub">'+esc(p.nome)+'</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>'+
    '<form id="fEditProd" data-id="'+p.id+'">'+
    '<label>Nome do produto<input id="epNome" maxlength="160" value="'+esc(p.nome)+'" required></label>'+
    '<label class="ck2"><input type="checkbox" id="epEsp" '+(p.esp?'checked':'')+'> Produto especial: sem código de barras e sem controle de saldo (ex.: roupa)</label>'+'<label>Código de barras<input id="epBarcode" type="text" inputmode="numeric" autocomplete="off" value="'+esc(p.codigoBarras||'')+'" placeholder="EAN/GTIN ou código interno"></label>'+
    '<label>Categoria fiscal<select id="epCat">'+S.cats.map(c=>'<option value="'+c.id+'" '+(p.cat===c.id?'selected':'')+'>'+esc(c.nome)+' · '+pct(c.icms+c.pis+c.cofins)+'</option>').join('')+'</select></label>'+
    '<div class="g2"><label>Tipo<select id="epTipo"><option value="revenda" '+(p.tipo==='revenda'?'selected':'')+'>Revenda</option><option value="insumo" '+(p.tipo==='insumo'?'selected':'')+'>Insumo</option></select></label>'+
    '<label>Unidade<input id="epUn" maxlength="20" value="'+esc(p.un||'un')+'"></label>'+
    '<label>Custo unitário<input id="epCusto" type="number" min="0" step="0.01" value="'+(p.custo??0)+'"></label>'+
    '<label>Preço de venda<input id="epPreco" type="number" min="0" step="0.01" value="'+(p.preco??0)+'"></label>'+
    '<label>Estoque mínimo<input id="epMin" type="number" min="0" step="0.01" value="'+(p.min??0)+'"></label>'+
    '<label>Saldo desejado<input id="epSaldo" type="number" min="0" step="0.01" value="'+qt(p)+'"></label></div>'+
    '<label>Motivo do ajuste de estoque<input id="epMotivo" maxlength="120" value="Ajuste manual de inventário" required></label>'+
    '<p class="note">Alterar o saldo registra uma movimentação. Aumentos entram em lote AJUSTE sem validade; reduções saem primeiro dos lotes com vencimento mais próximo. Os lotes existentes são preservados.</p>'+
    '<div class="row"><button class="btn p">Salvar alterações</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div></form>');
  }
  else if(a==='novoCli')openM(`<div class="mh"><h2>Nova cliente</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fCli"><label>Nome completo<input id="ncNome" required></label><div class="g2"><label>Telefone<input id="ncTel" inputmode="tel"></label><label>CPF<input id="ncCpf" inputmode="numeric"></label></div><button class="btn p">Cadastrar</button></form>`);
  else if(a==='novoServ')openM(`<div class="mh"><h2>Novo procedimento</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fServ"><label>Nome<input id="nsNome" required></label><div class="g2"><label>Categoria<select id="nsCat">${[...new Set(S.servs.map(s=>s.cat))].map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><label>Duração (min)<input type="number" step="5" id="nsDur" value="60"></label><label>Preço 1 sessão<input type="number" step="0.01" id="nsPreco"></label><label>Pacote: sessões e preço<input id="nsPac" placeholder="ex.: 4 = 300"></label></div><button class="btn p">Cadastrar</button></form>`);
  else if(a==='lanc'){const t=el.dataset.t;openM(`<div class="mh"><h2>${t==='saida'?'Lançar despesa':'Lançar entrada'}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fLanc" data-t="${t}"><label>Descrição<input id="lDesc" required></label><div class="g2"><label>Valor<input type="number" step="0.01" id="lVal" required></label><label>Data<input type="date" id="lData" value="${T}"></label><label>Categoria<select id="lCat">${(t==='saida'?['Aluguel','Compra de produtos','Compra de insumos','Contas (luz, água, internet)','Salários e comissões','Impostos e taxas','Marketing','LED Day','Outros']:['Atendimento','Pagamento de conta','Outros']).map(c=>`<option>${c}</option>`).join('')}</select></label>${t==='entrada'?'<p class="mut" style="font-size:13px;grid-column:1/-1">Venda de produto não entra aqui: use Vendas, que já emite a nota.</p>':''}<label>Forma<select id="lForma">${FORMAS.slice(0,6).concat('Boleto').map(f=>`<option>${f}</option>`).join('')}</select></label></div><button class="btn p">Lançar</button></form>`)}
  else if(a==='impT'){ui.impTipo=el.dataset.k;ui.imp=null;render()}
  else if(a==='impLer'){const r=parse(val('impTxt'));if(!r)return toast('Cole ao menos o título e uma linha');ui.imp=r;render()}
  else if(a==='impOk'){let n=0;ui.imp.forEach(r=>{if(!r.nome)return;n++;if(ui.impTipo==='clientes'){const id=cliPorNome(r.nome);const c=C(id);c.tel=r.telefone||c.tel;c.cpf=r.cpf||c.cpf}
    else{let p=S.produtos.find(x=>norm(x.nome)===norm(r.nome));if(!p){p={id:uid(),nome:r.nome,tipo:'revenda',un:r.unidade||'un',custo:0,preco:num(r.preco),min:num(r.minimo)||1,lotes:[]};S.produtos.push(p)}
      const q=num(r.quantidade);if(q>0)entrada(p.id,r.lote||'IMPORT',dt(r.validade),q,'Importação de planilha')}});ui.imp=null;render();toast(n+' registro(s) importado(s)')}
  else if(a==='reset'){if(!ui.reset){ui.reset=1;render();return}ui.reset=0;ui.cart=[];if(RAW){S=seed(RAW);seedNotas();render();toast('Dados originais restaurados')}else{try{localStorage.removeItem(KEY)}catch(x){}load()}}
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='npAlvo'||t.id==='npEsp'){const g=id=>document.getElementById(id),novo=g('npAlvo').value==='novo',esp=novo&&g('npEsp').checked;g('npNovo').hidden=!novo;g('npEnt').hidden=esp;g('npBcL').hidden=esp;g('npMinL').hidden=esp;return}
  if(t.id==='agdate'&&t.value){ui.dia=t.value;render()}
  else if(t.id==='mes'&&t.value){ui.mes=t.value;render()}
  else if(t.dataset.ch==='barcode'){const p=P(t.dataset.id),codigo=String(t.value||'').trim();const duplicado=codigo&&S.produtos.some(x=>x.id!==p.id&&String(x.codigoBarras||'').trim()===codigo);if(duplicado){toast('Este código de barras já está cadastrado em outro produto.');t.value=p.codigoBarras||'';return}p.codigoBarras=codigo;save();toast(codigo?'Código de barras salvo.':'Código de barras removido.')}
  else if(t.dataset.ch==='pcat2'){const p=P(t.dataset.id);p.cat=t.value;render();toast(p.nome+': '+CT(p.cat).nome+', '+pct(aliq(p)))}
  else if(t.dataset.ch==='cat'){const c=CT(t.dataset.id),k=t.dataset.k;c[k]=['icms','pis','cofins'].includes(k)?Math.max(0,num(t.value)):k==='ncm'?t.value.replace(/\D/g,'').slice(0,8):t.value.trim();if(k==='ncm')t.value=c[k];const el=document.getElementById('tot_'+c.id);if(el)el.textContent=pct(c.icms+c.pis+c.cofins);save();toast('Categoria atualizada: vale para as próximas notas')}
  else if(t.dataset.ch==='rt'){S.rt[t.dataset.k]=Math.max(0,num(t.value));save();toast('Alíquota de teste atualizada')}
  else if(t.dataset.ch==='com'){const g=S.agenda.find(x=>x.id===t.dataset.id);g.com=t.checked;render()}
  else if(t.dataset.ch==='pct'){const p=PF(t.dataset.id);p.com=Math.max(0,Math.min(100,+t.value||0));save();toast('Comissão padrão atualizada (vale para os próximos atendimentos)')}
  else if(t.id==='cPac'){const v=document.getElementById('cVal');if(v)v.value=t.checked?0:(SV(S.agenda.find(x=>x.id===t.form.dataset.id).serv).preco||'')}
  else if(t.id==='impFile'&&t.files[0]){const r=new FileReader();r.onload=()=>{const x=parse(String(r.result));if(!x)return toast('Não encontrei linhas no arquivo');ui.imp=x;render()};r.readAsText(t.files[0])}
});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='vBarcode'&&e.key==='Enter'){e.preventDefault();document.querySelector('[data-act="addItem"]')?.click()}});
document.addEventListener('input',e=>{if(e.target.id==='estQ'){ui.eq=e.target.value;const pos=e.target.selectionStart;render();const b=document.getElementById('estQ');b.focus();try{b.setSelectionRange(pos,pos)}catch(x){}}else if(e.target.id==='busca'){ui.busca=e.target.value;const pos=e.target.selectionStart;render();const b=document.getElementById('busca');b.focus();try{b.setSelectionRange(pos,pos)}catch(x){}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)closeM()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(f.id==='fAg'){const nm=val('agCli').trim();if(!nm){document.getElementById('agErr').textContent='Escolha ou digite a cliente.';return}
    const sv=SV(val('agServ')),prof=val('agProf'),data=val('agData'),hora=val('agHora');const ini=+hora.slice(0,2)*60+ +hora.slice(3),fim=ini+sv.dur;
    let sala;if(prof==='led'){const conf=S.agenda.find(a=>a.prof===prof&&a.data===data&&ativo(a)&&lap(a,ini,fim));
      if(conf){document.getElementById('agErr').textContent=`${PF(prof).nome} já tem ${C(conf.cli).nome} às ${conf.hora}.`;return}}
    else{const pref=+val('agSala')||0;sala=salaLivre(data,ini,fim,pref);
      if(!sala||(pref&&sala!==pref)){const o=S.agenda.filter(a=>a.data===data&&a.prof!=='led'&&ativo(a)&&lap(a,ini,fim)).map(a=>`${a.hora} ${C(a.cli).nome}`);
        document.getElementById('agErr').textContent=(pref&&sala?`A sala ${pref} está ocupada nesse horário; a sala ${sala} está livre.`:'As duas salas estão ocupadas nesse horário')+(o.length&&!sala?` (${o.join('; ')}).`:'');return}}
    const cli=cliPorNome(nm);S.agenda.push({id:uid(),data,hora,prof,serv:sv.id,cli,status:'agendado',dur:sv.dur,...(sala?{sala}:{})});ui.dia=data;closeM();ui.view='agenda';render();toast('Agendado para '+fd(data)+' às '+hora)}
  else if(f.id==='fConc'){const g=S.agenda.find(x=>x.id===f.dataset.id),sv=SV(g.serv),p=PF(g.prof),pk=pacAberto(g.cli,g.serv),usaPac=pk&&document.getElementById('cPac')?.checked;
    g.status='concluido';g.valor=num(val('cVal'));g.forma=val('cForma');g.com=document.getElementById('cCom').checked;g.pct=p.com;
    if(usaPac){pk.usadas++;pk.datas.push(g.data);if(!g.valor)g.forma='Pacote'}
    sv.ins.forEach(([pid,q])=>baixa(pid,q,'baixa','Atendimento, '+C(g.cli).nome));
    if(g.valor>0){if(g.forma==='Crediário')S.conta.push({id:uid(),cli:g.cli,data:g.data,desc:sv.nome+' (crediário)',valor:g.valor});else S.caixa.push({id:uid(),data:g.data,cli:g.cli,desc:C(g.cli).nome+', '+sv.nome,tipo:'entrada',valor:g.valor,forma:g.forma,cat:'Atendimento'})}
    closeM();render();toast(usaPac?`Sessão ${pk.usadas} de ${pk.total} usada`:g.forma==='Crediário'?'Concluído; valor foi para a conta da cliente':'Atendimento concluído e lançado no caixa')}
  else if(f.id==='fPac'){const[sid,n,p]=val('pkOpt').split('|');const cid=f.dataset.id,forma=val('pkForma');S.pacotes.push({id:uid(),cli:cid,serv:sid,total:+n,usadas:0,datas:[],valor:+p,data:T});
    if(forma==='Crediário')S.conta.push({id:uid(),cli:cid,data:T,desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:+p});else S.caixa.push({id:uid(),data:T,cli:cid,desc:C(cid).nome+', Pacote '+SV(sid).nome,tipo:'entrada',valor:+p,forma,cat:'Atendimento'});
    render();verCli(cid);toast('Pacote vendido')}
  else if(f.id==='fRec'){const cid=f.dataset.id,v=num(val('rVal')),fo=val('rForma');if(v<=0)return;S.conta.push({id:uid(),cli:cid,data:T,desc:'Pagamento ('+fo+')',valor:-v});S.caixa.push({id:uid(),data:T,cli:cid,desc:C(cid).nome+', pagamento de conta',tipo:'entrada',valor:v,forma:fo,cat:'Pagamento de conta'});render();verCli(cid);toast('Pagamento recebido')}
  else if(f.id==='fVenda'){const err=document.getElementById('vErr');for(const i of ui.cart){const p=P(i.prod);if(!p.esp&&qt(p)-p.lotes.filter(l=>l.v&&days(l.v)<0).reduce((s,l)=>s+l.q,0)<i.qtd){err.textContent='Saldo válido insuficiente de '+p.nome+'.';return}}
    emitir({id:uid(),data:T,cliNome:val('vCli'),cpf:val('vCpf').trim(),forma:val('vForma'),total:ui.cart.reduce((s,i)=>s+i.qtd*i.preco,0),itens:ui.cart.map(i=>({...i}))})}
  else if(f.id==='fVServ'){const err=document.getElementById('sErr'),desc=val('sDesc').trim(),v=num(val('sVal')),cpf=val('sCpf').trim();
    if(!desc){err.textContent='Digite o nome do serviço.';return}if(!(v>0)){err.textContent='Informe um valor maior que zero.';return}if(cpf&&!cpfOk(cpf)){err.textContent='CPF inválido.';return}
    const cliNome=val('sCli').trim(),cli=cliPorNome(cliNome),cx=uid();(S.pend=S.pend||[]).push({id:uid(),data:T,cli,cliNome,cpf,desc,valor:v,forma:val('sForma'),status:'pendente',num:'',ts:Date.now(),cx});
    S.caixa.push({id:cx,data:T,cli,desc:desc+(cliNome?', '+cliNome:''),n:cliNome,s:desc,tipo:'entrada',valor:v,forma:val('sForma'),cat:'Serviços'});render();toast('Serviço registrado; nota pendente em Notas fiscais');imprimirRec({clinica:S.fiscal.razao,cnpj:S.fiscal.cnpj,titulo:'COMPROVANTE DE SERVICO',cliente:cliNome,itens:[{nome:desc,qtd:1,preco:v}],total:v,forma:val('sForma'),rodape:'Nota fiscal sera enviada depois'})}
  else if(f.id==='fPendOk'){const x=(S.pend||[]).find(q=>q.id===f.dataset.id);if(x){x.status='lancada';x.num=val('pnNum').trim()}closeM();render();toast('Nota marcada como lançada')}
  else if(f.id==='fCat'){S.cats.push({id:uid(),nome:val('kNome'),ncm:val('kNcm').replace(/\D/g,''),cfop:'5102',cst:'00',icms:num(val('kIcms')),pis:num(val('kPis')),cofins:num(val('kCof')),obs:''});render();toast('Categoria criada')}
  else if(f.id==='fEnt'){const err=document.getElementById('eErr'),alvo=val('npAlvo'),q=num(val('eQtd')),c=num(val('eCusto')),lote=val('eLote').trim()||('L-'+T);let p;
    if(alvo==='novo'){const nome=val('npNome').trim(),esp=document.getElementById('npEsp').checked,cod=esp?'':val('npBarcode').trim();
      if(!nome){err.textContent='Digite o nome do produto.';return}
      if(cod&&S.produtos.some(x=>String(x.codigoBarras||'').trim()===cod)){err.textContent='Este código de barras já está cadastrado em outro produto.';return}
      p={id:uid(),nome,codigoBarras:cod,cat:val('npCat'),tipo:val('npTipo'),un:val('npUn')||'un',custo:c||0,preco:num(val('npPreco')),min:esp?0:num(val('npMin')),lotes:[]};if(esp)p.esp=true;S.produtos.push(p)}
    else{p=P(alvo);if(!p.id){err.textContent='Escolha o produto.';return}if(!(q>0)){err.textContent='Informe a quantidade que entrou.';return}}
    if(q>0&&!p.esp){entrada(p.id,lote,val('eVal'),q,val('eRef')||(alvo==='novo'?'Cadastro do produto':'Entrada manual'));if(c)p.custo=c;
      if(document.getElementById('eCx').checked&&c)S.caixa.push({id:uid(),data:T,desc:'Compra '+p.nome+' ('+fq(q)+')',tipo:'saida',valor:rd(c*q),forma:'Boleto',cat:'Compra de produtos'})}
    closeM();render();toast(alvo==='novo'?(q>0&&!p.esp?'Produto cadastrado com '+fq(q)+' un em estoque':'Produto cadastrado'):'Entrada registrada')}
  else if(f.id==='fEditProd'){
    const p=S.produtos.find(x=>x.id===f.dataset.id);if(!p)return;
    const nome=val('epNome').trim(),codigoBarras=val('epBarcode').trim();
    if(!nome){toast('Informe o nome do produto.');return}
    if(codigoBarras&&S.produtos.some(x=>x.id!==p.id&&String(x.codigoBarras||'').trim()===codigoBarras)){toast('Este código de barras já pertence a outro produto.');return}
    const esp=document.getElementById('epEsp').checked;
    if(!esp&&val('epSaldo')===''){toast('Informe o saldo desejado.');return}
    const saldo=esp?qt(p):num(val('epSaldo'));if(!Number.isFinite(saldo)||saldo<0){toast('O saldo não pode ser negativo.');return}
    if(esp)p.esp=true;else delete p.esp;
    p.nome=nome;p.codigoBarras=codigoBarras;p.cat=val('epCat');p.tipo=val('epTipo');p.un=val('epUn').trim()||'un';
    p.custo=Math.max(0,num(val('epCusto')));p.preco=Math.max(0,num(val('epPreco')));p.min=esp?0:Math.max(0,num(val('epMin')));
    const motivo=val('epMotivo').trim()||'Ajuste manual de inventário';const delta=ajustarSaldo(p.id,saldo,'Ajuste manual: '+motivo);
    closeM();render();toast(delta?'Produto atualizado e saldo ajustado ('+(delta>0?'+':'')+fq(delta)+' un).':'Produto atualizado com sucesso');
  }
  else if(f.id==='fCli'){S.clientes.push({id:uid(),nome:val('ncNome'),tel:val('ncTel'),cpf:val('ncCpf')});closeM();render();toast('Cliente cadastrada')}
  else if(f.id==='fServ'){const m=val('nsPac').match(/(\d+)\D+([\d.,]+)/);S.servs.push({id:uid(),nome:val('nsNome'),cat:val('nsCat'),preco:num(val('nsPreco'))||null,dur:Math.max(5,parseInt(val('nsDur'))||60),pac:m?[[+m[1],num(m[2])]]:[],obs:'',ins:[]});ui.pcat=val('nsCat');closeM();render();toast('Procedimento cadastrado')}
  else if(f.id==='fLanc'){S.caixa.push({id:uid(),data:val('lData')||T,desc:val('lDesc'),tipo:f.dataset.t,valor:num(val('lVal')),forma:val('lForma'),cat:val('lCat')});closeM();render();toast('Lançado')}
  else if(f.id==='fProf'){const cores=['var(--color-accent-2)','var(--color-led)','var(--color-success)','var(--color-warn)'];S.profs.splice(S.profs.length-1,0,{id:uid(),nome:val('pfNome'),cor:cores[S.profs.length%4],com:0});render();toast('Profissional adicionada')}
  else if(f.id==='fFisc'){['razao','cnpj','ie','regime','provedor'].forEach(k=>S.fiscal[k]=val('fi_'+k));render();toast('Dados fiscais salvos')}
});
function route(){const h=location.hash.slice(1);if(R[h]&&h!==ui.view){ui.view=h;render()}}
function start(){if(!S.caixa.some(c=>c.data.startsWith(ui.mes))){const ms=S.caixa.map(c=>c.data.slice(0,7)).filter(m=>m<=T.slice(0,7)).sort();if(ms.length)ui.mes=ms[ms.length-1]}
  const h0=location.hash.slice(1);if(R[h0])ui.view=h0;window.addEventListener('hashchange',route);render()}
function load(){Promise.resolve().then(()=>JSON.parse(document.getElementById('dados').textContent)).then(D=>{RAW=D;S=seed(D);seedNotas();start()}).catch(()=>{document.getElementById('main').innerHTML='<p class="err">Não consegui carregar os dados das planilhas. Recarregue a página.</p>'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.v;
  const keep=fn=>{const y=window.scrollY;fn();render();window.scrollTo(0,y)};
  if(a==='menu'){setMenu(!document.getElementById('side').classList.contains('open'))}
  else if(a==='dm')keep(()=>{ui.fm=(b.dataset.tog&&ui.fm===v)?'':v});
  else if(a==='dpay')keep(()=>{ui.ff=ui.ff===v?'':v});
  else if(a==='dserv')keep(()=>{ui.fs=ui.fs===v?'':v});
  else if(a==='dcli'){ui.busca=v;go('clientes')}
  else if(a==='dv')keep(()=>{try{localStorage.setItem('clinica-inicio-vis',v)}catch(e){}});
  else if(a==='dclear')keep(()=>{ui.fm=ui.ff=ui.fs=''});
  else if(a==='jump'){const el=document.getElementById('fn-'+v);if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.ch==='df'){const y=scrollY;ui.ff=t.value;render();scrollTo(0,y)}
  else if(t.dataset.ch==='ds'){const y=scrollY;ui.fs=t.value;render();scrollTo(0,y)}
  else if(t.dataset.ch==='prio'){PL[t.dataset.id]=t.value;savePL();const s=document.getElementById('sum');if(s)s.innerHTML=sumHTML()}
});
function peek(e){const b=e.target.closest&&e.target.closest('.mbar'),r=document.getElementById('readout');if(!b||!r)return;r.innerHTML=dreadout({m:b.dataset.v,v:+b.dataset.mv,c:+b.dataset.mc})}
function unpeek(e){if(!e.target.closest||!e.target.closest('.mbars'))return;const r=document.getElementById('readout');if(!r)return;const all=dpick(true);r.innerHTML=dreadout(ui.fm?dmonthSum(ui.fm):{m:'',v:dsum(all),c:all.length})}
document.addEventListener('mouseover',peek);
document.addEventListener('focusin',peek);
document.addEventListener('mouseout',e=>{if(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('.mbars'))unpeek(e)});
document.addEventListener('focusout',unpeek);
const HOSTED=location.protocol==='http:'||location.protocol==='https:'||(location.protocol==='about:'&&window.parent!==window);
/* Assistente de IA: responde sobre o uso do painel e sobre o financeiro. A chave da NVIDIA fica no proxy, nunca nesta página. */
const IA={url:HOSTED&&location.hostname!=='localhost'?'/_api/ia':'http://localhost:8791/chat',msgs:[],busy:false};
try{IA.url=localStorage.getItem('clinica-ia-url')||IA.url}catch(e){}
const IA_SUG=['Como lanço uma venda com nota?','Quanto recebi no total e em qual mês foi mais?','Qual forma de pagamento mais rende?','Quanto tenho de crediário em aberto?','Como comparo um mês com outro?','O que está vencendo no estoque?'];
function iaMd(t){
  const e=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  return e.split(/\n{2,}/).map(b=>{const L=b.split('\n');
    return L.every(l=>/^\s*[-*] /.test(l))?'<ul>'+L.map(l=>'<li>'+l.replace(/^\s*[-*] /,'')+'</li>').join('')+'</ul>':'<p>'+L.join('<br>')+'</p>'}).join('');
}
function iaContexto(){
  const ent=S.caixa.filter(x=>x.tipo==='entrada'),sai=S.caixa.filter(x=>x.tipo==='saida');
  const meses=[...new Set(S.caixa.map(x=>x.data.slice(0,7)))].sort();
  const porMes=meses.map(m=>{const e=ent.filter(x=>x.data.slice(0,7)===m),s=sai.filter(x=>x.data.slice(0,7)===m);return `${m}: entradas ${brl(dsum(e))} (${e.length} lançamentos), saídas ${brl(dsum(s))}`}).join('\n');
  const rk=(rows,fn,n)=>{const m=new Map();rows.forEach(x=>{const k=fn(x),o=m.get(k)||{k,v:0,c:0};o.v+=x.valor;o.c++;m.set(k,o)});return [...m.values()].sort((a,b)=>b.v-a.v).slice(0,n).map(x=>`${x.k}: ${brl(x.v)} em ${x.c} lançamentos`).join('\n')};
  const ab={};S.conta.forEach(x=>ab[x.cli]=(ab[x.cli]||0)+x.valor);
  const dev=Object.entries(ab).filter(([,v])=>v>0.009).sort((a,b)=>b[1]-a[1]);
  const al=S.produtos.filter(p=>estado(p).length);
  const ag=S.agenda.filter(a=>a.data>=T&&a.status!=='cancelado').sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora)).slice(0,40);
  const filtros=[ui.fm&&'mês '+ui.fm,ui.ff&&'pagamento '+ui.ff,ui.fs&&'serviço '+ui.fs].filter(Boolean).join(', ')||'nenhum';
  const ni=x=>/^(sem nome informado|led day)$/i.test(whoOf(x));
  return `DADOS DA CLÍNICA (hoje é ${T}; valores em reais)
== Financeiro ==
Entradas e saídas por mês:
${porMes}
Total de entradas: ${brl(dsum(ent))}. Total de saídas lançadas: ${brl(dsum(sai))} (as planilhas só trazem as despesas do LED Day).
Entradas por forma de pagamento:
${rk(ent,x=>payGroup(x.forma),8)}
Entradas por serviço ou produto (a descrição do caixa mistura serviços e produtos vendidos; quantidade = nº de lançamentos):
${rk(ent.filter(x=>svcOf(x)!=='Sem descrição'),svcOf,70)}
Clientes que mais pagaram:
${rk(ent.filter(x=>!ni(x)),whoOf,40)}
Despesas por categoria:
${rk(sai,x=>x.cat||'Outros',15)}
== Crediário em aberto: ${brl(dev.reduce((s,[,v])=>s+v,0))}, ${dev.length} clientes ==
${dev.map(([id,v])=>`${C(id).nome}: ${brl(v)}`).join('\n')}
== LED Day (edições) ==
${S.led.map(l=>`${l.mes}: ${l.n} atendimentos, vendido ${brl(l.bruto)}, em aberto ${brl(l.def)}, despesas ${brl(l.desp)}`).join('\n')}
== Estoque: ${S.produtos.length} produtos, ${al.length} com alerta ==
${S.produtos.map(p=>`${p.nome}: ${fq(qt(p))} un, preço ${brl(p.preco||0)}, próxima validade ${prox(p)?fv(prox(p)):'sem validade'}${estado(p).length?' [ALERTA: '+estado(p).map(e=>e[0]).join(', ')+']':''}`).join('\n')}
== Procedimentos (tabela de preços) ==
${S.servs.map(v=>`${v.nome}: ${brl(v.preco||0)}`).join('\n')}
== Pacotes de clientes ==
${S.pacotes.map(p=>`${C(p.cli).nome}: ${SV(p.serv).nome}, ${p.usadas} de ${p.total} sessões, ${brl(p.valor)}`).join('\n')||'nenhum'}
== Vendas com nota (dados de teste): ${S.vendas.length} ==
${S.vendas.slice(-15).map(v=>`${v.data}, ${C(v.cli).nome}, ${brl(v.total)}, ${v.forma}, ${v.nf?v.nf.status:'sem nota'}: ${v.itens.map(i=>i.qtd+'x '+(S.produtos.find(p=>p.id===i.prod)||{}).nome).join(', ')}`).join('\n')||'nenhuma'}
== Próximos agendamentos (dados de teste) ==
${ag.map(a=>`${a.data} ${a.hora}, ${C(a.cli).nome}, ${SV(a.serv).nome}, ${ST[a.status]?ST[a.status][0]:a.status}`).join('\n')||'nenhum'}
== Equipe ==
${S.profs.map(p=>`${p.nome}: comissão padrão ${p.com}%`).join('; ')}
Tela aberta agora: ${TITLES[ui.view]||ui.view}. Filtros do Início: ${filtros}.`;
}
function iaSistema(){
  const guia=FUNCS.map(f=>`- ${f[1]}: ${f[2]} ${f[3].join('; ')}.`).join('\n');
  return `Você é a assistente do painel de gestão da Clínica Estética Modelo (clínica de estética). Responda sempre em português do Brasil, em tom simples e direto, para quem não é de tecnologia. Você só trata de dois assuntos: (1) como usar o painel e (2) o financeiro da clínica. Se perguntarem outra coisa, diga com educação que só ajuda com isso.
Regras: use apenas os dados abaixo, nunca invente números; serviço não é produto: serviços são os procedimentos (LED Day, Botox, Limpeza de Pele...) e produtos são os itens do estoque. As planilhas antigas NÃO dizem qual produto foi vendido (só aparecem lançamentos genéricos como Produtos Loja), então sobre o produto mais vendido diga isso e, se ajudar, mostre o total de Produtos Loja e quais vendas com nota feitas pelo painel (dados de teste) existem; só as vendas feitas daqui em diante no painel permitem esse ranking; se um dado não está aí, diga que não tem essa informação no painel. Valores em reais, no formato R$ 1.234,56. Respostas curtas (até uns 10 linhas), com lista quando ajudar. Ao explicar como usar, cite o nome do menu na barra lateral e os passos em ordem.
Menus do painel:
${guia}
Dicas gerais: na barra lateral (ou no botão Menu, no celular) ficam as seções. No Início, clicar numa barra do gráfico filtra o período; o seletor Listas/Gráficos muda a visão. O botão Modo noturno fica no fim da barra lateral. O saldo em aberto de uma cliente aparece na ficha dela em Clientes.

${iaContexto()}`;
}
function iaRender(){
  const m=document.getElementById('iaMsgs');if(!m)return;
  m.innerHTML=(IA.msgs.length?'':`<div class="ia-m b"><p>Oi! Posso explicar como usar o painel e responder sobre o financeiro da clínica. O que você quer saber?</p></div><div class="ia-sug">${IA_SUG.map(q=>`<button type="button" data-act="iaq" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>`)+
    IA.msgs.map(x=>`<div class="ia-m ${x.r==='u'?'u':'b'}${x.err?' err':''}">${x.r==='u'?'<p>'+esc(x.t)+'</p>':iaMd(x.t)}</div>`).join('')+
    (IA.busy?'<div class="ia-m b" aria-live="polite">Pensando<span class="ia-dots"></span></div>':'');
  m.scrollTop=m.scrollHeight;
}
function iaToggle(open){
  const p=document.getElementById('ia');if(!p)return;
  p.classList.toggle('open',open);p.setAttribute('aria-hidden',open?'false':'true');
  document.getElementById('iaFab').setAttribute('aria-expanded',open?'true':'false');
  if(open){iaRender();setTimeout(()=>document.getElementById('iaIn').focus(),60)}
}
async function iaSend(q){
  q=(q||'').trim();if(!q||IA.busy)return;
  IA.msgs.push({r:'u',t:q});IA.busy=true;iaRender();
  const hist=IA.msgs.filter(x=>!x.err).slice(-10).map(x=>({role:x.r==='u'?'user':'assistant',content:x.t}));
  try{
    const r=await fetch(IA.url,{method:'POST',headers:{'Content-Type':'application/json','x-clinica-token':window.CLINICA_TOKEN||''},body:JSON.stringify({system:iaSistema(),messages:hist})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||('Erro '+r.status));
    IA.msgs.push({r:'b',t:(j.text||'').trim()||'Não consegui responder agora. Tente de novo.'});
  }catch(e){
    IA.msgs.push({r:'b',err:1,t:/fetch|network|load failed/i.test(e.message)?'Não consegui falar com o servidor do assistente. Tente de novo em instantes.':e.message});
  }
  IA.busy=false;iaRender();
}
function iaMount(){
  if(document.getElementById('iaFab'))return;
  const w=document.createElement('div');
  w.innerHTML=`<button type="button" class="ia-fab" id="iaFab" aria-expanded="false" aria-controls="ia">Assistente</button>
  <aside class="ia" id="ia" aria-hidden="true" aria-label="Assistente de IA">
    <div class="ia-h"><div><b>Assistente</b><span>Tira dúvidas do painel e do financeiro</span></div><button class="x" type="button" id="iaX" aria-label="Fechar assistente">×</button></div>
    <div class="ia-msgs" id="iaMsgs" aria-live="polite"></div>
    <div class="ia-f"><form id="iaForm" autocomplete="off"><input type="text" id="iaIn" placeholder="Escreva sua pergunta" aria-label="Pergunta" maxlength="600"><button class="btn p" type="submit">Enviar</button></form>
      <small>A pergunta e os totais da clínica (com os nomes das clientes) são enviados ao servidor da clínica para gerar a resposta.</small>
      <details><summary>Conexão</summary><input type="url" id="iaUrl" value="${esc(IA.url)}" aria-label="Endereço do proxy do assistente"></details></div>
  </aside>`;
  while(w.firstChild)document.body.appendChild(w.firstChild);
  document.getElementById('iaFab').addEventListener('click',()=>iaToggle(!document.getElementById('ia').classList.contains('open')));
  document.getElementById('iaX').addEventListener('click',()=>iaToggle(false));
  document.getElementById('iaForm').addEventListener('submit',e=>{e.preventDefault();const i=document.getElementById('iaIn');const q=i.value;i.value='';iaSend(q)});
  document.getElementById('iaUrl').addEventListener('change',e=>{IA.url=e.target.value.trim();try{localStorage.setItem('clinica-ia-url',IA.url)}catch(x){}});
  document.getElementById('ia').addEventListener('click',e=>{const b=e.target.closest('[data-act="iaq"]');if(b)iaSend(b.dataset.v)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('ia').classList.contains('open'))iaToggle(false)});
}
iaMount();

/* Comissão por faixa (R$ 150 a cada R$ 5.000 em procedimentos no mês), novas profissionais e filtro de devedoras */
const COM_META=5000,COM_BONUS=150;
function comProf(pid,mes){
  const at=S.agenda.filter(a=>a.status==='concluido'&&a.prof===pid&&a.data.startsWith(mes)).sort((a,b)=>b.data.localeCompare(a.data));
  const cent=Math.round(at.reduce((s,a)=>s+(+a.valor||0),0)*100),meta=COM_META*100;
  const n=Math.floor(cent/meta);
  return {at,tot:cent/100,n,com:n*COM_BONUS,falta:(meta-(cent-n*meta))/100};
}
const PAL=['#2f7d6d','#c4542b','#b9821b','#6a4fb3','#2f6fa3','#a3244f','#4a8f3a','#8a4b9e'];
function novaProf(nome){return {id:'p'+uid(),nome:nome||'Profissional',cor:PAL[S.profs.length%PAL.length],com:0}}
/* no modal do atendimento: some a comissão em % e explica a regra nova */
const _openM2=openM;
openM=function(h){_openM2(h.replace(/<label class="ck2"><input type="checkbox" id="cCom"[\s\S]*?<\/label>/,'<input type="checkbox" id="cCom" hidden checked><p class="mut" style="font-size:13px">Comissão: R$ 150 a cada R$ 5.000 em procedimentos no mês (calculada na aba Comissões).</p>').replace(/ Comissão [^<]*(?=<\/p>)/,''))};
R.comissoes=()=>{
  const ps=S.profs.filter(p=>p.id!=='led'),L=ps.map(p=>({p,...comProf(p.id,ui.mes)}));
  const todos=L.flatMap(x=>x.at.map(a=>({a,p:x.p}))).sort((u,v)=>v.a.data.localeCompare(u.a.data));
  return head('Comissões',mesNome(ui.mes)+' · R$ 150 a cada R$ 5.000 em procedimentos concluídos no mês, só de faixa completa (R$ 4.999 não gera)',`<input type="month" id="mes" class="btn" value="${ui.mes}">`)+
  `<div class="kpis">${L.map(x=>`<div class="kpi" style="border-left:4px solid ${x.p.cor}"><span>${esc(x.p.nome)}</span><b>${brl(x.com)}</b><span>${brl(x.tot)} em procedimentos · ${x.n} faixa(s) completa(s)</span><span>Faltam ${brl(x.falta)} para mais R$ 150</span></div>`).join('')}</div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Data</th><th>Profissional</th><th>Procedimento · cliente</th><th class="num">Valor</th></tr></thead><tbody>${todos.map(({a,p})=>`<tr><td class="num">${fd(a.data).slice(0,5)}</td><td><span class="dot" style="background:${p.cor}"></span>${esc(p.nome)}</td><td>${esc(SV(a.serv).nome)}<br><span class="mut">${esc(C(a.cli).nome)}</span></td><td class="num">${brl(a.valor)}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">Nenhum atendimento concluído neste mês. Conclua na Agenda para entrar aqui.</td></tr>'}</tbody></table></div>
  <p class="note">A conta é por profissional e por mês: soma o valor dos atendimentos concluídos e paga R$ 150 para cada R$ 5.000 completos.</p>`};
/* clientes: filtro "Devendo à clínica" em destaque, com total em aberto */
R.clientes=()=>{const st=cstats();const q=norm(ui.busca);let cs=S.clientes.filter(c=>!q||norm(c.nome).includes(q)||(c.tel||'').includes(q));
  const dev=S.clientes.filter(c=>st[c.id].ab>0.009),totDev=dev.reduce((s,c)=>s+st[c.id].ab,0);
  if(ui.cf==='deve')cs=cs.filter(c=>st[c.id].ab>0.009);if(ui.cf==='pac')cs=cs.filter(c=>S.pacotes.some(p=>p.cli===c.id&&p.usadas<p.total));
  cs.sort((a,b)=>ui.cf==='deve'?st[b.id].ab-st[a.id].ab:st[b.id].tot-st[a.id].tot);const shown=cs.slice(0,150);
  return head('Clientes',S.clientes.length+' nomes encontrados nas planilhas',`<input id="busca" class="btn" placeholder="Buscar nome ou telefone" value="${esc(ui.busca)}" style="min-width:220px;font-weight:400"><button class="btn p" data-act="novoCli">Nova cliente</button>`)+
  `<div class="tabs">${[['todos','Todas'],['deve','Devendo à clínica ('+dev.length+')'],['pac','Com pacote em andamento']].map(([k,n])=>`<button data-act="cf" data-k="${k}" class="${ui.cf===k?'on':''}">${n}</button>`).join('')}</div>
  ${ui.cf==='deve'?`<p class="note" style="margin:8px 0"><b>${dev.length}</b> cliente(s) devem <b>${brl(totDev)}</b> no total, da maior dívida para a menor.</p>`:''}
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Nome</th><th class="num">Visitas</th><th>Última</th><th class="num">Total pago</th><th class="num">Em aberto</th></tr></thead><tbody>${shown.map(c=>{const i=st[c.id];return `<tr class="ck" data-act="verCli" data-id="${c.id}"><td><b>${esc(c.nome)}</b></td><td class="num">${i.n}</td><td class="num">${i.ult?fd(i.ult):'—'}</td><td class="num">${brl(i.tot)}</td><td class="num" style="color:${i.ab>0.009?'var(--warn)':'inherit'}">${i.ab>0.009?brl(i.ab):'—'}</td></tr>`}).join('')||'<tr><td colspan="5" class="mut">Nenhuma cliente encontrada.</td></tr>'}</tbody></table></div>
  <p class="note">${cs.length>150?`Mostrando 150 de ${cs.length}. Use a busca. `:''}As planilhas escrevem o mesmo nome de jeitos diferentes (ex.: "Mariana" e "Mariana Alves"); na importação de verdade a gente junta os repetidos.</p>`};

/* Agenda por sala: colunas Sala 1 e Sala 2 (e LED Day nos dias de LED); o nome da profissional vai dentro do atendimento */
function dispSala(a,L){
  if(a.prof==='led')return 0;if(a.sala)return a.sala;
  const usadas=L.filter(b=>b!==a&&b.prof!=='led'&&b.sala&&ativo(b)&&lap(b,mi(a.hora),mi(a.hora)+a.dur)).map(b=>b.sala);
  return [1,2].find(n=>!usadas.includes(n))||1}
/* clicar num horário vazio da coluna Sala 1 ou 2 já escolhe a sala no formulário */
const _formAg=formAg;
formAg=function(pre={}){let sala=0;if(/^sala[12]$/.test(pre.prof||'')){sala=+pre.prof.slice(4);pre={...pre,prof:undefined}}
  const h=_formAg(pre);return sala?h.replace('<option value="'+sala+'">','<option value="'+sala+'" selected>'):h};
R.agenda=()=>{const d=ui.dia,ags=S.agenda.filter(a=>a.data===d);const hrs=[];for(let h=H0;h<H1;h++)hrs.push(h);
  const temLed=ags.some(a=>a.prof==='led'),ehF=window.CLINICA_ROLE==='func';
  const RH=ui.rh=temLed?60:48;const Ht=(H1-H0)*2*RH;
  const nowM=new Date().getHours()*60+new Date().getMinutes();
  const cols=[{k:'sala1',n:'Sala 1',f:a=>a.prof!=='led'&&dispSala(a,ags)===1},{k:'sala2',n:'Sala 2',f:a=>a.prof!=='led'&&dispSala(a,ags)===2}];
  if(temLed)cols.push({k:'led',n:'LED Day',cor:(S.profs.find(p=>p.id==='led')||{}).cor,f:a=>a.prof==='led'});
  const col=c=>{const L=ags.filter(c.f).sort((a,b)=>mi(a.hora)-mi(b.hora));
    return `<div class="agc" data-act="slot" data-prof="${c.k}" style="height:${Ht}px;background-image:repeating-linear-gradient(to bottom,var(--line) 0 1px,transparent 1px ${RH*2}px)">${L.map((a,i)=>{const top=(mi(a.hora)-H0*60)/30*RH;const ht=Math.max(18,a.dur/30*RH-3);const p=PF(a.prof);
      const antes=ativo(a)?L.slice(0,i).filter(b=>ativo(b)&&lap(b,mi(a.hora),mi(a.hora)+a.dur)).length:0;
      const par=ativo(a)&&L.some(b=>b!==a&&ativo(b)&&lap(b,mi(a.hora),mi(a.hora)+a.dur));const lado=antes%2;
      const pos=par?`left:${lado?'50%':'4px'};right:${lado?'4px':'50%'};`:'';
      return `<div class="blk ${a.status}" data-act="verAg" data-id="${a.id}" style="top:${top+1}px;height:${ht}px;${pos}border-color:${p.cor};background:color-mix(in srgb,${p.cor} 14%,var(--bg))"><b>${a.hora} ${esc(C(a.cli).nome)}</b>${ht>=44&&a.prof!=='led'?'<br>'+esc(p.nome):''}${ht>=60||(a.prof==='led'&&ht>34)?'<br>'+esc(SV(a.serv).nome.replace('LED Day · ','')):''}</div>`}).join('')}</div>`};
  const ok=ags.filter(a=>a.status!=='cancelado');const tot=ehF?0:ok.reduce((s,a)=>s+(a.valor||0),0);
  const sub=ok.length+' atendimento(s)'+(tot?' · '+brl0(tot)+' lançados':'')+(d>=T?' · clique num horário vazio para agendar':'');
  return head(dlong(d).replace(/^./,c=>c.toUpperCase()),sub,`<button class="btn" data-act="dia" data-n="-1" aria-label="Dia anterior">‹</button><button class="btn" data-act="dia" data-n="0">Hoje</button><button class="btn" data-act="dia" data-n="1" aria-label="Próximo dia">›</button><input type="date" id="agdate" class="btn" value="${d}"><button class="btn p" data-act="novoAg">Novo agendamento</button>`)+
  `<div class="row" style="margin-bottom:12px"><span class="mut" style="font-size:13px">Ir para um LED Day:</span>${S.led.map(l=>`<button class="btn s" data-act="irDia" data-d="${l.dias[0]}">${mesCurto(l.mes)}</button>`).join('')}</div>
  <div class="row" style="margin-bottom:8px;gap:14px">${S.profs.filter(p=>p.id!=='led').map(p=>`<span style="font-size:13px"><span class="dot" style="background:${p.cor}"></span>${esc(p.nome)}</span>`).join('')}</div>
  <div class="scroll"><div class="ag" style="grid-template-columns:52px repeat(${cols.length},minmax(170px,1fr))"><div class="agh"></div>${cols.map(c=>`<div class="agh">${c.cor?`<span class="dot" style="background:${c.cor}"></span>`:''}${c.n}</div>`).join('')}
  <div class="agt" style="height:${Ht}px">${d===T&&nowM>H0*60&&nowM<H1*60?`<i class="agora" title="Agora" style="top:${(nowM-H0*60)/30*RH}px"></i>`:''}${hrs.map((h,i)=>i?`<span style="top:${i*2*RH}px">${pad(h)}:00</span>`:'').join('')}</div>${cols.map(col).join('')}</div></div>
  <p class="note">Cada coluna é uma sala: dá para marcar 2 atendimentos no mesmo horário (um em cada sala), mesmo com a mesma profissional. A cor da borda mostra de quem é o atendimento. O ponto vermelho na coluna das horas mostra a hora de agora.</p>
  <p class="note">${temLed?'Os horários do LED Day vêm da planilha "TODOS OS LED 2026"; ela não diz qual área foi feita em cada cliente.':ags.some(a=>a.ex)?'Agendamentos fictícios de demonstração do modelo.':''}</p>`};

/* Aba Serviços (imposto, mais feitos no mês, preços e promoções por tempo), venda de serviço da tabela e validade dos pacotes */
const IMPS=()=>S.imp||(S.imp={iss:5,pis:0.65,cofins:3});
const PROMOS=()=>S.promos||(S.promos=[]);
function somaTempo(iso,n,un){const d=new Date(iso+'T12:00:00');if(un==='meses')d.setMonth(d.getMonth()+n);else d.setDate(d.getDate()+n*(un==='semanas'?7:1));return d.toISOString().slice(0,10)}
const promoOn=(p,d)=>p.ativo!==false&&(!p.ini||p.ini<=d)&&(!p.fim||d<=p.fim);
const promoVale=(p,s)=>p.esc==='todos'||(p.esc==='cat'&&p.alvo===s.cat)||(p.esc==='serv'&&p.alvo===s.id);
/* preço de 1 sessão no dia d, já com a melhor promoção ativa */
function precoDe(s,d){d=d||T;const base=s.preco||0;let best=null;
  for(const p of PROMOS().filter(p=>promoOn(p,d)&&promoVale(p,s))){const v=p.tipo==='valor'?+p.val:base*(1-p.val/100);if((p.tipo==='valor'||base)&&(best===null||v<best.v))best={v,p}}
  return best?{v:Math.round(best.v*100)/100,promo:best.p,base}:{v:base,promo:null,base}}
const pctPromo=(s,d)=>PROMOS().filter(p=>p.tipo==='pct'&&promoOn(p,d||T)&&promoVale(p,s)).reduce((m,p)=>Math.max(m,+p.val),0);
const impTaxa=s=>(s.iss!=null&&s.iss!==''?+s.iss:+IMPS().iss)+(+IMPS().pis)+(+IMPS().cofins);
function usoMes(m){const o={};const add=(id,n,v)=>{if(!id)return;const x=o[id]||(o[id]={n:0,v:0});x.n+=n;x.v+=v};
  S.agenda.filter(a=>a.status==='concluido'&&a.data.startsWith(m)).forEach(a=>add(a.serv,1,+a.valor||0));
  (S.pend||[]).filter(x=>x.serv&&x.data.startsWith(m)).forEach(x=>add(x.serv,x.qtd||1,+x.valor||0));return o}
{const g=GROUPS[0][1],i=g.findIndex(x=>x[0]==='procedimentos');g.splice(i+1,0,['servicos','Serviços']);TITLES.servicos='Serviços'}

R.servicos=()=>{
  const m=ui.mes,uso=usoMes(m),I=IMPS(),cats=['Todas',...new Set(S.servs.map(s=>s.cat))];
  if(!cats.includes(ui.sc))ui.sc='Todas';
  const lista=S.servs.filter(s=>ui.sc==='Todas'||s.cat===ui.sc);
  const rank=S.servs.map(s=>({s,u:uso[s.id]})).filter(x=>x.u&&x.u.n).sort((a,b)=>b.u.n-a.u.n||b.u.v-a.u.v);
  const totN=rank.reduce((t,x)=>t+x.u.n,0),totV=rank.reduce((t,x)=>t+x.u.v,0),impMes=rank.reduce((t,x)=>t+x.u.v*impTaxa(x.s)/100,0),mx=rank.length?rank[0].u.n:1;
  const alvo=p=>p.esc==='todos'?'Todos os procedimentos':p.esc==='cat'?'Categoria '+p.alvo:(SV(p.alvo)||{nome:'(removido)'}).nome;
  const stat=p=>p.ativo===false?['Pausada','']:p.ini&&p.ini>T?['Agendada','acc']:p.fim&&p.fim<T?['Encerrada','bad']:['Ativa','ok'];
  const pe=(ui.pmEsc||'todos');
  return head('Serviços','Impostos, o que mais sai, preços e promoções por tempo',`<input type="month" id="mes" class="btn" value="${ui.mes}">`)+
  `<div class="kpis"><div class="kpi"><span>Mais feito em ${mesNome(m)}</span><b style="font-size:20px">${rank.length?esc(rank[0].s.nome.replace('LED Day · ','')):'—'}</b><span>${rank.length?rank[0].u.n+' vez(es)':'nenhum atendimento concluído'}</span></div>
  <div class="kpi"><span>Serviços feitos no mês</span><b>${totN}</b><span>atendimentos concluídos + serviços vendidos</span></div>
  <div class="kpi"><span>Receita de serviços</span><b>${brl(totV)}</b></div>
  <div class="kpi"><span>Imposto estimado</span><b>${brl(impMes)}</b><span>ISS + PIS + COFINS sobre a receita acima</span></div></div>
  <div class="cols" style="margin-bottom:20px"><div class="card"><h2>Mais feitos no mês</h2>${rank.slice(0,8).map(x=>`<div class="brow"><span>${esc(x.s.nome.replace('LED Day · ',''))}</span><div class="bar" style="width:${x.u.n/mx*100}%"><i style="flex:1;background:var(--acc)"></i></div><span class="num">${x.u.n}×</span></div>`).join('')||'<p class="mut">Nada concluído neste mês ainda.</p>'}</div>
  <div class="card"><h2>Impostos sobre serviço</h2><div class="g2"><label>ISS padrão (%)<input data-imp="iss" inputmode="decimal" value="${I.iss}"></label><label>PIS (%)<input data-imp="pis" inputmode="decimal" value="${I.pis}"></label><label>COFINS (%)<input data-imp="cofins" inputmode="decimal" value="${I.cofins}"></label></div>
  <p class="note" style="margin-top:8px">Regime: ${esc((S.fiscal||{}).regime||'')}. O ISS é do município (em geral de 2% a 5%): <b>confirme a alíquota com o contador</b>. Cada procedimento pode ter o seu ISS próprio em Editar.</p></div></div>
  <div class="card" style="margin-bottom:20px"><h2>Promoções por tempo</h2>
  <div class="scroll"><table><thead><tr><th>Promoção</th><th>Vale para</th><th>Regra</th><th>Período</th><th>Situação</th><th></th></tr></thead><tbody>${PROMOS().map(p=>{const st=stat(p);return `<tr><td><b>${esc(p.nome)}</b></td><td>${esc(alvo(p))}</td><td>${p.tipo==='pct'?'−'+pct(p.val):'Preço '+brl(p.val)}</td><td class="num">${p.ini?fd(p.ini):'já'} a ${p.fim?fd(p.fim):'sem fim'}</td><td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num"><button class="btn s" data-sx="togPromo" data-id="${p.id}">${p.ativo===false?'Retomar':'Pausar'}</button> <button class="btn s d" data-sx="delPromo" data-id="${p.id}">Excluir</button></td></tr>`}).join('')||'<tr><td colspan="6" class="mut">Nenhuma promoção. Crie abaixo (por exemplo, 10% em toda a categoria Facial em dezembro).</td></tr>'}</tbody></table></div>
  <form id="fPromo" style="margin-top:12px"><div class="g2"><label>Nome<input id="pmNome" placeholder="Ex.: Semana da pele" maxlength="60"></label><label>Vale para<select id="pmEsc"><option value="todos" ${pe==='todos'?'selected':''}>Todos os procedimentos</option><optgroup label="Categoria">${[...new Set(S.servs.map(s=>s.cat))].map(c=>`<option value="cat|${esc(c)}" ${pe==='cat|'+c?'selected':''}>${esc(c)}</option>`).join('')}</optgroup><optgroup label="Procedimento">${S.servs.map(s=>`<option value="serv|${s.id}" ${pe==='serv|'+s.id?'selected':''}>${esc(s.nome)}</option>`).join('')}</optgroup></select></label>
  <label>Tipo<select id="pmTipo"><option value="pct">Desconto em %</option><option value="valor">Preço fixo em R$ (um procedimento)</option></select></label><label>Valor<input id="pmVal" inputmode="decimal" required placeholder="10"></label>
  <label>Começa em<input type="date" id="pmIni" value="${T}"></label><label>Termina em (vazio = sem fim)<input type="date" id="pmFim"></label></div><button class="btn p">Lançar promoção</button>
  <p class="note">A promoção entra sozinha no preço ao vender o serviço e ao concluir o atendimento, só dentro do período. Desconto em % também vale nos pacotes.</p></form></div>
  <div class="tabs">${cats.map(c=>`<button data-sx="scat" data-k="${esc(c)}" class="${ui.sc===c?'on':''}">${esc(c)}</button>`).join('')}</div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Procedimento</th><th class="num">1 sessão</th><th>Pacotes</th><th>Prazo do pacote</th><th class="num">Imposto</th><th class="num">No mês</th><th></th></tr></thead><tbody>${lista.map(s=>{const pr=precoDe(s),u=uso[s.id],tx=impTaxa(s);
    return `<tr><td><b>${esc(s.nome.replace('LED Day · ',''))}</b></td><td class="num">${pr.promo?`<s class="mut">${brl0(pr.base)}</s> <b>${brl(pr.v)}</b> <span class="chip ok" title="${esc(pr.promo.nome)}">promo</span>`:(s.preco?brl(s.preco):'—')}</td>
    <td>${s.pac.map(([n,p])=>`<span style="white-space:nowrap">${n} sessões ${brl0(p)}</span>`).join('<br>')||'<span class="mut">—</span>'}</td><td>${s.pacVal?s.pacVal.n+' '+s.pacVal.un:'<span class="mut">sem prazo</span>'}</td>
    <td class="num">${pct(tx)}${pr.v?`<br><span class="mut" style="font-size:12px">${brl(pr.v*tx/100)} por sessão</span>`:''}</td><td class="num">${u?u.n+'× · '+brl0(u.v):'—'}</td>
    <td class="num"><button class="btn s" data-sx="edSv" data-id="${s.id}">Editar</button> <button class="btn s" data-sx="promoDe" data-id="${s.id}">Promoção</button></td></tr>`}).join('')}</tbody></table></div>`};

function svEd(id){const s=SV(id);if(!s)return;const pv=s.pacVal||{};
  openM(`<div class="mh"><h2>Editar · ${esc(s.nome)}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fSvEd" data-id="${s.id}">
  <label>Nome<input id="seNome" value="${esc(s.nome)}" required></label>
  <div class="g2"><label>Preço de 1 sessão (R$)<input id="sePreco" inputmode="decimal" value="${s.preco||''}"></label><label>Duração (min)<input id="seDur" type="number" step="5" value="${s.dur}"></label></div>
  <label>Pacotes (sessões = valor, um por linha)<textarea id="sePac" rows="3" placeholder="4 = 300&#10;8 = 550">${esc(s.pac.map(([n,p])=>n+' = '+p).join('\n'))}</textarea></label>
  <div class="g2"><label>Prazo do pacote (vazio = sem prazo)<input id="sePvN" type="number" min="1" value="${pv.n||''}"></label><label>Unidade<select id="sePvU">${['dias','semanas','meses'].map(u=>`<option ${pv.un===u?'selected':''}>${u}</option>`).join('')}</select></label></div>
  <div class="g2"><label>ISS deste procedimento (%) (vazio = padrão)<input id="seIss" inputmode="decimal" value="${s.iss==null?'':s.iss}"></label><label>Observação<input id="seObs" value="${esc(s.obs||'')}"></label></div>
  <button class="btn p">Salvar</button></form>`)}
function prazoForm(id){const p=S.pacotes.find(x=>x.id===id);if(!p)return;const v=p.val||{};
  openM(`<div class="mh"><h2>Prazo do pacote · ${esc(SV(p.serv).nome)}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fPrazo" data-id="${p.id}">
  <p class="mut">Comprado em ${fd(p.data)}. As sessões precisam ser feitas dentro do prazo; depois dele o pacote deixa de descontar. Deixe vazio para pacote sem prazo.</p>
  <div class="g2"><label>Prazo<input id="pzN" type="number" min="1" value="${v.n||''}"></label><label>Unidade<select id="pzU">${['dias','semanas','meses'].map(u=>`<option ${v.un===u?'selected':''}>${u}</option>`).join('')}</select></label></div><button class="btn p">Salvar prazo</button></form>`)}
function vTab(){const cats=[...new Set(S.servs.map(s=>s.cat))];
  return `<form id="fVTab" class="card"><h2>Serviço da tabela</h2>
  <p class="mut" style="margin-top:0">O valor vem da tabela de preços, já com a promoção do dia se houver. Entra no caixa agora e a nota fica <b>pendente</b> em Notas fiscais.</p>
  <div class="g2"><label>Cliente (opcional)<input id="tCli" list="dlCli2" placeholder="Consumidor final" autocomplete="off"></label><label>CPF na nota (opcional)<input id="tCpf" inputmode="numeric" placeholder="000.000.000-00"></label></div>
  <label>Serviço<select id="tServ">${cats.map(c=>`<optgroup label="${esc(c)}">${S.servs.filter(s=>s.cat===c&&(s.preco||precoDe(s).promo)).map(s=>{const p=precoDe(s);return `<option value="${s.id}">${esc(s.nome.replace('LED Day · ',''))} · ${brl(p.v)}${p.promo?' (promoção)':''}</option>`}).join('')}</optgroup>`).join('')}</select></label>
  <div class="g2"><label>Quantidade<input id="tQtd" type="number" min="1" value="1"></label><label>Forma de pagamento<select id="tForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label></div>
  <div id="tErr" class="err"></div><button class="btn p">Registrar e deixar nota pendente</button></form>`}

/* Vendas: terceira aba "Serviço da tabela" */
const _rv=R.vendas,_vServ=vServ;
vServ=function(){return ui.vx?vTab():_vServ()};
R.vendas=()=>{const tab=ui.vm==='tab';if(tab)ui.vm='serv';ui.vx=tab;const h=_rv();ui.vx=false;if(tab)ui.vm='tab';
  return h.replace(/<button data-act="vmode" data-v="serv" class="(on)?">Serviço \(digitar, nota depois\)<\/button>/,(m,on)=>`<button data-act="vmode" data-v="tab" class="${tab?'on':''}">Serviço da tabela</button><button data-act="vmode" data-v="serv" class="${on&&!tab?'on':''}">Serviço digitado</button>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="vmode"][data-v="tab"]');if(!b)return;e.stopPropagation();ui.vm='tab';render()},true);

/* modais: preço com promoção ao concluir, pacote com prazo/promoção, ficha da cliente com prazo dos pacotes */
const _openM3=openM;
openM=function(h){
  h=h.replace(/(<form id="fConc" data-id=")([^"]+)("[\s\S]*?<input id="cVal" type="number" step="0.01" value=")([^"]*)(")/,(m,a,id,b,v,c)=>{const ag=S.agenda.find(x=>x.id===id),s=ag&&SV(ag.serv);if(!s||!(+v>0))return m;const pr=precoDe(s,ag.data);return pr.promo?a+id+b+pr.v+c:m});
  if(h.includes('<form id="fPac"')){
    const mo=h.match(/<option value="([^|"]+)\|/),dv=mo&&SV(mo[1])&&SV(mo[1]).pacVal||{};
    h=h.replace(/<option value="([^|"]+)\|(\d+)\|([\d.]+)">([^<]*)<\/option>/g,(m,sid,n,p,l)=>{const s=SV(sid),pc=s?pctPromo(s,T):0;if(!pc)return m;const np=Math.round(p*(1-pc/100)*100)/100;return `<option value="${sid}|${n}|${np}">${l} (promoção −${pct(pc)}: ${brl0(np)})</option>`});
    h=h.replace('<label>Forma de pagamento<select id="pkForma">',`<div class="g2"><label>Prazo do pacote (vazio = sem prazo)<input id="pkValN" type="number" min="1" value="${dv.n||''}"></label><label>Unidade<select id="pkValU">${['dias','semanas','meses'].map(u=>`<option ${dv.un===u?'selected':''}>${u}</option>`).join('')}</select></label></div><label>Forma de pagamento<select id="pkForma">`)}
  const cm=h.match(/data-act="novoAgCli" data-id="([^"]+)"/);
  if(cm){const packs=S.pacotes.filter(p=>p.cli===cm[1]);let k=0;
    h=h.replace(/<span class="chip (?:acc|ok)">\d+ de \d+ sessões<\/span>/g,m=>{const p=packs[k++];if(!p)return m;const venc=p.ate&&p.ate<T&&p.usadas<p.total;
      return m+(p.ate?` <span class="chip ${venc?'bad':''}">${venc?'Vencido em ':'Válido até '}${fd(p.ate)}</span>`:' <span class="mut" style="font-size:12px">sem prazo</span>')+` <button type="button" class="btn s" data-sx="prazo" data-id="${p.id}">Prazo</button>`})}
  _openM3(h)};

document.addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b)return;const k=b.dataset.sx,id=b.dataset.id;
  if(k==='scat'){ui.sc=b.dataset.k;render()}
  else if(k==='edSv')svEd(id);
  else if(k==='delPromo'){if(!confirm('Excluir esta promoção?'))return;S.promos=PROMOS().filter(p=>p.id!==id);save();render();toast('Promoção excluída')}
  else if(k==='togPromo'){const p=PROMOS().find(p=>p.id===id);if(p){p.ativo=p.ativo===false;save();render()}}
  else if(k==='promoDe'){ui.pmEsc='serv|'+id;render();const f=document.getElementById('fPromo');if(f)f.scrollIntoView({block:'center'})}
  else if(k==='prazo')prazoForm(id)});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset&&t.dataset.imp){IMPS()[t.dataset.imp]=Math.max(0,num(t.value));save();render()}
  else if(t.id==='pkOpt'){const s=SV(t.value.split('|')[0]),v=(s&&s.pacVal)||{},n=document.getElementById('pkValN'),u=document.getElementById('pkValU');if(n&&u){n.value=v.n||'';u.value=v.un||'dias'}}});
document.addEventListener('submit',e=>{const f=e.target;
  if(f.id==='fPromo'){const[escopo,alvo]=val('pmEsc').split('|'),tipo=val('pmTipo'),v=num(val('pmVal')),ini=val('pmIni'),fim=val('pmFim');
    if(!(v>0)||(tipo==='pct'&&v>=100)){toast('Informe um valor válido');return}
    if(tipo==='valor'&&escopo!=='serv'){toast('Preço fixo só vale para um procedimento: escolha um em "Vale para"');return}
    if(fim&&ini&&fim<ini){toast('O fim vem antes do início');return}
    PROMOS().push({id:uid(),nome:val('pmNome').trim()||'Promoção',esc:escopo,alvo:alvo||'',tipo,val:v,ini,fim,ativo:true});ui.pmEsc='';save();render();toast('Promoção lançada')}
  else if(f.id==='fSvEd'){const s=SV(f.dataset.id);if(!s)return;s.nome=val('seNome').trim()||s.nome;s.preco=num(val('sePreco'))||null;s.dur=Math.max(5,parseInt(val('seDur'))||s.dur);
    s.pac=val('sePac').split(/[;\n]+/).map(l=>l.match(/(\d+)\D+([\d.,]+)/)).filter(Boolean).map(m=>[+m[1],num(m[2])]);
    const n=parseInt(val('sePvN'));s.pacVal=n>0?{n,un:val('sePvU')}:null;const iss=val('seIss').trim();s.iss=iss===''?null:num(iss);s.obs=val('seObs');
    closeM();save();render();toast('Procedimento atualizado')}
  else if(f.id==='fPrazo'){const p=S.pacotes.find(x=>x.id===f.dataset.id);if(!p)return;const n=parseInt(val('pzN')),u=val('pzU');
    p.val=n>0?{n,un:u}:null;p.ate=n>0?somaTempo(p.data,n,u):'';closeM();save();render();verCli(p.cli);toast(n>0?'Prazo salvo: válido até '+fd(p.ate):'Pacote sem prazo')}
  else if(f.id==='fVTab'){const s=SV(val('tServ')),q=Math.max(1,parseInt(val('tQtd'))||1),cpf=val('tCpf').trim(),err=document.getElementById('tErr');
    if(!s){err.textContent='Escolha o serviço.';return}if(cpf&&!cpfOk(cpf)){err.textContent='CPF inválido.';return}
    const v=Math.round(precoDe(s).v*q*100)/100;if(!(v>0)){err.textContent='Esse serviço está sem preço na tabela.';return}
    const cliNome=val('tCli').trim(),cli=cliPorNome(cliNome),cx=uid(),desc=s.nome.replace('LED Day · ','LED Day, ')+(q>1?' ×'+q:'');
    (S.pend=S.pend||[]).push({id:uid(),data:T,cli,cliNome,cpf,desc,valor:v,forma:val('tForma'),status:'pendente',num:'',ts:Date.now(),cx,serv:s.id,qtd:q});
    S.caixa.push({id:cx,data:T,cli,desc:desc+(cliNome?', '+cliNome:''),n:cliNome,s:s.nome,tipo:'entrada',valor:v,forma:val('tForma'),cat:'Serviços'});render();toast('Serviço registrado: '+brl(v)+'; nota pendente em Notas fiscais')}
  else if(f.id==='fPac'){const p=S.pacotes[S.pacotes.length-1],n=parseInt((f.querySelector('#pkValN')||{}).value);
    if(p&&p.cli===f.dataset.id&&p.data===T&&p.usadas===0&&p.ate===undefined){if(n>0){const u=f.querySelector('#pkValU').value;p.val={n,un:u};p.ate=somaTempo(T,n,u)}else{p.val=null;p.ate=''}save()}}
});

/* Ficha da cliente: gráficos (como no Início) e sugestão de estratégia de frequência pelo assistente */
function cliPerfil(id){
  const ent=S.caixa.filter(x=>x.cli===id&&x.tipo==='entrada');
  const ds=[...new Set([...ent.map(x=>x.data),...S.agenda.filter(a=>a.cli===id&&a.status==='concluido').map(a=>a.data)])].filter(Boolean).sort();
  const dias=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
  const gaps=ds.slice(1).map((d,i)=>dias(ds[i],d)),medio=gaps.length?Math.round(gaps.reduce((s,g)=>s+g,0)/gaps.length):0;
  const ult=ds[ds.length-1]||'',desde=ult?dias(ult,T):null,tot=ent.reduce((s,x)=>s+x.valor,0);
  const sv=new Map();ent.forEach(x=>{const k=String(x.s||x.cat||'').trim();if(!k||/^(sem descri|conta|pagamento de conta)/i.test(k))return;sv.set(k,(sv.get(k)||0)+1)});
  const svc=[...sv.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6);
  const prox=S.agenda.filter(a=>a.cli===id&&ativo(a)&&a.data>=T&&a.status!=='concluido').sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora))[0];
  const pacs=S.pacotes.filter(p=>p.cli===id&&p.usadas<p.total);
  return {ent,ds,medio,ult,desde,tot,svc,prox,pacs,ab:saldo(id),atrasada:medio>0&&desde!==null&&desde>medio*1.5};
}
function cliDash(id){
  const p=cliPerfil(id);
  const meses=[];{let y=+T.slice(0,4),m=+T.slice(5,7);for(let i=0;i<12;i++){meses.unshift(y+'-'+String(m).padStart(2,'0'));m--;if(!m){m=12;y--}}}
  const porMes=meses.map(k=>({m:k,v:dsum(p.ent.filter(x=>x.data.startsWith(k))),c:p.ds.filter(d=>d.startsWith(k)).length}));
  const mx=Math.max(1,...porMes.map(x=>x.v)),mxn=Math.max(1,...p.svc.map(x=>x[1]));
  const ia=`<div class="row" style="margin:14px 0 6px"><button type="button" class="btn p" data-cx="ia" data-id="${id}">Sugerir estratégia para essa cliente voltar mais</button></div><div id="cxIa" class="note"></div>`;
  if(!p.ds.length&&!p.ent.length)return `<p class="mut" style="margin:6px 0 0">Ainda sem histórico para montar gráficos.</p>${ia}`;
  return `<div class="kpis" style="margin:0 0 12px">
    <div class="kpi"><span>Visitas</span><b>${p.ds.length}</b><span>${p.atrasada?'<span class="chip warn">Atrasada</span>':p.medio?'em dia':''}</span></div>
    <div class="kpi"><span>Total pago</span><b>${brl0(p.tot)}</b><span>ticket ${brl0(p.ent.length?p.tot/p.ent.length:0)}</span></div>
    <div class="kpi"><span>Última visita</span><b style="font-size:20px">${p.ult?fd(p.ult):'—'}</b><span>${p.desde!==null?'há '+p.desde+' dia(s)':''}</span></div>
    <div class="kpi"><span>Volta a cada</span><b style="font-size:20px">${p.medio?p.medio+' dias':'—'}</b><span>${p.prox?'próxima: '+fd(p.prox.data)+' '+p.prox.hora:'sem horário marcado'}</span></div></div>
  <h2>Gasto por mês</h2>
  <div class="mbars" style="--n:12;height:150px">${porMes.map(x=>`<span class="mbar" style="cursor:default" title="${cap(MES[+x.m.slice(5)-1])}: ${brl0(x.v)}, ${x.c} visita(s)"><i style="height:${x.v?Math.max(2,x.v/mx*100):0}%"></i><small>${mshort(x.m)}</small></span>`).join('')}</div>
  <div class="cols" style="margin-top:14px"><div><h2>Procedimentos mais feitos</h2>${p.svc.map(([k,n])=>`<div class="brow"><span title="${esc(k)}">${esc(k.slice(0,22))}</span><div class="bar" style="width:${n/mxn*100}%"><i style="flex:1;background:var(--acc)"></i></div><span class="num">${n}×</span></div>`).join('')||'<p class="mut">Sem detalhe de procedimento nas planilhas.</p>'}</div>
  <div><h2>Dia da semana em que vem</h2>${chartWeek(p.ds.map(d=>({data:d,valor:1})))}</div></div>
  <h2 style="margin-top:14px">Como paga</h2>${chartDonut(drank(p.ent,x=>payGroup(x.forma),6),p.tot).replace(/ data-act="dpay"/g,'')}${ia}`;
}
function cliSistema(id){
  const c=C(id),p=cliPerfil(id),hoje=T;
  const promos=PROMOS().filter(x=>promoOn(x,hoje)).map(x=>`- ${x.nome}: ${x.tipo==='pct'?'−'+pct(x.val):'preço '+brl(x.val)} em ${x.esc==='todos'?'todos os procedimentos':x.esc==='cat'?'categoria '+x.alvo:(SV(x.alvo)||{nome:'?'}).nome}${x.fim?' até '+fd(x.fim):''}`).join('\n')||'(nenhuma promoção ativa hoje)';
  const tab=S.servs.filter(s=>s.preco||s.pac.length).map(s=>`- ${s.nome.replace('LED Day · ','LED Day ')} (${s.cat}): ${s.preco?brl0(precoDe(s).v):'sob consulta'}${s.pac.length?'; pacotes: '+s.pac.map(([n,v])=>n+' sessões '+brl0(v)).join(', '):''}${s.pacVal?'; pacote vale '+s.pacVal.n+' '+s.pacVal.un:''}`).join('\n');
  return `Você é consultora de retenção de uma clínica de estética e saúde (Clínica Estética Modelo). Responda em português do Brasil, direto e prático, sem inventar dados: use só o que está abaixo.
Formato da resposta:
1. **Diagnóstico** em até 2 frases (frequência real da cliente x o que seria saudável para os procedimentos dela).
2. **Estratégia**: 3 a 5 ações numeradas e concretas (o quê, quando, por quê), usando procedimentos, pacotes, prazos de pacote e promoções reais da lista.
3. **Mensagem de WhatsApp** pronta, calorosa, sem pressão, no máximo 3 linhas.
Se houver saldo em aberto, trate com delicadeza: sugira combinar o pagamento, nunca cobrar de forma dura. Se houver pacote em andamento, priorize fazê-la concluir as sessões dentro do prazo.

DATA DE HOJE: ${hoje}
CLIENTE: ${c.nome}
Visitas registradas: ${p.ds.length}${p.ds.length?` (primeira em ${p.ds[0]}, última em ${p.ult}, há ${p.desde} dias)`:''}
Intervalo médio entre visitas: ${p.medio?p.medio+' dias':'não dá para calcular (menos de 2 visitas)'}${p.atrasada?' (ESTÁ ATRASADA em relação ao próprio ritmo)':''}
Total pago: ${brl(p.tot)}; ticket médio: ${brl(p.ent.length?p.tot/p.ent.length:0)}
Procedimentos que mais fez: ${p.svc.map(([k,n])=>k+' ×'+n).join(', ')||'sem detalhe'}
Pacotes em andamento: ${p.pacs.map(x=>`${SV(x.serv).nome} (${x.usadas} de ${x.total} sessões${x.ate?', vale até '+x.ate:', sem prazo'})`).join('; ')||'nenhum'}
Próximo horário marcado: ${p.prox?p.prox.data+' '+p.prox.hora+' ('+SV(p.prox.serv).nome+')':'nenhum'}
Saldo em aberto com a clínica: ${p.ab>0.009?brl(p.ab):'nenhum'}

PROMOÇÕES ATIVAS HOJE:
${promos}

TABELA DE PROCEDIMENTOS (preço de 1 sessão já com promoção):
${tab}`;
}
const _openM4=openM;
openM=function(h){
  if(window.CLINICA_ROLE!=='func'){const m=h.match(/data-act="novoAgCli" data-id="([^"]+)"/);
    if(m)h=h.replace(/(<div class="row" style="margin-bottom:14px"><button class="btn" data-act="novoAgCli"[\s\S]*?<\/div>)/,'$1'+cliDash(m[1]).replace(/\$/g,'$$$$'))}
  _openM4(h)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-cx="ia"]');if(!b||b.disabled)return;
  const out=document.getElementById('cxIa');b.disabled=true;if(out)out.innerHTML='<p class="mut">Pensando na melhor estratégia<span class="ia-dots"></span></p>';
  try{const r=await fetch(IA.url,{method:'POST',headers:syncH(),body:JSON.stringify({system:cliSistema(b.dataset.id),messages:[{role:'user',content:'Monte a estratégia para essa cliente voltar com mais frequência.'}]})});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('Erro '+r.status));
    const o=document.getElementById('cxIa');if(o)o.innerHTML='<div class="ia-m b" style="max-width:none">'+iaMd((j.text||'').trim()||'Não consegui responder agora. Tente de novo.')+'</div>'}
  catch(x){const o=document.getElementById('cxIa');if(o)o.innerHTML='<p class="err">'+esc(/fetch|network|load failed/i.test(x.message)?'Não consegui falar com o assistente. Tente de novo em instantes.':x.message)+'</p>'}
  b.disabled=false});

/* Ficha da cliente: lançar venda no crediário (produto inteiro, metade do valor ou valor livre) */
if(window.CLINICA_ROLE!=='func'){
  const CR={cid:'',mode:'inteiro'};
  const crProds=()=>S.produtos.filter(p=>p.tipo==='revenda'&&qt(p)>0).sort((a,b)=>a.nome.localeCompare(b.nome));
  const crBase=()=>{const pid=val('crProd'),q=Math.max(1,parseInt(val('crQtd'))||1);return pid?P(pid).preco*q:0};
  const crCalc=()=>{const b=crBase();return CR.mode==='metade'?Math.round(b*50)/100:CR.mode==='inteiro'?Math.round(b*100)/100:null};
  const crCli=()=>{const n=val('crCli').trim().toLowerCase();return n?S.clientes.find(c=>c.nome.toLowerCase()===n):null};
  const crQuem=()=>CR.cid||(crCli()||{}).id||'';
  const crResumo=()=>{const el=document.getElementById('crRes');if(!el)return;const v=num(val('crVal')),id=crQuem();
    el.innerHTML=v>0&&id?`Vai somar <b>${brl(v)}</b> na conta. Saldo passa de ${brl(saldo(id))} para <b>${brl(saldo(id)+v)}</b>.`:v>0?`Vai somar <b>${brl(v)}</b> na conta da cliente.`:''};
  const crSync=()=>{const v=crCalc(),i=document.getElementById('crVal');if(v!==null&&i){i.value=v>0?String(v).replace('.',','):''}
    document.querySelectorAll('[data-cr-mode]').forEach(b=>b.classList.toggle('on',b.dataset.crMode===CR.mode));
    const pid=val('crProd');document.getElementById('crLivre').hidden=!!pid;document.getElementById('crQtdW').hidden=!pid;document.getElementById('crBaixaW').hidden=!pid;
    const bm=document.getElementById('crBase');if(bm)bm.textContent=pid?`Valor do produto: ${brl(crBase())}`:'Item sem cadastro: digite o valor.';
    crResumo()};
  function crForm(cid){CR.cid=cid||'';CR.mode='inteiro';const ps=crProds();
    openM(`<div class="mh"><div><h2>Lançar no crediário</h2>${cid?`<p class="sub">${esc(C(cid).nome)}</p>`:''}</div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fCred" data-id="${cid||''}">
      ${cid?'':`<label>Cliente<input id="crCli" list="dlCrCli" placeholder="Digite o nome da cliente" autocomplete="off" required></label><datalist id="dlCrCli">${S.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist>`}
      <label>Produto<select id="crProd"><option value="">Outro item (digitar)</option>${ps.map(p=>`<option value="${p.id}">${esc(p.nome)}, ${brl(p.preco)}, ${fq(qt(p))} un</option>`).join('')}</select></label>
      <label id="crLivre" hidden>Descrição<input id="crDesc" maxlength="120" placeholder="Ex.: Creme hidratante"></label>
      <div class="g2"><label id="crQtdW">Quantidade<input id="crQtd" type="number" min="1" step="1" value="1"></label><label>Data<input id="crData" type="date" value="${T}"></label></div>
      <div class="tabs" style="margin:10px 0 8px"><button type="button" class="on" data-cr-mode="inteiro">Valor inteiro</button><button type="button" data-cr-mode="metade">Metade do valor</button><button type="button" data-cr-mode="outro">Outro valor</button></div>
      <p class="mut" id="crBase" style="font-size:13px;margin:0 0 6px"></p>
      <label>Valor a lançar (R$)<input id="crVal" inputmode="decimal" placeholder="0,00" autocomplete="off"></label>
      <label id="crBaixaW" class="ck2" style="margin-top:8px"><input type="checkbox" id="crBaixa" checked> Dar baixa no estoque (o produto saiu da clínica)</label>
      <p id="crRes" style="margin:10px 0"></p><div id="crErr" class="err"></div>
      <button class="btn p">Lançar no crediário</button></form>`);
    crSync()}
  const _vc=verCli;
  verCli=function(id){_vc(id);const row=md.querySelector('[data-act="venderPac"]');
    if(row)row.insertAdjacentHTML('afterend',`<button class="btn" data-cr="abrir" data-id="${id}">Lançar no crediário</button>`)};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-cr]');
    if(b&&b.dataset.cr==='abrir'){crForm(b.dataset.id);return}
    if(b&&b.dataset.cr==='abrirV'){crForm('');return}
    const m=e.target.closest('[data-cr-mode]');
    if(m){CR.mode=m.dataset.crMode;crSync();if(CR.mode==='outro'){const i=document.getElementById('crVal');i.focus();i.select()}}
  });
  document.addEventListener('input',e=>{const t=e.target;
    if(t.id==='crQtd')crSync();
    else if(t.id==='crCli')crResumo();
    else if(t.id==='crVal'){CR.mode='outro';document.querySelectorAll('[data-cr-mode]').forEach(x=>x.classList.toggle('on',x.dataset.crMode==='outro'));crResumo()}
  });
  document.addEventListener('change',e=>{if(e.target.id==='crProd')crSync()});
  document.addEventListener('submit',e=>{if(e.target.id!=='fCred')return;e.preventDefault();
    const cid=e.target.dataset.id||(crCli()||{}).id,err=document.getElementById('crErr'),pid=val('crProd'),q=Math.max(1,parseInt(val('crQtd'))||1),v=num(val('crVal')),data=val('crData')||T;
    err.textContent='';
    if(!cid){err.textContent='Escolha uma cliente da lista.';return}
    if(!(v>0)){err.textContent='Informe um valor maior que zero.';return}
    let nome;
    if(pid){const p=P(pid);nome=p.nome+(q>1?' ×'+q:'');
      if(document.getElementById('crBaixa').checked&&qt(p)-p.lotes.filter(l=>l.v&&days(l.v)<0).reduce((s,l)=>s+l.q,0)<q){err.textContent='Saldo válido insuficiente de '+p.nome+'.';return}}
    else{nome=val('crDesc').trim();if(!nome){err.textContent='Digite o que foi vendido.';return}}
    const desc=nome+(pid&&CR.mode==='metade'?' (metade do valor)':'')+' (crediário)';
    S.conta.push({id:uid(),cli:cid,data,desc,valor:Math.round(v*100)/100});
    if(pid&&document.getElementById('crBaixa').checked)baixa(pid,q,'venda','Crediário, '+C(cid).nome);
    save();render();if(e.target.dataset.id)verCli(cid);else closeM();toast('Lançado no crediário: '+brl(v))});
  const _rv=R.vendas;
  R.vendas=()=>_rv().replace('<div class="tabs"','<div class="row" style="margin-bottom:12px"><button class="btn p" data-cr="abrirV">Lançar no crediário</button></div><div class="tabs"');
}

/* Perfis (administradora x funcionário), aba Avisos e aba "Login dos funcionários" */
const ROLEF=window.CLINICA_ROLE==='func',ME=window.CLINICA_USER||{};
document.body.classList.toggle('func',ROLEF);
const OKF=['agenda','clientes','avisos','comissoes'];
if(ROLEF){
  GROUPS.length=0;
  GROUPS.push(['Atendimento',[['agenda','Agenda'],['clientes','Clientes'],['avisos','Avisos']]],['Dinheiro',[['vendas','Vendas'],['comissoes','Minha comissão']]]);
  ui.view='agenda';R.inicio=()=>R.agenda();
}else{
  GROUPS[0][1].splice(2,0,['avisos','Avisos']);
  GROUPS[3][1].push(['funcionarios','Login dos funcionários']);
}
Object.assign(TITLES,{avisos:'Avisos',funcionarios:'Login dos funcionários'});
if(ROLEF)TITLES.comissoes='Minha comissão';
const _render=render;
render=function(){if(ROLEF&&!OKF.includes(ui.view))ui.view='agenda';_render()};
/* contador de avisos não lidos no menu */
const avLido=()=>{try{return +localStorage.getItem('clinica-av-lido')||0}catch(e){return 0}};
const avNovos=()=>SYNC.av.filter(n=>n.id>avLido()&&n.autor!==meuAutor()).length;
const _nav=nav;
nav=function(){_nav();const n=avNovos(),b=document.querySelector('#nav [data-v="avisos"]');if(b&&n&&ui.view!=='avisos')b.insertAdjacentHTML('beforeend','<span class="n">'+n+'</span>')};
const avQuando=s=>new Date(s).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
R.avisos=()=>{
  const l=SYNC.av.slice().reverse();
  try{localStorage.setItem('clinica-av-lido',String(SYNC.ult||0))}catch(e){}
  return head('Avisos','Tudo que muda na agenda e nos clientes aparece aqui e no celular de toda a equipe','')+
  `<div class="card"><ul class="list">${l.map(n=>`<li><span><b>${esc(n.titulo)}</b><br><span class="mut">${esc(n.corpo)}</span></span><span class="mut" style="text-align:right">${avQuando(n.em)}<br>${esc(n.autor||'')}</span></li>`).join('')||'<li class="mut">Nenhum aviso ainda. Quando alguém marcar, desmarcar ou cadastrar uma cliente nova, aparece aqui.</li>'}</ul></div>
  <p class="note">Para receber no celular com a tela apagada, toque em "Ativar avisos no celular" (botão rosa no canto da tela). No iPhone, primeiro use Compartilhar › Adicionar à Tela de Início e abra por lá.</p>`};
if(ROLEF){
  /* funcionário: sem dinheiro. Tira do modal o que mexe com pagamento. */
  const _o=openM;
  openM=function(h){_o(h.replace(/<form id="fConc"[\s\S]*?<\/form>/,'').replace(/<p>Lançado[\s\S]*?<\/p>/,'').replace(/<button[^>]*data-act="(venderPac|receber)"[^>]*>[\s\S]*?<\/button>/g,'').replace(/ · R\$[\s ]*0,00(?=<\/span>)/g,''))};
  R.clientes=()=>{const q=norm(ui.busca);const cs=S.clientes.filter(c=>!q||norm(c.nome).includes(q)||(c.tel||'').includes(q)).sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')).slice(0,150);
    return head('Clientes','',`<input id="busca" class="btn" placeholder="Buscar nome ou telefone" value="${esc(ui.busca)}" style="min-width:220px;font-weight:400"><button class="btn p" data-act="novoCli">Nova cliente</button>`)+
    `<div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Nome</th><th>Telefone</th></tr></thead><tbody>${cs.map(c=>`<tr class="ck" data-act="verCli" data-id="${c.id}"><td><b>${esc(c.nome)}</b></td><td>${esc(c.tel||'—')}</td></tr>`).join('')||'<tr><td colspan="2" class="mut">Nenhuma cliente encontrada.</td></tr>'}</tbody></table></div>`};
  R.comissoes=()=>{const me=ME.profId;
    if(!me)return head('Minha comissão','','')+'<p class="note">Seu login ainda não está ligado a uma profissional. Peça para a administradora ligar em "Login dos funcionários".</p>';
    const x=comProf(me,ui.mes);
    return head('Minha comissão',mesNome(ui.mes)+' · R$ 150 a cada R$ 5.000 em procedimentos no mês',`<input type="month" id="mes" class="btn" value="${ui.mes}">`)+
    `<div class="kpis"><div class="kpi"><span>${esc(ME.nome||'')}</span><b>${brl(x.com)}</b><span>${x.n} faixa(s) de R$ 5.000 completa(s)</span><span>Faltam ${brl(x.falta)} para mais R$ 150</span></div></div>
    <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Data</th><th>Procedimento · cliente</th></tr></thead><tbody>${x.at.map(a=>`<tr><td class="num">${fd(a.data).slice(0,5)}</td><td>${esc(SV(a.serv).nome)}<br><span class="mut">${esc(C(a.cli).nome)}</span></td></tr>`).join('')||'<tr><td colspan="2" class="mut">Nenhum atendimento concluído neste mês.</td></tr>'}</tbody></table></div>`};
}else{
  let FUNC=null;
  const fApi=(corpo)=>fetch('/_api/usuarios',{method:'POST',headers:syncH(),body:JSON.stringify(corpo)}).then(async r=>{if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.error||'Não consegui salvar')}});
  const fLoad=async()=>{try{const r=await fetch('/_api/usuarios',{headers:syncH()});FUNC=r.ok?(await r.json()).usuarios:[]}catch(e){FUNC=[]}if(ui.view==='funcionarios')render()};
  R.funcionarios=()=>{if(FUNC===null)fLoad();
    const ps=S.profs.filter(p=>p.id!=='led');
    return head('Login dos funcionários','Cada funcionário entra com usuário e senha criados aqui. Eles veem agenda, clientes, avisos e só a própria comissão. Nada de faturamento.','')+
    `<div class="card"><h2>Novo login</h2><form id="fFunc"><div class="g2"><label>Nome<input id="fnNome" required></label><label>Usuário (para entrar)<input id="fnLogin" required minlength="3" autocapitalize="none" autocomplete="off"></label></div>
    <div class="g2"><label>Senha (mínimo 6)<input id="fnSenha" type="text" required minlength="6" autocomplete="off"></label><label>Profissional<select id="fnProf"><option value="__novo">Nova profissional (atende e tem comissão própria)</option>${ps.map(p=>`<option value="${esc(p.id)}">Ligar a ${esc(p.nome)}</option>`).join('')}<option value="">Nenhuma (só vê a agenda)</option></select></label></div>
    <p class="mut" style="font-size:13px">Como profissional ela aparece para marcar atendimento na agenda e tem comissão própria.</p><button class="btn p">Criar login</button></form></div>
    <div class="card"><h2>Logins criados</h2><div class="scroll"><table><thead><tr><th>Nome</th><th>Usuário</th><th>Profissional</th><th>Situação</th><th></th></tr></thead><tbody>${FUNC===null?'<tr><td colspan="5" class="mut">Carregando…</td></tr>':FUNC.map(u=>`<tr><td><b>${esc(u.nome)}</b></td><td>${esc(u.login)}</td><td>${esc((S.profs.find(p=>p.id===u.profId)||{}).nome||'—')}</td><td>${u.ativo?'<span class="chip ok">Ativo</span>':'<span class="chip bad">Bloqueado</span>'}</td><td class="num">${u.profId?'':`<button class="btn s" data-fa="prof" data-id="${u.id}">Virar profissional</button> `}<button class="btn s" data-fa="senha" data-id="${u.id}">Nova senha</button> <button class="btn s" data-fa="ativo" data-id="${u.id}">${u.ativo?'Bloquear':'Liberar'}</button> <button class="btn s d" data-fa="del" data-id="${u.id}">Excluir</button></td></tr>`).join('')||'<tr><td colspan="5" class="mut">Nenhum login ainda.</td></tr>'}</tbody></table></div></div>`};
  document.addEventListener('submit',async e=>{if(e.target.id!=='fFunc')return;e.preventDefault();
    const nome=document.getElementById('fnNome').value.trim();let pid=document.getElementById('fnProf').value||null,nova=null;
    if(pid==='__novo'){nova=novaProf(nome);pid=nova.id}
    try{await fApi({acao:'criar',nome,login:document.getElementById('fnLogin').value,senha:document.getElementById('fnSenha').value,profId:pid});
      if(nova){S.profs.push(nova);save()}toast('Login criado'+(nova?' e profissional cadastrada':''));await fLoad()}catch(x){toast(x.message)}});
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-fa]');if(!b)return;const id=+b.dataset.id,u=(FUNC||[]).find(x=>x.id===id);if(!u)return;
    try{
      if(b.dataset.fa==='prof'){const np=novaProf(u.nome);await fApi({acao:'editar',id,profId:np.id});S.profs.push(np);save();toast(u.nome+' agora é profissional')}
      else if(b.dataset.fa==='senha'){const s=prompt('Nova senha para '+u.nome+' (mínimo 6 caracteres):');if(!s)return;await fApi({acao:'editar',id,senha:s});toast('Senha trocada; ele precisa entrar de novo')}
      else if(b.dataset.fa==='ativo'){await fApi({acao:'editar',id,ativo:!u.ativo});toast(u.ativo?'Login bloqueado':'Login liberado')}
      else if(b.dataset.fa==='del'){if(!confirm('Excluir o login de '+u.nome+'?'))return;await fApi({acao:'excluir',id});toast('Login excluído')}
      await fLoad();
    }catch(x){toast(x.message)}});
}

/* Vendas por funcionários (com aprovação da administradora), editar/cancelar venda e remarcar horário */
const EHF=window.CLINICA_ROLE==='func';
const VP=()=>S.vpend||(S.vpend=[]);
const vpDesc=v=>v.tipo==='prod'?(v.itens||[]).map(i=>i.qtd+'× '+((P(i.prod)||{}).nome||'produto')).join(', '):(v.desc||'Serviço');
const vpMeu=()=>EHF?(window.CLINICA_USER||{}).nome:'Administração';
const VPST={aguardando:['Aguardando aprovação','warn'],aprovada:['Aprovada','ok'],cancelada:['Cancelada','bad']};
const vpQuando=v=>v.criado?new Date(v.criado).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):fd(v.data);
const vpLista=EHF?'dlCli3':'dlCli2';

function vpTabela(L,adm){
  return `<div class="scroll"><table><thead><tr><th>Quando</th>${adm?'<th>Quem</th>':''}<th>Venda</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${L.map(v=>{const st=VPST[v.status]||['',''];
    const b=(k,n,c)=>`<button class="btn s ${c||''}" data-vp="${k}" data-id="${v.id}">${n}</button>`;
    let ac='';
    if(v.status==='aguardando')ac=(adm?b('aprovar','Aprovar','p')+' ':'')+b('edit','Editar')+' '+b('cancel','Cancelar','d');
    else if(v.status==='aprovada'&&adm)ac=v.tipo==='prod'?'<span class="mut" style="font-size:12px">cancele pela nota</span>':b('edit','Editar')+' '+b('cancel','Estornar','d');
    return `<tr><td class="num">${vpQuando(v)}</td>${adm?`<td>${esc(v.autor||'')}</td>`:''}<td>${esc(vpDesc(v))}<br><span class="mut">${esc(v.cliNome||'Consumidor final')} · ${esc(v.forma||'')}</span></td><td class="num">${brl(v.valor)}</td><td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num">${ac}</td></tr>`}).join('')||`<tr><td colspan="${adm?6:5}" class="mut">Nenhuma venda.</td></tr>`}</tbody></table></div>`}
const vpOrd=L=>L.slice().sort((a,b)=>(b.criado||0)-(a.criado||0));

/* administradora: card de aprovação no topo da aba Vendas */
function vpAdm(){const L=vpOrd(VP()),ag=L.filter(v=>v.status==='aguardando'),hist=L.filter(v=>v.status!=='aguardando').slice(0,20);
  return `<div class="card" style="margin-bottom:14px"><h2>Vendas dos funcionários${ag.length?` <span class="chip warn">${ag.length} aguardando</span>`:''}</h2>
  ${L.length?'':'<p class="mut">Nenhuma por enquanto. Quando um funcionário vender, a venda aparece aqui para você aprovar antes de entrar na receita.</p>'}
  ${ag.length?vpTabela(ag,true)+'<p class="note">Ao aprovar, o valor entra na receita (caixa) e a nota fica pendente (serviço) ou é emitida (produto). Você pode editar ou cancelar antes.</p>':''}
  ${hist.length?`<details style="margin-top:10px"><summary>Histórico recente (${hist.length})</summary>${vpTabela(hist,true)}</details>`:''}</div>`}

/* funcionário: tela de vendas */
function vfForm(){const t=ui.fvm||'tab',cats=[...new Set(S.servs.map(s=>s.cat))];
  const top=`<datalist id="dlCli3">${S.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist><div class="g2"><label>Cliente (opcional)<input id="vfCli" list="dlCli3" placeholder="Consumidor final" autocomplete="off"></label><label>CPF na nota (opcional)<input id="vfCpf" inputmode="numeric" placeholder="000.000.000-00"></label></div>`;
  const pg=`<label>Forma de pagamento<select id="vfForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label>`;
  let corpo='';
  if(t==='tab')corpo=`<label>Serviço<select id="vfServ">${cats.map(c=>`<optgroup label="${esc(c)}">${S.servs.filter(s=>s.cat===c&&(s.preco||precoDe(s).promo)).map(s=>{const p=precoDe(s);return `<option value="${s.id}">${esc(s.nome.replace('LED Day · ',''))} · ${brl(p.v)}${p.promo?' (promoção)':''}</option>`}).join('')}</optgroup>`).join('')}</select></label><div class="g2"><label>Quantidade<input id="vfQtd" type="number" min="1" value="1"></label>${pg}</div>`;
  else if(t==='prod')corpo=`<label>Produto<select id="vfProd">${S.produtos.filter(p=>p.tipo==='revenda'&&qt(p)>0).map(p=>`<option value="${p.id}">${esc(p.nome)} · ${brl(p.preco)} · ${fq(qt(p))} un</option>`).join('')}</select></label><div class="g2"><label>Quantidade<input id="vfQtd" type="number" min="1" value="1"></label>${pg}</div><p class="mut" style="font-size:13px">Um produto por venda. Para mais de um, registre outra venda.</p>`;
  else corpo=`<label>Serviço (digite o nome)<input id="vfDesc" maxlength="120" placeholder="Ex.: Peeling de diamante + máscara"></label><div class="g2"><label>Valor (R$)<input id="vfVal" inputmode="decimal" placeholder="0,00"></label>${pg}</div>`;
  return `<form id="fVF" class="card"><input type="hidden" id="vfTipo" value="${t==='tab'?'serv':t}"><h2>Nova venda</h2>
  <div class="tabs" style="margin-bottom:12px">${[['tab','Serviço da tabela'],['prod','Produto'],['dig','Serviço digitado']].map(([k,n])=>`<button type="button" data-vf="${k}" class="${t===k?'on':''}">${n}</button>`).join('')}</div>
  ${top}${corpo}<div id="vfErr" class="err"></div><button class="btn p">Enviar para aprovação</button>
  <p class="note">A venda só entra na receita depois que a administradora aprovar. Até lá você pode editar ou cancelar.</p></form>`}
if(EHF){
  R.vendas=()=>{const me=vpMeu(),L=vpOrd(VP().filter(v=>v.autor===me));
    return head('Vendas','Toda venda fica aguardando a aprovação da administradora antes de entrar na receita.')+`<div class="pdv">${vfForm()}<div class="card"><h2>Minhas vendas</h2>${vpTabela(L.slice(0,30),false)}</div></div>`};
}else{
  const _rv3=R.vendas;R.vendas=()=>_rv3().replace('<div class="tabs"',vpAdm()+'<div class="tabs"');
  const _nav3=nav;nav=function(){_nav3();const n=VP().filter(v=>v.status==='aguardando').length,b=document.querySelector('#nav [data-v="vendas"]');if(b&&n)b.insertAdjacentHTML('beforeend','<span class="n">'+n+'</span>')};
}

function vpSync(v){const cx=S.caixa.find(c=>c.id===v.cx);if(cx){cx.valor=v.valor;cx.forma=v.forma;cx.cli=v.cli;cx.n=v.cliNome;cx.desc=v.desc+(v.cliNome?', '+v.cliNome:'')}
  const pd=(S.pend||[]).find(p=>p.id===v.id);if(pd){pd.valor=v.valor;pd.forma=v.forma;pd.cli=v.cli;pd.cliNome=v.cliNome;pd.cpf=v.cpf;pd.desc=v.desc}}
function vpEdit(id){const v=VP().find(x=>x.id===id);if(!v)return;
  openM(`<div class="mh"><h2>Editar venda</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fVpEd" data-id="${id}">
  <div class="g2"><label>Cliente<input id="veCli" list="${vpLista}" value="${esc(v.cliNome||'')}" autocomplete="off"></label><label>CPF na nota<input id="veCpf" value="${esc(v.cpf||'')}"></label></div>
  ${v.tipo==='dig'?`<label>Serviço<input id="veDesc" value="${esc(v.desc)}" maxlength="120"></label>`:`<p class="mut">${esc(vpDesc(v))}</p>`}
  <div class="g2">${v.tipo!=='prod'?`<label>Valor (R$)<input id="veVal" inputmode="decimal" value="${v.valor}"></label>`:''}<label>Forma de pagamento<select id="veForma">${FORMAS.slice(0,6).map(f=>`<option ${f===v.forma?'selected':''}>${f}</option>`).join('')}</select></label></div>
  <button class="btn p">Salvar</button></form>`)}
function vpCancel(id){const v=VP().find(x=>x.id===id);if(!v)return;
  if(v.status==='aprovada'){if(EHF)return;
    if(!confirm('Estornar esta venda? O valor sai da receita.'))return;
    S.caixa=S.caixa.filter(c=>c.id!==v.cx);S.pend=(S.pend||[]).filter(p=>p.id!==v.id);v.status='cancelada';save();render();toast('Venda estornada');return}
  if(v.status!=='aguardando')return;
  if(!confirm('Cancelar esta venda?'))return;v.status='cancelada';save();render();toast('Venda cancelada')}
function vpApprove(id){const v=VP().find(x=>x.id===id);if(!v||v.status!=='aguardando'||EHF)return;
  if(v.tipo==='prod'){const ini=Date.now(),nrej=S.rej.length;
    emitir({id:v.id,data:T,cliNome:v.cliNome,cpf:v.cpf,forma:v.forma,total:v.valor,itens:(v.itens||[]).map(i=>({...i}))});
    const t=setInterval(()=>{if(S.vendas.some(x=>x.id===v.id)){clearInterval(t);v.status='aprovada';v.apr=Date.now();save();render()}
      else if(S.rej.length>nrej||Date.now()-ini>20000){clearInterval(t);toast('A nota foi rejeitada: a venda continua aguardando. Corrija e aprove de novo.')}},500);return}
  const cx=uid();(S.pend=S.pend||[]).push({id:v.id,data:T,cli:v.cli,cliNome:v.cliNome,cpf:v.cpf,desc:v.desc,valor:v.valor,forma:v.forma,status:'pendente',num:'',ts:Date.now(),cx,serv:v.serv,qtd:v.qtd,vp:v.id});
  S.caixa.push({id:cx,data:T,cli:v.cli,desc:v.desc+(v.cliNome?', '+v.cliNome:''),n:v.cliNome,s:v.desc,tipo:'entrada',valor:v.valor,forma:v.forma,cat:'Serviços'});
  v.status='aprovada';v.cx=cx;v.apr=Date.now();save();render();toast('Venda aprovada e lançada na receita; nota (NFS-e) pendente')}

/* remarcar: aparece no modal de qualquer atendimento que ainda não foi concluído */
function remForm(a){const hs=[];for(let h=H0;h<H1;h++){hs.push(pad(h)+':00');hs.push(pad(h)+':30')}
  return `<details style="margin-top:12px"><summary><b>Remarcar / mudar horário</b></summary><form id="fRem" data-id="${a.id}" style="margin-top:8px">
  <div class="g2"><label>Data<input type="date" id="rmData" value="${a.data}" required></label><label>Horário<select id="rmHora">${hs.map(x=>`<option ${x===a.hora?'selected':''}>${x}</option>`).join('')}</select></label></div>
  ${a.prof==='led'?'':`<div class="g2"><label>Profissional<select id="rmProf">${S.profs.filter(p=>p.id!=='led').map(p=>`<option value="${p.id}" ${p.id===a.prof?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></label><label>Sala<select id="rmSala"><option value="0">Automática</option><option value="1" ${a.sala===1?'selected':''}>Sala 1</option><option value="2" ${a.sala===2?'selected':''}>Sala 2</option></select></label></div>`}
  <div id="rmErr" class="err"></div><button class="btn p">Salvar novo horário</button></form></details>`}
const _openM5=openM;
openM=function(h){const m=h.match(/data-act="stAg" data-id="([^"]+)"/);
  if(m){const a=S.agenda.find(x=>x.id===m[1]);if(a&&a.status!=='concluido')h+=remForm(a)}
  _openM5(h)};

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-vf]');if(t){ui.fvm=t.dataset.vf;render();return}
  const b=e.target.closest('[data-vp]');if(!b)return;const k=b.dataset.vp,id=b.dataset.id;
  if(k==='aprovar')vpApprove(id);else if(k==='edit')vpEdit(id);else if(k==='cancel')vpCancel(id)});
document.addEventListener('submit',e=>{const f=e.target;
  if(f.id==='fVF'){const tipo=val('vfTipo'),cliNome=val('vfCli').trim(),cpf=val('vfCpf').trim(),err=document.getElementById('vfErr');
    if(cpf&&!cpfOk(cpf)){err.textContent='CPF inválido.';return}
    const v={id:uid(),tipo,autor:vpMeu(),criado:Date.now(),data:T,cli:null,cliNome,cpf,forma:val('vfForma'),status:'aguardando',qtd:1,desc:'',valor:0,serv:null};
    if(tipo==='serv'){const s=SV(val('vfServ'));if(!s){err.textContent='Escolha o serviço.';return}const q=Math.max(1,parseInt(val('vfQtd'))||1);v.serv=s.id;v.qtd=q;v.desc=s.nome.replace('LED Day · ','LED Day, ')+(q>1?' ×'+q:'');v.valor=Math.round(precoDe(s).v*q*100)/100}
    else if(tipo==='prod'){const p=P(val('vfProd'));if(!p){err.textContent='Escolha o produto.';return}const q=Math.max(1,parseInt(val('vfQtd'))||1);if(qt(p)<q){err.textContent='Estoque insuficiente: só há '+fq(qt(p))+' un.';return}v.itens=[{prod:p.id,qtd:q,preco:p.preco}];v.valor=Math.round(q*p.preco*100)/100;v.qtd=q}
    else{v.desc=val('vfDesc').trim();v.valor=num(val('vfVal'));if(!v.desc){err.textContent='Digite o nome do serviço.';return}}
    if(!(v.valor>0)){err.textContent='Esse item está sem valor. Informe um valor maior que zero.';return}
    v.cli=cliPorNome(cliNome);VP().push(v);save();render();toast('Venda enviada para a aprovação da administradora')}
  else if(f.id==='fVpEd'){const v=VP().find(x=>x.id===f.dataset.id);if(!v)return;
    v.cliNome=val('veCli').trim();v.cli=cliPorNome(v.cliNome);v.cpf=val('veCpf').trim();v.forma=val('veForma');
    if(v.tipo==='dig')v.desc=val('veDesc').trim()||v.desc;
    if(v.tipo!=='prod'){const n=num(val('veVal'));if(n>0){v.valor=n;if(v.tipo==='prod')v.itens=v.itens}}
    if(v.status==='aprovada'&&!EHF)vpSync(v);
    closeM();save();render();toast('Venda atualizada')}
  else if(f.id==='fRem'){const a=S.agenda.find(x=>x.id===f.dataset.id);if(!a)return;const data=val('rmData'),hora=val('rmHora'),err=document.getElementById('rmErr');
    if(a.prof!=='led'){const prof=val('rmProf'),pref=+val('rmSala')||0,ini=mi(hora),sala=salaLivre(data,ini,ini+a.dur,pref,a.id);
      if(!sala||(pref&&sala!==pref)){err.textContent=pref&&sala?`A sala ${pref} está ocupada nesse horário; a sala ${sala} está livre.`:'As duas salas estão ocupadas nesse horário.';return}
      a.prof=prof;a.sala=sala}
    a.data=data;a.hora=hora;if(!ativo(a))a.status='agendado';ui.dia=data;closeM();save();render();toast('Horário alterado para '+fd(data)+' às '+hora)}
});

/* Tutoriais no assistente: passo a passo instantâneo + conhecimento para o assistente responder dúvidas de uso */
const TUTS=[
 {id:'agm',r:'*',t:'Marcar um horário',s:`**Marcar um horário na Agenda**
1. Abra **Agenda** no menu.
2. Clique em **Novo agendamento** (ou clique direto num horário vazio da coluna da **Sala 1** ou **Sala 2**).
3. Digite o nome da cliente (se não existir, ela é cadastrada na hora).
4. Escolha o procedimento, a profissional, a sala, a data e o horário.
5. Clique em **Agendar**. Todo mundo da equipe recebe um aviso.
Cada coluna da agenda é uma sala: dá para ter 2 atendimentos ao mesmo tempo, um em cada sala. A cor da borda mostra de quem é o atendimento.`},
 {id:'agr',r:'*',t:'Remarcar ou mudar um horário',s:`**Remarcar um horário**
1. Em **Agenda**, clique no atendimento.
2. Role até **Remarcar / mudar horário** e abra.
3. Escolha a nova data, horário, profissional e sala.
4. Clique em **Salvar novo horário**. A equipe recebe um aviso de que o horário mudou.
Se a sala escolhida estiver ocupada, o sistema avisa qual está livre.`},
 {id:'agc',r:'*',t:'Cancelar ou desmarcar',s:`**Cancelar um horário**
1. Em **Agenda**, clique no atendimento.
2. Use **Cancelar horário** (cliente desmarcou) ou **Faltou** (cliente não veio). Também dá para **Marcar confirmado**.
3. A equipe inteira recebe o aviso na hora ("Cliente desmarcou").
Para voltar atrás, abra o atendimento cancelado e clique em **Reabrir**.`},
 {id:'cli',r:'*',t:'Cadastrar e ver clientes',s:`**Clientes**
1. Abra **Clientes**. Use a busca por nome ou telefone.
2. **Nova cliente** cadastra nome, telefone e CPF. Toda cliente nova gera um aviso para a equipe.
3. Clique no nome da cliente para ver a ficha e o histórico, e para **Agendar** direto dali.
Se a cliente já existe com outro jeito de escrever o nome, procure antes de cadastrar para não duplicar.`},
 {id:'vf',r:'f',t:'Registrar uma venda',s:`**Registrar uma venda (funcionário)**
1. Abra **Vendas**.
2. Escolha o tipo: **Serviço da tabela** (o valor já vem da tabela, com promoção se houver), **Produto** ou **Serviço digitado** (para algo que não está na tabela).
3. Informe a cliente (opcional), o item, a quantidade e a forma de pagamento.
4. Clique em **Enviar para aprovação**.
A venda fica **Aguardando aprovação**: só entra na receita depois que a administradora aprovar. Todos recebem um aviso de nova venda (sem valores).`},
 {id:'va',r:'a',t:'Vendas e aprovação',s:`**Vendas e aprovação**
1. Em **Vendas** você registra vendas na hora: **Produto** (emite NFC-e), **Serviço da tabela** ou **Serviço digitado** (nota pendente).
2. As vendas dos funcionários aparecem no card **Vendas dos funcionários** no topo, como **Aguardando aprovação**.
3. Clique em **Aprovar** para lançar na receita (serviço: nota NFS-e fica pendente em Notas fiscais; produto: emite a NFC-e). Antes de aprovar, dá para **Editar** ou **Cancelar**.
4. Para desfazer uma venda de serviço já aprovada, use **Estornar** (o valor sai da receita). Venda de produto com nota se cancela pela aba Notas fiscais.`},
 {id:'ve',r:'*',t:'Editar ou cancelar uma venda',s:`**Editar ou cancelar uma venda**
1. Abra **Vendas** e ache a venda na lista.
2. **Editar** muda cliente, CPF, serviço digitado, valor e forma de pagamento. **Cancelar** desfaz a venda.
3. O funcionário só consegue mexer nas próprias vendas que ainda estão **Aguardando aprovação**. Depois de aprovada, só a administradora edita ou estorna.
Toda mudança gera aviso para a equipe.`},
 {id:'avi',r:'*',t:'Avisos e notificações no celular',s:`**Avisos**
1. Tudo que muda (agendamento novo, desmarcou, remarcou, cliente nova, venda) aparece em **Avisos** e chega no celular de toda a equipe.
2. Para receber no celular, toque no botão rosa **Ativar avisos no celular** (canto da tela) e permita as notificações.
3. No iPhone: primeiro toque em **Compartilhar** e depois **Adicionar à Tela de Início**; abra o painel por esse ícone e ative os avisos.
4. Os avisos nunca mostram valores em dinheiro.`},
 {id:'comf',r:'f',t:'Minha comissão',s:`**Minha comissão**
1. Abra **Minha comissão** e escolha o mês.
2. A regra: a cada **R$ 5.000** completos em procedimentos concluídos no mês, você ganha **R$ 150**. Só conta faixa completa (R$ 4.999 não gera).
3. A tela mostra sua comissão do mês e quanto falta para a próxima faixa.
Os atendimentos entram na conta quando a administradora conclui o atendimento.`},
 {id:'coma',r:'a',t:'Comissões',s:`**Comissões**
1. Abra **Comissões** e escolha o mês.
2. Regra: R$ 150 a cada R$ 5.000 completos em procedimentos concluídos no mês, por profissional (R$ 4.999 não gera).
3. Cada profissional mostra total do mês, faixas completas e quanto falta para a próxima.`},
 {id:'conc',r:'a',t:'Concluir um atendimento',s:`**Concluir um atendimento**
1. Em **Agenda**, clique no atendimento.
2. Em **Concluir atendimento**, confira o valor (já vem com a promoção do dia) e escolha a forma de pagamento. Se a cliente tem pacote em aberto e válido, marque **Descontar do pacote**.
3. Clique em **Concluir**: o valor entra no caixa e conta para a comissão. Crediário vai para a conta da cliente.`},
 {id:'pac',r:'a',t:'Pacotes e prazo',s:`**Pacotes**
1. Abra a ficha da cliente em **Clientes** e clique em **Vender pacote**.
2. Escolha o procedimento e o pacote. Defina o **Prazo do pacote** (dias, semanas ou meses) ou deixe vazio para sem prazo.
3. Na ficha, cada pacote mostra "Válido até" e o botão **Prazo** para editar. Pacote vencido deixa de descontar sessão.
4. Em **Vender pacote** dá para montar um **pacote personalizado** (procedimento, número de sessões e valor) e marcar **Já escolher as datas das sessões**.
5. Na ficha, **Sessões e datas** mostra cada sessão do pacote (feita, agendada ou sem data). Ali você **registra uma sessão que já foi feita** (escolhendo a data), muda ou remove datas e ajusta o total de sessões.
6. **Agendar sessões** deixa escolher a data e o horário de cada sessão (ou preencher sozinho, ex.: uma por semana). Cada uma vira um agendamento na agenda; ao concluir, marque **Descontar do pacote**.`},
 {id:'srv',r:'a',t:'Serviços, preços e promoções',s:`**Aba Serviços**
1. Veja o procedimento mais feito no mês, os impostos (ISS, PIS, COFINS) e a receita de serviços.
2. **Editar** muda preço, pacotes, prazo do pacote e ISS de um procedimento.
3. Em **Promoções por tempo**, escolha para quem vale, desconto em % ou preço fixo, e as datas de início e fim. A promoção entra sozinha no preço dentro do período.`},
 {id:'log',r:'a',t:'Logins dos funcionários',s:`**Login dos funcionários**
1. Em **Login dos funcionários** (menu Sistema), preencha nome, usuário e senha (mínimo 6) e clique em **Criar login**.
2. A pessoa vira profissional na agenda, com comissão própria (ou ligue a uma profissional que já existe).
3. Dá para **Nova senha**, **Bloquear** e **Excluir** cada login.
Funcionário entra com usuário e senha; a administradora entra deixando o usuário em branco.`},
 {id:'nf',r:'a',t:'Notas fiscais pendentes',s:`**Notas fiscais**
1. Serviços vendidos deixam a nota **pendente** em **Notas fiscais**.
2. Emita a NFS-e no sistema da prefeitura e volte para marcar **Nota lançada** com o número.
3. Venda de produto emite a NFC-e na hora.`}
];
const tutsMeus=()=>TUTS.filter(t=>t.r==='*'||t.r===(EHF?'f':'a'));
const tutsTexto=()=>tutsMeus().map(t=>t.s).join('\n\n');
const _iaSistema=iaSistema;
iaSistema=function(){
  if(EHF)return `Você é o assistente de tutoriais do painel de gestão da Clínica Estética Modelo. Quem pergunta é um(a) FUNCIONÁRIO(A) novo(a). Responda em português do Brasil, curto, passo a passo, usando os nomes exatos dos menus e botões. Você não tem dados de clientes nem financeiros; se perguntarem sobre faturamento ou valores da clínica, diga que isso é só da administradora. O funcionário NÃO pode: concluir atendimento, aprovar vendas, ver financeiro, notas fiscais, estoque, tributação, mudar preços ou promoções, nem criar logins. Pode: ver a agenda, marcar, remarcar e cancelar horários, cadastrar clientes, registrar vendas (que esperam aprovação da administradora) e ver a própria comissão.\n\nTUTORIAIS DO SISTEMA:\n${tutsTexto()}`;
  return _iaSistema()+`\n\nTUTORIAIS DO SISTEMA (use para explicar o passo a passo de uso do painel):\n${tutsTexto()}`};
if(EHF){IA_SUG.length=0}
const _iaRender=iaRender;
iaRender=function(){_iaRender();const m=document.getElementById('iaMsgs');if(!m||IA.busy)return;
  const bar=`<div class="ia-sug">${tutsMeus().map(t=>`<button type="button" data-tut="${t.id}">📘 ${esc(t.t)}</button>`).join('')}</div>`;
  if(!IA.msgs.length){
    if(EHF){const p=m.querySelector('.ia-m.b p');if(p)p.textContent='Oi! Eu ensino a usar o painel, passo a passo. Escolha um tutorial abaixo ou me pergunte.'}
    m.insertAdjacentHTML('beforeend','<p class="mut" style="font-size:13px;margin:10px 0 2px">Tutoriais passo a passo:</p>'+bar)}
  else m.insertAdjacentHTML('beforeend','<p class="mut" style="font-size:13px;margin:10px 0 2px">Mais tutoriais:</p>'+bar);
  m.scrollTop=IA.msgs.length?m.scrollHeight:0};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(!b)return;const t=TUTS.find(x=>x.id===b.dataset.tut);if(!t)return;
  IA.msgs.push({r:'u',t:'Tutorial: '+t.t},{r:'b',t:t.s,tut:1});iaRender()});

const EXAMES=[["1,2 DIHIDROXI BUTILMERCAPTURICO","Urina D",33,10,900,0],["17-ALFA HIDROXIPROGESTERONA – 17OHP","Soro A",8,1,53,0],["17-ALFA HIDROXIPROGESTERONA – 17OHP (Pardini)","Soro P",8,1,66,0],["17-BETA ESTRADIOL","Soro P",5,0.5,39,0],["17-BETA ESTRADIOL Saliva","Saliva A",28,1,210,0],["17-CETOESTERÓIDES Totais","Urina 24hs D",20,15,380,0],["2,5 - HEXANODIONA Urina","Urina A",11,15,34,0],["5 - HIDROXITRIPTOFANO","Urina 24hs D",33,10,32,0],["5’ NUCLEOTIDASE","Soro D",24,2,260,0],["ACETILCOLINESTERASE Eritrocitária","Plasma EDTA D",8,4,57,0],["ACETONA","Plasma Fluoretado P",7,4,150,0],["ACETONA Urina","Urina A",8,5,100,0],["ACIDO 2 TIAZOLiDINA Urina","Urina A",8,5,160,0],["ACIDO 5 HIDROXI INDOL ACETICO - Urina 24hs","Urina 24hs HCL 25% A",11,10,200,0],["ACIDO BUTOXIACÉTICO Urina","Urina A",49,10,1600,0],["ÁCIDO CÍTRICO Esperma","Esperma A",24,2,54,0],["ACIDO CÍTRICO Soro (Citrato)","Soro D",30,1,240,0],["ACIDO CÍTRICO/CITRATO - Urina isolada","Urina A",9,0.8,40,0],["ACIDO DELTA AMINO LEVULÍNICO Urina","Urina A",8,5,25,0],["ACIDO FENILGLIOXÍLICO","Urina A",8,5,39,0],["ACIDO FÓLICO","Soro D",7,0.51,20,0],["ACIDO FÓLICO (Pardini)","Soro P",6,0.5,25,0],["ACIDO FÓLICO Eritrocitário","Sangue Total EDTA P",7,1,90,0],["ACIDO FÓRMICO","Urina D",37,10,210,0],["ACIDO GAMA AMINOBUTIRICO (GABA) - Urina 24hs","Urina 24hs D",31,15,900,0],["ACIDO HIPURICO","Urina A",7,10,20,0],["ACIDO HOMOVANÍLICO Urina 24h","Urina 24hs HCL25% Ambar A",11,5,200,0],["ÁCIDO LÁTICO - LACTATO","Plasma Fluoretado A",14,1.2,38,0],["ÁCIDO LIPÓICO","Soro D",29,2,1300,0],["ACIDO MANDÉLICO Urina","Urina A",8,5,25,0],["ACIDO METILHIPÚRICO Urina","Urina A",7,5,22,0],["ACIDO METILMALÔNICO","Soro A",29,2.3,650,0],["ACIDO METILMALÔNICO Urina","Urina D",22,10,350,0],["ÁCIDOS ORGÂNICOS Cromatografia","Soro Congelado D",null,null,1000,0],["ACIDO URICO","Soro LT",1,1,10,0],["ACIDO URICO Urina","Urina LT",1,5,12,0],["ACIDO URICO Urina 24h","Urina 24h LT",1,5,12,0],["ACIDO TRANS, TRANS MUCÔNICO Pré Jornada","Urina A",8,5,31,0],["ÁCIDO TRICLORO ACÉTICO","Urina A",10,5,15,0],["ACIDO VALPRÓICO","Soro A",8,1,42,0],["ACIDO VALPRÓICO (Pardini)","Soro P",6,0.5,110,0],["ÁCIDOS BILIARES","Soro D",20,1,500,0],["ACTH – Hormônio Adrenocorticotrófico","Plasma EDTA A",15,1,26,0],["ACTH – Hormônio Adrenocorticotrófico (Pardini)","Plasma EDTA P",8,0.5,60,0],["ADENOSINA DEAMINASE - ADA","Líquido Pleural D",null,null,150,0],["ALBUMINA","Soro LT",1,0.1,8,0],["ALBUMINA - Urina 24hs","Urina 24hs LT",1,10,9,0],["ALBUMINA - Líquido Ascítico","Líquido LT",1,0.1,9,0],["ALDOLASE","Soro A",7,1,21,0],["ALDOSTERONA","Soro P",7,2,56,0],["ALDOSTERONA Urina 24h","Urina 24h A",7,20,100,0],["ALFA 1 – GLICOPROTEÍNA ÁCIDA","Soro D",4,0.6,26,0],["ALFA 1 - ANTI TRIPSINA","Soro A",7,1,45,0],["ALFA 2 MACROGLOBULINA","Soro D",26,1.5,100,0],["ALFA DIOL – 3 ALFA ANDROSTANEDIOL","Soro A",15,1,120,0],["ALFA FETOPROTEINA","Soro A",12,1,17,0],["ALUMINIO","Soro Trace A",17,3,34,0],["ALUMINIO Urina","Urina A",11,10,20,0],["AMILASE","Soro LT",1,0.3,13,0],["AMILASE PANCREÁTICA","Soro A",7,1,26,0],["AMONIA","Plasma A",7,1,54,0],["ANTÍGENO HE-4 - Marcador Tumoral de Ovário","Soro Congelado D",26,1,820,0],["ANATOMO PAT. - BIOPSIA - (BIOP) Por Peça/Frasco","1 peça em geral D - CONFERIR O GUIA DE ENVIO DE PATOLOGIA ANTES DO ENVIO",27,"*",220,0],["ANATOMO PAT. !!!URGENTE!!! BIOP - Uma Peça","D",7,"*",1600,0],["ANATOMO PAT. - BIOPSIA - Revisão!","D",30,"*",380,0],["ANATOMO PAT. - BIOPSIA - HISTOPATOLÓGICO DE PELE (Pardini)","Peça P",12,"*",260,0],["ANATOMO PAT. - BIOPSIA - PEÇA CIRÚRGICA COM ÓRGÃO ADCIONAL (Pardini) - Por Peça","Peça P",15,"*",260,0],["ANCA C e ANCA P – ANTI-CITOPLASMA DE NEUTROFILOS","Soro A",11,1,80,0],["ANDROGENOS LIVRES Indice","Soro A",7,1,37,0],["ANDROSTENEDIONA","Soro A",7,1,22,0],["ANDROSTENEDIONA (Pardini)","Soro P",8,1.5,43,0],["ANFETAMINA","Urina A",7,20,150,0],["ANTI ACETILCOLINA - Anticorpo Ligador do Receptor","Soro P",16,3,360,0],["ANTI CCP (Cyclic Citrullinated Peptide)","Soro D",8,0.6,100,0],["ANTI CÉLULAS PARIETAIS - ACP","Soro D",5,0.6,100,0],["ANTI CENTRÔMERO","Soro A",8,1,42,0],["ANTI DNAn (dupla hélice ou nativo)","Soro LT",1,1,50,0],["ANTI DNA (hélice simples)","Soro A",8,1,85,0],["ANTI DNASE B","Soro D",15,2,155,0],["ANTI ENDOMISIO ANTICORPOS IgA","Soro D",7,0.5,70,0],["ANTI ENDOMISIO ANTICORPOS IgG","Soro A",8,2,84,0],["ANTI ENDOMISIO ANTICORPOS IgM","Soro A",8,1,90,0],["ANTI EPIDERME ANTICORPOS IgG","Soro D",20,2,300,0],["ANTI ESPERMATOZOIDE","Soro D",30,2,300,0],["ANTI FATOR INTRINSECO","Soro A",15,2,130,0],["ANTI FOSFATIDILSERINA - Anticorpos IgA","Soro A",20,2,480,0],["ANTI FOSFATIDILSERINA - Anticorpos IgG e IgM","Soro A",24,2,30,0],["ANTI GAD","Soro A",11,2,150,0],["ANTI GLIADINA Anticorpos IgA","Soro A",15,2,36,0],["ANTI GLIADINA Anticorpos IgG","Soro D",5,0.5,70,0],["ANTI GLIADINA Anticorpos IgM","Soro D",8,0.6,98,0],["ANTI HISTONA","Soro A",15,1,125,0],["ANTI IA2 (DIABETES MELLITUS)","Soro P",10,0.4,300,0],["ANTI ILHOTA","Soro D",5,0.8,300,0],["ANTI INSULINA","Soro A",8,2,100,0],["ANTI JO1","Soro D",6,0.6,70,0],["ANTI LKM-1","Soro D",7,1,65,0],["ANTI MEMBRANA BASAL GLOMERULAR","Soro A",10,1.5,72,0],["ANTI MITOCÔNDRIA","Soro D",5,0.6,56,0],["ANTI MUSCULO ESTRIADO","Soro A",15,2,185,0],["ANTI MUSCULO LISO","Soro D",5,0.6,58,0],["ANTI MUSK - Anticorpo Tiroquinase Músculo Específico","Soro P",28,1,1800,0],["ANTI NEURONAIS (Anti-Hu, Yo, Ri,Fifisina, CV2, Ma2)","Soro D",20,2,1800,0],["ANTI NUCLEOSSOMO (CROMATINA)","Soro D",13,0.6,83,0],["ANTI P RIBOSSOMAL","Soro A",24,2,240,0],["ANTI RECEPTOR DA FOSFOLIPASE A2","Soro A",43,1,1700,0],["ANTI RNA POLIMERASE","Soro D",17,1,270,0],["ANTI RNA 3 POLIMERASE","Soro A",30,1,2000,0],["ANTI RNP","Soro A",10,1,36,0],["ANTI SCL 70","Soro A",10,1,36,0],["ANTI SM","Soro A",10,1,25,0],["ANTI SS-A (RO)","Soro A",10,1,35,0],["ANTI SS-B (LA)","Soro A",8,1,28,0],["ANTI T4","Soro D",39,3,1000,0],["ANTI TIREOGLOBULINA","Soro A",7,1,22,0],["ANTI TRANSGLUTAMINASE IgA","Soro A",8,2,63,0],["ANTI TRANSGLUTAMINASE IgG","Soro A",8,2,53,0],["ANTI TREPONEMA PALLIDUM - TPHA","Soro A",30,3,170,0],["ANTI TRIPSINA Fecal","Fezes A",20,5,165,0],["ANTI TROMBINA III","Plasma Citratado A",13,1,115,0],["ANTI TPO Microssomal","Soro A",8,1,19,0],["ANTI ZNT8","Soro A",56,1,3000,0],["ANTICOAGULANTE LUPICO","Plasma Citrat A",7,3,47,0],["ANTIOXIDANTES Totais","Plasma Edta Congelado A",30,1,380,0],["APOLIPOPROTEÍNA A-1","Soro D",5,0.6,40,0],["APOLIPOPROTEÍNA A-1 (Pardini)","Soro P",6,0.3,55,0],["APOLIPOPROTEINA B","Soro A",7,1,15,0],["APOLIPOPROTEINA B (Pardini)","Soro P",6,0.3,55,0],["V","Soro A",20,1.3,700,0],["AQUAPORINA 4 - NEUROMIELITIS ÓPTICA Anticorpos IgG","Líquor D",10,1,700,0],["ARBOVIROSE Detecção PCR","Plasma EDTA K2 Gel A",10,5,1000,0],["ARSENIO","Sangue EDTA P",21,2,110,0],["ARSENIO Urina","Urina D",8,5,23,0],["ASLO/ASO - ANTIESTREPTOLISINA","Soro LT",1,0.1,15,0],["ASLO/ASO - ANTIESTREPTOLISINA Quantitativa","Soro A",7,1,20,0],["ASPERGILLUS Anticorpos","Soro D",13,2,1000,0],["ASPERGILLUS FUMIGATUS Anticorpos IgG","Soro A",24,2,156,0],["BAAR Pesquisa","Diversos LT",1,0.1,27,0],["BAAR Revisão de Lâmina","Diversos D",6,"*",70,0],["BACTERIOSCOPIA Secreção Vaginal","Sec. Vaginal LT",1,"*",14,0],["BACTERIOSCOPIA Secreção Uretral","Sec. Uretral LT",1,null,14,0],["BACTERIOSCOPIA Vários Materiais","Secreções Diversas, Liquor LT",1,"*",14,0],["BANDA OLIGOCLONAL - Líquor e Soro","Líquor e Soro A",24,1,600,0],["BARTONELLA QUINTANA - Anticorpos IgG","Soro A",17,2,187,0],["BARTONELLA QUINTANA - Anticorpos IgM","Soro A",17,3,187,0],["BETA 2 DEFENSINA","Fezes Congelada D",30,5,700,0],["BETA 2 GLICOPROTEINA - Anticorpos IgA","Soro D",13,0.6,230,0],["BETA 2 GLICOPROTEINA - Anticorpos IgG e IgM","Soro A",8,2,140,0],["BETA 2 MICROGLOBULINA","Soro A",7,2,35,0],["BETA 2 MICROGLOBULINA Urina","Urina A",7,2,42,0],["BETA-GLICURONIDASE","Plasma Heparinizado A",8,3,1200,0],["BETA-HCG – Gonadotrofina Coriônica *imunocromatográfico","Soro LT",1,0.1,13,0],["BETA-HCG – Gonadotrofina Coriônica – Quantitativo","Soro D",5,0.6,31,0],["BICARBONATO","Soro Congelado D",7,0.55,17,0],["BILIRRUBINAS Total e Frações","Soro Âmbar LT",1,0.3,10,0],["BIOTINIDASE Dosagem","Plasma Heparinizado Congelado P",15,2,550,0],["BLASTOMICOSE SUL AMERICANA - Paracoccidiodomicose Anticorpos Totais","Soro A",13,2,90,0],["BNP - PEPTÍDEO NATRIURÉTICO CEREBRAL","Sangue Total EDTA A",7,2,180,0],["BORDETELLA PERTUSSIS - Anticorpos IgG","Soro A",14,0.8,123,0],["BORDETELLA PERTUSSIS - Anticorpos IgM","Soro A",14,0.8,130,0],["BORDETELLA PERTUSSIS - Detecção PCR","Swab Nasofaríngeo D",10,1,2000,0],["BORRELIA BURTGDORFERI (Doença de Lyme) - Anticorpos IgG","Soro A",null,null,76,0],["BORRELIA BURTGDORFERI (Doença de Lyme) - Anticorpos IgM","Soro A",null,null,125,0],["BRUCELOSE Aglutinação","Soro LT",1,0.1,33,0],["BRUCELOSE Anticorpos IgG","Soro D",13,0.6,83,0],["BRUCELOSE Anticorpos IgG (Pardini)","Soro P",8,0.4,170,0],["BRUCELOSE Anticorpos IgM","Soro A",8,1,65,0],["BRUCELOSE Anticorpos IgM (Pardini)","Soro P",8,0.4,200,0],["BUTANO","Urina A",null,null,1000,0],["C1 ESTERASE FUNCIONAL","Plasma Citratado A",30,2,160,0],["C1 ESTERASE Inibidor Quantitativo","Soro P",8,0.7,155,0],["C1q COMPLEMENTO","Soro A",17,1,280,0],["C2 COMPLEMENTO","Soro Congelado D",17,2,260,0],["C3 COMPLEMENTO","Soro D",5,0.6,32,0],["C4 COMPLEMENTO","Soro D",5,0.6,38,0],["C5 COMPLEMENTO","Soro A",30,1,250,0],["CA 125 II","Soro D",6,0.6,26,0],["CA 15-3","Soro D",6,1,35,0],["CA 19-9","Soro D",6,1,27,0],["CA 242","Soro A",24,2,170,0],["CA 50 (Marcador Tumoral)","Soro A",8,1,200,0],["CA 72-4","Soro D",6,0.7,73,0],["CÁDMIO Sanguíneo","Sangue EDTA A",10,1,22,0],["CÁDMIO Urina","Urina D",8,5,32,0],["CALCIO Sérico","Soro LT",1,1,10,0],["CALCIO Sérico (Pardini)","Soro P",6,0.6,20,0],["CALCIO Urina","Urina LT",1,10,9,0],["CALCIO Urina 24hs","Urina 24hs LT",null,null,11,0],["CALCIO Iônico","Soro LT",1,0.6,9,0],["CALCITONINA","Soro A",13,2,37,0],["CÁLCULO RENAL (Análise Físico e Química)","Urina A",10,"*",90,0],["CALPROTECTINA Fezes","Fezes A",10,2,220,0],["CÂNCER CÓLON POLIPÓSICO (MUTYH)","Sangue Total EDTA A",43,5,3000,0],["CANDIDA - Anticorpos IgG","Soro A",15,1,84,0],["CANDIDA - Anticorpos IgM","Soro A",15,1,105,0],["CÂNDIDA Pesquisa","Esperma, Secreção Vaginal/Uretral LT",1,"*",25,0],["CAPACIDADE DE LIGAÇÃO DO FERRO-TIBC","Soro D",5,0.6,21,0],["CAPACIDADE LATENTE DE LIGAÇÃO DO FERRO","Soro D",5,0.6,21,0],["CARBAMAZEPINA","Soro A",7,1,37,0],["CARBOXIHEMOGLOBINA","Sangue EDTA D",7,3,28,0],["CARDIOLIPINA Anticorpos IgA","Soro D",6,0.6,100,0],["CARDIOLIPINA Anticorpos IgG","Soro A",8,2,52,0],["CARDIOLIPINA Anticorpos IgM","Soro A",8,2,45,0],["CARDIOLIPINA Anticorpos IgG e IgM","Soro A",8,2,84,0],["CARIÓTIPO Banda G","Plasma Heparina - FORMUL. A",30,3,1000,0],["CARNITINA Total e Frações (Vitamina B11)","Soro D",30,3,1100,0],["CATECOLAMINAS Frações Plasmáticas","Plasma EDTA A",13,2.5,95,0],["CATECOLAMINAS Urina 24hs","Urina 24hs HCL 25% D",8,5,300,0],["CAXUMBA Anticorpos IgG","Soro P",5,0.5,87,0],["CAXUMBA Anticorpos IgM","Soro P",5,0.5,87,0],["CD20 Marcador Isolado - Linfócitos B","Sangue Total EDTA A",8,3,720,0],["CD56 - CELULAS NATURAL KILLER","Sangue Total EDTA D",7,1.4,360,0],["CEA - ANTÍGENO CARCINOEMBRIOGÊNICO","Soro D",6,0.6,19,0],["CELULAS \"LE\" Pesquisa","Soro LT",1,1,10,0],["CERULOPLASMINA","Soro D",6,0.6,43,0],["CETONÚRIA","Urina LT",1,1,7,0],["CH50 COMPLEMENTO TOTAL","Soro Cong. A",7,1,52,0],["CHAGAS Pesquisa","Soro D",null,null,30,0],["CHAGAS Anticorpos IgG","Soro D",7,0.6,37,0],["CHAGAS Anticorpos IgM","Soro D",7,0.6,36,0],["CHIKUNGUNYA Anticorpos IgG e IgM","Soro A",8,1,420,0],["CHLAMYDIA Pesquisa","Esperma, Secreção LT",1,"*",25,0],["CHLAMYDIA PNEUMONIAE Anticorpos IgG","Soro A",10,1,40,0],["CHLAMYDIA PNEUMONIAE Anticorpos IgM","Soro A",10,1,68,0],["CHLAMYDIA TRACHOMATIS Detecção PCR","Secreção Endovaginal A",9,2,160,0],["CHLAMYDIA TRACHOMATIS e NEISSERIA GONORRHOEAE Detecção PCR","Urina, Secreção A",10,1,450,0],["CHLAMYDIA TRACHOMATIS Anticorpos IgA","Soro D",7,0.5,100,0],["CHLAMYDIA TRACHOMATIS Anticorpos IgG","Soro A",7,1,51,0],["CHLAMYDIA TRACHOMATIS Anticorpos IgM","Soro D",6,0.6,62,0],["CHUMBO","Sangue Trace Azul A",10,5,21,0],["CHUMBO Urina","Urina D",8,5,25,0],["CICLOHEXANOL Urina","Urina D",18,10,600,0],["CICLOSPORINA","Sangue Total EDTA A",7,5,100,0],["CISTATINA C","Soro A",10,2,88,0],["CISTICERCOSE Pesquisa","Fezes LT",1,5,45,0],["CISTICERCOSE Anticorpos IgG","Soro A",24,1,9,0],["CISTINA Quantitativa - Urina 24hs","Urina 24hs A",24,10,110,0],["CITOLOGIA HORMONAL Simples","Lamina Esfregaço A",12,"*",185,0],["CITOLOGIA Líquidos e Raspados (Urina, Aspirados, Descarga Mamilar, Escovados, Lâmina, Lavados, Líquido Ascítico, Líquido Pericárdio, Líquido Pleural, Líquido Sinovial, Líquor)","Urina, Aspirados, Lavados, Líquidos, Líquor A",13,"*",150,0],["CITOLOGIA Meio Líquido","Raspado Colo Uterino D",8,"*",125,0],["CITOLOGIA Escarro","Escarro D",11,1,18,0],["CITOMEGALOVIRUS AVIDEZ - Anticorpos IgG","Soro A",17,1,180,0],["CITOMEGALOVIRUS Anticorpos IgG","Soro A",12,1,18,0],["CITOMEGALOVIRUS Anticorpos IgG (Pardini)","Soro P",6,0.55,41,0],["CITOMEGALOVIRUS Anticorpos IgM","Soro D",6,0.55,27,0],["CITOMEGALOVIRUS Anticorpos IgM (Pardini)","Soro P",6,0.7,30,0],["CITRATO Urina 24hs","Urina 24h HCL50% A",10,20,43,0],["CLEARENCE DE CREATININA","Soro/Urina 24h/alt/peso LT",1,1,6,0],["CLEARENCE DE URÉIA","Soro/Urina 24h LT",1,1,8,0],["CLORO (CLORETOS)","Soro D",6,1,18,0],["CLORO (CLORETOS) Urina","Urina D",6,10,19,0],["CLORO (CLORETOS) Urina 24hs","Urina 24hs",null,null,19,0],["CLOSTRIDIUM DIFFICILE - Toxina A e B","Fezes A",9,5,230,0],["COAGULOGRAMA TIPO 1 (TS, TC, PL)","Sangue LT",1,"*",3,0],["COAGULOGRAMA COMPLETO (TS, TC, PL, TAP, TTPA)","Sangue Citrato LT",1,0.6,26,0],["COBALTO","Soro Trace A",11,2,150,0],["COBALTO Urina","Urina A",10,5,150,0],["COBRE","Soro Trace A",13,2,21,0],["COBRE Urina","Urina A",10,5,19,0],["COCAÍNA - Pesquisa Benzoilecgonina Triagem","Urina A",12,10,70,0],["COENZIMA Q10","Soro congelado A",22,2,550,0],["COFATOR DE RISTOCETINA","Plasma Citratado Congelado D",10,1.2,650,0],["COLESTEROL HDL","Soro LT",1,0.1,10,0],["COLESTEROL LDL","Soro LT",1,0.1,10,0],["COLESTEROL TOTAL","Soro LT",1,0.1,5,0],["COLESTEROL VLDL / NÃO-HDL","Soro LT",1,0.1,12,0],["COLINESTERASE Eritrocitária","Sangue Total EDTA D",11,4,55,0],["COLINESTERASE Plasmática","Soro D",6,1,22,0],["COOMBS DIRETO","Sangue Total EDTA LT",1,2,32,0],["COOMBS INDIRETO","Soro LT",1,2,47,0],["COPROLÓGICO FUNCIONAL","Fezes Total D",6,15,35,0],["CORONAVÍRUS Anticorpos IgA","Soro D",13,1,380,0],["CORONAVÍRUS Anticorpos Neutralizantes","Soro A",10,1,600,0],["CORONAVIRUS Anticorpos TOTAIS (IgA, IgM e IgG)","Soro A",7,1,180,0],["CORONAVÍRUS Antígeno (Teste Rápido)","Swab Orofaringa e Nasofaringa LT",1,"*",160,0],["CORONAVÍRUS Detecção Qualitativa RT-PCR","Swab Orofaringa e Nasofaringa D",6,"*",380,0],["CORONAVÍRUS IgG e IgM Rápido","Soro LT",1,0.5,85,0],["CORONAVÍRUS Sorologia IgG e IgM","Soro A",7,1,190,0],["CORONAVÍRUS Teste Sugestivo Microscopia (Exclusivo!!!)","03 Esfregaços LT",1,"*",14,0],["CORTISOL","Soro D",6,0.6,25,0],["CORTISOL (Pardini)","Soro P",6,0.5,31,0],["CORTISOL Salivar","Saliva D",6,1,43,0],["CORTISOL - Supressão com Dexametasona","Soro D",6,0.6,23,0],["CORTISOL Livre - Urina 24hs","Urina 24h D",8,3,60,0],["COXSACKIE A9 - Anticorpos IgG","Soro A",7,1,230,0],["COXSACKIE A9 - Anticorpos IgM","Soro A",7,1,230,0],["COXSACKIE B1-6 - Anticorpos IgG","Soro A",35,3,240,0],["COXSACKIE B1-6 - Anticorpos IgM","Soro A",17,3,250,0],["CPK - CREATINO FOSFOQUINASE","Soro D",6,0.55,19,0],["CPK - CREATINO FOSFOQUINASE - Isoenzimas (CKMB, CK-MB, CPK-MB, CK-MM, CPK-MM, CK-BB)","Soro A",30,1,500,0],["CK-MB CREATINA QUINASE-MB","Soro D",6,0.6,43,0],["CREATININA","Soro LT",1,0.1,5,0],["CREATININA Urina","Urina LT",1,1,5,0],["CREATININA Urina 24hs","Urina 24h LT",1,1,5,0],["CRIOGLOBULINAS - Pesquisa","Soro A",11,3,14,0],["CROMATOGRAFIA DE AMINOÁCIDOS","Plasma Heparina Ambar D",8,2,220,0],["CROMATOGRAFIA DE AMINOÁCIDOS - Urina","Urina A",43,50,600,0],["CROMATOGRAFIA DE GLICÍDIOS","Urina A",56,null,590,0],["CROMO Sérico","Soro Trace A",11,2,21,0],["CROMO Urina","Urina A",13,5,18,0],["CROMOGRANINA A","Soro Congelado A",13,3,600,0],["CRYPTOCOCCUS Anticorpos","Soro P",7,0.5,750,0],["CRYPTOCOCCUS - Líquor","Líquor D",6,2,62,0],["CRYPTOSPORIDIUM Pesquisa","Fezes LT",1,5,42,0],["CTX-I - C-TELOPEPTÍDEO","Soro A",24,2,330,0],["CULTURA - Escarro","Escarro P",11,5,110,0],["CULTURA - BAAR","Líquidos preciosos, diversos A",81,5,60,0],["CULTURA - Fezes + Antibiograma","Fezes A",12,5,61,0],["CULTURA - Fungos","Raspado A",43,"*",95,0],["CULTURA - Fungos com Antifungigrama","Raspado ou Secreção D",40,"*",145,0],["CULTURA - Neisseria","Secreções/ Esperma D",12,"*",75,0],["CULTURA Identificação e Antibiograma - Secreções Vaginal","Secreção Vaginal D",8,"*",90,0],["CULTURA Identificação e Antibiograma - Secreções","Secreções P",12,"*",110,0],["CULTURA - Streptococcus Grupo B","Sec. vaginal, anal, perianal A",12,"*",85,0],["CULTURA - Mycoplasma/Ureaplasma","Urina, Sec. Vaginal ou Uretral, Esperma A",13,"*",95,0],["CULTURA - Urina + Antibiograma","Urina Estéril A",11,0.8,60,0],["D-DÍMERO","Plasma Citrato A",7,1,141,0],["D-XILOSE Teste","Soro ou Plasma Fluoretado P",6,0.1,100,0],["DENGUE - Anticorpos IgG","Soro LT",1,0.3,62,0],["DENGUE - Anticorpos IgM","Soro LT",1,0.3,73,0],["DENGUE - Anticorpos IgG e IgM - Teste Rápido","Soro LT",1,0.3,170,0],["DENGUE NS1","Soro A",7,1,105,0],["DESCARBOXIPROTROMBINA - DES","Soro D",26,2.5,3500,0],["DESIDROGENASE LACTICA - DHL ou LDH","Soro LT",1,0.1,10,0],["DESIDROGENASE LACTICA - DHL ou LDH - Líquido Ascítico","Soro LT",1,0.1,12,0],["DESMOGLEINA 1 E 3 - Anticorpos IgG","Soro P",23,1,4500,0],["DHEA - DEHIDROEPIANDROSTERONA","Soro A",11,1,29,0],["DHEA - DEHIDROEPIANDROSTERONA (Pardini)","Soro P",15,0.8,215,0],["DHEA - DEHIDROEPIANDROSTERONA Saliva","Saliva Frasco Estéril D",24,2,215,0],["DHEA-SO4 - DEHIDROEPIANDROSTERONA SULFATO","Soro D",5,0.6,28,0],["DHEA-SO4 - DEHIDROEPIANDROSTERONA SULFATO (Pardini)","Soro P",6,0.4,65,0],["DIAMINA OXIDASE Atividade da Enzima - DAO PLUS","Soro D",22,2,7000,0],["DICLOROMETANO","Urina D",26,10,650,0],["DIHIDROTESTOSTERONA - DHT","Soro D",6,0.2,73,0],["DISMORFISMO ERITROCITARIO - Urina","Urina LT",1,1,4,0],["DNA - Paternidade Teste PRÉ-NATAL","Vilo Corial ou Líq. Amniótico por U.S. D Mae e Suposto Pai - Sangue FTA",23,"*",1200,0],["DNA - Paternidade Teste DUO","Sangue A",22,"*",750,0],["DNA - Paternidade Teste TRIO","Sangue A",22,"*",750,0],["DNA - Paternidade Teste DUO ou TRIO - Cabelo","Cabelo VIDA",22,"*",1300,0],["DNA - Paternidade Teste DUO ou TRIO - Líquido Amniótico","Liquido Amniotico VIDA",22,3,1800,0],["DNA - Paternidade Teste DUO ou TRIO - Saliva","Saliva D",22,1,900,0],["DNA - Reconstituição Genética (2 Avôs + Mae)","Sangue VIDA",30,"*",2000,0],["DNA - Reconstituição Genética (2 Avôs + Mae + Filho)","Sangue VIDA",30,"*",1900,0],["DNA - Reconstituição Genética (2 Tios + 1 Avô + Mae + Filho) ou (2 Tios + 1 Avô + Filho)","Sangue VIDA",30,"*",3500,0],["DNA - Reconstituição Genética (3 Tios + 1 Avô + Mae + Filho)","Sangue VIDA",30,"*",3000,0],["DNA - Reconstituição Genética (2 Filhos legítimos + Mae + Filho)","Sangue VIDA",30,"*",3200,0],["DNA - Reconstituição Genética (3 Filhos legítimos + Mae + Filho)","Sangue VIDA",30,"*",3000,0],["DNA - Reconstituição Genética (3 Tios + Mae + Filho)","Sangue VIDA",30,"*",4500,0],["DNA - Reconstituição Genética (Irmão com Irmão OU Irma com Irma)","Sangue VIDA",30,"*",7000,0],["DNA Espermático - Teste Fragmentação","Esperma Congelado D",null,null,3100,0],["DREPANOCITOS - Pesquisa","Sangue P",7,0.5,42,0],["EAS - Urina Rotina","Urina LT",1,1,11,0],["ECTOPARASITAS Pesquisa (Sarna, Piolho, Acaros...)","Escamas Pele LT",1,"*",5,0],["ELASTASE PANCREÁTICA Fezes","Fezes A",10,5,600,0],["ELETROFORESE DE HEMOGLOBINAS","Sangue A",8,4,46,0],["ELETROFORESE DE PROTEÍNAS","Soro P",6,1,34,0],["ELETROFORESE DE PROTEÍNAS Urina isolada","Urina A",13,20,165,0],["Enzima Conversora de Angiotensina - ECA","Soro Congelado D",7,0.55,80,0],["EPSTEIN BARR Anticorpos IgG","Soro A",8,1,50,0],["EPSTEIN BARR Anticorpos IgG (Pardini)","Soro P",6,0.6,67,0],["EPSTEIN BARR Anticorpos IgM","Soro A",8,0.8,53,0],["EPSTEIN BARR Anticorpos IgM (Pardini)","Soro P",6,0.6,69,0],["EQUINOCOCOS Anticorpos (Hidatidose)","Soro P",17,1.5,500,0],["ERITROGRAMA","Sangue LT",1,"*",22,0],["ERITROPOIETINA","Soro P",6,0.5,125,0],["ERROS INATOS DO METABOLISMO Triagem Ampliada","Plasma Heparinizado + Urina P",25,2,1700,0],["ESPERMOGRAMA - Urgente!!!","Esperma LT",1,"*",94,0],["ESQUISTOSSOMOSE - Anticorpos IgG","Soro A",8,0.8,100,0],["ESQUISTOSSOMOSE - Anticorpos Totais","Soro A",30,2,1200,0],["ESTRADIOL - E2 (ESTROGENO) Total","Soro P",4,0.5,17,0],["ESTRADIOL - E2 (ESTROGENO) Total (Pardini)","Soro P",6,0.5,19,0],["ESTRIOL - E3 (ESTROGENO) Livre","Soro A",7,2,23,0],["ESTRIOL - E3 (ESTROGENO) Livre (Pardini)","Soro P",6,0.5,29,0],["ESTRONA - E1 (ESTROGENO) Total","Soro A",10,1,43,0],["ESTRONA - E1 (ESTROGENO) Total (Pardini)","Soro P",10,1,53,0],["ESTUDO MOLECULAR APOE Síndrome Alzheimer","Sangue Total EDTA D",15,4,1100,0],["ETANOL","Soro A",7,2,45,0],["ETANOL - Urina","Urina A",8,5,47,0],["EXAME TOXICOLÓGICO CLT/CNH - Cabelo/Pêlos","Cabelo/Pelo S",7,"*",200,0],["EXAME TOXICOLÓGICO - Cabelo/Pêlos - CONCURSO","Cabelo/Pelo S",12,"*",260,0],["EXAME TOXICOLÓGICO - Cabelo/Pêlos - PARTICULAR","Cabelo/Pelo S",12,"*",260,0],["EXAME TOXICOLÓGICO - Taxa Laudo Correios Concurso","SODRE",12,"*",190,0],["FAN - FATOR ANTI-NUCLEAR","Soro A",8,0.7,28,0],["FAN - FATOR ANTI-NUCLEAR (Pardini)","Soro P",6,0.3,35,0],["FATOR DE NECROSE TECIDUAL - TNF","Soro Congelado D",20,1,450,0],["FATOR DE VON WILLEBRAND Antigênico","Plasma Citratado A",12,1,110,0],["FATOR REUMATÓIDE - FR (Látex)","Soro LT",1,0.1,14,0],["FATOR REUMATÓIDE Quantitativo","Soro D",6,1,22,0],["FATOR V (FATOR 5)","Plasma Citratado Congelado A",10,3,52,0],["FATOR V LEIDEN","Sangue Total EDTA A",13,2,480,0],["FATOR VIII (FATOR 8)","Plasma Citratado Congelado D",10,3,57,0],["FATOR IX (FATOR 9)","Plasma Citratado Congelado D",10,3,85,0],["FATOR RH-D(Tipagem Sanguínea)","Sangue Total LT",1,0.5,6,0],["FATOR XI (FATOR 11)","Plasma Citratado A",10,2,230,0],["FATOR XII (FATOR 12)","Plasma Citratado A",12,2,250,0],["FATOR XIII (FATOR 13)","Plasma Citratado A",10,2.5,390,0],["FEBRE AMARELA Anticorpos IgG e IgM","Soro A",10,0.3,1300,0],["FENILALANINA PKU","Papel Filtro A",10,"*",57,0],["FENILALANINA PLASMÁTICA","Plasma Heparinizado P",11,1,66,0],["FENITOINA","Soro A",6,2,43,0],["FENOBARBITAL","Soro A",6,2,36,0],["FENOL - Urina","Urina A",10,15,22,0],["FENOTIPAGEM PARA NEOPLASIA HEMATOLÓGICA","Sangue EDTA + 3 Lâminas frescas A",11,4,1700,0],["FENÓTIPO FATOR RH (D, C, c, E, e)","Sangue Total EDTA A",22,8,900,0],["FERRITINA","Soro P",4,0.5,19,0],["FERRITINA (Pardini)","Soro P",6,0.3,32,0],["FERRO Sérico","Soro LT",1,1,10,0],["FERRO Sérico (Pardini)","Soro P",6,0.6,17,0],["FIBRINOGÊNIO","Plasma Citratado D",6,2,56,0],["FIBRONECTINA","Plasma Citratado A",24,2,160,0],["FILARIOSE Anticorpos IgG e IgM","Soro D",20,1,300,0],["FISH BCR ABL1 - Translocação (9, 22)","Sangue A",13,4,2400,0],["FLUORETO (FLÚOR)","Soro P",17,3,250,0],["FLUORETO (FLÚOR) Urina","Urina A",11,15,22,0],["FORMALDEÍDO","Urina VT",24,10,1250,0],["FOSFATASE ÁCIDA Prostática","Soro Acidificado D",5,0.6,32,0],["FOSFATASE ÁCIDA Total","Soro D",6,0.55,25,0],["FOSFATASE ALCALINA","Soro LT",1,1,10,0],["FOSFATIDILETANOLAMINA IgG, IgM e IgA","Soro A",30,2,2800,0],["FOSFOLÍPIDES","Soro LT",1,0.5,20,0],["FOSFORO","Soro LT",1,0.1,13,0],["FOSFORO Urina","",null,null,16,0],["FOSFORO Urina 24hs","Urina 24hs LT",1,1,17,0],["FRUTOSAMINA","Soro A",6,1,13,0],["FRUTOSE Esperma","Esperma A",24,2,98,0],["FTA-ABS Anticorpos IgG","Soro D",7,0.66,31,0],["FTA-ABS Anticorpos IgG (Pardini)","Soro P",6,0.5,87,0],["FTA-ABS Anticorpos IgM","Soro D",7,0.66,30,0],["FTA-ABS Anticorpos IgM (Pardini)","Soro P",6,0.5,82,0],["GAMA GLUTAMIL TRANSFERASE-GGT (Pardini)","Soro P",6,0.6,23,0],["GASOMETRIA VENOSA - Urgente!!!","Agendar! Tubo Heparinizado S",1,1,700,0],["GASTRINA","Soro Congelado A",13,0.8,37,0],["GENERA BASICO - Ancestralidade Global","Sangue EDTA EXT A",43,4,100,0],["GENERA STANDARD - Ancestralidade, Nutrição, Pele, Desempenho Treino","Sangue EDTA EXT A",43,4,1100,0],["GENERA COMPLETO - Ancestralidade, Nutrição, Pele, Desempenho Treino, Interação Medicamentosa, Doenças Genéticas, Escala de Risco Genético","Sangue EDTA EXT A",43,4,1200,0],["GLICOSAMINOGLICANOS Cromatografia","Urina P",24,30,1000,0],["GLICOSE","Soro LT",1,0.1,7,0],["GLICOSE - Líquido Ascítico","Soro LT",1,0.1,5,0],["GLICOSE Pos Prandial","Soro LT",1,0.1,5,0],["GLICOSE - Urina","",null,null,6,0],["GLICOSE - Urina 24hs","Urina 24hs LT",1,1,4.995,0],["GLICOSE-6-FOSFATO DESIDROGENASE (G6PD)","Sangue Total D",9,4,55,0],["GLUCAGON","Plasma EDTA D",24,2,220,0],["GLUTATIONA TOTAL (Pardini)","Sangue Total EDTA ou Hepatinizado P",20,4,1000,0],["GLUTATIONA REDUTASE ERITROCITÁRIA","Plasma Heparinizado D",21,2,370,0],["GNRH - TESTE DE ESTÍMULO FSH E LH APÓS LHRH","Soro A",7,1.5,290,0],["GORDURA NAS FEZES – ÁCIDOS GRAXOS","Fezes LT",1,1,10,0],["GOTA ESPESSA - Pesquisa de Plasmodium","Sangue Capilar LT",1,0.05,5,0],["GRAM Pesquisa","Diversos LT",1,0.05,8,0],["HAPTOGLOBINA","Soro A",7,1,38,0],["HELICOBACTER PYLORI – Anticorpos IgG","Soro A",10,1,22,0],["HELICOBACTER PYLORI – Anticorpos IgM","Soro A",10,0.5,90,0],["HELICOBACTER PYLORI - Antigeno Fecal","Fezes D",7,5,370,0],["HEMACIAS Contagem","Sangue LT",1,0.1,10,0],["HEMATÓCRITO","Sangue LT",1,0.1,10,0],["HEMATOXILINA FÉRRICA Pesquisa","Fezes LT",1,1,40,0],["HEMOCROMATOSE Mutações C282Y, H63D e S65C","Sangue Total EDTA D",17,2,850,0],["HEMOCROMATOSE HEREDITÁRIA 5 Mutações (Gene HFE, H63D, S65C, C93R, I105T, C282Y, E168Q) - Estudo Genético","AGENDAR - Colher Segundas Sangue Total EDTA P",22,3,4000,0],["HEMOCULTURA AERÓBIOS – Automatizada","Sangue Hemocult D",14,3,85,0],["HEMOCULTURA ANAERÓBIOS - Automatizada","Sangue Hemocult A",13,8,120,0],["HEMOCULTURA para Fungos","Sangue Hemoprov A",36,2,120,0],["HEMOGLOBINA","Sangue Total LT",1,0.5,20,0],["HEMOGLOBINA GLICADA","Sangue Total P",6,2,25,0],["HEMOGLOBINA GLICADA (Pardini)","Sangue Total P",6,2,25,0],["HEMOGRAMA COMPLETO","Sangue Total LT",1,0.1,20,0],["HEMOGRAMA COMPLETO (Citometria de Fluxo)","Sangue Total A",6,2,37,0],["HEMOGRAMA COMPLETO (Pardini)","Sangue Total P",6,2,70,0],["HEPATITE A – Anti – HVA Anticorpos IgG","Soro A",11,1,36,0],["HEPATITE A – Anti – HVA Anticorpos IgM","Soro A",10,1,26,0],["HEPATITE A - HVA Total - Anticorpos IgG e IgM","Soro A",7,1,51,0],["HEPATITE B – Carga Viral","Plasma EDTA K2 Gel A",10,2,400,0],["HEPATITE B – HbeAg","Soro D",7,1,22,0],["HEPATITE B – HbsAg *imunocromatográfico","Soro LT",1,0.1,24,0],["HEPATITE B – HbsAg Quimioluminescência","Soro A",7,0.6,22,0],["HEPATITE B – Anti – HBc IgM","Soro D",5,0.6,23,0],["HEPATITE B – Anti – HBc Total (IgG e IgM)","Soro D",6,0.55,25,0],["HEPATITE B – Anti – Hbe","Soro A",7,2,16,0],["HEPATITE B – Anti – HBs","Soro D",6,0.65,16,0],["HEPATITE B – Anti – HBs (Pardini)","Soro P",6,0.6,22,0],["HEPATITE B – Detecção PCR","Plasma Edta Gel A",11,2,250,0],["HEPATITE C – Anti – HCV *imunocromatográfico","Soro LT",1,0.1,26,0],["HEPATITE C – Anti – HCV Quimioluminescência","Soro D",5,0.6,26,0],["HEPATITE C - Detecção PCR","Plasma Edta Gel A",8,2,320,0],["HEPATITE C - Genotipagem","Plasma Edta K2 Gel D",13,3,780,0],["HEPATITE D – Anti-HDV Total","Soro D",8,2,140,0],["HEPATITE D - Anticorpos IgM","Soro D",17,1,260,0],["HEPATITE E - Anticorpos IgG","Soro D",11,0.6,90,0],["HEPATITE E - Anticorpos IgM","Soro D",11,0.6,115,0],["HERPES Pesquisa","Secreção Pele A",7,"2 lamina",30,0],["HERPES Simplex 1e 2 - Anticorpos IgG","Soro D",7,0.58,46,0],["HERPES Simplex 1e 2 - Anticorpos IgG (Pardini)","Soro P",6,0.6,48,0],["HERPES Simplex 1e 2 - Anticorpos IgM","Soro D",7,0.58,46,0],["HERPES Simplex 1e 2 - Anticorpos IgM (Pardini)","Soro P",6,0.6,50,0],["HERPES Zoster - Anticorpos IgG","Soro D",7,0.55,86,0],["HERPES Zoster - Anticorpos IgM","Soro A",7,1,90,0],["HEXOSAMINIDADE","Plasma Heparina D",24,1,850,0],["HIDROXIPROLINA","Urina Congelada P",19,3,240,0],["HISTAMINA","Plasma EDTA P",18,1,450,0],["HISTAMINA Urina","Urina 24hs P",17,5,550,0],["HISTOPLASMA CAPSULATUM Anticorpos","Plasma Edta ou Citrato D",30,1,220,0],["HIV CARGA VIRAL PCR","Plasma Edta Gel D",6,3,340,0],["HIV 0/1/2 – Anticorpos *imunocromatográfico","Soro LT",1,0.1,34,0],["HIV 0/1/2 - Quimioluminescência","Soro A",7,1,30,0],["HIV 0/1/2 – Western Blot","Soro A",8,2,650,0],["HLA B27 Pesquisa","Sangue EDTA A",17,3,120,0],["HLA Classe II (DR, DQ) Baixa Resolução","Sangue EDTA Biomol A",8,4,1400,0],["HLA DQ2 e DQ8","Sangue EDTA D",11,3,950,0],["HLA DRB em Monócitos","Sangue EDTA A",17,5,530,0],["HLA DQB1 Genotipagem Baixa Resolução","Sangue EDTA D",12,4,600,0],["HOMOCISTEÍNA","Soro A",7,1,40,0],["HORMÔNIO ANTI-MULLERIANO","Soro A",11,3,430,0],["HORMÔNIO CRESCIMENTO HUMANO – HGH","Soro D",5,0.6,40,0],["HORMÔNIO CRESCIMENTO HUMANO – HGH (Pardini)","Soro P",6,0.5,50,0],["HORMÔNIO CRESCIMENTO HUMANO – HGH Após Estímulo Clonidina","Soro A",7,1,170,0],["HORMÔNIO FOLÍCULO ESTIMULANTE – FSH","Soro D",5,0.6,20,0],["HORMÔNIO FOLÍCULO ESTIMULANTE – FSH (Pardini)","Soro P",6,0.5,21,0],["HORMÔNIO LUTEINIZANTE – LH","Soro D",5,0.6,20,0],["HORMÔNIO LUTEINIZANTE – LH (Pardini)","Soro P",6,0.5,25,0],["HPV - PAPILOMA HUMANO - Anticorpos IgG","Soro A",30,2,1500,0],["HPV - PAPILOMA HUMANO - Captura Híbrida","Secreções: CellPreserv, Digene por região de coleta A",13,"*",370,0],["HPV - PAPILOMA HUMANO - Detecção Alto Risco","Secreções: CellPreserv, Digene por região de coleta D",6,"*",370,0],["HPV - PAPILOMA HUMANO - Genotipagem","Secreções: CellPreserv, Digene por região de coleta P",6,"*",600,0],["HPV - PAPILOMA HUMANO Genotipagem em Bloco de Parafina","Peça Anatomica D",null,null,750,0],["HTLV I/II – Anticorpos","Soro A",8,1,24,0],["HTLV I/II – Genotipagem PCR","Sangue Total EDTA P",15,6,1000,0],["IGA – IMUNOGLOBULINA A","Soro A",7,1,19,0],["IGA – IMUNOGLOBULINA A (Pardini)","Soro P",6,0.6,25,0],["IGA SECRETORA - Saliva","Saliva A",7,0.5,30,0],["IGD - IMUNOGLOBULINA D","Soro P",10,0.6,200,0],["IGG - IMUNOGLOBULINA G","Soro A",6,1,18,0],["IGE - IMUNOGLOBULINA E","Soro P",5,0.5,23,0],["IGE - IMUNOGLOBULINA E (Pardini)","Soro P",6,0.6,29,0],["IGM - IMUNOGLOBULINA M","Soro A",6,0.3,19,0],["IGE Especifico (C1) – Drogas - Penicilina G","Soro A",7,1,50,0],["IGE Especifico (C204) – Drogas - Amoxicilina","Soro D",7,1,62,0],["IGE Especifico (C207) – Drogas - Aspirina Acido Acetil Salicílico","Soro P",18,1,200,0],["IGE Especifico (C209) – Paracetamol","Soro A",28,2,150,0],["IGE Especifico (C232) – Xilocaína (Lidocaína)","Soro A",14,2,250,0],["IGE Especifico (C281) – Diclofenaco","Soro A",null,null,210,0],["IGE Especifico (C286) – Ibuprofeno","Soro D",12,0.15,240,0],["IGE Especifico (C294) – Dipirona / Metamizol","Soro D",11,2,115,0],["IGE Especifico (C309) – Cefalexina","Soro D",17,1,300,0],["IGE Especifico (C312) – Proteínas do Leite","Soro P",11,1,230,0],["IGE Específico (C398) – Metronidazol","Soro A",13,1,245,0],["IGE Especifico (C5) – Ampicilina","Soro A",25,1,48,0],["IGE Especifico (C70) – Insulina Suína","Soro A",15,1,56,0],["IGE Especifico (C703) – Conservante - Acido Benzoico","Soro D",17,1,300,0],["IGE Especifico (C71) – Insulina Bovina","Soro A",15,1,64,0],["IGE Especifico (C717 ou C279) – Tartrazina","Soro A",9,2,94,0],["IGE Especifico (C73) – Drogas - Insulina Humana","Soro A",20,1,73,0],["IGE Especifico (D1) – Ácaros - D. Pteronyssinus","Soro A",7,1,43,0],["IGE Especifico (D2) – Ácaros - D. Farinae","Soro A",22,1,46,0],["IGE Especifico (D201) – Ácaros - Blomia Tropicalis","Soro D",6,0.6,53,0],["IGE Especifico (D202) – Ácaros - D. Pteronyssinus rDer p1","Soro D",7,1,95,0],["IGE Especifico (D70) – Ácaros siro","Soro A",null,null,63,0],["IGE Especifico (E1) – Epitélios - Caspa de Gato","Soro A",7,1,52,0],["IGE Especifico (E101) – Canis familiaris RCAN F1","Soro A",8,1,500,0],["IGE Especifico (E204) – Albumina Soro Bovina","Soro A",7,1,160,0],["IGE Especifico (E231) – Componente do Pelo do Gato","Soro A",11,0.8,310,0],["IGE Especifico (E3) – Epitélios - Caspa de Cavalo","Soro A",7,2,50,0],["IGE Especifico (E4) – Epitélios - Caspa de Vaca","Soro D",7,1,53,0],["IGE Especifico (E5) – Epitélios - Caspa de Cão","Soro A",7,1,46,0],["IGE Especifico (E7) – Epitélios - Excremento de Pombo","Soro D",15,1,160,0],["IGE Especifico (E70) – Epitélios - Pena de Ganso","Soro D",5,0.6,85,0],["IGE Especifico (E71) – Epitélios - Rato","Soro A",7,1,90,0],["IGE Especifico (E81) – Epitélios - Pêlo de Carneiro","Soro D",7,1,62,0],["IGE Especifico (E85) – Epitélios - Pêlo de Galinha","Soro A",7,1,60,0],["IGE Especifico (E86) – Epitélios - Penas de Pato","Soro D",7,0.6,61,0],["IGE Especifico (E89) – Epitélios - Penas de Peru","Soro A",6,0.8,71,0],["IGE Especifico (F1) – Alimentos - Clara de Ovo","Soro D",5,0.6,51,0],["IGE Especifico (F105) – Alimentos - Chocolate","Soro D",7,0.6,53,0],["IGE Especifico (F13) – Alimentos - Amendoim","Soro D",5,0.6,46,0],["IGE Especifico (F14) – Alimentos - Grão de Soja","Soro A",7,1,46,0],["IGE Especifico (F15) – Alimentos - Feijão Branco","Soro A",7,1,50,0],["IGE Especifico (F18) – Alimentos - Castanha do Pará","Soro A",9,1,46,0],["IGE Especifico (F2) – Alimentos - Leite de Vaca","Soro A",7,1,38,0],["IGE Especifico (F20) – Alimentos - Amêndoa","Soro A",7,2,47,0],["IGE Especifico (F208) – Alimentos - Limão","Soro D",7,2,62,0],["IGE Especifico (F210) – Alimentos - Abacaxi","Soro D",7,2,62,0],["IGE Especifico (F232) – Alimentos - Ovo Albumina","Soro D",7,2,66,0],["IGE Especifico (F23) – Alimentos - Caranguejo","Soro A",7,1,46,0],["IGE Especifico (F233) – Alimentos - Ovomucóide","Soro D",7,2,95,0],["IGE Especifico (F234) – Alimentos - Baunilha","Soro D",7,2,62,0],["IGE Especifico (F24) – Alimentos - Camarão","Soro A",7,1,51,0],["IGE Especifico (F245) – Alimentos - Ovo","Soro D",7,0.6,60,0],["IGE Especifico (F25) – Alimentos - Tomate","Soro A",7,1,46,0],["IGE Especifico (F26) – Alimentos - Carne de Porco","Soro A",7,1,46,0],["IGE Especifico (F27) – Alimentos - Carne Bovina","Soro P",6,0.3,51,0],["IGE Especifico (F287) – Alimentos - Feijão Vermelho","Soro D",7,0.6,58,0],["IGE Especifico (F293) – Alimentos - Mamão","Soro D",7,0.6,53,0],["IGE Especifico (F299) – Alimentos - Castanhas","Soro D",7,2,57,0],["IGE Especifico (F3) – Alimentos - Peixe (Bacalhau)","Soro A",7,0.8,46,0],["IGE Especifico (F319) – Alimentos - Beterraba","Soro A",7,1,66,0],["IGE Especifico (F323) – Alimentos - Conalbumina","Soro D",8,0.6,210,0],["IGE Especifico (F329) – Alimentos - Melancia","Soro A",10,1,60,0],["IGE Especifico (F33) – Alimentos - Laranja","Soro A",7,1,50,0],["IGE Especifico (F340) – Alimentos - Aditivos - Cochonilha","Soro D",7,1,69,0],["IGE Especifico (F4) – Alimentos - Trigo","Soro A",7,0.6,50,0],["IGE Especifico (F41) – Alimentos - Salmão","Soro A",19,1,46,0],["IGE Especifico (F44) – Alimentos - Morango","Soro A",8,1,46,0],["IGE Especifico (F47) – Alimentos - Alho","Soro A",7,1,51,0],["IGE Especifico (F48) – Alimentos - Cebola","Soro A",7,1,51,0],["IGE Especifico (F416) – Alimentos - Omega 5 Gliadina","Soro A",8,1,110,0],["IGE Especifico (F54) – Alimentos - Batata Doce","Soro A",7,1,51,0],["IGE Especifico (F6) – Alimentos - Cevada","Soro A",8,2,51,0],["IGE Especifico (F7) – Alimentos - Aveia","Soro A",8,1,51,0],["IGE Especifico (F75) – Alimentos - Gema de Ovo","Soro A",7,1,46,0],["IGE Especifico (F76) – Alimentos - Lactoalbumina","Soro D",5,0.6,51,0],["IGE Especifico (F77) – Alimentos - B-Lactoglobulina","Soro A",7,1,50,0],["IGE Especifico (F78) – Alimentos - Caseína","Soro A",7,1,50,0],["IGE Especifico (F79) – Alimentos - Glúten","Soro D",10,0.6,43,0],["IGE Especifico (F8) – Alimentos - Milho","Soro D",5,0.6,50,0],["IGE Especifico (F82) – Alimentos - Queijo","Soro D",7,0.6,62,0],["IGE Especifico (F83) – Alimentos - Carne de Galinha","Soro D",5,0.6,46,0],["IGE Especifico (F88) – Alimentos - Carne de Carneiro","Soro D",7,0.6,150,0],["IGE Especifico (F9) – Alimentos - Arroz","Soro D",5,0.6,50,0],["IGE Especifico (F92) – Alimentos - Banana","Soro D",5,0.6,60,0],["IGE Especifico (F93) – Alimentos - Cacau","Soro A",11,1,50,0],["IGE Especifico (G14) – Gramíneas - Aveia","Soro A",8,1,50,0],["IGE Especifico (G2) – Gramíneas - Grama","Soro A",7,1,51,0],["IGE Especifico (I1) – Insetos - Abelha","Soro P",5,0.5,40,0],["IGE Especifico (I2) – Insetos - Vespa","Soro A",10,1,51,0],["IGE Especifico (I3) – Venenos - Vespa","Soro D",6,0.6,51,0],["IGE Especifico (I4) – Insetos - Marimbondo","Soro D",6,0.6,46,0],["IGE Especifico (I5) – Insetos - Vespa Amarela","Soro A",7,1,51,0],["IGE Especifico (I6) – Insetos - Barata","Soro A",7,1,43,0],["IGE Especifico (I70) – Insetos - Formiga Fogo","Soro P",5,0.5,50,0],["IGE Especifico (I71) – Insetos - Pernilongo","Soro D",6,0.6,53,0],["IGE Especifico (K208) – NGAL D4 - Lisozima","Soro D",7,0.6,215,0],["IGE Especifico (K80) – Ocupacionais - Formaldeído","Soro A",7,1,95,0],["IGE Especifico (K82) – Ocupacionais - Látex","Soro D",7,2,57,0],["IGE Especifico (M15) – Fungos - Trichoderma viride","Soro A",15,2,58,0],["IGE Especifico (M207) – Fungos - Aspergillus Niger","Soro A",7,2,55,0],["IGE Especifico (M3) – Fungos - Aspergillus fumigatus","Soro A",8,1,51,0],["IGE Especifico (M5) – Fungos - Candida albicans","Soro A",17,1,43,0],["IGE Especifico (O215) – Galactosa-Alpha-1,3","Soro D",15,1.5,125,0],["IGE Especifico (W1) – E. Daninhas - A. elatior","Soro A",6,0.8,93,0],["IGE Especifico (W6) – E. Daninhas - A. verdadeira","Soro A",7,0.8,66,0],["IGE PAINEL (EX1) - Epitélios","Soro A",7,1,48,0],["IGE PAINEL (EX2) - Epitélios","Soro A",7,1,49,0],["IGE PAINEL (EX71) - Epitélios","Soro A",7,1,60,0],["IGE PAINEL (EX72) - Epitélios","Soro A",7,1,58,0],["IGE PAINEL (FX1) - Alimentos 1 - Sementes Oleoginosas","Soro A",7,1,50,0],["IGE PAINEL (FX2) - Alimentos 2 - Frutos do Mar","Soro A",7,2,48,0],["IGE PAINEL (FX3) - Alimentos 3 - Cereais","Soro A",7,1,51,0],["IGE PAINEL (FX5) - Alimentos","Soro A",7,2,49,0],["IGE PAINEL (GX1) - Gramíneas","Soro A",7,1,50,0],["IGE PAINEL (GX2) - Gramíneas","Soro A",7,1,48,0],["IGE PAINEL (GX3) - Gramíneas","Soro A",7,1,51,0],["IGE PAINEL (HX1 ou HP1) - Poeira 1","Soro A",11,1,40,0],["IGE PAINEL (HX2) - Pó de Casa","Soro D",6,0.6,52,0],["IGE PAINEL (MX1) - Fungos e Leveduras","Soro A",11,1,50,0],["IGE PAINEL (MX2) - Fungos e Leveduras","Soro A",7,1,48,0],["IGE PAINEL (TX1) - Pólen de Árvores","Soro A",7,1,55,0],["IGE PAINEL (TX7) - Pólen de Árvores","Soro A",7,1,53,0],["IGE PAINEL (WX5) - Ervas Daninhas","Soro A",7,1,55,0],["IGE PAINEL (WX7) - Ervas Daninhas","Soro A",null,null,44,0],["IGF-1 - SOMATOMEDINA C","Soro A",11,1,30,0],["IGFBP-3 - Proteína Ligadora IGF-1 Tipo 3","Soro A",7,1,85,0],["IMUNOFIXAÇÃO Proteínas Urina 24hs","Urina 24hs A",17,3,600,0],["IMUNOFIXAÇÃO Proteínas Séricas","Soro A",17,3,480,0],["IMUNOGLOBULINAS IgA, IgG e IgM","Soro A",7,2.4,150,0],["IMUNOGLOBULINAS Subclasses IGG (1, 2, 3 e 4)","Soro P",6,2,750,0],["IMUNOGLOBULINAS Subclasse IGG4","Soro P",6,0.5,200,0],["IMUNO-HISTOQUÍMICA - Anticorpo Isolado","Peça Anatomica D",19,"*",1000,0],["IMUNO-HISTOQUÍMICA - Acima de 05 Marcadores","Peça Anatomica D",19,"*",1700,0],["IMUNO-HISTOQUÍMICA - Instabilidade de Microsatélites ou Infertilidade","Peça Anatomica D",19,"*",1200,0],["IMUNO-HISTOQUÍMICA - Prognóstico de Mama","Peça Anatomica D",15,"*",1700,0],["INDICAN - Teste Disbiose","Urina congelada D",8,20,33,0],["ÍNDICE DE FILTRAÇÃO GLOMERULAR","Soro LT",1,0.3,7,0],["INDICE HOMA BETA E IR","Soro D",5,0.6,40,0],["INDICE ICTÉRICO","Soro LT",1,0.1,9,0],["INDICE SATURAÇÃO DA TRANSFERRINA","Soro D",5,0.6,21,0],["INFLUENZA A e B - Detecção PCR","Swab Naso e Orofaringe D",7,"*",395,0],["INIBIDOR DO PLASMINOGÊNIO [PAI-1] Antígeno","Plasma Citrato A",24,2,1100,0],["INIBINA A","Soro Congelado A",17,2,900,0],["INIBINA B","Soro A",17,2,680,0],["INSULINA","Soro D",5,0.6,31,0],["INSULINA (Pardini)","Soro P",6,0.5,39,0],["INSULINA 90 Minutos","Soro D",5,0.6,39,0],["INSULINA 120 Minutos","Soro D",5,0.6,39,0],["INSULINA Livre","Soro Congelado D",17,1.5,200,0],["INTERFERON GAMMA","Soro congelado D",31,1.5,350,0],["QUANTIFERON IGRA","Plasma PRÓPRIO A",8,1.2,640,0],["INTERLEUCINA 6","Soro Congelado D",7,1,270,0],["INTERLEUCINA 10","Soro D",20,1.5,270,0],["INTOLERÂNCIA ALIMENTAR Estudo 216 Alimentos","Soro A",11,2,3500,0],["IODO Iodeto - Urina 24hs","Urina 24hs D",30,10,140,0],["IRT FIBROSE CÍSTICA Tripsina Imuno Reativa","Sangue A",11,2,68,0],["ISOSPORA Pesquisa","Fezes LT",1,5,38,0],["LAMOTRIGINA","Soro D",11,2,190,0],["LEISHMANIA - Anticorpos IgG","Soro A",7,1,79,0],["LEISHMANIA - Anticorpos IgM","Soro A",7,1,59,0],["LEISHMANIA Detecção PCR","Sangue Total EDTA A",37,10,1300,0],["LEISHMANIA Pesquisa","4 l. Ulcera D",17,"*",32,0],["LEPTINA","Soro congelado A",10,3,154,0],["LEPTOSPIROSE - Anticorpos IgG","Soro A",15,1,124,0],["LEPTOSPIROSE - Anticorpos IgM","Soro A",15,1,136,0],["LEUCOCITOS - Fezes","Fezes LT",1,1,9,0],["LEUCOGRAMA","Sangue LT",1,0.5,15,0],["LEVEDURAS Pesquisa","Diversos LT",1,"*",33,0],["LEVETIRACETAM","Soro D",29,2,600,0],["LINFÓCITOS T AUXILIAR - CD4+","Soro A",7,4,250,0],["LIPASE","Soro LT",1,0.5,39,0],["LIPASE (Líquidos Preciosos)","Líquidos LT",1,1,50,0],["LIPIDOGRAMA - Perfil Lipídico","Soro LT",1,1,20,0],["LIPOPROTEÍNA - LP(A)","Soro P",7,0.5,91,0],["LIPOPROTEÍNA - LP(A) (Pardini)","Soro P",7,0.5,110,0],["LÍQUIDO ASCÍTICO Rotina","Liquido Ascitico D",6,5,93,0],["LÍQUIDO PLEURAL Rotina","Líquido Pleural D",null,null,85,0],["LÍQUOR Rotina (Citologia, Citometria e Bioquímica)","Liquor D",6,5,85,0],["LÍTIO","Soro P",4,0.4,17,0],["LÍPIDES Totais","Soro LT",1,0.3,19,0],["MACROPROLACTINA","Soro A",8,1,25,0],["MAGNÉSIO","Soro LT",1,0.3,13,0],["MAGNÉSIO (Pardini)","Soro P",6,0.6,16,0],["MAGNÉSIO Eritrocitário","Sangue Trace Azul A",13,2,180,0],["MAGNÉSIO - Urina Amostra Isolada","Urina LT",1,1,17,0],["MAGNÉSIO - Urina 24 hs","Urina 24hs LT",1,0.3,18,0],["MALÁRIA Antígeno","Soro, Plasma ou Sg. Total LT",4,1,115,0],["MALONDIALDEÍDO","Plasma EDTA D",25,2.5,320,0],["MANGANÊS Sanguíneo","Sangue Trace Azul A",8,2,22,0],["MANGANÊS Sérico","Soro A",8,2,33,0],["MANGANÊS Urina","Urina A",11,5,20,0],["MCA - Antígeno Mucóide Associado ao Carcinoma","Sangue Capilar D",21,1.5,750,0],["MELATONINA","Soro Congelado D",28,1.5,700,0],["MERCÚRIO Sanguíneo","Sangue Trace Azul A",8,2,32,0],["MERCÚRIO Sanguíneo (Pardini)","Sangue Heparinizado P",5,0.6,90,0],["MERCÚRIO Urina","Urina A",10,5,17,0],["METAHEMOGLOBINA","Sangue D",8,2,30,0],["METANEFRINAS Frações - Plasma","Plasma D",22,1.5,300,0],["METANEFRINAS Frações - Urina 24hs","Urina 24hs P",13,2.2,210,0],["METANEFRINAS Frações - Urina isolada","Urina P",13,2.2,700,0],["METANOL Urina","Urina A",8,5,35,0],["METIL ETILCETONA Urina","Urina A",10,5,46,0],["METIL ISOBUTIL CETONA Urina","Urina A",12,5,44,0],["MICOLÓGICO DIRETO (por área)","Raspado Lesao LT",1,"*",24,0],["MICROALBUMINÚRIA - Urina 24hs","Urina 24hs LT",1,5,37,0],["MICROALBUMINÚRIA - Urina Amostra Isolada","Urina LT",1,5,19,0],["MICROBIOMA Intestinal","Fezes Kit Microbioma A",37,"*",2000,0],["MICROSPORÍDEOS Pesquisa","Fezes D",6,5,43,0],["MIELOGRAMA","4 laminas Medula Ossea D",11,4,700,0],["MIOGLOBINA","Soro A",12,2,92,0],["MOLIBDÊNIO","Soro D",19,2,100,0],["MONONUCLEOSE - Anticorpos Heterófilos","Soro A",24,0.9,37,0],["MORFOLOGA DE KRUGER","Esperma Citologia 4 laminas A",12,4,220,0],["MUCO CERVICAL Análise URGENTE !!!","Muco Cervical em Período fertil pos ejaculação LT",1,"*",89,0],["MUCOPROTEÍNAS","Soro D",5,0.6,25,0],["MUTAÇÃO A1298C e C677T para MTHFR","Sangue Total EDTA D",9,2,650,0],["MUTAÇÃO Gene BRCA1 e BRCA2","Sangue Total EDTA Geneone A",31,4,2000,0],["MUTAÇÃO Gene JAK2","Sangue Total EDTA A",15,3,700,0],["MUTAÇÃO Gene HTT - Doença de Huntington","Sangue Total EDTA P",24,4,850,0],["MUTAÇÃO Metilenotetrahidrofolato Redutase Gene MTHFR","Sangue Total EDTA A",11,4,800,0],["MUTAÇÃO PROTROMBINA (Gene G2021A)","Sangue Total EDTA D",11,2,550,0],["MUTAÇÃO PROTROMBINA e FATOR V LEIDEN","Plasma EDTA A",13,2,230,0],["MYCOBACTERIUM LEPRAE - PCR","Linfa e Diversos D",14,5,950,0],["MYCOBACTERIUM LEPRAE - Anticorpos IgM","Soro A",8,1,280,0],["MYCOBACTERIUM TUBERCULOSIS - Teste Molecular PCR","Sangue EDTA, Escarro, liquidos e afins A",10,4,750,0],["MYCOPLASMA PNEUMONIAE - Anticorpos IgG","Soro A",17,1,85,0],["MYCOPLASMA PNEUMONIAE - Anticorpos IgM","Soro A",null,null,95,0],["N-METILCETAMIDA Urina","Urina D",24,10,300,0],["N-METILFORMAMIDA Urina","Urina A",13,5,150,0],["NEISSERIA GONORRHOEAE Pesquisa","Esperma, Secreção Vaginal/Uretral LT",1,"*",24,0],["NEISSERIA GONORRHOEAE Detecção PCR","Secreção Swab Multi-Collect A",10,5,250,0],["NEISSERIA MENINGITIDES Anticorpos IgG","Soro D",19,2,1900,0],["NIPT BÁSICO - Teste Pré-Natal Não Invasivo","Sangue Total STRECK P",17,10,7000,0],["NIQUEL Soro","Soro A",13,1,39,0],["NIQUEL Urina","Urina D",8,5,20,0],["OCITOCINA","Plasma EDTA D",25,3.5,2700,0],["OMEGA 3 Índice","Sangue Total EDTA A",37,2,2600,0],["OROPOUCHE VÍRUS Teste Molecular","Soro P",15,1,1200,0],["ORTO-CRESOL Urina","Urina D",10,10,350,0],["OSTEOCALCINA","Soro A",12,2,58,0],["OXALATO Ácido Oxálico - Urina 24hs","Urina 24hs A",20,10,62,0],["OXCARBAZEPINA","Soro A",11,0.6,110,0],["OXIÚROS Enterobius vermicularis - Pesquisa","Fita Gomada ou Swab Anal LT",1,"*",21,0],["P-AMINOFENOL","Urina D",8,10,109,0],["PAAF - Punção Aspirativa de Agulha Fina","Punção Diversos Frasco Esteril D",13,"*",190,0],["PAINEL DST - DETECÇÃO PCR MULTIPLEX 4 (Chlamydia, Neisseria, Mycoplasma e Trichomonas)","Secreções: CellPreserv, Digene - Sêmen ou Urina D",7,"*",310,0],["PAINEL DST - DETECÇÃO PCR MULTIPLEX 7 (Mycoplasma, Chlamydia, Neisseria, Ureaplasma , Trichomonas e Mycoplasma)","Secreções: CellPreserv, Digene - Sêmen ou Urina D",12,"*",350,0],["PAINEL DE IMUNOCITOQUÍMICA CITOLOGIA LÍQUIDA","Esfregaço Cervico-Vaginal A",13,"*",1600,0],["PAINEL DE VÍRUS RESPIRATÓRIO (Sars-Cov2, Vírus Sincicial, Influenza A, Influenza B)","Escarro, Nasofaringe D",7,3,480,0],["PAINEL GENÉTICO DE OBESIDADE MONOGÊNICA","Sangue Total EDTA P",37,1,6500,0],["PAINEL TUMORAL MULTIGENES - PANCED CT DNA Circulante","2 Sangue Total EDTA Streck P",21,20,29000,0],["PARASITOLÓGICO de Fezes","Fezes LT",1,1,12,0],["PARATORMÔNIO - PTH - Molécula Intacta","Soro Congelado D",6,0.65,35,0],["PARVOVÍRUS Anticorpos IgG e IgM","Soro A",8,2,250,0],["PCCU - PAPANICOLAOU – Preventivo Colo Uterino","Citopatologia D",9,"*",58,0],["PCCU - PAPANICOLAOU – (H. Pardini)","Citopatologia P",11,"*",87,0],["PCR - Proteína C Reativa","Soro LT",1,0.1,13,0],["PENTACLOROFENOL Urina","Urina P",30,25,720,0],["PEPTÍDEO C","Soro D",5,0.6,22,0],["PERFIL ALÉRGICO","Soro D",7,0.85,550,0],["PH - Determinaçao do pH","Diversos LT",1,"*",7,0],["PIRUVATO QUINASE Eritrocitário","Sangue Total A",22,5,270,0],["PLAQUETAS Contagem","Sangue LT",1,0.5,20,0],["PNEUMOCOCOS Anticorpos IgG","Soro D",20,2,650,0],["PNEUMOCOCOS 23 Sorotipos","Soro D",20,2,650,0],["POLIMORFISMO PAI-1 4G/5G","Sangue Total EDTA A",20,2,550,0],["POTÁSSIO","Soro D",5,0.6,11,0],["POTÁSSIO (Pardini)","Soro P",6,0.5,14,0],["POTÁSSIO Urina 24hs","Urina 24hs A",6,4,13,0],["PROBNP N Terminal","Soro A",12,2,160,0],["PRO-CALCITONINA","Soro A",8,1,400,0],["PROGESTERONA","Soro D",5,0.6,16,0],["PROGESTERONA (Pardini)","Soro P",6,0.5,21,0],["PROLACTINA","Soro A",7,0.8,15,0],["PROLACTINA (Pardini)","Soro P",6,0.6,18,0],["PROSTAGLANDINA D2 SINTETASE Proteína Beta Trace","Soro, Urina, Sec. Nasal, Líquor A",43,2,380,0],["PROSTAGLANDINA E2","Plasma EDTA Congelado A",55,2,1000,0],["PROSTAGLANDINA E2 Urina 24hs","Urina 24hs A",56,10,1100,0],["PROTEÍNA BENCE JONES Pesquisa","Urina 24hs D",13,30,22,0],["PROTEÍNA C Antigênica","Plasma Citrato Congelado D",25,2,1100,0],["PROTEÍNA C Funcional","Plasma Citratado A",7,2,170,0],["PROTEÍNA C REATIVA Ultra Sensível","Soro D",6,0.5,25,0],["PROTEÍNA/CREATININA RAZÃO Spot - Urina","Urina LT",1,0.5,9,0],["PROTEINA S100 Beta","Soro congelado D",20,1.5,400,0],["PROTEÍNA S Funcional","Plasma Citratado A",7,2,170,0],["PROTEÍNA S Livre Antigênica","Plasma Citratado Congelado A",7,2,140,0],["PROTEÍNAS Totais","Soro LT",1,0.3,18,0],["PROTEÍNAS Totais e Frações","Soro LT",1,0.3,19,0],["PROTEÍNAS Totais e Frações - Líquido Ascítico","Soro LT",1,0.3,25,0],["PROTEINÚRIA - Urina isolada","Urina LT",1,10,18,0],["PROTEINÚRIA - Urina 12horas","",null,null,23,0],["PROTEINÚRIA - Urina 24horas","",null,null,23,0],["PROVA DO LAÇO","LT",1,"*",9,0],["PSA Total","Soro LT",1,0.3,36,0],["PSA Total/Livre","Soro A",7,0.3,22,0],["PSA Total/Livre (Pardini)","Soro P",6,0.3,28,0],["RAIVA Anticorpos Totais","Soro A",24,1,800,0],["RELAÇÃO URÉIA/CREATININA","Urina LT",1,1,7,0],["RENINA","Plasma EDTA D",5,1.2,90,0],["RENINA Atividade Plasmática","Plasma EDTA D",26,3,150,0],["RETICULÓCITOS Contagem","Sangue LT",1,1,22,0],["RETRAÇÃO DO COÁGULO","Sangue LT",1,1,7,0],["RICKETTSIA Anticorpos IgG","Soro D",20,1.5,200,0],["RICKETTSIA Anticorpos IgM","Soro A",17,2,190,0],["ROTAVÍRUS Pesquisa","Fezes A",6,5,110,0],["RUBEOLA Anticorpos IgG","Soro A",10,1,19,0],["RUBEOLA Anticorpos IgM","Soro D",5,0.6,26,0],["RUBÉOLA IgG Avidez","Soro A",20,1,240,0],["SACCHAROMYCES CEREVISIAE Anticorpos IgA e IgG","Soro A",10,1,200,0],["SANGUE OCULTO Sem Dieta","Fezes LT",1,1,44,0],["SARAMPO Anticorpos IgG","Soro A",8,1,64,0],["SARAMPO Anticorpos IgM","Soro D",5,0.6,80,0],["SHBG - Globulina Ligadora de Hormônios Sexuais","Soro D",6,0.6,41,0],["SHBG - Globulina Ligadora de Hormônios Sexuais (Pardini)","Soro P",6,0.5,82,0],["SELÊNIO","Soro A",9,2,20,0],["SEROTONINA","Soro A",11,0.5,130,0],["SERTRALINA","Soro Congelado D",22,2.5,1600,0],["SEXAGEM FETAL - Determinação Genética","Plasma EDTA K2 Gel A",8,4,400,0],["SÍNDROME DE RETT Gene MECP2 por MLPA","Sangue Total EDTA A - Formulário",43,4,4600,0],["SODIO - Na","Soro P",4,0.3,8,0],["SODIO - Na (Pardini)","Soro P",6,0.5,10,0],["SODIO Urina 24hs","Urina 24hs P",6,4,22,0],["SOMA ACIDO MANDÉLICO E FENILGLIOXILICO","Urina D",8,3,26,0],["SUBPOPULAÇÃO LINFOCITÁRIA (CD3, CD4 E CD8)","Sangue Total EDTA A",7,0.5,170,0],["SUBSTÂNCIAS REDUTORAS Pesquisa","Fezes D",6,3,12,0],["T3 Total","Soro D",6,0.61,10,0],["T3 Total (Pardini)","Soro P",6,0.5,13,0],["T3 Livre","Soro A",7,1,10,0],["T3 Livre (Pardini)","Soro P",6,1,15,0],["T3 Reverso","Soro P",10,0.8,160,0],["T4 Total","Soro D",6,0.58,9,0],["T4 Total (Pardini)","Soro P",6,0.5,14,0],["T4 Livre","Soro D",6,0.6,13,0],["T4 Livre (Pardini)","Soro P",6,0.6,15,0],["TACROLIMUS","Sangue Total EDTA A",10,3,200,0],["TEMPO DE ATIVIDADE PROTROMBINA - TAP","Plasma Citratado LT",1,1,18,0],["TEMPO DE COAGULAÇÃO","Sangue LT",1,0.5,4,0],["TEMPO DE SANGRAMENTO","Sangue LT",1,"*",2,0],["TEMPO DE TROMBOPLASTINA PARC. ATIV. - TTPA","Plasma Citratado LT",1,1,11,0],["TESTE DE WHIFF","Secreção Vaginal em KOH e S. Fisio LT",1,1,30,0],["TESTE DO PEZINHO Ampliado","Cartao PKU P",8,4,240,0],["TESTE DO PEZINHO Básico","Cartao PKU A",11,"*",210,0],["TESTE DO PEZINHO Master","Cartao PKU A",11,"*",480,0],["TESTE DO PEZINHO Plus","Cartao PKU A",8,"*",260,0],["TESTOSTERONA Biodisponivel","Soro A",6,1,37,0],["TESTOSTERONA Livre","Soro D",5,0.8,28,0],["TESTOSTERONA Livre (Pardini)","Soro P",6,0.5,53,0],["TESTOSTERONA Total","Soro D",7,0.5,19,0],["TESTOSTERONA Total (Pardini)","Soro P",6,0.5,25,0],["TETRAHIDROFURANO","Urina D",20,10,150,0],["TGO/AST – Aspartato Oxalacético","Soro LT",1,0.2,10,0],["TGP/ALT – Alanina Aminotransferase","Soro LT",1,0.2,10,0],["TIOCIANATO Urina Pré-Jornada","Urina A",8,5,31,0],["TIPAGEM DE LINFÓCITOS CD3, CD4, CD8 e CD19","Sangue Total P",8,1,450,0],["TIPAGEM SANGUÍNEA – Grupo + Fator Rh","Sangue LT",1,1,10,0],["TIREOGLOBULINA","Soro A",7,1,31,0],["TOTG 50G - Tolerância Glicose","Plasma Fluoretado Jejum e Pós Sobrecarga LT",1,0.1,9,0],["TOTG 75G - Tolerância Glicose","Plasma Fluoretado Jejum e Pós Sobrecarga LT",1,0.1,14,0],["TOLERÊNCIA A FRUTOSE Gene ALDOB Screening","Sangue Total EDTA + Formulário A",43,8,6000,0],["TOLERÂNCIA LACTOSE","Plasma Fluoretado Jejum e Pós Sobrecarga LT",1,0.3,27,0],["TOLERÂNCIA LACTOSE - Teste Genético","Sangue EDTA A",11,4,350,0],["TOLERÂNCIA A LACTOSE - Fezes","Fezes LT x 2 (antes/após)",1,1,14,0],["TOLUENO","Sangue Total EDTA A",26,8,350,0],["TOXOCARA Anticorpos IgG","Soro A",12,2,63,0],["TOXOCARA Anticorpos IgM","Soro D",21,1.5,2800,0],["TOXOPLASMOSE IgG Avidez","Soro D",6,0.8,110,0],["TOXOPLASMOSE Anticorpos IgA","Soro A",9,0.3,110,0],["TOXOPLASMOSE Anticorpos IgG","Soro D",6,0.55,17,0],["TOXOPLASMOSE Anticorpos IgM","Soro D",6,0.55,19,0],["TRAB - Anticorpo Anti Receptor de TSH","Soro P",6,0.5,89,0],["TRANSFERRINA","Soro D",5,0.6,16,0],["TRIAGEM TOXICOLÓGICA","Urina A",7,20,250,0],["TRICHOMONAS Pesquisa","Esperma, Secreção Vaginal/Uretral LT",1,"*",26,0],["TRICLOROCOMPOSTOS Totais - Pré Jornada","Urina A",8,10,19,0],["TRIGLICÉRIDES","Soro LT",1,0.1,8,0],["TRIGLICÉRIDES - Líquido Ascítico","Soro LT",1,0.1,9,0],["TRIPTASE","Soro A",24,1,480,0],["TRIPTOFANO Dosagem","Soro D",22,1,300,0],["TROPONINA CARDÍACA - T","Soro A",7,2,45,0],["TROPONINA CARDÍACA - I","Soro P",7,1,61,0],["TSH - Hormônio Tireoestimulante Ultrassensível","Soro D",6,0.7,11,0],["TSH (Pardini)","Soro P",6,0.5,13,0],["TRYPANOSSOMA CRUZI - PCR","Sangue Total EDTA D",35,4,2500,0],["URÂNIO","Sangue EDTA D",null,null,900,0],["UREIA","Soro LT",1,0.1,10,0],["URÉIA Urina isolada","",1,5,9,0],["URÉIA Urina 24hs","Urina LT",1,5,9,0],["UROPORFIRINA Pesquisa","Urina D",9,10,30,0],["VANÁDIO","Soro D",20,1,190,0],["VASOPRESSINA (Anti-Diurético - ADH)","Plasma D",31,3,270,0],["VDRL Sífilis - Lues","Soro LT",1,0.1,11,0],["VHS - Velocidade de Hemossedimentação","Sangue LT",1,1,9,0],["VIMENTINA CITRULINADA MUTADA ANTICORPOS","Soro D",18,2,450,0],["VÍRUS SINCICIAL Anticorpos IgG","Soro D",20,1.5,280,0],["VITAMINA A","Soro A",12,2,81,0],["VITAMINA A (Pardini)","Soro P",7,0.6,100,0],["VITAMINA B1","Sangue A",29,0.3,200,0],["VITAMINA B12","Soro D",5,0.6,23,0],["VITAMINA B12 (Pardini)","Soro P",6,0.5,28,0],["VITAMINA B2","Plasma Heparinizado P",9,0.5,490,0],["VITAMINA B3","Soro Congelado Ambar A",30,4,490,0],["VITAMINA B5 (Ácido Pantotênico)","Soro D",18,2,800,0],["VITAMINA B6","Plasma EDTA A",17,2,100,0],["VITAMINA B6 (Pardini)","Sangue Total EDTA P",11,2,500,0],["VITAMINA C","Soro Âmbar D",13,0.7,80,0],["VITAMINA C (Pardini)","Plasma Heparinizado P",11,0.5,160,0],["VITAMINA D - 1,25 HIDROXI","Soro D",7,2,145,0],["VITAMINA D – 25 HIDROXI","Soro P",6,0.6,38,0],["VITAMINA D – 25 HIDROXI (Pardini)","Soro P",6,0.5,48,0],["VITAMINA E","Soro A",14,2,81,0],["VITAMINA E (Pardini)","Soro P",7,0.6,100,0],["VITAMINA H - Biotina","Sangue Total EDTA A",24,2,400,0],["VITAMINA K","Soro D",18,1.5,550,0],["WAALER ROSE","Soro D",6,2,27,0],["WIDAL Reação","Soro LT",1,0.1,65,0],["X FRÁGIL - Pesquisa por PCR","Sangue Total A - FORMULARIO",15,3,900,0],["ZIKA - Anticorpos IgG","Soro A",8,1,220,0],["ZIKA - Anticorpos IgM","Soro A",8,1,230,0],["ZINCO","Soro P",6,1,22,0],["ZINCO Eritrocitário","Sangue Trace Azul A",20,3,46,0],["ZINCO Urina","Soro A",10,1,44,0],["ZONULINA Fecal","Fezes Congelada D",21,120,2000,0],["PERFIL 1 Hemograma, ALT, Creatinina, Proteínas Totais e Frações","Sangue Total e Soro LT",1,2,null,1],["PERFIL 2 Hemograma, AST, ALT, Creatinina, Gama GT, Uréia","Sangue Total e Soro LT",1,2,null,1],["PERFIL 3 Hemograma, AST, Creatinina, Fosfatase Alcalina, Gama GT, Proteínas Totais e Frações, Uréia","Sangue Total e Soro LT",1,2,null,1],["PERFIL 4 Hemograma, AST, ALT, Creatinina, Fosfatase Alcalina, Gama GT, Glicose, Proteínas Totais e Frações, Uréia","Sangue Total e Soro LT",1,2,null,1],["PERFIL 5 Hemograma, AST, ALT, Bilirrubinas, Colesterol Total, Creatinina, Fosfatase Alcalina, Fósforo, Gama GT, Glicose, Proteínas Totais e Frações, Triglicérides, Uréia","Sangue Total e Soro LT",1,2,null,1],["ÁCAROS Pesquisa","Pêlos LT",1,2,null,1],["ACIDO FÓLICO (Veterinário)","Soro D",7,0.51,70,1],["ACIDO ÚRICO (Veterinário)","Soro LT",1,1,19,1],["ALBUMINA (VETERINÁRIO)","Soro LT",1,0.1,null,1],["AMILASE (Veterinário)","Soro LT",1,0.1,null,1],["ANATOMO PAT. - BIOPSIA - (BIOP) Por Peça/Frasco (VETERINÁRIO)","Peça Anatômica D",20,"*",null,1],["AIE - Anemia Infecciosa Equina (IDGA)","Soro CV",13,1,null,1],["AIE - Anemia Infecciosa Equina (ELISA)","Soro CV",13,1,null,1],["BETA-HCG – Gonadotrofina Coriônica – Quantitativo (VETERINÁRIO)","Soro P",6,0.5,null,1],["BILIRRUBINAS Total e Frações (VETERINÁRIO)","Soro Âmbar LT",1,1,null,1],["CALCIO Iônico (VETERINÁRIO)","Soro LT",1,0.6,52,1],["CALCIO Sérico (VETERINÁRIO)","Soro LT",1,1,null,1],["CÁLCULO RENAL Análise Físico/Química (VETERINÁRIO)","Material A",null,null,null,1],["CITOLOGIA ONCÓTICA (VETERINÁRIA)","Raspado Lesao P",13,"*",null,1],["CLORO (CLORETOS) (VETERINÁRIO)","Soro D",6,1,null,1],["COLESTEROL TOTAL (VETERINÁRIO)","Soro LT",1,0.1,null,1],["COLESTEROL Total e Frações LIPIDOGRAMA (VETERINÁRIO)","Soro LT",1,null,null,1],["CORTISOL (VETERINÁRIO)","Soro P",6,0.5,null,1],["CORTISOL - Supressão com Dexametasona - Baixa Dose (VETERINÁRIO)","Soro P",7,0.5,null,1],["CPK CREATINA FOSFOQUINASE (VETERINÁRIO)","Soro LT",1,0.1,null,1],["CREATININA (VETERINÁRIA)","Soro LT",1,0.1,null,1],["CULTURA - Fezes + Antibiograma","Fezes A",null,null,null,1],["CULTURA de Fungos (VETERINÁRIO)","Escamas Pele A",43,"*",null,1],["CULTURA Identificação e Antibiograma - Secreções/Líquidos Diversos - TODOS MATERIAIS","Liquidos e Secreções P",11,"*",null,1],["CULTURA - Urina + Antibiograma (VETERINÁRIO)","Urina P",8,"*",null,1],["DIROFILARIA, ERLICHIA, LYME, ANAPLASMA (VETERINÁRIO)","Soro ou Sangue Total P",7,2,null,1],["DNA PATERNIDADE Bovinos","Sangue Total EDTA ou 50 Pêlos com Bulbo CV",30,1,null,1],["DNA PATERNIDADE Bovinos - URGENTE!!!","Sangue Total EDTA ou 50 Pêlos com Bulbo CV",13,1,null,1],["ECTOPARASITAS - Pesquisa (VETERINÁRIO)","Escamas de Pele LT",1,"*",null,1],["EAS - Urina Rotina (VETERINÁRIO)","Urina LT",1,1,null,1],["FENOBARBITAL (VETERINÁRIO)","Soro A",7,0.6,null,1],["FERRO Sérico (Veterinário)","Soro LT",1,1,38,1],["FOSFATASE ALCALINA (VETERINARIO)","Soro LT",1,1,null,1],["FÓSFORO (VETERINÁRIO)","Soro LT",1,0.1,null,1],["FRUTOSAMINA (VETERINÁRIO)","Soro A",7,1,null,1],["GAMA GLUTAMIL TRANSFERASE-GGT (VETERINÁRIO)","Soro LT",1,0.1,null,1],["GLICOSE (VETERINARIO)","Soro LT",1,0.1,null,1],["HEMOGRAMA COMPLETO (VETERINÁRIO)","Sangue Total LT",1,0.1,null,1],["HEMOPARASITAS Pesquisa (VETERINÁRIO)","Sangue LT",1,0.1,null,1],["LEISHMANIOSE CANINA - Elisa + Teste Rapido (VET)","Soro P",8,0.5,null,1],["LEISHMANIOSE CANINA - RIFI Diluição Simples (VET)","Soro P",13,1,null,1],["LEISHMANIOSE CANINA - RIFI Diluição Total (VET)","Soro P",13,1,null,1],["LEISHMANIOSE CANINA - Teste Rapido (VET)","Soro ou Plasma EDTA P",8,0.5,null,1],["LIPASE (VETERINÁRIO)","Soro LT",10,1,130,1],["LEPTOSPIROSE Pesquisa (VET)","Urina A",7,10,null,1],["MAGNÉSIO (VETERINÁRIO)","Soro LT",1,1,50,1],["MALASSEZIA Pesquisa","Raspado Lesao LT",1,1,null,1],["MICOLÓGICO DIRETO Raspado Cutâneo (VETERINÁRIO)","Raspado Lesao LT",1,"*",null,1],["MICROFILÁRIAS Pesquisa (VETERINÁRIO)","Sangue Total LT",1,0.5,35,1],["MORMO (VETERINÁRIO)","Soro CV",13,1,390,1],["PARASITOLÓGICO de Fezes (VETERINÁRIO)","Fezes LT",1,0.5,13,1],["PARATORMÔNIO - PTH - Molécula Intacta (VETERINÁRIO)","Soro Congelado D",6,0.6,null,1],["PARVOVÍRUS Antígeno Teste","Fezes P",10,"*",null,1],["POTÁSSIO (VETERINÁRIO)","Soro D",7,0.3,null,1],["PROGESTERONA (VETERINÁRIO)","Soro A",7,1,90,1],["PROTEÍNA/CREATININA RAZÃO RPCU (VETERINÁRIO)","Urina LT",1,0.5,35,1],["PCR - PROTEÍNA C REATIVA (VETERINÁRIO)","Soro LT",1,0.5,null,1],["PROTEÍNAS Totais (VETERINÁRIO)","Soro LT",1,0.3,null,1],["PROTEÍNAS Totais e Frações (VETERINARIO)","Soro LT",1,0.3,null,1],["SANGUE OCULTO Sem Dieta (VETERINÁRIO)","Fezes LT",1,1,55,1],["SODIO (VETERINARIO)","Soro P",6,1,null,1],["T3 Total (VETERINARIO)","Soro D",6,0.61,85,1],["T3 Livre (VETERINARIO)","Soro A",7,1,85,1],["T4 Livre (VETERINARIO)","Soro D",6,0.6,85,1],["T4 Total (VETERINARIO)","Soro D",6,0.58,85,1],["TESTE DE COMPATIBILIDADE SANGUÍNEA","Sangue Total LT",null,null,82,1],["TESTOSTERONA Total (VETERINÁRIO)","Soro D",7,0.5,null,1],["TGO/AST (VETERINARIO)","Soro LT",1,0.2,null,1],["TGP/ALT (VETERINARIO)","Soro LT",1,0.2,null,1],["TOXOPLASMOSE Anticorpos IgG","Soro D",6,0.55,110,1],["TOXOPLASMOSE Anticorpos IgM","Soro D",6,0.55,110,1],["TRIGLICÉRIDES (VETERINÁRIO)","Soro LT",1,0.1,null,1],["TRIPANOSSOMA Sp. Pesquisa","Sangue Periférico LT",1,0.5,null,1],["TSH - Hormônio Tireoestimulante Ultrassensível (Veterinário)","Soro D",6,0.7,190,1],["URÉIA (VETERINÁRIO)","Soro LT",1,0.1,null,1],["VHS - Velocidade de Hemossedimentação (VETERINÁRIO)","Sangue LT",1,1,null,1]];
/* Busca por digitação (produtos na venda) e aba Exames (tabela do laboratório) */
const bsNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const bsLev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];}for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
/* nota de proximidade: 0 = não bate; maior = mais próximo. Cada palavra digitada precisa aparecer (início de palavra vale mais, e erro de digitação pequeno é aceito) */
function bsScore(q,texto){if(!q)return 1;const t=bsNorm(texto),ws=t.split(' ');let s=0;
  for(const w of q.split(' ')){let b=0;
    if(t.startsWith(w))b=100;else if(ws.some(x=>x.startsWith(w)))b=80;else if(t.includes(w))b=50;
    else if(w.length>=4){const m=Math.min(...ws.map(x=>Math.min(bsLev(w,x),bsLev(w,x.slice(0,w.length)))));if(m<=(w.length>=7?2:1))b=30-m*5}
    if(!b)return 0;s+=b}
  return s-Math.min(t.length,80)/80}
/* primeiro o nome (it.n ou it.t); se não bater, tags/sinônimos (it.g): igual à digitação vale mais, depois início da tag; por último nome+material+tags */
function bsBuscar(q,itens,max){const n=bsNorm(q);return itens.map((it,i)=>{let a=bsScore(n,it.n||it.t);
  if(!a&&it.g&&n){for(const g of it.g){const x=bsNorm(g);if(x===n){a=Math.max(a,70);break}if(x.startsWith(n))a=Math.max(a,60)}}
  if(!a&&it.s)a=bsScore(n,it.s)*0.5;
  return [a,i,it]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,max).map(x=>x[2])}

/* troca o <select> de produto por uma caixa de digitação com sugestões; o select continua escondido e guarda o valor */
function bsCombo(sel){if(!sel||sel.dataset.bs)return;sel.dataset.bs='1';
  const itens=[...sel.options].map(o=>({v:o.value,t:o.textContent,n:o.dataset.n||'',g:o.dataset.s?o.dataset.s.split('|'):null,s:o.dataset.s?o.textContent+' '+o.dataset.s.split('|').join(' '):''}));
  const box=document.createElement('div');box.className='bs-box';
  box.innerHTML='<input type="text" class="bs-in" autocomplete="off" placeholder="'+(sel.dataset.ph||'Digite o nome do produto')+'" role="combobox" aria-expanded="false" aria-autocomplete="list"><ul class="bs-list" role="listbox" hidden></ul>';
  sel.style.display='none';sel.insertAdjacentElement('afterend',box);
  const inp=box.querySelector('input'),ul=box.querySelector('ul');let hi=-1,cur=[];
  const fechar=()=>{ul.hidden=true;inp.setAttribute('aria-expanded','false');hi=-1};
  const escolher=it=>{sel.value=it.v;inp.value=it.t;fechar();sel.dispatchEvent(new Event('change',{bubbles:true}))};
  const desenhar=()=>{const q=inp.value;cur=bsBuscar(q,itens,8);
    ul.innerHTML=cur.map((it,i)=>`<li role="option" data-i="${i}" class="${i===hi?'on':''}">${esc(it.t)}</li>`).join('')||'<li class="mut" style="cursor:default">Nenhum produto encontrado</li>';
    ul.hidden=false;inp.setAttribute('aria-expanded','true')};
  inp.addEventListener('input',()=>{sel.value='';hi=0;desenhar()});
  inp.addEventListener('focus',()=>{inp.select();hi=-1;desenhar()});
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();if(ul.hidden)desenhar();hi=Math.min(hi+1,cur.length-1);desenhar()}
    else if(e.key==='ArrowUp'){e.preventDefault();hi=Math.max(hi-1,0);desenhar()}
    else if(e.key==='Enter'){if(!ul.hidden&&cur.length){e.preventDefault();escolher(cur[Math.max(hi,0)])}}
    else if(e.key==='Escape')fechar()});
  ul.addEventListener('mousedown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();escolher(cur[+li.dataset.i])}});
  inp.addEventListener('blur',()=>{fechar();if(!sel.value){const q=bsNorm(inp.value),ex=itens.find(i=>bsNorm(i.t)===q);if(ex)sel.value=ex.v;else{inp.value='';}}
    const it=itens.find(i=>i.v===sel.value);if(it)inp.value=it.t});
  /* começa vazio: quem vende digita; o campo avisa se ficar sem escolher */
  sel.value='';inp.value='';
  const form=sel.closest('form');if(form)form.addEventListener('submit',e=>{if(!sel.dataset.ph&&!sel.value&&itens.length){e.preventDefault();e.stopImmediatePropagation();const er=form.querySelector('.err');if(er)er.textContent='Escolha o produto na lista de sugestões.';inp.focus()}},true)}
const bsAplicar=()=>['vProd','vfProd','vsEx'].forEach(id=>bsCombo(document.getElementById(id)));
const _renderBs=render;
render=function(){_renderBs();bsAplicar()};

/* ===== Exames ===== */
const EXC=(()=>{if(EHF)return null;try{return JSON.parse(document.getElementById('dados').textContent||'null').exc||null}catch(e){return null}})();
/* Tags = nomes alternativos (sinônimos, siglas, apelidos) de cada exame; entram na busca e aparecem sob o nome */
const EXTAG={"1":["17-OH progesterona","hiperplasia adrenal","17OH progesterona"],"2":["17-OH progesterona","hiperplasia adrenal","17OH progesterona"],"3":["E2","estrogênio","estradiol sérico","estrógeno"],"4":["E2","estrogênio","estradiol sérico","estrógeno"],"5":["17-CS","cetosteroides urinários"],"9":["ChE","pseudocolinesterase","colinesterase sérica","intoxicação por organofosforados","agrotóxico","inseticida"],"10":["cetonas","corpos cetônicos","solvente","exposição ocupacional"],"11":["cetonas","corpos cetônicos","solvente","exposição ocupacional"],"15":["ácido cítrico seminal","próstata","sêmen"],"18":["ALA-U","porfirinas","porfiria","saturnismo"],"19":["exposição ocupacional","monitoramento biológico","metabólito urinário","IBMP","NR-7","PCMSO"],"20":["folato","vitamina B9","B9","folacina","ácido fólico sérico"],"21":["folato","vitamina B9","B9","folacina","ácido fólico sérico"],"22":["folato","vitamina B9","B9","folacina","ácido fólico sérico"],"25":["exposição ocupacional","monitoramento biológico","metabólito urinário","IBMP","NR-7","PCMSO"],"27":["lactato sérico"],"28":["metilmalonato","vitamina B12","ALA","antioxidante"],"29":["exposição ocupacional","monitoramento biológico","metabólito urinário","IBMP","NR-7","PCMSO"],"30":["exposição ocupacional","monitoramento biológico","metabólito urinário","IBMP","NR-7","PCMSO"],"31":["metilmalonato","vitamina B12","ALA","antioxidante"],"32":["metilmalonato","vitamina B12","ALA","antioxidante"],"33":["ácidos orgânicos urinários","erros inatos do metabolismo","EIM"],"34":["uricemia","urato","hiperuricemia","gota"],"35":["uricemia","urato","hiperuricemia","gota"],"36":["uricemia","urato","hiperuricemia","gota"],"37":["exposição ocupacional","monitoramento biológico","metabólito urinário","IBMP","NR-7","PCMSO"],"39":["valproato","Depakene","Depakote","nível sérico de ácido valpróico","dosagem de medicamento"],"40":["valproato","Depakene","Depakote","nível sérico de ácido valpróico","dosagem de medicamento"],"41":["sais biliares","ácidos biliares totais","colestase"],"42":["corticotrofina","ACTH plasmático"],"43":["corticotrofina","ACTH plasmático"],"44":["adenosina desaminase","tuberculose pleural","tuberculose"],"45":["albumina sérica","albuminemia"],"46":["albuminúria","albumina urinária","albumina na urina"],"47":["albumina do líquido ascítico","gradiente soro-ascite","GASA","ascite","paracentese"],"48":["ALD","enzima muscular","miopatia"],"49":["aldosterona sérica","aldosterona plasmática","hiperaldosteronismo"],"50":["aldosterona sérica","aldosterona plasmática","hiperaldosteronismo"],"51":["proteína de fase aguda","fase aguda"],"52":["alfa-1-antitripsina","A1AT","AAT"],"53":["proteína de fase aguda","fase aguda"],"54":["androstanediol glicuronídeo","hirsutismo"],"55":["AFP","alfa-feto proteína","alfafetoproteína","marcador tumoral","marcador de fígado","hepatocarcinoma","defeitos do tubo neural"],"56":["Al"],"57":["Al"],"58":["amilase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"59":["amilase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"60":["amônio","NH3","amonemia"],"61":["HE4","câncer de ovário"],"62":["anatomopatológico","histopatológico","AP","anátomo patológico","anatomia patológica","histologia","peça cirúrgica","exame anatomopatológico","laudo de biópsia"],"63":["biópsia","anatomopatológico","histopatológico","AP","anátomo patológico","anatomia patológica","histologia","peça cirúrgica","exame anatomopatológico","laudo de biópsia"],"64":["anatomopatológico","histopatológico","AP","anátomo patológico","anatomia patológica","histologia","peça cirúrgica","exame anatomopatológico","laudo de biópsia"],"65":["anatomopatológico","AP","anátomo patológico","anatomia patológica","histologia","peça cirúrgica","exame anatomopatológico","laudo de biópsia"],"66":["anatomopatológico","histopatológico","AP","anátomo patológico","anatomia patológica","histologia","exame anatomopatológico","laudo de biópsia"],"67":["anticorpo anticitoplasma de neutrófilo","vasculite","anticorpos anti-citoplasma de neutrófilos","granulomatose de Wegener"],"68":["índice de andrógenos livres","IAL","FAI","índice androgênico"],"69":["A4","delta 4","delta-4-androstenediona"],"70":["A4","delta 4","delta-4-androstenediona"],"71":["anfetaminas","pesquisa de anfetamina","exame de drogas"],"72":["miastenia gravis","anti-receptor de acetilcolina","anti-AChR","Anti-RACh","miastenia"],"73":["peptídeo citrulinado cíclico","anti-peptídeo citrulinado","artrite reumatoide","AR","anticorpo anti-CCP"],"74":["anemia perniciosa","gastrite autoimune","APCA"],"75":["ACA","CREST","esclerodermia","anticentrômero"],"76":["anti-DNA nativo","anti-dsDNA","anti-DNA dupla hélice","lúpus","anti-DNA ds","anti-dna"],"77":["anti-DNA nativo","anti-dsDNA","anti-DNA dupla hélice","lúpus","anti-DNA ds"],"78":["estreptococo","febre reumática","glomerulonefrite pós-estreptocócica"],"79":["EMA","antiendomísio","doença celíaca","celíaca","glúten"],"80":["EMA","antiendomísio","doença celíaca","celíaca","glúten"],"81":["EMA","antiendomísio","doença celíaca","celíaca","glúten"],"82":["penfigoide","pênfigo","anti-membrana basal da pele","doença bolhosa"],"83":["anticorpos anti-espermatozoides","antiespermatozoide","infertilidade imunológica","fertilidade"],"84":["AFI","anemia perniciosa"],"85":["anticorpos antifosfolípides","SAF","síndrome antifosfolípide"],"86":["anticorpos antifosfolípides","SAF","síndrome antifosfolípide"],"87":["diabetes tipo 1","autoimunidade diabetes","DM1"],"88":["AGA","doença celíaca","celíaca","glúten","antigliadina","gliadina desaminada","DGP"],"89":["AGA","doença celíaca","celíaca","glúten","antigliadina","gliadina desaminada","DGP"],"90":["AGA","doença celíaca","celíaca","glúten","antigliadina","gliadina desaminada","DGP"],"91":["lúpus induzido por drogas","histonas"],"92":["diabetes tipo 1","autoimunidade diabetes","DM1"],"93":["diabetes tipo 1","autoimunidade diabetes","DM1"],"94":["diabetes tipo 1","autoimunidade diabetes","DM1"],"95":["Jo-1","dermatomiosite","polimiosite","miosite"],"96":["LKM1","anti-LKM1","hepatite autoimune"],"97":["anti-MBG","Goodpasture","MBG"],"98":["AMA","cirrose biliar primária","CBP","anticorpo antimitocôndria"],"99":["miastenia gravis","timoma"],"100":["AML","ASMA","hepatite autoimune","anticorpo antimúsculo liso"],"101":["miastenia gravis"],"102":["síndrome paraneoplásica","anticorpos paraneoplásicos"],"103":["lúpus"],"104":["proteína P ribossomal","lúpus neuropsiquiátrico"],"106":["anti-RNA polimerase III","esclerodermia","esclerose sistêmica"],"107":["anti-RNA polimerase III","esclerodermia","esclerose sistêmica"],"108":["nRNP","doença mista do tecido conjuntivo","lúpus"],"109":["esclerodermia","topoisomerase I","anti-Scl70"],"110":["anti-Smith","lúpus"],"111":["SSA","síndrome de Sjögren","Sjögren","anti SSA"],"112":["SSB","síndrome de Sjögren","Sjögren","anti SSB"],"113":["anticorpo anti-T4","tireoide"],"114":["anti-TG","ATG","TgAb","Hashimoto","tireoide"],"115":["tTG","anti-tTG","transglutaminase tecidual","anti-tTG IgA","doença celíaca","celíaca","glúten","anticorpo antitransglutaminase","antitransglutaminase","AATG"],"116":["tTG","anti-tTG","transglutaminase tecidual","anti-tTG IgA","doença celíaca","celíaca","glúten","anticorpo antitransglutaminase","antitransglutaminase","AATG"],"117":["sífilis","confirmatório sífilis"],"118":["alfa-1-antitripsina","A1AT","AAT"],"119":["antitrombina","AT III","trombofilia"],"120":["anticorpo antitireoperoxidase","anti-peroxidase tireoidiana","antimicrossomal","tireoide","Hashimoto","antitireoide"],"121":["diabetes tipo 1","autoimunidade diabetes","DM1"],"122":["lúpus anticoagulante","LAC","SAF","síndrome antifosfolípide"],"123":["capacidade antioxidante total","TAC","estresse oxidativo"],"124":["Apo A1","Apo A-1","apolipoproteína A1"],"125":["Apo A1","Apo A-1","apolipoproteína A1"],"126":["Apo B","ApoB"],"127":["Apo B","ApoB"],"129":["neuromielite óptica","NMO","anti-AQP4","anti-aquaporina 4","doença de Devic","Devic"],"130":["dengue zika chikungunya","painel de arboviroses","PCR dengue"],"131":["As","arsênico","intoxicação por arsênio"],"132":["As","arsênico","intoxicação por arsênio"],"133":["antiestreptolisina O","anti-estreptolisina O","febre reumática","estreptococo","ASLO quantitativo"],"134":["antiestreptolisina O","anti-estreptolisina O","febre reumática","estreptococo","ASLO quantitativo"],"135":["aspergilose","fungos"],"136":["aspergilose","fungos"],"137":["pesquisa de BK","bacilo de Koch","baciloscopia","tuberculose","bacilo álcool-ácido resistente","BAAR escarro","BK","baciloscopia de escarro","Ziehl-Neelsen"],"138":["tuberculose","BK"],"139":["Gram vaginal","flora vaginal","vaginose bacteriana","corrimento","Nugent","corrimento vaginal","Gram","pesquisa bacterioscópica","coloração de Gram"],"140":["uretrite","corrimento uretral","Gram uretral","gonorreia","Gram","pesquisa bacterioscópica","coloração de Gram"],"141":["Gram","pesquisa bacterioscópica","coloração de Gram"],"142":["bandas oligoclonais","esclerose múltipla","BOC","focalização isoelétrica"],"143":["doença da arranhadura do gato","bartonelose"],"144":["doença da arranhadura do gato","bartonelose"],"146":["anti-beta2 glicoproteína","B2GP1","anti-β2GPI","SAF","síndrome antifosfolípide","beta 2 GP1","anti beta 2 glicoproteina I"],"147":["anti-beta2 glicoproteína","B2GP1","anti-β2GPI","SAF","síndrome antifosfolípide","beta 2 GP1","anti beta 2 glicoproteina I"],"148":["B2M","beta2 microglobulina","beta 2 micro"],"149":["B2M","beta2 microglobulina","beta 2 micro"],"150":["glucuronidase","enzima intestinal"],"151":["BHCG","teste de gravidez","gravidez","exame de gravidez","teste de gravidez no sangue","beta-HCG quantitativo"],"152":["BHCG","teste de gravidez","gravidez","exame de gravidez","teste de gravidez no sangue"],"153":["HCO3","CO2 total","bicarbonato sérico"],"154":["bilirrubina total e frações","BT","BD","BI","bilirrubina direta","bilirrubina indireta","icterícia","bilirrubina"],"155":["deficiência de biotinidase","triagem neonatal"],"156":["paracoccidioidomicose","PCM","Paracoccidioides"],"157":["NT-proBNP","insuficiência cardíaca","ICC"],"158":["coqueluche","tosse comprida"],"159":["coqueluche","tosse comprida"],"160":["coqueluche","tosse comprida"],"161":["borreliose"],"162":["borreliose"],"163":["febre ondulante","febre de Malta","Brucella"],"164":["febre ondulante","febre de Malta","Brucella"],"165":["febre ondulante","febre de Malta","Brucella"],"166":["febre ondulante","febre de Malta","Brucella"],"167":["febre ondulante","febre de Malta","Brucella"],"168":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"169":["complemento","sistema complemento","angioedema hereditário","C1-INH","inibidor de C1 esterase","C1 inibidor","AEH"],"170":["complemento","sistema complemento","angioedema hereditário","C1-INH","inibidor de C1 esterase","AEH"],"171":["sistema complemento"],"172":["sistema complemento"],"173":["sistema complemento","fração C3 do complemento"],"174":["sistema complemento","fração C4 do complemento"],"175":["sistema complemento"],"176":["CA125","marcador tumoral de ovário","ovário","marcador tumoral","câncer de ovário"],"177":["CA15-3","marcador tumoral de mama","mama","marcador tumoral","câncer de mama"],"178":["CA19-9","marcador tumoral de pâncreas","pâncreas","marcador tumoral","trato digestivo"],"179":["marcador tumoral","trato digestivo"],"180":["trato digestivo"],"181":["CA72-4","marcador tumoral gástrico","estômago","marcador tumoral"],"182":["Cd"],"183":["Cd"],"184":["Ca","calcemia","cálcio total","Ca total"],"185":["Ca","calcemia","cálcio total","Ca total"],"186":["Ca","calcemia","cálcio total","Ca total"],"187":["Ca","calcemia","cálcio total","Ca total"],"188":["Ca iônico","cálcio ionizado","Ca++","cálcio livre"],"189":["tireoide","carcinoma medular de tireoide","CT"],"190":["litíase","pedra no rim","cálculo urinário","análise de cálculo","pedra"],"191":["calprotectina fecal","doença inflamatória intestinal","DII","Crohn","retocolite","inflamação intestinal"],"192":["polipose","câncer de cólon hereditário","polipose colônica"],"193":["candidíase","monília","sapinho","candidíase vaginal"],"194":["candidíase","monília","sapinho","candidíase vaginal"],"195":["candidíase","monília","sapinho","candidíase vaginal"],"196":["CTLF","CTFF","capacidade total de ligação do ferro","UIBC"],"197":["CTLF","CTFF","TIBC","capacidade total de ligação do ferro","UIBC"],"198":["Tegretol","nível sérico de carbamazepina","dosagem de medicamento","antiepiléptico"],"199":["COHb","monóxido de carbono","intoxicação por CO"],"200":["anticardiolipina","ACL","síndrome antifosfolípide","SAF","anticorpos antifosfolípides","anti-cardiolipina"],"201":["anticardiolipina","ACL","síndrome antifosfolípide","SAF","anticorpos antifosfolípides","anti-cardiolipina"],"202":["anticardiolipina","ACL","síndrome antifosfolípide","SAF","anticorpos antifosfolípides","anti-cardiolipina"],"203":["anticardiolipina","ACL","síndrome antifosfolípide","SAF","anticorpos antifosfolípides","anti-cardiolipina"],"204":["cariotipagem","cariótipo com banda G","cariótipo de sangue periférico","estudo cromossômico","cromossomos"],"205":["L-carnitina","carnitina total e livre"],"206":["adrenalina","noradrenalina","dopamina","feocromocitoma"],"207":["adrenalina","noradrenalina","dopamina","feocromocitoma"],"208":["parotidite","mumps","caxumba IgG IgM"],"209":["parotidite","mumps","caxumba IgG IgM"],"210":["linfócitos T","CD4","CD8","CD3","CD19","citometria de fluxo","imunofenotipagem de linfócitos","imunidade"],"211":["linfócitos T","CD4","CD8","CD3","CD19","citometria de fluxo","imunofenotipagem de linfócitos","imunidade","NK","células NK"],"212":["antígeno carcinoembrionário","carcinoembrionário","marcador tumoral","marcador tumoral de intestino","câncer colorretal"],"213":["lúpus"],"214":["doença de Wilson","Wilson","cobre"],"215":["corpos cetônicos","cetonas","cetona na urina","acetona na urina"],"216":["complemento hemolítico total","CH 50"],"217":["doença de Chagas","tripanossoma","Trypanosoma cruzi","barbeiro"],"218":["doença de Chagas","tripanossoma","Trypanosoma cruzi","barbeiro"],"219":["doença de Chagas","tripanossoma","Trypanosoma cruzi","barbeiro"],"220":["chicungunha","CHIKV","arbovirose"],"221":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível"],"222":["clamídia pneumoniae","pneumonia atípica"],"223":["clamídia pneumoniae","pneumonia atípica"],"224":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível"],"225":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível","clamídia e gonorreia","clamídia gonococo","infecções sexualmente transmissíveis","painel de DST","painel de IST"],"226":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível"],"227":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível"],"228":["clamídia","clamídia trachomatis","DST","IST","infecção sexualmente transmissível"],"229":["Pb","plumbemia","chumbo no sangue","intoxicação por chumbo","plumbo"],"230":["Pb","plumbemia","chumbo no sangue","intoxicação por chumbo","plumbo"],"232":["ciclosporina A","Sandimmune","nível sérico de ciclosporina","imunossupressor","dosagem de medicamento"],"233":["função renal","TFG"],"234":["neurocisticercose","teníase","cisticerco","Taenia solium"],"235":["neurocisticercose","teníase","cisticerco","Taenia solium"],"236":["aminoácidos","erros inatos do metabolismo","litíase renal","pedra no rim","cálculo renal"],"237":["citologia hormonal seriada","índice hormonal","índice cariopicnótico","hormonal vaginal","maturação vaginal"],"238":["citopatológico","citologia em meio líquido","citologia de líquidos"],"239":["citopatológico","citologia em meio líquido","citologia de líquidos","citologia líquida","Thin Prep","preventivo em meio líquido","papanicolau líquido","ThinPrep"],"240":["citopatológico","citologia em meio líquido","citologia de líquidos"],"241":["CMV","TORCH","citomegalovirus IgG IgM"],"242":["CMV","TORCH","citomegalovirus IgG IgM"],"243":["CMV","TORCH","citomegalovirus IgG IgM"],"244":["CMV","TORCH","citomegalovirus IgG IgM"],"245":["CMV","TORCH","citomegalovirus IgG IgM"],"246":["litíase renal","pedra no rim","cálculo renal"],"247":["clearance de creatinina","depuração de creatinina","DCE","depuração","TFG","função renal"],"248":["clearance de ureia","depuração de ureia"],"249":["cloreto","Cl","cloremia"],"250":["cloreto","Cl","cloremia"],"251":["cloreto","Cl","cloremia"],"252":["C. difficile","C. diff","Clostridioides difficile","colite pseudomembranosa","diarreia por antibiótico"],"253":["TP","TTPA","plaquetas","coagulação","INR"],"254":["TP","plaquetas","coagulação","INR"],"255":["Co"],"256":["Co"],"257":["Cu","cupremia","cobre sérico"],"258":["Cu","cupremia","cobre sérico"],"259":["pesquisa de cocaína","exame de drogas","crack"],"260":["CoQ10","ubiquinona","ubiquinol"],"261":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação","vWF","von Willebrand"],"262":["HDL-C","colesterol bom"],"263":["LDL-C","colesterol ruim"],"264":["CT","colesterol sérico"],"265":["VLDL-C"],"266":["ChE","pseudocolinesterase","colinesterase sérica","intoxicação por organofosforados","agrotóxico","inseticida"],"267":["ChE","pseudocolinesterase","colinesterase sérica","intoxicação por organofosforados","agrotóxico","inseticida"],"268":["teste de Coombs","antiglobulina humana","TAD","TAI","incompatibilidade Rh","teste de antiglobulina direto"],"269":["teste de Coombs","antiglobulina humana","TAD","TAI","incompatibilidade Rh","teste de antiglobulina indireto","PAI","pesquisa de anticorpos irregulares"],"270":["digestão de fezes","exame de fezes funcional","coprograma","coprograma funcional"],"271":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid"],"272":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid"],"273":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid"],"274":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid","teste rápido de antígeno","teste de farmácia covid","antígeno covid","teste rápido covid","covid antígeno"],"275":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid","RT-PCR covid","PCR covid","PCR COVID-19","swab covid","RT-PCR SARS-CoV-2","covid PCR"],"276":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid","anticorpos covid","IgG IgM covid","teste rápido de anticorpos covid"],"277":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid","anticorpos covid","IgG IgM covid","teste rápido de anticorpos covid"],"278":["COVID","COVID-19","SARS-CoV-2","corona","teste de covid","sorologia covid"],"279":["cortisol sérico","hormônio do estresse","cortisol basal","cortisol matinal","cortisol 8h","cortisol da manhã"],"280":["cortisol sérico","hormônio do estresse","cortisol basal","cortisol matinal","cortisol 8h","cortisol da manhã"],"281":["cortisol na saliva","cortisol noturno","ritmo circadiano de cortisol"],"282":["teste de supressão com dexametasona","teste da dexametasona","Cushing","dexa"],"283":["cortisol urinário","cortisol livre urinário","CLU","Cushing"],"284":["vírus Coxsackie","mão-pé-boca","enterovírus"],"285":["vírus Coxsackie","mão-pé-boca","enterovírus"],"286":["vírus Coxsackie","mão-pé-boca","enterovírus"],"287":["vírus Coxsackie","mão-pé-boca","enterovírus"],"288":["CK","CK total","creatinofosfoquinase","creatinoquinase","creatina quinase","creatina fosfoquinase","enzimas musculares"],"289":["CK total","creatinofosfoquinase","creatinoquinase","creatina quinase","creatina fosfoquinase","enzimas musculares"],"290":["CKMB","infarto","marcador cardíaco"],"291":["creatinina sérica","Cr","função renal","creatinina no sangue"],"292":["creatinina urinária","função renal"],"293":["creatinina urinária","função renal"],"294":["crioglobulina","crioglobulinemia","pesquisa de crioglobulinas"],"295":["erros inatos do metabolismo"],"296":["erros inatos do metabolismo"],"298":["Cr"],"299":["Cr","cromo sérico"],"300":["Cr","cromo sérico","CgA","tumor neuroendócrino"],"301":["criptococose","criptococo","tinta da China"],"302":["criptococose","criptococo","tinta da China"],"303":["coccídeos","parasita intestinal","criptosporidiose","diarreia parasitária","parasitas"],"304":["marcador ósseo","osteoporose","metabolismo ósseo","beta-crosslaps","reabsorção óssea","marcador de reabsorção óssea"],"305":["cultura de escarro","catarro","cultura de secreção respiratória"],"306":["cultura para tuberculose","cultura de BK","micobactérias","cultura de micobactéria","tuberculose"],"307":["coprocultura","cultura de fezes","cultura fezes com antibiograma","coprocultura com antibiograma"],"308":["cultura de fungos","micológico cultura","micose","cultura para fungos"],"309":["cultura de fungos","micológico cultura","micose","cultura para fungos"],"310":["gonorreia","gonococo","Neisseria gonorrhoeae","DST","IST","gonococcus"],"311":["cultura de secreção","cultura bacteriana","bacteriológico","swab","cultura com antibiograma","bacteriologia","cultura geral","secreção"],"312":["cultura de secreção","cultura bacteriana","bacteriológico","swab","cultura com antibiograma","bacteriologia","cultura geral","secreção"],"313":["GBS","estreptococo B","estreptococo do grupo B","EGB","Streptococcus agalactiae","swab vaginal e anal","estreptococos beta hemolítico grupo B","cultura GBS"],"314":["micoplasma","ureaplasma urealyticum","Mycoplasma hominis","DST","IST","cultura de micoplasma"],"315":["urocultura","cultura de urina","urocultura com antibiograma","ITU","infecção urinária","urocultura e antibiograma"],"316":["DD","trombose","embolia","TVP"],"317":["teste de D-xilose","absorção intestinal","má absorção"],"318":["dengue IgM","arbovirose"],"319":["dengue IgG","arbovirose"],"320":["arbovirose","teste rápido de dengue"],"321":["dengue IgG","dengue IgM","arbovirose","antígeno NS1","dengue antígeno"],"323":["lactato desidrogenase","desidrogenase lática"],"324":["lactato desidrogenase","desidrogenase lática"],"325":["pênfigo","anti-desmogleína","pênfigo vulgar","pênfigo foliáceo"],"326":["DHEA livre"],"327":["DHEA livre"],"328":["DHEA livre"],"329":["DHEA-S","DHEAS","SDHEA","sulfato de DHEA","sulfato de dehidroepiandrosterona"],"330":["DHEA-S","DHEAS","SDHEA","sulfato de DHEA","sulfato de dehidroepiandrosterona"],"331":["intolerância à histamina","histamina"],"332":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"333":["5-alfa-DHT","5 alfa dihidrotestosterona"],"334":["hemácias dismórficas","hematúria glomerular","pesquisa de dismorfismo"],"335":["teste de paternidade","exame de DNA","investigação de paternidade","paternidade na gestação","paternidade durante a gravidez","paternidade intrauterina","DNA fetal"],"336":["teste de paternidade","exame de DNA","investigação de paternidade","exame de DNA de paternidade","TRIO"],"337":["teste de paternidade","exame de DNA","investigação de paternidade","exame de DNA de paternidade","DUO"],"338":["teste de paternidade","exame de DNA","investigação de paternidade","exame de DNA de paternidade"],"339":["teste de paternidade","exame de DNA","investigação de paternidade","exame de DNA de paternidade"],"340":["teste de paternidade","exame de DNA","investigação de paternidade","exame de DNA de paternidade"],"341":["investigação de parentesco","teste de parentesco","parentesco","tios","reconstituição de paternidade","irmãos","DNA parentesco"],"342":["investigação de parentesco","teste de parentesco","parentesco","tios","reconstituição de paternidade","irmãos","DNA parentesco"],"343":["investigação de parentesco","teste de parentesco","parentesco","avós","reconstituição de paternidade","irmãos","DNA parentesco"],"344":["investigação de parentesco","teste de parentesco","parentesco","avós","reconstituição de paternidade","irmãos","DNA parentesco"],"345":["investigação de parentesco","teste de parentesco","parentesco","avós","tios","reconstituição de paternidade","irmãos","DNA parentesco"],"346":["investigação de parentesco","teste de parentesco","parentesco","avós","tios","reconstituição de paternidade","irmãos","DNA parentesco"],"347":["investigação de parentesco","teste de parentesco","parentesco","avós","reconstituição de paternidade","irmãos","DNA parentesco"],"348":["investigação de parentesco","teste de parentesco","parentesco","avós","tios","reconstituição de paternidade","irmãos","DNA parentesco"],"349":["fragmentação do DNA espermático","SCSA","TUNEL","fragmentação de DNA","fertilidade masculina","infertilidade masculina"],"350":["células falciformes","teste de falcização","falcização","anemia falciforme","HbS"],"351":["urina tipo 1","urina I","urinálise","exame de urina","sumário de urina","parcial de urina","urina tipo I","uro","elementos anormais e sedimento","urina 1","exame comum de urina","urina simples","exame de urina rotina"],"352":["escabiose","pediculose","sarcoptes"],"353":["elastase fecal","insuficiência pancreática","pâncreas"],"354":["ELFO de hemoglobina","hemoglobinopatias","anemia falciforme","talassemia","hemoglobina S","HbS","HbA2","HbF"],"355":["proteinograma","ELFO","eletroforese de proteínas séricas","EPS","eletroforese proteica","proteinograma eletroforético","gamopatia","mieloma","ELFO proteínas"],"356":["proteinograma urinário","ELFO de urina","proteínas na urina"],"357":["ACE","sarcoidose"],"358":["EBV","vírus Epstein-Barr","mononucleose","EBV VCA","Epstein Barr IgG IgM"],"359":["EBV","vírus Epstein-Barr","mononucleose","EBV VCA","Epstein Barr IgG IgM"],"360":["EBV","vírus Epstein-Barr","mononucleose","EBV VCA","Epstein Barr IgG IgM"],"361":["EBV","vírus Epstein-Barr","mononucleose","EBV VCA","Epstein Barr IgG IgM"],"362":["cisto hidático","equinococose","Echinococcus"],"363":["série vermelha","hemácias","glóbulos vermelhos","hemograma parcial","anemia"],"364":["EPO","eritropoetina"],"365":["EIM","triagem metabólica"],"366":["espermiograma","análise seminal","exame de sêmen","sêmen","esperma","espermograma completo","contagem de espermatozoides","fertilidade masculina","análise de sêmen","seminograma","exame do esperma","espermatozoides"],"367":["xistose","barriga d água","Schistosoma","xistosomose"],"368":["xistose","barriga d água","Schistosoma","xistosomose"],"369":["estrogênio","17-beta estradiol","estradiol sérico"],"370":["estrogênio","17-beta estradiol","estradiol sérico"],"371":["estrogênio estriol"],"372":["estrogênio estriol"],"373":["estrogênio estrona"],"374":["estrogênio estrona"],"375":["apolipoproteína E","doença de Alzheimer","genotipagem APOE"],"376":["álcool","alcoolemia","dosagem de álcool","etilômetro","teste de álcool no sangue","álcool etílico","etanol no sangue","bafômetro"],"377":["álcool","alcoolemia","dosagem de álcool","etilômetro","teste de álcool no sangue","álcool etílico","etanol no sangue","bafômetro","solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"378":["exame toxicológico de larga janela","exame de drogas","toxicológico para motorista","CNH categoria C D E","antidoping","exame antidoping","janela de detecção","toxicológico de cabelo","teste de drogas","exame para caminhoneiro","exame de drogas trabalhista","exame toxicológico admissional","lei 13.103"],"379":["toxicológico CNH","exame toxicológico de larga janela","exame de drogas","toxicológico para motorista","CNH categoria C D E","antidoping","exame antidoping","toxicológico CLT","janela de detecção","toxicológico de cabelo","teste de drogas","exame para caminhoneiro"],"380":["toxicológico CNH","exame toxicológico de larga janela","exame de drogas","toxicológico para motorista","CNH categoria C D E","antidoping","exame antidoping","toxicológico CLT","janela de detecção","toxicológico de cabelo","teste de drogas","exame para caminhoneiro"],"381":["toxicológico CNH","exame toxicológico de larga janela","exame de drogas","toxicológico para motorista","CNH categoria C D E","antidoping","exame antidoping","toxicológico CLT","exame toxicológico cabelo","janela de detecção","toxicológico de cabelo","teste de drogas","exame para caminhoneiro"],"382":["fator antinúcleo","anticorpos antinucleares","ANA","FAN HEp-2","antinuclear","fator antinuclear","FAN em células Hep-2","lúpus","FAN HEP2"],"383":["fator antinúcleo","anticorpos antinucleares","ANA","FAN HEp-2","antinuclear","fator antinuclear","FAN em células Hep-2","lúpus","FAN HEP2"],"384":["TNF-alfa","fator de necrose tumoral"],"385":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação","vWF"],"386":["artrite reumatoide","Waaler Rose","AR"],"387":["FR","artrite reumatoide","Waaler Rose","AR","látex","FR látex"],"388":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação"],"389":["trombofilia","trombofilia hereditária","mutação trombofilia","mutação do fator V","fator 5 Leiden"],"390":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação","hemofilia A"],"391":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação","hemofilia B"],"392":["grupo sanguíneo","tipo sanguíneo","ABO","ABO/Rh","tipo de sangue","tipagem ABO","classificação sanguínea"],"393":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação"],"394":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação"],"395":["fator de coagulação","hemofilia","doença de von Willebrand","coagulação","distúrbio de coagulação"],"396":["yellow fever","vacina febre amarela","imunidade febre amarela","arbovirose"],"397":["fenilcetonúria"],"398":["PKU","fenilcetonúria"],"399":["Hidantal","hidantoína","nível sérico de fenitoína","dosagem de medicamento","antiepiléptico"],"400":["Gardenal","nível sérico de fenobarbital","dosagem de medicamento","antiepiléptico"],"401":["exposição ocupacional","monitoramento biológico","NR-7","PCMSO"],"402":["imunofenotipagem","citometria de fluxo","leucemia","linfoma"],"403":["fenotipagem Rh"],"404":["ferro estocado","reserva de ferro","ferro de depósito","anemia ferropriva","ferro"],"405":["ferro estocado","reserva de ferro","ferro de depósito","anemia ferropriva","ferro"],"406":["sideremia","ferro no sangue","Fe","anemia ferropriva"],"407":["sideremia","ferro no sangue","Fe","anemia ferropriva"],"408":["fator I","fator 1","coagulação"],"409":["fibronectina fetal","parto prematuro","fibronectina fetal fvaginal"],"410":["elefantíase","filariose linfática","Wuchereria bancrofti"],"411":["FISH BCR/ABL","cromossomo Philadelphia","leucemia mieloide crônica","LMC","t(9"],"412":["fluorose","fluoreto urinário"],"413":["fluorose","fluoreto urinário"],"414":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"415":["FAP","próstata"],"416":["FA total"],"417":["FAL","FA","ALP","ALK","fosfatase alcalina total","enzimas hepáticas","colestase"],"418":["anticorpos antifosfolípides","SAF","síndrome antifosfolípide"],"419":["lípides"],"420":["P","fosfato","fósforo inorgânico","fosfatemia","PO4"],"421":["P","fosfato","fósforo inorgânico","fosfatemia","PO4"],"422":["P","fosfato","fósforo inorgânico","fosfatemia","PO4"],"423":["albumina glicada","glicemia média 2 a 3 semanas","diabetes"],"424":["frutose seminal","frutose no sêmen","vesículas seminais"],"425":["sífilis","teste confirmatório de sífilis","confirmatório sífilis","treponema","anticorpos treponêmicos"],"426":["sífilis","teste confirmatório de sífilis","confirmatório sífilis","treponema","anticorpos treponêmicos"],"427":["sífilis","teste confirmatório de sífilis","confirmatório sífilis","treponema","anticorpos treponêmicos"],"428":["sífilis","teste confirmatório de sífilis","confirmatório sífilis","treponema","anticorpos treponêmicos"],"429":["gama GT","gama glutamiltransferase","γGT","GGTP","enzimas hepáticas"],"430":["gasometria arterial","pH sanguíneo","equilíbrio ácido-base","gaso","gasimetria","pO2","pCO2"],"431":["gastrina sérica","Zollinger-Ellison"],"432":["teste genético","nutrigenética","DNA ancestralidade","genética","nutrição genética"],"433":["teste genético","nutrigenética","DNA ancestralidade","genética","nutrição genética"],"434":["teste genético","nutrigenética","DNA ancestralidade","genética","nutrição genética"],"436":["glicemia","glicemia de jejum","glicose em jejum","açúcar no sangue","glicemia jejum","diabetes"],"437":["glicose do líquido ascítico","ascite"],"438":["glicemia pós-prandial","glicemia pós refeição","glicemia 2 horas","PP"],"439":["glicosúria","açúcar na urina","glicose urinária"],"440":["glicosúria","açúcar na urina","glicose urinária"],"441":["G-6-PD","deficiência de G6PD","favismo"],"442":["glucagon sérico","hormônio hiperglicemiante"],"443":["GSH","estresse oxidativo","antioxidante"],"444":["GSH","estresse oxidativo","antioxidante"],"445":["teste do GnRH","teste de estímulo com LHRH","puberdade precoce"],"446":["pesquisa de gordura fecal","esteatorreia","Sudan","gordura fecal"],"447":["pesquisa de plasmódio","malária","gota espessa de sangue","plasmódio"],"448":["coloração de Gram","bacterioscopia","pesquisa bacterioscópica"],"449":["hemólise","anemia hemolítica"],"450":["H. pylori","HP","bactéria do estômago","sorologia H. pylori"],"451":["H. pylori","HP","bactéria do estômago","sorologia H. pylori"],"452":["H. pylori fezes","HP fezes","bactéria do estômago","antígeno fecal de H. pylori","H pylori antigeno"],"453":["eritrócitos","glóbulos vermelhos","contagem de hemácias"],"454":["Ht","HCT","volume globular","VG"],"456":["HFE","ferro em excesso","sobrecarga de ferro","mutação HFE"],"457":["ferro em excesso","sobrecarga de ferro","mutação HFE"],"458":["cultura de sangue","sepse","septicemia","bacteremia"],"459":["cultura de sangue","sepse","septicemia","bacteremia"],"460":["cultura de sangue","sepse","septicemia","bacteremia"],"461":["Hb","Hgb","hemoglobina total","anemia"],"462":["HbA1c","A1C","HB glicosilada","glico-hemoglobina","hemoglobina glicosilada","glicohemoglobina","HbA1","diabetes"],"463":["HbA1c","A1C","HB glicosilada","glico-hemoglobina","hemoglobina glicosilada","glicohemoglobina","HbA1","diabetes"],"464":["sangue completo","CBC","exame de sangue","hemograma com plaquetas","série vermelha","série branca"],"465":["sangue completo","CBC","exame de sangue","hemograma com plaquetas","série vermelha","série branca"],"466":["sangue completo","CBC","exame de sangue","hemograma com plaquetas","série vermelha","série branca"],"467":["HAV","anti-HAV","vírus da hepatite A","Anti-HAV IgM","Anti-HAV IgG"],"468":["HAV","anti-HAV","vírus da hepatite A","Anti-HAV IgM","Anti-HAV IgG"],"469":["HAV","anti-HAV","vírus da hepatite A","Anti-HAV IgM","Anti-HAV IgG"],"470":["HBV","vírus da hepatite B","HBV DNA","PCR hepatite B","HBV PCR"],"471":["HBV","vírus da hepatite B","antígeno e","AgHBe"],"472":["HBV","vírus da hepatite B","antígeno Austrália","antígeno de superfície","AgHBs","antígeno de superfície da hepatite B"],"473":["HBV","vírus da hepatite B","antígeno Austrália","antígeno de superfície","AgHBs","antígeno de superfície da hepatite B"],"474":["HBV","vírus da hepatite B","core","anticorpo core"],"475":["HBV","vírus da hepatite B","core","anticorpo core"],"476":["HBV","vírus da hepatite B","anticorpo e"],"477":["HBV","vírus da hepatite B","anticorpo de superfície","imunidade hepatite B","vacina hepatite B"],"478":["HBV","vírus da hepatite B","anticorpo de superfície","imunidade hepatite B","vacina hepatite B"],"479":["HBV","vírus da hepatite B","HBV DNA","carga viral hepatite B","HBV PCR"],"480":["vírus da hepatite C","anticorpo hepatite C","sorologia hepatite C","Elisa hepatite C"],"481":["vírus da hepatite C","anticorpo hepatite C","sorologia hepatite C","Elisa hepatite C"],"482":["HCV","vírus da hepatite C","HCV RNA","carga viral hepatite C","HCV PCR"],"483":["HCV","vírus da hepatite C","genótipo HCV","genótipo hepatite C","genotipagem do HCV"],"484":["delta","vírus da hepatite D","hepatite delta"],"485":["HDV","delta","vírus da hepatite D","hepatite delta"],"486":["HEV","vírus da hepatite E"],"487":["HEV","vírus da hepatite E"],"488":["pesquisa de herpes","HSV","citodiagnóstico de herpes"],"489":["HSV","herpes simples","herpes simplex 1 e 2","herpes genital","herpes labial","TORCH","HSV 1 e 2"],"490":["HSV","herpes simples","herpes simplex 1 e 2","herpes genital","herpes labial","TORCH","HSV 1 e 2"],"491":["HSV","herpes simples","herpes simplex 1 e 2","herpes genital","herpes labial","TORCH","HSV 1 e 2"],"492":["HSV","herpes simples","herpes simplex 1 e 2","herpes genital","herpes labial","TORCH","HSV 1 e 2"],"493":["cobreiro","varicela zóster","VZV","catapora"],"494":["cobreiro","varicela zóster","VZV","catapora"],"495":["Tay-Sachs","hexosaminidase A"],"496":["colágeno","marcador ósseo"],"497":["intolerância à histamina"],"498":["intolerância à histamina"],"499":["histoplasmose"],"500":["AIDS","SIDA","anti-HIV","teste de HIV","HIV 1 e 2","sorologia HIV","Elisa HIV","teste rápido HIV","HIV 1/2","HIV Ag/Ac","carga viral do HIV","CV HIV","quantificação de HIV"],"501":["AIDS","SIDA","anti-HIV","teste de HIV","HIV 1 e 2","sorologia HIV","Elisa HIV","teste rápido HIV","HIV Ag/Ac","anti-HIV rápido"],"502":["AIDS","SIDA","anti-HIV","teste de HIV","HIV 1 e 2","sorologia HIV","Elisa HIV","teste rápido HIV","HIV Ag/Ac"],"503":["AIDS","SIDA","anti-HIV","teste de HIV","HIV 1 e 2","sorologia HIV","Elisa HIV","teste rápido HIV","HIV Ag/Ac","WB HIV","confirmatório HIV"],"504":["espondilite anquilosante","antígeno HLA-B27","espondiloartrite","tipagem HLA","histocompatibilidade","transplante"],"505":["tipagem HLA","histocompatibilidade","transplante"],"506":["doença celíaca","celíaca","predisposição genética doença celíaca","glúten","tipagem HLA","histocompatibilidade","transplante"],"507":["tipagem HLA","histocompatibilidade","transplante"],"508":["tipagem HLA","histocompatibilidade","transplante"],"509":["homocistinemia","risco cardiovascular"],"510":["AMH","HAM","hormônio antimülleriano","reserva ovariana","fertilidade"],"511":["GH","hormônio do crescimento","somatotrofina","hormônio de crescimento"],"512":["GH","hormônio do crescimento","somatotrofina","hormônio de crescimento"],"513":["GH","hormônio do crescimento","somatotrofina","hormônio de crescimento"],"514":["fertilidade","menopausa"],"515":["fertilidade","menopausa"],"516":["ovulação","fertilidade"],"517":["ovulação","fertilidade"],"518":["papilomavírus","papiloma vírus humano","papilomavírus humano","verruga genital","condiloma","câncer de colo do útero"],"519":["papilomavírus","papiloma vírus humano","papilomavírus humano","verruga genital","condiloma","câncer de colo do útero","HPV DNA"],"520":["papilomavírus","papiloma vírus humano","papilomavírus humano","verruga genital","condiloma","câncer de colo do útero"],"521":["papilomavírus","papiloma vírus humano","papilomavírus humano","verruga genital","condiloma","câncer de colo do útero","genotipagem de HPV","tipagem HPV","HPV 16 e 18","HPV genótipos"],"522":["papilomavírus","papiloma vírus humano","papilomavírus humano","verruga genital","condiloma","câncer de colo do útero","tipagem HPV","HPV 16 e 18","HPV genótipos"],"523":["HTLV 1 e 2","vírus linfotrópico de células T humanas"],"524":["HTLV 1 e 2","vírus linfotrópico de células T humanas"],"525":["IgA sérica"],"526":["IgA sérica"],"527":["IgA salivar","IgA na saliva"],"529":["IgG sérica"],"530":["IgE total","alergia","IgE sérica","imunoglobulina E total","atopia"],"531":["IgE total","alergia","IgE sérica","imunoglobulina E total","atopia"],"532":["IgM sérica"],"533":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"534":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"535":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"536":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"537":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"538":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"539":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"540":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"541":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"542":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"543":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"544":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"545":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"546":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"547":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"548":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"549":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a medicamentos","alergia a remédio","alergia medicamentosa","hipersensibilidade a drogas"],"550":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a ácaros","poeira","alergia respiratória","rinite alérgica","asma"],"551":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a ácaros","poeira","alergia respiratória","rinite alérgica","asma"],"552":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a ácaros","poeira","alergia respiratória","rinite alérgica","asma"],"553":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a ácaros","poeira","alergia respiratória","rinite alérgica","asma"],"554":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a ácaros","poeira","alergia respiratória","rinite alérgica","asma"],"555":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"556":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"557":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"558":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"559":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"560":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"561":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"562":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"563":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"564":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"565":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"566":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"567":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"568":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a animais","pelo de animal","caspa de animal","alergia respiratória","rinite alérgica","asma"],"569":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"570":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"571":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"572":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"573":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"574":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"575":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"576":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"577":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"578":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"579":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"580":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"581":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"582":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"583":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"584":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"585":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"586":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"587":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"588":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"589":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"590":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"591":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"592":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"593":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"594":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"595":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"596":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"597":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"598":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"599":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"600":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"601":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"602":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"603":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"604":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"605":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"606":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"607":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"608":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"609":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"610":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"611":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"612":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"613":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"614":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"615":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"616":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"617":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia alimentar","alérgeno alimentar","alergia a alimento"],"618":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a pólen","polinose","rinite alérgica","pólen","febre do feno"],"619":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a pólen","polinose","rinite alérgica","pólen","febre do feno"],"620":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"621":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"622":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"623":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"624":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"625":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"626":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"627":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a picada de inseto","alergia a veneno de inseto","alergia a insetos"],"628":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"629":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"630":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"631":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a fungos","mofo","bolor","alergia respiratória"],"632":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a fungos","mofo","bolor","alergia respiratória"],"633":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a fungos","mofo","bolor","alergia respiratória"],"634":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a fungos","mofo","bolor","alergia respiratória"],"635":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue"],"636":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a pólen","polinose","rinite alérgica","pólen","febre do feno"],"637":["IgE específica","RAST","alergia","teste de alergia","ImmunoCAP","alérgenos","painel de alergia","alergia sanguínea","teste alérgico no sangue","alergia a pólen","polinose","rinite alérgica","pólen","febre do feno"],"638":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"639":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"640":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"641":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"642":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"643":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"644":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"645":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"646":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"647":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"648":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"649":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"650":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"651":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"652":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"653":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"654":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"655":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"656":["painel de alergia","painel de alérgenos","teste de alergia","alergia","RAST","painel alérgico","ImmunoCAP"],"657":["IGF1","fator de crescimento insulínico"],"658":["IGFBP3","proteína ligadora de IGF"],"659":["IFE","mieloma","gamopatia monoclonal","componente M"],"660":["IFE","mieloma","gamopatia monoclonal","componente M"],"661":["imunoglobulinas séricas","Ig","imunoglobulina","proteinograma imunológico"],"662":["subclasses de IgG","IgG1 IgG2 IgG3 IgG4"],"663":["doença relacionada ao IgG4"],"664":["IHQ","IHC","imunohistoquímica","marcadores imuno-histoquímicos"],"665":["IHQ","IHC","imunohistoquímica","marcadores imuno-histoquímicos"],"666":["IHQ","IHC","imunohistoquímica","marcadores imuno-histoquímicos"],"667":["IHQ","IHC","imunohistoquímica","marcadores imuno-histoquímicos"],"668":["teste de disbiose","indicanúria","flora intestinal"],"669":["TFG","taxa de filtração glomerular","eGFR","ritmo de filtração glomerular","RFG","função renal"],"670":["resistência à insulina","resistência insulínica"],"671":["icterícia","bilirrubina"],"672":["IST","saturação de transferrina","sat. transferrina","índice de saturação de transferrina"],"673":["gripe","flu","H1N1","gripe A","PCR gripe"],"674":["PAI1","inibidor do ativador do plasminogênio","fibrinólise","trombofilia"],"675":["reserva ovariana","fertilidade"],"676":["reserva ovariana","fertilidade"],"677":["insulinemia","insulina basal","insulina em jejum","diabetes"],"678":["insulinemia","insulina basal","insulina em jejum","diabetes"],"679":["insulinemia","insulina basal","insulina em jejum","diabetes"],"680":["insulinemia","insulina basal","insulina em jejum","diabetes"],"681":["insulinemia","insulina basal","insulina em jejum","diabetes"],"682":["IFN gama","IFN-γ","interferon gama"],"683":["tuberculose latente","interferon gama","teste de tuberculose","QFT","Quantiferon TB","ILTB"],"684":["IL","citocinas","IL-6","IL-10","inflamação"],"685":["IL","citocinas","IL-6","IL-10","inflamação"],"686":["teste de intolerância alimentar","IgG alimentar","intolerância a alimentos","sensibilidade alimentar","painel de intolerância alimentar","intolerância alimentar IgG"],"687":["iodúria","iodo urinário"],"688":["teste do pezinho","tripsina imunorreativa","triagem neonatal","mucoviscidose"],"689":["coccídeos","parasita intestinal","criptosporidiose","diarreia parasitária","parasitas"],"690":["Lamictal","nível sérico de lamotrigina","dosagem de medicamento","antiepiléptico"],"691":["calazar","leishmaniose visceral","leishmaniose","leishmaniose cutânea"],"692":["calazar","leishmaniose visceral","leishmaniose","leishmaniose cutânea"],"693":["calazar","leishmaniose visceral","leishmaniose","leishmaniose cutânea"],"694":["calazar","leishmaniose visceral","leishmaniose","leishmaniose cutânea"],"695":["hormônio da saciedade","obesidade","leptina sérica"],"696":["doença de Weil","Leptospira"],"697":["doença de Weil","Leptospira"],"698":["pesquisa de leucócitos nas fezes","leucócitos fecais","PMN fecal"],"699":["série branca","leucócitos","glóbulos brancos","contagem de leucócitos","hemograma parcial"],"700":["Candida","fungos","candidíase"],"701":["Keppra","nível sérico de levetiracetam","dosagem de medicamento","antiepiléptico"],"702":["CD8","CD3","CD19","citometria de fluxo","imunofenotipagem de linfócitos","imunidade","contagem de CD4","HIV"],"703":["lipase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"704":["lipase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"705":["colesterol total e frações","colesterol e frações","perfil de lipídios","colesterol","HDL","LDL","triglicérides"],"706":["risco cardiovascular"],"707":["risco cardiovascular"],"708":["paracentese","ascite","líquido abdominal","líquido peritoneal"],"709":["derrame pleural","toracocentese","líquido da pleura"],"710":["LCR","líquido cefalorraquidiano","líquido cerebroespinhal","punção lombar","líquido espinhal","líquido cefalorraquiano"],"711":["Li","litemia","lítio sérico","Carbolitium","nível sérico de lítio","dosagem de medicamento"],"712":["lipídeos totais","lipídios totais","gorduras totais"],"713":["macroprolactinemia","PRL big","prolactina macro"],"714":["Mg","magnesemia","Mg sérico"],"715":["Mg","magnesemia","Mg sérico"],"716":["Mg","magnesemia","Mg sérico"],"717":["Mg","magnesemia","Mg sérico"],"718":["Mg","magnesemia","Mg sérico"],"719":["paludismo","plasmódio","Plasmodium","impaludismo"],"720":["MDA","estresse oxidativo","peroxidação lipídica"],"721":["Mn"],"722":["Mn"],"723":["Mn"],"724":["marcador tumoral de mama","mama","marcador tumoral"],"725":["hormônio do sono","melatonina sérica","sono"],"726":["Hg","mercúrio no sangue","mercurialismo","intoxicação por mercúrio"],"727":["Hg","mercúrio no sangue","mercurialismo","intoxicação por mercúrio"],"728":["Hg","mercúrio no sangue","mercurialismo","intoxicação por mercúrio"],"729":["MetHb","meta-hemoglobina"],"730":["metanefrina","normetanefrina","feocromocitoma","catecolaminas"],"731":["metanefrina","normetanefrina","feocromocitoma","catecolaminas"],"732":["metanefrina","normetanefrina","feocromocitoma","catecolaminas"],"733":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"736":["pesquisa de fungos","exame micológico","micose","fungos","raspado de pele","unha","onicomicose","micose de unha","micose de pele"],"737":["microalbumina","albuminúria","MAU","relação albumina/creatinina","RAC","microalbumina urinária","nefropatia diabética"],"738":["microalbumina","albuminúria","MAU","relação albumina/creatinina","RAC","microalbumina urinária","nefropatia diabética"],"739":["microbiota intestinal","flora intestinal","teste do microbioma","microbiota","16S","intestino","bactérias do intestino"],"740":["coccídeos","parasita intestinal","criptosporidiose","diarreia parasitária","parasitas"],"741":["aspirado de medula óssea","punção medular","medula óssea","biópsia de medula"],"742":["marcador cardíaco","infarto","rabdomiólise"],"743":["Mo"],"744":["mono","mononucleose infecciosa","febre glandular","Paul-Bunnell"],"745":["morfologia espermática","teste de Kruger","espermograma morfológico","morfologia de espermatozoides"],"746":["teste pós-coito","Sims-Huhner","análise do muco cervical","muco do colo do útero","fertilidade"],"747":["proteínas de fase aguda"],"748":["metilenotetrahidrofolato redutase","trombofilia","homocisteína genética"],"749":["BRCA","câncer de mama hereditário","risco hereditário de câncer de mama e ovário","mutação BRCA"],"750":["JAK2 V617F","policitemia vera","mielofibrose","trombocitemia"],"751":["corea de Huntington"],"752":["C677T","A1298C","trombofilia","homocisteína genética"],"753":["trombofilia","trombofilia hereditária","mutação trombofilia","G20210A","gene da protrombina","mutação da protrombina"],"754":["trombofilia","trombofilia hereditária","mutação trombofilia","G20210A","gene da protrombina","mutação da protrombina"],"755":["hanseníase","lepra","PCR hanseníase","mal de Hansen","bacilo de Hansen"],"756":["hanseníase","lepra","PCR hanseníase","mal de Hansen","bacilo de Hansen"],"757":["GeneXpert","TRM-TB","Xpert","PCR tuberculose","teste molecular tuberculose","tuberculose","BK PCR","Xpert MTB/RIF"],"758":["micoplasma pneumoniae","pneumonia atípica"],"759":["micoplasma pneumoniae","pneumonia atípica"],"762":["gonorreia","gonococo","DST","IST","gonococcus"],"763":["gonorreia","gonococo","DST","IST","gonococcus"],"764":["meningococo","meningite meningocócica","Neisseria meningitidis"],"765":["DNA fetal livre","Panorama","Materni T21","síndrome de Down","trissomia 21","rastreamento cromossômico","DNA fetal","sexo do bebê"],"766":["Ni"],"767":["Ni"],"768":["oxitocina","hormônio do amor"],"769":["EPA","DHA","ácidos graxos ômega 3","índice de ômega 3"],"770":["febre oropouche","arbovirose"],"771":["exposição ocupacional","monitoramento biológico","NR-7","PCMSO"],"772":["marcador ósseo","osteoporose","metabolismo ósseo"],"773":["litíase renal","pedra no rim","cálculo renal"],"774":["Trileptal","nível sérico de oxcarbazepina","dosagem de medicamento","antiepiléptico"],"775":["enterobíase","oxiurose","pesquisa de oxiúros","fita adesiva","Graham","oxiúro","verme de bunda"],"777":["punção aspirativa por agulha fina","punção de nódulo","citologia aspirativa","PAAF de tireoide","biópsia por agulha fina","PAAF tireoide"],"778":["IST","clamídia e gonorreia","clamídia gonococo","infecções sexualmente transmissíveis","painel de DST","painel de IST"],"779":["IST","clamídia e gonorreia","clamídia gonococo","infecções sexualmente transmissíveis","painel de DST","painel de IST"],"780":["ICQ"],"781":["vírus respiratórios","PCR respiratório","gripe","covid","VSR","painel viral"],"782":["genética da obesidade","obesidade genética"],"783":["painel de câncer","oncogenética","sequenciamento tumoral","NGS tumoral","câncer"],"784":["EPF","exame parasitológico de fezes","protoparasitológico","PPF","exame de fezes","coproparasitológico","parasitas","vermes","verminose","ovos e cistos","exame de parasitas"],"785":["paratormônio intacto","paratireoide","PTHi","PTH intacto","hormônio da paratireoide"],"786":["parvovírus B19","quinta doença","eritema infeccioso","parvovírus humano"],"787":["papanicolau","colpocitologia","citopatológico","citologia oncótica","preventivo de câncer de colo do útero","exame preventivo","preventivo ginecológico","Pap smear","colo do útero","CP","citologia de colo de útero","papa nicolau"],"788":["papanicolau","preventivo","colpocitologia","citopatológico","citologia oncótica","preventivo de câncer de colo do útero","exame preventivo","preventivo ginecológico","Pap smear","colo do útero","CP","citologia de colo de útero","papa nicolau"],"789":["CRP","PCR quantitativa","inflamação"],"790":["exposição ocupacional","monitoramento biológico","NR-7","PCMSO"],"791":["C peptide","diabetes"],"792":["painel alérgico","alergia","teste alérgico","alérgenos inalantes e alimentares","perfil de alergia","rinite","asma","alergia respiratória"],"793":["pH fecal","pH vaginal","pH urinário"],"794":["PK","anemia hemolítica","deficiência de piruvato quinase"],"795":["plaquetograma","trombócitos","contagem de plaquetas"],"796":["Streptococcus pneumoniae","pneumococo","imunidade pneumococo","vacina pneumocócica"],"797":["Streptococcus pneumoniae","pneumococo","imunidade pneumococo","vacina pneumocócica"],"798":["trombofilia","trombofilia hereditária","mutação trombofilia","PAI1"],"799":["K","calemia","potássio sérico","potassemia"],"800":["K","calemia","potássio sérico","potassemia"],"801":["K","calemia","potássio sérico","potassemia"],"802":["BNP","NT-proBNP","peptídeo natriurético","insuficiência cardíaca","ICC","N-terminal pró BNP"],"803":["procalcitonina","PCT","sepse","infecção bacteriana"],"804":["P4","progesterona sérica","ovulação"],"805":["P4","progesterona sérica","ovulação"],"806":["PRL","prolactina sérica","hiperprolactinemia"],"807":["PRL","prolactina sérica","hiperprolactinemia"],"808":["prostaglandinas","PGE2","inflamação"],"809":["prostaglandinas","PGE2","inflamação"],"810":["prostaglandinas","PGE2","inflamação"],"811":["mieloma"],"812":["trombofilia","coagulação"],"813":["trombofilia","coagulação"],"814":["trombofilia","coagulação","PCR ultrassensível","PCR-us","hs-CRP","risco cardiovascular"],"815":["trombofilia","coagulação","RPC","relação proteína/creatinina","UPCR","RPCU"],"816":["trombofilia","coagulação"],"817":["trombofilia","coagulação"],"818":["trombofilia","coagulação"],"819":["PT","proteínas séricas"],"820":["albumina e globulinas","relação albumina/globulina","A/G"],"821":["albumina e globulinas","relação albumina/globulina","A/G"],"822":["proteína na urina","proteínas urinárias","proteína urinária"],"823":["proteína na urina","proteínas urinárias","proteína urinária"],"824":["proteína na urina","proteínas urinárias","proteína urinária","proteinúria de 24 horas","proteinúria 24h","proteína na urina de 24 horas"],"825":["prova de fragilidade capilar","teste do torniquete","dengue","fragilidade capilar"],"826":["antígeno prostático específico","próstata","antígeno prostático","câncer de próstata"],"827":["PSA total e livre","relação PSA livre/total","próstata","antígeno prostático específico","câncer de próstata"],"828":["PSA total e livre","relação PSA livre/total","próstata","antígeno prostático específico","câncer de próstata"],"829":["anticorpos antirrábicos","vacina da raiva","imunidade raiva","titulação de raiva"],"830":["função renal"],"831":["renina plasmática","atividade de renina plasmática","ARP","ARP/aldosterona"],"832":["atividade de renina plasmática","ARP","ARP/aldosterona"],"833":["retics","contagem de reticulócitos"],"834":["coagulação"],"835":["febre maculosa","riquétsia","febre maculosa brasileira","carrapato-estrela"],"836":["febre maculosa","riquétsia","febre maculosa brasileira","carrapato-estrela"],"837":["diarreia viral","gastroenterite viral"],"838":["TORCH","sarampo alemão","rubéola IgM"],"839":["TORCH","sarampo alemão","rubéola IgG"],"840":["TORCH","sarampo alemão","rubéola IgM"],"841":["ASCA","anti-Saccharomyces","Crohn","doença de Crohn"],"842":["pesquisa de sangue oculto nas fezes","PSOF","hemorragia oculta","sangue nas fezes","sangue oculto fecal"],"843":["measles","sarampo IgG IgM","imunidade sarampo"],"844":["measles","sarampo IgG IgM","imunidade sarampo"],"845":["globulina carreadora de hormônios sexuais"],"846":["globulina carreadora de hormônios sexuais"],"847":["Se","selênio sérico"],"848":["5-HT","5-hidroxitriptamina","serotonina sérica","hormônio da felicidade"],"849":["Zoloft","nível sérico de sertralina","dosagem de medicamento","antidepressivo"],"850":["sexo do bebê","descobrir o sexo do bebê","sexo fetal","teste do sexo","sexo do feto","DNA fetal no sangue materno"],"852":["natremia","sódio sérico"],"853":["natremia","sódio sérico"],"854":["Na","natremia","sódio sérico"],"856":["linfócitos T","CD19","citometria de fluxo","imunofenotipagem de linfócitos","imunidade"],"857":["açúcares redutores","pesquisa de substâncias redutoras","intolerância a açúcar"],"858":["triiodotironina","tireoide"],"859":["triiodotironina","tireoide"],"860":["T3L","FT3","triiodotironina livre","tireoide"],"861":["T3L","FT3","triiodotironina livre","tireoide"],"862":["rT3","T3r","tireoide"],"863":["tiroxina","tiroxina total","tireoide"],"864":["tiroxina","tiroxina total","tireoide"],"865":["T4L","FT4","tiroxina livre","tireoide"],"866":["T4L","FT4","tiroxina livre","tireoide"],"867":["FK506","Prograf","nível sérico de tacrolimus","imunossupressor","dosagem de medicamento"],"868":["TP","INR","RNI","coagulação"],"869":["TC","coagulograma"],"870":["TS","Duke","Ivy"],"871":["TTP","PTT","KPTT","tempo de tromboplastina parcial ativada","coagulação"],"872":["teste das aminas","teste do cheiro","aminas vaginais","vaginose bacteriana","teste de KOH"],"873":["triagem neonatal","triagem neonatal biológica","recém-nascido","exame do bebê","teste do pé"],"874":["triagem neonatal","triagem neonatal biológica","recém-nascido","exame do bebê","teste do pé"],"875":["triagem neonatal","triagem neonatal biológica","recém-nascido","exame do bebê","teste do pé"],"876":["triagem neonatal","triagem neonatal biológica","recém-nascido","exame do bebê","teste do pé"],"877":["T biodisponível"],"878":["T livre","androgênio livre"],"879":["T livre","androgênio livre"],"880":["T total","hormônio masculino","androgênio","testosterona sérica"],"881":["T total","hormônio masculino","androgênio","testosterona sérica"],"882":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"883":["transaminase oxalacética","transaminase glutâmico oxalacética","aspartato aminotransferase","ASAT","enzimas hepáticas","função hepática","fígado"],"884":["transaminase pirúvica","transaminase glutâmico pirúvica","ALAT","enzimas hepáticas","função hepática","fígado"],"885":["exposição ocupacional","monitoramento biológico","NR-7","PCMSO"],"886":["linfócitos T","citometria de fluxo","imunofenotipagem de linfócitos","imunidade"],"887":["grupo sanguíneo","tipo sanguíneo","ABO","ABO/Rh","tipo de sangue","tipagem ABO","classificação sanguínea"],"888":["Tg","câncer de tireoide","tireoide"],"889":["curva glicêmica","teste oral de tolerância à glicose","TTGO","teste de tolerância à glicose","curva de glicose","GTT","sobrecarga de glicose","sobrecarga oral de glicose","diabetes gestacional","curva glicêmica de 50g","O'Sullivan","rastreio diabetes gestacional","glicose 50"],"890":["curva glicêmica","teste oral de tolerância à glicose","TTGO","teste de tolerância à glicose","curva de glicose","GTT","sobrecarga de glicose","sobrecarga oral de glicose","diabetes gestacional","curva glicêmica de 75g","curva glicêmica 75"],"891":["intolerância à frutose","intolerância hereditária à frutose"],"892":["intolerância à lactose","teste de lactose","curva de lactose","lactase","curva glicêmica de lactose"],"893":["intolerância à lactose","teste de lactose","curva de lactose","lactase","curva glicêmica de lactose","teste genético de lactose","lactase persistente","intolerância à lactose genética","lactose genética"],"894":["intolerância à lactose","teste de lactose","curva de lactose","lactase","curva glicêmica de lactose","pH fecal","açúcares redutores nas fezes","lactose nas fezes"],"895":["solventes","exposição ocupacional","monitoramento biológico","toxicologia ocupacional"],"896":["toxocaríase","larva migrans visceral","toxocara canis"],"897":["toxocaríase","larva migrans visceral","toxocara canis"],"898":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"899":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"900":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"901":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"902":["anticorpo antirreceptor de TSH","doença de Graves","Graves","tireoide"],"903":["siderofilina","ferro"],"904":["pesquisa de drogas","screening de drogas","drogas na urina","triagem de drogas","exame de drogas","teste de drogas","antidoping"],"905":["tricomoníase","Trichomonas vaginalis","tricomonas","tricomonas vaginal","DST"],"906":["exposição ocupacional","monitoramento biológico","NR-7","PCMSO"],"907":["triglicerídeos","TG","TGL","gordura no sangue"],"908":["triglicerídeos","TG","TGL","gordura no sangue"],"909":["tryptase","mastocitose","anafilaxia"],"910":["aminoácido","serotonina","triptofano sérico"],"911":["troponina I","TnI","TnT","infarto","marcador cardíaco","troponina ultrassensível","IAM"],"912":["troponina T","TnI","TnT","infarto","marcador cardíaco","troponina ultrassensível","IAM"],"913":["tireotrofina","TSH us","tireoide","TSH ultra"],"914":["hormônio tireoestimulante","tireotrofina","TSH ultrassensível","TSH us","tireoide","TSH ultra"],"915":["doença de Chagas","Chagas PCR","tripanossoma","T. cruzi"],"916":["U"],"917":["BUN","nitrogênio ureico","função renal","urea"],"918":["BUN","nitrogênio ureico","função renal","urea"],"919":["BUN","nitrogênio ureico","função renal","urea"],"920":["ALA-U","porfirinas","porfiria","saturnismo"],"921":["V"],"922":["hormônio antidiurético","antidiurético","AVP"],"923":["teste da sífilis","reação para sífilis","VDRL quantitativo","treponema"],"924":["VSG","velocidade de sedimentação globular","sedimentação","inflamação"],"925":["anti-MCV","artrite reumatoide","AR"],"926":["VSR","vírus sincicial respiratório","bronquiolite"],"927":["retinol","vit A","betacaroteno"],"928":["retinol","vit A","betacaroteno"],"929":["tiamina","vit B1"],"930":["cobalamina","cianocobalamina","vit B12","tiamina","vit B1"],"931":["cobalamina","cianocobalamina","vit B12","tiamina","vit B1"],"932":["riboflavina","vit B2"],"933":["niacina","ácido nicotínico","vit B3","nicotinamida"],"934":["pantotenato","vit B5"],"935":["piridoxina","vit B6","piridoxal"],"936":["piridoxina","vit B6","piridoxal"],"937":["ácido ascórbico","vit C","ascorbato"],"938":["ácido ascórbico","vit C","ascorbato"],"939":["calcitriol","1,25 dihidroxivitamina D","vitamina D ativa","vit D 1,25"],"940":["25-OH vitamina D","25(OH)D","calcidiol","vit D","vitamina D3","colecalciferol","vitamina D total"],"941":["25-OH vitamina D","25(OH)D","calcidiol","vit D","vitamina D3","colecalciferol","vitamina D total"],"942":["tocoferol","alfa-tocoferol","vit E"],"943":["tocoferol","alfa-tocoferol","vit E"],"944":["vitamina B7","B7","vit H"],"945":["fitomenadiona","filoquinona","vit K","fator de coagulação K"],"946":["fator reumatoide","reação de Waaler Rose","artrite reumatoide"],"947":["febre tifoide","Salmonella typhi","tifoide"],"948":["síndrome do X frágil","FMR1","retardo mental ligado ao X"],"949":["zika vírus","zikavirus","ZIKV","arbovirose"],"950":["zika vírus","zikavirus","ZIKV","arbovirose"],"951":["Zn","zinco sérico","zinco plasmático"],"952":["Zn","zinco sérico","zinco plasmático"],"953":["Zn","zinco sérico","zinco plasmático"],"954":["permeabilidade intestinal","intestino permeável","leaky gut","intestino"],"955":["check-up","perfil bioquímico","pré-operatório","exames de rotina","perfil laboratorial"],"956":["check-up","perfil bioquímico","pré-operatório","exames de rotina","perfil laboratorial"],"957":["check-up","perfil bioquímico","pré-operatório","exames de rotina","perfil laboratorial"],"958":["check-up","perfil bioquímico","pré-operatório","exames de rotina","perfil laboratorial"],"959":["check-up","perfil bioquímico","pré-operatório","exames de rotina","perfil laboratorial"],"960":["sarna","escabiose","Demodex"],"961":["folato","vitamina B9","B9","folacina","ácido fólico sérico"],"962":["uricemia","urato","hiperuricemia","gota"],"963":["albumina sérica","albuminemia"],"964":["amilase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"965":["anatomopatológico","histopatológico","AP","anátomo patológico","anatomia patológica","histologia","peça cirúrgica","exame anatomopatológico","laudo de biópsia"],"966":["Coggins","teste de Coggins","equinos","cavalo","AIE ELISA"],"967":["Coggins","teste de Coggins","equinos","cavalo","AIE IDGA"],"968":["BHCG","teste de gravidez","gravidez","exame de gravidez","teste de gravidez no sangue"],"969":["bilirrubina total e frações","BT","BD","BI","bilirrubina direta","bilirrubina indireta","icterícia","bilirrubina"],"970":["Ca iônico","cálcio ionizado","Ca++","cálcio livre"],"971":["Ca","calcemia","cálcio total","Ca total"],"972":["litíase","pedra no rim","cálculo urinário","análise de cálculo","pedra"],"973":["preventivo","papanicolau","citopatológico","colpocitologia"],"974":["cloreto","Cl","cloremia"],"975":["CT","colesterol sérico"],"976":["CT","colesterol sérico"],"977":["cortisol sérico","hormônio do estresse","cortisol basal","cortisol matinal","cortisol 8h","cortisol da manhã"],"978":["teste de supressão com dexametasona","teste da dexametasona","Cushing","dexa"],"979":["CK","CK total","creatinofosfoquinase","creatinoquinase","creatina quinase","creatino fosfoquinase","enzimas musculares"],"980":["creatinina sérica","Cr","função renal","creatinina no sangue"],"981":["coprocultura","cultura de fezes","cultura fezes com antibiograma","coprocultura com antibiograma"],"983":["cultura de secreção","cultura bacteriana","bacteriológico","swab","cultura com antibiograma","bacteriologia","cultura geral","secreção"],"984":["urocultura","cultura de urina","urocultura com antibiograma","ITU","infecção urinária","urocultura e antibiograma"],"985":["dirofilariose","verme do coração","ehrlichiose","erliquiose","doença do carrapato","anaplasmose","4DX","snap 4DX","cão","cachorro","cães"],"986":["teste de paternidade","exame de DNA","investigação de paternidade","paternidade bovina","teste de paternidade bovino","genotipagem de bovinos","gado","bovino"],"987":["teste de paternidade","exame de DNA","investigação de paternidade","paternidade bovina","teste de paternidade bovino","genotipagem de bovinos","gado","bovino"],"988":["sarna","piolho","escabiose","pediculose","ácaros","sarcoptes"],"989":["urina tipo 1","urina I","urinálise","exame de urina","sumário de urina","parcial de urina","urina tipo I","uro","elementos anormais e sedimento","urina 1","exame comum de urina","urina simples","exame de urina rotina"],"990":["Gardenal","nível sérico de fenobarbital","dosagem de medicamento","antiepiléptico"],"991":["sideremia","ferro no sangue","Fe","anemia ferropriva"],"992":["FAL","FA","ALP","ALK","fosfatase alcalina total","enzimas hepáticas","colestase"],"993":["P","fosfato","fósforo inorgânico","fosfatemia","PO4"],"994":["albumina glicada","glicemia média 2 a 3 semanas","diabetes"],"995":["gama GT","gama glutamiltransferase","γGT","GGTP","enzimas hepáticas"],"996":["glicemia","glicemia de jejum","glicose em jejum","açúcar no sangue","glicemia jejum","diabetes"],"997":["sangue completo","CBC","exame de sangue","hemograma com plaquetas","série vermelha","série branca"],"998":["babesia","babesiose","erliquiose","ehrlichia","hemoparasitose","filariose canina","carrapato","doença do carrapato"],"999":["calazar canino","LVC","leishmaniose visceral canina","cão","cachorro","cães"],"1000":["calazar canino","LVC","leishmaniose visceral canina","cão","cachorro","cães"],"1001":["calazar canino","LVC","leishmaniose visceral canina","cão","cachorro","cães"],"1002":["calazar canino","LVC","leishmaniose visceral canina","cão","cachorro","cães"],"1003":["lipase sérica","enzimas pancreáticas","pâncreas","pancreatite"],"1004":["doença de Weil","Leptospira"],"1005":["Mg","magnesemia","Mg sérico"],"1006":["dermatite por Malassezia","levedura de pele","otite"],"1007":["pesquisa de fungos","exame micológico","micose","fungos","raspado de pele","unha","onicomicose","micose de unha","micose de pele"],"1008":["babesia","babesiose","erliquiose","ehrlichia","hemoparasitose","filariose canina","carrapato","doença do carrapato"],"1009":["Burkholderia mallei","equinos","cavalo"],"1010":["EPF","exame parasitológico de fezes","protoparasitológico","PPF","exame de fezes","coproparasitológico","parasitas","vermes","verminose","ovos e cistos","exame de parasitas"],"1011":["paratormônio intacto","paratireoide","PTHi","PTH intacto","hormônio da paratireoide"],"1012":["parvovirose","parvo","parvovirose canina","parvo cão","cão","filhote"],"1013":["K","calemia","potássio sérico","potassemia"],"1014":["P4","progesterona sérica","ovulação"],"1015":["trombofilia","coagulação","RPC","relação proteína/creatinina","UPCR"],"1016":["CRP","PCR quantitativa","inflamação"],"1017":["PT","proteínas séricas"],"1018":["albumina e globulinas","relação albumina/globulina","A/G"],"1019":["pesquisa de sangue oculto nas fezes","PSOF","hemorragia oculta","sangue nas fezes","sangue oculto fecal"],"1020":["Na","natremia","sódio sérico"],"1021":["triiodotironina","tireoide"],"1022":["T3L","FT3","triiodotironina livre","tireoide"],"1023":["T4L","FT4","tiroxina livre","tireoide"],"1024":["tiroxina","tiroxina total","tireoide"],"1025":["prova cruzada","crossmatch","cross match","transfusão","compatibilidade para transfusão","cão","gato"],"1026":["T total","hormônio masculino","androgênio","testosterona sérica"],"1027":["transaminase oxalacética","transaminase glutâmico oxalacética","aspartato aminotransferase","ASAT","enzimas hepáticas","função hepática","fígado"],"1028":["transaminase pirúvica","transaminase glutâmico pirúvica","alanina aminotransferase","ALAT","enzimas hepáticas","função hepática","fígado"],"1029":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"1030":["toxo","toxoplasma","toxoplasma gondii","sorologia toxoplasmose","TORCH","toxoplasmose IgG IgM"],"1031":["triglicerídeos","TG","TGL","gordura no sangue"],"1032":["tripanossomíase","Trypanosoma","doença de Chagas","pesquisa de tripanossoma"],"1033":["tireotrofina","TSH us","tireoide","TSH ultra"],"1034":["BUN","nitrogênio ureico","função renal","urea"],"1035":["VSG","velocidade de sedimentação globular","sedimentação","inflamação"]};
const exTg=i=>(EXTAG[i]||[]);
const EXI=EXAMES.map((e,i)=>({t:e[0]+' '+e[1],n:e[0],g:exTg(i),s:e[0]+' '+e[1]+' '+exTg(i).join(' '),i}));
ui.ex=ui.ex||{q:'',t:'todos'};
const exPz=d=>d==null?'—':d+(d===1?' dia':' dias');
function exLinhas(){const q=bsNorm(ui.ex.q),f=ui.ex.t;
  let L=EXI.filter(x=>f==='todos'||(f==='vet')===!!EXAMES[x.i][5]);
  L=q?bsBuscar(q,L,80):L.slice(0,80);
  const adm=!!EXC,cols=adm?7:5;
  return L.map(x=>{const e=EXAMES[x.i],c=adm&&EXC[x.i]?EXC[x.i]:[null,null];
    return `<tr><td><b>${esc(e[0])}</b>${exTg(x.i).length?`<div class="mut" style="font-size:11px;line-height:1.3;margin-top:2px">Também: ${exTg(x.i).slice(0,8).map(esc).join(' · ')}</div>`:''}</td><td>${esc(e[1])||'—'}</td><td class="num">${exPz(e[2])}</td><td class="num">${e[3]==null?'—':esc(e[3])}</td>${adm?`<td class="num">${c[0]==null?'—':brl(c[0])}</td>`:''}<td class="num">${e[4]==null?'<span class="mut">sob consulta</span>':'<b>'+brl(e[4])+'</b>'}</td></tr>`}).join('')||`<tr><td colspan="${cols}" class="mut">Nenhum exame encontrado.</td></tr>`}
R.exames=()=>{const adm=!!EXC,n=EXAMES.length;
  return head('Exames','Tabela do laboratório: digite o nome e as opções aparecem pela proximidade.')+
  `<div class="row" style="margin-bottom:12px"><input id="exBusca" class="btn" placeholder="Digite o nome ou apelido do exame (ex.: glicemia, preventivo, TGO, urina tipo 1)" autocomplete="off" value="${esc(ui.ex.q)}" style="flex:1 1 280px;font-weight:400">
  <div class="tabs" style="margin:0">${[['todos','Todos'],['hum','Humanos'],['vet','Veterinários']].map(([k,t])=>`<button type="button" data-ex="${k}" class="${ui.ex.t===k?'on':''}">${t}</button>`).join('')}</div></div>
  <div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Exame</th><th>Material</th><th class="num">Prazo</th><th class="num">Volume (mL/mg)</th>${adm?'<th class="num">Custo (lab.)</th>':''}<th class="num">Valor</th></tr></thead><tbody id="exCorpo">${exLinhas()}</tbody></table></div>
  <p class="note">${n} exames na tabela. Mostrando os 80 mais próximos do que você digitou; a busca também entende sinônimos e siglas ("Também:").${adm?' O custo do laboratório só aparece para a administradora.':''} Prazo em dias corridos.</p>`};
document.addEventListener('input',e=>{if(e.target.id!=='exBusca')return;ui.ex.q=e.target.value;document.getElementById('exCorpo').innerHTML=exLinhas()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b)return;ui.ex.t=b.dataset.ex;render();const i=document.getElementById('exBusca');if(i)i.focus()});
GROUPS[0][1].push(['exames','Exames']);TITLES.exames='Exames';
OKF.push('exames','vendas');

/* Sincronização com o servidor (Floot): o estado fica no banco; o navegador guarda cópia local.
   A cada 15 s pergunta se algo mudou (outra pessoa mexeu): puxa os dados novos e mostra os avisos. */
const SYNC={ok:true,t:null,busy:false,again:false,v:0,last:'',ult:null,av:[],base:null};
/* Só o que mudou vai para o servidor (por registro e por campo): duas pessoas mexendo em coisas diferentes nunca se sobrepõem. */
const syncClone=o=>JSON.parse(JSON.stringify(o));
const syncCol=a=>Array.isArray(a)&&a.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&x.id!=null);
function syncOps(b,c){
  const ops={set:{},col:{}};
  for(const k of new Set([...Object.keys(b),...Object.keys(c)])){
    const x=b[k],y=c[k];
    if(JSON.stringify(x)===JSON.stringify(y))continue;
    if((x===undefined||syncCol(x))&&(y===undefined||syncCol(y))&&(Array.isArray(x)||Array.isArray(y))){
      const m=new Map((x||[]).map(r=>[String(r.id),r])),vistos=new Set(),col={add:[],mod:[],del:[]};
      for(const r of y||[]){
        const id=String(r.id);vistos.add(id);const o=m.get(id);
        if(!o){col.add.push(r);continue}
        if(JSON.stringify(o)===JSON.stringify(r))continue;
        const set={},unset=[];
        for(const f of Object.keys(r))if(JSON.stringify(o[f])!==JSON.stringify(r[f]))set[f]=r[f];
        for(const f of Object.keys(o))if(!(f in r))unset.push(f);
        col.mod.push({id:r.id,set,unset});
      }
      for(const id of m.keys())if(!vistos.has(id))col.del.push(id);
      ops.col[k]=col;
    }else ops.set[k]=y===undefined?null:y;
  }
  return ops;
}
const syncH=()=>{const h={'Content-Type':'application/json'};if(window.CLINICA_TOKEN)h['x-clinica-token']=window.CLINICA_TOKEN;if(window.CLINICA_SESSAO)h['x-clinica-sessao']=window.CLINICA_SESSAO;return h};
const syncOn=()=>HOSTED&&!!(window.CLINICA_TOKEN||window.CLINICA_SESSAO);
const meuAutor=()=>window.CLINICA_ROLE==='func'?((window.CLINICA_USER||{}).nome||''):'Administração';
async function syncPush(){
  if(!syncOn())return;
  if(SYNC.busy){SYNC.again=true;return}
  const snap=JSON.stringify(S);
  if(snap===SYNC.last)return;
  SYNC.busy=true;
  try{
    const cur=syncClone(S);
    const r=await fetch('/_api/estado',{method:'POST',headers:syncH(),body:JSON.stringify(SYNC.base?{ops:syncOps(SYNC.base,cur)}:{dados:S})});
    if(r.status===401){toast('Sessão expirada: entre de novo para salvar');throw 0}
    if(!r.ok)throw 0;
    const j=await r.json();
    /* se outra pessoa salvou no meio, deixa a versão antiga para o próximo ciclo puxar o estado mesclado */
    if(!SYNC.v||j.antes===SYNC.v)SYNC.v=j.versao||SYNC.v;
    SYNC.base=cur;SYNC.last=snap;
    if(!SYNC.ok){SYNC.ok=true;toast('Conexão voltou, dados salvos no servidor')}
  }catch(e){if(SYNC.ok){SYNC.ok=false;toast('Sem conexão com o servidor: salvo só neste aparelho')}}
  SYNC.busy=false;
  if(SYNC.again){SYNC.again=false;syncPush()}
}
const _save=save;
save=()=>{_save();clearTimeout(SYNC.t);SYNC.t=setTimeout(()=>{SYNC.t=null;syncPush()},1500)};
async function syncPull(){
  const r=await fetch('/_api/estado',{headers:syncH()});
  if(!r.ok)return false;
  const j=await r.json();
  if(j.vazio||!j.dados||j.dados.v!==3)return false;
  S=j.dados;SYNC.v=j.versao;SYNC.last=JSON.stringify(S);SYNC.base=syncClone(S);
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  return true;
}
const emUso=()=>{const o=document.getElementById('ov'),a=document.activeElement;return (o&&!o.hidden)||(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))};
async function syncPoll(){
  if(!syncOn()||!S)return;
  try{
    const r=await fetch('/_api/notificacoes'+(SYNC.ult===null?'':'?desde='+SYNC.ult),{headers:syncH()});
    if(!r.ok)return;
    const j=await r.json(),primeira=SYNC.ult===null;
    SYNC.av=SYNC.av.concat(j.itens).slice(-40);SYNC.ult=j.ultimo;
    const novos=primeira?[]:j.itens.filter(n=>n.autor!==meuAutor());
    if(novos.length){const n=novos[novos.length-1];toast((novos.length>1?novos.length+' avisos novos. ':'')+n.titulo+': '+n.corpo)}
    if(j.versao&&j.versao!==SYNC.v&&!SYNC.busy&&!SYNC.t&&!emUso()){if(await syncPull())render()}
    else if(j.itens.length){nav();if(ui.view==='avisos'&&!emUso())render()}
  }catch(e){}
}
(async()=>{
  let vazio=false;
  if(syncOn()){
    try{
      if(await syncPull()){}
      else{vazio=true;if(S&&S.v===3&&window.CLINICA_ROLE!=='func')syncPush()}
    }catch(e){}
  }
  if(S&&S.v===3)start();else load();
  if(vazio)setTimeout(()=>{if(S&&S.v===3&&window.CLINICA_ROLE!=='func')syncPush()},2500);
  if(syncOn()){syncPoll();setInterval(syncPoll,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPoll()})}
})();


/* ===== Lançar serviço / exame no Caixa: só entra no caixa. Sem nota fiscal, sem baixa de estoque, sem imposto. ===== */
const LX={cli:null,q:''};
const lxCat=s=>s.cat==='Exames'?'Exame':'Atendimento';
const lxPreco=s=>{const p=precoDe(s);return p.v||s.preco||0};
const lxFmt=n=>String(Math.round((+n||0)*100)/100).replace('.',',');
function lxOpcoes(sel){const cats=['Exames',...new Set(S.servs.map(s=>s.cat).filter(c=>c!=='Exames'))];
  return cats.map(c=>{const l=S.servs.filter(s=>s.cat===c&&(c==='Exames'||s.preco>0||precoDe(s).v>0));
    return `<optgroup label="${esc(c)}" data-cat="${esc(c)}">${l.map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${esc(s.nome.replace('LED Day · ',''))}${lxPreco(s)?' · '+brl(lxPreco(s)):''}</option>`).join('')}</optgroup>`}).join('')}
function lxAbrir(){LX.cli=null;LX.q='';
  const s0=S.servs.find(s=>s.cat==='Exames'&&s.preco>0)||S.servs.find(s=>s.preco>0)||S.servs[0];
  openM(`<div class="mh"><h2>Lançar serviço / exame</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <form id="fLX"><p class="mut" style="margin-top:0;font-size:13px">Entra no caixa como entrada. Não emite nota, não mexe no estoque nem nos impostos.</p>
  <div id="lxCliBox"><label>Cliente (digite o nome ou telefone)<input id="lxBusca" autocomplete="off" placeholder="Buscar entre ${S.clientes.length} clientes"></label><div id="lxRes" role="listbox"></div></div>
  <label>Serviço ou exame<select id="lxServ">${lxOpcoes(s0&&s0.id)}</select></label>
  <details style="margin:4px 0 10px"><summary class="mut" style="cursor:pointer">+ Cadastrar novo exame</summary><div class="g2" style="margin-top:8px"><label>Nome do exame<input id="lxExNome" maxlength="80"></label><label>Preço (R$)<input id="lxExPreco" inputmode="decimal" placeholder="0,00"></label></div><button type="button" class="btn s" data-lx="novoEx">Cadastrar exame</button></details>
  <div class="g2"><label>Quantidade<input id="lxQtd" type="number" min="1" step="1" value="1"></label><label>Valor unitário (R$)<input id="lxVal" inputmode="decimal" value="${s0?lxFmt(lxPreco(s0)):''}"></label></div>
  <div class="g2"><label>Forma de pagamento<select id="lxForma">${FORMAS.slice(0,6).map(f=>`<option>${f}</option>`).join('')}</select></label><label>Data<input type="date" id="lxData" value="${T}" required></label></div>
  <div style="text-align:right;margin:6px 0"><span class="mut">Total</span> <b id="lxTot" style="font-size:22px">${s0?brl(lxPreco(s0)):brl(0)}</b></div>
  <div id="lxErr" class="err"></div><button class="btn p">Lançar no caixa</button></form>`);
  setTimeout(()=>{const b=document.getElementById('lxBusca');if(b)b.focus()},50)}
function lxTotal(){const q=Math.max(1,parseInt(val('lxQtd'))||1),v=num(val('lxVal'));const t=document.getElementById('lxTot');if(t)t.textContent=brl(q*v)}
function lxBuscar(){const box=document.getElementById('lxRes');if(!box)return;const q=norm(val('lxBusca')),d=val('lxBusca').replace(/\D/g,'');
  if(!q){box.innerHTML='';return}
  const r=S.clientes.filter(c=>norm(c.nome).includes(q)||(d.length>=3&&(c.tel||'').replace(/\D/g,'').includes(d))).slice(0,8);
  box.innerHTML=r.length?r.map(c=>`<button type="button" class="btn s" style="display:block;width:100%;text-align:left;margin:2px 0" data-lx="pick" data-id="${c.id}">${esc(c.nome)}${c.tel?' <span class="mut">· '+esc(c.tel)+'</span>':''}</button>`).join(''):'<p class="mut" style="font-size:13px">Nenhuma cliente com esse nome. Cadastre em Clientes e volte.</p>'}
function lxEscolhida(){const box=document.getElementById('lxCliBox');if(!box)return;
  box.innerHTML=LX.cli?`<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><span>Cliente: <b>${esc(LX.cli.nome)}</b>${LX.cli.tel?' <span class="mut">· '+esc(LX.cli.tel)+'</span>':''}</span><button type="button" class="btn s" data-lx="troca">Trocar</button></div>`:`<label>Cliente (digite o nome ou telefone)<input id="lxBusca" autocomplete="off" placeholder="Buscar entre ${S.clientes.length} clientes"></label><div id="lxRes" role="listbox"></div>`}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;
  if(t.id==='lxBusca')lxBuscar();else if(t.id==='lxQtd'||t.id==='lxVal')lxTotal()});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='lxServ')return;const s=S.servs.find(x=>x.id===t.value);if(s){document.getElementById('lxVal').value=lxFmt(lxPreco(s));lxTotal()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lx]');if(!b||EHF)return;const k=b.dataset.lx;
  if(k==='abrir'){e.stopPropagation();lxAbrir()}
  else if(k==='pick'){LX.cli=S.clientes.find(c=>c.id===b.dataset.id)||null;lxEscolhida()}
  else if(k==='troca'){LX.cli=null;lxEscolhida();const i=document.getElementById('lxBusca');if(i)i.focus()}
  else if(k==='novoEx'){const nome=val('lxExNome').trim(),p=num(val('lxExPreco')),er=document.getElementById('lxErr');
    if(!nome||p<=0){er.textContent='Para cadastrar o exame, informe o nome e um preço maior que zero.';return}
    if(S.servs.some(s=>s.cat==='Exames'&&norm(s.nome)===norm(nome))){er.textContent='Já existe um exame com esse nome.';return}
    const ex={id:uid(),nome,cat:'Exames',preco:p,dur:15,pac:[],obs:'',ins:[]};S.servs.push(ex);save();
    document.getElementById('lxServ').innerHTML=lxOpcoes(ex.id);document.getElementById('lxVal').value=lxFmt(p);
    document.getElementById('lxExNome').value='';document.getElementById('lxExPreco').value='';er.textContent='';lxTotal();toast('Exame cadastrado')}
  else if(k==='del'){const x=S.caixa.find(c=>c.id===b.dataset.id&&c.lx);if(!x)return;
    if(!confirm('Excluir este lançamento? O valor sai do caixa.'))return;S.caixa=S.caixa.filter(c=>c!==x);save();render();toast('Lançamento excluído')}
},true);
document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fLX')return;e.preventDefault();e.stopImmediatePropagation();
  const er=document.getElementById('lxErr'),s=S.servs.find(x=>x.id===val('lxServ')),qtd=parseInt(val('lxQtd'))||0,vu=num(val('lxVal')),data=val('lxData');
  if(!LX.cli){er.textContent='Escolha a cliente na busca.';return}
  if(!s){er.textContent='Escolha o serviço ou exame.';return}
  if(qtd<1){er.textContent='A quantidade precisa ser 1 ou mais.';return}
  if(!(vu>0)){er.textContent='Informe o valor.';return}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(data)){er.textContent='Informe a data.';return}
  const total=Math.round(qtd*vu*100)/100,cat=lxCat(s);
  S.caixa.push({id:uid(),data,cli:LX.cli.id,desc:LX.cli.nome+', '+(qtd>1?qtd+'× ':'')+s.nome,n:LX.cli.nome,s:s.nome,tipo:'entrada',valor:total,forma:val('lxForma'),cat,lx:1,qtd,serv:s.id});
  if(data.slice(0,7)!==ui.mes&&ui.view==='financeiro')ui.mes=data.slice(0,7);
  closeM();save();render();toast(cat+' lançado no caixa: '+brl(total))},true);
{const _rf=R.financeiro;R.financeiro=()=>{const h=_rf();return EHF?h:h.replace('<button class="btn" data-act="lanc" data-t="entrada">','<button class="btn p" data-lx="abrir">Lançar serviço / exame</button><button class="btn" data-act="lanc" data-t="entrada">')}}
function lxHist(){const L=S.caixa.filter(x=>x.lx).sort((a,b)=>b.data.localeCompare(a.data)||String(b.id).localeCompare(String(a.id)));
  const tot=L.reduce((s,x)=>s+x.valor,0);
  return `<div class="card" style="margin-top:14px"><h2>Serviços e exames lançados <span class="chip">${L.length}</span></h2>
  ${L.length?`<div class="scroll"><table><thead><tr><th>Data</th><th>Cliente</th><th>Serviço / exame</th><th>Forma</th><th class="num">Valor</th><th></th></tr></thead><tbody>${L.slice(0,60).map(x=>`<tr><td class="num">${fd(x.data).slice(0,5)}</td><td>${esc(x.n||'')}</td><td>${esc(x.s||x.desc)}${x.qtd>1?' <span class="mut">× '+x.qtd+'</span>':''} <span class="chip ${x.cat==='Exame'?'acc':''}">${esc(x.cat)}</span></td><td>${esc(x.forma||'')}</td><td class="num">${brl(x.valor)}</td><td class="num"><button class="btn s" data-lx="del" data-id="${x.id}" aria-label="Excluir lançamento">Excluir</button></td></tr>`).join('')}</tbody></table></div><p class="note">${L.length>60?'Mostrando os 60 mais recentes. ':''}Total lançado: ${brl(tot)}. Esses valores já estão no Financeiro e no Início. Não geram nota fiscal nem mexem no estoque.</p>`:'<p class="mut">Nenhum serviço ou exame lançado ainda. Use "Lançar serviço / exame" no Financeiro.</p>'}</div>`}
{const _rvx=R.vendas;R.vendas=()=>{const h=_rvx();return EHF?h:h+lxHist()}}

/* clientes: data de nascimento (campo opcional "nasc", AAAA-MM-DD) na ficha e no cadastro */
{const _om=openM;openM=function(h){
  if(typeof h==='string'){
    const m=h.match(/data-act="novoAgCli" data-id="([^"]+)"/);
    if(m){const c=S.clientes.find(x=>x.id===m[1]);if(c&&/^\d{4}-\d{2}-\d{2}$/.test(c.nasc||''))h=h.replace('<p class="sub">','<p class="sub">Nascimento '+fd(c.nasc)+', ')}
    if(h.includes('<form id="fCli">'))h=h.replace('<label>CPF<input id="ncCpf" inputmode="numeric"></label></div>','<label>CPF<input id="ncCpf" inputmode="numeric"></label></div><label>Data de nascimento (opcional)<input type="date" id="ncNasc"></label>')}
  _om(h)}}
document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fCli')return;const nasc=val('ncNasc'),nome=val('ncNome');
  if(/^\d{4}-\d{2}-\d{2}$/.test(nasc))setTimeout(()=>{const c=S.clientes[S.clientes.length-1];if(c&&c.nome===nome&&!c.nasc){c.nasc=nasc;save()}},0)},true);


/* ===== Vendas: produtos e serviços na mesma venda (admin) =====
   Produto: emite NFC-e e baixa estoque, como antes. Serviço: entra no caixa e fica com a nota pendente, como antes.
   Os serviços só são registrados depois que a NFC-e dos produtos for autorizada. */
ui.cartS=ui.cartS||[];
const vxSomaP=()=>ui.cart.reduce((s,i)=>s+i.qtd*i.preco,0),vxSomaS=()=>ui.cartS.reduce((s,i)=>s+i.qtd*i.preco,0);
const vxCampos=()=>({cli:val('vCli'),cpf:val('vCpf'),f:val('vForma')});
const vxVolta=c=>{const a=document.getElementById('vCli'),b=document.getElementById('vCpf'),d=document.getElementById('vForma');if(a)a.value=c.cli;if(b)b.value=c.cpf;if(d)d.value=c.f};
function vxForm(f){
  const cats=[...new Set(S.servs.map(s=>s.cat))].filter(c=>c!=='Exames');
  const opts=cats.map(c=>`<optgroup label="${esc(c)}">${S.servs.filter(s=>s.cat===c&&precoDe(s).v>0).map(s=>{const p=precoDe(s);return `<option value="${s.id}">${esc(s.nome.replace('LED Day · ',''))} · ${brl(p.v)}${p.promo?' (promoção)':''}</option>`}).join('')}</optgroup>`).join('');
  const add=`<div class="row" style="align-items:end;margin-top:10px"><label style="flex:1 1 240px;margin:0">Serviço<select id="vsServ">${opts}</select></label><label style="width:80px;margin:0">Qtd<input id="vsQtd" type="number" min="1" value="1"></label><button type="button" class="btn" data-vx="addSv">Adicionar serviço</button></div>
  <div class="row" style="align-items:end;margin-top:10px"><label style="flex:1 1 240px;margin:0">Exame (tabela do laboratório)<select id="vsEx" data-ph="Digite o nome do exame">${EXAMES.map((e,i)=>e[4]>0?`<option value="${i}" data-n="${esc(e[0])}" data-s="${esc(exTg(i).join('|'))}">${esc(e[0]+' · '+e[1])} · ${brl(e[4])}</option>`:'').join('')}</select></label><label style="width:80px;margin:0">Qtd<input id="vsExQtd" type="number" min="1" value="1"></label><button type="button" class="btn" data-vx="addEx">Adicionar exame</button></div>
  <details style="margin-top:6px"><summary class="mut" style="cursor:pointer">Serviço fora da tabela (digitar nome e valor)</summary><div class="row" style="align-items:end;margin-top:6px"><label style="flex:1 1 200px;margin:0">Nome do serviço<input id="vsNome" maxlength="120" placeholder="Ex.: Peeling de diamante + máscara"></label><label style="width:110px;margin:0">Valor (R$)<input id="vsVal" inputmode="decimal" placeholder="0,00"></label><button type="button" class="btn" data-vx="addSvD">Adicionar</button></div></details>`;
  f=f.replace(/(<div class="row" style="align-items:end">[\s\S]*?<\/div>)/,m=>m+add);
  f=f.replace(/<tbody>[\s\S]*?<\/tbody>/,m=>{const rows=ui.cartS.map((i,k)=>`<tr><td>${esc(i.desc)} <span class="chip acc">${i.ex?'Exame':'Serviço'}</span></td><td class="num">${i.qtd}</td><td class="num">${brl(i.qtd*i.preco)}</td><td class="num"><button type="button" class="btn s" data-vx="rmSv" data-k="${k}" aria-label="Remover">×</button></td></tr>`).join('');
    return rows?m.replace(/<tr><td colspan="4" class="mut">[^<]*<\/td><\/tr>/,'').replace('</tbody>',rows+'</tbody>'):m.replace('Adicione produtos acima.','Adicione produtos ou serviços acima.')});
  f=f.replace(/(<div style="font-size:28px;font-weight:800">)[^<]*(<\/div>)/,(m,a,b)=>a+brl(vxSomaP()+vxSomaS())+b);
  const nP=ui.cart.length,nS=ui.cartS.length;
  f=f.replace(/<button class="btn p"[^>]*>Finalizar e emitir NFC-e nº (\d+)<\/button>/,(m,n)=>`<button class="btn p" ${nP||nS?'':'disabled'}>${nP&&nS?`Finalizar: emitir NFC-e nº ${n} e registrar serviços`:nS?'Registrar serviços (nota pendente)':`Finalizar e emitir NFC-e nº ${n}`}</button>`);
  f=f.replace(/<p class="note">Toda venda de produto[\s\S]*?<\/p>/,'<p class="note">Produtos emitem NFC-e e baixam o estoque. Serviços entram no caixa e ficam com a nota pendente em Notas fiscais. Na mesma venda, os serviços só são registrados depois que a NFC-e dos produtos for autorizada. Exames entram no caixa como categoria Exame.</p>');
  return f}
{const _r2=R.vendas;R.vendas=()=>{if(EHF)return _r2();const vm=ui.vm;ui.vm='prod';let h;try{h=_r2()}finally{ui.vm=vm}
  h=h.replace(/<button data-act="vmode"[^>]*>[^<]*<\/button>/g,'').replace('Vendas e NFC-e','Vendas').replace('Venda de produto ao consumidor final com emissão da nota (simulada).','Produtos e serviços na mesma venda: o produto emite NFC-e, o serviço fica com a nota pendente.');
  return h.replace(/<form id="fVenda"[\s\S]*?<\/form>/,vxForm)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vx]');if(!b||EHF)return;const k=b.dataset.vx,c=vxCampos();
  if(k==='addSv'){const s=S.servs.find(x=>x.id===val('vsServ')),q=Math.max(1,parseInt(val('vsQtd'))||1);if(!s)return;const p=precoDe(s).v;if(!(p>0)){toast('Esse serviço está sem preço na tabela.');return}
    const ja=ui.cartS.find(i=>i.serv===s.id);if(ja)ja.qtd+=q;else ui.cartS.push({serv:s.id,ex:s.cat==='Exames'?1:0,desc:s.nome.replace('LED Day · ','LED Day, '),qtd:q,preco:p});render();vxVolta(c)}
  else if(k==='addEx'){const i=val('vsEx'),e=EXAMES[+i],q=Math.max(1,parseInt(val('vsExQtd'))||1);if(i===''||!e){toast('Digite e escolha o exame na lista.');return}
    const ja=ui.cartS.find(x=>x.exi===+i);if(ja)ja.qtd+=q;else ui.cartS.push({serv:null,ex:1,exi:+i,desc:e[0],qtd:q,preco:e[4]});render();vxVolta(c)}
  else if(k==='addSvD'){const d=val('vsNome').trim(),v=num(val('vsVal'));if(!d||!(v>0)){toast('Informe o nome e um valor maior que zero.');return}
    ui.cartS.push({serv:null,desc:d,qtd:1,preco:v});render();vxVolta(c)}
  else if(k==='rmSv'){ui.cartS.splice(+b.dataset.k,1);render();vxVolta(c)}
},true);
document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fVenda'||EHF)return;e.preventDefault();e.stopImmediatePropagation();
  const err=document.getElementById('vErr'),cpf=val('vCpf').trim(),forma=val('vForma'),cliNome=val('vCli').trim();
  if(!ui.cart.length&&!ui.cartS.length)return;
  if(cpf&&!cpfOk(cpf)&&!ui.cart.length){err.textContent='CPF inválido.';return}
  for(const i of ui.cart){const p=P(i.prod);if(!p.esp&&qt(p)-p.lotes.filter(l=>l.v&&days(l.v)<0).reduce((s,l)=>s+l.q,0)<i.qtd){err.textContent='Saldo válido insuficiente de '+p.nome+'.';return}}
  const regServ=()=>{const L=ui.cartS.slice();if(!L.length)return;const cli=cliPorNome(cliNome);
    L.forEach(i=>{const cx=uid(),desc=i.desc+(i.qtd>1?' ×'+i.qtd:''),v=Math.round(i.qtd*i.preco*100)/100;
      (S.pend=S.pend||[]).push({id:uid(),data:T,cli,cliNome,cpf,desc,valor:v,forma,status:'pendente',num:'',ts:Date.now(),cx,serv:i.serv||undefined,qtd:i.qtd});
      S.caixa.push({id:cx,data:T,cli,desc:desc+(cliNome?', '+cliNome:''),n:cliNome,s:i.desc,tipo:'entrada',valor:v,forma,cat:i.ex?'Exame':'Serviços'})});
    ui.cartS=[];save();render();return L};
  if(ui.cart.length){const id=uid(),ini=Date.now(),nrej=S.rej.length,temS=ui.cartS.length>0;
    emitir({id,data:T,cliNome:val('vCli'),cpf,forma,total:vxSomaP(),itens:ui.cart.map(i=>({...i}))});
    if(temS){const t=setInterval(()=>{if(S.vendas.some(x=>x.id===id)){clearInterval(t);const L=regServ();if(L)toast(L.length+' serviço(s) registrado(s); nota pendente em Notas fiscais')}
      else if(S.rej.length>nrej||Date.now()-ini>20000){clearInterval(t);toast('A nota foi rejeitada: nada foi registrado. Corrija e finalize de novo.')}},500)}
    return}
  const L=regServ();if(L){const tot=L.reduce((s,i)=>s+i.qtd*i.preco,0);toast('Serviços registrados: '+brl(tot)+'; nota pendente em Notas fiscais');
    imprimirRec({clinica:S.fiscal.razao,cnpj:S.fiscal.cnpj,titulo:'COMPROVANTE DE SERVICO',cliente:cliNome,itens:L.map(i=>({nome:i.desc,qtd:i.qtd,preco:i.preco})),total:tot,forma,rodape:'Nota fiscal sera enviada depois'})}
},true);

/* ===== Pacotes de sessões: vender (inclusive personalizado), escolher as datas das sessões, registrar sessões feitas e acompanhar com o tempo ===== */
const pxAdm=()=>window.CLINICA_ROLE!=='func';
const pxPlan=p=>S.agenda.filter(a=>a.pac===p.id&&ativo(a)&&a.status!=='concluido').sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora));
const pxRest=p=>Math.max(0,(+p.total||0)-(+p.usadas||0)-pxPlan(p).length);
const pxHoras=()=>{const hs=[];for(let h=H0;h<H1;h++){hs.push(pad(h)+':00');hs.push(pad(h)+':30')}return hs};
const pxPac=id=>S.pacotes.find(x=>x.id===id);
let pxFlag=null;

/* Janela do pacote: lista as sessões (feitas, agendadas e sem data) e permite ir atualizando */
function pxSess(pid){const p=pxPac(pid);if(!p)return;p.datas=p.datas||[];
  const sv=SV(p.serv),pl=pxPlan(p),adm=pxAdm(),rest=pxRest(p),venc=p.ate&&p.ate<T&&p.usadas<p.total;
  const ord=p.datas.map((d,i)=>[d,i]).sort((a,b)=>a[0].localeCompare(b[0]));const semData=Math.max(0,(+p.usadas||0)-p.datas.length);
  const btn=(k,i,t)=>`<button type="button" class="btn s" data-px="${k}" data-id="${p.id}" data-i="${i}">${t}</button>`;
  let n=0;const L=[];
  ord.forEach(([d,i])=>{n++;L.push(`<li><span><b>Sessão ${n}</b><br><span class="mut">Feita em ${fd(d)}</span></span>${adm?`<span class="row">${btn('editData',i,'Mudar data')}${btn('rmFeita',i,'Remover')}</span>`:''}</li>`)});
  for(let k=0;k<semData;k++){n++;L.push(`<li><span><b>Sessão ${n}</b><br><span class="mut">Feita, sem data registrada</span></span>${adm?btn('infoData',-1,'Informar data'):''}</li>`)}
  pl.forEach(a=>{n++;L.push(`<li><span><b>Sessão ${n}</b><br><span class="mut">Agendada para ${fd(a.data)} às ${a.hora}, ${esc(PF(a.prof).nome)}</span></span><button type="button" class="btn s" data-px="abrirAg" data-id="${a.id}">Abrir na agenda</button></li>`)});
  for(let k=0;k<rest;k++){n++;L.push(`<li><span><b>Sessão ${n}</b><br><span class="mut">Ainda sem data</span></span></li>`)}
  const min=(+p.usadas||0)+pl.length;
  openM(`<div class="mh"><div><h2>Sessões do pacote</h2><p class="sub">${esc(C(p.cli).nome)}, ${esc(sv.nome)}, ${brl(p.valor)}, comprado em ${fd(p.data)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <p class="row"><span class="chip ${p.usadas<p.total?'acc':'ok'}">${p.usadas} de ${p.total} sessões feitas</span>${pl.length?`<span class="chip">${pl.length} agendada${pl.length>1?'s':''}</span>`:''}${p.ate?`<span class="chip ${venc?'bad':''}">${venc?'Vencido em ':'Válido até '}${fd(p.ate)}</span>`:'<span class="mut" style="font-size:12px">sem prazo</span>'}${adm?`<button type="button" class="btn s" data-sx="prazo" data-id="${p.id}">Prazo</button>`:''}</p>
  <div class="prog"><i style="width:${Math.min(100,(p.usadas/Math.max(1,p.total))*100)}%"></i></div>
  <ul class="list" style="margin-top:10px">${L.join('')||'<li class="mut">Sem sessões.</li>'}</ul>
  <div class="row" style="margin:12px 0">${rest>0?`<button type="button" class="btn p" data-px="agendar" data-id="${p.id}">Agendar sessões (escolher datas)</button>`:''}</div>
  ${adm?`${p.usadas<p.total?`<form id="fPxReg" data-id="${p.id}"><h2 style="margin-top:10px">Registrar sessão que já foi feita</h2><div class="g2"><label>Data da sessão<input type="date" id="pxRegD" value="${T}" max="${T}" required></label><div style="align-self:end"><button class="btn">Registrar sessão</button></div></div><p class="mut" style="font-size:13px">Use para anotar sessões feitas em outra data. Para baixar insumos do estoque e lançar comissão, conclua o atendimento pela agenda.</p><div id="pxErrR" class="err"></div></form>`:''}
  <form id="fPxTot" data-id="${p.id}"><h2 style="margin-top:10px">Total de sessões do pacote</h2><div class="g2"><label>Sessões<input type="number" id="pxTot" min="${Math.max(1,min)}" max="99" value="${p.total}" required></label><div style="align-self:end"><button class="btn">Salvar total</button></div></div></form>`:'<p class="mut">Registrar sessões feitas e mudar o total é com a administradora.</p>'}
  <div class="row" style="margin-top:12px"><button type="button" class="btn" data-px="ficha" data-id="${p.id}">Voltar à ficha</button></div>`)}

/* Escolher as datas das próximas sessões: cria os horários na agenda, já ligados ao pacote */
function pxAgendar(pid){const p=pxPac(pid);if(!p)return;const rest=pxRest(p);
  if(rest<=0){toast('Todas as sessões desse pacote já foram feitas ou têm data.');return pxSess(pid)}
  const sv=SV(p.serv),hs=pxHoras();
  openM(`<div class="mh"><div><h2>Agendar sessões do pacote</h2><p class="sub">${esc(C(p.cli).nome)}, ${esc(sv.nome)}, ${rest>1?'faltam '+rest+' sessões sem data':'falta 1 sessão sem data'}${p.ate?', vale até '+fd(p.ate):''}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <form id="fPxAg" data-id="${p.id}">
  <div class="g2"><label>Profissional / sala<select id="pxProf">${S.profs.map(x=>`<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></label><label>Sala<select id="pxSala"><option value="0">Automática</option><option value="1">Sala 1</option><option value="2">Sala 2</option></select></label></div>
  <div class="g2"><label>Quantas sessões agendar agora<select id="pxQtd">${Array.from({length:rest},(_,i)=>`<option value="${i+1}" ${i+1===rest?'selected':''}>${i+1}</option>`).join('')}</select></label><label>Horário padrão<select id="pxHora">${hs.map(h=>`<option ${h==='09:00'?'selected':''}>${h}</option>`).join('')}</select></label></div>
  <div class="g2"><label>Data da primeira sessão<input type="date" id="pxD0" value="${T}" min="${T}"></label><label>Repetir a cada<div class="row"><input type="number" id="pxInt" min="1" value="1" style="width:5rem"><select id="pxUn"><option>dias</option><option selected>semanas</option><option>meses</option></select></div></label></div>
  <div class="row" style="margin:6px 0"><button type="button" class="btn s" data-px="preencher">Preencher datas automaticamente</button></div>
  <p class="mut" style="font-size:13px">Ajuste a data e o horário de cada sessão abaixo se precisar. Cada uma vira um agendamento na agenda e depois é concluída lá, descontando do pacote.</p>
  <div id="pxLinhas"></div><div id="pxErr" class="err"></div>
  <div class="row"><button class="btn p">Agendar</button><button type="button" class="btn" data-px="sess" data-id="${p.id}">Voltar</button></div></form>`);
  pxRows(rest,false)}
function pxRows(q,keep){const box=document.getElementById('pxLinhas');if(!box)return;const hs=pxHoras();
  const antD=keep?[...box.querySelectorAll('.pxd')].map(x=>x.value):[],antH=keep?[...box.querySelectorAll('.pxh')].map(x=>x.value):[];
  const d0=val('pxD0')||T,it=Math.max(1,parseInt(val('pxInt'))||1),un=val('pxUn')||'semanas',hp=val('pxHora')||'09:00';
  let h='';for(let k=0;k<q;k++){const d=antD[k]||somaTempo(d0,it*k,un),hh=antH[k]||hp;
    h+=`<div class="g2"><label>Sessão ${k+1}, data<input type="date" class="pxd" value="${d}" min="${T}"></label><label>Horário<select class="pxh">${hs.map(x=>`<option ${x===hh?'selected':''}>${x}</option>`).join('')}</select></label></div>`}
  box.innerHTML=h}
function pxEditData(pid,i){const p=pxPac(pid);if(!p)return;const atual=i>=0?p.datas[i]:T;
  openM(`<div class="mh"><h2>${i>=0?'Mudar data da sessão':'Informar data da sessão'}</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fPxData" data-id="${p.id}" data-i="${i}"><label>Data em que foi feita<input type="date" id="pxDt" value="${atual}" max="${T}" required></label><div class="row"><button class="btn p">Salvar</button><button type="button" class="btn" data-px="sess" data-id="${p.id}">Voltar</button></div></form>`)}

/* ficha da cliente e formulário de venda */
{const _om=openM;openM=function(h){
  const cm=h.match(/data-act="venderPac" data-id="([^"]+)"/);
  if(cm){const packs=S.pacotes.filter(p=>p.cli===cm[1]);let k=0;
    h=h.replace(/<div class="prog"><i style="width:[^"]*"><\/i><\/div><span class="mut" style="font-size:13px">[^<]*<\/span>/g,m=>{const p=packs[k++];if(!p)return m;const pl=pxPlan(p);
      return m+(pl.length?`<div class="mut" style="font-size:13px;margin-top:4px"><b>Agendadas:</b> ${pl.map(a=>fd(a.data)+' '+a.hora).join(', ')}</div>`:'')+(1?`<div class="row" style="margin-top:6px"><button type="button" class="btn s" data-px="sess" data-id="${p.id}">Sessões e datas</button>${pxRest(p)>0?`<button type="button" class="btn s" data-px="agendar" data-id="${p.id}">Agendar sessões</button>`:''}</div>`:'')})}
  if(h.includes('<form id="fPac"')){
    const cats=[...new Set(S.servs.map(s=>s.cat))];
    h=h.replace('<button class="btn p">Vender</button></form>',`<details style="margin:10px 0"><summary><b>Pacote personalizado</b> (outro procedimento, nº de sessões e valor)</summary>
      <label>Procedimento<select id="pkCS"><option value="">Escolher</option>${cats.map(c=>`<optgroup label="${esc(c)}">${S.servs.filter(s=>s.cat===c).map(s=>`<option value="${s.id}">${esc(s.nome)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="g2"><label>Nº de sessões<input id="pkCN" type="number" min="1" max="99"></label><label>Valor total (R$)<input id="pkCV" type="text" inputmode="decimal" placeholder="ex.: 900,00"></label></div>
      <p class="mut" style="font-size:13px">Se preencher aqui, vale este pacote no lugar da lista de cima.</p></details>
      <label class="ck2"><input type="checkbox" id="pkAgora"> Já escolher as datas das sessões depois de vender</label><div id="pkErr" class="err"></div><button class="btn p">Vender</button></form>`)}
  _om(h)}}

document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fPac')return;
  const sid=val('pkCS'),n=parseInt(val('pkCN')),v=num(val('pkCV')),ag=!!(document.getElementById('pkAgora')||{}).checked,cid=f.dataset.id;
  if(!sid&&!(n>0)&&!val('pkCV')){pxFlag=ag?cid:null;return}
  e.preventDefault();e.stopImmediatePropagation();
  if(!(sid&&n>0&&v>0)){const er=document.getElementById('pkErr');if(er)er.textContent='Pacote personalizado: escolha o procedimento e preencha as sessões e o valor.';return}
  const forma=val('pkForma'),p={id:uid(),cli:cid,serv:sid,total:n,usadas:0,datas:[],valor:v,data:T},pn=parseInt(val('pkValN'));
  if(pn>0){const u=val('pkValU')||'dias';p.val={n:pn,un:u};p.ate=somaTempo(T,pn,u)}
  S.pacotes.push(p);
  if(forma==='Crediário')S.conta.push({id:uid(),cli:cid,data:T,desc:'Pacote '+SV(sid).nome+', '+n+' sessões',valor:v});
  else S.caixa.push({id:uid(),data:T,cli:cid,desc:C(cid).nome+', Pacote '+SV(sid).nome,n:C(cid).nome,s:SV(sid).nome,tipo:'entrada',valor:v,forma,cat:'Atendimento'});
  save();render();toast('Pacote vendido');
  if(ag)pxAgendar(p.id);else verCli(cid)},true);
document.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fPac'||!pxFlag)return;
  const cid=pxFlag;pxFlag=null;const p=S.pacotes[S.pacotes.length-1];if(p&&p.cli===cid)pxAgendar(p.id)});

document.addEventListener('submit',e=>{const f=e.target;if(!f||!f.id||f.id.indexOf('fPx')!==0)return;e.preventDefault();
  const p=pxPac(f.dataset.id);if(!p||(!pxAdm()&&f.id!=='fPxAg'))return;p.datas=p.datas||[];
  if(f.id==='fPxReg'){const d=val('pxRegD'),er=document.getElementById('pxErrR');
    if(!d)return;if(d>T){er.textContent='Para uma data futura, use Agendar sessões.';return}
    if(p.usadas>=p.total){er.textContent='Todas as sessões já foram feitas.';return}
    if(p.usadas+1+pxPlan(p).length>p.total){er.textContent='Já há sessões agendadas que ocupam o resto do pacote. Cancele uma na agenda ou aumente o total.';return}
    p.datas.push(d);p.datas.sort();p.usadas=(+p.usadas||0)+1;save();render();toast('Sessão '+p.usadas+' de '+p.total+' registrada');pxSess(p.id)}
  else if(f.id==='fPxTot'){const t=parseInt(val('pxTot'));const min=(+p.usadas||0)+pxPlan(p).length;
    if(!(t>=Math.max(1,min))){toast('O total não pode ser menor que as sessões feitas e agendadas ('+min+').');return}
    p.total=t;save();render();toast('Total de sessões: '+t);pxSess(p.id)}
  else if(f.id==='fPxData'){const i=+f.dataset.i,d=val('pxDt');if(!d||d>T)return;
    if(i>=0)p.datas[i]=d;else p.datas.push(d);p.datas.sort();save();render();toast('Data salva');pxSess(p.id)}
  else if(f.id==='fPxAg'){const sv=SV(p.serv),prof=val('pxProf'),pref=+val('pxSala')||0,er=document.getElementById('pxErr'),novos=[];
    const ds=[...document.querySelectorAll('.pxd')].map(x=>x.value),hs=[...document.querySelectorAll('.pxh')].map(x=>x.value);
    const desfaz=()=>novos.forEach(a=>{const i=S.agenda.indexOf(a);if(i>=0)S.agenda.splice(i,1)});
    if(!ds.length||ds.length>pxRest(p)){er.textContent='Escolha quantas sessões agendar (restam '+pxRest(p)+').';return}
    for(let i=0;i<ds.length;i++){const data=ds[i],hora=hs[i],ini=mi(hora),fim=ini+sv.dur,rot='Sessão '+(i+1)+' ('+fd(data)+' às '+hora+'): ';
      if(!data){desfaz();er.textContent='Escolha a data da sessão '+(i+1)+'.';return}
      if(data<T){desfaz();er.textContent=rot+'a data já passou. Para sessões já feitas, use Registrar sessão feita.';return}
      if(p.ate&&data>p.ate){desfaz();er.textContent=rot+'fora do prazo do pacote (vale até '+fd(p.ate)+').';return}
      let sala;
      if(prof==='led'){const conf=S.agenda.find(a=>a.prof===prof&&a.data===data&&ativo(a)&&lap(a,ini,fim));if(conf){desfaz();er.textContent=rot+PF(prof).nome+' já tem '+C(conf.cli).nome+' às '+conf.hora+'.';return}}
      else{sala=salaLivre(data,ini,fim,pref);if(!sala||(pref&&sala!==pref)){desfaz();er.textContent=rot+(pref&&sala?'a sala '+pref+' está ocupada; a sala '+sala+' está livre.':'as duas salas estão ocupadas nesse horário.');return}}
      const a={id:uid(),data,hora,prof,serv:p.serv,cli:p.cli,status:'agendado',dur:sv.dur,pac:p.id,...(sala?{sala}:{})};S.agenda.push(a);novos.push(a)}
    ui.dia=novos[0].data;save();render();toast(novos.length+' sessão'+(novos.length>1?'ões agendadas':' agendada'));pxSess(p.id)}
});

document.addEventListener('click',e=>{const b=e.target.closest('[data-px]');if(!b)return;const k=b.dataset.px,id=b.dataset.id;
  if(k==='sess')pxSess(id);
  else if(k==='agendar')pxAgendar(id);
  else if(k==='preencher')pxRows(parseInt(val('pxQtd'))||1,false);
  else if(k==='editData')pxEditData(id,+b.dataset.i);
  else if(k==='infoData')pxEditData(id,-1);
  else if(k==='rmFeita'){const p=pxPac(id);if(!p||!confirm('Remover esta sessão feita? Ela volta a ficar disponível no pacote.'))return;p.datas.splice(+b.dataset.i,1);p.usadas=Math.max(0,(+p.usadas||0)-1);save();render();toast('Sessão removida');pxSess(id)}
  else if(k==='abrirAg')verAg(id);
  else if(k==='ficha'){const p=pxPac(id);if(p)verCli(p.cli)}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='pxQtd')pxRows(parseInt(t.value)||1,true)});

/* ===== LED Day: agenda do fim de semana (só Sala 1) + baixa de venda ao clicar =====
   Cada horário é um agendamento prof 'led', sala 1, led:1. "Dar baixa" conclui o atendimento e lança no caixa
   (cat 'LED Day', s 'Led' como as edições antigas), com nota de serviço pendente como na aba Vendas (liga/desliga). */
{
const LED_SEED=[];
const REGRAS=[[/super premium/,'pacote super premium'],[/premium/,'pacote premium'],[/intermedi/,'pacote intermediario'],[/essencial/,'pacote essencial'],[/meia perna/,'meia perna'],[/perna/,'perna completa'],[/virilha/,'virilha'],[/axila/,'axilas'],[/buco/,'buco'],[/braco/,'bracos'],[/contorno/,'contorno de barba'],[/barba/,'barba completa'],[/nadega|gluteo/,'nadegas']];
const chaveSv=s=>norm(s.nome).replace(/^led day[,·\s]+/,'');
const ledSv=k=>S.servs.find(s=>s.cat==='LED Day'&&chaveSv(s)===k);
const ledGen=()=>S.servs.find(s=>s.cat==='LED Day'&&/area nao anotada/.test(norm(s.nome)));
const nomeCurto=s=>s.nome.replace(/^LED Day[,·]\s*/,'');
const titulo=n=>n.split(' ').map(w=>/^(da|de|do|das|dos|e)$/i.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
const ledSab=d=>{const x=new Date(d+'T12:00').getDay();return x===6?d:x===0?addD(-1,d):addD(6-x,d)};
const notaOn=()=>localStorage.getItem('clinica-led-nota')!=='0';
const temServ=s=>/(essencial|intermedi|super|premium|axila|virilha|buco|braco|barba|perna|meia|nadega|contorno|gluteo)/.test(norm(s));

/* texto colado -> linhas (sem criar nada) */
function ledParse(txt,sab){const rows=[];let dia=null,livres=0;
  for(const raw of String(txt).split(/\r?\n/)){const l=raw.trim();if(!l)continue;const nl=norm(l);
    if(/^(sabado|domingo)\b/.test(nl)){dia=nl.startsWith('sab')?sab:addD(1,sab);continue}
    const m=l.match(/^(\d{1,2})\s*[:h.]\s*(\d{2})\s*[-–—]*\s*(.*)$/);if(!m||!dia)continue;
    let t=m[3].trim();if(!t){livres++;continue}
    let svc='',vp=null,nota='';const par=t.match(/\(([^)]*)\)/);if(par){svc=par[1].trim();t=t.replace(par[0],' ')}
    t=t.replace(/\s+/g,' ').trim();
    const pm=t.match(/\s+(?:R\$\s*)?(\d{2,}(?:[.,]\d{1,2})?)\s*$/);if(pm){vp=num(pm[1]);t=t.slice(0,pm.index).trim()}
    if(!svc){const w=t.split(' ');const i=w.findIndex((x,k)=>k>=1&&temServ(x));if(i>0){svc=w.slice(i).join(' ');t=w.slice(0,i).join(' ')}}
    if(/\bled day\b/i.test(t)){t=t.replace(/\s*\bled day\b\s*/i,' ').trim();nota='Led Day'}
    const ac=t.match(/^(.*?)\s+(e\s+(?:filha|filho|mae|mãe|amiga|amigo|irma|irmã|irmao|irmão)\b.*)$/i);if(ac){t=ac[1];nota=(nota?nota+', ':'')+ac[2]}
    const nv=t.match(/^(.*?)\s+(novo|nova)$/i);if(nv){t=nv[1];nota=(nota?nota+', ':'')+nv[2].toLowerCase()}
    const nome=titulo(t.trim());if(!nome)continue;
    const partes=norm(svc).split(/\s+e\s+|\+|,|\//).map(x=>x.trim()).filter(Boolean);let soma=0,durT=0,n=0,sobra=0;const labs=[];let primeiro=null;
    for(const p of partes){const r=REGRAS.find(([re])=>re.test(p));const sv=r&&ledSv(r[1]);if(sv){if(!primeiro)primeiro=sv;soma+=sv.preco||0;durT+=sv.dur||0;n++;labs.push(nomeCurto(sv))}else sobra++}
    const sv=primeiro||ledGen();const prev=vp!=null?vp:(n?soma:null);
    rows.push({data:dia,hora:pad(+m[1])+':'+m[2],nome,serv:sv&&sv.id,vp:prev>0?prev:null,desc:labs.join(' + ')||(svc?titulo(svc):'Atendimento'),nota:[svc&&(!n||sobra>0)?svc:'',nota].filter(Boolean).join(' · '),conf:sobra>0||!(prev>0),dur:durT||(sv&&sv.dur)||15,orig:l})}
  const dias=[...new Set(rows.map(r=>r.data))];
  for(const d of dias){const L=rows.filter(r=>r.data===d).sort((a,b)=>mi(a.hora)-mi(b.hora));L.forEach((r,i)=>{const nx=L[i+1];if(nx){const gap=mi(nx.hora)-mi(r.hora);r.dur=Math.max(5,Math.min(r.dur,gap))}})}
  return {rows,livres}}

function ledCriar(rows){let n=0;for(const r of rows){const cli=cliPorNome(r.nome);
    if(S.agenda.some(a=>a.led&&a.data===r.data&&a.hora===r.hora&&a.cli===cli))continue;
    S.agenda.push({id:uid(),data:r.data,hora:r.hora,prof:'led',sala:1,led:1,serv:r.serv,cli,status:'agendado',dur:r.dur,...(r.vp?{vp:r.vp}:{}),desc:r.desc,...(r.nota?{nota:r.nota}:{}),...(r.conf?{conf:1}:{})});n++}
  return n}

function ledSeed(){if(EHF)return;for(const [sab,txt] of LED_SEED){const k='clinica-ledseed-'+sab;if(localStorage.getItem(k))continue;
    if(S.agenda.some(a=>a.led&&a.data>=sab&&a.data<=addD(1,sab))){localStorage.setItem(k,'1');continue}
    const {rows}=ledParse(txt,sab);if(!rows.length)continue;ledCriar(rows);localStorage.setItem(k,'1');save()}}

function ledBaixa(a,o){const nome=C(a.cli).nome,v=Math.round(o.valor*100)/100,cx=uid(),dt=a.data<=T?a.data:T;
  a.status='concluido';a.valor=v;a.forma=o.forma;a.com=false;a.pct=0;a.cx=cx;a.baixa=T;a.ts=Date.now();if(o.desc)a.desc=o.desc;delete a.pid;
  if(o.forma==='Crediário')S.conta.push({id:cx,cli:a.cli,data:dt,desc:'LED Day: '+a.desc+' (crediário)',valor:v});
  else S.caixa.push({id:cx,data:dt,cli:a.cli,desc:nome+', LED Day '+a.desc,n:nome,s:'Led',tipo:'entrada',valor:v,forma:o.forma,cat:'LED Day'});
  if(o.nota){const pid=uid();(S.pend=S.pend||[]).push({id:pid,data:T,cli:a.cli,cliNome:nome,cpf:o.cpf||'',desc:'LED Day, '+a.desc,valor:v,forma:o.forma,status:'pendente',num:'',cx,led:1,ts:Date.now()});a.pid=pid}
  save();render();toast(nome+': '+brl(v)+(o.forma==='Crediário'?' no crediário':' no caixa ('+o.forma+')')+(a.pid?', nota pendente':''));
  try{imprimirRec({clinica:S.fiscal.razao,cnpj:S.fiscal.cnpj,titulo:'COMPROVANTE DE SERVICO',cliente:nome,itens:[{nome:'LED Day, '+a.desc,qtd:1,preco:v}],total:v,forma:o.forma,rodape:'Nota fiscal sera enviada depois'})}catch(e){}}

function ledDesfaz(a){if(!a.cx){toast('Esta baixa foi feita pela Agenda; ajuste por lá.');return}
  const x=a.pid&&(S.pend||[]).find(p=>p.id===a.pid);
  if(!confirm('Desfazer a baixa de '+C(a.cli).nome+'? O valor sai do caixa'+(x?(x.status==='lancada'?' e a nota, que já estava marcada como lançada, será removida':' e a nota pendente será removida'):'')+'.'))return;
  S.caixa=S.caixa.filter(c=>c.id!==a.cx);S.conta=S.conta.filter(c=>c.id!==a.cx);if(a.pid)S.pend=(S.pend||[]).filter(p=>p.id!==a.pid);
  a.status='agendado';delete a.valor;delete a.forma;delete a.cx;delete a.pid;delete a.baixa;delete a.com;delete a.pct;save();render();toast('Baixa desfeita')}

function ledAbrir(id){const a=S.agenda.find(x=>x.id===id);if(!a)return;const nome=C(a.cli).nome;
  const cab=`<div class="mh"><div><h2>${esc(nome)}</h2><p class="sub">${esc(dlong(a.data))}, ${a.hora}, Sala 1${a.nota?' · '+esc(a.nota):''}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>`;
  if(a.status==='concluido'){openM(cab+`<p>${esc(a.desc||'')}: <b>${brl(a.valor)}</b>, ${esc(a.forma||'')}.</p><div class="row">${a.cx?`<button class="btn d" data-led="desfaz" data-id="${a.id}">Desfazer baixa</button>`:''}<button class="btn" data-act="fechar">Fechar</button></div>`);return}
  openM(cab+`<form id="fLedBaixa" data-id="${a.id}">
    <label>Serviço<input id="lbDesc" maxlength="120" value="${esc(a.desc||'')}"></label>
    <div class="g2"><label>Valor (R$)<input id="lbVal" inputmode="decimal" value="${a.vp?String(a.vp).replace('.',','):''}" placeholder="0,00"></label><label>Forma de pagamento<select id="lbForma">${FORMAS.map(f=>`<option ${f==='Crediário'?'selected':''}>${f}</option>`).join('')}</select></label></div>
    <label>CPF na nota (opcional)<input id="lbCpf" inputmode="numeric" placeholder="000.000.000-00"></label>
    <label class="ck2"><input type="checkbox" id="lbNota" ${notaOn()?'checked':''}> Deixar a nota de serviço pendente (aba Notas fiscais)</label>
    <p class="mut" style="font-size:13px">Crediário vai para a conta da cliente em vez do caixa.</p><div id="lbErr" class="err"></div>
    <div class="row"><button class="btn p">Dar baixa</button><button type="button" class="btn" data-act="stAg" data-id="${a.id}" data-s="faltou">Faltou</button><button type="button" class="btn d" data-act="stAg" data-id="${a.id}" data-s="cancelado">Cancelar horário</button></div></form>`)}

function ledFormNovo(){const dia=ui.ledDia||ledSab(T);const sv=S.servs.filter(s=>s.cat==='LED Day'&&s.preco);
  return `<div class="mh"><h2>Novo horário do LED Day</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fLedNovo">
  <label>Cliente<input id="lnCli" list="dlLedCli" required autocomplete="off" placeholder="Nome da cliente"></label><datalist id="dlLedCli">${S.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist>
  <div class="g2"><label>Dia<input type="date" id="lnDia" value="${dia}" required></label><label>Horário<input type="time" id="lnHora" required></label></div>
  <div class="g2"><label>Serviço<select id="lnServ">${sv.map(s=>`<option value="${s.id}" data-p="${s.preco}">${esc(nomeCurto(s))}, ${brl(s.preco)}</option>`).join('')}</select></label><label>Valor previsto (R$)<input id="lnVal" inputmode="decimal" value="${sv[0]?String(sv[0].preco).replace('.',','):''}"></label></div>
  <p class="mut" style="font-size:13px">Entra na Sala 1.</p><div id="lnErr" class="err"></div><button class="btn p">Agendar</button></form>`}

function ledFormImp(){const sab=ui.ledSab||ledSab(T);
  return `<div class="mh"><h2>Importar agenda do LED Day</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fLedImp">
  <label>Sábado do LED Day<input type="date" id="liSab" value="${sab}" required></label>
  <label>Cole a agenda<textarea id="liTxt" rows="12" style="width:100%;font:inherit" placeholder="Sábado&#10;8:00- Maria (axila)&#10;8:30- Ana (essencial)&#10;&#10;Domingo&#10;10:00- Joana (premium)"></textarea></label>
  <p class="mut" style="font-size:13px">Uma linha por horário: hora, nome e, entre parênteses, o serviço. Linhas de horário sem nome são ignoradas. Quem já está agendado no mesmo horário não é repetido.</p>
  <div id="liPrev" class="mut"></div><div id="liErr" class="err"></div><button class="btn p">Importar</button></form>`}

const ledPrev=()=>{const el=document.getElementById('liPrev');if(!el)return;const sab=val('liSab');if(!sab)return;const {rows,livres}=ledParse(val('liTxt'),sab);
  el.innerHTML=rows.length?`<b>${rows.length}</b> horário(s) reconhecido(s)${livres?`, ${livres} livre(s) ignorado(s)`:''}.${rows.filter(r=>r.conf).length?` <span style="color:var(--warn)">Conferir o valor de: ${rows.filter(r=>r.conf).map(r=>esc(r.nome)).join(', ')}.</span>`:''}`:'Nada reconhecido ainda.'};

function ledLinha(a,adm){const nome=C(a.cli).nome,st=ST[a.status]||['',''],pend=a.status==='agendado'||a.status==='confirmado';
  const sv=a.desc||nomeCurto(SV(a.serv));
  const acao=!adm?'':pend?`<select class="ledf" aria-label="Forma de pagamento de ${esc(nome)}">${FORMAS.map(f=>`<option ${f==='Crediário'?'selected':''}>${f}</option>`).join('')}</select> <button class="btn p s" data-led="baixa" data-id="${a.id}">Dar baixa</button>`
    :a.status==='concluido'?`<span class="mut" style="font-size:13px">${esc(a.forma||'')}</span> <button class="btn s" data-led="desfaz" data-id="${a.id}">Desfazer</button>`
    :`<button class="btn s" data-act="stAg" data-id="${a.id}" data-s="agendado">Reabrir</button>`;
  const ed=`<button class="btn s" data-led="edit" data-id="${a.id}" title="Mudar horário${adm?' e preço':''}">Editar</button>`;
  const acao2=adm?acao+' '+ed:ed;
  const val=!adm?'':a.status==='concluido'?`<b>${brl(a.valor)}</b>`:a.vp?brl(a.vp):'<span class="mut">a definir</span>';
  return `<tr style="${a.status==='cancelado'||a.status==='faltou'?'opacity:.55':''}"><td class="num" style="white-space:nowrap"><b>${a.hora}</b></td>
  <td><a href="#" data-led="abrir" data-id="${a.id}" style="color:inherit;font-weight:600">${esc(nome)}</a><br><span class="mut" style="font-size:13px">${esc(sv)}${a.nota?' · '+esc(a.nota):''}</span></td>
  ${adm?`<td class="num">${val}${a.conf&&pend?'<br><span class="chip warn">conferir valor</span>':''}</td>`:''}<td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num" style="white-space:nowrap">${acao2}</td></tr>`}

function ledFormEdit(id){const a=S.agenda.find(x=>x.id===id);if(!a)return '';const adm=!EHF,conc=a.status==='concluido';
  const campoVal=!adm?'':conc?`<p class="mut">Valor lançado: <b>${brl(a.valor)}</b> (${esc(a.forma||'')}). Para mudar o valor, desfaça a baixa primeiro.</p>`:`<label>Valor previsto (R$)<input id="leVal" inputmode="decimal" value="${a.vp?String(a.vp).replace('.',','):''}" placeholder="0,00"></label>`;
  return `<div class="mh"><div><h2>Editar horário</h2><p class="sub">${esc(C(a.cli).nome)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fLedEdit" data-id="${a.id}">
  <div class="g2"><label>Dia<input type="date" id="leDia" value="${a.data}" required></label><label>Horário<input type="time" id="leHora" value="${a.hora}" required></label></div>
  <label>Serviço<input id="leDesc" maxlength="120" value="${esc(a.desc||'')}"></label>
  ${campoVal}
  <div id="leErr" class="err"></div><div class="row"><button class="btn p">Salvar</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div></form>`}

function ledFormPrecos(){const L=S.servs.filter(s=>s.cat==='LED Day');
  return `<div class="mh"><h2>Preços do LED Day</h2><button class="x" data-act="fechar" aria-label="Fechar">×</button></div><form id="fLedPrecos">
  ${L.map(s=>`<label>${esc(nomeCurto(s))}<input class="lpv" data-sid="${s.id}" inputmode="decimal" value="${s.preco?String(s.preco).replace('.',','):''}" placeholder="0,00"></label>`).join('')||'<p class="mut">Nenhum serviço do LED Day cadastrado.</p>'}
  <label class="ck2"><input type="checkbox" id="lpAplica" checked> Aplicar o novo preço aos horários que ainda não tiveram baixa</label>
  <p class="mut" style="font-size:13px">Horários já com baixa não mudam. Horários com mais de um serviço somados mantêm o valor; mude por Editar.</p>
  <div id="lpErr" class="err"></div><button class="btn p">Salvar preços</button></form>`}

const _led=R.led;
R.led=()=>{const adm=!EHF;ledSeed();
  const eds=[...new Set(S.agenda.filter(a=>a.led).map(a=>ledSab(a.data)))].sort();
  if(!ui.ledSab||!eds.includes(ui.ledSab))ui.ledSab=eds.find(s=>addD(1,s)>=T)||eds[eds.length-1]||null;
  const sab=ui.ledSab,dom=sab?addD(1,sab):null;if(sab&&ui.ledDia!==sab&&ui.ledDia!==dom)ui.ledDia=T===dom?dom:sab;
  let old='';if(adm){try{old=_led().replace(/^<div class="head">[\s\S]*?<\/p><\/div><div class="row"><\/div><\/div>/,'')}catch(e){old=''}}
  const btns=adm?`<button class="btn" data-led="togNota" title="Vale para todas as baixas feitas aqui">Nota pendente ao dar baixa: ${notaOn()?'ligada':'desligada'}</button><button class="btn" data-led="imp">Importar agenda</button><button class="btn" data-led="precos">Preços</button><button class="btn p" data-led="novo">Novo horário</button>`:`<button class="btn p" data-led="novo">Novo horário</button>`;
  const cab=head('LED Day','Fim de semana de serviços limitados, só na Sala 1.',btns);
  if(!sab)return cab+`<div class="card"><h2>Nenhuma agenda do LED Day ainda</h2><p class="mut">Use <b>Importar agenda</b> para colar a lista do fim de semana (Sábado e Domingo) ou <b>Novo horário</b> para marcar um por um.</p></div>`+old;
  const dia=ui.ledDia,L=S.agenda.filter(a=>a.led&&a.data===dia).sort((a,b)=>mi(a.hora)-mi(b.hora));
  const at=L.filter(a=>ativo(a)),fe=at.filter(a=>a.status==='concluido'),fa=at.filter(a=>a.status!=='concluido');
  const rec=fe.filter(a=>a.forma!=='Crediário').reduce((s,a)=>s+(+a.valor||0),0),cred=fe.filter(a=>a.forma==='Crediário').reduce((s,a)=>s+(+a.valor||0),0),falta=fa.reduce((s,a)=>s+(+a.vp||0),0);
  const lab=d=>(d===sab?'Sábado ':'Domingo ')+fd(d).slice(0,5);
  const eTabs=eds.length>1?`<div class="tabs" style="margin-bottom:8px">${eds.slice().reverse().map(s=>`<button data-led="ed" data-d="${s}" class="${s===sab?'on':''}">${fd(s).slice(0,5)} e ${fd(addD(1,s)).slice(0,5)}</button>`).join('')}</div>`:'';
  const dTabs=`<div class="tabs" style="margin-bottom:12px">${[sab,dom].map(d=>`<button data-led="dia" data-d="${d}" class="${d===dia?'on':''}">${lab(d)} <span class="mut">(${S.agenda.filter(a=>a.led&&a.data===d&&ativo(a)).length})</span></button>`).join('')}</div>`;
  const kp=adm?`<div class="kpis"><div class="kpi"><span>Atendimentos</span><b>${fe.length} de ${at.length}</b><span>${fa.length?fa.length+' ainda sem baixa':'todos com baixa'}</span></div><div class="kpi"><span>Recebido (caixa)</span><b style="color:var(--ok)">${brl0(rec)}</b><span>Pix, dinheiro e cartão</span></div><div class="kpi"><span>No crediário</span><b style="color:var(--warn)">${brl0(cred)}</b><span>a receber das clientes</span></div><div class="kpi"><span>Falta dar baixa</span><b style="color:var(--warn)">${brl0(falta)}</b><span>previsto pela tabela</span></div></div>`:'';
  const tab=`<div class="card"><h2>Sala 1, ${esc(dlong(dia))}</h2><div class="scroll"><table><thead><tr><th>Hora</th><th>Cliente e serviço</th>${adm?'<th class="num">Valor</th>':''}<th>Situação</th><th></th></tr></thead><tbody>${L.map(a=>ledLinha(a,adm)).join('')||`<tr><td colspan="5" class="mut">Nenhum horário neste dia.</td></tr>`}</tbody></table></div>
  ${adm?'<p class="note">A forma de pagamento já vem em <b>Crediário</b> (o valor vai para a conta da cliente). Se ela pagar na hora, troque para Pix, dinheiro ou cartão na linha e clique em <b>Dar baixa</b>: o valor entra no caixa como LED Day. Em qualquer forma, inclusive crediário, a baixa aparece em Notas fiscais como nota de serviço pendente (se a chave lá em cima estiver ligada). Clique no nome para mudar valor/serviço ou marcar falta.</p>':''}</div>`;
  return cab+eTabs+dTabs+kp+tab+(old?`<h2 style="margin:24px 0 8px">Edições anteriores</h2>`+old:'')};

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-led]');if(!b)return;e.preventDefault();const k=b.dataset.led,id=b.dataset.id;
  if(k==='ed'){ui.ledSab=b.dataset.d;ui.ledDia=b.dataset.d;render()}
  else if(k==='dia'){ui.ledDia=b.dataset.d;render()}
  else if(k==='novo')openM(ledFormNovo());
  else if(k==='abrir')ledAbrir(id);
  else if(k==='edit')openM(ledFormEdit(id));
  else if(EHF)return;
  else if(k==='precos')openM(ledFormPrecos());
  else if(k==='imp'){openM(ledFormImp())}
  else if(k==='togNota'){localStorage.setItem('clinica-led-nota',notaOn()?'0':'1');render();toast('Nota pendente ao dar baixa: '+(notaOn()?'ligada':'desligada'))}
  else if(k==='baixa'){const a=S.agenda.find(x=>x.id===id);if(!a||a.status==='concluido')return;const sel=b.closest('tr').querySelector('.ledf');
    if(!(a.vp>0)){ledAbrir(id);return}ledBaixa(a,{desc:a.desc,valor:a.vp,forma:sel?sel.value:'Crediário',cpf:'',nota:notaOn()})}
  else if(k==='desfaz'){const a=S.agenda.find(x=>x.id===id);if(a){closeM();ledDesfaz(a)}}
});
document.addEventListener('change',e=>{const t=e.target;if(!t)return;
  if(t.id==='lnServ'){const o=t.selectedOptions[0],v=document.getElementById('lnVal');if(o&&v)v.value=String(o.dataset.p||'').replace('.',',')}
  else if(t.id==='liSab')ledPrev()});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='liTxt')ledPrev()});
document.addEventListener('submit',e=>{const f=e.target;if(!f||!f.id||f.id.indexOf('fLed')!==0)return;e.preventDefault();
  if(f.id==='fLedBaixa'){const a=S.agenda.find(x=>x.id===f.dataset.id),er=document.getElementById('lbErr'),v=num(val('lbVal')),cpf=val('lbCpf').trim();if(!a||EHF)return;
    if(!(v>0)){er.textContent='Informe um valor maior que zero.';return}if(cpf&&!cpfOk(cpf)){er.textContent='CPF inválido.';return}
    closeM();ledBaixa(a,{desc:val('lbDesc').trim()||a.desc,valor:v,forma:val('lbForma'),cpf,nota:document.getElementById('lbNota').checked})}
  else if(f.id==='fLedEdit'){const a=S.agenda.find(x=>x.id===f.dataset.id),er=document.getElementById('leErr');if(!a)return;
    const dia=val('leDia'),hora=val('leHora'),conc=a.status==='concluido';
    if(!dia||!hora){er.textContent='Preencha o dia e o horário.';return}
    if(S.agenda.some(x=>x.id!==a.id&&x.led&&x.data===dia&&x.hora===hora&&x.cli===a.cli&&ativo(x))){er.textContent='Essa cliente já está agendada nesse horário.';return}
    a.data=dia;a.hora=hora;const d=val('leDesc').trim();if(d)a.desc=d;
    if(!EHF&&!conc&&document.getElementById('leVal')){const v=num(val('leVal'));if(v>0){if(v!==a.vp)delete a.conf;a.vp=v}else delete a.vp}
    a.ts=Date.now();ui.ledSab=ledSab(dia);ui.ledDia=dia;closeM();save();render();toast('Horário atualizado: '+C(a.cli).nome+' às '+hora)}
  else if(f.id==='fLedPrecos'){if(EHF)return;const er=document.getElementById('lpErr'),ap=document.getElementById('lpAplica').checked;let n=0,m=0;
    const novos=[...document.querySelectorAll('.lpv')].map(i=>({s:S.servs.find(x=>x.id===i.dataset.sid),v:i.value.trim()===''?0:num(i.value)}));
    if(novos.some(x=>x.v<0)){er.textContent='Preço não pode ser negativo.';return}
    for(const {s,v} of novos){if(!s||v===(+s.preco||0))continue;s.preco=v;n++;
      if(ap)for(const a of S.agenda)if(a.led&&a.serv===s.id&&(a.status==='agendado'||a.status==='confirmado')&&a.desc===nomeCurto(s)){if(v>0){a.vp=v;delete a.conf}else delete a.vp;a.ts=Date.now();m++}}
    closeM();if(n){save();render()}toast(n?n+' preço(s) mudado(s)'+(ap&&m?', '+m+' horário(s) atualizado(s)':''):'Nenhuma mudança')}
  else if(f.id==='fLedNovo'){const er=document.getElementById('lnErr'),nm=val('lnCli').trim(),dia=val('lnDia'),hora=val('lnHora'),sv=SV(val('lnServ')),vp=num(val('lnVal'));
    if(!nm||!dia||!hora){er.textContent='Preencha cliente, dia e horário.';return}
    const cli=cliPorNome(nm);if(S.agenda.some(a=>a.led&&a.data===dia&&a.hora===hora&&a.cli===cli&&ativo(a))){er.textContent='Essa cliente já está agendada nesse horário.';return}
    S.agenda.push({id:uid(),data:dia,hora,prof:'led',sala:1,led:1,serv:sv.id,cli,status:'agendado',dur:sv.dur||15,...(vp>0?{vp}:{}),desc:nomeCurto(sv)});
    ui.ledSab=ledSab(dia);ui.ledDia=dia;closeM();save();render();toast('Agendado: '+nm+' às '+hora)}
  else if(f.id==='fLedImp'){const er=document.getElementById('liErr'),sab=val('liSab');
    if(!sab||new Date(sab+'T12:00').getDay()!==6){er.textContent='Escolha a data de um sábado.';return}
    const {rows}=ledParse(val('liTxt'),sab);if(!rows.length){er.textContent='Não reconheci nenhum horário. Use linhas como "8:00- Maria (axila)".';return}
    const n=ledCriar(rows);ui.ledSab=sab;ui.ledDia=sab;closeM();save();render();toast(n+' horário(s) importado(s)'+(n<rows.length?', '+(rows.length-n)+' já existiam':''))}
});
}


/* ===== Vendas: desconto nos produtos, que sai do lucro =====
   O desconto vale para os produtos do carrinho (serviços têm o valor digitado). Divide-se entre os itens na proporção do valor,
   a NFC-e sai com o preço já descontado, e cada item guarda lista, desconto (dsc) e custo do dia, para o lucro da venda não mudar depois. */
{
ui.vd=ui.vd||{t:'R$',v:''};
const r2=x=>Math.round(x*100)/100;
const lista=i=>+P(i.prod).preco||+i.preco||0;
const vdSub=()=>r2(ui.cart.reduce((s,i)=>s+i.qtd*lista(i),0));
const vdCusto=()=>r2(ui.cart.reduce((s,i)=>s+i.qtd*(+P(i.prod).custo||0),0));
const vdPedido=sub=>{const v=Math.max(0,num(ui.vd.v));return ui.vd.t==='%'?r2(sub*v/100):r2(v)};
const vdTotal=sub=>Math.min(vdPedido(sub),sub);
const pc=x=>x.toFixed(1).replace('.',',')+'%';
function vdInfo(){if(!ui.cart.length)return 'Adicione produtos para ver o lucro da venda.';
  const sub=vdSub(),d=vdTotal(sub),custo=vdCusto(),net=r2(sub-d),luc=r2(net-custo),sc=ui.cart.some(i=>!(+P(i.prod).custo>0));
  return `Produtos ${brl(sub)}${d?` · desconto <b>−${brl(d)}</b> (${pc(d/sub*100)})`:''} · custo ${brl(custo)} · <b style="color:${luc<0?'var(--bad)':'var(--ok)'}">lucro ${brl(luc)}</b>${d?` (sem desconto: ${brl(r2(sub-custo))})`:''}`
   +(sc?'<br>Tem produto sem custo cadastrado: o lucro é o valor vendido menos o desconto. Cadastre o custo no Estoque para ver o lucro real.':'')
   +(luc<0?'<br><b style="color:var(--bad)">Atenção: venda abaixo do custo.</b>':'')}
const vdBox=()=>`<div id="vdBox" style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:12px 0"><div class="row" style="align-items:end;gap:10px"><label style="width:140px;margin:0">Desconto nos produtos<input id="vdVal" inputmode="decimal" autocomplete="off" value="${esc(ui.vd.v)}" placeholder="0,00"></label><label style="width:80px;margin:0">em<select id="vdTipo"><option value="R$" ${ui.vd.t==='R$'?'selected':''}>R$</option><option value="%" ${ui.vd.t==='%'?'selected':''}>%</option></select></label><div id="vdInfo" class="mut" style="font-size:13px;flex:1 1 260px">${vdInfo()}</div></div></div>`;
const vdNet=()=>{const sub=vdSub();return r2(sub-vdTotal(sub))};
function vdAtualiza(){const i=document.getElementById('vdInfo');if(i)i.innerHTML=vdInfo();
  const t=document.querySelector('#fVenda div[style*="font-size:28px"]');if(t)t.textContent=brl(vdNet()+vxSomaS())}
function vdVenda(v){let d=0,c=0,sc=false;for(const i of v.itens||[]){d+=+i.dsc||0;const cu=i.custo!=null?+i.custo:(+P(i.prod).custo||0);c+=i.qtd*cu;if(!(cu>0))sc=true}return {d:r2(d),l:r2((+v.total||0)-c),sc}}
{const _r3=R.vendas;R.vendas=()=>{if(!ui.cart.length&&ui.vd.v)ui.vd.v='';let h=_r3();if(EHF||!/id="fVenda"/.test(h))return h;
  h=h.replace(/<div class="g2"><label>Forma de pagamento<select id="vForma">/,m=>vdBox()+m);
  h=h.replace(/(<div style="font-size:28px;font-weight:800">)[^<]*(<\/div>)/,(m,a,b)=>a+brl(vdNet()+vxSomaS())+b);
  h=h.replace('<th class="num">Total</th></tr></thead>','<th class="num">Desconto</th><th class="num">Lucro</th><th class="num">Total</th></tr></thead>');
  h=h.replace(/(<tr class="ck" data-act="verNF" data-id="([^"]+)">[\s\S]*?)(<td class="num">[^<]*<\/td>)(<\/tr>)/g,(m,a,id,tot,z)=>{const v=S.vendas.find(x=>x.id===id);if(!v)return m;const x=vdVenda(v);
    return a+`<td class="num">${x.d?'−'+brl(x.d):'—'}</td><td class="num" style="color:${x.l<0?'var(--bad)':'inherit'}">${brl(x.l)}${x.sc?'*':''}</td>`+tot+z});
  const mes=T.slice(0,7),vs=S.vendas.filter(v=>String(v.data).startsWith(mes)),tot=vs.reduce((s,v)=>s+(+v.total||0),0),ds=vs.reduce((s,v)=>s+vdVenda(v).d,0),lu=vs.reduce((s,v)=>s+vdVenda(v).l,0),sc=vs.some(v=>vdVenda(v).sc);
  h=h.replace('<div class="card"><h2>Vendas com nota</h2>',m=>`<div class="kpis" style="margin-bottom:12px"><div class="kpi"><span>Produtos vendidos no mês</span><b>${brl0(tot)}</b><span>${vs.length} venda(s) com nota</span></div><div class="kpi"><span>Descontos dados</span><b style="color:var(--warn)">${brl0(ds)}</b><span>já descontados do lucro</span></div><div class="kpi"><span>Lucro dos produtos</span><b style="color:var(--ok)">${brl0(lu)}</b><span>${sc?'* há produto sem custo cadastrado':'valor vendido menos o custo'}</span></div></div>`+m);
  if(sc)h=h.replace(/(<p class="note">Hoje as vendas de produto)/,'<p class="note">* Venda com produto sem custo cadastrado: o lucro mostrado é o valor vendido menos o desconto.</p>$1');
  return h}}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='vdVal'){ui.vd.v=t.value;vdAtualiza()}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='vdTipo'){ui.vd.t=t.value;vdAtualiza()}});
/* captura o envio (em window, antes do listener de captura do fluxo de vendas): põe o preço já descontado nos itens e devolve o preço de lista logo depois */
window.addEventListener('submit',e=>{const f=e.target;if(!f||f.id!=='fVenda'||EHF||!ui.cart.length)return;
  const sub=vdSub(),pedido=vdPedido(sub);
  if(pedido>sub+0.005){const er=document.getElementById('vErr');if(er)er.textContent='O desconto é maior que o total dos produtos.';e.preventDefault();e.stopImmediatePropagation();return}
  const d=vdTotal(sub);let resto=d;const L=ui.cart.map(i=>({i,l:r2(i.qtd*lista(i)),old:i.preco}));
  L.forEach((x,k)=>{const sh=k===L.length-1?resto:r2(d*x.l/(sub||1));resto=r2(resto-sh);const i=x.i;
    i.lista=lista(i);i.custo=+P(i.prod).custo||0;i.preco=r2((x.l-sh)/i.qtd);i.dsc=r2(x.l-i.preco*i.qtd)});
  setTimeout(()=>{L.forEach(x=>{x.i.preco=x.old})},0)},true);
}

/* ===== Vendas agrupadas: mesmo usuário, mesmo cliente, no mesmo momento = uma venda só, com o total =====
   1) Vendas dos funcionários (cada item entra separado): agrupa por autor + cliente com intervalo de até 90 s entre itens.
   2) Aba Vendas da administradora: lista "Vendas do dia" (produtos, serviços, exames e LED Day) com nome, horário e total; clicar mostra todos os itens. */
{
const GAP=90000,r2=x=>Math.round(x*100)/100;
const hhmm=ts=>ts?new Date(ts).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
const vpBy=id=>VP().find(v=>v.id===id);
const cut=(t,n)=>t.length>n?t.slice(0,n)+'…':t;

/* ---- grupos das vendas dos funcionários ---- */
function vgAgrupa(L){const a=L.slice().sort((x,y)=>(x.criado||0)-(y.criado||0)),G=[],last={};
  for(const v of a){const k=(v.autor||'')+'|'+norm(v.cliNome||'');let g=last[k];
    if(!g||!v.criado||!g.fim||v.criado-g.fim>GAP){g={k,L:[],fim:v.criado||0};G.push(g);last[k]=g}
    g.L.push(v);if(v.criado)g.fim=v.criado}
  return G.sort((x,y)=>y.fim-x.fim)}
const vgTot=L=>{const vivos=L.filter(v=>v.status!=='cancelada');return r2((vivos.length?vivos:L).reduce((s,v)=>s+(+v.valor||0),0))};
vpTabela=function(L,adm){const G=vgAgrupa(L);
  const b=(k,n,c,id)=>`<button class="btn s ${c||''}" data-vp="${k}" data-id="${id}">${n}</button>`;
  const rows=G.map(g=>{
    if(g.L.length===1){const v=g.L[0],st=VPST[v.status]||['',''];let ac='';
      if(v.status==='aguardando')ac=(adm?b('aprovar','Aprovar','p',v.id)+' ':'')+b('edit','Editar','',v.id)+' '+b('cancel','Cancelar','d',v.id);
      else if(v.status==='aprovada'&&adm)ac=v.tipo==='prod'?'<span class="mut" style="font-size:12px">cancele pela nota</span>':b('edit','Editar','',v.id)+' '+b('cancel','Estornar','d',v.id);
      return `<tr><td class="num">${vpQuando(v)}</td>${adm?`<td>${esc(v.autor||'')}</td>`:''}<td>${esc(vpDesc(v))}<br><span class="mut">${esc(v.cliNome||'Consumidor final')} · ${esc(v.forma||'')}</span></td><td class="num">${brl(v.valor)}</td><td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num">${ac}</td></tr>`}
    const ids=g.L.map(v=>v.id).join(','),sts=[...new Set(g.L.map(v=>v.status))],st=sts.length===1?(VPST[sts[0]]||['','']):['Parcial','warn'],ag=g.L.some(v=>v.status==='aguardando');
    const formas=[...new Set(g.L.map(v=>v.forma).filter(Boolean))].join(', '),v0=g.L[0];
    const ac=`<button class="btn s" data-vg="itens" data-ids="${ids}">Ver itens</button>`+(adm&&ag?` <button class="btn s p" data-vg="aprovar" data-ids="${ids}">Aprovar tudo</button>`:'');
    return `<tr class="ck" data-vg="itens" data-ids="${ids}"><td class="num">${vpQuando(v0)}</td>${adm?`<td>${esc(v0.autor||'')}</td>`:''}<td><b>${g.L.length} itens</b>: ${esc(cut(g.L.map(vpDesc).join(' · '),90))}<br><span class="mut">${esc(v0.cliNome||'Consumidor final')} · ${esc(formas)}</span></td><td class="num"><b>${brl(vgTot(g.L))}</b></td><td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num">${ac}</td></tr>`}).join('');
  return `<div class="scroll"><table><thead><tr><th>Quando</th>${adm?'<th>Quem</th>':''}<th>Venda</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${rows||`<tr><td colspan="${adm?6:5}" class="mut">Nenhuma venda.</td></tr>`}</tbody></table></div>`};

function vgItens(ids){const L=ids.map(vpBy).filter(Boolean);if(!L.length)return;const v0=L[0],adm=!EHF,ag=L.filter(v=>v.status==='aguardando').length;
  const b=(k,n,c,id)=>`<button class="btn s ${c||''}" data-vg="item" data-k="${k}" data-id="${id}" data-ids="${ids.join(',')}">${n}</button>`;
  openM(`<div class="mh"><div><h2>${esc(v0.cliNome||'Consumidor final')}</h2><p class="sub">${vpQuando(v0)} · ${esc(v0.autor||'')} · ${L.length} itens</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <div class="scroll"><table><thead><tr><th>Item</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${L.map(v=>{const st=VPST[v.status]||['',''];
    const ac=v.status==='aguardando'?b('edit','Editar','',v.id)+' '+b('cancel','Cancelar','d',v.id):v.status==='aprovada'&&adm&&v.tipo!=='prod'?b('cancel','Estornar','d',v.id):'';
    return `<tr style="${v.status==='cancelada'?'opacity:.55;text-decoration:line-through':''}"><td>${esc(vpDesc(v))}<br><span class="mut" style="font-size:13px">${esc(v.forma||'')}</span></td><td class="num">${brl(v.valor)}</td><td><span class="chip ${st[1]}">${st[0]}</span></td><td class="num">${ac}</td></tr>`}).join('')}</tbody></table></div>
  <p style="text-align:right;font-size:22px;font-weight:800;margin:12px 0">Total ${brl(vgTot(L))}</p>
  <div class="row">${adm&&ag?`<button class="btn p" data-vg="aprovar" data-ids="${ids.join(',')}">Aprovar tudo (${ag})</button>`:''}${ag?`<button class="btn d" data-vg="cancelar" data-ids="${ids.join(',')}">Cancelar pendentes</button>`:''}<button class="btn" data-act="fechar">Fechar</button></div>`)}

function vgAprovar(ids){const L=ids.map(vpBy).filter(v=>v&&v.status==='aguardando');if(!L.length)return;
  const PR=L.filter(v=>v.tipo==='prod'),SE=L.filter(v=>v.tipo!=='prod'),servs=()=>SE.forEach(v=>vpApprove(v.id));
  if(!PR.length){closeM();servs();return}
  if(PR.length===1&&!SE.length){closeM();vpApprove(PR[0].id);return}
  const f=PR[0],ini=Date.now(),nrej=S.rej.length,total=r2(PR.reduce((s,v)=>s+(+v.valor||0),0));closeM();
  emitir({id:f.id,data:T,cliNome:f.cliNome,cpf:f.cpf,forma:f.forma,total,itens:PR.flatMap(v=>(v.itens||[]).map(i=>({...i})))});
  const t=setInterval(()=>{if(S.vendas.some(x=>x.id===f.id)){clearInterval(t);PR.forEach(v=>{v.status='aprovada';v.apr=Date.now()});save();servs();render();toast(L.length+' itens aprovados numa só nota')}
    else if(S.rej.length>nrej||Date.now()-ini>20000){clearInterval(t);toast('A nota foi rejeitada: nada foi aprovado. Corrija e aprove de novo.')}},500)}
function vgCancelar(ids){const L=ids.map(vpBy).filter(v=>v&&v.status==='aguardando');if(!L.length)return;
  if(!confirm('Cancelar '+L.length+' item(ns) desta venda?'))return;L.forEach(v=>v.status='cancelada');closeM();save();render();toast('Venda cancelada')}

/* ---- lista unificada "Vendas do dia" (administradora) ---- */
function vgLinhas(d){const out=[],nomeCli=id=>{const n=id&&C(id).nome;return n&&n!=='Não identificada'?n:''};
  for(const v of S.vendas.filter(x=>x.data===d)){const vp=vpBy(v.id),ts=(vp&&vp.criado)||(v.nf&&v.nf.ts)||v.ts||0;
    for(const i of v.itens||[])out.push({ts,seller:vp?vp.autor:'Administração',nome:nomeCli(v.cli)||'Consumidor final',tipo:'prod',desc:((P(i.prod)||{}).nome||'Produto')+(i.qtd>1?' ×'+i.qtd:''),valor:r2(i.qtd*i.preco),dsc:+i.dsc||0,forma:v.forma,venda:v.id})}
  for(const x of (S.pend||[]).filter(p=>p.data===d&&!p.led)){const vp=vpBy(x.vp||x.id),cx=S.caixa.find(c=>c.id===x.cx);
    out.push({ts:(vp&&vp.criado)||x.ts||0,seller:vp?vp.autor:'Administração',nome:x.cliNome||nomeCli(x.cli)||'Consumidor final',tipo:cx&&cx.cat==='Exame'?'exame':'serv',desc:x.desc,valor:+x.valor||0,forma:x.forma})}
  for(const a of S.agenda.filter(a=>a.led&&a.status==='concluido'&&a.baixa===d&&a.cx))
    out.push({ts:a.ts||0,seller:'Administração',nome:C(a.cli).nome,tipo:'led',desc:'LED Day, '+(a.desc||''),valor:+a.valor||0,forma:a.forma});
  return out}
function vgGrupos(lin){const a=lin.slice().sort((x,y)=>x.ts-y.ts),G=[],last={};
  for(const l of a){const k=l.seller+'|'+norm(l.nome);let g=last[k];
    if(!l.ts||!g||!g.fim||l.ts-g.fim>GAP){g={k,L:[],ts:l.ts,fim:l.ts,nome:l.nome,seller:l.seller};G.push(g);if(l.ts)last[k]=g}
    g.L.push(l);if(l.ts)g.fim=l.ts}
  G.forEach(g=>g.total=r2(g.L.reduce((s,l)=>s+l.valor,0)));return G.sort((x,y)=>(y.ts||0)-(x.ts||0))}
let vgCache=[];
const TIPO={prod:['Produto','acc'],serv:['Serviço','ok'],exame:['Exame','ok'],led:['LED Day','warn']};
function vgCard(){const d=ui.vgd||T,f=ui.vgf||'todos';
  const G=vgGrupos(vgLinhas(d)).filter(g=>f==='todos'||g.L.some(l=>l.tipo===f||(f==='serv'&&l.tipo==='exame')));vgCache=G;
  const tot=r2(G.reduce((s,g)=>s+g.total,0));
  return `<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:center"><h2>Vendas ${d===T?'de hoje':'de '+fd(d).slice(0,5)}</h2><div class="row"><input type="date" id="vgData" value="${d}" aria-label="Dia das vendas"><select id="vgFiltro" aria-label="Tipo de venda">${[['todos','Tudo'],['prod','Produtos'],['serv','Serviços e exames'],['led','LED Day']].map(([k,n])=>`<option value="${k}" ${k===f?'selected':''}>${n}</option>`).join('')}</select></div></div>
  <div class="scroll"><table><thead><tr><th>Hora</th><th>Cliente</th><th class="num">Total</th></tr></thead><tbody>${G.map((g,i)=>`<tr class="ck" data-vg="det" data-i="${i}"><td class="num">${hhmm(g.ts)}</td><td><b>${esc(g.nome)}</b><br><span class="mut" style="font-size:13px">${g.L.length} ${g.L.length>1?'itens':'item'}${g.seller&&g.seller!=='Administração'?' · '+esc(g.seller):''}</span></td><td class="num"><b>${brl(g.total)}</b></td></tr>`).join('')||'<tr><td colspan="3" class="mut">Nenhuma venda neste dia.</td></tr>'}</tbody></table></div>
  <p class="note">${G.length?`<b>${G.length}</b> venda(s), total <b>${brl(tot)}</b>. `:''}Vendas do mesmo cliente, feitas pela mesma pessoa no mesmo momento, aparecem juntas. Clique numa venda para ver todos os itens.</p></div>`}
function vgDet(i){const g=vgCache[i];if(!g)return;const vendas=[...new Set(g.L.map(l=>l.venda).filter(Boolean))],formas=[...new Set(g.L.map(l=>l.forma).filter(Boolean))].join(', ');
  openM(`<div class="mh"><div><h2>${esc(g.nome)}</h2><p class="sub">${fd(ui.vgd||T)}${g.ts?' às '+hhmm(g.ts):''}${g.seller&&g.seller!=='Administração'?' · '+esc(g.seller):''} · ${g.L.length} ${g.L.length>1?'itens':'item'}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <div class="scroll"><table><thead><tr><th>Item</th><th class="num">Valor</th></tr></thead><tbody>${g.L.map(l=>{const t=TIPO[l.tipo]||['',''];return `<tr><td>${esc(l.desc)} <span class="chip ${t[1]}">${t[0]}</span>${l.dsc?` <span class="mut" style="font-size:13px">desconto −${brl(l.dsc)}</span>`:''}<br><span class="mut" style="font-size:13px">${esc(l.forma||'')}</span></td><td class="num">${brl(l.valor)}</td></tr>`}).join('')}</tbody></table></div>
  <p style="text-align:right;font-size:22px;font-weight:800;margin:12px 0">Total ${brl(g.total)}</p>
  <div class="row">${vendas.map(id=>`<button class="btn" data-act="verNF" data-id="${id}">Ver nota</button>`).join('')}<button class="btn" data-act="fechar">Fechar</button></div>`)}

if(!EHF){const _r4=R.vendas;R.vendas=()=>{const h=_r4();return h.replace('<div class="card"><h2>Vendas com nota</h2>',m=>vgCard()+m)}}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vg]');if(!b)return;const k=b.dataset.vg,ids=(b.dataset.ids||'').split(',').filter(Boolean);
  if(k==='itens')vgItens(ids);
  else if(k==='aprovar'){if(!EHF)vgAprovar(ids)}
  else if(k==='cancelar')vgCancelar(ids)
  else if(k==='det')vgDet(+b.dataset.i)
  else if(k==='item'){const id=b.dataset.id,a=b.dataset.k;if(a==='edit')vpEdit(id);else if(a==='cancel'){vpCancel(id);vgItens(ids)}}});
document.addEventListener('change',e=>{const t=e.target;if(!t)return;
  if(t.id==='vgData'&&t.value){ui.vgd=t.value;render()}
  else if(t.id==='vgFiltro'){ui.vgf=t.value;render()}});
}

/* ===== Clientes › Com pacote em andamento: uma linha por pacote, com Lançar sessão feita, Agendar e Sessões ===== */
{
const pkRows=()=>{const q=norm(ui.busca||'');return S.pacotes.filter(p=>(+p.usadas||0)<(+p.total||0)&&(!q||norm(C(p.cli).nome).includes(q))).sort((a,b)=>C(a.cli).nome.localeCompare(C(b.cli).nome))};
function pkTabela(){const adm=pxAdm(),L=pkRows();
  const rows=L.map(p=>{const sv=SV(p.serv),pl=pxPlan(p),rest=pxRest(p),venc=p.ate&&p.ate<T;
    return `<tr><td><span data-act="verCli" data-id="${p.cli}" style="cursor:pointer;font-weight:600;text-decoration:underline">${esc(C(p.cli).nome)}</span><br><span class="mut" style="font-size:13px">${esc(sv.nome)}</span></td>
    <td><span class="chip acc">${p.usadas} de ${p.total} feitas</span><div class="prog" style="margin-top:4px"><i style="width:${Math.min(100,(p.usadas/Math.max(1,p.total))*100)}%"></i></div></td>
    <td>${pl.length?pl.slice(0,3).map(a=>fd(a.data).slice(0,5)+' às '+a.hora).join('<br>')+(pl.length>3?'<br>+'+(pl.length-3)+' agendadas':''):'<span class="mut">nenhuma</span>'}${rest>0?`<br><span class="mut" style="font-size:12px">${rest} sem data</span>`:''}</td>
    <td>${p.ate?`<span class="chip ${venc?'bad':''}">${venc?'Vencido em ':'até '}${fd(p.ate).slice(0,5)}</span>`:'<span class="mut">sem prazo</span>'}</td>
    <td class="num" style="white-space:nowrap">${adm?`<button class="btn s" data-pk="reg" data-id="${p.id}">Lançar sessão feita</button> `:''}${rest>0?`<button class="btn s p" data-px="agendar" data-id="${p.id}">Agendar</button> `:''}<button class="btn s" data-px="sess" data-id="${p.id}">Sessões</button></td></tr>`}).join('');
  return `<div class="scroll card" style="padding:4px 8px"><table><thead><tr><th>Cliente e pacote</th><th>Sessões</th><th>Agendadas</th><th>Prazo</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="mut">Nenhum pacote em andamento.</td></tr>'}</tbody></table></div>
  <p class="note"><b>Lançar sessão feita</b> anota a sessão no dia em que foi feita. <b>Agendar</b> sobe na agenda o dia e o horário que a cliente marcou (a administradora e as funcionárias podem fazer). <b>Sessões</b> mostra todas as sessões do pacote.</p>`}
function pkReg(pid){const p=pxPac(pid);if(!p)return;
  openM(`<div class="mh"><div><h2>Lançar sessão feita</h2><p class="sub">${esc(C(p.cli).nome)}, ${esc(SV(p.serv).nome)}, ${p.usadas} de ${p.total} feitas</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
  <form id="fPxReg" data-id="${p.id}"><div class="g2"><label>Data em que foi feita<input type="date" id="pxRegD" value="${T}" max="${T}" required></label><div style="align-self:end"><button class="btn p">Lançar sessão</button></div></div>
  <p class="mut" style="font-size:13px">Anota a sessão no pacote na data escolhida. Para baixar insumos do estoque e lançar comissão, conclua o atendimento pela agenda.</p><div id="pxErrR" class="err"></div></form>`)}
if(!EHF){const _rc=R.clientes;R.clientes=()=>{const h=_rc();return ui.cf==='pac'?h.replace(/<div class="scroll card" style="padding:4px 8px">[\s\S]*?<\/table><\/div>/,()=>pkTabela()):h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pk]');if(b&&b.dataset.pk==='reg'&&pxAdm())pkReg(b.dataset.id)});
}


/* ===== Tributação: apuração do mês com serviços (LED Day, atendimentos, exames) e produtos (NFC-e) =====
   Serviços: base = o que entrou no caixa no mês (regime de caixa) x alíquotas da aba Serviços (ISS, PIS, COFINS).
   Produtos: NFC-e autorizadas do mês x categorias fiscais desta aba (ICMS, PIS, COFINS). */
{
const _trib0=R.tributacao;
const SERV_OUTROS=['Atendimento','Serviços','Exame'];

function apuraMes(m){
  const I=IMPS(),ent=S.caixa.filter(c=>c.tipo==='entrada'&&c.data.startsWith(m));
  const soma=cats=>ent.filter(c=>cats.includes(c.cat));
  const serv=(nome,arr,obs)=>{const b=arr.reduce((s,c)=>s+(+c.valor||0),0);
    return {nome,obs,n:arr.length,b,iss:b*I.iss/100,icms:0,pis:b*I.pis/100,cof:b*I.cofins/100}};
  const au=S.vendas.filter(v=>v.data.startsWith(m)&&v.nf.status==='Autorizada');
  const itens=au.flatMap(v=>v.itens),t=trib(itens);
  const prod={nome:'Produtos (NFC-e autorizadas)',obs:'ICMS, PIS e COFINS das categorias fiscais abaixo',n:au.length,b:itens.reduce((s,i)=>s+i.qtd*i.preco,0),iss:0,icms:t.icms,pis:t.pis,cof:t.cofins};
  const rows=[serv('LED Day',soma(['LED Day']),'baixas feitas na aba LED Day e lançamentos antigos do LED'),
    serv('Atendimentos, serviços e exames',soma(SERV_OUTROS),'agenda concluída, serviços vendidos e exames'),
    serv('Pagamento de conta (crediário)',soma(['Pagamento de conta']),'cliente pagando algo que ficou em aberto; tratado como serviço'),
    prod];
  const tot=rows.reduce((o,r)=>{for(const k of ['b','iss','icms','pis','cof'])o[k]+=r[k];return o},{b:0,iss:0,icms:0,pis:0,cof:0});
  const led=S.agenda.filter(a=>a.led&&a.status==='concluido'&&(a.baixa||a.data).startsWith(m));
  const cred=led.filter(a=>a.forma==='Crediário'&&S.conta.some(c=>c.id===a.cx)).reduce((s,a)=>s+(+a.valor||0),0);
  const pend=(S.pend||[]).filter(p=>p.led&&p.status==='pendente');
  return {rows,tot,baixas:led.length,cred,pend:pend.length,pendV:pend.reduce((s,p)=>s+(+p.valor||0),0)};
}

R.tributacao=()=>{
  const m=ui.mes,A=apuraMes(m),hd=head('Tributação','Categorias fiscais dos produtos e as alíquotas que vão em cada nota');
  let old=_trib0();if(old.startsWith(hd))old=old.slice(hd.length);
  const imp=r=>r.iss+r.icms+r.pis+r.cof;
  const card=`<div class="card" style="margin-bottom:18px"><h2>Impostos de ${mesNome(m)} (estimativa)</h2>
  <div class="scroll"><table><thead><tr><th>Origem</th><th class="num">Recebido</th><th class="num">ISS</th><th class="num">ICMS</th><th class="num">PIS</th><th class="num">COFINS</th><th class="num">Imposto</th></tr></thead><tbody>
  ${A.rows.map(r=>`<tr><td><b>${esc(r.nome)}</b><br><span class="mut" style="font-size:12px">${r.n} lançamento${r.n===1?'':'s'}, ${esc(r.obs)}</span></td><td class="num">${brl(r.b)}</td><td class="num">${brl(r.iss)}</td><td class="num">${brl(r.icms)}</td><td class="num">${brl(r.pis)}</td><td class="num">${brl(r.cof)}</td><td class="num"><b>${brl(imp(r))}</b></td></tr>`).join('')}
  <tr><td><b>Total do mês</b></td><td class="num"><b>${brl(A.tot.b)}</b></td><td class="num">${brl(A.tot.iss)}</td><td class="num">${brl(A.tot.icms)}</td><td class="num">${brl(A.tot.pis)}</td><td class="num">${brl(A.tot.cof)}</td><td class="num"><b>${brl(imp(A.tot))}</b></td></tr></tbody></table></div>
  <p class="note" style="margin-top:10px"><b>LED Day:</b> ${A.baixas} baixa${A.baixas===1?'':'s'} feita${A.baixas===1?'':'s'} na aba LED Day neste mês${A.cred?`, ${brl(A.cred)} ainda no crediário (entra aqui quando a cliente pagar)`:''}${A.pend?`; ${A.pend} nota${A.pend===1?'':'s'} de serviço pendente${A.pend===1?'':'s'} (${brl(A.pendV)}) em Notas fiscais`:''}.</p>
  <p class="note">Serviços: o valor é o que entrou no caixa no mês, com ISS, PIS e COFINS das alíquotas da aba <a href="#" data-trb="serv">Serviços</a>. Produtos: só as NFC-e autorizadas, com as categorias fiscais abaixo. Venda no crediário só conta quando for paga. É uma estimativa: o contador confirma a base e as alíquotas.</p></div>`;
  return head('Tributação','Impostos do mês e categorias fiscais dos produtos',`<input type="month" id="mes" class="btn" value="${ui.mes}">`)+card+old};

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-trb="serv"]');if(!b)return;e.preventDefault();go('servicos')});
}

/* ===== Notas fiscais: toda baixa do LED Day aparece em "Serviços para lançar nota" (inclusive crediário) =====
   As baixas já feitas ganham a linha uma única vez (localStorage 'clinica-ledpend-retro'). */
{
function ledPendRetro(){if(EHF||localStorage.getItem('clinica-ledpend-retro'))return;
  if(localStorage.getItem('clinica-led-nota')==='0'){localStorage.setItem('clinica-ledpend-retro','1');return}
  S.pend=S.pend||[];let n=0;
  for(const a of S.agenda){if(!(a.led&&a.status==='concluido'&&a.cx&&!a.pid))continue;
    if(S.pend.some(p=>p.cx===a.cx))continue;
    if(!S.caixa.some(c=>c.id===a.cx)&&!S.conta.some(c=>c.id===a.cx))continue;
    const pid=uid();S.pend.push({id:pid,data:a.baixa||a.data||T,cli:a.cli,cliNome:C(a.cli).nome,cpf:'',desc:'LED Day, '+(a.desc||''),valor:+a.valor||0,forma:a.forma||'',status:'pendente',num:'',cx:a.cx,led:1,ts:a.ts||Date.now()});a.pid=pid;n++}
  localStorage.setItem('clinica-ledpend-retro','1');if(n){save();toast(n+' baixa(s) do LED Day entraram em Notas fiscais')}}
const _notas0=R.notas;R.notas=()=>{ledPendRetro();return _notas0()};
}

/* ===== v43: Clientes e Estoque mais editaveis, Vendas + Notas unificados, e nova aba Produtos da loja ===== */
{
  const adm=!ROLEF&&!EHF;
  ui.vnTab=ui.vnTab||'vendas';
  const LOJA={loaded:false,loading:false,err:'',midia:{},q:'',filtro:'todos'};

  if(!document.getElementById('v43Css')){
    const st=document.createElement('style');
    st.id='v43Css';
    st.textContent=`.v43-in{width:100%;box-sizing:border-box;padding:5px 7px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:inherit;font:inherit;font-size:13px}
.v43-num{text-align:right;font-variant-numeric:tabular-nums}
.v43-qty{display:inline-flex;align-items:center;gap:4px;margin-bottom:4px}
.v43-qty input{width:64px;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:inherit;font:inherit;font-size:13px;text-align:center}
.v43-step{min-width:26px;padding:3px 7px !important;line-height:1.1}
.v43-thumb{width:52px;height:52px;border-radius:8px;border:1px solid var(--line);background:#fff;object-fit:contain;display:block;cursor:pointer}
.v43-nofoto{width:52px;height:52px;border-radius:8px;border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--mut);text-align:center;cursor:pointer;line-height:1.1;padding:2px;box-sizing:border-box}
.v43-vntabs{margin:0 0 14px !important}
.v43-ltrow{display:grid;grid-template-columns:1.2fr 1fr 0.7fr auto;gap:8px;align-items:center;margin-bottom:8px}
@media(max-width:600px){.v43-ltrow{grid-template-columns:1fr 1fr}}`;
    document.head.appendChild(st);
  }

  const lojaOrigin=()=>{
    try{if(document.referrer)return new URL(document.referrer).origin}catch(e){}
    return (location.protocol==='http:'||location.protocol==='https:')?location.origin:'';
  };

  async function lojaFetch(force){
    if(LOJA.loading)return;
    if(LOJA.loaded&&!force)return;
    LOJA.loading=true;LOJA.err='';
    if(ui.view==='loja')render();
    try{
      const r=await fetch('/_api/loja/admin/pedidos',{headers:syncH()});
      if(!r.ok)throw new Error('Erro '+r.status+' ao carregar produtos da loja');
      const raw=await r.json();
      const d=raw&&raw.json?raw.json:raw;
      const map={};
      (d.produtos||[]).forEach(p=>{
        map[p.id]={fotoUrl:p.fotoUrl||'',descricao:p.descricao||'',visivel:p.visivel!==false};
      });
      LOJA.midia=map;LOJA.loaded=true;LOJA.err='';
    }catch(e){
      LOJA.err=e.message||'Não consegui carregar os dados da loja';
    }finally{
      LOJA.loading=false;
      if(ui.view==='loja')render();
    }
  }

  async function lojaSalvarMidia(produtoId,{fotoUrl,descricao,visivel}){
    const foto=String(fotoUrl||'').trim();
    const desc=String(descricao||'').trim();
    if(foto&&!/^(https?:\/\/|\/_cdn\/)/i.test(foto)){
      throw new Error('A URL da foto precisa começar com https://, http:// ou /_cdn/');
    }
    const r=await fetch('/_api/loja/admin/produto-midia',{
      method:'POST',
      headers:syncH(),
      body:JSON.stringify({json:{produtoId,fotoUrl:foto||null,descricao:desc||null,visivel:!!visivel}})
    });
    const raw=await r.json().catch(()=>({}));
    if(!r.ok){
      const msg=(raw&&raw.error)||(raw&&raw.json&&raw.json.message)||('Erro '+r.status+' ao salvar mídia');
      throw new Error(msg);
    }
    LOJA.midia[produtoId]={fotoUrl:foto,descricao:desc,visivel:!!visivel};
    LOJA.loaded=true;
  }

  function editarCli(id){
    const c=S.clientes.find(x=>x.id===id);if(!c)return;
    const outros=adm?S.clientes.filter(x=>x.id!==id).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')):[];
    const temHist=S.agenda.some(a=>a.cli===id)||S.caixa.some(x=>x.cli===id)||S.conta.some(x=>x.cli===id)||S.pacotes.some(p=>p.cli===id)||S.vendas.some(v=>v.cli===id);
    openM(`<div class="mh"><div><h2>Editar cliente</h2><p class="sub">${esc(c.nome)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fV43Cli" data-id="${c.id}">
      <label>Nome completo<input id="v43CNome" maxlength="140" value="${esc(c.nome||'')}" required></label>
      <div class="g2">
        <label>Telefone / WhatsApp<input id="v43CTel" inputmode="tel" maxlength="40" value="${esc(c.tel||'')}" placeholder="(91) 99999-9999"></label>
        <label>CPF<input id="v43CCpf" inputmode="numeric" maxlength="20" value="${esc(c.cpf||'')}" placeholder="000.000.000-00"></label>
      </div>
      <label>Data de nascimento<input id="v43CNasc" type="date" value="${esc(c.nasc||'')}"></label>
      <label>Observações da cliente<textarea id="v43CObs" rows="3" maxlength="500" placeholder="Preferências, alergias, anotações...">${esc(c.obs||'')}</textarea></label>
      <div id="v43CliErr" class="err"></div>
      <div class="row"><button class="btn p">Salvar alterações</button><button type="button" class="btn" data-act="verCli" data-id="${c.id}">Voltar à ficha</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div>
    </form>
    ${adm?`<details style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px">
      <summary style="cursor:pointer"><b>Unificar duplicada ou excluir cliente</b></summary>
      <div style="margin-top:10px">
        <label>Se esta cliente está repetida com outro nome, escolha o cadastro antigo para juntar aqui:
          <select id="v43CMerge"><option value="">Escolha o outro cadastro…</option>${outros.map(o=>`<option value="${o.id}">${esc(o.nome)}${o.tel?' ('+esc(o.tel)+')':''}</option>`).join('')}</select>
        </label>
        <button type="button" class="btn" data-v43="mergeCli" data-id="${c.id}">Unificar em ${esc(c.nome)}</button>
        <p class="note">Todos os agendamentos, pagamentos, crediário, pacotes e vendas do cadastro escolhido passam para ${esc(c.nome)}, e o cadastro antigo é removido.</p>
        <hr style="border:0;border-top:1px solid var(--line);margin:12px 0">
        ${temHist?'<p class="mut" style="font-size:13px">Esta cliente já tem histórico/lançamentos. Se excluir, o histórico fica sem nome vinculado.</p>':''}
        <button type="button" class="btn d" data-v43="delCli" data-id="${c.id}">Excluir cliente</button>
      </div>
    </details>`:''}`);
  }

  function editarConta(ctId){
    if(!adm)return;
    const x=S.conta.find(q=>q.id===ctId);if(!x)return;
    openM(`<div class="mh"><div><h2>Editar lançamento na conta</h2><p class="sub">${esc(C(x.cli).nome)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fV43Conta" data-id="${x.id}" data-cli="${x.cli}">
      <label>Descrição<input id="v43CtDesc" maxlength="160" value="${esc(x.desc||'')}" required></label>
      <div class="g2">
        <label>Data<input id="v43CtD" type="date" value="${esc(x.data||T)}" required></label>
        <label>Valor (R$)<input id="v43CtVal" inputmode="decimal" value="${String(x.valor).replace('.',',')}" required></label>
      </div>
      <p class="mut" style="font-size:13px">Valor positivo aumenta a dívida no crediário; valor negativo (ex.: -150,00) representa pagamento ou abatimento.</p>
      <div id="v43CtErr" class="err"></div>
      <div class="row">
        <button class="btn p">Salvar</button>
        <button type="button" class="btn" data-act="verCli" data-id="${x.cli}">Voltar à ficha</button>
        <button type="button" class="btn d" data-v43="delContaModal" data-id="${x.id}" style="margin-left:auto">Excluir</button>
      </div>
    </form>`);
  }

  function editarPac(pacId){
    if(!adm)return;
    const p=S.pacotes.find(q=>q.id===pacId);if(!p)return;
    openM(`<div class="mh"><div><h2>Editar pacote</h2><p class="sub">${esc(C(p.cli).nome)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fV43Pac" data-id="${p.id}" data-cli="${p.cli}">
      <label>Procedimento<select id="v43PkServ">${S.servs.map(s=>`<option value="${s.id}" ${s.id===p.serv?'selected':''}>${esc(s.nome)}</option>`).join('')}</select></label>
      <div class="g2">
        <label>Total de sessões<input id="v43PkTot" type="number" min="1" step="1" value="${+p.total||1}" required></label>
        <label>Sessões feitas<input id="v43PkUs" type="number" min="0" step="1" value="${+p.usadas||0}" required></label>
        <label>Valor do pacote (R$)<input id="v43PkVal" inputmode="decimal" value="${String(+p.valor||0).replace('.',',')}" required></label>
        <label>Data da compra<input id="v43PkData" type="date" value="${esc(p.data||T)}"></label>
      </div>
      <label>Válido até (deixe vazio para sem prazo)<input id="v43PkAte" type="date" value="${esc(p.ate||'')}"></label>
      <div id="v43PkErr" class="err"></div>
      <div class="row">
        <button class="btn p">Salvar pacote</button>
        <button type="button" class="btn" data-act="verCli" data-id="${p.cli}">Voltar à ficha</button>
        <button type="button" class="btn d" data-v43="delPacModal" data-id="${p.id}" style="margin-left:auto">Excluir pacote</button>
      </div>
    </form>`);
  }

  function gerenciarLotes(pid){
    if(!adm)return;
    const p=S.produtos.find(x=>x.id===pid);if(!p)return;
    const lotes=(p.lotes&&p.lotes.length)?p.lotes:[{l:'L-'+T,v:'',q:0}];
    const linha=(l,i)=>`<div class="v43-ltrow" data-lt-row="${i}">
      <input class="v43-in v43-lt-l" value="${esc(l.l||'')}" placeholder="Lote" aria-label="Código do lote">
      <input class="v43-in v43-lt-v" type="date" value="${esc(l.v||'')}" aria-label="Validade">
      <input class="v43-in v43-num v43-lt-q" type="number" min="0" step="0.01" value="${+l.q||0}" aria-label="Quantidade">
      <button type="button" class="btn s d" data-v43="rmLote" aria-label="Remover lote">×</button>
    </div>`;
    openM(`<div class="mh"><div><h2>Lotes e validades</h2><p class="sub">${esc(p.nome)} · saldo atual ${fq(qt(p))} ${esc(p.un||'un')}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fV43Lotes" data-id="${p.id}">
      <div class="v43-ltrow mut" style="font-size:12px;margin-bottom:4px"><span>Lote</span><span>Validade</span><span>Quantidade</span><span></span></div>
      <div id="v43LotesList">${lotes.map(linha).join('')}</div>
      <div class="row" style="margin:10px 0"><button type="button" class="btn s" data-v43="addLote">+ Adicionar lote</button></div>
      <p class="note">Lotes com quantidade zero são removidos ao salvar. A soma dos lotes define o saldo total do produto.</p>
      <div class="row"><button class="btn p">Salvar lotes</button><button type="button" class="btn" data-act="fechar">Cancelar</button></div>
    </form>`);
  }

  function lojaEditarModal(pid){
    if(!adm)return;
    const p=S.produtos.find(x=>x.id===pid);if(!p)return;
    const m=LOJA.midia[p.id]||{fotoUrl:'',descricao:'',visivel:true};
    openM(`<div class="mh"><div><h2>Editar produto na loja</h2><p class="sub">${esc(p.nome)}</p></div><button class="x" data-act="fechar" aria-label="Fechar">×</button></div>
    <form id="fV43Loja" data-id="${p.id}">
      <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">
        <div id="v43LjPrev" style="width:76px;height:76px;border-radius:10px;border:1px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto">
          ${m.fotoUrl?`<img src="${esc(m.fotoUrl)}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`:'<span class="mut" style="font-size:11px;text-align:center">Sem foto</span>'}
        </div>
        <div style="flex:1">
          <label class="ck2" style="margin:0 0 6px"><input type="checkbox" id="v43LjVis" ${m.visivel?'checked':''}> Mostrar na loja virtual</label>
          <p class="mut" style="margin:0;font-size:12px">Na loja aparecem produtos de <b>revenda</b> visíveis, com preço acima de R$ 0 e saldo maior que 0.</p>
        </div>
      </div>
      <label>Nome do produto<input id="v43LjNome" maxlength="160" value="${esc(p.nome)}" required></label>
      <div class="g2">
        <label>Preço de venda (R$)<input id="v43LjPreco" type="number" step="0.01" min="0" value="${+p.preco||0}" required></label>
        <label>Saldo em estoque<input id="v43LjSaldo" type="number" step="1" min="0" value="${p.esp?0:qt(p)}" ${p.esp?'disabled':''}></label>
      </div>
      <label>Categoria<select id="v43LjCat">${S.cats.map(c=>`<option value="${c.id}" ${p.cat===c.id?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
      <label>URL da foto (https://... ou /_cdn/...)<input id="v43LjFoto" maxlength="500" value="${esc(m.fotoUrl||'')}" placeholder="/_cdn/static/... ou https://..."></label>
      <label>Descrição para a loja virtual<textarea id="v43LjDesc" rows="4" maxlength="1200" placeholder="Modo de uso, benefícios, indicação...">${esc(m.descricao||'')}</textarea></label>
      <div id="v43LjErr" class="err"></div>
      <div class="row">
        <button class="btn p" id="v43LjSave">Salvar na loja</button>
        ${p.esp?'':`<button type="button" class="btn" data-v43="lotes" data-id="${p.id}">Lotes</button>`}
        <button type="button" class="btn" data-act="fechar">Cancelar</button>
      </div>
    </form>`);
  }

  /* ---- Upgrade A: Clientes mais editável ---- */
  const _rc43=R.clientes;
  R.clientes=()=>{
    let h=_rc43();
    if(ui.cf==='pac'&&adm)return h;
    h=h.replace(/<thead><tr>([\s\S]*?)<\/tr><\/thead>/,(m,cols)=>`<thead><tr>${cols}<th></th></tr></thead>`);
    h=h.replace(/<tr class="ck" data-act="verCli" data-id="([^"]+)">([\s\S]*?)<\/tr>/g,(m,id,tds)=>`<tr class="ck" data-act="verCli" data-id="${id}">${tds}<td class="num" style="white-space:nowrap"><button type="button" class="btn s" data-v43="edCli" data-id="${id}">Editar</button></td></tr>`);
    h=h.replace(/colspan="([25])"/,(m,n)=>`colspan="${+n+1}"`);
    return h;
  };

  const _verCli43=verCli;
  verCli=function(id){
    _verCli43(id);
    const c=S.clientes.find(x=>x.id===id);if(!c)return;
    const sub=md.querySelector('.mh .sub');
    if(sub&&c.cpf&&!sub.textContent.includes(c.cpf)){
      sub.insertAdjacentHTML('beforeend',` · CPF ${esc(c.cpf)}`);
    }
    const agBtn=md.querySelector('[data-act="novoAgCli"]');
    if(agBtn&&!md.querySelector('[data-v43="edCli"]')){
      agBtn.insertAdjacentHTML('afterend',`<button type="button" class="btn" data-v43="edCli" data-id="${id}">Editar dados</button>`);
    }
    if(adm){
      if(c.obs&&agBtn&&agBtn.parentElement&&!md.querySelector('.v43-obs')){
        agBtn.parentElement.insertAdjacentHTML('afterend',`<p class="v43-obs mut" style="margin:0 0 12px;font-size:13px"><b>Observações:</b> ${esc(c.obs)}</p>`);
      }
      md.querySelectorAll('[data-sx="prazo"]').forEach(b=>{
        if(!b.parentElement.querySelector('[data-v43="edPac"]')){
          b.insertAdjacentHTML('afterend',` <button type="button" class="btn s" data-v43="edPac" data-id="${b.dataset.id}">Editar pacote</button>`);
        }
      });
      const ct=S.conta.filter(x=>x.cli===id).sort((a,b)=>a.data.localeCompare(b.data));
      if(ct.length){
        const h2=[...md.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Conta da cliente');
        const tbl=h2&&h2.nextElementSibling&&h2.nextElementSibling.querySelector('table');
        if(tbl){
          const hr=tbl.querySelector('thead tr');
          if(hr)hr.insertAdjacentHTML('beforeend','<th></th>');
          tbl.querySelectorAll('tbody tr').forEach((tr,idx)=>{
            const x=ct[idx];if(!x)return;
            tr.insertAdjacentHTML('beforeend',`<td class="num" style="white-space:nowrap"><button type="button" class="btn s" data-v43="edConta" data-id="${x.id}">Editar</button> <button type="button" class="btn s d" data-v43="delConta" data-id="${x.id}" data-cli="${id}" aria-label="Excluir">×</button></td>`);
          });
        }
      }
    }
  };

  /* ---- Upgrade B, C, D (somente administradora) ---- */
  if(adm){
    const _openM43=openM;
    openM=function(h){
      if(typeof h==='string'&&h.includes('id="fEditProd"')){
        const m=h.match(/id="fEditProd" data-id="([^"]+)"/);
        const p=m&&S.produtos.find(x=>x.id===m[1]);
        if(p){
          const extra=(p.esp?'':`<button type="button" class="btn" data-v43="lotes" data-id="${p.id}">Gerenciar lotes</button>`)+
            `<button type="button" class="btn d" data-v43="delProd" data-id="${p.id}" style="margin-left:auto">Excluir produto</button>`;
          h=h.replace('<button type="button" class="btn" data-act="fechar">Cancelar</button></div></form>',
            '<button type="button" class="btn" data-act="fechar">Cancelar</button>'+extra+'</div></form>');
        }
      }
      _openM43(h);
    };

    /* Upgrade B: Estoque inline editável */
    R.estoque=()=>{
      const F={todos:()=>1,vence:p=>prox(p)&&days(prox(p))<=180,semval:p=>p.lotes.some(l=>!l.v),alertas:p=>estado(p).length};
      const q0=norm(ui.eq||'');
      const acha=p=>!q0||[p.nome,p.codigoBarras,CT(p.cat).nome,...(p.lotes||[]).map(l=>l.l)].some(x=>norm(x).includes(q0));
      const ps=S.produtos.filter(ui.est.startsWith('cat:')?p=>p.cat===ui.est.slice(4):F[ui.est]).filter(acha);
      const val=S.produtos.reduce((s,p)=>s+qt(p)*p.preco,0),un=S.produtos.reduce((s,p)=>s+qt(p),0);
      return head('Estoque',`${fq(un)} unidades de ${S.produtos.length} produtos, ${brl0(val)} a preço de venda`,`<button class="btn p" data-act="novoProd">Novo produto / entrada</button>`)+
      `<div class="row" style="margin-bottom:12px"><input id="estQ" type="search" autocomplete="off" value="${esc(ui.eq||'')}" placeholder="Pesquisar por nome, código de barras, lote ou categoria" aria-label="Pesquisar no estoque" style="flex:1 1 280px">${ui.eq?`<span class="mut">${ps.length} de ${S.produtos.length} produtos</span><button class="btn s" data-act="limpaQ">Limpar</button>`:''}</div>`+
      `<div class="tabs">${[['todos','Todos'],['alertas','Vence em 90 dias ('+alertas()+')'],['vence','Vence em 6 meses'],['semval','Sem validade']].map(([k,n])=>`<button data-act="est" data-k="${k}" class="${ui.est===k?'on':''}">${n}</button>`).join('')}${ui.est.startsWith('cat:')?`<button class="on" data-act="est" data-k="todos">${esc(CT(ui.est.slice(4)).nome)} ×</button>`:''}</div>
      <style>.est{table-layout:fixed;width:100%}.est th,.est td{padding:8px 6px;overflow-wrap:anywhere}.est .tsel{width:100%;max-width:none;box-sizing:border-box;margin-bottom:4px}.est .tsel:last-child{margin-bottom:0}.est .sm{font-size:12px}</style>
      <div class="card" style="padding:4px 8px"><table class="est"><colgroup><col style="width:22%"><col style="width:22%"><col style="width:13%"><col style="width:19%"><col style="width:11%"><col style="width:13%"></colgroup>
      <thead><tr><th>Produto</th><th>Código, categoria e tipo</th><th class="num">Impostos</th><th>Saldo e lotes</th><th class="num">Preço (R$)</th><th>Situação</th></tr></thead><tbody>
      ${ps.map(p=>{
        const c=CT(p.cat),st=c.cst==='60',ir=st?ICMS_REF:c.icms,tot=rd(ir+c.pis+c.cofins);
        return `<tr>
          <td>
            <input class="v43-in" style="font-weight:600;margin-bottom:5px" data-v43-ch="pnome" data-id="${p.id}" value="${esc(p.nome)}" aria-label="Nome de ${esc(p.nome)}">
            <div class="row" style="gap:4px"><button type="button" class="btn s" data-act="editarProd" data-id="${p.id}">Editar</button>${p.esp?'':`<button type="button" class="btn s" data-v43="lotes" data-id="${p.id}">Lotes (${(p.lotes||[]).length})</button>`}</div>
          </td>
          <td>
            ${p.esp?'<span class="mut sm">Sem código de barras</span>':`<input class="tsel" data-ch="barcode" data-id="${p.id}" value="${esc(p.codigoBarras||'')}" placeholder="Código manual" aria-label="Código de barras de ${esc(p.nome)}">`}
            <select class="tsel" data-ch="pcat2" data-id="${p.id}" aria-label="Categoria de ${esc(p.nome)}">${S.cats.map(x=>`<option value="${x.id}" ${p.cat===x.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select>
            <select class="tsel" data-v43-ch="ptipo" data-id="${p.id}" aria-label="Tipo de ${esc(p.nome)}"><option value="revenda" ${p.tipo==='revenda'?'selected':''}>Revenda (vai pra loja/PDV)</option><option value="insumo" ${p.tipo==='insumo'?'selected':''}>Insumo (uso interno)</option></select>
            ${c.ncm?'':'<span class="chip bad">sem NCM</span>'}
          </td>
          <td class="num" title="ICMS ${pct(ir)} + PIS ${pct(c.pis)} + COFINS ${pct(c.cofins)}">
            <b style="color:var(${st?'--ok':'--bad'})">ICMS ${pct(ir)}</b>
            ${st?'<br><span class="chip ok sm">ST</span>':'<br><span class="chip bad sm">Na venda</span>'}
            <br><span class="mut sm">${brl((+p.preco||0)*ir/100)}/un</span>
            <br><span class="mut sm">Tot ${pct(tot)}</span>
          </td>
          <td>
            ${p.esp?'<span class="chip">sem controle</span>':`
              <div class="v43-qty">
                <button type="button" class="btn s v43-step" data-v43="saldoDelta" data-id="${p.id}" data-d="-1" title="Diminuir 1">−</button>
                <input type="number" min="0" step="1" data-v43-ch="psaldo" data-id="${p.id}" value="${qt(p)}" aria-label="Saldo de ${esc(p.nome)}">
                <button type="button" class="btn s v43-step" data-v43="saldoDelta" data-id="${p.id}" data-d="1" title="Aumentar 1">+</button>
              </div><br>`+
              (p.lotes.slice().sort((x,y)=>(x.v||'9').localeCompare(y.v||'9')).map(l=>`<span class="sm" style="white-space:nowrap;color:${l.v&&days(l.v)<0?'var(--bad)':l.v&&days(l.v)<=90?'var(--warn)':'inherit'}">${esc(l.l?l.l+' · ':'')}${fv(l.v)}, ${fq(l.q)} un</span>`).join('<br>')||'<span class="mut sm">sem saldo</span>')}
          </td>
          <td class="num"><input class="v43-in v43-num" type="number" step="0.01" min="0" data-v43-ch="ppreco" data-id="${p.id}" value="${+p.preco||0}" aria-label="Preço de ${esc(p.nome)}"></td>
          <td>${estado(p).map(e=>`<span class="chip ${e[1]}">${e[0]}</span>`).join('<br>')||'<span class="chip ok">OK</span>'}</td>
        </tr>`;
      }).join('')}</tbody></table></div>
      ${S.movs.length?`<h2 style="margin-top:24px">Últimas movimentações</h2><div class="scroll"><table><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="num">Qtd</th><th>Origem</th></tr></thead><tbody>${S.movs.slice(0,15).map(m=>`<tr><td class="num">${fd(m.data).slice(0,5)}</td><td>${esc(P(m.prod).nome)}</td><td><span class="chip ${m.qtd>0?'ok':''}">${m.tipo}</span></td><td class="num">${m.qtd>0?'+':''}${fq(m.qtd)}</td><td class="mut">${esc(m.ref)}</td></tr>`).join('')}</tbody></table></div>`:''}
      <p class="note">Edite nome, código, categoria, tipo, saldo e preço direto na tabela ou clique em <b>Lotes</b> / <b>Editar</b>.</p>`;
    };

    /* Upgrade C & D: menu Vendas e Notas unificado + nova aba Produtos da loja */
    const gProd=GROUPS[1][1];
    const idxNotas=gProd.findIndex(x=>x[0]==='notas');
    if(idxNotas>=0)gProd.splice(idxNotas,1);
    const idxVendas=gProd.findIndex(x=>x[0]==='vendas');
    if(idxVendas>=0)gProd[idxVendas]=['vendas','Vendas e Notas'];
    const idxEst=gProd.findIndex(x=>x[0]==='estoque');
    if(!gProd.some(x=>x[0]==='loja'))gProd.splice(idxEst>=0?idxEst+1:gProd.length,0,['loja','Produtos da loja']);
    TITLES.vendas='Vendas e Notas';
    TITLES.loja='Produtos da loja';

    const _go43=go;
    go=function(v){
      if(v==='notas'){ui.vnTab='notas';return _go43('vendas')}
      if(v==='vendas'){ui.vnTab='vendas'}
      return _go43(v);
    };
    const _render43=render;
    render=function(){
      if(ui.view==='notas'){ui.view='vendas';ui.vnTab='notas'}
      return _render43();
    };
    const _nav43=nav;
    nav=function(){
      _nav43();
      const np=(S.pend||[]).filter(x=>x.status==='pendente').length;
      const b=document.querySelector('#nav [data-v="vendas"]');
      if(b&&np){
        const cur=b.querySelector('.n');
        if(cur)cur.textContent=String((+cur.textContent||0)+np);
        else b.insertAdjacentHTML('beforeend','<span class="n">'+np+'</span>');
      }
    };

    const _rv43=R.vendas,_rn43=R.notas;
    R.vendas=()=>{
      const np=(S.pend||[]).filter(x=>x.status==='pendente').length;
      const vnBar=`<div class="tabs v43-vntabs"><button type="button" data-v43="vnTab" data-k="vendas" class="${ui.vnTab!=='notas'?'on':''}">Vendas</button><button type="button" data-v43="vnTab" data-k="notas" class="${ui.vnTab==='notas'?'on':''}">Notas fiscais${np?` <span class="chip bad" style="margin-left:4px">${np}</span>`:''}</button></div>`;
      const inject=(html,subTxt)=>{
        let out=html.replace(/(<div class="head"><div><h1>)([^<]+)(<\/h1>)/,(_,a,_t,c)=>a+'Vendas e Notas'+c);
        if(subTxt)out=out.replace(/(<div class="head"><div><h1>Vendas e Notas<\/h1>)<p class="sub">[^<]*<\/p>/,`$1<p class="sub">${subTxt}</p>`);
        return out.replace(/(<div class="head">[\s\S]*?<\/div><div class="row">[\s\S]*?<\/div><\/div>)/,'$1'+vnBar);
      };
      if(ui.vnTab==='notas'){
        return inject(_rn43());
      }
      return inject(_rv43());
    };

    /* Upgrade D: Aba Produtos da loja */
    R.loja=()=>{
      if(!LOJA.loaded&&!LOJA.loading)lojaFetch();
      const rev=S.produtos.filter(p=>p.tipo==='revenda').slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
      const rows=rev.map(p=>{
        const m=LOJA.midia[p.id]||{fotoUrl:'',descricao:'',visivel:true};
        const saldoUn=p.esp?0:Math.floor(qt(p));
        const temPreco=(+p.preco||0)>0;
        const temSaldo=p.esp?false:saldoUn>0;
        const naLoja=!p.esp&&m.visivel&&temPreco&&temSaldo;
        return {p,m,saldoUn,temPreco,temSaldo,naLoja};
      });
      const nAtivos=rows.filter(r=>r.naLoja).length;
      const nOcultos=rows.filter(r=>!r.p.esp&&!r.m.visivel).length;
      const nSemFoto=rows.filter(r=>!r.p.esp&&!r.m.fotoUrl).length;
      const nPend=rows.filter(r=>r.p.esp||!r.temPreco||!r.temSaldo).length;

      const q=norm(LOJA.q||'');
      const filtered=rows.filter(r=>{
        if(q&&![r.p.nome,r.p.codigoBarras,CT(r.p.cat).nome,r.m.descricao].some(x=>norm(x).includes(q)))return false;
        if(LOJA.filtro==='ativos')return r.naLoja;
        if(LOJA.filtro==='ocultos')return !r.m.visivel;
        if(LOJA.filtro==='semfoto')return !r.m.fotoUrl;
        if(LOJA.filtro==='pendentes')return r.p.esp||!r.temPreco||!r.temSaldo;
        return true;
      });
      const base=lojaOrigin();
      const btns=`<button type="button" class="btn" data-v43="lojaReload">${LOJA.loading?'Carregando…':'Atualizar fotos'}</button><button type="button" class="btn p" data-act="novoProd">Novo produto</button><a class="btn" href="${base}/loja" target="_blank" rel="noopener">Abrir loja ↗</a><a class="btn" href="${base}/loja-admin" target="_blank" rel="noopener">Pedidos e config ↗</a>`;

      return head('Produtos da loja','Edite nome, foto, descrição, preço, estoque e visibilidade dos produtos que vão para a loja virtual.',btns)+
      (LOJA.err?`<p class="err" style="margin-bottom:12px">${esc(LOJA.err)}</p>`:'')+
      `<div class="kpis">
        <div class="kpi"><span>Aparecendo na loja</span><b style="color:var(--ok)">${nAtivos}</b><span>visíveis com preço e estoque</span></div>
        <div class="kpi"><span>Ocultos na loja</span><b>${nOcultos}</b><span>desativados manualmente</span></div>
        <div class="kpi"><span>Sem foto</span><b style="color:${nSemFoto?'var(--warn)':'var(--ok)'}">${nSemFoto}</b><span>entre produtos de revenda</span></div>
        <div class="kpi"><span>Sem preço ou estoque</span><b>${nPend}</b><span>não aparecem enquanto zerados</span></div>
      </div>
      <div class="row" style="margin-bottom:12px">
        <input id="lojaQ" type="search" autocomplete="off" value="${esc(LOJA.q||'')}" placeholder="Buscar produto, código de barras, categoria ou descrição" style="flex:1 1 280px">
        ${LOJA.q?'<button type="button" class="btn s" data-v43="lojaLimpa">Limpar</button>':''}
      </div>
      <div class="tabs">
        ${[['todos',`Todos de revenda (${rows.length})`],['ativos',`Na loja agora (${nAtivos})`],['ocultos',`Ocultos (${nOcultos})`],['semfoto',`Sem foto (${nSemFoto})`],['pendentes',`Sem preço/estoque (${nPend})`]].map(([k,n])=>`<button type="button" data-v43="lojaF" data-k="${k}" class="${LOJA.filtro===k?'on':''}">${n}</button>`).join('')}
      </div>
      <div class="scroll card" style="padding:4px 8px">
        <table>
          <thead><tr><th>Foto</th><th>Produto e descrição</th><th class="num">Preço (R$)</th><th>Estoque</th><th>Loja</th><th></th></tr></thead>
          <tbody>
            ${filtered.map(r=>{
              const {p,m,saldoUn,temPreco,temSaldo,naLoja}=r;
              const statusChip=p.esp?'<span class="chip">especial (fora da loja)</span>':!m.visivel?'<span class="chip">Oculto</span>':!temPreco?'<span class="chip bad">Sem preço</span>':!temSaldo?'<span class="chip warn">Sem estoque</span>':'<span class="chip ok">Na loja</span>';
              const fotoSrc=m.fotoUrl?((m.fotoUrl.startsWith('/_cdn/')?base+m.fotoUrl:m.fotoUrl)):'';
              return `<tr>
                <td>${fotoSrc?`<img class="v43-thumb" src="${esc(fotoSrc)}" alt="${esc(p.nome)}" data-v43="lojaEdit" data-id="${p.id}">`:`<div class="v43-nofoto" data-v43="lojaEdit" data-id="${p.id}">Sem<br>foto</div>`}</td>
                <td style="min-width:220px">
                  <input class="v43-in" style="font-weight:600;margin-bottom:4px" data-v43-ch="pnome" data-id="${p.id}" value="${esc(p.nome)}" aria-label="Nome de ${esc(p.nome)}">
                  <div class="row" style="gap:6px;align-items:center">${statusChip}<span class="mut" style="font-size:12px">${esc(CT(p.cat).nome)}</span></div>
                  ${m.descricao?`<div class="mut" style="font-size:12px;margin-top:3px">${esc(m.descricao.slice(0,95))}${m.descricao.length>95?'…':''}</div>`:''}
                </td>
                <td class="num" style="width:105px"><input class="v43-in v43-num" type="number" step="0.01" min="0" data-v43-ch="ppreco" data-id="${p.id}" value="${+p.preco||0}" aria-label="Preço de ${esc(p.nome)}"></td>
                <td style="white-space:nowrap">${p.esp?'<span class="mut">—</span>':`<div class="v43-qty"><button type="button" class="btn s v43-step" data-v43="saldoDelta" data-id="${p.id}" data-d="-1">−</button><input type="number" min="0" step="1" data-v43-ch="psaldo" data-id="${p.id}" value="${saldoUn}" aria-label="Estoque de ${esc(p.nome)}"><button type="button" class="btn s v43-step" data-v43="saldoDelta" data-id="${p.id}" data-d="1">+</button></div>`}</td>
                <td><button type="button" class="btn s ${m.visivel?'p':''}" data-v43="lojaVis" data-id="${p.id}">${m.visivel?'Visível':'Oculto'}</button></td>
                <td class="num" style="white-space:nowrap"><button type="button" class="btn s" data-v43="lojaEdit" data-id="${p.id}">Editar na loja</button></td>
              </tr>`;
            }).join('')||'<tr><td colspan="6" class="mut">Nenhum produto encontrado neste filtro.</td></tr>'}
          </tbody>
        </table>
      </div>
      <p class="note">Produtos da loja virtual exibem automaticamente os itens marcados como <b>Visível</b> com categoria de <b>Revenda</b>, preço maior que R$ 0 e estoque maior que 0.</p>`;
    };
  }

  /* ---- Eventos v43 ---- */
  document.addEventListener('click',async e=>{
    const b=e.target.closest&&e.target.closest('[data-v43]');
    if(!b)return;
    e.preventDefault();
    e.stopPropagation();
    const k=b.dataset.v43,id=b.dataset.id;

    if(k==='edCli')editarCli(id);
    else if(k==='edConta')editarConta(id);
    else if(k==='delConta'){
      const x=S.conta.find(q=>q.id===id);if(!x)return;
      if(!confirm('Excluir este lançamento da conta ('+x.desc+')?'))return;
      S.conta=S.conta.filter(q=>q.id!==id);save();render();verCli(x.cli);toast('Lançamento excluído');
    }
    else if(k==='delContaModal'){
      const x=S.conta.find(q=>q.id===id);if(!x)return;
      if(!confirm('Excluir este lançamento da conta?'))return;
      const cid=x.cli;S.conta=S.conta.filter(q=>q.id!==id);save();render();verCli(cid);toast('Lançamento excluído');
    }
    else if(k==='edPac')editarPac(id);
    else if(k==='delPacModal'){
      const p=S.pacotes.find(q=>q.id===id);if(!p)return;
      if(!confirm('Excluir este pacote de '+C(p.cli).nome+'?'))return;
      const cid=p.cli;S.pacotes=S.pacotes.filter(q=>q.id!==id);save();render();verCli(cid);toast('Pacote excluído');
    }
    else if(k==='mergeCli'){
      if(!adm)return;
      const outroId=val('v43CMerge');
      if(!outroId){toast('Escolha a outra cliente para unificar.');return}
      const alvo=S.clientes.find(x=>x.id===id),outro=S.clientes.find(x=>x.id===outroId);
      if(!alvo||!outro)return;
      if(!confirm(`Unificar "${outro.nome}" dentro de "${alvo.nome}"? Todo o histórico de "${outro.nome}" passará para "${alvo.nome}" e o cadastro antigo será removido.`))return;
      [S.agenda,S.caixa,S.conta,S.pacotes,S.vendas,S.pend||[]].forEach(arr=>arr.forEach(item=>{if(item&&item.cli===outroId)item.cli=id}));
      if(!alvo.tel&&outro.tel)alvo.tel=outro.tel;
      if(!alvo.cpf&&outro.cpf)alvo.cpf=outro.cpf;
      if(!alvo.nasc&&outro.nasc)alvo.nasc=outro.nasc;
      if(outro.obs)alvo.obs=alvo.obs?(alvo.obs+'\n'+outro.obs):outro.obs;
      S.clientes=S.clientes.filter(x=>x.id!==outroId);
      save();render();verCli(id);toast('Cadastros unificados em '+alvo.nome);
    }
    else if(k==='delCli'){
      if(!adm)return;
      const c=S.clientes.find(x=>x.id===id);if(!c)return;
      if(!confirm('Excluir permanentemente a cliente "'+c.nome+'"?'))return;
      S.clientes=S.clientes.filter(x=>x.id!==id);
      save();closeM();render();toast('Cliente excluída');
    }
    else if(k==='lotes')gerenciarLotes(id);
    else if(k==='addLote'){
      const list=document.getElementById('v43LotesList');if(!list)return;
      list.insertAdjacentHTML('beforeend',`<div class="v43-ltrow"><input class="v43-in v43-lt-l" value="L-${T}" placeholder="Lote"><input class="v43-in v43-lt-v" type="date" value=""><input class="v43-in v43-num v43-lt-q" type="number" min="0" step="0.01" value="1"><button type="button" class="btn s d" data-v43="rmLote" aria-label="Remover lote">×</button></div>`);
    }
    else if(k==='rmLote'){
      const row=b.closest('.v43-ltrow');if(row)row.remove();
    }
    else if(k==='delProd'){
      if(!adm)return;
      const p=S.produtos.find(x=>x.id===id);if(!p)return;
      if(!confirm('Excluir o produto "'+p.nome+'"?'))return;
      S.produtos=S.produtos.filter(x=>x.id!==id);
      save();closeM();render();toast('Produto excluído');
    }
    else if(k==='saldoDelta'){
      if(!adm)return;
      const p=P(id);if(!p||!p.id||p.esp)return;
      const novo=Math.max(0,rd(qt(p)+(+b.dataset.d||0)));
      ajustarSaldo(p.id,novo,'Ajuste rápido ('+(ui.view==='loja'?'Produtos da loja':'Estoque')+')');
      save();render();
    }
    else if(k==='vnTab'){
      ui.vnTab=b.dataset.k==='notas'?'notas':'vendas';
      render();
    }
    else if(k==='lojaReload'){LOJA.loaded=false;lojaFetch(true)}
    else if(k==='lojaLimpa'){LOJA.q='';render()}
    else if(k==='lojaF'){LOJA.filtro=b.dataset.k||'todos';render()}
    else if(k==='lojaEdit'){lojaEditarModal(id)}
    else if(k==='lojaVis'){
      if(!adm)return;
      const m=LOJA.midia[id]||{fotoUrl:'',descricao:'',visivel:true};
      const novoVis=!m.visivel;
      b.disabled=true;
      try{
        await lojaSalvarMidia(id,{fotoUrl:m.fotoUrl,descricao:m.descricao,visivel:novoVis});
        render();
        toast(novoVis?'Produto visível na loja':'Produto ocultado da loja');
      }catch(err){
        b.disabled=false;
        toast(err.message||'Erro ao alterar visibilidade');
      }
    }
  },true);

  document.addEventListener('change',e=>{
    const t=e.target;if(!t||!t.dataset||!t.dataset.v43Ch)return;
    const k=t.dataset.v43Ch,id=t.dataset.id,p=S.produtos.find(x=>x.id===id);
    if(!p||!adm)return;
    if(k==='pnome'){
      const v=String(t.value||'').trim();
      if(!v){t.value=p.nome;toast('O nome não pode ficar vazio');return}
      p.nome=v;save();toast('Nome salvo');
    }
    else if(k==='ptipo'){
      p.tipo=t.value==='insumo'?'insumo':'revenda';
      save();render();toast(p.nome+': '+(p.tipo==='revenda'?'Revenda':'Insumo'));
    }
    else if(k==='ppreco'){
      const v=Math.max(0,num(t.value));
      p.preco=Math.round(v*100)/100;
      save();render();toast('Preço atualizado: '+brl(p.preco));
    }
    else if(k==='psaldo'){
      if(p.esp)return;
      const v=Math.max(0,num(t.value));
      const d=ajustarSaldo(p.id,v,'Ajuste direto na tabela ('+(ui.view==='loja'?'Produtos da loja':'Estoque')+')');
      save();render();if(d)toast('Saldo ajustado para '+fq(qt(p))+' un');
    }
  });

  document.addEventListener('input',e=>{
    const t=e.target;if(!t)return;
    if(t.id==='lojaQ'){
      LOJA.q=t.value;
      const pos=t.selectionStart;
      render();
      const b=document.getElementById('lojaQ');
      if(b){b.focus();try{b.setSelectionRange(pos,pos)}catch(x){}}
    }else if(t.id==='v43LjFoto'){
      const pr=document.getElementById('v43LjPrev');if(!pr)return;
      const u=t.value.trim();
      const src=u&&u.startsWith('/_cdn/')?lojaOrigin()+u:u;
      pr.innerHTML=src?`<img src="${esc(src)}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`:'<span class="mut" style="font-size:11px;text-align:center">Sem foto</span>';
    }
  });

  document.addEventListener('submit',async e=>{
    const f=e.target;if(!f||!f.id||!f.id.startsWith('fV43'))return;
    e.preventDefault();
    e.stopImmediatePropagation();

    if(f.id==='fV43Cli'){
      const c=S.clientes.find(x=>x.id===f.dataset.id),err=document.getElementById('v43CliErr');
      if(!c)return;
      const nome=val('v43CNome').trim(),cpf=val('v43CCpf').trim(),nasc=val('v43CNasc').trim();
      if(!nome){err.textContent='Informe o nome.';return}
      if(cpf&&!cpfOk(cpf)){err.textContent='CPF inválido.';return}
      c.nome=nome;c.tel=val('v43CTel').trim();c.cpf=cpf;
      if(nasc)c.nasc=nasc;else delete c.nasc;
      const obs=val('v43CObs').trim();if(obs)c.obs=obs;else delete c.obs;
      save();render();verCli(c.id);toast('Cliente atualizada');
    }
    else if(f.id==='fV43Conta'&&adm){
      const x=S.conta.find(q=>q.id===f.dataset.id),err=document.getElementById('v43CtErr');
      if(!x)return;
      const desc=val('v43CtDesc').trim(),data=val('v43CtD'),v=num(val('v43CtVal'));
      if(!desc){err.textContent='Informe a descrição.';return}
      if(!data){err.textContent='Informe a data.';return}
      if(!v||!Number.isFinite(v)){err.textContent='Informe um valor diferente de zero.';return}
      x.desc=desc;x.data=data;x.valor=Math.round(v*100)/100;
      save();render();verCli(x.cli);toast('Conta da cliente atualizada');
    }
    else if(f.id==='fV43Pac'&&adm){
      const p=S.pacotes.find(q=>q.id===f.dataset.id),err=document.getElementById('v43PkErr');
      if(!p)return;
      const tot=Math.max(1,parseInt(val('v43PkTot'))||1);
      const us=Math.max(0,parseInt(val('v43PkUs'))||0);
      const valor=Math.max(0,num(val('v43PkVal')));
      const data=val('v43PkData')||p.data||T;
      const ate=val('v43PkAte').trim();
      p.serv=val('v43PkServ')||p.serv;
      p.total=tot;p.usadas=Math.min(us,tot);p.valor=Math.round(valor*100)/100;p.data=data;p.ate=ate||'';
      save();render();verCli(p.cli);toast('Pacote atualizado');
    }
    else if(f.id==='fV43Lotes'&&adm){
      const p=S.produtos.find(x=>x.id===f.dataset.id);if(!p)return;
      const ant=qt(p);
      const novos=[...document.querySelectorAll('#v43LotesList .v43-ltrow')].map(r=>({
        l:(r.querySelector('.v43-lt-l').value||'').trim()||('L-'+T),
        v:(r.querySelector('.v43-lt-v').value||'').trim(),
        q:Math.max(0,rd(num(r.querySelector('.v43-lt-q').value)))
      })).filter(l=>l.q>0);
      p.lotes=novos;
      const dep=qt(p),delta=rd(dep-ant);
      if(Math.abs(delta)>=0.005){
        S.movs.unshift({id:uid(),data:T,prod:p.id,tipo:'ajuste',qtd:delta,lote:novos.map(x=>x.l).join(', ')||'sem saldo',ref:'Edição manual de lotes'});
      }
      save();closeM();render();toast('Lotes atualizados · saldo '+fq(dep)+' un');
    }
    else if(f.id==='fV43Loja'&&adm){
      const p=S.produtos.find(x=>x.id===f.dataset.id),err=document.getElementById('v43LjErr'),btn=document.getElementById('v43LjSave');
      if(!p)return;
      err.textContent='';
      const nome=val('v43LjNome').trim();
      const preco=Math.max(0,Math.round(num(val('v43LjPreco'))*100)/100);
      const cat=val('v43LjCat')||p.cat;
      const visivel=document.getElementById('v43LjVis').checked;
      const fotoUrl=val('v43LjFoto').trim();
      const descricao=val('v43LjDesc').trim();
      if(!nome){err.textContent='Informe o nome do produto.';return}
      btn.disabled=true;btn.textContent='Salvando…';
      try{
        await lojaSalvarMidia(p.id,{fotoUrl,descricao,visivel});
        p.nome=nome;p.preco=preco;p.cat=cat;
        if(!p.esp){
          const saldo=Math.max(0,num(val('v43LjSaldo')));
          ajustarSaldo(p.id,saldo,'Ajuste pela aba Produtos da loja');
        }
        save();closeM();render();toast('Produto da loja atualizado');
      }catch(ex){
        err.textContent=ex.message||'Erro ao salvar na loja';
        btn.disabled=false;btn.textContent='Salvar na loja';
      }
    }
  },true);
}

}
