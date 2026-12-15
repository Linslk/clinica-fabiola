// floot:external
import { tokenVerificacaoValido } from "../../helpers/whatsapp";

export const flootPreviewPublic = true;

/** Verificação do webhook: a Meta manda hub.mode, hub.verify_token e hub.challenge. */
export async function handle(request: Request) {
  const p = new URL(request.url).searchParams;
  const challenge = p.get("hub.challenge");
  if (p.get("hub.mode") !== "subscribe" || !challenge || !tokenVerificacaoValido(p.get("hub.verify_token"))) {
    return new Response("Forbidden", { status: 403 });
  }
  return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
}
