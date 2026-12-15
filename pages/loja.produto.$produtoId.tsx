import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
} from "lucide-react";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { LojaProdutoCard } from "../components/LojaProdutoCard";
import { Skeleton } from "../components/Skeleton";
import { useLojaCarrinho } from "../helpers/lojaCarrinho";
import {
  formatarBRL,
  imagemIlustrativaPorCategoria,
  nomeCategoriaCurto,
} from "../helpers/lojaFormato";
import { useLojaProdutos } from "../helpers/useLojaQueries";
import { toast } from "../helpers/toast";
import styles from "./loja.produto.$produtoId.module.css";

export default function LojaProdutoDetalhePage() {
  const { produtoId = "" } = useParams<{ produtoId: string }>();
  const { data, isLoading, error, refetch } = useLojaProdutos({ id: produtoId });
  const { adicionar, abrirCarrinho, sincronizarCatalogo } = useLojaCarrinho();
  const [quantidade, setQuantidade] = useState(1);

  const produto = data?.produto ?? null;
  const relacionados = data?.relacionados ?? [];

  useEffect(() => {
    setQuantidade(1);
  }, [produtoId]);

  useEffect(() => {
    if (data?.produtos?.length) {
      sincronizarCatalogo(data.produtos);
    }
  }, [data?.produtos, sincronizarCatalogo]);

  function handleAdicionar() {
    if (!produto || !produto.disponivel) return;
    adicionar(produto, quantidade);
    toast.success("Adicionado à sacola", {
      description: `${quantidade}× ${produto.nome}`,
      action: {
        label: "Abrir sacola",
        onClick: abrirCarrinho,
      },
    });
  }

  return (
    <div className={styles.page}>
      <title>
        {produto
          ? `${produto.nome} | Clínica Estética Modelo`
          : "Produto | Clínica Estética Modelo"}
      </title>
      <meta
        name="description"
        content={
          produto?.descricao ??
          "Produto selecionado pela Clínica Estética Modelo para cuidados estéticos e dermatológicos."
        }
      />

      <Link to="/" className={styles.backLink}>
        <ArrowLeft className={styles.backIcon} />
        <span>Voltar para a vitrine</span>
      </Link>

      {isLoading ? (
        <div className={styles.detailGrid}>
          <Skeleton className={styles.skeletonPhoto} />
          <div className={styles.skeletonInfo}>
            <Skeleton className={styles.skeletonTag} />
            <Skeleton className={styles.skeletonTitle} />
            <Skeleton className={styles.skeletonPrice} />
            <Skeleton className={styles.skeletonDesc} />
            <Skeleton className={styles.skeletonBtn} />
          </div>
        </div>
      ) : error ? (
        <div className={styles.notFoundBox}>
          <p className={styles.notFoundTitle}>Erro ao carregar produto</p>
          <p className={styles.notFoundSub}>
            {error instanceof Error ? error.message : "Tente novamente."}
          </p>
          <Button variant="outline" shape="pill" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : !produto ? (
        <div className={styles.notFoundBox}>
          <p className={styles.notFoundTitle}>Produto não encontrado</p>
          <p className={styles.notFoundSub}>
            Este item pode ter sido removido ou está temporariamente fora da vitrine.
          </p>
          <Button asChild shape="pill">
            <Link to="/">Ver catálogo disponível</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className={styles.detailGrid}>
            <div className={styles.photoColumn}>
              <div className={styles.photoFrame}>
                <img
                  src={
                    produto.fotoUrl ?? imagemIlustrativaPorCategoria(produto.categoriaId)
                  }
                  alt={produto.nome}
                  className={styles.photo}
                />
              </div>
              {!produto.fotoUrl && (
                <p className={styles.photoNote}>Imagem ilustrativa — foto real em breve</p>
              )}
            </div>

            <div className={styles.infoColumn}>
              <div className={styles.metaTop}>
                <span className={styles.categoria}>
                  {nomeCategoriaCurto(produto.categoriaNome)}
                </span>
                {produto.disponivel ? (
                  produto.ultimasUnidades ? (
                    <Badge variant="warning">Últimas unidades</Badge>
                  ) : (
                    <Badge variant="success">Disponível</Badge>
                  )
                ) : (
                  <Badge variant="outline">Indisponível</Badge>
                )}
              </div>

              <h1 className={styles.title}>{produto.nome}</h1>

              <p className={styles.price}>{formatarBRL(produto.preco)}</p>

              <p className={styles.description}>
                {produto.descricao ??
                  "Item original disponível na Clínica Estética Modelo. Consulte nossa equipe pelo WhatsApp caso queira orientação sobre o uso ideal para o seu protocolo."}
              </p>

              {produto.disponivel ? (
                <div className={styles.buyBox}>
                  <div className={styles.qtyRow}>
                    <span className={styles.qtyLabel}>Quantidade</span>
                    <div className={styles.stepper}>
                      <button
                        type="button"
                        className={styles.stepBtn}
                        disabled={quantidade <= 1}
                        onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus className={styles.stepIcon} />
                      </button>
                      <span className={styles.stepVal}>{quantidade}</span>
                      <button
                        type="button"
                        className={styles.stepBtn}
                        disabled={quantidade >= produto.maxQuantidade}
                        onClick={() =>
                          setQuantidade((q) => Math.min(produto.maxQuantidade, q + 1))
                        }
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className={styles.stepIcon} />
                      </button>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    shape="pill"
                    className={styles.addBtn}
                    onClick={handleAdicionar}
                  >
                    Adicionar à sacola · {formatarBRL(produto.preco * quantidade)}
                  </Button>
                </div>
              ) : (
                <div className={styles.unavailableBox}>
                  <p>
                    Este produto está sem saldo disponível no momento. Veja outros itens da clínica ou fale com nossa equipe pelo WhatsApp.
                  </p>
                </div>
              )}

              <div className={styles.perksGroup}>
                <div className={styles.perkRow}>
                  <MapPin className={styles.perkIcon} />
                  <div>
                    <strong>Retirada na clínica ou entrega</strong>
                    <p>{data?.config.horarioRetirada}</p>
                  </div>
                </div>
                <div className={styles.perkRow}>
                  <MessageCircle className={styles.perkIcon} />
                  <div>
                    <strong>Pagamento combinado com a equipe</strong>
                    <p>PIX, cartão ou dinheiro acertados na confirmação pelo WhatsApp ou retirada.</p>
                  </div>
                </div>
                <div className={styles.perkRow}>
                  <Check className={styles.perkIcon} />
                  <div>
                    <strong>Procedência garantida</strong>
                    <p>Produtos armazenados e selecionados pela Clínica Estética Modelo.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {relacionados.length > 0 && (
            <section className={styles.relatedSection}>
              <h2 className={styles.relatedTitle}>Você também pode gostar</h2>
              <div className={styles.relatedGrid}>
                {relacionados.map((item) => (
                  <LojaProdutoCard key={item.id} produto={item} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
