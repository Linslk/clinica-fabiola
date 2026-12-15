import superjson from "superjson";
import { exigirAcesso } from "../../../helpers/clinicaAuth";
import { db } from "../../../helpers/db";
import { carregarCatalogoServidor } from "../../../helpers/lojaBackend";
import type { LojaPedidoStatus } from "../../../helpers/schema";
import { schema, type AdminPedido, type AdminPedidoItem, type OutputType } from "./pedidos_GET.schema";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;

  try {
    const url = new URL(request.url);
    const parsed = schema.safeParse({
      status: url.searchParams.get("status") || undefined,
    });
    if (!parsed.success) {
      return new Response(superjson.stringify({ error: "Filtro inválido." }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const filtroStatus = parsed.data.status;

    const [todosPedidos, todosItens, catalogo] = await Promise.all([
      db.selectFrom("lojaPedido").selectAll().orderBy("criadoEm", "desc").limit(250).execute(),
      db.selectFrom("lojaPedidoItem").selectAll().orderBy("id", "asc").execute(),
      carregarCatalogoServidor(),
    ]);

    const resumo: Record<LojaPedidoStatus, number> & { total: number } = {
      novo: 0,
      confirmado: 0,
      pronto: 0,
      entregue: 0,
      cancelado: 0,
      total: todosPedidos.length,
    };

    for (const p of todosPedidos) {
      resumo[p.status] = (resumo[p.status] ?? 0) + 1;
    }

    const itensPorPedido = new Map<string, AdminPedidoItem[]>();
    for (const it of todosItens) {
      const lista = itensPorPedido.get(it.pedidoId) ?? [];
      lista.push({
        id: it.id,
        produtoId: it.produtoId,
        produtoNome: it.produtoNome,
        categoriaNome: it.categoriaNome,
        quantidade: it.quantidade,
        precoUnitario: Number(it.precoUnitario),
        subtotal: Number(it.subtotal),
      });
      itensPorPedido.set(it.pedidoId, lista);
    }

    const pedidosFiltrados =
      filtroStatus && filtroStatus !== "todos"
        ? todosPedidos.filter((p) => p.status === filtroStatus)
        : todosPedidos;

    const pedidos: AdminPedido[] = pedidosFiltrados.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      status: p.status,
      clienteNome: p.clienteNome,
      clienteWhatsapp: p.clienteWhatsapp,
      tipoEntrega: p.tipoEntrega,
      endereco: p.endereco,
      observacao: p.observacao,
      subtotal: Number(p.subtotal),
      taxaEntrega: Number(p.taxaEntrega),
      total: Number(p.total),
      pagamentoMetodo: p.pagamentoMetodo,
      pagamentoStatus: p.pagamentoStatus,
      criadoEm: new Date(p.criadoEm),
      atualizadoEm: new Date(p.atualizadoEm),
      itens: itensPorPedido.get(p.id) ?? [],
    }));

    const produtos = catalogo.produtos
      .map((p) => ({
        id: p.id,
        nome: p.nome,
        categoriaId: p.categoriaId,
        categoriaNome: p.categoriaNome,
        preco: p.preco,
        saldo: p.saldo,
        fotoUrl: p.fotoUrl,
        descricao: p.descricao,
        visivel: p.visivel,
        semPreco: p.preco <= 0,
      }))
      .sort((a, b) => {
        const aDisp = a.saldo > 0 && !a.semPreco ? 0 : 1;
        const bDisp = b.saldo > 0 && !b.semPreco ? 0 : 1;
        if (aDisp !== bDisp) return aDisp - bDisp;
        return a.nome.localeCompare(b.nome, "pt-BR");
      });

    const body: OutputType = {
      pedidos,
      resumo,
      config: catalogo.config,
      produtos,
    };

    return new Response(superjson.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("admin/pedidos_GET falhou", error);
    return new Response(superjson.stringify({ error: "Erro ao carregar pedidos da loja." }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}
