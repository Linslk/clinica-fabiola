import { z } from "zod";
import superjson from "superjson";
import type { LojaEntregaTipo, LojaPagamentoMetodo, LojaPedidoStatus } from "../../helpers/schema";

export const itemSchema = z.object({
  produtoId: z.string({ error: "Produto inválido." }).trim().min(1).max(80),
  quantidade: z.number({ error: "Quantidade inválida." }).int().min(1).max(20),
});

export const schema = z
  .object({
    clienteNome: z
      .string({ error: "Informe seu nome." })
      .trim()
      .min(2, { error: "Informe seu nome completo." })
      .max(120, { error: "Nome muito longo." }),
    clienteWhatsapp: z
      .string({ error: "Informe seu WhatsApp." })
      .trim()
      .min(10, { error: "Informe seu WhatsApp com DDD." })
      .max(25, { error: "WhatsApp inválido." })
      .refine(
        (v) => {
          const digits = v.replace(/\D/g, "");
          return digits.length >= 10 && digits.length <= 13;
        },
        { error: "Informe um número de WhatsApp válido com DDD." },
      ),
    tipoEntrega: z.enum(["retirada", "entrega"], {
      error: "Escolha retirada na clínica ou entrega.",
    }),
    endereco: z.string().trim().max(300).optional(),
    observacao: z.string().trim().max(500).optional(),
    pagamentoMetodo: z.enum(["combinar", "pix", "cartao", "dinheiro"]).default("combinar"),
    itens: z
      .array(itemSchema, { error: "Informe os itens do pedido." })
      .min(1, { error: "Adicione pelo menos um produto ao carrinho." })
      .max(30, { error: "Máximo de 30 itens diferentes por pedido." }),
  })
  .superRefine((val, ctx) => {
    if (val.tipoEntrega === "entrega") {
      if (!val.endereco || val.endereco.trim().length < 8) {
        ctx.addIssue({
          code: "custom",
          path: ["endereco"],
          message: "Informe o endereço completo (rua, número e bairro) para entrega.",
        });
      }
    }
  });

export type InputType = z.infer<typeof schema>;

export type PedidoConfirmadoItem = {
  produtoId: string;
  produtoNome: string;
  categoriaNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
};

export type OutputType = {
  pedido: {
    id: string;
    codigo: string;
    status: LojaPedidoStatus;
    subtotal: number;
    taxaEntrega: number;
    total: number;
    tipoEntrega: LojaEntregaTipo;
    pagamentoMetodo: LojaPagamentoMetodo;
    criadoEm: Date;
  };
  itens: PedidoConfirmadoItem[];
  whatsappUrl: string;
  whatsappConfigurado: boolean;
  mensagemResumo: string;
};

export const postLojaPedido = async (
  body: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const validated = schema.parse(body);
  const result = await fetch("/_api/loja/pedido", {
    method: "POST",
    body: superjson.stringify(validated),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const texto = await result.text();
  if (!result.ok) {
    let msg = "Não foi possível finalizar o pedido.";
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
