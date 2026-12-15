import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  categoria: z.string().trim().max(80).optional(),
  busca: z.string().trim().max(120).optional(),
  id: z.string().trim().max(80).optional(),
});

export type InputType = z.infer<typeof schema>;

export type ProdutoLojaPublico = {
  id: string;
  nome: string;
  preco: number;
  categoriaId: string;
  categoriaNome: string;
  fotoUrl: string | null;
  descricao: string | null;
  disponivel: boolean;
  maxQuantidade: number;
  ultimasUnidades: boolean;
};

export type CategoriaLojaPublica = {
  id: string;
  nome: string;
  quantidade: number;
};

export type ConfigLojaPublica = {
  whatsappConfigurado: boolean;
  taxaEntrega: number;
  enderecoRetirada: string;
  horarioRetirada: string;
};

export type OutputType = {
  produtos: ProdutoLojaPublico[];
  categorias: CategoriaLojaPublica[];
  config: ConfigLojaPublica;
  produto?: ProdutoLojaPublico | null;
  relacionados?: ProdutoLojaPublico[];
};

export const getLojaProdutos = async (
  params?: InputType,
  init?: RequestInit,
): Promise<OutputType> => {
  const qs = new URLSearchParams();
  if (params?.categoria) qs.set("categoria", params.categoria);
  if (params?.busca) qs.set("busca", params.busca);
  if (params?.id) qs.set("id", params.id);
  const query = qs.toString();
  const url = query ? `/_api/loja/produtos?${query}` : "/_api/loja/produtos";

  const result = await fetch(url, {
    method: "GET",
    ...init,
  });

  const texto = await result.text();
  if (!result.ok) {
    try {
      const err = superjson.parse<{ error?: string }>(texto);
      throw new Error(err?.error || "Não foi possível carregar os produtos.");
    } catch (e) {
      if (e instanceof Error && e.message !== "Não foi possível carregar os produtos.") {
        try {
          const raw = JSON.parse(texto) as { error?: string };
          if (raw?.error) throw new Error(raw.error);
        } catch {
          /* ignore */
        }
      }
      throw new Error("Não foi possível carregar os produtos.");
    }
  }
  return superjson.parse<OutputType>(texto);
};
