import { z } from "zod";

export const schema = z.object({
  sub: z.record(z.string(), z.unknown()).optional(),
  remover: z.string().max(2000).optional(),
});

export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };