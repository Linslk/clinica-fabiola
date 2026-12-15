import { sql, type Transaction } from "kysely";

type Linha = Record<string, unknown>;
const arr = (v: unknown): Linha[] => (Array.isArray(v) ? (v as Linha[]) : []);
const txt = (v: unknown) => (v === undefined || v === null || v === "" ? null : String(v));
const num = (v: unknown) => (v === undefined || v === null || v === "" || isNaN(+(v as number)) ? null : +(v as number));
const dt = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

/** Insere em lotes de 500 usando jsonb_to_recordset. `cols` = "nome tipo, nome tipo". */
async function inserir(trx: Transaction<any>, tabela: string, cols: string, linhas: Linha[]) {
  const nomes = cols.split(",").map((c) => c.trim().split(" ")[0]);
  for (let i = 0; i < linhas.length; i += 500) {
    const lote = JSON.stringify(linhas.slice(i, i + 500));
    await sql`insert into ${sql.raw(tabela)} (${sql.raw(nomes.join(","))})
      select ${sql.raw(nomes.map((n) => (n === "data" || n === "validade" ? `${n}::date` : n)).join(","))} from jsonb_to_recordset((${lote}::text)::jsonb) as x(${sql.raw(cols)})`.execute(trx);
  }
}

/** Espelha o estado (JSON) em tabelas consultáveis. O JSON continua sendo a fonte da verdade. */
export async function projetarTabelas(trx: Transaction<any>, S: Linha) {
  for (const t of [
    "clinica_venda_item", "clinica_venda", "clinica_pacote", "clinica_conta", "clinica_caixa",
    "clinica_agenda", "clinica_lote", "clinica_produto", "clinica_servico", "clinica_cliente",
  ]) await sql`delete from ${sql.raw(t)}`.execute(trx);

  await inserir(trx, "clinica_cliente", "id text, nome text, tel text, cpf text",
    arr(S.clientes).map((c) => ({ id: txt(c.id), nome: txt(c.nome), tel: txt(c.tel), cpf: txt(c.cpf) })));

  await inserir(trx, "clinica_servico", "id text, nome text, categoria text, duracao int, preco numeric, obs text",
    arr(S.servs).map((s) => ({ id: txt(s.id), nome: txt(s.nome), categoria: txt(s.cat), duracao: num(s.dur), preco: num(s.preco), obs: txt(s.obs) })));

  const prods = arr(S.produtos);
  await inserir(trx, "clinica_produto", "id text, nome text, categoria text, tipo text, un text, custo numeric, preco numeric, minimo numeric",
    prods.map((p) => ({ id: txt(p.id), nome: txt(p.nome), categoria: txt(p.cat), tipo: txt(p.tipo), un: txt(p.un), custo: num(p.custo), preco: num(p.preco), minimo: num(p.min) })));
  await inserir(trx, "clinica_lote", "produto_id text, lote text, validade text, qtd numeric",
    prods.flatMap((p) => arr(p.lotes).map((l) => ({ produto_id: txt(p.id), lote: txt(l.l), validade: dt(l.v), qtd: num(l.q) }))));

  await inserir(trx, "clinica_agenda", "id text, data text, hora text, prof text, servico_id text, cliente_id text, status text, duracao int, valor numeric, forma text",
    arr(S.agenda).map((a) => ({ id: txt(a.id), data: dt(a.data), hora: txt(a.hora), prof: txt(a.prof), servico_id: txt(a.serv), cliente_id: txt(a.cli), status: txt(a.status), duracao: num(a.dur), valor: num(a.valor), forma: txt(a.forma) })));

  await inserir(trx, "clinica_caixa", "id text, data text, cliente_id text, descricao text, tipo text, valor numeric, forma text, categoria text",
    arr(S.caixa).map((c) => ({ id: txt(c.id), data: dt(c.data), cliente_id: txt(c.cli), descricao: txt(c.desc), tipo: txt(c.tipo), valor: num(c.valor), forma: txt(c.forma), categoria: txt(c.cat) })));

  await inserir(trx, "clinica_conta", "id text, cliente_id text, data text, descricao text, valor numeric",
    arr(S.conta).map((c) => ({ id: txt(c.id), cliente_id: txt(c.cli), data: dt(c.data), descricao: txt(c.desc), valor: num(c.valor) })));

  await inserir(trx, "clinica_pacote", "id text, cliente_id text, servico_id text, total int, usadas int, valor numeric, data text",
    arr(S.pacotes).map((p) => ({ id: txt(p.id), cliente_id: txt(p.cli), servico_id: txt(p.serv), total: num(p.total), usadas: num(p.usadas), valor: num(p.valor), data: dt(p.data) })));

  const vendas = arr(S.vendas);
  await inserir(trx, "clinica_venda", "id text, data text, cliente_id text, cpf text, forma text, total numeric, nf_num int, nf_status text, nf_chave text",
    vendas.map((v) => {
      const nf = (v.nf ?? {}) as Linha;
      return { id: txt(v.id), data: dt(v.data), cliente_id: txt(v.cli), cpf: txt(v.cpf), forma: txt(v.forma), total: num(v.total), nf_num: num(nf.num), nf_status: txt(nf.status), nf_chave: txt(nf.chave) };
    }));
  await inserir(trx, "clinica_venda_item", "venda_id text, produto_id text, qtd numeric, preco numeric",
    vendas.flatMap((v) => arr(v.itens).map((i) => ({ venda_id: txt(v.id), produto_id: txt(i.prod), qtd: num(i.qtd), preco: num(i.preco) }))));
}
