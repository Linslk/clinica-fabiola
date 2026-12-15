# Sistema Completo para Clínica de Estética & Saúde (Loja Virtual + Painel de Gestão Criptografado)

Modelo público, completo e **100% descaracterizado** (sem dados reais, marcas, contas ou credenciais) para operar uma **clínica de estética e saúde** de ponta a ponta: **vitrine e e-commerce com confirmação via WhatsApp**, **gestão de pedidos**, **agenda multi-sala**, **prontuário comercial e retenção de clientes**, **planos de Botox (VIP/Premium)**, **eventos LED Day**, **PDV com código de barras, caixa físico e NFC-e**, **estoque FEFO por lote/validade**, **exames laboratoriais**, **comissões**, **tributação**, **perfis de equipe**, **notificações Web Push** e **assistente de IA**.

---

## 🔑 Chave de Acesso de Demonstração (já incluída no HTML)

O painel compilado (`index.html` na raiz e `static/painel.txt` na rota `/painel`) e a administração da loja (`/loja-admin`) já exibem a chave de acesso de teste diretamente na tela de login, com botão de preenchimento em 1 clique:

- **Usuário:** `admin` *(ou deixe em branco)*
- **Senha / Chave de acesso:** `admin123`

> **Segurança para produção:** ao recompilar o painel com sua própria senha (`SENHA_ADMIN="sua-senha" node painel/build.mjs --vazio`), o cartão da chave de demonstração é **removido automaticamente** do HTML gerado e os dados fictícios dão lugar a uma base limpa.

---

## Sumário das Funções do Sistema

