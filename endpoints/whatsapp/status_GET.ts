// floot:external
import { exigirAcesso, json } from "../../helpers/clinicaAuth";
import { consultarStatus } from "../../helpers/whatsapp";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;
  try {
    return json(await consultarStatus());
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
}
