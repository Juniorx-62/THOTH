# Changelog

Formato: o que mudou, por categoria. Histórico anterior a 25/11/2026 está no `git log`.

## 2026-11-26
### Novas funcionalidades
- Bancada (`/bench`, `g b`): mesa de peças vivas com arrastar, setas, travar, zoom, busca para adicionar, persistência e backup; botão "Adicionar à bancada" em cada componente.
- Painel "Ajustes" ao vivo sobre a prévia de cada componente.
- Central de documentação (`/docs`, `g o`): os documentos de `docs/` com busca sem acento, filtro por grupo e leitor.
- Central de Prompts (`/prompts`, `g m`): 6 modelos com variáveis, prévia, copiar e versões salvas (todos "cadastrado").
- "Passo a passo" gerado para cada componente; selo "Testada" nos componentes que passam no inspetor de contratos e no QA no navegador.
- 17 componentes novos: Deslizar para confirmar, Reações com emoji, Medidor de uso, Barra de tempo, Campo com rótulo flutuante, Passo a passo com reprodução, Campo de assinatura, Moldura de proporção, Lista de tarefas, Mensagem de voz, Puxar para atualizar, Barra de chamada, Botão de gerar, Fundo em malha de gradiente, Superfície suave (e as duas primeiras do dia).
- Mais 7 componentes: Controle de volume, Bola arrastável, Troca de origem e destino, Conta dobrável, Nó de ação, Pilha de tarefas, Botão de criar com ações. Total: 108, todos "testados" pelo critério automático (não é "validado" por pessoa).
- Modelo de tela "Página de documentação".
- Galeria de animações: filtro por gesto. Recuperados: filtro por status.
- Movimento suave no site: transição entre páginas, entrada de página, contadores, flutuação e elevação (respeitam "reduzir movimento").
### Alterações visuais
- Logo atualizada nos componentes: as cópias da marca antiga (disco lunar + estilete) em modelos de tela, cenas e cartões de exemplo das animações passaram para a marca atual (crescente + losango, `brand/geometry.ts`), com o losango na cor de destaque. O indicador da marca (animação `stylus-loader`, exemplo HTML e estilo `stylus` do Spinner) agora pulsa o losango dentro do crescente, só com `transform` e `opacity`. Os ids e o valor `stylus` foram mantidos para não quebrar links nem o contrato do componente; o nome exibido passou a "Marca".
### Organização do site
- Removidas as views **Documentação** (`/docs`) e **Recuperados** (`/recovery`), com o guia "Memória do laboratório" e os scripts `docs:index` e `recovery:index`: serviam só a quem mantém o projeto, que já tem o repositório. A documentação continua em `docs/`. O arquivo `archive/` e a guarda `check:removals` continuam.
- Removida a view **Modelos de site** (rota `/sites`, 12 sites autorais, prompt de site e o botão "Aplicar no site" do Estúdio): duplicava os Modelos de tela, que já trazem as seções de site. O código foi arquivado em `archive/recuperados/99649b0-2026-11-26/` e consta em `docs/recovery/INVENTARIO-REMOVIDOS.md`.
- Menu em quatro grupos por intenção (Geral, Biblioteca, Ferramentas, Referência), com a página inicial lendo a mesma lista; trilhas e rótulos de página alinhados (ADR 0019). Bancada, Central de Prompts, Documentação e Recuperados mudaram de grupo; os atalhos continuam os mesmos.
### Imagens
- Os 26 retratos dos avatares foram trocados por um conjunto de estilo uniforme (mesmos nomes de arquivo, mesmo gênero por nome, diversidade mantida). Cada cor de camiseta passou a ter uma foto de modelo vestindo (cinza e verde são novas; a cor areia foi substituída por uma de corpo inteiro); a foto `verde-tecido`, quase vazia, saiu. Todas de Unsplash, com autor e página em `public/fotos/CREDITOS.md`.
### Acessibilidade e responsivo
- Validado em 28 rotas e 8 larguras (320 a 2560 px): nenhuma rolagem lateral, nenhum elemento fora da tela, nenhum erro de console, título sempre visível. Corrigidos os alvos de toque abaixo de 24 px: ícone "Início" e links da trilha de navegação, interruptor (área de toque invisível maior que o desenho), rótulos do grupo de opções, controles deslizantes dos parâmetros e dois links soltos (inicial e Kit HTML).
- Recuperados: arquivos de apoio (index, types, capabilities…) aparecem com a pasta ("sources/index") em vez de só o nome.
- Bancada: o estado vazio oferece "Começar com três peças de exemplo".
- `check:pages` não marca mais como erro a página que demonstra o modelo de 404.
### Correções
- `data-table` e `action-bar` renderizam sem o provedor de avisos do app; `pull-to-refresh` deixa a roda do mouse passar para a página.
- Página inicial: o bloco Componentes não estoura mais a largura no celular (o número passou de 99).
### Infraestrutura
- Teste de consistência do menu (`src/components/app/navigation.test.ts`): menu, trilha e rótulo de página precisam concordar (ADR 0019).
- `npm run docs:index` (índice da documentação, conferido no `verify`); `scripts/qa-shards.mjs` (QA em fatias); `scripts/evaluate-pieces.mjs`.

## 2026-11-25
### Alterações visuais
- Identidade visual **O · Limão e lavanda** (ADR 0017): limão `#FFF21A` na ação, lavanda na seleção e no losango, carvão e osso, títulos Geist 800, cantos de 6 a 24 px; aviso em âmbar e erro em vermelho-rosado. É a única do site (sem seletor de identidades).
- Novo símbolo "Lua e amostra" (crescente + losango); logos, ícones, favicon e imagem de compartilhamento regenerados (`npm run brand`, `npm run icons`, `npm run og`). Contraste AA conferido por `check:contrast`.
- Sem texturas de fundo e sem a régua graduada sob os títulos.
- Página inicial e Sistema de design redesenhados.
### Novas funcionalidades
- Recuperados (`/recovery`): lista das 49 peças arquivadas em `archive/`, com motivo, decisão e comando para recuperar. Atualizada por `npm run recovery:index`.
- Guias: "Como avaliar uma peça", "Animações: CSS, WAAPI ou Motion" e "Memória do laboratório".
### Correções
- Galeria de Animações: de 11 para **165** cartões. Os 154 efeitos individuais voltaram a ser peças próprias e as 11 famílias ficam como cartões extras (ADR 0018). Restaurados os 8 fundos removidos em 24/11 (Silk, Dither, Pixel Snow, Orb, Shape Blur, Grid Distortion, Retro Grid, Flickering Grid), com miniaturas.
- Camada: `isReferenceLogo` movido para `src/data/logo-guard.ts` (`data/` não pode importar `features/`); `features/inspiration/logo.ts` reexporta.
### Infraestrutura
- Nova pasta `archive/` (fora do build) com as peças removidas, recuperadas do Git.
- `scripts/check-removals.mjs` (passo "Exclusões" do `verify`): arquivo de `src/catalog` que sumir sem cópia em `archive/recuperados` reprova. Snapshot em `docs/recovery/catalogo-snapshot.txt` (`--write` o atualiza).
- `scripts/check-photos.mjs` (passo "Fotos" do `verify`): WebP válido, tamanho documentado, crédito em `CREDITOS.md`, uso em `src/` e caminhos citados existentes (inclui as fotos do Kit HTML).
