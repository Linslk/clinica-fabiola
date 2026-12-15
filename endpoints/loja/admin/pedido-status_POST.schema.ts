import { z } from "zod";
import superjson from "superjson";
import {
  LojaPagamentoStatusArrayValues,
  LojaPedidoStatusArrayValues,
  type LojaPagamentoStatus,
  type LojaPedidoStatus,
} from "../../../helpers/schema";

export const schema = z
  .object({
    pedidoId: z.string({ error: "Pedido obrigatório." }).trim().min(1).max(80),
    status: z.enum(LojaPedidoStatusArrayValues).optional(),
    pagamentoStatus: z.enum(LojaPagamentoStatusArrayValues).optional(),
  })
  .refine((v) => v.status !== undefined || v.pagamentoStatus !== undefined, {
    error: "Informe o status ou o status de pagamento para atualizar.",
  });

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  id: string;
  status: LojaPedidoStatus;
  pagamentoStatus: LojaPagamentoStatus;
  atualizadoEm: Date;
};

export const postAdminPedidoStatus = async (
  token: string,
  body: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const validated = schema.parse(body);
  const result = await fetch("/_api/loja/admin/pedido-status", {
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
    let msg = "Não foi possível atualizar o pedido.";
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
