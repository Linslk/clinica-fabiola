import superjson from "superjson";
import { exigirAcesso } from "../../../helpers/clinicaAuth";
import { db } from "../../../helpers/db";
import { schema, type OutputType } from "./config_POST.schema";

export async function handle(request: Request) {
  const negado = await exigirAcesso(request);
  if (negado) return negado;

  try {
    const parsed = schema.safeParse(superjson.parse(await request.text()));
    if (!parsed.success) {
      return new Response(
        superjson.stringify({ error: parsed.error.issues[0]?.message ?? "Configurações inválidas." }),
        { status: 400, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } },
      );
    }

    const input = parsed.data;
    const taxa = Math.round(input.taxaEntrega * 100) / 100;
    const agora = new Date();

    await db
      .insertInto("lojaConfig")
      .values({
        id: "main",
        whatsappNumero: input.whatsappNumero,
        taxaEntrega: taxa,
        enderecoRetirada: input.enderecoRetirada,
        horarioRetirada: input.horarioRetirada,
        atualizadoEm: agora,
      })
      .onConflict((oc) =>
        oc.column("id").doUpdateSet({
          whatsappNumero: input.whatsappNumero,
          taxaEntrega: taxa,
          enderecoRetirada: input.enderecoRetirada,
          horarioRetirada: input.horarioRetirada,
          atualizadoEm: agora,
        }),
      )
      .execute();

    const body: OutputType = {
      whatsappNumero: input.whatsappNumero,
      taxaEntrega: taxa,
      enderecoRetirada: input.enderecoRetirada,
      horarioRetirada: input.horarioRetirada,
    };

    return new Response(superjson.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("admin/config_POST falhou", error);
    return new Response(superjson.stringify({ error: "Erro ao salvar configurações da loja." }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}
