import { db } from "../helpers/db";
import { exigirAcesso, json, hashSenha } from "../helpers/clinicaAuth";
import { schema } from "./usuarios_POST.schema";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;
  let e;
  try {
    e = schema.parse(JSON.parse(await request.text()));
  } catch {
    return json({ error: "Dados inválidos (senha com pelo menos 6 caracteres, login com pelo menos 3)." }, 400);
  }
  if (e.acao === "criar") {
    const login = e.login.trim().toLowerCase();
    const existe = await db.selectFrom("clinicaUsuario").select("id").where("login", "=", login).executeTakeFirst();
    if (existe) return json({ error: "Já existe um funcionário com esse login." }, 409);
    await db
      .insertInto("clinicaUsuario")
      .values({ nome: e.nome.trim(), login, senhaHash: hashSenha(e.senha), profId: e.profId || null })
      .execute();
  } else if (e.acao === "editar") {
    const campos: Record<string, unknown> = {};
    if (e.nome !== undefined) campos.nome = e.nome.trim();
    if (e.senha !== undefined) campos.senhaHash = hashSenha(e.senha);
    if (e.profId !== undefined) campos.profId = e.profId || null;
    if (e.ativo !== undefined) campos.ativo = e.ativo;
    if (Object.keys(campos).length) await db.updateTable("clinicaUsuario").set(campos as never).where("id", "=", e.id).execute();
    if (e.senha !== undefined || e.ativo === false) await db.deleteFrom("clinicaSessao").where("usuarioId", "=", e.id).execute();
  } else {
    await db.deleteFrom("clinicaPush").where("usuarioId", "=", e.id).execute();
    await db.deleteFrom("clinicaUsuario").where("id", "=", e.id).execute();
  }
  return json({ ok: true });
}