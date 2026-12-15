import { randomBytes } from "crypto";
import { sql } from "kysely";
import { sendPushNotifications } from "@floot/push";
import { db } from "./db";
import type { LojaEntregaTipo, LojaPagamentoMetodo } from "./schema";

type RawLote = {
  l?: string;
  q?: number | string;
  v?: string;
};

type RawProduto = {
  id?: string;
  nome?: string;
  preco?: number | string;
  cat?: string;
  tipo?: string;
  lotes?: RawLote[];
};

type RawCategoria = {
  id?: string;
  nome?: string;
};

type RawEstadoDados = {
  produtos?: RawProduto[];
  cats?: RawCategoria[];
};

export type ProdutoCatalogoInterno = {
  id: string;
  nome: string;
  preco: number;
  categoriaId: string;
  categoriaNome: string;
  saldo: number;
  fotoUrl: string | null;
  descricao: string | null;
  visivel: boolean;
};

export type LojaConfigInterno = {
  whatsappNumero: string;
  taxaEntrega: number;
  enderecoRetirada: string;
  horarioRetirada: string;
};

const CONFIG_PADRAO: LojaConfigInterno = {
  whatsappNumero: "",
  taxaEntrega: 0,
  enderecoRetirada: "Clínica Estética Modelo — consulte o endereço na confirmação pelo WhatsApp",
  horarioRetirada: "Segunda a sexta, 9h às 18h · Sábado, 9h às 13h",
};

export function calcularSaldoProduto(lotes: unknown): number {
  if (!Array.isArray(lotes)) return 0;
  let total = 0;
  for (const lote of lotes) {
    const q = Number((lote as RawLote | null)?.q ?? 0);
    if (Number.isFinite(q) && q > 0) {
      total += q;
    }
  }
  return Math.max(0, Math.round(total * 1000) / 1000);
}

/**
 * Lê produtos e categorias de clinica_estado (somente leitura) combinando
 * com loja_produto_midia e loja_config. Nunca altera clinica_estado.
 */
export async function carregarCatalogoServidor(): Promise<{
  produtos: ProdutoCatalogoInterno[];
  categorias: Array<{ id: string; nome: string }>;
  config: LojaConfigInterno;
}> {
  const [estadoRow, midias, configRow] = await Promise.all([
    db.selectFrom("clinicaEstado").select("dados").where("id", "=", "main").executeTakeFirst(),
    db.selectFrom("lojaProdutoMidia").select(["produtoId", "fotoUrl", "descricao", "visivel"]).execute(),
    db
      .selectFrom("lojaConfig")
      .select(["whatsappNumero", "taxaEntrega", "enderecoRetirada", "horarioRetirada"])
      .where("id", "=", "main")
      .executeTakeFirst(),
  ]);

  const dados = (estadoRow?.dados ?? {}) as RawEstadoDados;
  const catsRaw = Array.isArray(dados.cats) ? dados.cats : [];
  const catMap = new Map<string, string>();
  const categorias: Array<{ id: string; nome: string }> = [];
  for (const c of catsRaw) {
    const id = typeof c?.id === "string" ? c.id.trim() : "";
    const nome = typeof c?.nome === "string" ? c.nome.trim() : "";
    if (id && nome) {
      catMap.set(id, nome);
      categorias.push({ id, nome });
    }
  }

  const midiaMap = new Map(midias.map((m) => [m.produtoId, m]));

  const produtosRaw = Array.isArray(dados.produtos) ? dados.produtos : [];
  const produtos: ProdutoCatalogoInterno[] = [];
  for (const p of produtosRaw) {
    if (!p || p.tipo !== "revenda") continue;
    const id = typeof p.id === "string" ? p.id.trim() : "";
    const nome = typeof p.nome === "string" ? p.nome.trim() : "";
    if (!id || !nome) continue;

    const precoNum = Number(p.preco ?? 0);
    const preco = Number.isFinite(precoNum) && precoNum > 0 ? Math.round(precoNum * 100) / 100 : 0;
    const categoriaId = typeof p.cat === "string" ? p.cat.trim() : "";
    const categoriaNome = catMap.get(categoriaId) ?? "Outros produtos";
    const saldo = calcularSaldoProduto(p.lotes);
    const midia = midiaMap.get(id);

    produtos.push({
      id,
      nome,
      preco,
      categoriaId,
      categoriaNome,
      saldo,
      fotoUrl: midia?.fotoUrl?.trim() ? midia.fotoUrl.trim() : null,
      descricao: midia?.descricao?.trim() ? midia.descricao.trim() : null,
      visivel: midia ? midia.visivel : true,
    });
  }

  const config: LojaConfigInterno = configRow
    ? {
        whatsappNumero: configRow.whatsappNumero ?? "",
        taxaEntrega: Math.max(0, Number(configRow.taxaEntrega ?? 0) || 0),
        enderecoRetirada: configRow.enderecoRetirada || CONFIG_PADRAO.enderecoRetirada,
        horarioRetirada: configRow.horarioRetirada || CONFIG_PADRAO.horarioRetirada,
      }
    : CONFIG_PADRAO;

  return { produtos, categorias, config };
}

