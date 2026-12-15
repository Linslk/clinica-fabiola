import { sql } from "kysely";
import { db } from "../helpers/db";
import { identificar, json, estavel } from "../helpers/clinicaAuth";
import { schema } from "./estado_POST.schema";
import { projetarTabelas } from "../helpers/projetarTabelas";
import { mesclarFuncionario } from "../helpers/perfil";
import { aplicarOps } from "../helpers/aplicarOps";
import { diffEventos, publicar } from "../helpers/notificar";

type D = Record<string, any>;

export async function handle(request: Request) {
  const quem = await identificar(request);
  if (!quem) return json({ error: "Não autorizado." }, 401);
  const texto = await request.text();
  if (texto.length > 8_000_000) return json({ error: "Dados grandes demais." }, 413);
  let entrada;
  try {
    entrada = schema.parse(JSON.parse(texto));
  } catch {
    return json({ error: "Dados inválidos." }, 400);
  }

  // Tudo numa transação com a linha travada: quem chega depois espera e parte do estado já atualizado pelo anterior.
  const r = await db.transaction().execute(async (trx) => {
    const res = await sql<{ dados: D; versao: string }>`select dados, versao from clinica_estado where id = 'main' for update`.execute(trx);
    const row = res.rows[0];
    const atual = (row?.dados ?? null) as D | null;
    const antes = row ? Number(row.versao) : 0;

    let novo: D;
    if (entrada.ops) {
      if (!atual) return { erro: json({ error: "Sem dados no servidor." }, 409) };
      novo = aplicarOps(atual, entrada.ops);
      if (quem.papel === "func") novo = mesclarFuncionario(atual, novo, quem.nome);
    } else {
      // envio do estado inteiro: só para popular um servidor vazio ou aparelhos antigos
      novo = entrada.dados as D;
      if (quem.papel === "func") {
        if (!atual) return { erro: json({ error: "Sem dados no servidor." }, 409) };
        novo = mesclarFuncionario(atual, novo, quem.nome);
      } else if (atual && Array.isArray(atual.vpend)) {
        const ids = new Set((novo.vpend ?? []).map((v: any) => v.id));
        novo = { ...novo, vpend: [...(novo.vpend ?? []), ...atual.vpend.filter((v: any) => !ids.has(v.id))] };
      }
    }

    if (row && atual && estavel(atual) === estavel(novo)) return { ok: { versao: antes, antes, tabelas: true, erroTabelas: "" } };

    const versao = Math.max(Date.now(), antes + 1);
    await trx
      .insertInto("clinicaEstado")
      .values({ id: "main", dados: novo as never, versao, atualizadoEm: new Date() })
      .onConflict((oc) => oc.column("id").doUpdateSet({ dados: novo as never, versao, atualizadoEm: new Date() }))
      .execute();
    // cópia de segurança: uma por hora, guarda só as 48 mais recentes
    const ultima = await trx.selectFrom("clinicaHistorico").select("criadoEm").orderBy("id", "desc").limit(1).executeTakeFirst();
    if (!ultima || Date.now() - new Date(ultima.criadoEm).getTime() > 3_600_000) {
      await trx.insertInto("clinicaHistorico").values({ dados: novo as never, versao }).execute();
      await trx.deleteFrom("clinicaHistorico").where(sql<boolean>`id NOT IN (SELECT id FROM clinica_historico ORDER BY id DESC LIMIT 48)`).execute();
    }

    // tabelas relacionais no mesmo commit (sob o mesmo travamento, então nunca ficam fora de ordem)
    let tabelas = true;
    let erroTabelas = "";
    await sql`savepoint proj`.execute(trx);
    try {
      await projetarTabelas(trx, novo as any);
      await sql`release savepoint proj`.execute(trx);
    } catch (e) {
      await sql`rollback to savepoint proj`.execute(trx);
      tabelas = false;
      erroTabelas = String((e as Error)?.message ?? e).slice(0, 300);
      console.error("projetarTabelas falhou", e);
    }
    return { ok: { versao, antes, tabelas, erroTabelas }, atual, novo };
  });

  if ("erro" in r && r.erro) return r.erro;
  if ("atual" in r && r.atual) {
    try {
      await publicar(diffEventos(r.atual, r.novo as D), quem.papel === "admin" ? "Administração" : quem.nome);
    } catch (e) {
      console.error("notificar falhou", e);
    }
  }
  return json({ ok: true, ...(r as { ok: object }).ok });
}
