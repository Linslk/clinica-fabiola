import { z } from "zod";

export const schema = z.object({
  system: z.string().max(200_000),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .min(1)
    .max(20),
});

export type InputType = z.infer<typeof schema>;
export type OutputType = { text: string };
