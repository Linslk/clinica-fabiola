// floot:external
import { sql } from "kysely";
import { timingSafeEqual } from "crypto";
import { db } from "../../helpers/db";
import { json, estavel } from "../../helpers/clinicaAuth";
import { schema } from "./agenda_POST.schema";
import { aplicarOps } from "../../helpers/aplicarOps";
import { projetarTabelas } from "../../helpers/projetarTabelas";
import { diffEventos, publicar } from "../../helpers/notificar";

export const flootPreviewPublic = true;

type D = Record<string, any>;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const hm = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

/** Chamado pelo bot do WhatsApp da clínica (chave em clinica_config 'bot_key', header x-bot-key). Cria um agendamento. */
export async function handle(request: Request) {
  const chave = request.headers.get("x-bot-key") ?? "";
  const cfg = await sql<{ valor: string }>`select valor from clinica_config where chave = 'bot_key'`.execute(db);
  const esperado = cfg.rows[0]?.valor ?? "";
  const a = Buffer.from(chave);
  const b = Buffer.from(esperado);
  if (!esperado || a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: "Não autorizado." }, 401);

  let e;
  try {
    e = schema.parse(await request.json());
  } catch {
    return json({ error: "Dados inválidos." }, 400);
  }

  const r = await db.transaction().execute(async (trx) => {
    const res = await sql<{ dados: D; versao: string }>`select dados, versao from clinica_estado where id = 'main' for update`.execute(trx);
    const row = res.rows[0];
    if (!row) return { erro: json({ error: "Sem dados no servidor." }, 409) };
    const atual = row.dados as D;

    const servs: D[] = atual.servs ?? [];
    const q = norm(e.servico);
    const serv = servs.find((s) => norm(s.nome) === q) ?? servs.find((s) => norm(s.nome).includes(q) || q.includes(norm(s.nome)));
    if (!serv) return { erro: json({ error: `Serviço não encontrado: ${e.servico}` }, 404) };

    const profs: D[] = atual.profs ?? [];
    const pq = e.prof ? norm(e.prof) : "";
    const prof = pq ? profs.find((p) => norm(p.nome).includes(pq) || p.id === e.prof) : profs.find((p) => p.id === "p1") ?? profs[0];
    if (!prof) return { erro: json({ error: `Profissional não encontrada: ${e.prof}` }, 404) };

    const dur = Number(serv.dur) || 60;
    const ini = hm(e.hora);
    const choque = (atual.agenda ?? []).find(
      (g: D) => g.prof === prof.id && g.data === e.data && g.status !== "cancelado" && ini < hm(g.hora) + (Number(g.dur) || 60) && hm(g.hora) < ini + dur,
    );
    if (choque) return { erro: json({ error: `${prof.nome} já tem horário em ${e.data} às ${choque.hora}.` }, 409) };

    const clientes: D[] = atual.clientes ?? [];
    const cq = norm(e.cliente);
    let cli = clientes.find((c) => norm(c.nome) === cq);
    const col: Record<string, any> = {};
    let novoCliente = false;
    if (!cli) {
      const cand = clientes.filter((c) => norm(c.nome).startsWith(cq) || cq.startsWith(norm(c.nome)));
      if (cand.length === 1) cli = cand[0];
      else if (cand.length > 1) return { erro: json({ error: `Mais de uma cliente parecida: ${cand.slice(0, 5).map((c) => c.nome).join(", ")}` }, 409) };
    }
    if (!cli) {
      cli = { id: "c" + Date.now().toString(36), nome: e.cliente.trim(), tel: e.telefone ?? "", cpf: "" };
      col.clientes = { add: [cli] };
      novoCliente = true;
    }

    const ag = { id: Math.random().toString(36).slice(2, 9), cli: cli.id, serv: serv.id, data: e.data, hora: e.hora, prof: prof.id, dur, valor: serv.preco ?? undefined, status: "agendado" };
    col.agenda = { add: [ag] };
    const novo = aplicarOps(atual, { col });
    if (estavel(atual) === estavel(novo)) return { erro: json({ error: "Nada mudou." }, 500) };

    const versao = Math.max(Date.now(), Number(row.versao) + 1);
    await trx
      .insertInto("clinicaEstado")
      .values({ id: "main", dados: novo as never, versao, atualizadoEm: new Date() })
      .onConflict((oc) => oc.column("id").doUpdateSet({ dados: novo as never, versao, atualizadoEm: new Date() }))
      .execute();
    await sql`savepoint proj`.execute(trx);
    try {
      await projetarTabelas(trx, novo as any);
      await sql`release savepoint proj`.execute(trx);
    } catch (err) {
      await sql`rollback savepoint proj`.execute(trx);
      console.error("projetarTabelas falhou", err);
    }
    return { ok: { id: ag.id, cliente: cli.nome, novoCliente, servico: serv.nome, prof: prof.nome, data: e.data, hora: e.hora }, atual, novo };
  });

  if ("erro" in r && r.erro) return r.erro;
  if ("atual" in r && r.atual) {
    try {
      await publicar(diffEventos(r.atual, r.novo as D), "WhatsApp");
    } catch (err) {
      console.error("notificar falhou", err);
    }
  }
  return json({ ok: true, ...(r as { ok: object }).ok });
}
