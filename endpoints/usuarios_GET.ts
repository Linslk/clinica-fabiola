import { db } from "../helpers/db";
import { exigirAcesso, json } from "../helpers/clinicaAuth";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;
  const usuarios = await db
    .selectFrom("clinicaUsuario")
    .select(["id", "nome", "login", "profId", "ativo"])
    .where("admin", "=", false)
    .orderBy("nome")
    .execute();
  return json({ usuarios });
}