import type { LojaPagamentoMetodo, LojaPagamentoStatus, LojaPedidoStatus } from "./schema";

export const NOME_CLINICA = "Clínica Estética Modelo";

export const LOGO_CLINICA_URL =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20320%2072%22%20fill%3D%22none%22%3E%20%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%2256%22%20height%3D%2256%22%20rx%3D%2216%22%20fill%3D%22%237B38B2%22%2F%3E%20%3Cpath%20d%3D%22M32%2020c5.5%208.5%2013%2013.5%2013%2021a13%2013%200%200%201-26%200c0-7.5%207.5-12.5%2013-21Z%22%20fill%3D%22%23F6F5F9%22%20fill-opacity%3D%220.92%22%2F%3E%20%3Ccircle%20cx%3D%2232%22%20cy%3D%2241%22%20r%3D%225%22%20fill%3D%22%237B38B2%22%2F%3E%20%3Ctext%20x%3D%2274%22%20y%3D%2234%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2220%22%20font-weight%3D%22700%22%20fill%3D%22%231D1D1F%22%20letter-spacing%3D%22-0.4%22%3ECl%C3%ADnica%20Modelo%3C%2Ftext%3E%20%3Ctext%20x%3D%2274%22%20y%3D%2253%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2212.5%22%20font-weight%3D%22500%22%20fill%3D%22%236B6B72%22%3ESa%C3%BAde%20%26amp%3B%20Est%C3%A9tica%20Avan%C3%A7ada%3C%2Ftext%3E%20%3C%2Fsvg%3E";
export const ICONE_CLINICA_URL =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%20fill%3D%22none%22%3E%20%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2218%22%20fill%3D%22%237B38B2%22%2F%3E%20%3Cpath%20d%3D%22M32%2014c6.5%2010%2015%2016%2015%2025a15%2015%200%200%201-30%200c0-9%208.5-15%2015-25Z%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.95%22%2F%3E%20%3Ccircle%20cx%3D%2232%22%20cy%3D%2239%22%20r%3D%226%22%20fill%3D%22%237B38B2%22%2F%3E%20%3C%2Fsvg%3E";