/**
 * Lê o IP real do visitante a partir de x-floot-client-ip (definido pelo edge do Floot).
 * IPv6 é agrupado em /64. Quando ausente, cai no bucket compartilhado "unknown".
 */
export function clientIpKey(request: Request): string {
  const ip = request.headers.get("x-floot-client-ip")?.trim();
  if (!ip) return "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.split("::");
  const left = head ? head.split(":").filter(Boolean) : [];
  const right = tail ? tail.split(":").filter(Boolean) : [];
  const missing = Math.max(0, 8 - left.length - right.length);
  const groups = ip.includes("::") ? [...left, ...Array(missing).fill("0"), ...right] : left;
  if (groups.length < 4) return ip;
  return groups.slice(0, 4).map((g) => (parseInt(g, 16) || 0).toString(16)).join(":") + "::/64";
}

export async function verificarRateLimitPedido(request: Request): Promise<{
  bloqueado: boolean;
  segundosRestantes: number;
}> {
  const chave = clientIpKey(request);
  const limite = chave === "unknown" ? 3 : 6;
  const janelaMs = 15 * 60_000;
  const janelaInicio = new Date(Math.floor(Date.now() / janelaMs) * janelaMs);

  const res = await sql<{ contagem: number }>`
    INSERT INTO loja_rate_limit (chave, janela_inicio, contagem)
    VALUES (${chave}, ${janelaInicio}, 1)
    ON CONFLICT (chave, janela_inicio)
    DO UPDATE SET contagem = loja_rate_limit.contagem + 1
    RETURNING contagem
  `.execute(db);

  // Limpa janelas antigas (> 24h) para manter a tabela enxuta
  await db
    .deleteFrom("lojaRateLimit")
    .where("janelaInicio", "<", new Date(Date.now() - 86_400_000))
    .execute()
    .catch(() => undefined);

  const contagem = Number(res.rows[0]?.contagem ?? 1);
  if (contagem > limite) {
    const fimJanela = janelaInicio.getTime() + janelaMs;
    const segundosRestantes = Math.max(1, Math.ceil((fimJanela - Date.now()) / 1000));
    return { bloqueado: true, segundosRestantes };
  }
  return { bloqueado: false, segundosRestantes: 0 };
}

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function gerarCodigoPedido(): string {
  const bytes = randomBytes(6);
  let sufixo = "";
  for (let i = 0; i < 6; i++) {
    sufixo += ALFABETO[bytes[i] % ALFABETO.length];
  }
  return `CM-${sufixo}`;
}

export function normalizarTelefoneWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if (digits.length >= 12 && digits.length <= 15) return digits;
  return "";
}

function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
}

const LABELS_PAGAMENTO: Record<LojaPagamentoMetodo, string> = {
  combinar: "A combinar no WhatsApp / retirada",
  pix: "PIX (combinar envio da chave)",
  cartao: "Cartão",
  dinheiro: "Dinheiro",
};

