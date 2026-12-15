import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "clinica-modelo-loja-carrinho-v1";

export type ItemCarrinho = {
  produtoId: string;
  nome: string;
  preco: number;
  categoriaId: string;
  categoriaNome: string;
  fotoUrl: string | null;
  quantidade: number;
  maxQuantidade: number;
};

export type ProdutoCatalogoResumo = {
  id: string;
  nome: string;
  preco: number;
  categoriaId: string;
  categoriaNome: string;
  fotoUrl: string | null;
  disponivel: boolean;
  maxQuantidade: number;
};

type LojaCarrinhoContextValue = {
  itens: ItemCarrinho[];
  aberto: boolean;
  totalItens: number;
  subtotal: number;
  abrirCarrinho: () => void;
  fecharCarrinho: () => void;
  definirAberto: (aberto: boolean) => void;
  adicionar: (produto: ProdutoCatalogoResumo, quantidade?: number) => void;
  alterarQuantidade: (produtoId: string, quantidade: number) => void;
  remover: (produtoId: string) => void;
  limpar: () => void;
  sincronizarCatalogo: (produtos: ProdutoCatalogoResumo[]) => void;
};

const LojaCarrinhoContext = createContext<LojaCarrinhoContextValue | undefined>(undefined);

function lerStorage(): ItemCarrinho[] {
  if (typeof window === "undefined") return [];
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) return [];
    const parsed = JSON.parse(bruto);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.produtoId === "string" &&
          typeof item.nome === "string" &&
          Number(item.preco) > 0 &&
          Number(item.quantidade) >= 1,
      )
      .map((item) => ({
        produtoId: String(item.produtoId),
        nome: String(item.nome),
        preco: Number(item.preco),
        categoriaId: typeof item.categoriaId === "string" ? item.categoriaId : "",
        categoriaNome: typeof item.categoriaNome === "string" ? item.categoriaNome : "",
        fotoUrl: typeof item.fotoUrl === "string" ? item.fotoUrl : null,
        maxQuantidade: Math.max(1, Math.min(20, Math.floor(Number(item.maxQuantidade) || 10))),
        quantidade: Math.max(
          1,
          Math.min(
            Math.max(1, Math.floor(Number(item.maxQuantidade) || 10)),
            Math.floor(Number(item.quantidade)),
          ),
        ),
      }));
  } catch {
    return [];
  }
}

export const LojaCarrinhoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [hidratado, setHidratado] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    setItens(lerStorage());
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    } catch {
      /* localStorage indisponível */
    }
  }, [itens, hidratado]);

  const abrirCarrinho = useCallback(() => setAberto(true), []);
  const fecharCarrinho = useCallback(() => setAberto(false), []);
  const definirAberto = useCallback((v: boolean) => setAberto(v), []);

  const adicionar = useCallback((produto: ProdutoCatalogoResumo, quantidade = 1) => {
    if (!produto.disponivel || produto.maxQuantidade <= 0 || produto.preco <= 0) return;
    const qtdAdd = Math.max(1, Math.floor(quantidade));
    setItens((atual) => {
      const idx = atual.findIndex((i) => i.produtoId === produto.id);
      if (idx === -1) {
        return [
          ...atual,
          {
            produtoId: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            categoriaId: produto.categoriaId,
            categoriaNome: produto.categoriaNome,
            fotoUrl: produto.fotoUrl,
            quantidade: Math.min(produto.maxQuantidade, qtdAdd),
            maxQuantidade: produto.maxQuantidade,
          },
        ];
      }
      const copia = [...atual];
      const existente = copia[idx];
      copia[idx] = {
        ...existente,
        nome: produto.nome,
        preco: produto.preco,
        categoriaId: produto.categoriaId,
        categoriaNome: produto.categoriaNome,
        fotoUrl: produto.fotoUrl,
        maxQuantidade: produto.maxQuantidade,
        quantidade: Math.min(produto.maxQuantidade, existente.quantidade + qtdAdd),
      };
      return copia;
    });
  }, []);

  const alterarQuantidade = useCallback((produtoId: string, quantidade: number) => {
    setItens((atual) => {
      if (quantidade <= 0) {
        return atual.filter((i) => i.produtoId !== produtoId);
      }
      return atual.map((item) =>
        item.produtoId === produtoId
          ? { ...item, quantidade: Math.max(1, Math.min(item.maxQuantidade, Math.floor(quantidade))) }
          : item,
      );
    });
  }, []);

  const remover = useCallback((produtoId: string) => {
    setItens((atual) => atual.filter((i) => i.produtoId !== produtoId));
  }, []);

  const limpar = useCallback(() => {
    setItens([]);
  }, []);

  const sincronizarCatalogo = useCallback((produtos: ProdutoCatalogoResumo[]) => {
    if (!produtos.length) return;
    const mapa = new Map(produtos.map((p) => [p.id, p]));
    setItens((atual) => {
      if (!atual.length) return atual;
      let mudou = false;
      const prox: ItemCarrinho[] = [];
      for (const item of atual) {
        const p = mapa.get(item.produtoId);
        if (!p || !p.disponivel || p.maxQuantidade <= 0 || p.preco <= 0) {
          mudou = true;
          continue;
        }
        const novaQtd = Math.min(item.quantidade, p.maxQuantidade);
        if (
          novaQtd !== item.quantidade ||
          p.preco !== item.preco ||
          p.nome !== item.nome ||
          p.fotoUrl !== item.fotoUrl ||
          p.maxQuantidade !== item.maxQuantidade
        ) {
          mudou = true;
        }
        prox.push({
          ...item,
          nome: p.nome,
          preco: p.preco,
          categoriaId: p.categoriaId,
          categoriaNome: p.categoriaNome,
          fotoUrl: p.fotoUrl,
          maxQuantidade: p.maxQuantidade,
          quantidade: novaQtd,
        });
      }
      return mudou ? prox : atual;
    });
  }, []);

  const totalItens = useMemo(() => itens.reduce((acc, i) => acc + i.quantidade, 0), [itens]);
  const subtotal = useMemo(
    () => Math.round(itens.reduce((acc, i) => acc + i.preco * i.quantidade, 0) * 100) / 100,
    [itens],
  );

  const value = useMemo(
    () => ({
      itens,
      aberto,
      totalItens,
      subtotal,
      abrirCarrinho,
      fecharCarrinho,
      definirAberto,
      adicionar,
      alterarQuantidade,
      remover,
      limpar,
      sincronizarCatalogo,
    }),
    [
      itens,
      aberto,
      totalItens,
      subtotal,
      abrirCarrinho,
      fecharCarrinho,
      definirAberto,
      adicionar,
      alterarQuantidade,
      remover,
      limpar,
      sincronizarCatalogo,
    ],
  );

  return <LojaCarrinhoContext.Provider value={value}>{children}</LojaCarrinhoContext.Provider>;
};

export function useLojaCarrinho(): LojaCarrinhoContextValue {
  const ctx = useContext(LojaCarrinhoContext);
  if (!ctx) {
    throw new Error("useLojaCarrinho deve ser usado dentro de LojaCarrinhoProvider");
  }
  return ctx;
}
