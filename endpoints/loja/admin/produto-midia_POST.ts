import superjson from "superjson";
import { exigirAcesso } from "../../../helpers/clinicaAuth";
import { db } from "../../../helpers/db";
import { schema, type OutputType } from "./produto-midia_POST.schema";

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

    const input = parsed.data;
    const fotoUrl = input.fotoUrl?.trim() ? input.fotoUrl.trim() : null;
    const descricao = input.descricao?.trim() ? input.descricao.trim() : null;
    const agora = new Date();

    await db
      .insertInto("lojaProdutoMidia")
      .values({
        produtoId: input.produtoId,
        fotoUrl,
        descricao,
        visivel: input.visivel,
        atualizadoEm: agora,
      })
      .onConflict((oc) =>
        oc.column("produtoId").doUpdateSet({
          fotoUrl,
          descricao,
          visivel: input.visivel,
          atualizadoEm: agora,
        }),
      )
      .execute();

    const body: OutputType = {
      produtoId: input.produtoId,
      fotoUrl,
      descricao,
      visivel: input.visivel,
    };

    return new Response(superjson.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("admin/produto-midia_POST falhou", error);
    return new Response(superjson.stringify({ error: "Erro ao salvar mídia do produto." }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}
