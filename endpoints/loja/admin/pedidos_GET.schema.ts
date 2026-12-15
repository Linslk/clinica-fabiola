import { z } from "zod";
import superjson from "superjson";
import {
  LojaPedidoStatusArrayValues,
  type LojaEntregaTipo,
  type LojaPagamentoMetodo,
  type LojaPagamentoStatus,
  type LojaPedidoStatus,
} from "../../../helpers/schema";

export const schema = z.object({
  status: z.enum(["todos", ...LojaPedidoStatusArrayValues]).optional(),
});

export type InputType = z.infer<typeof schema>;

export type AdminPedidoItem = {
  id: number;
  produtoId: string;
  produtoNome: string;
  categoriaNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
};

export type AdminPedido = {
  id: string;
  codigo: string;
  status: LojaPedidoStatus;
  clienteNome: string;
  clienteWhatsapp: string;
  tipoEntrega: LojaEntregaTipo;
  endereco: string | null;
  observacao: string | null;
  subtotal: number;
  taxaEntrega: number;
  total: number;
  pagamentoMetodo: LojaPagamentoMetodo;
  pagamentoStatus: LojaPagamentoStatus;
  criadoEm: Date;
  atualizadoEm: Date;
  itens: AdminPedidoItem[];
};

export type AdminProdutoMidia = {
  id: string;
  nome: string;
  categoriaId: string;
  categoriaNome: string;
  preco: number;
  saldo: number;
  fotoUrl: string | null;
  descricao: string | null;
  visivel: boolean;
  semPreco: boolean;
};

export type AdminLojaConfig = {
  whatsappNumero: string;
  taxaEntrega: number;
  enderecoRetirada: string;
  horarioRetirada: string;
};

export type OutputType = {
  pedidos: AdminPedido[];
  resumo: Record<LojaPedidoStatus, number> & { total: number };
  config: AdminLojaConfig;
  produtos: AdminProdutoMidia[];
};

export const getAdminPedidos = async (
  token: string,
  params?: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  const url = query ? `/_api/loja/admin/pedidos?${query}` : "/_api/loja/admin/pedidos";

  const result = await fetch(url, {
    method: "GET",
    ...init,
    headers: {
      "x-clinica-token": token,
      ...(init?.headers ?? {}),
    },
  });

  const texto = await result.text();
  if (!result.ok) {
    let msg = "Não autorizado.";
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
