import { z } from "zod";

export const schema = z.object({ login: z.string().min(1).max(60), senha: z.string().min(1).max(200) });

export type InputType = z.infer<typeof schema>;
export type OutputType = { sessao: string; nome: string; profId: string | null; cofreChave: string; admin?: boolean; token?: string };
