import { createHash, timingSafeEqual, randomBytes, scryptSync } from "crypto";
import { db } from "./db";

export type Quem =
  | { papel: "admin" }
  | { papel: "func"; usuarioId: number; nome: string; profId: string | null };

export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export function hashSenha(senha: string): string {
  const sal = randomBytes(16);
  return "s1:" + sal.toString("hex") + ":" + scryptSync(senha, sal, 32).toString("hex");
}

export function confereSenha(senha: string, hash: string): boolean {
  const [v, sal, hex] = hash.split(":");
  if (v !== "s1" || !sal || !hex) return false;
  const a = scryptSync(senha, Buffer.from(sal, "hex"), 32);
  const b = Buffer.from(hex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

async function ehAdmin(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/.test(token)) return false;
  const rows = await db.selectFrom("clinicaAcesso").select("tokenHash").execute();
  const a = Buffer.from(sha256(token));
  return rows.some((row) => {
    const b = Buffer.from(row.tokenHash);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

/** Quem está chamando: administradora (x-clinica-token) ou funcionário (x-clinica-sessao). null = ninguém. */
export async function identificar(request: Request): Promise<Quem | null> {
  const token = request.headers.get("x-clinica-token") ?? "";
  if (token && (await ehAdmin(token))) return { papel: "admin" };
  const sessao = request.headers.get("x-clinica-sessao") ?? "";
  if (!/^[0-9a-f]{64}$/.test(sessao)) return null;
  const u = await db
    .selectFrom("clinicaSessao")
    .innerJoin("clinicaUsuario", "clinicaUsuario.id", "clinicaSessao.usuarioId")
    .select(["clinicaUsuario.id", "clinicaUsuario.nome", "clinicaUsuario.profId", "clinicaUsuario.ativo"])
    .where("clinicaSessao.tokenHash", "=", sha256(sessao))
    .where("clinicaSessao.criadoEm", ">", new Date(Date.now() - 30 * 86_400_000))
    .executeTakeFirst();
  if (!u || !u.ativo) return null;
  return { papel: "func", usuarioId: u.id, nome: u.nome, profId: u.profId };
}

/** Só a administradora. Devolve uma Response de erro ou null se ok. */
export async function exigirAcesso(request: Request): Promise<Response | null> {
  const q = await identificar(request);
  if (!q) return json({ error: "Não autorizado." }, 401);
  if (q.papel !== "admin") return json({ error: "Somente a administradora." }, 403);
  return null;
}

export function novoToken(): string {
  return randomBytes(32).toString("hex");
}

/** JSON com chaves ordenadas, para comparar estados sem depender da ordem das chaves. */
export function estavel(v: unknown): string {
  return JSON.stringify(v, (_k, x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : x,
  );
}