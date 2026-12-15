import superjson from "superjson";
import { exigirAcesso } from "../../../helpers/clinicaAuth";
import { db } from "../../../helpers/db";
import { schema, type OutputType } from "./pedido-status_POST.schema";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;

  try {
    const parsed = schema.safeParse(superjson.parse(await request.text()));
    if (!parsed.success) {
      return new Response(
        superjson.stringify({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }),
        { status: 400, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } },
      );
    }

    const { pedidoId, status, pagamentoStatus } = parsed.data;
    const agora = new Date();
    const updates: {
      atualizadoEm: Date;
      status?: typeof status;
      pagamentoStatus?: typeof pagamentoStatus;
    } = { atualizadoEm: agora };

    if (status !== undefined) updates.status = status;
    if (pagamentoStatus !== undefined) updates.pagamentoStatus = pagamentoStatus;

    const atualizado = await db
      .updateTable("lojaPedido")
      .set(updates)
      .where("id", "=", pedidoId)
      .returning(["id", "status", "pagamentoStatus", "atualizadoEm"])
      .executeTakeFirst();

    if (!atualizado) {
      return new Response(superjson.stringify({ error: "Pedido não encontrado." }), {
        status: 404,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const body: OutputType = {
      id: atualizado.id,
      status: atualizado.status,
      pagamentoStatus: atualizado.pagamentoStatus,
      atualizadoEm: new Date(atualizado.atualizadoEm),
    };

    return new Response(superjson.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("admin/pedido-status_POST falhou", error);
    return new Response(superjson.stringify({ error: "Erro ao atualizar status do pedido." }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}
