import { db } from "../helpers/db";
import { json, confereSenha, hashSenha, sha256, novoToken } from "../helpers/clinicaAuth";
import { schema } from "./login_POST.schema";

const FALSO = hashSenha("x");
const MAX_FALHAS = 8; // por login, em 15 minutos

export async function handle(request: Request) {
  let entrada;
  try {
    entrada = schema.parse(JSON.parse(await request.text()));
  } catch {
    return json({ error: "Dados inválidos." }, 400);
  }
  const login = entrada.login.trim().toLowerCase();
  const janela = new Date(Date.now() - 15 * 60_000);
  const falhas = await db
    .selectFrom("clinicaTentativa")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .where("login", "=", login)
    .where("criadoEm", ">", janela)
    .executeTakeFirst();
  if (Number(falhas?.n ?? 0) >= MAX_FALHAS) {
    return json({ error: "Muitas tentativas. Espere 15 minutos." }, 429);
  }
  const u = await db.selectFrom("clinicaUsuario").selectAll().where("login", "=", login).executeTakeFirst();
  const ok = confereSenha(entrada.senha, u ? u.senhaHash : FALSO);
  if (!u || !ok || !u.ativo) {
    await db.insertInto("clinicaTentativa").values({ login }).execute();
    await db.deleteFrom("clinicaTentativa").where("criadoEm", "<", new Date(Date.now() - 86_400_000)).execute();
    return json({ error: "Usuário ou senha incorretos." }, 401);
  }
  await db.deleteFrom("clinicaTentativa").where("login", "=", login).execute();

  // Administrador com senha conferida no servidor: entrega o token de admin e a chave do cofre completo.
  if (u.admin) {
    const cfgs = await db
      .selectFrom("clinicaConfig")
      .select(["chave", "valor"])
      .where("chave", "in", ["cofre_admin2", "token_admin_" + u.login])
      .execute();
    const chave = cfgs.find((c) => c.chave === "cofre_admin2")?.valor ?? "";
    const token = cfgs.find((c) => c.chave === "token_admin_" + u.login)?.valor ?? "";
    if (!chave || !token) return json({ error: "Acesso de administrador não configurado." }, 500);
    return json({ admin: true, token, nome: u.nome, profId: null, sessao: "", cofreChave: chave });
  }

  const sessao = novoToken();
  await db.insertInto("clinicaSessao").values({ tokenHash: sha256(sessao), usuarioId: u.id }).execute();
  await db.deleteFrom("clinicaSessao").where("criadoEm", "<", new Date(Date.now() - 30 * 86_400_000)).execute();
  const cfg = await db.selectFrom("clinicaConfig").select("valor").where("chave", "=", "cofre_func").executeTakeFirst();
  return json({ sessao, nome: u.nome, profId: u.profId, cofreChave: cfg?.valor ?? "" });
}
