// floot:external
import { assinaturaValida } from "../../helpers/whatsapp";
import { json } from "../../helpers/clinicaAuth";

export const flootPreviewPublic = true;

/**
 * Recebe os eventos do WhatsApp. Por enquanto só confirma o recebimento (200)
 * para a Meta manter o webhook ativo; nada é processado nem guardado.
 */
export async function handle(request: Request) {
  const corpo = await request.text();
  if (!assinaturaValida(corpo, request.headers.get("x-hub-signature-256"))) {
    return json({ error: "Assinatura inválida." }, 401);
  }
  return json({ ok: true });
}
