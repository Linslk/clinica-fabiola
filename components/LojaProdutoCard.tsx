import React from "react";
import { Link } from "react-router";
import { Minus, Plus } from "lucide-react";
import type { ProdutoLojaPublico } from "../endpoints/loja/produtos_GET.schema";
import { useLojaCarrinho } from "../helpers/lojaCarrinho";
import {
  formatarBRL,
  imagemIlustrativaPorCategoria,
  nomeCategoriaCurto,
} from "../helpers/lojaFormato";
import { toast } from "../helpers/toast";
import { Button } from "./Button";
import styles from "./LojaProdutoCard.module.css";

interface LojaProdutoCardProps {
  produto: ProdutoLojaPublico;
  className?: string;
}

export const LojaProdutoCard: React.FC<LojaProdutoCardProps> = ({ produto, className }) => {
  const { itens, adicionar, alterarQuantidade, abrirCarrinho } = useLojaCarrinho();
  const itemNoCarrinho = itens.find((i) => i.produtoId === produto.id);
  const imagemSrc = produto.fotoUrl ?? imagemIlustrativaPorCategoria(produto.categoriaId);

  function handleAdicionar() {
    adicionar(produto, 1);
    toast.success("Adicionado à sacola", {
      description: produto.nome,
      action: {
        label: "Ver sacola",
        onClick: abrirCarrinho,
      },
    });
  }

  return (
    <article className={`${styles.card} ${className ?? ""}`}>
      <Link to={`/loja/produto/${encodeURIComponent(produto.id)}`} className={styles.mediaLink}>
        <div className={styles.mediaFrame}>
          <img
            src={imagemSrc}
            alt={produto.nome}
            loading="lazy"
            className={styles.image}
          />
        </div>
      </Link>

      <div className={styles.body}>
        <span className={styles.categoria}>{nomeCategoriaCurto(produto.categoriaNome)}</span>
        <Link to={`/loja/produto/${encodeURIComponent(produto.id)}`} className={styles.titleLink}>
          <h3 className={styles.title}>{produto.nome}</h3>
        </Link>

        {produto.ultimasUnidades && (
          <span className={styles.lowStock}>Últimas unidades</span>
        )}

        <div className={styles.footer}>
          <span className={styles.price}>{formatarBRL(produto.preco)}</span>

          {itemNoCarrinho ? (
            <div className={styles.stepper} aria-label="Quantidade na sacola">
              <button
                type="button"
                className={styles.stepBtn}
                onClick={() => alterarQuantidade(produto.id, itemNoCarrinho.quantidade - 1)}
                aria-label={`Diminuir quantidade de ${produto.nome}`}
              >
                <Minus className={styles.stepIcon} />
              </button>
              <span className={styles.stepQty}>{itemNoCarrinho.quantidade}</span>
              <button
                type="button"
                className={styles.stepBtn}
                disabled={itemNoCarrinho.quantidade >= produto.maxQuantidade}
                onClick={() => alterarQuantidade(produto.id, itemNoCarrinho.quantidade + 1)}
                aria-label={`Aumentar quantidade de ${produto.nome}`}
              >
                <Plus className={styles.stepIcon} />
              </button>
            </div>
          ) : (
            <Button
              size="md"
              shape="pill"
              className={styles.addBtn}
              onClick={handleAdicionar}
              disabled={!produto.disponivel}
            >
              Adicionar
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
