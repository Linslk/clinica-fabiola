import { randomUUID } from "crypto";
import superjson from "superjson";
import { db } from "../../helpers/db";
import {
  avisarClinicaNovoPedido,
  carregarCatalogoServidor,
  gerarCodigoPedido,
  montarLinkWhatsappServidor,
  montarMensagemWhatsapp,
  verificarRateLimitPedido,
} from "../../helpers/lojaBackend";
import { schema, type OutputType, type PedidoConfirmadoItem } from "./pedido_POST.schema";

function jsonErro(error: string, status: number): Response {
  return new Response(superjson.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function handle(request: Request) {
  try {
    const limite = await verificarRateLimitPedido(request);
    if (limite.bloqueado) {
      const minutos = Math.max(1, Math.ceil(limite.segundosRestantes / 60));
      return jsonErro(
        `Muitos pedidos enviados em sequência. Aguarde cerca de ${minutos} minuto(s) e tente novamente.`,
        429,
      );
    }

    const bruto = await request.text();
    if (!bruto || bruto.length > 100_000) {
      return jsonErro("Dados do pedido inválidos.", 400);
    }

    let payload: unknown;
    try {
      payload = superjson.parse(bruto);
    } catch {
      return jsonErro("Formato de requisição inválido.", 400);
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return jsonErro(parsed.error.issues[0]?.message ?? "Verifique os dados informados.", 400);
    }

    const input = parsed.data;

    // Agrupa eventuais itens repetidos pelo produtoId antes de validar contra o saldo
    const quantidadesPorProduto = new Map<string, number>();
    for (const item of input.itens) {
      quantidadesPorProduto.set(
        item.produtoId,
        (quantidadesPorProduto.get(item.produtoId) ?? 0) + item.quantidade,
      );
    }

    const { produtos, config } = await carregarCatalogoServidor();
    const mapaProdutos = new Map(produtos.map((p) => [p.id, p]));

    const itensValidados: PedidoConfirmadoItem[] = [];
    let subtotal = 0;
    let totalItens = 0;

    for (const [produtoId, quantidade] of quantidadesPorProduto.entries()) {
      const produto = mapaProdutos.get(produtoId);
      if (!produto || !produto.visivel || produto.preco <= 0) {
        return jsonErro("Um dos produtos selecionados não está mais disponível na vitrine.", 400);
      }
      const saldoDisponivel = Math.floor(produto.saldo);
      if (saldoDisponivel <= 0) {
        return jsonErro(`O produto "${produto.nome}" está esgotado no momento.`, 400);
      }
      if (quantidade > saldoDisponivel) {
        return jsonErro(
          `Quantidade solicitada de "${produto.nome}" excede o estoque disponível (${saldoDisponivel} un.).`,
          400,
        );
      }

      const precoUnitario = Math.round(produto.preco * 100) / 100;
      const subtotalItem = Math.round(precoUnitario * quantidade * 100) / 100;
      subtotal = Math.round((subtotal + subtotalItem) * 100) / 100;
      totalItens += quantidade;

      itensValidados.push({
        produtoId: produto.id,
        produtoNome: produto.nome,
        categoriaNome: produto.categoriaNome,
        quantidade,
        precoUnitario,
        subtotal: subtotalItem,
      });
    }

    const taxaEntrega =
      input.tipoEntrega === "entrega" ? Math.round(config.taxaEntrega * 100) / 100 : 0;
    const total = Math.round((subtotal + taxaEntrega) * 100) / 100;
    const enderecoLimpo =
      input.tipoEntrega === "entrega" ? (input.endereco?.trim() || null) : null;
    const observacaoLimpa = input.observacao?.trim() || null;

    const pedidoId = randomUUID();
    let codigo = gerarCodigoPedido();
    const criadoEm = new Date();

    await db.transaction().execute(async (trx) => {
      // Garante código único em caso de colisão improvável
      for (let tentativa = 0; tentativa < 3; tentativa++) {
        const existe = await trx
          .selectFrom("lojaPedido")
          .select("id")
          .where("codigo", "=", codigo)
          .executeTakeFirst();
        if (!existe) break;
        codigo = gerarCodigoPedido();
      }

      await trx
        .insertInto("lojaPedido")
        .values({
          id: pedidoId,
          codigo,
          status: "novo",
          clienteNome: input.clienteNome,
          clienteWhatsapp: input.clienteWhatsapp,
          tipoEntrega: input.tipoEntrega,
          endereco: enderecoLimpo,
          observacao: observacaoLimpa,
          subtotal,
          taxaEntrega,
          total,
          pagamentoMetodo: input.pagamentoMetodo,
          pagamentoStatus: "pendente",
          criadoEm,
          atualizadoEm: criadoEm,
        })
        .execute();

      await trx
        .insertInto("lojaPedidoItem")
        .values(
          itensValidados.map((item) => ({
            pedidoId,
            produtoId: item.produtoId,
            produtoNome: item.produtoNome,
            categoriaNome: item.categoriaNome,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            subtotal: item.subtotal,
          })),
        )
        .execute();
    });

    const mensagemResumo = montarMensagemWhatsapp({
      codigo,
      clienteNome: input.clienteNome,
      clienteWhatsapp: input.clienteWhatsapp,
      tipoEntrega: input.tipoEntrega,
      endereco: enderecoLimpo,
      observacao: observacaoLimpa,
      pagamentoMetodo: input.pagamentoMetodo,
      itens: itensValidados,
      subtotal,
      taxaEntrega,
      total,
    });

    const whatsappUrl = montarLinkWhatsappServidor(config.whatsappNumero, mensagemResumo);
    const whatsappConfigurado = config.whatsappNumero.replace(/\D/g, "").length >= 10;

    await avisarClinicaNovoPedido({
      codigo,
      clienteNome: input.clienteNome,
      totalItens,
      tipoEntrega: input.tipoEntrega,
    });

    const response: OutputType = {
      pedido: {
        id: pedidoId,
        codigo,
        status: "novo",
        subtotal,
        taxaEntrega,
        total,
        tipoEntrega: input.tipoEntrega,
        pagamentoMetodo: input.pagamentoMetodo,
        criadoEm,
      },
      itens: itensValidados,
      whatsappUrl,
      whatsappConfigurado,
      mensagemResumo,
    };

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("pedido_POST falhou", error);
    return jsonErro("Não foi possível registrar seu pedido. Tente novamente.", 500);
  }
}
