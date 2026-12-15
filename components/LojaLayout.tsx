import React from "react";
import { Link, useNavigate } from "react-router";
import { Lock, ShoppingBag } from "lucide-react";
import { LojaCarrinhoProvider, useLojaCarrinho } from "../helpers/lojaCarrinho";
import { LOGO_CLINICA_URL, formatarBRL } from "../helpers/lojaFormato";
import { LojaCarrinhoSheet } from "./LojaCarrinhoSheet";
import styles from "./LojaLayout.module.css";

interface LojaLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const LojaShell: React.FC<LojaLayoutProps> = ({ children, className }) => {
  const { totalItens, subtotal, abrirCarrinho } = useLojaCarrinho();
  const navigate = useNavigate();

  return (
    <div className={`${styles.wrapper} ${className ?? ""}`}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link
            to="/"
            className={styles.brandLink}
            aria-label="Clínica Estética Modelo — Página inicial"
          >
            <img
              src={LOGO_CLINICA_URL}
              alt="Clínica Estética Modelo"
              className={styles.logo}
            />
          </Link>

          <div className={styles.headerActions}>
            <button
              type="button"
              onClick={abrirCarrinho}
              className={styles.cartButton}
              aria-label={`Abrir sacola com ${totalItens} ${totalItens === 1 ? "item" : "itens"}`}
            >
              <ShoppingBag className={styles.cartIcon} />
              <span className={styles.cartText}>
                <span className={styles.cartLabel}>Sacola</span>
                {totalItens > 0 && (
                  <span className={styles.cartSubtotal}>{formatarBRL(subtotal)}</span>
                )}
              </span>
              <span className={styles.cartBadge} data-empty={totalItens === 0}>
                {totalItens}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/painel")}
              className={styles.adminButton}
              aria-label="Entrar na área administrativa"
              title="Login da área administrativa"
            >
              <Lock className={styles.adminIcon} />
              <span className={styles.adminLabel}>Admin</span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <p className={styles.footerTitle}>Clínica Estética Modelo</p>
            <p className={styles.footerCopy}>
              Produtos selecionados pela nossa equipe. Pedidos confirmados pelo WhatsApp com pagamento combinado no atendimento ou retirada.
            </p>
          </div>
          <div className={styles.footerLinks}>
            <Link to="/" className={styles.footerLink}>
              Vitrine
            </Link>
            <Link to="/loja-admin" className={styles.footerLink}>
              Pedidos da loja
            </Link>
            <Link to="/painel" className={styles.footerAdminBtn}>
              <Lock className={styles.footerAdminIcon} />
              <span>Painel da clínica</span>
            </Link>
          </div>
        </div>
      </footer>

      <LojaCarrinhoSheet />
    </div>
  );
};

export const LojaLayout: React.FC<LojaLayoutProps> = ({ children, className }) => {
  return (
    <LojaCarrinhoProvider>
      <LojaShell className={className}>{children}</LojaShell>
    </LojaCarrinhoProvider>
  );
};
