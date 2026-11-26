# Changelog

Formato: o que mudou, por categoria. Histórico anterior a 25/11/2026 está no `git log`.

## 2026-11-26
### Novas funcionalidades
- Bancada (`/bench`, `g b`): mesa de peças vivas com arrastar, setas, travar, zoom, busca para adicionar, persistência e backup; botão "Adicionar à bancada" em cada componente.
- Painel "Ajustes" ao vivo sobre a prévia de cada componente.
- Central de documentação (`/docs`, `g o`): 98 documentos com busca sem acento, filtro por grupo e leitor.
- Central de Prompts (`/prompts`, `g m`): 6 modelos com variáveis, prévia, copiar e versões salvas (todos "cadastrado").
- "Passo a passo" gerado para cada componente; selo "Testada" nos 101 componentes; avaliação individual em `docs/audits/AVALIACAO-PECAS.md`.
- 17 componentes novos: Deslizar para confirmar, Reações com emoji, Medidor de uso, Barra de tempo, Campo com rótulo flutuante, Passo a passo com reprodução, Campo de assinatura, Moldura de proporção, Lista de tarefas, Mensagem de voz, Puxar para atualizar, Barra de chamada, Botão de gerar, Fundo em malha de gradiente, Superfície suave (e as duas primeiras do dia).
- Mais 7 componentes (do estudo do bencho): Controle de volume, Bola arrastável, Troca de origem e destino, Conta dobrável, Nó de ação, Pilha de tarefas, Botão de criar com ações. Total: 108, todos "testados" pelo critério automático (não é "validado" por pessoa).
- Modelo de tela "Página de documentação".
- Galeria de animações: filtro por gesto. Recuperados: filtro por status.
- Movimento suave no site: transição entre páginas, entrada de página, contadores, flutuação e elevação (respeitam "reduzir movimento").
### Organização do site
- Menu em quatro grupos por intenção (Geral, Biblioteca, Ferramentas, Referência), com a página inicial lendo a mesma lista; trilhas e rótulos de página alinhados (ADR 0019). Bancada, Central de Prompts, Documentação e Recuperados mudaram de grupo; os atalhos continuam os mesmos.
### Correções
- `data-table` e `action-bar` renderizam sem o provedor de avisos do app; `pull-to-refresh` deixa a roda do mouse passar para a página.
- Página inicial: o bloco Componentes não estoura mais a largura no celular (o número passou de 99).
### Infraestrutura
- Teste de consistência do menu (`src/components/app/navigation.test.ts`): menu, trilha e rótulo de página precisam concordar (ADR 0019).
- `npm run docs:index` (índice da documentação, conferido no `verify`); `scripts/qa-shards.mjs` (QA em fatias); `scripts/evaluate-pieces.mjs`.

## 2026-11-25
### Correções
- Camada: `isReferenceLogo` movido para `src/data/logo-guard.ts` (`data/` não pode importar `features/`).
### Refatorações
- `features/inspiration/logo.ts` reexporta `isReferenceLogo`.
### Infraestrutura
- Nova pasta `archive/` (fora do build) com 49 peças removidas, recuperadas do Git.
- Documentos de continuidade: `CLAUDE.md`, `RECOVERY.md`, `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md`.
### Remoções
- Nenhuma.

## 2026-11-25 (identidade)
### Alterações visuais
- Paleta migrada para Grafite & Índigo (ADR 0012): neutros frios, camadas mais separadas, primário `#5B7CFA`/`#3550D6`, logo e ícones regenerados.
### Correções
- `readableOn` usa o novo preto de tinta.

### Infraestrutura (guarda de exclusões)
- `scripts/check-removals.mjs` (no `verify`, passo "Exclusões"): arquivo de `src/catalog` que sumir sem cópia em `archive/recuperados` reprova. Snapshot em `docs/recovery/catalogo-snapshot.txt` (`--write` o atualiza). Testado: removida uma cópia do arquivo, falhou; restaurada, passou.

### Novas funcionalidades (25/11, noite)
- Ferramentas, Recuperados: lista das 49 peças arquivadas, com motivo, decisão e comando para recuperar (`/recovery`, `noindex`).
- Guias: "Como avaliar uma peça", "Animações: CSS, WAAPI ou Motion", "Memória do laboratório".
- Hooks de continuidade (SessionStart e Stop) e `npm run recovery:index`.

### Novas funcionalidades (identidades em teste)
- `/identidades`: três direções (Editorial, Clara, Técnica) na mesma interface; `?identidade=a|b|c|atual` aplica no app inteiro; `check:identities` no `verify`.
- Novo símbolo "T" com base chanfrada; ícones, favicon e imagem de compartilhamento regenerados (`npm run icons`).

