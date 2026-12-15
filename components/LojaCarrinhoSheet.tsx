import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { OutputType as PedidoConfirmado } from "../endpoints/loja/pedido_POST.schema";
import type { LojaEntregaTipo, LojaPagamentoMetodo } from "../helpers/schema";
import { useLojaCarrinho } from "../helpers/lojaCarrinho";
import {
  LABEL_PAGAMENTO_METODO,
  formatarBRL,
  imagemIlustrativaPorCategoria,
} from "../helpers/lojaFormato";
import { useCriarPedido, useLojaProdutos } from "../helpers/useLojaQueries";
import { toast } from "../helpers/toast";
import { Button } from "./Button";
import { Input } from "./Input";
import { RadioGroup, RadioGroupItem } from "./RadioGroup";
import { Separator } from "./Separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./Sheet";
import { Textarea } from "./Textarea";
import styles from "./LojaCarrinhoSheet.module.css";

type Etapa = "sacola" | "checkout" | "confirmado";

function aplicarMascaraWhatsapp(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const LojaCarrinhoSheet: React.FC = () => {
  const {
    itens,
    aberto,
    totalItens,
    subtotal,
    definirAberto,
    alterarQuantidade,
    remover,
    limpar,
  } = useLojaCarrinho();

  const { data: catalogo } = useLojaProdutos();
  const criarPedido = useCriarPedido();

  const [etapa, setEtapa] = useState<Etapa>("sacola");
  const [confirmado, setConfirmado] = useState<PedidoConfirmado | null>(null);

  const [clienteNome, setClienteNome] = useState("");
  const [clienteWhatsapp, setClienteWhatsapp] = useState("");
  const [tipoEntrega, setTipoEntrega] = useState<LojaEntregaTipo>("retirada");
  const [endereco, setEndereco] = useState("");
  const [pagamentoMetodo, setPagamentoMetodo] = useState<LojaPagamentoMetodo>("combinar");
  const [observacao, setObservacao] = useState("");
  const [erroForm, setErroForm] = useState<string | null>(null);

  const taxaEntregaConfig = catalogo?.config.taxaEntrega ?? 0;
  const taxaAtual = tipoEntrega === "entrega" ? taxaEntregaConfig : 0;
  const totalEstimado = useMemo(
    () => Math.round((subtotal + taxaAtual) * 100) / 100,
    [subtotal, taxaAtual],
  );

  function handleOpenChange(proximo: boolean) {
    definirAberto(proximo);
    if (!proximo && etapa === "confirmado") {
      setEtapa("sacola");
      setConfirmado(null);
    }
  }

  async function handleConfirmarPedido(e: React.FormEvent) {
    e.preventDefault();
    setErroForm(null);

    if (clienteNome.trim().length < 2) {
      setErroForm("Informe seu nome completo.");
      return;
    }
    const digits = clienteWhatsapp.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      setErroForm("Informe um WhatsApp válido com DDD.");
      return;
    }
    if (tipoEntrega === "entrega" && endereco.trim().length < 8) {
      setErroForm("Informe o endereço completo para entrega.");
      return;
    }
    if (!itens.length) {
      setErroForm("Sua sacola está vazia.");
      return;
    }

    try {
      const res = await criarPedido.mutateAsync({
        clienteNome: clienteNome.trim(),
        clienteWhatsapp: clienteWhatsapp.trim(),
        tipoEntrega,
        endereco: tipoEntrega === "entrega" ? endereco.trim() : undefined,
        observacao: observacao.trim() || undefined,
        pagamentoMetodo,
        itens: itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
      });
      setConfirmado(res);
      setEtapa("confirmado");
      limpar();
      toast.success(`Pedido ${res.pedido.codigo} registrado!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao enviar pedido.";
      setErroForm(msg);
      toast.error(msg);
    }
  }

  async function handleCopiarResumo() {
    if (!confirmado) return;
    try {
      await navigator.clipboard.writeText(confirmado.mensagemResumo);
      toast.success("Resumo copiado para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar automaticamente.");
    }
  }

  return (
    <Sheet open={aberto} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className={styles.sheetContent}>
        <SheetHeader className={styles.sheetHeader}>
          <SheetTitle className={styles.sheetTitle}>
            {etapa === "sacola" && `Sua sacola (${totalItens})`}
            {etapa === "checkout" && "Finalizar pedido"}
            {etapa === "confirmado" && "Pedido registrado"}
          </SheetTitle>
          <SheetDescription className={styles.sheetDesc}>
            {etapa === "sacola" && "Revise os itens antes de enviar para a clínica."}
            {etapa === "checkout" && "Informe seus dados para reserva e atendimento."}
            {etapa === "confirmado" && "Envie o resumo no WhatsApp para agilizar a confirmação."}
          </SheetDescription>
        </SheetHeader>

        {etapa === "sacola" && (
          <div className={styles.bodyWrapper}>
            {itens.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIconWrap}>
                  <ShoppingBag className={styles.emptyIcon} />
                </div>
                <p className={styles.emptyTitle}>Sua sacola está vazia</p>
                <p className={styles.emptySub}>
                  Explore os dermocosméticos e cuidados selecionados pela clínica para adicionar aqui.
                </p>
                <Button variant="outline" onClick={() => definirAberto(false)}>
                  Continuar vendo produtos
                </Button>
              </div>
            ) : (
              <>
                <div className={styles.itemList}>
                  {itens.map((item) => {
                    const imgSrc =
                      item.fotoUrl ?? imagemIlustrativaPorCategoria(item.categoriaId);
                    return (
                      <div key={item.produtoId} className={styles.cartItem}>
                        <img src={imgSrc} alt={item.nome} className={styles.itemThumb} />
                        <div className={styles.itemInfo}>
                          <p className={styles.itemName}>{item.nome}</p>
                          <p className={styles.itemUnit}>
                            {formatarBRL(item.preco)} · un.
                          </p>
                          <div className={styles.itemActions}>
                            <div className={styles.miniStepper}>
                              <button
                                type="button"
                                className={styles.miniBtn}
                                onClick={() => alterarQuantidade(item.produtoId, item.quantidade - 1)}
                                aria-label="Diminuir"
                              >
                                <Minus className={styles.miniIcon} />
                              </button>
                              <span className={styles.miniQty}>{item.quantidade}</span>
                              <button
                                type="button"
                                className={styles.miniBtn}
                                disabled={item.quantidade >= item.maxQuantidade}
                                onClick={() => alterarQuantidade(item.produtoId, item.quantidade + 1)}
                                aria-label="Aumentar"
                              >
                                <Plus className={styles.miniIcon} />
                              </button>
                            </div>
                            <button
                              type="button"
                              className={styles.removeBtn}
                              onClick={() => remover(item.produtoId)}
                              aria-label={`Remover ${item.nome}`}
                            >
                              <Trash2 className={styles.removeIcon} />
                            </button>
                          </div>
                        </div>
                        <div className={styles.itemTotal}>
                          {formatarBRL(item.preco * item.quantidade)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.sheetFooter}>
                  <div className={styles.summaryRow}>
                    <span>Subtotal</span>
                    <strong className={styles.summaryValue}>{formatarBRL(subtotal)}</strong>
                  </div>
                  <p className={styles.footerNote}>
                    O estoque é conferido na confirmação com nossa equipe. Pagamento combinado via WhatsApp ou na retirada.
                  </p>
                  <Button size="lg" className={styles.fullBtn} onClick={() => setEtapa("checkout")}>
                    Continuar para o pedido
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {etapa === "checkout" && (
          <form onSubmit={handleConfirmarPedido} className={styles.bodyWrapper}>
            <div className={styles.formScroll}>
              <button
                type="button"
                className={styles.backLink}
                onClick={() => {
                  setErroForm(null);
                  setEtapa("sacola");
                }}
              >
                <ArrowLeft className={styles.backIcon} />
                <span>Voltar para a sacola ({totalItens})</span>
              </button>

              <div className={styles.field}>
                <label htmlFor="loja-cliente-nome" className={styles.label}>
                  Seu nome *
                </label>
                <Input
                  id="loja-cliente-nome"
                  placeholder="Ex.: Maria Oliveira"
                  value={clienteNome}
                  onChange={(e) => setClienteNome(e.target.value)}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="loja-cliente-whatsapp" className={styles.label}>
                  Seu WhatsApp *
                </label>
                <Input
                  id="loja-cliente-whatsapp"
                  type="tel"
                  inputMode="tel"
                  placeholder="(99) 99999-9999"
                  value={clienteWhatsapp}
                  onChange={(e) => setClienteWhatsapp(aplicarMascaraWhatsapp(e.target.value))}
                  required
                />
              </div>

              <div className={styles.field}>
                <span className={styles.label}>Como deseja receber?</span>
                <RadioGroup
                  value={tipoEntrega}
                  onValueChange={(v) => setTipoEntrega(v as LojaEntregaTipo)}
                  className={styles.radioList}
                >
                  <label className={styles.radioCard}>
                    <RadioGroupItem value="retirada" />
                    <div className={styles.radioText}>
                      <strong>Retirar na clínica</strong>
                      <span>Grátis · {catalogo?.config.horarioRetirada ?? "Horário comercial"}</span>
                    </div>
                  </label>
                  <label className={styles.radioCard}>
                    <RadioGroupItem value="entrega" />
                    <div className={styles.radioText}>
                      <strong>Entrega</strong>
                      <span>
                        {taxaEntregaConfig > 0
                          ? `Taxa: ${formatarBRL(taxaEntregaConfig)}`
                          : "Taxa a combinar pelo WhatsApp"}
                      </span>
                    </div>
                  </label>
                </RadioGroup>
              </div>

              {tipoEntrega === "entrega" && (
                <div className={styles.field}>
                  <label htmlFor="loja-cliente-endereco" className={styles.label}>
                    Endereço completo para entrega *
                  </label>
                  <Textarea
                    id="loja-cliente-endereco"
                    placeholder="Rua, número, complemento, bairro e ponto de referência"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    rows={2}
                    required
                  />
                </div>
              )}

              <div className={styles.field}>
                <span className={styles.label}>Preferência de pagamento</span>
                <RadioGroup
                  value={pagamentoMetodo}
                  onValueChange={(v) => setPagamentoMetodo(v as LojaPagamentoMetodo)}
                  className={styles.paymentGrid}
                >
                  {(["combinar", "pix", "cartao", "dinheiro"] as LojaPagamentoMetodo[]).map(
                    (metodo) => (
                      <label key={metodo} className={styles.paymentPill}>
                        <RadioGroupItem value={metodo} />
                        <span>{LABEL_PAGAMENTO_METODO[metodo]}</span>
                      </label>
                    ),
                  )}
                </RadioGroup>
                <p className={styles.helperText}>
                  Nenhuma cobrança é feita agora. O pagamento é combinado pelo WhatsApp ou na retirada.
                </p>
              </div>

              <div className={styles.field}>
                <label htmlFor="loja-cliente-obs" className={styles.label}>
                  Observação (opcional)
                </label>
                <Textarea
                  id="loja-cliente-obs"
                  placeholder="Ex.: embrulho para presente, horário preferido..."
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  rows={2}
                />
              </div>

              {erroForm && <p className={styles.errorBox}>{erroForm}</p>}
            </div>

            <div className={styles.sheetFooter}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatarBRL(subtotal)}</span>
              </div>
              {tipoEntrega === "entrega" && (
                <div className={styles.summaryRow}>
                  <span>Entrega</span>
                  <span>{taxaAtual > 0 ? formatarBRL(taxaAtual) : "A combinar"}</span>
                </div>
              )}
              <Separator />
              <div className={styles.summaryRowTotal}>
                <span>Total estimado</span>
                <strong>{formatarBRL(totalEstimado)}</strong>
              </div>
              <Button
                type="submit"
                size="lg"
                className={styles.fullBtn}
                disabled={criarPedido.isPending}
              >
                {criarPedido.isPending ? "Registrando pedido..." : "Confirmar pedido"}
              </Button>
            </div>
          </form>
        )}

        {etapa === "confirmado" && confirmado && (
          <div className={styles.bodyWrapper}>
            <div className={styles.confirmScroll}>
              <div className={styles.confirmHero}>
                <CheckCircle2 className={styles.confirmIcon} />
                <span className={styles.confirmCode}>{confirmado.pedido.codigo}</span>
                <h3 className={styles.confirmTitle}>Pedido recebido com sucesso</h3>
                <p className={styles.confirmSub}>
                  Nossa equipe foi notificada. Envie o resumo abaixo no WhatsApp para combinar o pagamento e a{" "}
                  {confirmado.pedido.tipoEntrega === "entrega" ? "entrega" : "retirada"}.
                </p>
              </div>

              <div className={styles.confirmCard}>
                <p className={styles.confirmCardTitle}>Resumo conferido</p>
                <ul className={styles.confirmItems}>
                  {confirmado.itens.map((it) => (
                    <li key={it.produtoId} className={styles.confirmItemRow}>
                      <span>
                        {it.quantidade}× {it.produtoNome}
                      </span>
                      <strong>{formatarBRL(it.subtotal)}</strong>
                    </li>
                  ))}
                </ul>
                <Separator />
                <div className={styles.confirmTotalRow}>
                  <span>Total</span>
                  <strong>{formatarBRL(confirmado.pedido.total)}</strong>
                </div>
              </div>

              {!confirmado.whatsappConfigurado && (
                <p className={styles.noticeExample}>
                  Número do WhatsApp da clínica ainda em modo exemplo. Ao tocar no botão abaixo, escolha o contato da clínica ou copie o resumo.
                </p>
              )}
            </div>

            <div className={styles.sheetFooter}>
              <Button asChild size="lg" className={styles.whatsappBtn}>
                <a
                  href={confirmado.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className={styles.waIcon} />
                  <span>Enviar pedido no WhatsApp</span>
                </a>
              </Button>
              <Button variant="outline" className={styles.fullBtn} onClick={handleCopiarResumo}>
                <Copy className={styles.copyIcon} />
                <span>Copiar resumo do pedido</span>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
