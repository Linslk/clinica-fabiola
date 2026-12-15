import { useEffect, useRef, useState } from "react";
import { enablePush, onPushEnabledChange } from "../helpers/pushClient";
import { incluirBotox } from "../helpers/painelBotox";
import { incluirClientes } from "../helpers/painelClientes";

import { incluirVendas } from "../helpers/painelVendas";
import { LOGO_CLINICA_URL } from "../helpers/lojaFormato";

const PAINEL_URL = "/painel.txt";
const LOGO_URL = LOGO_CLINICA_URL;

// Cabeçalhos de acesso (administradora ou funcionário) lidos da sessão do painel; usados pelo helper de push.
function cabecalhos(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  try {
    const t = sessionStorage.getItem("clinica-token");
    const s = sessionStorage.getItem("clinica-sessao");
    if (t) h["x-clinica-token"] = t;
    if (s) h["x-clinica-sessao"] = s;
  } catch {
    /* sem sessão */
  }
  return h;
}
if (typeof window !== "undefined") (window as unknown as { __clinicaH: typeof cabecalhos }).__clinicaH = cabecalhos;

const entrou = () => {
  try {
    return !!(sessionStorage.getItem("clinica-token") || sessionStorage.getItem("clinica-sessao"));
  } catch {
    return false;
  }
};

