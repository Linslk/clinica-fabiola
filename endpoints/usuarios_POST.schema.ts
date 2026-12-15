import { z } from "zod";

export const schema = z.discriminatedUnion("acao", [
  z.object({
    acao: z.literal("criar"),
    nome: z.string().min(1).max(80),
    login: z.string().min(3).max(40),
    senha: z.string().min(6).max(100),
    profId: z.string().max(40).nullable().optional(),
  }),
  z.object({
    acao: z.literal("editar"),
    id: z.number().int(),
    nome: z.string().min(1).max(80).optional(),
    senha: z.string().min(6).max(100).optional(),
    profId: z.string().max(40).nullable().optional(),
    ativo: z.boolean().optional(),
  }),
  z.object({ acao: z.literal("excluir"), id: z.number().int() }),
]);

export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };