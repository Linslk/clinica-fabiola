import React, { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import { useLojaCarrinho } from "../helpers/lojaCarrinho";
import { formatarBRL, nomeCategoriaCurto } from "../helpers/lojaFormato";
import { useLojaProdutos } from "../helpers/useLojaQueries";
import { Button } from "./Button";
import { Input } from "./Input";
import { LojaProdutoCard } from "./LojaProdutoCard";
import { Skeleton } from "./Skeleton";
import styles from "./LojaVitrine.module.css";

interface LojaVitrineProps {
  className?: string;
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export const LojaVitrine: React.FC<LojaVitrineProps> = ({ className }) => {
  const { data, isFetching, isLoading, error, refetch } = useLojaProdutos();
  const { sincronizarCatalogo } = useLojaCarrinho();

  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>("__todos");
  const [busca, setBusca] = useState("");

  useEffect(() => {
    if (data?.produtos?.length) {
      sincronizarCatalogo(data.produtos);
    }
  }, [data?.produtos, sincronizarCatalogo]);

  const produtosFiltrados = useMemo(() => {
    const lista = data?.produtos ?? [];
    const termo = normalizar(busca.trim());
    return lista.filter((p) => {
      if (categoriaSelecionada !== "__todos" && p.categoriaId !== categoriaSelecionada) {
        return false;
      }
      if (termo && !normalizar(p.nome).includes(termo)) {
        return false;
      }
      return true;
    });
  }, [data?.produtos, categoriaSelecionada, busca]);

  const temSemFoto = useMemo(
    () => (data?.produtos ?? []).some((p) => !p.fotoUrl),
    [data?.produtos],
  );

  return (
    <div className={`${styles.page} ${className ?? ""}`}>
      <section className={styles.intro}>
        <h1 className={styles.introTitle}>Cuidados em casa.</h1>
        <p className={styles.introSub}>
          Dermocosméticos originais selecionados pela Clínica Estética Modelo · Retirada na clínica
          {data?.config && data.config.taxaEntrega > 0
            ? ` ou entrega (${formatarBRL(data.config.taxaEntrega)})`
            : " ou entrega"}
          .
        </p>
      </section>

      <section className={styles.controls} aria-label="Filtros e busca">
        <div className={styles.searchWrap}>
          <Search className={styles.searchIcon} />
          <Input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto por nome..."
            className={styles.searchInput}
            aria-label="Buscar produto por nome"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca("")}
              className={styles.clearBtn}
              aria-label="Limpar busca"
            >
              <X className={styles.clearIcon} />
            </button>
          )}
        </div>

        <div className={styles.chipsScroll} role="tablist" aria-label="Categorias">
          <button
            type="button"
            role="tab"
            aria-selected={categoriaSelecionada === "__todos"}
            className={`${styles.chip} ${categoriaSelecionada === "__todos" ? styles.chipActive : ""}`}
            onClick={() => setCategoriaSelecionada("__todos")}
          >
            Todos ({data?.produtos.length ?? 0})
          </button>
          {(data?.categorias ?? []).map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={categoriaSelecionada === cat.id}
              className={`${styles.chip} ${categoriaSelecionada === cat.id ? styles.chipActive : ""}`}
              onClick={() => setCategoriaSelecionada(cat.id)}
            >
              {nomeCategoriaCurto(cat.nome)} ({cat.quantidade})
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Catálogo de produtos">
        <div className={styles.resultsBar}>
          <span className={styles.resultsCount}>
            {isLoading
              ? "Carregando catálogo..."
              : `${produtosFiltrados.length} ${produtosFiltrados.length === 1 ? "produto" : "produtos"}${temSemFoto ? " · fotos ilustrativas" : ""}`}
          </span>
          {isFetching && !isLoading && <span className={styles.updating}>Atualizando...</span>}
        </div>

        {isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className={styles.skeletonCard}>
                <Skeleton className={styles.skeletonMedia} />
                <div className={styles.skeletonBody}>
                  <Skeleton className={styles.skeletonLineSm} />
                  <Skeleton className={styles.skeletonLineLg} />
                  <Skeleton className={styles.skeletonBtn} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className={styles.stateBox}>
            <p className={styles.stateTitle}>Não foi possível carregar os produtos</p>
            <p className={styles.stateSub}>
              {error instanceof Error ? error.message : "Tente novamente em instantes."}
            </p>
            <Button variant="outline" shape="pill" onClick={() => refetch()}>
              <RefreshCw className={styles.retryIcon} />
              <span>Tentar novamente</span>
            </Button>
          </div>
        ) : produtosFiltrados.length === 0 ? (
          <div className={styles.stateBox}>
            <p className={styles.stateTitle}>Nenhum produto encontrado</p>
            <p className={styles.stateSub}>
              Tente limpar a busca ou escolher outra categoria.
            </p>
            {(busca || categoriaSelecionada !== "__todos") && (
              <Button
                variant="outline"
                shape="pill"
                onClick={() => {
                  setBusca("");
                  setCategoriaSelecionada("__todos");
                }}
              >
                Ver todos os produtos
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.grid}>
            {produtosFiltrados.map((produto) => (
              <LojaProdutoCard key={produto.id} produto={produto} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