### Alterações visuais (paleta e símbolo, 25/11 noite)
- Paleta multicolor (ADR 0013): violeta + ouro + sálvia e rosa de apoio, neutros com matiz; substitui o índigo único.
- Símbolo "Lua e amostra" (crescente + losango) no lugar do "T"; logos, ícones, favicon e OG regenerados. Indicador de seleção do menu em ouro. Loader da marca atualizado.
- `/identidades`: acento próprio e faixa de paleta em cada identidade.

### Infraestrutura (fotos)
- `scripts/check-photos.mjs` (passo "Fotos" do `verify`): WebP válido, tamanho documentado, crédito em CREDITOS.md, uso em `src/` e caminhos citados existentes (inclui as fotos do Kit HTML). Avisos de peso listados.

### Novas funcionalidades (texturas e movimento, 25/11)
- Texturas de fundo (`src/styles/effects.css`): brilho de cor, grade de pontos/linhas que some para baixo e grão fino; intensidade por identidade (`--fx-*`).
- Texto com movimento: título do início entra palavra por palavra, última palavra com brilho que atravessa, termo que alterna no eyebrow, brilho que segue o cursor no cartão de exemplo. Só CSS e transform/opacity; movimento reduzido mantém tudo visível.
- Identidades D (Ouro moderno), E (Aurora) e F (Neutro suave), além de A, B e C; contraste AA nas 12 combinações.

### Alterações visuais (Escriba, 25/11)
- Removidas as texturas decorativas de fundo (grão, brilho, pontos).
- Nova identidade G · Escriba como padrão (ADR 0014): pergaminho e tinta, cinábrio em seleção e marcas, títulos em Instrument Serif, régua graduada nas páginas e marcas de corte no destaque. `?identidade=atual` volta ao visual anterior.

### Alterações visuais (paletas de referência)
- Identidades H (Lima), I (Violeta e amarelo), J (Ciano e rosa), K (Magenta e preto) e L (Laranja vivo), a partir de paletas enviadas pelo usuário; contraste AA nas 24 combinações.

### Novas funcionalidades (UI Lab)
- `docs/identity/ui-lab/`: laboratório de componentes em arquivo único (`App.tsx`) com 26 identidades, quatro instrumentos interativos e HTML compilado (`ui-lab.html`). `lucide-react` entra só como dependência de desenvolvimento.

### Novas funcionalidades (identidade ajustável no site)
- Configurações, Identidade visual: escolha entre 13 identidades e ajustes finos (cantos, voz dos títulos, cor de ação) com contraste calculado, aplicados na hora e salvos no navegador.

### Alterações visuais (identidade única, 25/11 noite)
- Identidade única do site: Escriba Malaquita (ADR 0015), aplicada nos tokens: lima + menta + neutros verdes, títulos em Instrument Serif, régua graduada e marcas de corte, cantos de 1 a 8 px. Logo, ícones, favicon e imagem de compartilhamento regenerados.
### Remoções
- Seletor de identidades (Configurações), página Identidades, camadas A a L (`identities.css`) e `?identidade=`. Registro das variantes em `docs/identity/`.

### Remoções
- Régua graduada sob o título das páginas (`.page-rule`): retirada do site por decisão do usuário. Marcas de corte e títulos serifados permanecem.

### Alterações visuais (identidade escolhida, 25/11)
- Identidade L · Laranja vivo aplicada ao site (ADR 0016): laranja `#FF422A` na ação, preto e branco, títulos Geist 800, cantos de 4 a 18 px; aviso em âmbar e erro em vermelho-rosado. Logo (losango laranja), ícones, favicon e imagem de compartilhamento regenerados.
### Remoções
- Serifa Instrument Serif (pacote removido), marcas de corte do destaque do início e destaque em itálico da manchete.

### Alterações visuais (troca da identidade escolhida, 25/11)
- Identidade O · Limão e lavanda aplicada ao site no lugar da L (ADR 0017): limão `#FFF21A` na ação, lavanda na seleção e no losango, carvão e osso, títulos Geist 800, cantos de 6 a 24 px; aviso em laranja e erro em vermelho-rosado. Botão principal com contorno interno fino. Logo, ícones, favicon e imagem de compartilhamento regenerados.

### Correções (animações)
- Galeria de Animações: de 11 para **165** cartões. Os 154 efeitos individuais voltaram a ser peças próprias; as 11 famílias ficam como cartões extras (ADR 0018).
- Restaurados os 8 fundos removidos em 24/11 (Silk, Dither, Pixel Snow, Orb, Shape Blur, Grid Distortion, Retro Grid, Flickering Grid), com miniaturas.