const IMAGENS_EXEMPLO = {
  dermo: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20400%22%20fill%3D%22none%22%3E%20%3Crect%20width%3D%22400%22%20height%3D%22400%22%20fill%3D%22%23F6F5F9%22%2F%3E%20%3Ccircle%20cx%3D%22200%22%20cy%3D%22175%22%20r%3D%2284%22%20fill%3D%22%237B38B2%22%20fill-opacity%3D%220.12%22%2F%3E%20%3Crect%20x%3D%22166%22%20y%3D%22115%22%20width%3D%2268%22%20height%3D%22124%22%20rx%3D%2220%22%20fill%3D%22%237B38B2%22%20fill-opacity%3D%220.85%22%2F%3E%20%3Crect%20x%3D%22182%22%20y%3D%2296%22%20width%3D%2236%22%20height%3D%2222%22%20rx%3D%226%22%20fill%3D%22%237B38B2%22%2F%3E%20%3Crect%20x%3D%22178%22%20y%3D%22152%22%20width%3D%2244%22%20height%3D%2250%22%20rx%3D%228%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.9%22%2F%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22305%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2218%22%20font-weight%3D%22600%22%20fill%3D%22%231D1D1F%22%3EDermocosm%C3%A9tico%3C%2Ftext%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22328%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2213%22%20fill%3D%22%236B6B72%22%3EImagem%20ilustrativa%3C%2Ftext%3E%20%3C%2Fsvg%3E",
  higiene: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20400%22%20fill%3D%22none%22%3E%20%3Crect%20width%3D%22400%22%20height%3D%22400%22%20fill%3D%22%23F6F5F9%22%2F%3E%20%3Ccircle%20cx%3D%22200%22%20cy%3D%22175%22%20r%3D%2284%22%20fill%3D%22%235B6ABF%22%20fill-opacity%3D%220.12%22%2F%3E%20%3Crect%20x%3D%22166%22%20y%3D%22115%22%20width%3D%2268%22%20height%3D%22124%22%20rx%3D%2220%22%20fill%3D%22%235B6ABF%22%20fill-opacity%3D%220.85%22%2F%3E%20%3Crect%20x%3D%22182%22%20y%3D%2296%22%20width%3D%2236%22%20height%3D%2222%22%20rx%3D%226%22%20fill%3D%22%235B6ABF%22%2F%3E%20%3Crect%20x%3D%22178%22%20y%3D%22152%22%20width%3D%2244%22%20height%3D%2250%22%20rx%3D%228%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.9%22%2F%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22305%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2218%22%20font-weight%3D%22600%22%20fill%3D%22%231D1D1F%22%3ELimpeza%20%26%20Higiene%3C%2Ftext%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22328%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2213%22%20fill%3D%22%236B6B72%22%3EImagem%20ilustrativa%3C%2Ftext%3E%20%3C%2Fsvg%3E",
  suplemento: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20400%22%20fill%3D%22none%22%3E%20%3Crect%20width%3D%22400%22%20height%3D%22400%22%20fill%3D%22%23F6F5F9%22%2F%3E%20%3Ccircle%20cx%3D%22200%22%20cy%3D%22175%22%20r%3D%2284%22%20fill%3D%22%232F7D6D%22%20fill-opacity%3D%220.12%22%2F%3E%20%3Crect%20x%3D%22166%22%20y%3D%22115%22%20width%3D%2268%22%20height%3D%22124%22%20rx%3D%2220%22%20fill%3D%22%232F7D6D%22%20fill-opacity%3D%220.85%22%2F%3E%20%3Crect%20x%3D%22182%22%20y%3D%2296%22%20width%3D%2236%22%20height%3D%2222%22%20rx%3D%226%22%20fill%3D%22%232F7D6D%22%2F%3E%20%3Crect%20x%3D%22178%22%20y%3D%22152%22%20width%3D%2244%22%20height%3D%2250%22%20rx%3D%228%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.9%22%2F%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22305%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2218%22%20font-weight%3D%22600%22%20fill%3D%22%231D1D1F%22%3ESuplemento%3C%2Ftext%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22328%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2213%22%20fill%3D%22%236B6B72%22%3EImagem%20ilustrativa%3C%2Ftext%3E%20%3C%2Fsvg%3E",
  cuidados: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20400%22%20fill%3D%22none%22%3E%20%3Crect%20width%3D%22400%22%20height%3D%22400%22%20fill%3D%22%23F6F5F9%22%2F%3E%20%3Ccircle%20cx%3D%22200%22%20cy%3D%22175%22%20r%3D%2284%22%20fill%3D%22%239B4DCA%22%20fill-opacity%3D%220.12%22%2F%3E%20%3Crect%20x%3D%22166%22%20y%3D%22115%22%20width%3D%2268%22%20height%3D%22124%22%20rx%3D%2220%22%20fill%3D%22%239B4DCA%22%20fill-opacity%3D%220.85%22%2F%3E%20%3Crect%20x%3D%22182%22%20y%3D%2296%22%20width%3D%2236%22%20height%3D%2222%22%20rx%3D%226%22%20fill%3D%22%239B4DCA%22%2F%3E%20%3Crect%20x%3D%22178%22%20y%3D%22152%22%20width%3D%2244%22%20height%3D%2250%22%20rx%3D%228%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.9%22%2F%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22305%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2218%22%20font-weight%3D%22600%22%20fill%3D%22%231D1D1F%22%3ECuidados%20Di%C3%A1rios%3C%2Ftext%3E%20%3Ctext%20x%3D%22200%22%20y%3D%22328%22%20text-anchor%3D%22middle%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2C'Segoe%20UI'%2CInter%2Csans-serif%22%20font-size%3D%2213%22%20fill%3D%22%236B6B72%22%3EImagem%20ilustrativa%3C%2Ftext%3E%20%3C%2Fsvg%3E",
} as const;

export function formatarBRL(valor: number | string | null | undefined): string {
  const n = Number(valor ?? 0);
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatarDataHoraBR(valor: Date | string): string {
  const d = valor instanceof Date ? valor : new Date(valor);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

export function nomeCategoriaCurto(nome: string | null | undefined): string {
  if (!nome) return "Cuidados";
  const semParenteses = nome.replace(/\s*\([^)]*\)\s*/g, "").trim();
  return semParenteses || nome.trim();
}

export function imagemIlustrativaPorCategoria(categoriaId: string | null | undefined): string {
  switch (categoriaId) {
    case "k1":
    case "k7":
      return IMAGENS_EXEMPLO.dermo;
    case "k2":
    case "k3":
    case "k8":
    case "k9":
      return IMAGENS_EXEMPLO.higiene;
    case "k4":
      return IMAGENS_EXEMPLO.suplemento;
    default:
      return IMAGENS_EXEMPLO.cuidados;
  }
}

export const LABEL_STATUS_PEDIDO: Record<LojaPedidoStatus, string> = {
  novo: "Novo",
  confirmado: "Confirmado",
  pronto: "Pronto p/ retirada ou entrega",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export const VARIANTE_STATUS_PEDIDO: Record<
  LojaPedidoStatus,
  "primary" | "secondary" | "success" | "warning" | "destructive" | "outline"
> = {
  novo: "warning",
  confirmado: "primary",
  pronto: "secondary",
  entregue: "success",
  cancelado: "destructive",
};

export const LABEL_PAGAMENTO_METODO: Record<LojaPagamentoMetodo, string> = {
  combinar: "Combinar no WhatsApp",
  pix: "PIX",
  cartao: "Cartão",
  dinheiro: "Dinheiro",
};

export const LABEL_PAGAMENTO_STATUS: Record<LojaPagamentoStatus, string> = {
  pendente: "Pendente",
  pago: "Pago",
  cancelado: "Cancelado",
};

export function formatarWhatsappLinkCliente(telefone: string, mensagem: string): string | null {
  const digits = telefone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const full = digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(mensagem)}`;
}
