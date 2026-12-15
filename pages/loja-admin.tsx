import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
} from "lucide-react";
import type { AdminProdutoMidia } from "../endpoints/loja/admin/pedidos_GET.schema";
import {
  LojaPagamentoStatusArrayValues,
  LojaPedidoStatusArrayValues,
  type LojaPagamentoStatus,
  type LojaPedidoStatus,
} from "../helpers/schema";
import {
  LABEL_PAGAMENTO_METODO,
  LABEL_PAGAMENTO_STATUS,
  LABEL_STATUS_PEDIDO,
  LOGO_CLINICA_URL,
  VARIANTE_STATUS_PEDIDO,
  formatarBRL,
  formatarDataHoraBR,
  formatarWhatsappLinkCliente,
  imagemIlustrativaPorCategoria,
} from "../helpers/lojaFormato";
import {
  useAdminPedidos,
  useAtualizarStatusPedido,
  useSalvarLojaConfig,
  useSalvarProdutoMidia,
} from "../helpers/useLojaQueries";
import { toast } from "../helpers/toast";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/Dialog";
import { Input } from "../components/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/Select";
import { Skeleton } from "../components/Skeleton";
import { Switch } from "../components/Switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import { Textarea } from "../components/Textarea";
import styles from "./loja-admin.module.css";

const SESSION_TOKEN_KEY = "clinica-token";
const ADMS_MESTRA = ["admin", "administradora", "administracao"];

