#!/usr/bin/env node
/**
 * Compila e criptografa o painel administrativo a partir de:
 *   painel/shell.html + painel/app.js + dados iniciais.
 *
 * Gera dois arquivos prontos para uso:
 *   1. static/painel.txt — consumido pela rota /painel na Floot (pages/painel.tsx)
 *   2. index.html        — HTML único autônomo na raiz (com extensões Botox, Clientes Inativas
 *                          e Vendas/Caixa já embutidas), pronto para abrir no navegador ou
 *                          publicar em qualquer hospedagem estática (GitHub Pages, etc.)
 *
 * No modo demonstração padrão (senha "admin123" sem --vazio), o cartão de login do HTML
 * exibe automaticamente a chave de acesso de demonstração (admin / admin123).
 * Ao compilar para produção (--vazio ou definindo SENHA_ADMIN própria), o aviso da chave
 * de demonstração é removido automaticamente do HTML gerado.
 *
 * Uso:
 *   node painel/build.mjs                     # dados.exemplo.json + senha demo "admin123"
 *   SENHA_ADMIN="minha-senha-forte" node painel/build.mjs --vazio
 */
import { createCipheriv, createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");

const usarVazio = process.argv.includes("--vazio");
const senhaAdmin = process.env.SENHA_ADMIN || "admin123";
const senhaAdmin2 = process.env.SENHA_ADMIN2 || senhaAdmin;
const chaveFunc = process.env.CHAVE_FUNC || "func-demo-key-troque-em-producao";
const chaveAdminDb = process.env.CHAVE_ADMIN_DB || "admin-db-demo-key-troque-em-producao";
const modoDemo = !usarVazio && senhaAdmin === "admin123";

function encryptPayload(password, buffer) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, 600_000, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([salt, iv, encrypted, tag]).toString("base64");
}

function sha256Hex(text) {
  return createHash("sha256").update(text).digest("hex");
}

function carregarExtensaoTs(relPath, fnName) {
  let code = readFileSync(resolve(rootDir, relPath), "utf8");
  code = code
    .replace(/const trocas:\s*\[string,\s*string\]\[\]\s*=/g, "const trocas =")
    .replace(/\(v:\s*unknown\)/g, "(v)")
    .replace(/\(html:\s*string\):\s*string/g, "(html)")
    .replace(/export function /g, "function ");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(`${code}\nthis.fn = ${fnName};`, ctx);
  return ctx.fn;
}

let shell = readFileSync(resolve(__dirname, "shell.html"), "utf8");
if (!modoDemo) {
  shell = shell.replace(/\s*<!-- DEMO_KEY_START -->[\s\S]*?<!-- DEMO_KEY_END -->/g, "");
}

const js = readFileSync(resolve(__dirname, "app.js"), "utf8");
const dadosPath = resolve(__dirname, usarVazio ? "dados.vazio.json" : "dados.exemplo.json");
const dados = JSON.parse(readFileSync(dadosPath, "utf8"));

const fullPayload = Buffer.from(JSON.stringify({ js, dados }), "utf8");
const staffPayload = Buffer.from(JSON.stringify({ js, dados: null }), "utf8");

let out = shell;
const replacements = [
  ["__COFRE__", encryptPayload(senhaAdmin, fullPayload)],
  ["__COFRE2__", encryptPayload(chaveFunc, staffPayload)],
  ["__COFRE3__", encryptPayload(senhaAdmin2, fullPayload)],
  ["__COFRE4__", encryptPayload(chaveAdminDb, fullPayload)],
];

for (const [placeholder, b64] of replacements) {
  if (!out.includes(placeholder)) {
    throw new Error(`Placeholder ${placeholder} não encontrado em painel/shell.html`);
  }
  out = out.replace(placeholder, () => b64);
}

// 1. Grava static/painel.txt (usado por pages/painel.tsx na Floot)
const staticOutPath = resolve(rootDir, "static", "painel.txt");
mkdirSync(dirname(staticOutPath), { recursive: true });
writeFileSync(staticOutPath, out, "utf8");

// 2. Grava index.html autônomo na raiz já com todas as extensões (Botox, Clientes, Vendas) e CSS responsivo
const incluirBotox = carregarExtensaoTs("helpers/painelBotox.tsx", "incluirBotox");
const incluirClientes = carregarExtensaoTs("helpers/painelClientes.tsx", "incluirClientes");
const incluirVendas = carregarExtensaoTs("helpers/painelVendas.tsx", "incluirVendas");

const cssResponsivo = `<style>
  #main { min-width:0; container: painel / inline-size; }
  #main .cols:has(.wk), #main .cols:has(.donut) { grid-template-columns:repeat(2,minmax(0,1fr)); align-items:stretch; }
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
  #main .cols-g ~ .cols:has(> .card:first-child:not(:has(li,table)) + .card:last-child .list) { grid-template-columns:minmax(0,1fr); }
  #main .cols-g ~ .cols > .card:first-child:not(:has(li,table)) + .card:last-child .list { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); column-gap:var(--space-lg); }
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
</style></head>`;

const standaloneHtml = incluirVendas(incluirClientes(incluirBotox(out))).replace("</head>", () => cssResponsivo);
const indexOutPath = resolve(rootDir, "index.html");
writeFileSync(indexOutPath, standaloneHtml, "utf8");

// Token derivado no navegador: sha256("clinica:" + senhaAdmin)
// O servidor armazena sha256(token) em clinica_acesso.token_hash
const clientToken = sha256Hex("clinica:" + senhaAdmin);
const serverTokenHash = sha256Hex(clientToken);

console.log("✔ static/painel.txt gerado com sucesso (" + out.length + " bytes)");
console.log("✔ index.html autônomo gerado com sucesso (" + standaloneHtml.length + " bytes)");
console.log("  Modo chave demo visível no HTML:", modoDemo ? "SIM (admin / admin123)" : "NÃO (produção)");
console.log("  Base de dados inicial:", usarVazio ? "vazia (produção)" : "fictícia (demonstração)");
console.log("  token_hash para clinica_acesso:", serverTokenHash);
