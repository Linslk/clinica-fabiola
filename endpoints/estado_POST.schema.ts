import { z } from "zod";

const id = z.union([z.string(), z.number()]);
const registro = z.record(z.string(), z.unknown());

export const schema = z
  .object({
    // estado inteiro (primeiro envio, quando o servidor ainda está vazio)
    dados: registro.optional(),
    // só o que mudou neste navegador
    ops: z
      .object({
        set: registro.optional(),
        col: z
          .record(
            z.string(),
            z.object({
              add: z.array(registro).optional(),
              mod: z.array(z.object({ id, set: registro.optional(), unset: z.array(z.string()).optional() })).optional(),
              del: z.array(id).optional(),
            }),
          )
          .optional(),
      })
      .optional(),
  })
  .refine((d) => d.dados || d.ops);

export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true; versao: number; antes: number };
