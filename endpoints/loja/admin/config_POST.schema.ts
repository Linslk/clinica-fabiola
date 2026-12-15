import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  whatsappNumero: z
    .string()
    .trim()
    .max(25)
    .refine(
      (v) => {
        if (!v) return true;
        const digits = v.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 13;
      },
      { error: "Informe um número com DDD (10 a 13 dígitos) ou deixe em branco." },
    ),
  taxaEntrega: z.number({ error: "Taxa inválida." }).min(0).max(500),
  enderecoRetirada: z.string().trim().min(4, { error: "Informe o local de retirada." }).max(250),
  horarioRetirada: z.string().trim().min(4, { error: "Informe o horário de retirada." }).max(200),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  whatsappNumero: string;
  taxaEntrega: number;
  enderecoRetirada: string;
  horarioRetirada: string;
};

export const postAdminLojaConfig = async (
  token: string,
  body: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const validated = schema.parse(body);
  const result = await fetch("/_api/loja/admin/config", {
    method: "POST",
    body: superjson.stringify(validated),
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-clinica-token": token,
      ...(init?.headers ?? {}),
    },
  });

  const texto = await result.text();
  if (!result.ok) {
    let msg = "Não foi possível salvar as configurações.";
    try {
      const err = superjson.parse<{ error?: string }>(texto);
      if (err?.error) msg = err.error;
    } catch {
      try {
        const raw = JSON.parse(texto) as { error?: string };
        if (raw?.error) msg = raw.error;
      } catch {
        /* ignore */
      }
    }
    throw new Error(msg);
  }
  return superjson.parse<OutputType>(texto);
};
