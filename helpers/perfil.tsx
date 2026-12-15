type D = Record<string, any>;

const VAZIOS = ["vendas", "caixa", "pend", "led", "conta", "rej", "conferencias"];
const PERMITIDOS = ["data", "hora", "prof", "serv", "cli", "status", "dur", "sala"];
const STATUS_OK = new Set(["agendado", "confirmado", "cancelado", "faltou"]);
const VP_EDIT = ["cli", "cliNome", "cpf", "desc", "qtd", "valor", "forma"];
const txt = (x: unknown, n: number) => String(x ?? "").slice(0, n);

const meiosVenda = new Set(["Pix", "Dinheiro", "Débito", "Crédito 1x", "Crédito 2x", "Crédito 3x", "Crediário"]);

// Uma venda antiga sem parcelas continua com a forma única original.
function validarParcelas(v: D, entrada: D): boolean {
  const lista = entrada.pagamentos ?? v.pagamentos;
  if (lista === undefined) return true;
  if (!Array.isArray(lista) || !lista.length || lista.length > meiosVenda.size) return false;
  const usados = new Set<string>();
  let total = 0;
  const pagamentos: Array<{ forma: string; cent: number }> = [];
  for (const p of lista) {
    if (!p || !meiosVenda.has(p.forma) || usados.has(p.forma)) return false;
    if (p.forma === "Crediário" && (!v.cli || !String(v.cliNome || "").trim())) return false;
    if (!Number.isSafeInteger(p.cent) || p.cent <= 0) return false;
    usados.add(p.forma);
    pagamentos.push({ forma: p.forma, cent: p.cent });
    total += p.cent;
  }
  if (total !== Math.round(v.valor * 100)) return false;
  v.pagamentos = pagamentos;
  v.forma = pagamentos.length === 1 ? pagamentos[0].forma : pagamentos.map(p =>
    p.forma + " " + (p.cent / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  ).join(" + ");
  return true;
}

/** O que o funcionário enxerga: nada de faturamento; só valor/comissão dos próprios atendimentos e as próprias vendas. */
export function paraFuncionario(d: D, profId: string | null, nome: string): D {
  const o: D = { ...d };
  for (const k of VAZIOS) o[k] = [];
  o.fiscal = { razao: "", cnpj: "", ie: "", regime: "", provedor: "", cert: "" };
  o.agenda = (Array.isArray(d.agenda) ? d.agenda : []).map((a: D) => {
    if (profId && a.prof === profId) return a;
    const { valor, forma, com, pct, ...resto } = a;
    return resto;
  });
  o.produtos = (Array.isArray(d.produtos) ? d.produtos : []).map((p: D) => ({ ...p, custo: 0 }));
  o.profs = (Array.isArray(d.profs) ? d.profs : []).map((p: D) => (p.id === profId ? p : { ...p, com: 0 }));
  o.pacotes = (Array.isArray(d.pacotes) ? d.pacotes : []).map((p: D) => ({ ...p, valor: 0 }));
  o.vpend = (Array.isArray(d.vpend) ? d.vpend : []).filter((v: D) => v.autor === nome);
  return o;
}

/** Funcionário altera agenda, clientes e as próprias vendas ainda aguardando aprovação; concluir atendimento e aprovar venda (dinheiro) é só da administradora. */
export function mesclarFuncionario(atual: D, entrada: D, autor: string): D {
  const o: D = { ...atual };
  const ag0: D[] = Array.isArray(atual.agenda) ? atual.agenda : [];
  const mapa = new Map<string, D>(ag0.map((a) => [a.id, a]));
  const vistos = new Set<string>();
  const agenda: D[] = [];
  for (const e of Array.isArray(entrada.agenda) ? entrada.agenda : []) {
    if (!e || typeof e.id !== "string") continue;
    vistos.add(e.id);
    const a = mapa.get(e.id);
    if (a && a.status === "concluido") {
      agenda.push(a);
      continue;
    }
    const limpo: D = {};
    for (const k of PERMITIDOS) if (e[k] !== undefined) limpo[k] = e[k];
    if (limpo.status !== undefined && !STATUS_OK.has(limpo.status)) limpo.status = a ? a.status : "agendado";
    agenda.push(a ? { ...a, ...limpo } : { ...limpo, id: e.id, status: limpo.status ?? "agendado" });
  }
  for (const a of ag0) if (!vistos.has(a.id) && a.status === "concluido") agenda.push(a);
  o.agenda = agenda;

  const cl0: D[] = Array.isArray(atual.clientes) ? atual.clientes : [];
  const cin = new Map<string, D>();
  for (const c of Array.isArray(entrada.clientes) ? entrada.clientes : []) if (c && typeof c.id === "string") cin.set(c.id, c);
  const ja = new Set(cl0.map((c) => c.id));
  o.clientes = [
    ...cl0.map((c) => {
      const n = cin.get(c.id);
      return n ? { ...c, nome: n.nome ?? c.nome, tel: n.tel ?? c.tel, cpf: n.cpf ?? c.cpf } : c;
    }),
    ...[...cin.values()].filter((c) => !ja.has(c.id)).map((c) => ({ id: c.id, nome: c.nome ?? "", tel: c.tel ?? "", cpf: c.cpf ?? "" })),
  ];

  // vendas do funcionário: entram "aguardando"; só dá para mexer nas próprias, enquanto aguardam; a administradora decide o resto
  const vp0: D[] = Array.isArray(atual.vpend) ? atual.vpend : [];
  const idx = new Map<string, number>(vp0.map((v, i) => [v.id, i]));
  const vp: D[] = [...vp0];
  for (const e of Array.isArray(entrada.vpend) ? entrada.vpend : []) {
    if (!e || typeof e.id !== "string") continue;
    const i = idx.get(e.id);
    if (i !== undefined) {
      const a = vp[i];
      if (a.status !== "aguardando" || a.autor !== autor) continue;
      const n: D = { ...a };
      for (const k of VP_EDIT) {
        if (e[k] === undefined) continue;
        n[k] = k === "valor" || k === "qtd" ? Number(e[k]) || 0 : typeof e[k] === "string" ? txt(e[k], 200) : e[k];
      }
      if (!(n.valor > 0 && n.valor < 1e6)) n.valor = a.valor;
      if (e.status === "cancelada") n.status = "cancelada";
      if (e.status !== "cancelada" && !validarParcelas(n, e)) continue;
      vp[i] = n;
    } else if (e.status === "aguardando" && ["serv", "dig", "prod"].includes(e.tipo)) {
      const valor = Number(e.valor);
      if (!(valor > 0 && valor < 1e6)) continue;
      const novo: D = {
        id: txt(e.id, 40), tipo: e.tipo, autor, criado: Date.now(), data: txt(e.data, 10),
        cli: e.cli ? txt(e.cli, 40) : null, cliNome: txt(e.cliNome, 120), cpf: txt(e.cpf, 20),
        serv: e.serv ? txt(e.serv, 40) : null, qtd: Math.max(1, Math.min(999, Number(e.qtd) || 1)),
        desc: txt(e.desc, 200), valor, forma: txt(e.forma, 30), status: "aguardando",
      };
      if (e.tipo === "prod") {
        novo.itens = (Array.isArray(e.itens) ? e.itens : []).slice(0, 20).map((it: D) => ({
          prod: txt(it.prod, 40), qtd: Math.max(1, Math.min(999, Number(it.qtd) || 1)), preco: Number(it.preco) || 0,
        }));
      }
      if (!validarParcelas(novo, e)) continue;
      idx.set(novo.id, vp.length);
      vp.push(novo);
    }
  }
  o.vpend = vp;
  return o;
}