async function sha256Hex(texto: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function LojaAdminPage() {
  const [token, setToken] = useState<string>("");
  const [sessaoLida, setSessaoLida] = useState(false);

  // Login admin
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erroLogin, setErroLogin] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);

  // Filtros e abas
  const [filtroStatus, setFiltroStatus] = useState<"todos" | LojaPedidoStatus>("todos");
  const [buscaProd, setBuscaProd] = useState("");

  // Dialog edição de mídia
  const [produtoEditando, setProdutoEditando] = useState<AdminProdutoMidia | null>(null);
  const [fotoUrlEdit, setFotoUrlEdit] = useState("");
  const [descricaoEdit, setDescricaoEdit] = useState("");
  const [visivelEdit, setVisivelEdit] = useState(true);

  // Form config
  const [whatsappNumero, setWhatsappNumero] = useState("");
  const [taxaEntrega, setTaxaEntrega] = useState("0");
  const [enderecoRetirada, setEnderecoRetirada] = useState("");
  const [horarioRetirada, setHorarioRetirada] = useState("");

  useEffect(() => {
    try {
      const salvo = sessionStorage.getItem(SESSION_TOKEN_KEY) ?? "";
      if (salvo) setToken(salvo);
    } catch {
      /* ignore */
    } finally {
      setSessaoLida(true);
    }
  }, []);

  const adminQuery = useAdminPedidos(token, filtroStatus);
  const atualizarStatus = useAtualizarStatusPedido(token);
  const salvarConfig = useSalvarLojaConfig(token);
  const salvarMidia = useSalvarProdutoMidia(token);

  // Se token guardado no sessionStorage for recusado (401/403), volta para login
  useEffect(() => {
    if (adminQuery.error && token) {
      const msg = adminQuery.error instanceof Error ? adminQuery.error.message : "";
      if (
        msg.toLowerCase().includes("não autorizado") ||
        msg.toLowerCase().includes("administradora")
      ) {
        try {
          sessionStorage.removeItem(SESSION_TOKEN_KEY);
        } catch {
          /* ignore */
        }
        setToken("");
      }
    }
  }, [adminQuery.error, token]);

  // Sincroniza campos de config quando carregam do servidor
  useEffect(() => {
    if (adminQuery.data?.config) {
      setWhatsappNumero(adminQuery.data.config.whatsappNumero ?? "");
      setTaxaEntrega(String(adminQuery.data.config.taxaEntrega ?? 0));
      setEnderecoRetirada(adminQuery.data.config.enderecoRetirada ?? "");
      setHorarioRetirada(adminQuery.data.config.horarioRetirada ?? "");
    }
  }, [adminQuery.data?.config]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErroLogin(null);
    setEntrando(true);
    try {
      const usuario = login.trim();
      if (!usuario || ADMS_MESTRA.includes(usuario.toLowerCase())) {
        const tk = await sha256Hex(`clinica:${senha}`);
        const check = await fetch("/_api/loja/admin/pedidos?status=novo", {
          headers: { "x-clinica-token": tk },
        });
        if (check.ok) {
          try {
            sessionStorage.setItem(SESSION_TOKEN_KEY, tk);
          } catch {
            /* ignore */
          }
          setToken(tk);
          setSenha("");
          toast.success("Acesso liberado");
          return;
        }
        if (!usuario) {
          setErroLogin("Senha incorreta.");
          return;
        }
      }

      const resp = await fetch("/_api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: usuario, senha }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        admin?: boolean;
        token?: string;
        error?: string;
      };
      if (!resp.ok) {
        setErroLogin(data.error ?? "Usuário ou senha incorretos.");
        return;
      }
      if (!data.admin || !data.token) {
        setErroLogin("Acesso restrito às contas de administradora.");
        return;
      }
      try {
        sessionStorage.setItem(SESSION_TOKEN_KEY, data.token);
      } catch {
        /* ignore */
      }
      setToken(data.token);
      setSenha("");
      toast.success("Acesso liberado");
    } catch {
      setErroLogin("Erro de conexão ao verificar login.");
    } finally {
      setEntrando(false);
    }
  }

  function handleSair() {
    try {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } catch {
      /* ignore */
    }
    setToken("");
  }

  function abrirEdicaoProduto(p: AdminProdutoMidia) {
    setProdutoEditando(p);
    setFotoUrlEdit(p.fotoUrl ?? "");
    setDescricaoEdit(p.descricao ?? "");
    setVisivelEdit(p.visivel);
  }

  async function handleSalvarMidia(e: React.FormEvent) {
    e.preventDefault();
    if (!produtoEditando) return;
    try {
      await salvarMidia.mutateAsync({
        produtoId: produtoEditando.id,
        fotoUrl: fotoUrlEdit.trim() || null,
        descricao: descricaoEdit.trim() || null,
        visivel: visivelEdit,
      });
      toast.success("Produto atualizado na vitrine");
      setProdutoEditando(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar produto.");
    }
  }

  async function handleSalvarConfig(e: React.FormEvent) {
    e.preventDefault();
    const taxaNum = Number(taxaEntrega.replace(",", "."));
    if (!Number.isFinite(taxaNum) || taxaNum < 0) {
      toast.error("Informe uma taxa de entrega válida.");
      return;
    }
    try {
      await salvarConfig.mutateAsync({
        whatsappNumero: whatsappNumero.trim(),
        taxaEntrega: taxaNum,
        enderecoRetirada: enderecoRetirada.trim(),
        horarioRetirada: horarioRetirada.trim(),
      });
      toast.success("Configurações da loja salvas");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar configurações.");
    }
  }

  const produtosFiltrados = useMemo(() => {
    const lista = adminQuery.data?.produtos ?? [];
    const termo = buscaProd.trim().toLowerCase();
    if (!termo) return lista;
    return lista.filter(
      (p) =>
        p.nome.toLowerCase().includes(termo) ||
        p.categoriaNome.toLowerCase().includes(termo),
    );
  }, [adminQuery.data?.produtos, buscaProd]);

  const produtosSemPrecoComSaldo = useMemo(
    () => (adminQuery.data?.produtos ?? []).filter((p) => p.saldo > 0 && p.semPreco),
    [adminQuery.data?.produtos],
  );

  if (!sessaoLida) {
    return (
      <div className={styles.authWrap}>
        <Skeleton className={styles.authSkeleton} />
      </div>
    );
  }

  if (!token) {
    return (
      <div className={styles.authWrap}>
        <title>Pedidos da Loja | Clínica Estética Modelo</title>
        <form onSubmit={handleLogin} className={styles.authCard}>
          <img src={LOGO_CLINICA_URL} alt="Clínica Estética Modelo" className={styles.authLogo} />
          <div className={styles.authBadge}>
            <Lock className={styles.authBadgeIcon} />
            <span>Gestão da Loja Virtual</span>
          </div>
          <h1 className={styles.authTitle}>Acesso administrativo</h1>
          <p className={styles.authSub}>
            Entre com seu login de administradora do painel para gerenciar pedidos, fotos e configurações da loja.
          </p>

          <div className={styles.demoKeyBox} role="note" aria-label="Chave de acesso de demonstração">
            <div className={styles.demoKeyTop}>
              <strong>Chave de acesso (demo)</strong>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLogin("admin");
                  setSenha("admin123");
                }}
              >
                Preencher chave
              </Button>
            </div>
            <div>
              Usuário: <code className={styles.demoKeyCode}>admin</code> · Senha:{" "}
              <code className={styles.demoKeyCode}>admin123</code>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-login" className={styles.label}>
              Usuário (opcional para administradoras)
            </label>
            <Input
              id="admin-login"
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="admin ou deixe em branco"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-senha" className={styles.label}>
              Senha
            </label>
            <Input
              id="admin-senha"
              type="password"
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {erroLogin && <p className={styles.errorBox}>{erroLogin}</p>}

          <Button type="submit" size="lg" className={styles.fullBtn} disabled={entrando}>
            {entrando ? "Entrando..." : "Entrar na gestão da loja"}
          </Button>

          <div className={styles.authFooter}>
            <Link to="/" className={styles.inlineLink}>
              Ver vitrine pública
            </Link>
            <Link to="/painel" className={styles.inlineLink}>
              Painel principal
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const dados = adminQuery.data;

  return (
    <div className={styles.page}>
      <title>Pedidos da Loja | Clínica Estética Modelo</title>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandRow}>
            <img src={LOGO_CLINICA_URL} alt="Clínica Estética Modelo" className={styles.logo} />
            <div>
              <h1 className={styles.headerTitle}>Pedidos da Loja</h1>
              <p className={styles.headerSub}>Administração do catálogo online</p>
            </div>
          </div>

          <div className={styles.headerActions}>
            <Button variant="outline" size="sm" onClick={() => adminQuery.refetch()}>
              <RefreshCw className={styles.btnIcon} />
              <span>Atualizar</span>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <ExternalLink className={styles.btnIcon} />
                <span>Ver vitrine</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/painel">Painel principal</Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSair}>
              <LogOut className={styles.btnIcon} />
              <span>Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.infoBanner}>
          <AlertTriangle className={styles.infoIcon} />
          <p>
            Os pedidos entram como <strong>Novo</strong> e não baixam o estoque nem emitem NFC-e automaticamente. Ao confirmar a venda com a cliente, finalize a baixa e a nota pela aba <strong>Vendas</strong> do painel principal.
          </p>
        </div>

        {adminQuery.isLoading ? (
          <div className={styles.loadingStack}>
            <Skeleton className={styles.loadingRow} />
            <Skeleton className={styles.loadingCard} />
            <Skeleton className={styles.loadingCard} />
          </div>
        ) : adminQuery.error ? (
          <div className={styles.errorState}>
            <p>{adminQuery.error instanceof Error ? adminQuery.error.message : "Erro ao carregar dados."}</p>
            <Button variant="outline" onClick={() => adminQuery.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="pedidos" className={styles.tabs}>
            <TabsList>
              <TabsTrigger value="pedidos" className={styles.tabTrigger}>
                <ShoppingBag className={styles.tabIcon} />
                <span>Pedidos ({dados?.resumo.total ?? 0})</span>
              </TabsTrigger>
              <TabsTrigger value="produtos" className={styles.tabTrigger}>
                <Package className={styles.tabIcon} />
                <span>Produtos e Fotos ({dados?.produtos.length ?? 0})</span>
              </TabsTrigger>
              <TabsTrigger value="config" className={styles.tabTrigger}>
                <Settings className={styles.tabIcon} />
                <span>Configurações</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pedidos" className={styles.tabContent}>
              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <span>Novos</span>
                  <strong>{dados?.resumo.novo ?? 0}</strong>
                </div>
                <div className={styles.kpiCard}>
                  <span>Confirmados</span>
                  <strong>{dados?.resumo.confirmado ?? 0}</strong>
                </div>
                <div className={styles.kpiCard}>
                  <span>Prontos</span>
                  <strong>{dados?.resumo.pronto ?? 0}</strong>
                </div>
                <div className={styles.kpiCard}>
                  <span>Entregues</span>
                  <strong>{dados?.resumo.entregue ?? 0}</strong>
                </div>
              </div>

              <div className={styles.filterBar}>
                <span className={styles.filterLabel}>Filtrar por status:</span>
                <div className={styles.selectWrap}>
                  <Select
                    value={filtroStatus}
                    onValueChange={(v) => setFiltroStatus(v as "todos" | LojaPedidoStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos os status</SelectItem>
                      {LojaPedidoStatusArrayValues.map((st) => (
                        <SelectItem key={st} value={st}>
                          {LABEL_STATUS_PEDIDO[st]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {!dados?.pedidos.length ? (
                <div className={styles.emptyBox}>
                  <p className={styles.emptyTitle}>Nenhum pedido encontrado</p>
                  <p className={styles.emptySub}>
                    Quando clientes enviarem pedidos pela vitrine `/loja`, eles aparecerão aqui em ordem cronológica.
                  </p>
                </div>
              ) : (
                <div className={styles.ordersList}>
                  {dados.pedidos.map((pedido) => {
                    const waCliente = formatarWhatsappLinkCliente(
                      pedido.clienteWhatsapp,
                      `Olá, ${pedido.clienteNome}! Recebemos seu pedido ${pedido.codigo} na Clínica Estética Modelo.`,
                    );
                    return (
                      <article key={pedido.id} className={styles.orderCard}>
                        <div className={styles.orderHeader}>
                          <div className={styles.orderIdBlock}>
                            <span className={styles.orderCode}>{pedido.codigo}</span>
                            <Badge variant={VARIANTE_STATUS_PEDIDO[pedido.status]}>
                              {LABEL_STATUS_PEDIDO[pedido.status]}
                            </Badge>
                            <span className={styles.orderDate}>
                              {formatarDataHoraBR(pedido.criadoEm)}
                            </span>
                          </div>
                          <div className={styles.orderTotal}>{formatarBRL(pedido.total)}</div>
                        </div>

                        <div className={styles.orderClientRow}>
                          <div>
                            <strong>{pedido.clienteNome}</strong>
                            <span className={styles.clientMeta}>
                              {" "}
                              · {pedido.clienteWhatsapp} ·{" "}
                              {pedido.tipoEntrega === "entrega"
                                ? "Entrega"
                                : "Retirada na clínica"}
                            </span>
                            {pedido.endereco && (
                              <p className={styles.clientDetail}>Endereço: {pedido.endereco}</p>
                            )}
                            {pedido.observacao && (
                              <p className={styles.clientDetail}>Obs.: {pedido.observacao}</p>
                            )}
                          </div>
                          {waCliente && (
                            <Button asChild size="sm" variant="outline">
                              <a href={waCliente} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className={styles.btnIcon} />
                                <span>Chamar no WhatsApp</span>
                              </a>
                            </Button>
                          )}
                        </div>

                        <div className={styles.orderItems}>
                          {pedido.itens.map((it) => (
                            <div key={it.id} className={styles.orderItemRow}>
                              <span>
                                {it.quantidade}× {it.produtoNome}
                              </span>
                              <span>{formatarBRL(it.subtotal)}</span>
                            </div>
                          ))}
                          {pedido.taxaEntrega > 0 && (
                            <div className={styles.orderItemRow}>
                              <span>Taxa de entrega</span>
                              <span>{formatarBRL(pedido.taxaEntrega)}</span>
                            </div>
                          )}
                        </div>

                        <div className={styles.orderControls}>
                          <div className={styles.controlGroup}>
                            <span className={styles.controlLabel}>Status do pedido</span>
                            <Select
                              value={pedido.status}
                              onValueChange={(v) =>
                                atualizarStatus.mutate(
                                  { pedidoId: pedido.id, status: v as LojaPedidoStatus },
                                  {
                                    onSuccess: () => toast.success("Status do pedido atualizado"),
                                    onError: (e) =>
                                      toast.error(
                                        e instanceof Error ? e.message : "Erro ao atualizar.",
                                      ),
                                  },
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {LojaPedidoStatusArrayValues.map((st) => (
                                  <SelectItem key={st} value={st}>
                                    {LABEL_STATUS_PEDIDO[st]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className={styles.controlGroup}>
                            <span className={styles.controlLabel}>
                              Pagamento ({LABEL_PAGAMENTO_METODO[pedido.pagamentoMetodo]})
                            </span>
                            <Select
                              value={pedido.pagamentoStatus}
                              onValueChange={(v) =>
                                atualizarStatus.mutate(
                                  {
                                    pedidoId: pedido.id,
                                    pagamentoStatus: v as LojaPagamentoStatus,
                                  },
                                  {
                                    onSuccess: () => toast.success("Pagamento atualizado"),
                                    onError: (e) =>
                                      toast.error(
                                        e instanceof Error ? e.message : "Erro ao atualizar.",
                                      ),
                                  },
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {LojaPagamentoStatusArrayValues.map((pst) => (
                                  <SelectItem key={pst} value={pst}>
                                    {LABEL_PAGAMENTO_STATUS[pst]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="produtos" className={styles.tabContent}>
              {produtosSemPrecoComSaldo.length > 0 && (
                <div className={styles.warnBox}>
                  <strong>
                    {produtosSemPrecoComSaldo.length} produto(s) com estoque estão com preço R$ 0,00 no painel
                  </strong>{" "}
                  ({produtosSemPrecoComSaldo.map((p) => p.nome).join(", ")}) e ficam ocultos na loja até terem preço definido no painel principal.
                </div>
              )}

              <div className={styles.searchProdRow}>
                <div className={styles.searchProdWrap}>
                  <Search className={styles.searchProdIcon} />
                  <Input
                    value={buscaProd}
                    onChange={(e) => setBuscaProd(e.target.value)}
                    placeholder="Buscar produto ou categoria..."
                    className={styles.searchProdInput}
                  />
                </div>
              </div>

              <div className={styles.productsList}>
                {produtosFiltrados.map((p) => {
                  const emVitrine = p.visivel && p.saldo > 0 && !p.semPreco;
                  const imgSrc = p.fotoUrl ?? imagemIlustrativaPorCategoria(p.categoriaId);
                  return (
                    <div key={p.id} className={styles.productRow}>
                      <img src={imgSrc} alt={p.nome} className={styles.productThumb} />
                      <div className={styles.productMain}>
                        <div className={styles.productTop}>
                          <strong>{p.nome}</strong>
                          <div className={styles.productBadges}>
                            {emVitrine ? (
                              <Badge variant="success">Na vitrine</Badge>
                            ) : (
                              <Badge variant="outline">Oculto</Badge>
                            )}
                            {!p.fotoUrl && <Badge variant="secondary">Foto exemplo</Badge>}
                          </div>
                        </div>
                        <p className={styles.productMeta}>
                          {p.categoriaNome} · {formatarBRL(p.preco)} · Saldo no painel: {p.saldo}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => abrirEdicaoProduto(p)}>
                        <ImageIcon className={styles.btnIcon} />
                        <span>Editar mídia</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="config" className={styles.tabContent}>
              <form onSubmit={handleSalvarConfig} className={styles.configCard}>
                <h2 className={styles.configTitle}>Atendimento e Entrega da Loja</h2>
                <p className={styles.configSub}>
                  Defina o número do WhatsApp que receberá os pedidos dos clientes e as condições de retirada ou entrega.
                </p>

                <div className={styles.field}>
                  <label htmlFor="cfg-wa" className={styles.label}>
                    WhatsApp da loja (com DDD)
                  </label>
                  <Input
                    id="cfg-wa"
                    value={whatsappNumero}
                    onChange={(e) => setWhatsappNumero(e.target.value)}
                    placeholder="Ex.: 99 99999-9999 (em branco = modo exemplo)"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="cfg-taxa" className={styles.label}>
                    Taxa fixa de entrega (R$)
                  </label>
                  <Input
                    id="cfg-taxa"
                    value={taxaEntrega}
                    onChange={(e) => setTaxaEntrega(e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="cfg-end" className={styles.label}>
                    Endereço / orientação para retirada na clínica
                  </label>
                  <Textarea
                    id="cfg-end"
                    value={enderecoRetirada}
                    onChange={(e) => setEnderecoRetirada(e.target.value)}
                    rows={2}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="cfg-hor" className={styles.label}>
                    Horário de retirada
                  </label>
                  <Input
                    id="cfg-hor"
                    value={horarioRetirada}
                    onChange={(e) => setHorarioRetirada(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" disabled={salvarConfig.isPending}>
                  {salvarConfig.isPending ? "Salvando..." : "Salvar configurações"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        )}
      </main>

      <Dialog
        open={Boolean(produtoEditando)}
        onOpenChange={(open) => {
          if (!open) setProdutoEditando(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{produtoEditando?.nome ?? "Editar produto"}</DialogTitle>
            <DialogDescription>
              Cadastre a foto real e a descrição para a vitrine. Preço e estoque continuam controlados pelo painel principal.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSalvarMidia} className={styles.dialogForm}>
            <div className={styles.field}>
              <label htmlFor="midia-foto" className={styles.label}>
                URL da foto do produto (opcional)
              </label>
              <Input
                id="midia-foto"
                value={fotoUrlEdit}
                onChange={(e) => setFotoUrlEdit(e.target.value)}
                placeholder="https://... ou /_cdn/static/..."
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="midia-desc" className={styles.label}>
                Descrição para o cliente (opcional)
              </label>
              <Textarea
                id="midia-desc"
                value={descricaoEdit}
                onChange={(e) => setDescricaoEdit(e.target.value)}
                rows={3}
                placeholder="Indicação, ativos principais, modo de uso..."
              />
            </div>

            <div className={styles.switchRow}>
              <div>
                <strong className={styles.switchLabel}>Exibir na loja virtual</strong>
                <p className={styles.switchSub}>
                  Se desativado, o produto não aparece mesmo tendo saldo em estoque.
                </p>
              </div>
              <Switch checked={visivelEdit} onCheckedChange={setVisivelEdit} />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setProdutoEditando(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={salvarMidia.isPending}>
                {salvarMidia.isPending ? "Salvando..." : "Salvar alterações"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
