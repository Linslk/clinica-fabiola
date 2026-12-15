import { createHmac, timingSafeEqual } from "crypto";

const GRAPH = "https://graph.facebook.com/v21.0";

function exigir(nome: string): string {
  const v = (process.env as Record<string, string | undefined>)[nome];
  if (!v) throw new Error(`Variável ${nome} não configurada.`);
  return v;
}

/** Confere a assinatura X-Hub-Signature-256 que a Meta envia em cada evento do webhook. */
export function assinaturaValida(corpo: string, cabecalho: string | null): boolean {
  if (!cabecalho || !cabecalho.startsWith("sha256=")) return false;
  const esperado = createHmac("sha256", exigir("WHATSAPP_APP_SECRET")).update(corpo).digest("hex");
  const a = Buffer.from(cabecalho.slice(7), "hex");
  const b = Buffer.from(esperado, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Confere o token de verificação do cadastro do webhook (GET hub.verify_token). */
export function tokenVerificacaoValido(token: string | null): boolean {
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(exigir("WHATSAPP_VERIFY_TOKEN"));
  return a.length === b.length && timingSafeEqual(a, b);
}

export type StatusWhatsapp = {
  conectado: boolean;
  numero?: string;
  nomeVerificado?: string;
  qualidade?: string;
  erro?: string;
};

/** Consulta a Meta para saber se o número está acessível com o token configurado. */
export async function consultarStatus(): Promise<StatusWhatsapp> {
  const id = exigir("WHATSAPP_PHONE_NUMBER_ID");
  const token = exigir("WHATSAPP_ACCESS_TOKEN");
  const r = await fetch(
    `${GRAPH}/${encodeURIComponent(id)}?fields=display_phone_number,verified_name,quality_rating`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  const d = (await r.json().catch(() => ({}))) as {
    display_phone_number?: string;
    verified_name?: string;
    quality_rating?: string;
    error?: { message?: string };
  };
  if (!r.ok) return { conectado: false, erro: d.error?.message ?? `Meta respondeu ${r.status}.` };
  return {
    conectado: true,
    numero: d.display_phone_number,
    nomeVerificado: d.verified_name,
    qualidade: d.quality_rating,
  };
}
