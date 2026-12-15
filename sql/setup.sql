-- ============================================================================
-- Esquema PostgreSQL completo — Sistema de Gestão & Loja Virtual para Clínica
-- Compatível com Floot (Kysely + CamelCasePlugin)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE loja_entrega_tipo AS ENUM ('entrega', 'retirada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE loja_pagamento_metodo AS ENUM ('cartao', 'combinar', 'dinheiro', 'pix');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE loja_pagamento_status AS ENUM ('cancelado', 'pago', 'pendente');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE loja_pedido_status AS ENUM ('cancelado', 'confirmado', 'entregue', 'novo', 'pronto');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS clinica_acesso (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_config (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_estado (
  id TEXT PRIMARY KEY,
  dados JSONB NOT NULL,
  versao BIGINT NOT NULL DEFAULT 1,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_historico (
  id BIGSERIAL PRIMARY KEY,
  dados JSONB NOT NULL,
  versao BIGINT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_usuario (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  login TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  prof_id TEXT,
  admin BOOLEAN NOT NULL DEFAULT FALSE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_sessao (
  token_hash TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES clinica_usuario(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_tentativa (
  id SERIAL PRIMARY KEY,
  login TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_notificacao (
  id SERIAL PRIMARY KEY,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  corpo TEXT NOT NULL,
  autor TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinica_push (
  endpoint TEXT PRIMARY KEY,
  sub JSONB NOT NULL,
  papel TEXT NOT NULL DEFAULT 'admin',
  usuario_id INTEGER REFERENCES clinica_usuario(id) ON DELETE SET NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabelas relacionais espelhadas automaticamente por helpers/projetarTabelas.tsx
CREATE TABLE IF NOT EXISTS clinica_cliente (
  id TEXT PRIMARY KEY,
  nome TEXT,
  tel TEXT,
  cpf TEXT
);

CREATE TABLE IF NOT EXISTS clinica_servico (
  id TEXT PRIMARY KEY,
  nome TEXT,
  categoria TEXT,
  duracao INTEGER,
  preco NUMERIC,
  obs TEXT
);

CREATE TABLE IF NOT EXISTS clinica_produto (
  id TEXT PRIMARY KEY,
  nome TEXT,
  categoria TEXT,
  tipo TEXT,
  un TEXT,
  custo NUMERIC,
  preco NUMERIC,
  minimo NUMERIC
);

CREATE TABLE IF NOT EXISTS clinica_lote (
  id SERIAL PRIMARY KEY,
  produto_id TEXT,
  lote TEXT,
  validade DATE,
  qtd NUMERIC
);

CREATE TABLE IF NOT EXISTS clinica_agenda (
  id TEXT PRIMARY KEY,
  data DATE,
  hora TEXT,
  prof TEXT,
  servico_id TEXT,
  cliente_id TEXT,
  status TEXT,
  duracao INTEGER,
  valor NUMERIC,
  forma TEXT
);

CREATE TABLE IF NOT EXISTS clinica_caixa (
  id TEXT PRIMARY KEY,
  data DATE,
  cliente_id TEXT,
  descricao TEXT,
  tipo TEXT,
  valor NUMERIC,
  forma TEXT,
  categoria TEXT
);

CREATE TABLE IF NOT EXISTS clinica_conta (
  id TEXT PRIMARY KEY,
  cliente_id TEXT,
  data DATE,
  descricao TEXT,
  valor NUMERIC
);

CREATE TABLE IF NOT EXISTS clinica_pacote (
  id TEXT PRIMARY KEY,
  cliente_id TEXT,
  servico_id TEXT,
  total INTEGER,
  usadas INTEGER,
  valor NUMERIC,
  data DATE
);

CREATE TABLE IF NOT EXISTS clinica_venda (
  id TEXT PRIMARY KEY,
  data DATE,
  cliente_id TEXT,
  cpf TEXT,
  forma TEXT,
  total NUMERIC,
  nf_num INTEGER,
  nf_status TEXT,
  nf_chave TEXT
);

CREATE TABLE IF NOT EXISTS clinica_venda_item (
  id SERIAL PRIMARY KEY,
  venda_id TEXT,
  produto_id TEXT,
  qtd NUMERIC,
  preco NUMERIC
);

-- Tabelas da Loja Virtual Pública (/ e /loja) e Gestão (/loja-admin)
CREATE TABLE IF NOT EXISTS loja_config (
  id TEXT PRIMARY KEY DEFAULT 'main',
  whatsapp_numero TEXT NOT NULL DEFAULT '',
  taxa_entrega NUMERIC NOT NULL DEFAULT 0,
  endereco_retirada TEXT NOT NULL DEFAULT 'Clínica Estética Modelo — consulte o endereço na confirmação pelo WhatsApp',
  horario_retirada TEXT NOT NULL DEFAULT 'Segunda a sexta, 9h às 18h · Sábado, 9h às 13h',
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loja_produto_midia (
  produto_id TEXT PRIMARY KEY,
  foto_url TEXT,
  descricao TEXT,
  visivel BOOLEAN NOT NULL DEFAULT TRUE,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loja_pedido (
  id TEXT PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  status loja_pedido_status NOT NULL DEFAULT 'novo',
  cliente_nome TEXT NOT NULL,
  cliente_whatsapp TEXT NOT NULL,
  tipo_entrega loja_entrega_tipo NOT NULL DEFAULT 'retirada',
  endereco TEXT,
  observacao TEXT,
  subtotal NUMERIC NOT NULL,
  taxa_entrega NUMERIC NOT NULL DEFAULT 0,
  total NUMERIC NOT NULL,
  pagamento_metodo loja_pagamento_metodo NOT NULL DEFAULT 'combinar',
  pagamento_status loja_pagamento_status NOT NULL DEFAULT 'pendente',
  pagamento_provedor TEXT,
  pagamento_referencia TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loja_pedido_item (
  id SERIAL PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES loja_pedido(id) ON DELETE CASCADE,
  produto_id TEXT NOT NULL,
  produto_nome TEXT NOT NULL,
  categoria_nome TEXT NOT NULL DEFAULT 'Outros produtos',
  quantidade INTEGER NOT NULL,
  preco_unitario NUMERIC NOT NULL,
  subtotal NUMERIC NOT NULL
);

CREATE TABLE IF NOT EXISTS loja_rate_limit (
  chave TEXT NOT NULL,
  janela_inicio TIMESTAMPTZ NOT NULL,
  contagem INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (chave, janela_inicio)
);

CREATE TABLE IF NOT EXISTS tmp_import (
  id INTEGER PRIMARY KEY,
  j JSONB
);

-- ============================================================================
-- Configuração inicial de demonstração (TROQUE EM PRODUÇÃO!)
-- Senha demo padrão do build.mjs: "admin123"
-- Para gerar um novo hash após trocar SENHA_ADMIN, rode: node painel/build.mjs
-- ============================================================================
INSERT INTO clinica_acesso (id, token_hash)
VALUES ('admin-demo', '4c9925b4443f0975e68c20d14d539de1a62f858819beb0aa6c4994c68a429ff1')
ON CONFLICT (id) DO UPDATE SET token_hash = EXCLUDED.token_hash;

INSERT INTO clinica_config (chave, valor) VALUES
  ('cofre_func', 'func-demo-key-troque-em-producao'),
  ('cofre_admin2', 'admin-db-demo-key-troque-em-producao')
ON CONFLICT (chave) DO NOTHING;
