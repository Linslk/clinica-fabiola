import { db } from "../helpers/db";
import { identificar, json } from "../helpers/clinicaAuth";
import { paraFuncionario } from "../helpers/perfil";

export async function handle(request: Request) {
  const quem = await identificar(request);
  if (!quem) return json({ error: "Não autorizado." }, 401);
  const row = await db
    .selectFrom("clinicaEstado")
    .select(["dados", "versao"])
    .where("id", "=", "main")
    .executeTakeFirst();
  if (!row) return json({ vazio: true });
  const dados = quem.papel === "func" ? paraFuncionario(row.dados as any, quem.profId, quem.nome) : row.dados;
  return json({ vazio: false, dados, versao: Number(row.versao) });
}