// O painel roda dentro de um iframe (document.write travava a visualização).
// As chamadas /_api/ do iframe passam por aqui, porque o gateway do preview recusa as feitas de dentro dele.
export default function PainelPage() {
  const [html, setHtml] = useState<string | null>(null);
  const [erro, setErro] = useState(false);
  const [logado, setLogado] = useState(false);
  const [ativo, setAtivo] = useState(false);
  const [dica, setDica] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let vivo = true;
    fetch(PAINEL_URL)
      .then((r) => {
        if (!r.ok) throw new Error("falha");
        return r.text();
      })
      .then((t) => {
        if (!vivo) return;
        const painel = incluirVendas(incluirClientes(incluirBotox(t)));
        // Oculta somente as notas finais de cada aba, preservando formulários e diálogos.
        setHtml(painel.replace("</head>", `<style>
          /* Painel da clínica */
          #main { min-width:0; container: painel / inline-size; }
          #main .cols:has(.wk), #main .cols:has(.donut) {
            grid-template-columns:repeat(2,minmax(0,1fr));
            align-items:stretch;
          }
          #main .card:has(.donut,.wk) { container: grafico / inline-size; }
          #main .card:has(> .wk) { display:flex; flex-direction:column; }
          #main .wk { flex:1; min-height:210px; gap:clamp(2px,1cqi,8px); }
          #main .wkc { min-width:0; grid-template-rows:2.6em 1fr auto; }
          #main .wkc b { text-align:center; align-self:end; line-height:1.2; font-size:clamp(10px,2.7cqi,13px); }
          #main .wkc small { font-size:clamp(11px,3cqi,14px); }
          #main .dleg button { padding-inline:4px; }
          #main .dleg .val { white-space:normal; text-align:right; }
          @container grafico (min-width:410px) {
            #main .donut { float:left; width:min(43%,220px); margin:0 4% 0 0; }
            #main .dleg { display:grid; }
          }
          #main .cols:has(.brow):has(input) { align-items:stretch; }
          #main .brow { grid-template-columns:minmax(0,42%) minmax(0,1fr) auto; overflow-wrap:anywhere; }
          #main .cols-g ~ .cols:has(> .card:first-child:not(:has(li,table)) + .card:last-child .list) {
            grid-template-columns:minmax(0,1fr);
          }
          #main .cols-g ~ .cols > .card:first-child:not(:has(li,table)) + .card:last-child .list {
            display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); column-gap:var(--space-lg);
          }
          #main .list li > :last-child:is(.chip,:has(.chip)) { flex-shrink:0; }
          #main .list li > :first-child { min-width:0; overflow-wrap:anywhere; }
          #main .pdv { grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); grid-template-rows:auto 1fr; gap:var(--space-md); }
          #main .pdv > * { min-width:0; }
          #main .pdv > :first-child { grid-row:span 2; }
          #main .pdv > :nth-child(n+4) { grid-column:1/-1; }
          #main .pdv .kpis { grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr)); gap:10px; margin-bottom:0; }
          #main .pdv .kpi { padding:14px; }
          #main :is(.pdv,#vResumo) .kpi b { white-space:normal; overflow-wrap:anywhere; font-size:clamp(18px,2cqi,24px); }
          #main :is(.pdv,#vResumo) :is(label,input,select,.row > *) { min-width:0; max-width:100%; }
          #main .pdv .row { flex-wrap:wrap; }
          #main .pdv .scroll { max-width:100%; }
          @container painel (max-width:900px) {
            #main .pdv { grid-template-columns:minmax(0,1fr); grid-template-rows:auto; }
            #main .pdv > :first-child { grid-row:auto; }
          }
          @container painel (max-width:750px) {
            #main .cols:has(.wk), #main .cols:has(.donut), #main .cols:has(.brow):has(input) { grid-template-columns:minmax(0,1fr); }
          }
          @container painel (max-width:480px) {
            #main .brow:has(> .bar:nth-child(2)) { grid-template-columns:minmax(0,1fr) auto; gap:5px; padding:7px 0; }
            #main .brow > .bar:nth-child(2) { grid-column:1/-1; grid-row:2; height:8px; }
            #main .pdv .row > .btn { flex:1 0 100%; }
            #main #fVenda .row > label:first-child { flex-basis:100% !important; }
            #main #fVenda td:first-child { min-width:0; }
            #main #vResumo .kpis { grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr)); }
            #main .dleg button { grid-template-columns:1fr; gap:2px; }
            #main .dleg .val { text-align:left; }
          }
          #main > .note:last-child,
          #main > .note:not(:has(~ :not(.note))) { display: none; }
        </style></head>`));
      })
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    async function aoReceber(e: MessageEvent) {
      const m = e.data;
      if (!m || m.pf !== 1 || e.source !== frame.current?.contentWindow) return;
      if (typeof m.u !== "string" || !m.u.startsWith("/_api/")) return;
      const resp = (d: object) => (e.source as Window).postMessage({ pf: 2, id: m.id, ...d }, "*");
      try {
        const r = await fetch(m.u, { method: m.o?.method, headers: m.o?.headers, body: m.o?.body });
        resp({ status: r.status, body: await r.text() });
      } catch {
        resp({ err: 1 });
      }
    }
    window.addEventListener("message", aoReceber);
    return () => window.removeEventListener("message", aoReceber);
  }, []);

  // Botão de avisos no celular só aparece depois do login; ao entrar, reenvia o cadastro do aparelho com o novo acesso.
  useEffect(() => {
    setAtivo(localStorage.getItem("floot-push-opt-in") === "1");
    const off = onPushEnabledChange(setAtivo);
    let antes = false;
    const id = setInterval(() => {
      const agora = entrou();
      if (agora !== antes) {
        antes = agora;
        setLogado(agora);
        if (agora && localStorage.getItem("floot-push-opt-in") === "1" && typeof Notification !== "undefined" && Notification.permission === "granted") {
          void enablePush();
        }
      }
    }, 1500);
    return () => {
      off();
      clearInterval(id);
    };
  }, []);

  async function ligar() {
    setDica("");
    await enablePush().catch(() => {});
    setTimeout(() => {
      if (localStorage.getItem("floot-push-opt-in") !== "1") {
        setDica("Não deu para ativar. No iPhone: toque em Compartilhar, depois Adicionar à Tela de Início, e abra o painel por lá. No Android, permita as notificações do navegador.");
      }
    }, 2500);
  }

  if (html) {
    return (
      <>
        <title>Painel | Clínica Estética Modelo</title>
        <iframe
          ref={frame}
          title="Painel da clínica"
          allow="loopback-network *; local-network *; local-network-access *"
          srcDoc={html}
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
        {logado && !ativo && (
          <div style={{ position: "fixed", right: 12, bottom: 12, zIndex: 50, maxWidth: 300, fontFamily: "sans-serif" }}>
            <button
              onClick={ligar}
              style={{ background: "#8b3fb8", color: "#fff", border: 0, borderRadius: 999, padding: "10px 16px", fontSize: 14, fontWeight: 600, boxShadow: "0 4px 14px rgba(0,0,0,.25)", cursor: "pointer" }}
            >
              🔔 Ativar avisos no celular
            </button>
            {dica && <p style={{ background: "#fff", color: "#333", fontSize: 12, padding: 8, borderRadius: 8, marginTop: 6, boxShadow: "0 2px 8px rgba(0,0,0,.2)" }}>{dica}</p>}
          </div>
        )}
      </>
    );
  }
  return (
    <div style={{ padding: 24, fontFamily: "sans-serif", color: "#555", textAlign: "center" }}>
      <title>Painel | Clínica Estética Modelo</title>
      <img src={LOGO_URL} alt="Clínica Estética Modelo" style={{ maxWidth: 200, maxHeight: 130, objectFit: "contain" }} />
      <p>{erro ? "Não foi possível carregar o painel." : "Carregando painel..."}</p>
    </div>
  );
}
