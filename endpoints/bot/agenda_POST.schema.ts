import { z } from "zod";

export const schema = z.object({
  cliente: z.string().min(2).max(120),
  telefone: z.string().max(30).optional(),
  servico: z.string().min(2).max(160),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hora: z.string().regex(/^\d{2}:\d{2}$/),
  prof: z.string().max(40).optional(),
});

export type InputType = z.infer<typeof schema>;
