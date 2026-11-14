# Inventário consolidado de telas e composições

Telas completas e composições das três fontes, comparadas aos 10 layouts que o THOTH já tem em `src/catalog/layouts/screens/`: AdminTable, Analytics, Auth, Dashboard, Forms, Onboarding, Permissions, Profile, Settings e Users.

## Legenda

**Estratégia:**
- **D**: referência em tela cheia, com captura e ficha;
- **B**: recomposição nativa com componentes THOTH;
- **C**: incorporação isolada.

**Captura:**
- ✅ captura real em `captures/`;
- 📄 documentada a partir do código. A fonte não roda sem alterar o repositório: exige backend, dependências e `.env`.

---

## 1. Telas por tipo

| Tipo | Tela | Fonte | Arquivo de origem | Captura | THOTH hoje | Estr. | Padrões que justificam incluir |
|---|---|---|---|---|---|---|---|
| Dashboard | Painel de controle | Orthos | `site/demos-modelos.js` (tpl-dashboard) | ✅ `orthos/tpl-dashboard.png` | Dashboard | D + B | supporting pane (Material 3); container queries em 900/720/420/300px; a tabela vira cartões |
| Dashboard | Dashboard da conta | 4Selet V2 | `account/dashboard/index.blade.php` | 📄 | Dashboard | B | **grade de widgets arrastável com autosave**; "Adicionar ao painel"; "Restaurar padrão"; período na URL |
| Dashboard | Início do console | 4Squad | `console/Inicio.tsx` | 📄 | Dashboard / Analytics | B | fila "Esperando você"; comparação com o período anterior; saudação com período |
| Dashboard financeiro | Carteira | 4Selet V2 | `account/financial/wallet/index.blade.php` | 📄 | — | B | 6 KPIs coloridos; saque em modal com valor em destaque; simulador; banners de pendência |
| Gestão | Minhas vendas | 4Selet V2 | `account/financial/sales/index.blade.php` | 📄 | AdminTable | B | KPIs com sparkline + tabela + filtros avançados + **detalhe em sheet** |
| Gestão | Tickets de suporte | 4Selet V2 | `account/support-tickets/index.blade.php` | 📄 | AdminTable | B | KPIs + filtro + tabela + sheet de detalhe |
| Gestão / CRUD | Webhooks | 4Selet V2 | `account/apps/webhooks/index.blade.php` | 📄 | — | B | janela de editar que busca e preenche os dados; testar webhook |
| Usuários | Equipe | 4Squad | `console/Usuarios.tsx` | 📄 | Users | B | ações em vagas fixas; a tabela vira cartão abaixo de 1280px; rascunho da janela; consequência dita no confirmar |
| Permissões | Permissões da pessoa | 4Squad | `console/PermissoesPessoa.tsx` | 📄 | Permissions | B | **árvore com propagação pai/filho**; exceção por pessoa; trava com motivo |
| Permissões | Papéis | 4Squad | `console/Papeis.tsx` | 📄 | Permissions | B | acordeão com um aberto por vez; "N de M permissões"; papel travado |
| Multi-tenant | Contas / funcionalidades | 4Squad | `console/Contas.tsx`, `Funcionalidades.tsx` | 📄 | — | B | interruptores por conta organizados como o menu; "Sempre ligado" |
| Fluxo | Aprovações + agenda | 4Squad | `console/PainelConta.tsx` | 📄 | — | B | "Aprovar e próximo"; atalhos A/R; painel lateral reservado; devolver com nota |
| Agenda | Agenda | 4Squad | `squad/agenda.tsx` | 📄 | — | B | calendário mensal com arrastar e soltar; bandeja "sem dia ainda" |
| Configurações | Configurações do produto | 4Selet V2 | `account/product/show-tabs/settings.blade.php` | 📄 | Settings | B | **uma seção por tema, cada uma com form próprio e save-bar só quando suja** |
| Configurações | Configurações do app | 4Squad | `squad/conta.tsx` | 📄 | Settings | B | grade de cartões de ajuste; edição curta em popover |
| Configurações | Aparência | 4Squad | `console/Aparencia.tsx` | 📄 | — | B | paleta, logo e favicon gravados na hora, sem Salvar |
| Perfil | Meu perfil | 4Selet V2 | `my-profile/index.blade.php` | 📄 | Profile | B | **matriz de notificações por canal**; 2FA com OTP em modal |
| Perfil | Aparelhos conectados | 4Squad | `acesso/AparelhosConectados.tsx` | 📄 | Profile | B | sessões por aparelho; sair de cada uma |
| Detalhe | Produto (abas) | 4Selet V2 | `account/product/show.blade.php` | 📄 | — | B | cabeçalho "hero" com thumb e status; 11 abas; alertas num único banner |
| Formulário longo | Minha marca | 4Squad | `squad/marca.tsx` | 📄 | Forms | B | rascunho recuperado; rodapé de salvar com estado; prévia presa |
| Onboarding | Configurar | 4Squad | `squad/configurar.tsx` | 📄 | Onboarding | B | Voltar / Pular / Terminar depois; "Sair sem salvar?" |
| Privacidade | Pedidos LGPD | 4Squad | `console/Privacidade.tsx` | 📄 | — | B | confirmação forte: digitar EXCLUIR + senha recente |
| Auth | Tela de entrada | Orthos | tpl-login | ✅ `orthos/tpl-login.png` | Auth | D + B | etapas senha ↔ código |
| Auth | Login | 4Selet V2 | `auth/login.blade.php` | 📄 | Auth | B | 50/50 com **vitrine animada do produto**; fundo cintilante |
| Auth | Entrar | 4Squad | `acesso/Entrar.tsx` | 📄 | Auth | B | sempre claro; código como alternativa ao link |
| Checkout | Pagamento | Orthos | tpl-checkout | ✅ `orthos/tpl-checkout.png` | — | D + B | formulário curto + resumo; detecção da bandeira |
| Marketing | Página de preços | Orthos | tpl-pricing | ✅ `orthos/tpl-pricing.png` | — | D + B | mensal/anual; plano em destaque; FAQ |
| Conteúdo | Página legal | 4Squad | `acesso/PaginaLegal.tsx` | 📄 | — | B | sumário preso; seção atual marcada; funciona sem JS |
| Estados | Páginas de erro | Orthos / 4Squad | `result` / `Erro.tsx` | ✅ (no catálogo do Orthos) | — | B | 404/403/401/500/503/offline com ação por público |