export function montarMensagemWhatsapp(params: {
  codigo: string;
  clienteNome: string;
  clienteWhatsapp: string;
  tipoEntrega: LojaEntregaTipo;
  endereco: string | null;
  observacao: string | null;
  pagamentoMetodo: LojaPagamentoMetodo;
  itens: Array<{ produtoNome: string; quantidade: number; subtotal: number }>;
  subtotal: number;
  taxaEntrega: number;
  total: number;
}): string {
  const linhas: string[] = [
    `Olá, Clínica Estética Modelo! Gostaria de confirmar meu pedido *${params.codigo}*:`,
    "",
    `*Cliente:* ${params.clienteNome}`,
    `*WhatsApp:* ${params.clienteWhatsapp}`,
    "",
    "*Itens:*",
    ...params.itens.map((i) => `• ${i.quantidade}× ${i.produtoNome} — ${formatarMoeda(i.subtotal)}`),
    "",
    `*Subtotal:* ${formatarMoeda(params.subtotal)}`,
  ];

  if (params.tipoEntrega === "entrega") {
    linhas.push(`*Recebimento:* Entrega${params.taxaEntrega > 0 ? ` (${formatarMoeda(params.taxaEntrega)})` : " (taxa a combinar)"}`);
    if (params.endereco) linhas.push(`*Endereço:* ${params.endereco}`);
  } else {
    linhas.push("*Recebimento:* Retirada na clínica");
  }

  linhas.push(`*Total:* ${formatarMoeda(params.total)}`);
  linhas.push(`*Pagamento:* ${LABELS_PAGAMENTO[params.pagamentoMetodo]}`);
  if (params.observacao) {
    linhas.push(`*Observação:* ${params.observacao}`);
  }
  return linhas.join("\n");
}

export function montarLinkWhatsappServidor(numeroConfig: string, mensagem: string): string {
  const digits = normalizarTelefoneWhatsapp(numeroConfig);
  const texto = encodeURIComponent(mensagem);
  return digits ? `https://wa.me/${digits}?text=${texto}` : `https://wa.me/?text=${texto}`;
}

/**
 * Grava aviso interno para a clínica e envia push para administradoras conectadas.
 * Não inclui valores monetários no push/notificação para manter sigilo de faturamento.
 */
export async function avisarClinicaNovoPedido(params: {
  codigo: string;
  clienteNome: string;
  totalItens: number;
  tipoEntrega: LojaEntregaTipo;
}): Promise<void> {
  try {
    const resumoEntrega = params.tipoEntrega === "entrega" ? "Entrega" : "Retirada na clínica";
    const qtdLabel = `${params.totalItens} ${params.totalItens === 1 ? "item" : "itens"}`;
    const titulo = `Novo pedido na loja (${params.codigo})`;
    const corpo = `${params.clienteNome} · ${qtdLabel} · ${resumoEntrega}`;

    await db
      .insertInto("clinicaNotificacao")
      .values({
        tipo: "loja",
        titulo,
        corpo,
        autor: "Loja Virtual",
      })
      .execute();

    await db
      .deleteFrom("clinicaNotificacao")
      .where(sql<boolean>`id NOT IN (SELECT id FROM clinica_notificacao ORDER BY id DESC LIMIT 300)`)
      .execute();

    const subs = await db
      .selectFrom("clinicaPush")
      .select(["endpoint", "sub"])
      .where("papel", "=", "admin")
      .execute();

    if (!subs.length) return;
    const lista = subs.map((s) => s.sub as never);
    const r = await sendPushNotifications(lista, {
      title: titulo,
      body: corpo,
      tag: `loja-${params.codigo}`,
      url: "/loja-admin",
      icon: "/apple-touch-icon.png",
      urgency: "high",
      ttl: 86400,
    });
    const mortos = subs.filter((_, i) => r[i]?.gone).map((s) => s.endpoint);
    if (mortos.length) {
      await db.deleteFrom("clinicaPush").where("endpoint", "in", mortos).execute();
    }
  } catch (err) {
    console.error("avisarClinicaNovoPedido falhou", err);
  }
}
