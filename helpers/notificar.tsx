import { sql } from "kysely";
import { sendPushNotifications } from "@floot/push";
import { db } from "./db";

type D = Record<string, any>;
export type Evento = { tipo: string; titulo: string; corpo: string };

const fd = (iso: unknown) => (typeof iso === "string" && iso.length >= 10 ? iso.slice(8, 10) + "/" + iso.slice(5, 7) : "");

/** Compara o estado antigo com o novo e descreve o que mudou (agenda e clientes). */
export function diffEventos(antes: D, depois: D): Evento[] {
  const ev: Evento[] = [];
  const cA: D[] = antes.clientes ?? [];
  const cD: D[] = depois.clientes ?? [];
  const nomes = new Map<string, string>([...cA, ...cD].map((c) => [c.id, c.nome || "Sem nome"]));
  const serv = new Map<string, string>((depois.servs ?? []).map((s: D) => [s.id, s.nome]));
  const prof = new Map<string, string>((depois.profs ?? []).map((p: D) => [p.id, p.nome]));
  const quem = (a: D) => (a.cli ? nomes.get(a.cli) || "Cliente" : "Sem nome");
  const quando = (a: D) => `${fd(a.data)} às ${a.hora}`;
  const desc = (a: D) =>
    `${quem(a)} · ${serv.get(a.serv) ?? "Procedimento"}, ${quando(a)}${prof.get(a.prof) ? " (" + prof.get(a.prof) + ")" : ""}`;

  const idsA = new Set(cA.map((c) => c.id));
  const novosCli = cD.filter((c) => !idsA.has(c.id));
  if (novosCli.length > 5) ev.push({ tipo: "cliente", titulo: "Novas clientes cadastradas", corpo: `${novosCli.length} clientes novas no sistema.` });
  else for (const c of novosCli) ev.push({ tipo: "cliente", titulo: "Nova cliente cadastrada", corpo: c.nome || "Sem nome" });

  const agA = new Map<string, D>((antes.agenda ?? []).map((a: D) => [a.id, a]));
  const agD = new Map<string, D>((depois.agenda ?? []).map((a: D) => [a.id, a]));
  const agEv: Evento[] = [];
  for (const [id, a] of agD) {
    const o = agA.get(id);
    if (!o) {
      agEv.push({ tipo: "agenda", titulo: "Novo agendamento", corpo: desc(a) });
      continue;
    }
    if (o.status !== a.status) {
      const t: Record<string, string> = {
        cancelado: "Cliente desmarcou",
        faltou: "Cliente faltou",
        confirmado: "Agendamento confirmado",
        concluido: "Atendimento concluído",
        agendado: "Agendamento reaberto",
      };
      agEv.push({ tipo: "agenda", titulo: t[a.status] ?? "Agendamento alterado", corpo: desc(a) });
    } else if (o.data !== a.data || o.hora !== a.hora || o.prof !== a.prof || o.serv !== a.serv) {
      agEv.push({ tipo: "agenda", titulo: "Agendamento alterado", corpo: `${desc(a)} (antes: ${quando(o)})` });
    }
  }
  for (const [id, o] of agA) if (!agD.has(id)) agEv.push({ tipo: "agenda", titulo: "Agendamento excluído", corpo: desc(o) });
  if (agEv.length > 15) ev.push({ tipo: "agenda", titulo: "Muitas alterações na agenda", corpo: `${agEv.length} mudanças de uma vez.` });
  else ev.push(...agEv);
  // vendas: nunca com valores, para não vazar faturamento nas notificações de toda a equipe
  const prodNome = new Map<string, string>((depois.produtos ?? []).map((p: D) => [p.id, p.nome]));
  const vdesc = (v: D) =>
    (v.tipo === "prod" ? (v.itens ?? []).map((i: D) => `${i.qtd}× ${prodNome.get(i.prod) ?? "produto"}`).join(", ") : v.desc || "Serviço") +
    (v.cliNome ? ` · ${v.cliNome}` : "");
  const vA = new Map<string, D>((antes.vpend ?? []).map((v: D) => [v.id, v]));
  const vpIds = new Set<string>((depois.vpend ?? []).map((v: D) => v.id));
  for (const v of depois.vpend ?? []) {
    const o = vA.get(v.id);
    if (!o) ev.push({ tipo: "venda", titulo: "Nova venda para aprovar", corpo: `${vdesc(v)} (por ${v.autor})` });
    else if (o.status !== v.status) {
      const t = v.status === "aprovada" ? "Venda aprovada" : o.status === "aprovada" ? "Venda estornada" : "Venda cancelada";
      ev.push({ tipo: "venda", titulo: t, corpo: `${vdesc(v)} (de ${v.autor})` });
    } else if (o.valor !== v.valor || o.desc !== v.desc || o.forma !== v.forma || o.cliNome !== v.cliNome || o.qtd !== v.qtd) {
      ev.push({ tipo: "venda", titulo: "Venda alterada", corpo: `${vdesc(v)} (de ${v.autor})` });
    }
  }
  const vendasA = new Set<string>((antes.vendas ?? []).map((v: D) => v.id));
  for (const v of depois.vendas ?? []) if (!vendasA.has(v.id) && !vpIds.has(v.id)) ev.push({ tipo: "venda", titulo: "Venda de produto", corpo: `NFC-e nº ${v.nf?.num ?? ""}` });
  const pendA = new Set<string>((antes.pend ?? []).map((v: D) => v.id));
  for (const v of depois.pend ?? []) if (!pendA.has(v.id) && !vpIds.has(v.id)) ev.push({ tipo: "venda", titulo: "Serviço vendido", corpo: String(v.desc ?? "Serviço") });
  return ev.slice(0, 8);
}

/** Guarda no painel de avisos e manda push para TODOS os aparelhos cadastrados. */
export async function publicar(eventos: Evento[], autor: string): Promise<void> {
  if (!eventos.length) return;
  const linhas = await db
    .insertInto("clinicaNotificacao")
    .values(eventos.map((e) => ({ tipo: e.tipo, titulo: e.titulo, corpo: e.corpo, autor })))
    .returning(["id"])
    .execute();
  await db.deleteFrom("clinicaNotificacao").where(sql<boolean>`id NOT IN (SELECT id FROM clinica_notificacao ORDER BY id DESC LIMIT 300)`).execute();
  const subs = await db.selectFrom("clinicaPush").select(["endpoint", "sub"]).execute();
  if (!subs.length) return;
  const lista = subs.map((s) => s.sub as never);
  const envios = eventos.slice(0, 4).map((e, i) => ({ id: linhas[i]?.id ?? i, e }));
  const extra = eventos.length - envios.length;
  for (const { id, e } of envios) {
    try {
      const r = await sendPushNotifications(lista, {
        title: e.titulo,
        body: e.corpo + (autor ? ` · por ${autor}` : "") + (id === envios[envios.length - 1].id && extra > 0 ? ` (+${extra} alterações)` : ""),
        tag: "clinica-" + id,
        url: "/painel",
        icon: "/apple-touch-icon.png",
        urgency: "high",
        ttl: 86400,
      });
      const mortos = subs.filter((_, i) => r[i]?.gone).map((s) => s.endpoint);
      if (mortos.length) await db.deleteFrom("clinicaPush").where("endpoint", "in", mortos).execute();
    } catch (err) {
      console.error("push falhou", err);
    }
  }
}