1. [Vitrine & Loja Virtual Pública (`/` e `/loja`)](#1-vitrine--loja-virtual-pública--e-loja)
2. [Gestão Administrativa da Loja (`/loja-admin`)](#2-gestão-administrativa-da-loja-loja-admin)
3. [Segurança, Criptografia em 4 Cofres e Perfis de Acesso](#3-segurança-criptografia-em-4-cofres-e-perfis-de-acesso)
4. [Início — Dashboard Executivo Interativo](#4-início--dashboard-executivo-interativo)
5. [Agenda Diária por Sala, Profissional e Eventos](#5-agenda-diária-por-sala-profissional-e-eventos)
6. [Clientes, Ficha Completa, Pacotes e Retenção (Inativas 6+ meses)](#6-clientes-ficha-completa-pacotes-e-retenção-inativas-6-meses)
7. [Acompanhamento e Planos de Botox (VIP & Premium)](#7-acompanhamento-e-planos-de-botox-vip--premium)
8. [LED Day — Gestão de Eventos Mensais de Depilação a Laser](#8-led-day--gestão-de-eventos-mensais-de-depilação-a-laser)
9. [Procedimentos, Serviços e Promoções Temporárias](#9-procedimentos-serviços-e-promoções-temporárias)
10. [Exames Laboratoriais com Busca por Sinônimos](#10-exames-laboratoriais-com-busca-por-sinônimos)
11. [Vendas (PDV), Caixa Físico, Crediário e Cobrança de Planos](#11-vendas-pdv-caixa-físico-crediário-e-cobrança-de-planos)
12. [Notas Fiscais (NFC-e, DANFE, XML e Notas de Serviço)](#12-notas-fiscais-nfc-e-danfe-xml-e-notas-de-serviço)
13. [Estoque por Lote, Validade (FEFO) e Código de Barras](#13-estoque-por-lote-validade-fefo-e-código-de-barras)
14. [Produtos da Loja Virtual (Gestão Integrada no Painel)](#14-produtos-da-loja-virtual-gestão-integrada-no-painel)
15. [Tributação e Reforma Tributária (CBS / IBS)](#15-tributação-e-reforma-tributária-cbs--ibs)
16. [Financeiro e Fluxo de Caixa](#16-financeiro-e-fluxo-de-caixa)
17. [Comissões da Equipe](#17-comissões-da-equipe)
18. [Sincronização Multi-usuário, Histórico, Avisos e Web Push](#18-sincronização-multi-usuário-histórico-avisos-e-web-push)
19. [Assistente de IA e Tutoriais Passo a Passo](#19-assistente-de-ia-e-tutoriais-passo-a-passo)
20. [Importação de Planilhas, Impressora Térmica e Bot WhatsApp](#20-importação-de-planilhas-impressora-térmica-e-bot-whatsapp)
21. [Arquitetura de Pastas, Endpoints e Banco PostgreSQL](#21-arquitetura-de-pastas-endpoints-e-banco-postgresql)
22. [Como Copiar, Personalizar e Publicar sua Clínica](#22-como-copiar-personalizar-e-publicar-sua-clínica)

---

## Detalhamento Completo de Todas as Funções

### 1. Vitrine & Loja Virtual Pública (`/` e `/loja`)
A raiz do site abre diretamente a loja oficial de dermocosméticos e produtos de home care da clínica, projetada sob diretrizes **Apple HIG** (modo claro e escuro):
- **Sincronização automática com o estoque do painel:** apenas itens classificados como `revenda`, marcados como visíveis, com preço maior que zero e com **saldo disponível nos lotes** aparecem para os clientes (em modo somente leitura, sem risco de corromper o estado interno).
- **Busca e filtros inteligentes:** pesquisa instantânea por nome (ignorando maiúsculas e acentos) e abas horizontais por categoria com contagem dinâmica de itens disponíveis.
- **Página de detalhe do produto (`/loja/produto/:produtoId`):** foto real (ou ilustração vetorial automática por categoria quando sem foto), selo de disponibilidade ou alerta de **"Últimas unidades"** (quando o saldo é ≤ 3 unidades), seletor de quantidade respeitando o limite real do estoque, orientações de retirada/entrega e sugestões de produtos relacionados da mesma categoria.
- **Sacola lateral persistente (`LojaCarrinhoSheet`):** mantida no navegador da cliente e revalidada automaticamente contra o catálogo atual (ajustando preços, quantidades máximas ou removendo itens que esgotaram).
- **Checkout validado no servidor (`/_api/loja/pedido`):**
  - Coleta nome, WhatsApp com máscara automática, modalidade de recebimento (**Retirada na clínica** grátis ou **Entrega** com cálculo automático da taxa configurada + endereço obrigatório), preferência de pagamento (`Combinar no WhatsApp`, `PIX`, `Cartão` ou `Dinheiro`) e observações (ex.: embalagem para presente).
  - Recalcula todos os preços e confere o saldo no banco PostgreSQL antes de gravar o pedido, gerando um código curto único (`CM-XXXXXX`) e aplicando limite de requisições por IP (`loja_rate_limit`) contra spam.
  - Dispara aviso interno e **notificação Push** para os celulares da administração (sem exibir valores em reais na tela bloqueada) e gera o resumo formatado com botão direto para enviar no **WhatsApp da clínica (`wa.me`)** ou copiar para a área de transferência.

---

### 2. Gestão Administrativa da Loja (`/loja-admin`)
Área exclusiva para administradoras gerenciarem o canal online:
- **Painel de Pedidos:** indicadores rápidos (`Novos`, `Confirmados`, `Prontos`, `Entregues`), filtro por status, visualização completa dos itens, endereço e observações de cada pedido, seletores instantâneos de **Status do pedido** (`Novo` → `Confirmado` → `Pronto p/ retirada ou entrega` → `Entregue` / `Cancelado`) e **Status do pagamento** (`Pendente`, `Pago`, `Cancelado`), além de botão **"Chamar no WhatsApp"** que abre conversa direta com o cliente já com saudação e número do pedido.
  - *Regra de segurança operacional:* pedidos feitos no site entram como reserva comercial e **não baixam o estoque fiscal nem emitem NFC-e sozinhos**; a baixa definitiva ocorre quando a venda é concluída na aba **Vendas** do painel principal.
- **Produtos e Fotos:** lista todos os produtos de revenda com o saldo atual do painel, destaca alertas de produtos que têm estoque mas estão com preço `R$ 0,00` (ocultos automaticamente até precificação) e permite cadastrar URL da foto, descrição comercial detalhada e ligar/desligar a exibição na loja.
- **Configurações da Loja:** edição do número de WhatsApp receptor dos pedidos, valor da taxa fixa de entrega, endereço/orientações de retirada e horário comercial.

---

### 3. Segurança, Criptografia em 4 Cofres e Perfis de Acesso
O painel administrativo (`painel/shell.html` + `painel/app.js`) protege o código e os dados iniciais dentro do próprio HTML com criptografia autenticada **AES-256-GCM** e derivação de chave **PBKDF2-HMAC-SHA256 (600.000 iterações)**:
- **4 Cofres Independentes no HTML:**
  - `cofre` e `cofre3`: cofres completos para até duas senhas mestras locais da administração.
  - `cofre2`: cofre exclusivo de **funcionários** — contém apenas a interface do sistema, **sem nenhum dado financeiro embutido**; a chave só é entregue pelo servidor (`/_api/login`) após validar login e senha individual.
  - `cofre4`: cofre completo de **administradores cadastrados no banco**, destravado por chave forte entregue pelo servidor após autenticação com proteção anti-força bruta (bloqueio temporário após **8 tentativas inválidas em 15 minutos**).
- **Sessão segura por aba (`sessionStorage`):** recarregar a página mantém o acesso ativo, mas fechar a aba descarta a chave derivada da memória.
- **Separação rigorosa Administração × Funcionário (no cliente e no servidor via `helpers/perfil.tsx`):**
  - **Administradora:** acesso integral a faturamento, dashboard, custos de aquisição/laboratório, caixa físico, notas fiscais, tributação, estoque completo, Botox, configurações e gestão de logins.
  - **Funcionário(a):** enxerga apenas `Agenda`, `Clientes`, `Vendas` (modo lançamento), `Avisos` e `Comissões` próprias. As respostas da API (`/_api/estado`) removem no servidor todo o histórico de caixa, vendas globais, crediário, custos de produtos, dados fiscais e valores/comissões de outros profissionais. Funcionários podem agendar/remarcar horários, cadastrar clientes e lançar vendas (que ficam `Aguardando aprovação`), mas **não podem concluir atendimentos financeiros nem aprovar entradas em dinheiro**.

---

### 4. Início — Dashboard Executivo Interativo
Visão gerencial completa logo ao entrar como administração:
- **4 KPIs Principais:** `Recebido` (com comparativo automático em relação ao mês anterior), `Saídas`, `Crediário em aberto` (valor total e quantidade de clientes com saldo devedor) e `Ticket médio` (com contagem de lançamentos).
- **Gráfico de Barras Mensais Interativo:** exibe a evolução mês a mês; clicar em qualquer barra filtra instantaneamente todo o dashboard para aquele mês (clicar novamente remove o filtro).
- **Filtros Cruzados:** combinação livre entre **Período** (`Ano todo` ou mês específico), **Forma de pagamento** (`Pix`, `Dinheiro`, `Débito`, `Crédito`, `Outros`) e **Serviço/Categoria**.
- **Duas Visões Alternáveis (`Listas` ou `Gráficos`):**
  - *Modo Listas:* rankings clicáveis com barras proporcionais de **Formas de pagamento**, **Serviços que mais rendem** e **Clientes que mais pagaram**.
  - *Modo Gráficos:* curva comparativa de **Entradas × Saídas por mês**, gráfico de rosca (**Donut**) de participação por meio de pagamento e gráfico de colunas de **Dia da semana que mais recebe**.
- **Painéis Operacionais do Dia:** lista clicável da **Agenda de hoje** (com indicação de uso de pacote e status) e alertas prioritários de **Validade chegando / Estoque crítico**.

---

### 5. Agenda Diária por Sala, Profissional e Eventos
Grade visual de agendamentos das **08:00 às 22:00** (intervalos de 30 minutos) com linha indicadora da hora atual em tempo real:
- **Controle Inteligente de 2 Salas Simultâneas (`Sala 1` e `Sala 2`):** permite até dois atendimentos no mesmo horário sem choque físico; ao clicar em um horário livre, o sistema sugere automaticamente a sala disponível ou bloqueia caso ambas estejam ocupadas.
- **Cadastro Rápido no Agendamento:** digitar o nome de uma cliente ainda não cadastrada cria a ficha automaticamente no ato do agendamento.
- **Ciclo Completo do Atendimento:**
  - Estados visuais claros: `Agendado`, `Confirmado`, `Concluído`, `Cancelado` e `Faltou`.
  - **Remarcação rápida** de data, horário, sala e profissional para qualquer atendimento pendente.
  - **Conclusão financeira pela administração:** aplica automaticamente o melhor preço promocional vigente (ou preço avulso customizado de Botox), detecta se a cliente possui **pacote aberto** daquele procedimento para abater 1 sessão sem nova cobrança, ou registra o recebimento no caixa/crediário, gera a comissão da profissional e emite o comprovante para impressora térmica.
- **Atalhos para LED Day:** navegação em 1 clique para as datas de eventos mensais de laser, adaptando a grade para os atendimentos rápidos do evento.

---

### 6. Clientes, Ficha Completa, Pacotes e Retenção (Inativas 6+ meses)
CRM clínico voltado a recorrência, histórico financeiro e organização cadastral:
- **Filtros e Abas de Segmentação:**
  - `Todas`: base completa com busca instantânea por nome ou telefone.
  - `Devendo à clínica`: destaca em tempo real todas as clientes com saldo de crediário em aberto e a soma total a receber.
  - `Com pacote em andamento`: visão operacional linha a linha de cada pacote ativo, com botões rápidos para **Lançar sessão feita**, **Agendar próximas sessões** e **Gerenciar sessões**.
  - `Inativas (6+ meses)` (`helpers/painelClientes.tsx`): identifica automaticamente clientes sem nenhuma movimentação (agenda, caixa, conta, vendas ou sessões de pacote) há mais de 6 meses, exibindo contador na aba e etiqueta **`Inativa há X meses`** ao lado do nome para campanhas de reativação.
- **Ordenação Avançada (`Ordenar por`):** `Maiores gastos`, `Nome (A a Z)`, `Cadastro mais recente`, `Última visita`, `Maior valor em aberto`, `Mais visitas` e `Há mais tempo sem vir`.
- **Ficha Individual Completa:**
  - Dados cadastrais editáveis: Nome, CPF (com validação matemática dos dígitos verificadores), Telefone, Data de nascimento (com cálculo automático da idade), Nível de Botox e Observações clínicas/comerciais.
  - **Unificação de Cadastros Duplicados (Merge):** transfere todo o histórico de agendamentos, caixa, crediário, pacotes e vendas de um cadastro duplicado para a ficha principal sem perder nenhum registro.
  - **Gestão Completa de Pacotes de Sessões:** venda de pacotes da tabela ou personalizados, definição de prazo de validade, escolha múltipla de datas futuras (já reservando as salas na agenda), registro retroativo ou remoção de sessões feitas e barra visual de progresso.
  - **Conta Corrente / Crediário da Cliente:** extrato cronológico com saldo acumulado, lançamento direto de vendas no crediário (valor integral, entrada de 50% + restante na conta, ou valor livre), recebimento parcial ou total de dívida e edição/exclusão auditável de lançamentos.
  - **Gráficos Individuais & Consultora de Retenção com IA:** histórico consolidado com contagem real de visitas, gráficos do perfil de consumo da cliente e botão para gerar uma estratégia personalizada de retorno e abordagem via IA.

---

### 7. Acompanhamento e Planos de Botox (VIP & Premium)
Módulo especializado para clínicas que trabalham com planos recorrentes de toxina botulínica (`helpers/painelBotox.tsx`):
- **Classificação Automática ou Manual (`VIP` e `Premium`):** identifica clientes de Botox automaticamente pelo histórico de procedimentos/pacotes e valores de referência configuráveis (ex.: VIP > Premium), permitindo também fixar manualmente o nível no cadastro ou direto na tabela.
- **Controle de Retorno:** lista separada por nível (`VIP` com destaque visual e `Premium`), busca por nome e ordenação pela data da última aplicação (mais recentes ou mais antigas primeiro, facilitando chamar clientes cujo efeito está completando 4–6 meses), exibindo **Última aplicação** e **Próxima aplicação / retorno agendado** (ignorando retornos/retoques na contagem da última aplicação principal).
- **Precificação por Sessão em Centavos:** criação de planos de Botox com `N` sessões onde o valor base é dividido exatamente em centavos entre as sessões, permitindo marcar **Desconto individual** em sessões específicas (o desconto acompanha o número da sessão mesmo se a data for remarcada e bloqueia edição de sessões já realizadas).
- **Preço Avulso Agendado:** permite pré-definir um valor especial acordado para um horário avulso de Botox na agenda, sugerido automaticamente no momento de concluir o atendimento.

---

### 8. LED Day — Gestão de Eventos Mensais de Depilação a Laser
Módulo dedicado a dias de locação de equipamento / mutirões estéticos:
- **Painel Comparativo de Edições:** KPIs anuais e tabela comparativa com barras proporcionais de todas as edições mensais (`Atendimentos`, `Vendido`, `Em aberto no crediário`, `Despesas do evento` e `Resultado líquido`).
- **Importador Inteligente de Lista do WhatsApp:** basta colar a mensagem de horários do fim de semana (ex.: `Sábado / Domingo`, `09:00 - Cliente (pacote essencial)`, `11:15 - Cliente braço 80,00`, `Cliente e filha`); o parser identifica automaticamente os dias, calcula a duração ajustada aos intervalos, vincula ao procedimento correto do LED Day, reconhece preços customizados e destaca horários vagos ou linhas que precisam de conferência antes de criar tudo na Sala 1.
- **Operação no Dia do Evento:** criação/edição rápida de horários e tabela de preços do LED Day, baixa em 1 clique com escolha da forma de pagamento (ou lançamento no crediário) e envio automático opcional para a fila de emissão de notas fiscais de serviço.

---

### 9. Procedimentos, Serviços e Promoções Temporárias
- **Tabela Completa de Procedimentos:** organizada por categorias (`Corporal`, `Facial`, `Injetáveis`, `Saúde`, `LED Day`), com tempo de sessão em minutos, valor avulso, opções de pacotes pré-configurados e observações técnicas.
- **Indicadores do Mês:** gráfico dos procedimentos mais realizados no período selecionado.
- **Promoções por Tempo Limitado:** cadastro de campanhas promocionais com data de início e fim para qualquer procedimento; enquanto vigente, o preço promocional é aplicado automaticamente na agenda e no PDV sem precisar alterar o preço de tabela original.
- **Impostos sobre Serviços:** configuração das alíquotas de `ISS`, `PIS` e `COFINS` para cálculo automático na apuração tributária mensal.

---

### 10. Exames Laboratoriais com Busca por Sinônimos
Para clínicas integradas que também coletam exames laboratoriais:
- **Catálogo de Exames Integrado:** centenas de exames cadastrados com material biológico, prazo de entrega e preço ao paciente.
- **Busca Tolerante e Dicionário de Sinônimos (`EXTAG`):** encontra exames mesmo com erros de digitação, siglas médicas ou nomes populares falados pelo paciente (ex.: digitar `glicemia` encontra `GLICOSE`, `preventivo` encontra `PCCU`, `tireoide` encontra `TSH / T4`, `vitamina d` encontra `25-HIDROXIVITAMINA D`).
- **Sigilo de Custo Laboratorial:** o custo pago ao laboratório de apoio fica restrito exclusivamente ao cofre da administração para cálculo de margem líquida, nunca ficando acessível no perfil de funcionários.

---

### 11. Vendas (PDV), Caixa Físico, Crediário e Cobrança de Planos
Ponto de venda completo reestruturado para operação rápida em computador e celular (`helpers/painelVendas.tsx`):
- **Caixa Físico (Saldo da Gaveta em Espécie):**
  - Exibe no topo da tela o saldo atual em dinheiro vivo calculado a partir da última conferência + entradas e saídas em espécie.
  - Botão **Conferir e ajustar**: registra contagens físicas de abertura, sangria/retirada, reforço de troco ou fechamento de turno, gravando a diferença encontrada e listando as últimas 10 conferências sem distorcer o faturamento contábil.
  - **KPIs de Recebimentos do Dia:** cartões separados para `Pix`, `Cartão` (crédito e débito), `Dinheiro` e `Crediário` com seletor de data para auditoria diária.
- **Carrinho Unificado (Produtos + Serviços + Exames + Parcelas de Planos):**
  - **Leitor de Código de Barras e Busca Inteligente:** bipar o código de barras com leitor USB/câmera (ou digitar e pressionar `Enter`) adiciona o produto imediatamente ao carrinho; também possui caixa de busca instantânea por aproximação textual.
  - **Desconto por Item em `R$` ou `%`:** cálculo exato em centavos (dividindo automaticamente linhas quando um desconto em reais não é múltiplo exato da quantidade comprada, evitando diferenças de centavos na nota).
  - **Cobrança de Planos / Pacotes em Aberto:** ao selecionar uma cliente no PDV, o sistema exibe automaticamente os **Planos ativos** dela (incluindo nível `VIP`/`Premium` de Botox e saldo pendente), permitindo cobrar uma parcela com desconto opcional em `R$` ou `%` e abater o valor da ficha/crediário sem consumir sessões da agenda.
  - **Pagamento Dividido (Múltiplos Meios):** permite dividir qualquer venda entre até 7 formas de pagamento simultâneas (`Pix`, `Dinheiro`, `Débito`, `Crédito 1x/2x/3x` e `Crediário`), validando em centavos no cliente e no servidor que a soma das parcelas bate exatamente com o total líquido da venda.
- **Aprovação de Vendas da Equipe e Histórico do Dia:**
  - Vendas lançadas por funcionários aparecem em destaque no topo da aba Vendas para a administradora **Aprovar**, **Editar** ou **Cancelar**.
  - Vendas realizadas pelo mesmo operador para a mesma cliente em sequência próxima são apresentadas agrupadas na visão diária, com ações de reimpressão de recibo e estorno completo.

---

### 12. Notas Fiscais (NFC-e, DANFE, XML e Notas de Serviço)
Unificada junto à navegação de Vendas para controle fiscal mensal:
- **Emissão Simulada de NFC-e para Produtos:** numeração sequencial automática (`nfSeq`), cálculo da chave de acesso de 44 dígitos com dígito verificador módulo 11, protocolo de autorização, cálculo detalhado de `ICMS`, `PIS`, `COFINS`, `CBS` e `IBS` conforme a categoria fiscal de cada item, validação de CPF do destinatário (com registro de rejeição fiscal simulada caso o CPF seja inválido, sem baixar estoque).
- **Visualização de DANFE NFC-e e XML 4.00:** modal com espelho completo do cupom fiscal, QR Code e arquivo XML no layout `NFe 4.00`.
- **Cancelamento / Estorno de Nota:** permite cancelar a venda estornando automaticamente os lotes exatos baixados do estoque e lançando a reversão correspondente no caixa/crediário.
- **Fila de Serviços Pendentes de Nota Fiscal:** reúne atendimentos concluídos, vendas avulsas de serviço e baixas do LED Day que aguardam emissão de NFS-e na prefeitura, permitindo dar baixa individual ou em lote à medida que as notas de serviço são emitidas.
- **Resumo Mensal para o Contador:** consolida faturamento tributável e impostos calculados no mês selecionado.

---

### 13. Estoque por Lote, Validade (FEFO) e Código de Barras
Controle rigoroso voltado às exigências sanitárias de clínicas estéticas:
- **Múltiplos Lotes e Baixa Automática FEFO (*First Expired, First Out*):** toda venda ou consumo baixa automaticamente do lote com **validade mais próxima**, ignorando e bloqueando lotes já vencidos.
- **Edição Rápida Inline e Gestão Completa:** altere nome, tipo (`Revenda` × `Insumo de cabine`), preço de venda e saldo diretamente na tabela ou abra o modal completo para editar custo de compra, unidade, categoria fiscal, estoque mínimo, código de barras (com validação contra códigos duplicados) e **gerenciar lotes individualmente** (adicionar, corrigir validade/quantidade ou remover lotes).
- **Filtros de Auditoria Sanitária:** `Todos`, `Com alerta` (abaixo do mínimo, esgotado, vencido ou vencendo), `Vence em 90 dias`, `Vence em 6 meses`, `Sem validade`, `Só revenda` e `Só insumos`.
- **Rastreabilidade Total:** cada entrada, venda, estorno ou ajuste manual grava um registro histórico na trilha de movimentações com data, produto, lote afetado, variação de quantidade e motivo/referência.

---

### 14. Produtos da Loja Virtual (Gestão Integrada no Painel)
Aba dedicada dentro do próprio painel principal (`Produtos da loja`) para operar a vitrine pública sem precisar alternar para `/loja-admin`:
- Filtros por status na vitrine (`Todos`, `Na vitrine`, `Ocultos`, `Sem foto`, `Esgotados`) e busca instantânea.
- Ajuste rápido de saldo (`-1` / `+1` ou digitação direta), edição de preço e categoria, ativação/ocultação em 1 clique e modal com pré-visualização da imagem do produto em tempo real.

---

### 15. Tributação e Reforma Tributária (CBS / IBS)
- **Categorias Fiscais Pré-configuradas e Editáveis:** inclui perfis prontos para *Dermocosméticos (ICMS-ST / PIS-COFINS monofásico)*, *Higiene e Sabonetes*, *Shampoos e Condicionadores*, *Suplementos Alimentares*, *Pomadas/Farmácia*, *Acessórios/Aparelhos*, *Produtos Próprios* e *Vestuário*, com edição livre de `NCM`, `CFOP`, `CST`, `ICMS %`, `PIS %` e `COFINS %` e criação de novas categorias.
- **Simulador da Reforma Tributária:** parâmetros ajustáveis de `CBS` e `IBS` calculados em paralelo nas notas emitidas.
- **Apuração Consolidada do Mês:** separa a receita bruta e os tributos estimados de **Serviços** (atendimentos, pacotes, LED Day, exames) e de **Produtos** (NFC-e autorizadas).

---

### 16. Financeiro e Fluxo de Caixa
- Resumo mensal com `Entradas`, `Saídas`, `Saldo líquido do mês` e `Ticket médio`.
- Gráficos horizontais comparativos de **Entradas por categoria**, **Entradas por forma de pagamento** e **Despesas por categoria**.
- Lançamento manual de receitas extras e despesas operacionais (aluguel, insumos, impostos, marketing, manutenção, etc.) e extrato completo filtrável por mês.

---

### 17. Comissões da Equipe
- Suporte simultâneo a **comissão por meta/faixa de produção mensal** (bônus automático a cada faixa de procedimentos realizados no mês) e **percentual individual configurável** por profissional.
- Extrato detalhado de todos os atendimentos concluídos pela profissional no mês, permitindo à administração marcar/desmarcar individualmente quais atendimentos geram comissão.
- No login de funcionário, a tela exibe exclusivamente a produção e a comissão da própria profissional logada.

---

### 18. Sincronização Multi-usuário, Histórico, Avisos e Web Push
Quando hospedado com o backend da Floot (`endpoints/estado_GET.ts` e `endpoints/estado_POST.ts`):
- **Sincronização Incremental por Operações (`helpers/aplicarOps.tsx`):** em vez de sobrescrever o banco inteiro a cada clique, cada navegador envia apenas os registros e campos exatos que adicionou, alterou ou removeu (`add`, `mod`, `del`), aplicados sob transação PostgreSQL `SELECT ... FOR UPDATE`. Duas pessoas atendendo e agendando ao mesmo tempo nunca apagam o trabalho uma da outra.
- **Backups Horários Automáticos (`clinica_historico`):** o servidor grava automaticamente snapshots de segurança (mantendo as últimas 48 horas de versões) e espelha o JSON em 10 tabelas SQL relacionais (`helpers/projetarTabelas.tsx`) para consultas e relatórios externos.
- **Central de Avisos e Notificações Web Push (`helpers/notificar.tsx` & `helpers/pushClient.tsx`):**
  - Detecta automaticamente novos clientes, novos agendamentos, remarcações, desmarcações, conclusões, vendas pendentes de aprovação e novos pedidos da loja virtual.
  - Alimenta a aba **Avisos** (com badge de não lidos no menu lateral) e envia **notificações Push nativas** para celulares Android, iOS (PWA instalado na Tela de Início) e navegadores desktop — omitindo valores em reais nas notificações para preservar o sigilo financeiro.

---

### 19. Assistente de IA e Tutoriais Passo a Passo
Botão flutuante de ajuda inteligente integrado ao endpoint `/_api/ia` (`nvidia/nemotron-3.5-lightning-30b-a3b`):
- **Guias Passo a Passo Instantâneos (Offline):** tutoriais rápidos embutidos para as tarefas mais comuns do dia a dia (agendar, concluir atendimento, vender com código de barras, lançar crediário, cadastrar lote, etc.).
- **Modo Administração:** responde perguntas em linguagem natural sobre o desempenho financeiro, estoque, validades, serviços mais lucrativos e estratégias de retenção usando apenas os dados reais carregados, sem inventar números.
- **Modo Funcionário:** atua estritamente como instrutor operacional de uso do sistema para treinar novos colaboradores, **sem receber nenhum dado financeiro da clínica no prompt**.

---

### 20. Importação de Planilhas, Impressora Térmica e Bot WhatsApp
- **Importador CSV / Excel (`Importar planilha`):** permite subir arquivos `.csv` ou copiar e colar colunas diretamente do Excel para cadastrar lotes de **Clientes** (`nome, telefone, cpf`) ou **Produtos e Estoque** (`nome, unidade, preco, minimo, lote, validade, quantidade`), com tabela de pré-visualização antes de confirmar.
- **Impressão Térmica de Comprovantes:** ao concluir vendas ou atendimentos com a impressão automática ativada, gera comprovante estruturado (`recibo-clinica-<hora>.json`) pronto para agentes locais de impressão térmica (58mm/80mm) sem esbarrar em bloqueios de CSP do navegador.
- **API para Bot de Agendamento no WhatsApp (`/_api/bot/agenda`):** endpoint autenticado por `x-bot-key` que permite a um bot externo agendar horários verificando automaticamente o catálogo de serviços, disponibilidade da profissional, choques de horário e cadastro/criação da cliente, disparando aviso Push imediato para a equipe.
- **Webhook Oficial Meta WhatsApp Cloud API (`/_api/whatsapp/*`):** verificação de token (`webhook_GET`), validação criptográfica de assinatura `X-Hub-Signature-256` (`webhook_POST`) e consulta de saúde/qualidade do número conectado na Meta (`status_GET`).

---

## 21. Arquitetura de Pastas, Endpoints e Banco PostgreSQL

```text
├── index.html               # Painel autônomo completo (com chave demo admin / admin123 na tela)
├── base.css                 # Variáveis globais de design Apple HIG (modo claro e escuro)
├── components/              # Componentes da Loja Virtual (LojaVitrine, LojaCarrinhoSheet...) + UI Kit
├── endpoints/               # APIs serverless (Floot)
│   ├── estado_GET / POST    # Leitura filtrada por perfil e gravação transacional incremental
│   ├── login_POST           # Autenticação de equipe/admins com rate-limit anti-força bruta
│   ├── usuarios_GET / POST  # Criação, edição, bloqueio e exclusão de logins de funcionários
│   ├── notificacoes_GET     # Feed em tempo real de avisos operacionais da clínica
│   ├── push_POST            # Cadastro/remoção de assinaturas Web Push por aparelho
│   ├── ia_POST              # Proxy seguro para o assistente de IA (chave guardada no banco)
│   ├── bot/agenda_POST      # Integração externa para bot de agendamento automático
│   ├── whatsapp/*           # Webhook Meta Cloud API (GET/POST) e diagnóstico do número
│   └── loja/*               # Catálogo público, criação de pedidos com rate-limit e painel /loja-admin
├── helpers/                 # Regras de negócio, banco Kysely e extensões modulares do painel
│   ├── painelBotox.tsx      # Extensão de planos VIP/Premium e precificação por sessão de Botox
│   ├── painelClientes.tsx   # Extensão de ordenação avançada e detecção de inativas (6+ meses)
│   ├── painelVendas.tsx     # Extensão de caixa físico, descontos em centavos e cobrança de planos
│   ├── perfil.tsx           # Filtro de segurança e mesclagem restrita para sessões de funcionários
│   ├── aplicarOps.tsx       # Motor de merge concorrente por registro e campo
│   └── projetarTabelas.tsx  # Espelhamento transacional do estado em tabelas SQL relacionais
├── pages/                   # Rotas React Router: / (_index), /loja, /loja/produto/$produtoId, /loja-admin, /painel
├── painel/                  # Código-fonte aberto do painel criptografado
│   ├── shell.html           # Tela de login (com chave demo), tema Hallmark e decriptador WebCrypto
│   ├── app.js               # Código-fonte principal do painel administrativo (descaracterizado)
│   ├── dados.exemplo.json   # Base fictícia pronta para demonstração
│   ├── dados.vazio.json     # Base limpa para iniciar uma clínica real do zero
│   └── build.mjs            # Compilador Node.js (zero dependências) que gera static/painel.txt e index.html
├── sql/
│   └── setup.sql            # DDL PostgreSQL completo (25 tabelas + 4 enums + seed de acesso demo)
└── static/
    ├── painel.txt           # Painel compilado consumido pela página /painel na Floot
    └── __dev/               # Metadados de dependências e princípios visuais do projeto na Floot
```

---

## 22. Como Copiar, Personalizar e Publicar sua Clínica

### Opção A — Testar imediatamente no navegador (sem servidor)
1. Clique em **`Use this template`** (ou baixe o ZIP deste repositório).
2. Abra o arquivo `index.html` diretamente em um navegador moderno (ou ative o **GitHub Pages** nas configurações do repositório).
3. Clique em **`Preencher chave`** no cartão de demonstração (`admin` / `admin123`) e clique em **Entrar**.

### Opção B — Implantar o sistema completo (Loja Virtual + Banco + Equipe) na Floot
1. **Personalize o nome e a identidade visual da sua clínica:**
   - Em `helpers/lojaFormato.tsx`: altere `NOME_CLINICA`, `LOGO_CLINICA_URL` e `ICONE_CLINICA_URL`.
   - Em `painel/shell.html` e `painel/app.js`: troque `Clínica Estética Modelo` e `Dra. Ana Clara` pelo nome da sua clínica e da profissional responsável.
2. **Gere um novo cofre criptografado com sua própria senha e base limpa:**
   ```bash
   SENHA_ADMIN="sua-senha-forte" CHAVE_FUNC="chave-aleatoria-equipe" CHAVE_ADMIN_DB="chave-aleatoria-admin" node painel/build.mjs --vazio
   ```
   - Isso atualizará `static/painel.txt` e `index.html`, **removerá automaticamente o aviso da chave de demonstração da tela de login** e imprimirá no terminal o `token_hash` exato da sua nova senha.
3. **Crie o banco de dados PostgreSQL:**
   - No seu projeto na [Floot](https://floot.com), habilite o banco PostgreSQL (e Push Notifications, se desejar).
   - Execute o script `sql/setup.sql` trocando o `token_hash` de demonstração pelo hash exibido no passo anterior e atualizando `cofre_func` e `cofre_admin2` na tabela `clinica_config`.
4. **Ative integrações opcionais (todas iniciam desligadas):**
   - **Assistente de IA:** insira a chave `nvidia_api_key` na tabela `clinica_config`.
   - **Bot de Agenda:** insira um segredo em `bot_key` na tabela `clinica_config` e envie-o no header `x-bot-key` ao chamar `/_api/bot/agenda`.
   - **WhatsApp Meta Cloud API:** configure no ambiente do servidor as variáveis listadas em `.env.example`.
