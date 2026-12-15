import { db } from "../helpers/db";
import { identificar, json } from "../helpers/clinicaAuth";
import { schema } from "./ia_POST.schema";

const MODELO = "nvidia/nemotron-3.5-lightning-30b-a3b";

async function chaveNvidia(): Promise<string> {
  const row = await db
    .selectFrom("clinicaConfig")
    .select("valor")
    .where("chave", "=", "nvidia_api_key")
    .executeTakeFirst();
  return row?.valor ?? "";
}

export async function handle(request: Request) {
  // administradora e funcionários (os funcionários só recebem tutoriais: o painel deles não tem dados financeiros)
  if (!(await identificar(request))) return json({ error: "Não autorizado." }, 401);
  let entrada;
  try {
    entrada = schema.parse(JSON.parse(await request.text()));
  } catch {
    return json({ error: "Pergunta inválida." }, 400);
  }
  const chave = await chaveNvidia();
  if (!chave) return json({ error: "Chave da NVIDIA não configurada." }, 503);
  try {
    const r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + chave, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELO,
        messages: [{ role: "system", content: entrada.system }, ...entrada.messages.slice(-10)],
        max_tokens: 1200,
        temperature: 0.3,
        chat_template_kwargs: { enable_thinking: false },
      }),
      signal: AbortSignal.timeout(60_000),
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) {
      return json({ error: "A NVIDIA recusou o pedido (" + r.status + "): " + (j.detail || j.title || "") }, 502);
    }
    const text = String(j.choices?.[0]?.message?.content ?? "")
      .replace(/<think>[\s\S]*?<\/think>/g, "")
      .trim();
    return json({ text });
  } catch (e: any) {
    return json({ error: "Não consegui falar com a NVIDIA: " + (e?.message ?? "erro") }, 502);
  }
}
