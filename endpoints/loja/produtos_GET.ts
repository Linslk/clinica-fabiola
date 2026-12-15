import superjson from "superjson";
import { carregarCatalogoServidor, type ProdutoCatalogoInterno } from "../../helpers/lojaBackend";
import { schema, type OutputType, type ProdutoLojaPublico } from "./produtos_GET.schema";

function normalizarTexto(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function paraProdutoPublico(p: ProdutoCatalogoInterno): ProdutoLojaPublico {
  const saldoInteiro = Math.floor(p.saldo);
  const disponivel = p.visivel && p.preco > 0 && saldoInteiro > 0;
  return {
    id: p.id,
    nome: p.nome,
    preco: p.preco,
    categoriaId: p.categoriaId,
    categoriaNome: p.categoriaNome,
    fotoUrl: p.fotoUrl,
    descricao: p.descricao,
    disponivel,
    maxQuantidade: disponivel ? Math.min(saldoInteiro, 10) : 0,
    ultimasUnidades: disponivel && saldoInteiro <= 3,
  };
}

export async function handle(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = schema.safeParse({
      categoria: url.searchParams.get("categoria") || undefined,
      busca: url.searchParams.get("busca") || undefined,
      id: url.searchParams.get("id") || undefined,
    });
    if (!parsed.success) {
      return new Response(
        superjson.stringify({ error: parsed.error.issues[0]?.message ?? "Parâmetros inválidos." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        },
      );
    }

    const { categoria, busca, id } = parsed.data;
    const { produtos: todos, categorias: catsRaw, config } = await carregarCatalogoServidor();

    const disponiveis = todos.filter((p) => p.visivel && p.preco > 0 && Math.floor(p.saldo) > 0);
    const contagemPorCat = new Map<string, number>();
    for (const p of disponiveis) {
      contagemPorCat.set(p.categoriaId, (contagemPorCat.get(p.categoriaId) ?? 0) + 1);
    }

    const categorias = catsRaw
      .map((c) => ({
        id: c.id,
        nome: c.nome,
        quantidade: contagemPorCat.get(c.id) ?? 0,
      }))
      .filter((c) => c.quantidade > 0);

    const configPublica = {
      whatsappConfigurado: config.whatsappNumero.replace(/\D/g, "").length >= 10,
      taxaEntrega: config.taxaEntrega,
      enderecoRetirada: config.enderecoRetirada,
      horarioRetirada: config.horarioRetirada,
    };

    if (id) {
      const encontrado = todos.find((p) => p.id === id && p.visivel);
      const produto = encontrado ? paraProdutoPublico(encontrado) : null;
      const relacionados = encontrado
        ? disponiveis
            .filter((p) => p.id !== encontrado.id && p.categoriaId === encontrado.categoriaId)
            .slice(0, 4)
            .map(paraProdutoPublico)
        : [];

      const body: OutputType = {
        produtos: disponiveis.map(paraProdutoPublico),
        categorias,
        config: configPublica,
        produto,
        relacionados,
      };
      return new Response(superjson.stringify(body), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=60, s-maxage=120",
        },
      });
    }

    const buscaNorm = busca ? normalizarTexto(busca) : "";
    const filtrados = disponiveis.filter((p) => {
      if (categoria && categoria !== "__todos" && p.categoriaId !== categoria) return false;
      if (buscaNorm && !normalizarTexto(p.nome).includes(buscaNorm)) return false;
      return true;
    });

    const body: OutputType = {
      produtos: filtrados.map(paraProdutoPublico),
      categorias,
      config: configPublica,
    };

    return new Response(superjson.stringify(body), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60, s-maxage=120",
      },
    });
  } catch (error) {
    console.error("produtos_GET falhou", error);
    return new Response(
      superjson.stringify({ error: "Não foi possível carregar os produtos da loja." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      },
    );
  }
}
