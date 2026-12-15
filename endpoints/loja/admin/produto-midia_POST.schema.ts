import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  produtoId: z.string({ error: "Produto obrigatório." }).trim().min(1).max(80),
  fotoUrl: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (v) => {
        if (!v) return true;
        return v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/_cdn/");
      },
      { error: "Informe uma URL válida (https://... ou /_cdn/...)." },
    ),
  descricao: z.string().trim().max(1200).nullable().optional(),
  visivel: z.boolean(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  produtoId: string;
  fotoUrl: string | null;
  descricao: string | null;
  visivel: boolean;
};

export const postAdminProdutoMidia = async (
  token: string,
  body: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const validated = schema.parse(body);
  const result = await fetch("/_api/loja/admin/produto-midia", {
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
    let msg = "Não foi possível salvar os dados do produto.";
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