## 2. Composições de interface (padrões reutilizáveis)

São menores que uma tela e maiores que um componente. Candidatas a "padrões" na biblioteca ou a novos layouts.

| Padrão | Fontes | Descrição | Destino sugerido |
|---|---|---|---|
| Shell administrativo recolhível e redimensionável | 4Selet, 4Squad, Orthos | sidebar 54↔270px; abre por cima ao passar o mouse quando recolhida; redimensiona de 200 a 420px; vira gaveta no celular | novo layout "App shell" |
| Tabela de gestão completa | 4Selet, 4Squad, Orthos | busca + filtros + período + ações de linha + menu "…" + paginação + cartões no celular + desfazer | upgrade do layout AdminTable |
| Filtros que recolhem para sheet | 4Selet | contador de ativos no gatilho; estado na URL | componente composto |
| Lista + detalhe em painel | 4Selet, 4Squad | clique na linha abre o painel; skeleton por campo; navegar ← → | novo layout "Master–detail" |
| Seção de configurações com save-bar | 4Selet, Orthos | form por seção; barra só quando suja; aviso ao sair | upgrade do layout Settings |
| KPIs que filtram a lista | 4Squad | números clicáveis como filtro | componente composto |
| Árvore de permissões | 4Squad | propagação pai/filho, exceções, travas com motivo | upgrade do layout Permissions |
| Hierarquia de feedback | 4Squad | faixa (conta) › aviso (área) › selo (estado) › toast (sucesso) › alertar (erro) › confirmar (destrutivo) | página de guia (documentação) |
| Quatro estados de dados | 4Squad | carregando › vazio › erro sem dados › erro com dados | página de guia + exemplos |

## 3. Cobertura atual × proposta

| Layout atual do THOTH | Fontes que o enriquecem |
|---|---|
| Dashboard | Orthos (tpl-dashboard), 4Selet (grade personalizável), 4Squad (fila de pendências) |
| AdminTable | 4Selet (vendas, filtros), 4Squad (`.b-tabela`) |
| Users | 4Squad (Equipe) |
| Permissions | 4Squad (Permissões, Papéis) |
| Settings | 4Selet (seções com save-bar), 4Squad (grade de cartões) |
| Profile | 4Selet (matriz de notificações), 4Squad (aparelhos) |
| Auth | Orthos, 4Selet, 4Squad |
| Onboarding | 4Squad (Configurar, Tour) |
| Forms | 4Squad (Minha marca), Orthos (validação) |
| Analytics | 4Squad (gráficos com comparação), 4Selet (rosca, meters) |

**Novos layouts propostos:**
- App shell
- Master–detail
- Checkout
- Pricing
- Approval queue
- Calendar
- Error pages
- Wallet

## 4. Limitação das capturas

Só o Orthos pôde ser executado sem alterar o repositório: é estático e foi servido por um servidor externo somente leitura.
- **4Selet V2** precisaria de `composer install`, `.env` e PostgreSQL.
- **4Squad** precisaria de `bun install`, API, Docker e uma sessão de equipe para abrir `/base`.
- As imagens de regressão visual do 4Squad ficam no servidor, não no repositório.

Para capturar essas telas sem violar a regra "não altere os projetos", o caminho seria uma **cópia descartável em pasta temporária**, fora dos repositórios e com dados fictícios. `git worktree` não serve, porque grava metadados no `.git` do projeto de origem. Isso exige autorização e fica proposto para a Fase 2.
