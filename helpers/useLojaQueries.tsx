import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getLojaProdutos, type InputType as ProdutosInput } from "../endpoints/loja/produtos_GET.schema";
import { postLojaPedido, type InputType as PedidoInput } from "../endpoints/loja/pedido_POST.schema";
import { getAdminPedidos, type InputType as AdminPedidosInput } from "../endpoints/loja/admin/pedidos_GET.schema";
import {
  postAdminPedidoStatus,
  type InputType as PedidoStatusInput,
} from "../endpoints/loja/admin/pedido-status_POST.schema";
import {
  postAdminLojaConfig,
  type InputType as ConfigInput,
} from "../endpoints/loja/admin/config_POST.schema";
import {
  postAdminProdutoMidia,
  type InputType as ProdutoMidiaInput,
} from "../endpoints/loja/admin/produto-midia_POST.schema";

export const LOJA_QUERY_KEYS = {
  produtos: (params?: ProdutosInput) => ["loja", "produtos", params ?? {}] as const,
  adminPedidos: (status?: AdminPedidosInput["status"]) =>
    ["loja", "admin", "pedidos", status ?? "todos"] as const,
};

export function useLojaProdutos(params?: ProdutosInput) {
  return useQuery({
    queryKey: LOJA_QUERY_KEYS.produtos(params),
    queryFn: () => getLojaProdutos(params),
    placeholderData: (prev) => prev,
    staleTime: 60_000,
  });
}

export function useCriarPedido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PedidoInput) => postLojaPedido(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["loja", "produtos"] });
      void queryClient.invalidateQueries({ queryKey: ["loja", "admin"] });
    },
  });
}

export function useAdminPedidos(token: string, status?: AdminPedidosInput["status"]) {
  return useQuery({
    queryKey: LOJA_QUERY_KEYS.adminPedidos(status),
    queryFn: () => getAdminPedidos(token, status ? { status } : undefined),
    enabled: Boolean(token),
    retry: false,
    placeholderData: (prev) => prev,
  });
}

export function useAtualizarStatusPedido(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PedidoStatusInput) => postAdminPedidoStatus(token, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["loja", "admin"] });
    },
  });
}

export function useSalvarLojaConfig(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ConfigInput) => postAdminLojaConfig(token, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["loja", "admin"] });
      void queryClient.invalidateQueries({ queryKey: ["loja", "produtos"] });
    },
  });
}

export function useSalvarProdutoMidia(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProdutoMidiaInput) => postAdminProdutoMidia(token, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["loja", "admin"] });
      void queryClient.invalidateQueries({ queryKey: ["loja", "produtos"] });
    },
  });
}
