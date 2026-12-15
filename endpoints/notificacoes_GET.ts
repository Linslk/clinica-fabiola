import { db } from "../helpers/db";
import { identificar, json } from "../helpers/clinicaAuth";

export async function handle(request: Request) {
  const quem = await identificar(request);
  if (!quem) return json({ error: "Não autorizado." }, 401);
  const desdeStr = new URL(request.url).searchParams.get("desde");
  const est = await db.selectFrom("clinicaEstado").select("versao").where("id", "=", "main").executeTakeFirst();
  let q = db.selectFrom("clinicaNotificacao").selectAll();
  let linhas;
  if (desdeStr === null) {
    linhas = (await q.orderBy("id", "desc").limit(40).execute()).reverse();
  } else {
    linhas = await q.where("id", ">", Number(desdeStr) || 0).orderBy("id", "asc").limit(50).execute();
  }
  const ultimoRow = await db.selectFrom("clinicaNotificacao").select((eb) => eb.fn.max("id").as("m")).executeTakeFirst();
  return json({
    versao: est ? Number(est.versao) : 0,
    ultimo: Number(ultimoRow?.m ?? 0),
    itens: linhas.map((n) => ({ id: n.id, tipo: n.tipo, titulo: n.titulo, corpo: n.corpo, autor: n.autor, em: new Date(n.criadoEm).toISOString() })),
  });
}