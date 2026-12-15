import { db } from "../helpers/db";
import { identificar, json } from "../helpers/clinicaAuth";
import { schema } from "./push_POST.schema";

export async function handle(request: Request) {
  const quem = await identificar(request);
  if (!quem) return json({ error: "Não autorizado." }, 401);
  let e;
  try {
    e = schema.parse(JSON.parse(await request.text()));
  } catch {
    return json({ error: "Dados inválidos." }, 400);
  }
  if (e.remover) await db.deleteFrom("clinicaPush").where("endpoint", "=", e.remover).execute();
  const endpoint = e.sub && typeof e.sub.endpoint === "string" ? e.sub.endpoint : "";
  if (e.sub && endpoint) {
    const usuarioId = quem.papel === "func" ? quem.usuarioId : null;
    await db
      .insertInto("clinicaPush")
      .values({ endpoint, sub: e.sub as never, papel: quem.papel, usuarioId })
      .onConflict((oc) => oc.column("endpoint").doUpdateSet({ sub: e.sub as never, papel: quem.papel, usuarioId }))
      .execute();
  }
  return json({ ok: true });
}