# Auditoria dos elementos do THOTH

Data: 17/11/2026 · Base: `main` em `358eb34` (árvore de trabalho limpa no início) · Ambiente: build de produção do HEAD numa cópia isolada, Chrome 157 sem janela (playwright-core 1.66), axe-core 4.14.1 · Larguras: 1920, 1440, 1280, 1024, 768, 390, 375 e 360 px

Auditoria somente de leitura: nenhum componente, animação, tela, configuração ou dependência do projeto foi alterado. Este documento e a pasta [`elements-audit/`](elements-audit/) (capturas) são os únicos arquivos criados. As "propostas" visuais foram simuladas injetando CSS no navegador de testes e estão marcadas como simulação.

> **Atualização de 17/11/2026, depois do laudo:** a pedido, as correções foram aplicadas na árvore de trabalho, sem commit. O que mudou, como foi verificado e o que ficou pendente está na [seção 14](#14-correções-aplicadas). As seções 1 a 13 continuam descrevendo o commit auditado.

## Sumário

1. [Resumo executivo](#1-resumo-executivo)
2. [Como a auditoria foi feita](#2-como-a-auditoria-foi-feita)
3. [Problemas que afetam vários elementos](#3-problemas-que-afetam-vários-elementos)
4. [Diagnóstico individual](#4-diagnóstico-individual)
5. [Navegação e mecanismos compartilhados](#5-navegação-e-mecanismos-compartilhados)
6. [Responsividade](#6-responsividade)
7. [Qualidade visual](#7-qualidade-visual)
8. [Acessibilidade](#8-acessibilidade)
9. [Código e exportação](#9-código-e-exportação)
10. [Testes técnicos](#10-testes-técnicos)
11. [Comparação visual](#11-comparação-visual)
12. [Plano de correção priorizado](#12-plano-de-correção-priorizado)
13. [Registro de progresso](#13-registro-de-progresso)
14. [Correções aplicadas](#14-correções-aplicadas)

## 1. Resumo executivo

| Categoria | Analisados | 🟢 Aprovados | 🟡 Com ressalvas | 🔴 Reprovados | ⚪ Inconclusivos |
| --- | --- | --- | --- | --- | --- |
| Componentes React | 79 | 41 | 37 | 1 | 0 |
| Kit HTML (Orthos UI) | 85 | 71 | 14 | 0 | 0 |
| Animações | 63 | 27 | 36 | 0 | 0 |
| Modelos de tela | 25 | 8 | 17 | 0 | 0 |
| Guias | 3 | 1 | 1 | 1 | 0 |
| **Total** | **255** | **148** | **105** | **2** | **0** |

Além dos 255 elementos, foram testados os mecanismos compartilhados (busca, filtros, favoritos, histórico, tema, atalhos, Área de testes, inspetor, painel de código, exportação, navegação no celular) e 12 páginas gerais.

**O que está bom, e foi provado:** nenhum erro de console, exceção ou falha de hidratação nas 267 páginas (desktop, 9 redimensionamentos e celular), nos 85 iframes do Kit, nas 63 animações e nas 25 telas; as 374 exportações disponíveis passam no `check:exports` (projetos npm limpos, `tsc` estrito, `vite build`, execução no Chrome); os `.zip` baixados pela interface compilam e rodam; nenhuma página tem rolagem lateral real em 360 a 1920 px; o teclado segue o padrão WAI-ARIA em abas, menus, listas, combobox, rádios, sliders, acordeões, árvore, grade e diálogos (foco entra, Esc fecha, foco volta); sem vazamento de memória em 20 aberturas seguidas de sobreposições; busca, favoritos, tema, atalhos e páginas 404 funcionam; o código mostrado é o arquivo real.

**Principais problemas**

| ID | Prioridade | Problema |
| --- | --- | --- |
| [S-01](#s-01) | **P0** | Abrir uma animação, uma tela ou a Área de testes pelo endereço **apaga o histórico** salvo ("Vistos por último"). Mesma causa raiz de D1/D3 em `ARCHITECTURE_REVIEW.md` |
| [C-03](#c-03) | **P1** | "Abrir no editor" do Confirmar e alertar falha: falta `_shared/focus.ts` na lista de arquivos |
| [S-09](#s-09) | **P1** | O guia "Como levar uma peça para o seu projeto" ensina um caminho React que entrega botões sem cor e sem altura |
| [S-02](#s-02) | P2 | Voltar no navegador perde a configuração da Área de testes |
| [L-01](#l-01), [L-02](#l-02) | P2 | Painel de visão geral e Relatório de análise estouram a moldura de 375 px |
| [K-02](#k-02), [K-01](#k-01) | P2 | Modelos do Kit presos no layout de celular depois de redimensionar; Galeria cortada num iframe de 2000 px no celular |
| [S-03](#s-03), [S-04](#s-04) | P2 | Contraste: rótulos do menu lateral (3,67:1) e texto terciário/selos no tema claro (4,23:1 e 3,27:1) |
| [S-10](#s-10), [S-11](#s-11) | P2 | Código exportado que ignora o movimento reduzido; ajustes das animações que não chegam ao código copiado |
| [S-12](#s-12) | P2 | A lista de Animações engasga ao rolar (8 fps nos 10 % piores, tarefa de 225 ms) |
| [S-05](#s-05), [S-06](#s-06), [S-07](#s-07) | P2 | Painel de código e ferramentas da Área de testes com falhas de teclado e ARIA (axe sério e crítico) |

**45 problemas confirmados** (24 que afetam vários elementos e 21 de elementos específicos): **P0: 1 · P1: 2 · P2: 21 · P3: 21**. Os sinais automáticos que não se confirmaram ao reproduzir estão na seção 13.2, para não serem investigados de novo.

**Problemas que afetam vários elementos ao mesmo tempo:** a camada de dados (S-01), os tokens de cor (S-03, S-04, S-13), o painel de exportação comum a todas as peças (S-05, S-20), a camada de exportação (S-10) e os ajustes básicos das animações (S-11). Corrigir esses pontos uma vez resolve o problema em dezenas de peças; o plano da seção 12 começa por eles.

## 2. Como a auditoria foi feita

### 2.1 Ambiente

| Item | Valor |
| --- | --- |
| Versão auditada | `main` em `358eb34` (17/11/2026), árvore de trabalho limpa |
| Onde rodou | Build de produção (`vite build` + servidor Nitro) numa **cópia do HEAD** feita com `git archive`, fora do repositório, em `127.0.0.1:4317`. Nada foi gravado no projeto além deste documento e da pasta de capturas |
| Navegador | Chrome 157 sem janela, controlado por `playwright-core` 1.66, com perfil próprio (sem interferir na sessão que usava o plugin Playwright) |
| Acessibilidade automática | `axe-core` 4.14.1 com mensagens em português, mais a verificação própria do THOTH (`a11y-check.ts`) |
| Exportação | `node scripts/check-exports.mjs` completo, executado na cópia, com `--dir` próprio: o `report.json` do projeto não foi tocado |
| Máquina | Windows 11, Intel i5-1135G7 (4 núcleos), outra sessão do Claude Code ativa ao mesmo tempo (servidor de desenvolvimento na porta 3001) |
| Requisições externas | Bloqueadas em todos os testes (esm.sh, jsDelivr, unpkg liberados só nos testes de "Validar agora" e do Editor de código) |

### 2.2 Suítes executadas

Cada suíte é um script que simula a pessoa usando o laboratório e grava o resultado bruto em JSON. Nenhum resultado foi aceito sem reprodução: tudo o que aparece como problema confirmado foi reproduzido de novo, isoladamente, por um script de confirmação (seção 2.4).

| Suíte | O que faz | Cobertura |
| --- | --- | --- |
| **Varredura de páginas** | Abre cada página no desktop (1440 × 900), coleta erros de console, de rede e exceções, roda o axe na página inteira, redimensiona ao vivo por 1920 → 1280 → 1024 → 768 → 390 → 375 → 360 → 768 → 1440 medindo rolagem lateral da página, da prévia, do iframe do Kit e da moldura das telas, e depois abre a página do zero num celular emulado (360 × 800, toque, `isMobile`) | 267 páginas: 255 elementos + 12 páginas gerais |
| **Controles da Área de testes** | Para cada componente React: altera cada controle do inspetor (texto longo nos campos de texto, extremos nos números, outra opção nas listas), confere se a prévia e o código mudam, testa o link (`?props=`) recarregando a página, "Voltar ao padrão", cada variação e estado, cliques em todos os elementos interativos da prévia (com Esc em sobreposições e retorno do foco) e uma passada de Tab conferindo o foco visível | 79 componentes, 421 controles, 372 variações e estados (298 + 74) |
| **Verificação rigorosa por controle** | Uma página nova por controle (sem efeito de ordem), espera o código estabilizar (ele é montado com atraso de 180 ms) e compara prévia, "Como usar" e o painel antes e depois de recarregar pelo link | 421 controles |
| **Kit HTML** | Dentro do iframe de cada item: cliques, sobreposições com Esc, foco, axe nos temas escuro e claro, larguras (375/768/total), "Reiniciar", "Nova aba" e o tema do app chegando ao iframe | 85 itens |
| **Teclado (WAI-ARIA APG)** | Escolhe o teste pelos papéis que a prévia expõe: abas (setas, Home/End), botão de menu (Enter, setas, Esc, foco de volta), listas e combobox, grupos de rádio, sliders, acordeões, árvore, grade de calendário e diálogos (foco entra, fica preso, volta) | 79 componentes + 85 itens do Kit |
| **Animações** | Reprodução automática, Pausar parado, Reproduzir, Reiniciar, Repetir; gatilhos de mouse, clique, arraste e rolagem; cada ajuste comparado com o código; recorte do movimento fora do palco em 1440 e 360 px; quadros por segundo e tarefas longas; `prefers-reduced-motion` (nada pode tocar sozinho; depois de Reproduzir, toca) | 63 animações |
| **Telas e guias** | Cada tela nas molduras de 1280, 768 e 375 px (estouro do conteúdo dentro da tela), cliques em tudo o que é interativo, axe escuro e claro; nos guias, todos os links internos (status HTTP), botões e axe | 25 telas, 3 guias |
| **Fluxos compartilhados** | Busca, filtros, favoritos, histórico, tema (10 trocas rápidas), atalhos, voltar e avançar, inspetor, copiar, `.zip`, 20 aberturas seguidas de sobreposições (nós do DOM, ouvintes e memória), redimensionamento rápido, navegação no celular, páginas 404, rolagem das listas com prévias animadas, "Validar agora" e Editor de código | 16 cenários |
| **Contratos e tipos** | Inspetor da skill `thoth-standards` (`inspect-element.mjs`) nas 252 peças, numa execução, e `tsc --noEmit` na cópia do HEAD; cada erro e aviso do inspetor foi reproduzido no navegador antes de virar problema | 252 peças |
| **Reproduções dirigidas** | Scripts de confirmação para cada suspeita: histórico no IndexedDB, corrida de favoritos, pixel a pixel nas animações, Tab real nos padrões de teclado, sobreposições abertas depois de mudar cada controle, falha de carregamento simulada, propostas de CSS, exportações com movimento reduzido | cerca de 100 roteiros |
| **Exportação** | `check:exports` completo (504 casos, 374 com implementação) + abertura dos `.zip` baixados (descompactar, `tsc`, `vite build`, abrir no Chrome) + leitura dos arquivos gerados (dependências ocultas, movimento reduzido, Markdown) + seguir o guia "Como levar uma peça" ao pé da letra num projeto limpo | 374 exportações |

### 2.3 Revisão visual

Todas as prévias foram capturadas no desktop (tema escuro) e revisadas em folhas de contato (79 componentes, 85 itens do Kit, 63 animações), além das 25 telas em três larguras e das 267 páginas no celular. As capturas ficam no diretório temporário da sessão; as que servem de evidência foram copiadas para `docs/audits/elements-audit/`.

### 2.4 Confirmação

Um script de confirmação reproduz cada suspeita isoladamente, numa sessão limpa do navegador, e gera as capturas de evidência. Quando uma suspeita não se reproduziu, ela foi descartada e aparece na seção 13 (falsos positivos), para que a próxima rodada não perca tempo com ela.

### 2.5 Limitações

- **Leitores de tela reais** (NVDA, VoiceOver, TalkBack) não estavam disponíveis. A acessibilidade foi avaliada com axe, árvore de acessibilidade e testes de teclado; nada aqui substitui um teste com leitor de tela.
- **Só Chrome.** Firefox e Safari não foram testados (o Safari tem diferenças conhecidas em `<dialog>`, `popover` e `color-mix`).
- **Celular emulado**, não aparelho real: zoom ao focar campos, barra de endereço que encolhe e gestos de borda não foram cobertos.
- **Vídeo:** o servidor Nitro local responde `Range` com 200 completo, então avançar no vídeo do Kit não funciona localmente (comportamento conhecido do ambiente, não do THOTH).
- **Rede:** os testes bloquearam hosts externos. "Validar agora" e o Editor de código foram testados com esm.sh liberado.
- **Skills `thoth-standards` e `element-auditor`:** não existiam no início da auditoria; foram criadas por outra sessão durante ela (em `.claude/skills/`, ainda não versionadas). A partir daí foram lidas e aplicadas: a escala de prioridades e as checagens obrigatórias por tipo do `element-auditor`, as regras de acessibilidade e exportação do `thoth-standards` e o inspetor de contratos (`inspect-element.mjs`), rodado nas 252 peças sobre a cópia do HEAD. As skills especializadas por tipo (`component-creator` e outras) são de criação e, pela regra de independência do `element-auditor`, não foram usadas como prova.
- **Peças novas:** durante a auditoria, outras sessões alteraram o repositório (componentes novos e ajustes não versionados). Nada disso foi auditado: tudo aqui se refere ao commit `358eb34`.
- **Camada de dados:** restaurar cópia de segurança, migrações e sincronização entre abas foram auditadas pela sessão "Auditoria arquitetural" e estão em `docs/audits/ARCHITECTURE_REVIEW.md` (achados D1 a D6). Aqui só foram testados favoritos e histórico do ponto de vista de quem usa as peças.

## 3. Problemas que afetam vários elementos

Cada cartão traz categoria, onde ocorre, resolução, passos para reproduzir, evidência e correção recomendada. "Evidência" aponta para medidas, saídas de ferramentas ou capturas em [`elements-audit/`](elements-audit/). Nada aqui foi corrigido.

<a id="s-01"></a>
### S-01 · P0 · Histórico apagado ao abrir uma peça pelo endereço

| | |
| --- | --- |
| Categoria | Dados do usuário · histórico ("Vistos por último" e "Sugestões para você" na página inicial) |
| Onde | Páginas de animação, de modelo de tela e da Área de testes abertas por carga completa (link externo, aba nova, recarregar, endereço digitado). Guias não entram no histórico |
| Resolução | Qualquer |
| Passos | 1. Abrir `/components/button` pelo endereço e esperar 3 s. 2. Abrir `/kit/dialog` pelo endereço. 3. Abrir `/animations/fade-up` pelo endereço. 4. Ler o IndexedDB `thoth` → `kv` → histórico, ou abrir a página inicial |
| Evidência | Leitura do IndexedDB depois de cada passo: `[button]` → `[kit:dialog, button]` → **`[animation:fade-up]`** → `/layouts/checkout` → **`[layout:checkout]`** → `/playground/card` → **`[component:card]`**. A página inicial mostra só "Cartão". Controle: as mesmas visitas feitas por cliques dentro do app (um documento só) acumulam certo: `[dialog, card, button]`. Favoritos não são afetados: 18 tentativas de corrida (tecla `f` de 0 a 600 ms depois de a página ficar interativa), nenhum perdido |
| Causa provável | O `recordView()` grava antes de a store do histórico terminar de carregar do IndexedDB; a carga termina com o valor inicial mais essa gravação e substitui o que estava salvo. É a mesma causa raiz dos achados D1 e D3 de [`ARCHITECTURE_REVIEW.md`](ARCHITECTURE_REVIEW.md) (sessão de auditoria de arquitetura, que já promoveu o D3 a comprovado com esta reprodução) |
| Por que P0 | Pelo critério desta auditoria, perda de dados é P0. O dado perdido é o histórico de navegação (recriável), não conteúdo criado pela pessoa |
| Correção recomendada | Em `src/data/store.ts`, enfileirar escritas feitas durante `status: 'loading'` e aplicá-las **sobre** o valor carregado (merge), em vez de substituir; ou fazer `recordView` esperar `ready`. Teste de regressão: o roteiro acima, em build de produção |
| Situação | ✅ **Corrigido** em 17/11/2026 (fila de escritas reaplicada sobre o valor salvo, em `src/data/store.ts`); roteiro repetido no build: o histórico acumula. Ver [seção 14](#14-correções-aplicadas) |

<a id="s-02"></a>
### S-02 · P2 · Voltar no navegador perde a configuração da Área de testes

| | |
| --- | --- |
| Categoria | Navegação · Área de testes (`/playground/:id`) |
| Resolução | Qualquer |
| Passos | 1. Abrir `/playground/button?props={"variant":"destructive","label":"Excluir tudo"}`. 2. Trocar de componente no seletor "Componente" (ex.: Selo de status). 3. Apertar Voltar no navegador |
| Evidência | Antes: prévia "Excluir tudo", endereço com `?props=`. Depois de Voltar: prévia "Criar projeto" (valores padrão) e o endereço reescrito para `/playground/button` sem `?props=`. Capturas: `area-de-testes-antes.png`, `area-de-testes-depois-de-voltar.png` |
| Causa provável | `useComponentProps` (`src/features/library/use-component-props.ts:38`) volta para `def.defaultProps` quando o componente muda e ignora o `search.props` da entrada do histórico; o efeito de sincronização da URL (`src/routes/playground/$componentId.tsx:79`) então grava a configuração padrão por cima |
| Correção recomendada | Ao trocar de `def`, inicializar com `{ ...def.defaultProps, ...sanitizeProps(def, search.props) }` (a mesma regra da primeira carga) |

<a id="s-03"></a>
### S-03 · P2 · Contraste dos textos pequenos do menu lateral

| | |
| --- | --- |
| Categoria | Acessibilidade · contraste (tema escuro) |
| Onde | Todas as 267 páginas (menu lateral aberto) |
| Resolução | Desktop e tablet (o menu fica visível a partir de 1024 px; no celular, dentro da gaveta) |
| Passos | Abrir qualquer página no tema escuro e rodar o axe (regra `color-contrast`) no menu "Principal" |
| Evidência | Títulos de grupo ("GERAL", "BIBLIOTECA") com `inscription text-fg-subtle/80`: #6e6c66 sobre #0e0e0d = **3,67:1** em 11 px. Contadores do item ativo (`text-2xs text-fg-subtle`): #86847c sobre #232320 = **4,2:1**. Captura: `menu-lateral-rotulos-pequenos.png` |
| Proposta (simulada) | Tirar o `/80` dos títulos e usar `fg-muted` nos contadores. Com CSS injetado na cópia de testes, o axe passa de 4 ocorrências para **0**: `menu-lateral-rotulos-pequenos-proposta-simulada.png` |
| Correção recomendada | `src/components/app/Sidebar.tsx:192` (`text-fg-subtle/80` → `text-fg-subtle`) e `:88` (contador com `text-fg-muted` no item ativo) |

<a id="s-04"></a>
### S-04 · P2 · Contraste do texto terciário e dos selos no tema claro

| | |
| --- | --- |
| Categoria | Acessibilidade · contraste (tema claro, dentro das prévias) |
| Onde | 12 componentes (Envio de arquivos, Campo com máscara, Faixas de aviso em fila, Cartão de indicador, Tabela de dados, Barra de ações em lote, Menu lateral, Lista de dados, Bloco de código, Quadro Kanban, Painéis redimensionáveis, Moldura de dispositivo), 1 animação (Revelar ao rolar), 13 telas (Painel de visão geral, Formulário em etapas, Gestão de usuários, Funções e permissões, Tabela de gestão, Lista de primeiros passos, Relatório de análise, Preços, Calendário do mês, Quadro de tarefas, Caixa de entrada, Cancelar assinatura, Agendamento) e o guia "Os quatro estados dos dados" |
| Resolução | Qualquer, com "Prévia clara" |
| Passos | Abrir a peça, clicar em "Prévia clara" e rodar o axe na prévia |
| Evidência | `text-fg-subtle` (#74716A) sobre `background-subtle` (#F1EFEA) = **4,23:1** (rótulos `inscription`, cabeçalhos de tabela, metadados); selos de sucesso (`bg-success/14` + `text-success`) **3,27 a 3,66:1**; `text-success` em números **4,02 a 4,35:1**; números de linha do Bloco de código **2,74:1**. Tabela de dados: 11 ocorrências. Capturas: `tabela-tema-claro-atual.png` |
| Proposta (simulada) | `--color-fg-subtle: #6B6862` no tema claro (4,81:1 sobre #F1EFEA, 5,13:1 sobre #F7F6F2): na Tabela de dados, de 11 para 6 ocorrências (as 6 restantes são dos selos de status). Captura: `tabela-tema-claro-proposta-simulada.png` |
| Correção recomendada | Ajustar `fg-subtle` e o par `success`/`success` 14 % do tema claro em `brand/tokens/source.ts` e rodar `bun run brand`; conferir no Sistema de design. No tema escuro as prévias passam |

<a id="s-05"></a>
### S-05 · P2 · Área rolável do código inacessível pelo teclado

| | |
| --- | --- |
| Categoria | Acessibilidade · teclado (painel de exportação, em toda peça) |
| Onde | 103 páginas (axe `scrollable-region-focusable`, sério) |
| Passos | Abrir `/components/data-table`, aba de um arquivo longo, e navegar com Tab: a sequência vai de "Como usar" e "Abrir no editor" para os botões de copiar e baixar; a área do código (`div.overflow-y-auto`, `max-height: min(560px, 70dvh)`) nunca recebe foco, então as setas não rolam o código |
| Correção recomendada | Em `src/components/code/CodePanel.tsx`, dar `tabIndex={0}`, `role="region"` e `aria-label` (ex.: "Código de Button.tsx") ao contêiner rolável |

<a id="s-06"></a>
### S-06 · P2 · Ícone "O que é verificado" sem papel de botão

| | |
| --- | --- |
| Categoria | Acessibilidade · semântica (relatório automático de acessibilidade das prévias) |
| Onde | 82 páginas (todas as de componente e a Área de testes) |
| Evidência | axe `aria-prohibited-attr` (sério): `<span tabindex="0" aria-label="O que é verificado">` em `src/features/library/A11yReport.tsx:58`. Sem papel, o `aria-label` é ignorado pelos leitores de tela e o elemento focável não anuncia nada |
| Correção recomendada | Trocar o `span` por `<button type="button">` (o Tooltip já funciona com foco) |

<a id="s-07"></a>
### S-07 · P2 · Alças de redimensionar sem valor acessível

| | |
| --- | --- |
| Categoria | Acessibilidade · ARIA (Área de testes) |
| Evidência | axe `aria-required-attr` (**crítico**): as duas alças `role="separator"` focáveis não têm `aria-valuenow` quando a prévia está na largura total (`src/features/inspector/ViewportResizer.tsx:157` e `:177` usam `size?.width`, que é `undefined`). Também falta `aria-valuemax` |
| Correção recomendada | Sempre expor o valor medido (`aria-valuenow` com a largura atual em px) e `aria-valuemax` com a largura disponível |

<a id="s-08"></a>
### S-08 · P2 · Aba aberta antes de um deploy não carrega partes sob demanda

| | |
| --- | --- |
| Categoria | Técnico · imports dinâmicos |
| Passos | Simulado bloqueando com 404 o arquivo `code.lazy-*.js` (rota do Editor) e depois `_kitId-*.js` (página de item do Kit) com a página já aberta, e navegando pelo menu |
| Evidência | Aparece "Algo deu errado ao abrir esta página" com a mensagem técnica em inglês "Failed to fetch dynamically imported module: …/assets/code.lazy-wxu9s4oR.js". "Tentar de novo" só funciona se o arquivo voltar a existir. Depois de um deploy, os arquivos antigos deixam de existir na Vercel, então quem estava com a aba aberta fica preso até recarregar. Captura: `falha-ao-carregar-parte-sob-demanda.png`. Quando o que falha é o painel de exportação (`export-*.js`), a página continua de pé e o painel mostra "Tentar de novo" (bom) |
| Correção recomendada | Ouvir `vite:preloadError` e recarregar a página uma vez (com trava para não entrar em ciclo), ou ligar o Skew Protection da Vercel; na tela de erro, trocar a mensagem técnica por "O THOTH foi atualizado. Recarregue a página." |

<a id="s-09"></a>
### S-09 · P1 · Guia "Como levar uma peça para o seu projeto" ensina um caminho que não funciona mais

| | |
| --- | --- |
| Categoria | Guias · consistência com a implementação |
| Onde | `/guides/use-in-project`, caminho React, passo 3 |
| Passos | Seguir o guia ao pé da letra num projeto Vite + React + Tailwind CSS 4 limpo: instalar o que ele manda, colar no CSS principal o CSS exportado em Sistema de design → Exportar tokens, copiar `Button.tsx` e usar |
| Evidência | O CSS exportado pelo Sistema de design é `:root { --color-… }` (`tokenSetToCss`, `src/data/models/token-set.ts:127`), não um bloco `@theme`, e não traz os utilitários que os componentes usam (`h-control-*`, `inscription`, variantes, animações). Resultado medido: botão primário **sem fundo** (`rgba(0,0,0,0)`) e com **22 px** de altura. O mesmo botão com o `thoth-theme.css` do painel de exportação: fundo #3F63E6 e 32 px. Capturas: `guia-passo-a-passo-atual.png` × `guia-com-thoth-theme.png`. O exemplo do guia também mostra `@theme` com cores que não são as do THOTH (`--color-primary: #3d5ce0`) e um import `./components/Button` que não é o caminho que a exportação usa (`./components/button/Button`) |
| Por que P1 | A página existe para levar uma peça a outro projeto, e o caminho React dela entrega componentes quebrados. O painel de exportação de cada peça faz certo, então há saída |
| Correção recomendada | Reescrever o caminho React do guia em torno do painel de exportação (Baixar `.zip`, ou Copiar arquivos + `thoth-theme.css` + dependências), ou fazer o Sistema de design exportar um `thoth-theme.css` equivalente |
| Situação | ✅ **Corrigido** em 17/11/2026: caminho React reescrito em torno do painel de código e do `thoth-theme.css`. Ver [seção 14](#14-correções-aplicadas) |

<a id="s-10"></a>
### S-10 · P2 · Código exportado ignora o movimento reduzido do sistema

| | |
| --- | --- |
| Categoria | Acessibilidade · movimento reduzido (fora do THOTH) |
| Onde | 14 animações em React (Aparecer subindo, Ampliar e focar, Deslizar pela borda, Elevar ao passar o mouse, Sublinhado que cresce, Dock com ampliação, Encolher ao pressionar, Pilha de cartões, Botão com estados, Segurar para confirmar, Onda de pontos, Brilho no esqueleto, Indicador do estilete, Número deslizante), 4 delas também em HTML (Sublinhado que cresce, Onda de pontos, Brilho no esqueleto, Indicador do estilete) e 9 componentes que usam `useReducedMotionConfig()` (Mapa de calor de atividade, Carrossel, Comparação antes e depois, Gráfico de rosca, Globo interativo, Quadro Kanban, Progresso circular, Campo de mensagem para IA, Gráfico de radar) |
| Evidência | Abrindo as páginas exportadas com `prefers-reduced-motion: reduce`: Letreiro rolante, Fundo aurora, Feixe na borda e Grade retrô **param** (o CSS traz a regra `@media`), mas Onda de pontos continua com 5 animações CSS rodando. Nos módulos React, nada consulta a preferência, e o `main.tsx` gerado (`src/features/export/project.ts:110`) só tem `StrictMode`, não monta `<MotionConfig reducedMotion="user">`, então `useReducedMotionConfig()` devolve `false` fora do THOTH. A lacuna já está registrada em `.claude/skills/thoth-standards/references/accessibility.md`. O inspetor da skill aponta 9 destes casos |
| Correção recomendada | Montar `<MotionConfig reducedMotion="user">` no `main.tsx` exportado (uma linha, resolve os 9 componentes e as animações declarativas) e acrescentar `@media (prefers-reduced-motion: reduce)` nos 4 CSS exportados. Mudança na camada de exportação: precisa de aprovação |

<a id="s-11"></a>
### S-11 · P2 · Ajustes que não chegam ao código copiado

| | |
| --- | --- |
| Categoria | Código apresentado × prévia (animações) |
| Onde | 19 animações (lista abaixo) |
| Evidência | Mudando o ajuste no painel e lendo o código (confirmado pelo navegador e pelo inspetor da skill `thoth-standards`): **Atraso** não entra no código de Deslizar para dispensar, Holofote que segue o cursor, Encolher ao pressionar, Explosão de curtida, Onda de pontos, Brilho no esqueleto, Indicador do estilete, Máquina de escrever, Texto embaralhado, Palavras que giram em 3D, Progresso da rolagem, Salto do contador, Letreiro rolante, Fundo aurora, Grade retrô em perspectiva, Grade cintilante e Partículas brilhantes; **Curva** não entra em Holofote que segue o cursor, Texto embaralhado, Brilho no texto, Letreiro rolante, Fundo aurora e Grade retrô em perspectiva; o **texto digitado** não entra em Palavras que surgem, Máquina de escrever, Texto embaralhado e Brilho no texto (o código continua com a frase de exemplo) |
| Causa provável | Os ajustes básicos (Duração, Atraso, Curva) aparecem para toda animação, mesmo onde o `code()` da definição não os usa (laços contínuos, gatilhos de mouse) |
| Correção recomendada | Fazer o `code()` usar o parâmetro, ou esconder o ajuste quando ele não se aplica (por animação, ex.: `baseControls: ['duration']`). O README promete que o código reflete os ajustes |

<a id="s-12"></a>
### S-12 · P2 · Lista de Animações engasga ao rolar

| | |
| --- | --- |
| Categoria | Desempenho |
| Onde | `/animations` (63 cartões com a demonstração ao vivo) |
| Resolução | 1440 × 900 |
| Passos | Rolar a lista de 600 em 600 px do topo ao fim, medindo quadros por segundo e tarefas longas (`PerformanceObserver`) |
| Evidência | Medido sozinho, sem outra suíte rodando: mediana **48 fps**, 10 % piores **8 fps**, mínimo 4 fps, 3 tarefas longas (a pior de **225 ms**). No fim, 20 animações rodando ao mesmo tempo. Para comparação: Kit HTML com mediana 59 fps e a página inicial com 57 fps |
| Correção recomendada | Montar a demonstração só quando o cartão fica visível por alguns centésimos (hoje todas as 63 são montadas e só "tocam" ao aparecer), limitar quantas contínuas rodam juntas e adiar a montagem com `requestIdleCallback`. Medir de novo num aparelho real |

<a id="s-13"></a>
### S-13 · P3 · Hover do botão primário no tema escuro abaixo de 4,5:1

`primary-hover` #5274EC com texto branco = **4,14:1** em 13 px (em repouso, #3F63E6 = 5,07:1). Afeta todo botão primário do app e do catálogo no tema escuro. Correção: escurecer `primary-hover` do tema escuro em `brand/tokens/source.ts` (ou clarear menos) até ≥ 4,5:1.

<a id="s-14"></a>
### S-14 · P3 · Validador de exportação instável sob carga

Na execução completa do `check:exports`, 3 projetos falharam com "Tempo esgotado ao avaliar a expressão" e passaram ao rodar de novo sozinhos. A execução levou 28 min (4 min de `npm install`), contra 12 a 15 min documentados. Correção: trocar esperas fixas por esperas por condição e repetir uma vez o teste de renderização antes de marcar falha.

<a id="s-15"></a>
### S-15 · P3 · Links no meio do texto só pela cor

axe `link-in-text-block` na página inicial (link para o guia), no Sistema de design e no guia "Como levar uma peça" (link "Sistema de design"): `text-primary-emphasis hover:underline`. Correção: sublinhado permanente nos links dentro de parágrafos.

<a id="s-16"></a>
### S-16 · P3 · `<main>` dentro do `<main>` nas telas

Seis telas (Estrutura de aplicativo, Painel de visão geral, Página de produto, Páginas de erro, Página de apresentação, Calendário do mês) e o componente Menu lateral renderizam o próprio `<main>` dentro do `<main>` do THOTH (axe `landmark-no-duplicate-main`, `landmark-main-is-top-level`). No projeto exportado está certo; o problema é só na prévia. Correção: na prévia, trocar o elemento por `div role="region"` ou renderizar a tela num iframe.

<a id="s-17"></a>
### S-17 · P3 · Títulos das demonstrações pulam níveis

axe `heading-order` em 15 páginas: demonstrações começam em `h3` logo depois do `h1` da página (Teclas de atalho, Cartão, Cartão de indicador, Acordeão, Estado vazio, Lista de dados, Quadro Kanban, Carrossel) e nas páginas de lista de Componentes, Animações, Favoritos e Sistema de design. Correção: usar o nível certo nas demos ou expor um `headingLevel`.

<a id="s-18"></a>
### S-18 · P3 · Lista de avisos fora de uma região

axe `region` em todas as páginas: `<ol popover="manual" aria-label="Avisos">`. Correção: envolver numa região (`<section aria-label="Avisos">`) ou aceitar o alerta (é uma camada superior).

<a id="s-19"></a>
### S-19 · P3 · Números de linha e comentários do código com pouco contraste

Números de linha (`text-fg-disabled`) com **2,24:1** (2,29:1 no editor CodeMirror) e comentários (`tok-comment`) com **3,67:1** nos blocos de código. Números de linha são decorativos (`aria-hidden`), mas os comentários são conteúdo. Correção: subir o token dos comentários para ≥ 4,5:1.

<a id="s-20"></a>
### S-20 · P3 · Painel de código abre num formato sem implementação

Holofote e Desfoque progressivo são animações em CSS sem versão HTML: o painel abre na aba HTML com "Sem implementação em HTML" e o código só aparece clicando em React. O mesmo acontece em qualquer peça depois que a pessoa escolhe HTML em outra página (a escolha acompanha a navegação): Aparecer subindo abre em HTML, sem código. Correção: quando o formato preferido não existir na peça, abrir no formato que existe.

<a id="s-21"></a>
### S-21 · P3 · Filtros substituem a entrada do histórico do navegador

Trocar de categoria em Componentes, Kit HTML ou Animações reescreve o endereço (`replace`): Voltar sai da lista em vez de voltar ao filtro anterior. Pode ser escolha de projeto; registrado porque o pedido da auditoria incluía voltar e avançar. Endereço com categoria inexistente (`?category=nao-existe`) mostra a lista vazia sem dizer que a categoria não existe.

<a id="s-22"></a>
### S-22 · P3 · Nome acessível sem o texto visível

axe `label-content-name-mismatch` (WCAG 2.5.3): botões cujo `aria-label` não contém o texto visível, o que atrapalha quem usa comando de voz. Barra de ações em lote ("Limpar seleção" com o texto visível "Esc"), Menu lateral (seletor de espaço de trabalho), as telas Calendário do mês (22 dias) e Estrutura de aplicativo, as animações Pilha de cartões, Cartão que vira, Cartões em leque e Cursor que gruda nos itens, e no Kit: Seletor de data, Intervalo de datas, Telefone com país e Envio de arquivos.

<a id="s-23"></a>
### S-23 · P3 · "Copiar CSS" do inspetor usa só a tag como seletor

Editar a margem de um elemento do Cartão e clicar em "Copiar CSS" copia `div { margin-top: 24px; }`. Colado num projeto, afeta toda `div`. Correção: gerar um seletor do caminho (classes do elemento) ou um comentário dizendo qual elemento é.

<a id="s-24"></a>
### S-24 · P3 · Página inicial com conteúdo 2 a 6 px mais largo que a tela

Abrindo `/` num celular de 360 px: `scrollWidth` 362 (os blocos "Encontre, Teste, Copie" ainda não revelados). Depois de reduzir a janela de 1440 para 375 px: 381 px. Não houve rolagem lateral visível no Chrome (`scrollX` continuou 0) e a carga direta em 375 px dá 375. Registrado para conferir no Safari do iPhone, que costuma deixar arrastar para o lado nesses casos.

## 4. Diagnóstico individual

### Critério do resultado

| Resultado | Quando |
| --- | --- |
| 🟢 Aprovado | Todas as suítes do tipo rodaram na peça e nenhum problema confirmado é dela |
| 🟡 Com ressalvas | Só problemas P2 ou P3 na peça |
| 🔴 Reprovado | Algum problema P0 ou P1 na peça |
| ⚪ Inconclusivo | Alguma suíte obrigatória não pôde rodar na peça |

Os problemas do "esqueleto" do app (menu lateral, painel de código, histórico, tokens do app) estão na seção 3 e não rebaixam cada peça, porque aparecem em todas igualmente; quando um problema sistêmico aparece **dentro** da prévia de uma peça (ex.: contraste no tema claro), ele entra na linha da peça. A coluna "Problemas" leva aos cartões das seções 3 e 4.6, que trazem categoria, resolução, passos, evidência, gravidade e correção.

A coluna "Exportação" é o resultado do `check:exports` completo desta auditoria (✓ aprovado, — sem implementação naquele formato, com o motivo exibido na página).

### 4.1 Componentes React (79)

| Elemento | Categoria | Resultado | Problemas | Exportação React / HTML | Testes executados |
| --- | --- | --- | --- | --- | --- |
| Botão `button` | Botões | 🟡 Com ressalvas | [C-05](#c-05) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 8 controles, 11 variações/estados, 1 clique na prévia, teclado; verificação por controle (8) |
| Botão de copiar `copy-button` | Botões | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 2 variações/estados, 1 clique na prévia, teclado; verificação por controle (4) |
| Alternador e barra de ferramentas `toggle-group` | Botões | 🟡 Com ressalvas | [C-01](#c-01) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 2 controles, 2 variações/estados, 7 cliques na prévia, teclado; verificação por controle (2); APG: toolbar |
| Grupo de botões `button-group` | Botões | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 6 controles, 7 variações/estados, 3 cliques na prévia, teclado; verificação por controle (6) |
| Botão com mais ações `split-button` | Botões | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 5 controles, 7 variações/estados, 2 cliques na prévia, teclado; verificação por controle (5); APG: menubutton |
| Campo de texto `text-field` | Campos | 🟡 Com ressalvas | [C-02](#c-02) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 11 controles, 9 variações/estados, 1 clique na prévia, teclado; verificação por controle (11) |
| Código de verificação `otp-input` | Campos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 3 variações/estados, 6 cliques na prévia, teclado; verificação por controle (5) |
| Campo numérico `number-field` | Campos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 3 variações/estados, 3 cliques na prévia, teclado; verificação por controle (6) |
| Campo de senha `password-field` | Campos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 2 controles, 2 variações/estados, 2 cliques na prévia, teclado; verificação por controle (2) |
| Campo de dinheiro `money-input` | Campos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 2 variações/estados, 2 cliques na prévia, teclado; verificação por controle (3) |
| Controle deslizante `slider` | Campos | 🟡 Com ressalvas | [C-01](#c-01) P2, [C-05](#c-05) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 2 variações/estados, 1 clique na prévia, teclado; verificação por controle (4); APG: slider |
| Envio de arquivos `dropzone` | Campos | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 2 variações/estados, 1 clique na prévia, teclado; verificação por controle (3) |
| Campo com máscara `mask-input` | Campos | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular, axe; 6 controles, 9 variações/estados, 1 clique na prévia, teclado; verificação por controle (6) |
| Campo com complementos `input-group` | Campos | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 8 variações/estados, 1 clique na prévia, teclado; verificação por controle (4) |
| Texto editável `editable` | Campos | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 7 variações/estados, 1 clique na prévia, teclado; verificação por controle (8) |
| Avaliação `rating` | Campos | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 9 controles, 9 variações/estados, 5 cliques na prévia, teclado; verificação por controle (9); APG: radiogroup |
| Seletor de cor `color-picker` | Campos | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 5 controles, 5 variações/estados, 13 cliques na prévia, teclado; verificação por controle (5); APG: slider |
| Campo de mensagem para IA `prompt-input` | Campos | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 7 variações/estados, 3 cliques na prévia, teclado; verificação por controle (8) |
| Seletor de data `date-picker` | Datas | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (7); APG: dialogtrigger |
| Campo de hora `time-field` | Datas | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 7 controles, 8 variações/estados, 3 cliques na prévia, teclado; verificação por controle (7) |
| Barra de alterações não salvas `save-bar` | Padrões de formulário | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 3 variações/estados, 4 cliques na prévia, teclado; verificação por controle (3); APG: selectlike, switches |
| Lista de opções `select` | Listas de opções | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 4 variações/estados, 1 clique na prévia, teclado; verificação por controle (7); APG: selectlike |
| Busca com lista `combobox` | Listas de opções | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 3 variações/estados, 2 cliques na prévia, teclado; verificação por controle (4); APG: comboinput |
| Campo de etiquetas e pessoas `tag-input` | Listas de opções | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 2 variações/estados, 2 cliques na prévia, teclado; verificação por controle (3); APG: comboinput |
| Caixa de seleção `checkbox` | Caixas de seleção | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 3 variações/estados, 1 clique na prévia, teclado; verificação por controle (6); APG: switches |
| Grupo de caixas de seleção `checkbox-group` | Caixas de seleção | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 7 controles, 8 variações/estados, 5 cliques na prévia, teclado; verificação por controle (7); APG: switches |
| Botões de opção `radio-group` | Botões de opção | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 3 variações/estados, 3 cliques na prévia, teclado; verificação por controle (4); APG: radiogroup |
| Controle segmentado `segmented-control` | Botões de opção | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 4 variações/estados, 4 cliques na prévia, teclado; verificação por controle (5); APG: radiogroup |
| Escolha em cartões `choice-cards` | Botões de opção | 🟡 Com ressalvas | [C-10](#c-10) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 3 variações/estados, 3 cliques na prévia, teclado; verificação por controle (3); APG: radiogroup |
| Interruptor `switch` | Interruptores | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (6); APG: switches |
| Selo de status `status-badge` | Selos e avatares | 🟡 Com ressalvas | [C-05](#c-05) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 8 variações/estados, 0 cliques na prévia, teclado; verificação por controle (6) |
| Avatar `avatar` | Selos e avatares | 🟡 Com ressalvas | [C-09](#c-09) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 9 variações/estados, 0 cliques na prévia, teclado; verificação por controle (7) |
| Teclas de atalho `kbd` | Selos e avatares | 🟡 Com ressalvas | [S-17](#s-17) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 5 variações/estados, 0 cliques na prévia, teclado; verificação por controle (6) |
| Alerta `alert` | Alertas | 🟡 Com ressalvas | [C-07](#c-07) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 7 variações/estados, 3 cliques na prévia, teclado; verificação por controle (7) |
| Faixas de aviso em fila `banner-queue` | Alertas | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 0 controles, 0 variações/estados, 4 cliques na prévia, teclado |
| Cartão `card` | Cartões | 🟡 Com ressalvas | [S-17](#s-17) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 6 variações/estados, 2 cliques na prévia, teclado; verificação por controle (4) |
| Cartão de indicador `stat-card` | Cartões | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-17](#s-17) P3, [C-02](#c-02) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 10 controles, 8 variações/estados, 0 cliques na prévia, teclado; verificação por controle (10) |
| Diálogo `dialog` | Janelas | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 3 variações/estados, 1 clique na prévia, teclado; verificação por controle (5); APG: dialogtrigger |
| Confirmar e alertar `confirm` | Janelas | 🔴 Reprovado | [C-03](#c-03) P1, [C-07](#c-07) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (5); APG: dialogtrigger |
| Painel lateral `drawer` | Painéis laterais | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 4 variações/estados, 1 clique na prévia, teclado; verificação por controle (5); APG: dialogtrigger |
| Dica `tooltip` | Dicas | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 4 variações/estados, 4 cliques na prévia, teclado; verificação por controle (5); APG: toolbar |
| Balão `popover` | Balões | 🟡 Com ressalvas | [C-06](#c-06) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 3 variações/estados, 1 clique na prévia, teclado; verificação por controle (4); APG: dialogtrigger |
| Cartão de prévia `hover-card` | Balões | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 2 controles, 2 variações/estados, 1 clique na prévia, teclado; verificação por controle (2) |
| Tour guiado `guided-tour` | Balões | 🟡 Com ressalvas | [C-07](#c-07) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 0 controles, 0 variações/estados, 1 clique na prévia, teclado |
| Central de notificações `notification-center` | Balões | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 3 controles, 6 variações/estados, 1 clique na prévia, teclado; verificação por controle (3); APG: dialogtrigger |
| Aviso rápido `toast` | Avisos rápidos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 8 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (8) |
| Tabela de dados `data-table` | Tabelas | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 5 variações/estados, 23 cliques na prévia, teclado; verificação por controle (7); APG: menubutton, switches |
| Barra de ações em lote `action-bar` | Tabelas | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 6 variações/estados, 15 cliques na prévia, teclado; verificação por controle (4); APG: switches, toolbar |
| Abas `tabs` | Abas | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 4 variações/estados, 5 cliques na prévia, teclado; verificação por controle (6); APG: tablist |
| Acordeão `accordion` | Acordeões | 🟡 Com ressalvas | [S-17](#s-17) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 3 controles, 3 variações/estados, 3 cliques na prévia, teclado; verificação por controle (3); APG: accordion |
| Menu suspenso `dropdown-menu` | Menus suspensos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 3 variações/estados, 1 clique na prévia, teclado; verificação por controle (5); APG: menubutton |
| Menu de contexto `context-menu` | Menus suspensos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 1 controles, 2 variações/estados, 1 clique na prévia, teclado; verificação por controle (1) |
| Trilha e paginação `breadcrumbs-pagination` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 2 variações/estados, 11 cliques na prévia, teclado; verificação por controle (4) |
| Etapas `stepper` | Navegação | 🟡 Com ressalvas | [C-07](#c-07) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 4 variações/estados, 3 cliques na prévia, teclado; verificação por controle (5) |
| Linha do tempo `timeline` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 1 controles, 3 variações/estados, 0 cliques na prévia, teclado; verificação por controle (1) |
| Menu lateral `sidebar` | Navegação | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-16](#s-16) P3, [S-22](#s-22) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 4 variações/estados, 13 cliques na prévia, teclado; verificação por controle (6); APG: accordion |
| Menu de navegação `navigation-menu` | Navegação | 🟡 Com ressalvas | [C-08](#c-08) P2 | ✓ / — | varredura 8 larguras + celular, axe; 7 controles, 4 variações/estados, 2 cliques na prévia, teclado; verificação por controle (7) |
| Índice da página `table-of-contents` | Navegação | 🟡 Com ressalvas | [C-05](#c-05) P3 | ✓ / — | varredura 8 larguras + celular, axe; 5 controles, 5 variações/estados, 11 cliques na prévia, teclado; verificação por controle (5) |
| Indicador de carregamento `spinner` | Carregamento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 5 controles, 5 variações/estados, 0 cliques na prévia, teclado; verificação por controle (5) |
| Barra de progresso `progress` | Carregamento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 8 controles, 4 variações/estados, 0 cliques na prévia, teclado; verificação por controle (8) |
| Progresso circular `progress-ring` | Carregamento | 🟡 Com ressalvas | [S-10](#s-10) P2, [C-02](#c-02) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 9 controles, 9 variações/estados, 0 cliques na prévia, teclado; verificação por controle (9) |
| Esqueleto de carregamento `skeleton` | Esqueletos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (4) |
| Estado vazio `empty-state` | Estados vazios | 🟡 Com ressalvas | [S-17](#s-17) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 4 controles, 5 variações/estados, 2 cliques na prévia, teclado; verificação por controle (4) |
| Gráfico de barras `bar-chart` | Gráficos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 3 variações/estados, 2 cliques na prévia, teclado; verificação por controle (7) |
| Gráfico de linha e área `line-chart` | Gráficos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; 6 controles, 3 variações/estados, 2 cliques na prévia, teclado; verificação por controle (6) |
| Gráfico de rosca `donut-chart` | Gráficos | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 5 variações/estados, 7 cliques na prévia, teclado; verificação por controle (8) |
| Gráfico de radar `radar-chart` | Gráficos | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 4 variações/estados, 10 cliques na prévia, teclado; verificação por controle (8) |
| Mapa de calor de atividade `activity-heatmap` | Gráficos | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 5 variações/estados, 8 cliques na prévia, teclado; verificação por controle (4); APG: grid |
| Globo interativo `globe` | Gráficos | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; 6 controles, 6 variações/estados, 1 clique na prévia, teclado; verificação por controle (6) |
| Árvore de itens `tree-view` | Exibição de dados | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 4 variações/estados, 1 clique na prévia, teclado; verificação por controle (4); APG: tree |
| Lista de dados `data-list` | Exibição de dados | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-17](#s-17) P3 | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 4 variações/estados, 3 cliques na prévia, teclado; verificação por controle (8) |
| Bloco de código `code-block` | Exibição de dados | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular, axe; 6 controles, 5 variações/estados, 5 cliques na prévia, teclado; verificação por controle (6); APG: tablist |
| Quadro Kanban `kanban` | Exibição de dados | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-10](#s-10) P2, [S-17](#s-17) P3 | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 4 variações/estados, 18 cliques na prévia, teclado; verificação por controle (4) |
| Carrossel `carousel` | Exibição de dados | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-17](#s-17) P3, [C-09](#c-09) P3 | ✓ / ✓ | varredura 8 larguras + celular, axe; 7 controles, 5 variações/estados, 13 cliques na prévia, teclado; verificação por controle (7) |
| Comparação antes e depois `compare-slider` | Mídia | 🟡 Com ressalvas | [S-10](#s-10) P2, [C-01](#c-01) P2 | ✓ / — | varredura 8 larguras + celular, axe; 9 controles, 8 variações/estados, 1 clique na prévia, teclado; verificação por controle (9); APG: slider |
| Galeria em sanfona `image-accordion` | Mídia | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 5 controles, 6 variações/estados, 6 cliques na prévia, teclado; verificação por controle (5); APG: accordion |
| Painéis redimensionáveis `resizable` | Estrutura | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular, axe; 5 controles, 4 variações/estados, 2 cliques na prévia, teclado; verificação por controle (5) |
| Área de rolagem `scroll-area` | Estrutura | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; 4 controles, 5 variações/estados, 1 clique na prévia, teclado; verificação por controle (4) |
| Moldura de dispositivo `device-frame` | Estrutura | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular, axe; 8 controles, 5 variações/estados, 7 cliques na prévia, teclado; verificação por controle (8) |

### 4.2 Kit HTML, Orthos UI (85)

| Elemento | Categoria | Resultado | Problemas | Exportação React / HTML | Testes executados |
| --- | --- | --- | --- | --- | --- |
| Botão `button` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 8 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Botão magnético `magnetic` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Selo e tecla `badge` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Avatar `avatar` | Fundamentos | 🟡 Com ressalvas | [K-05](#k-05) P3 | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Dica `tooltip` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Alternador e barra de ferramentas `toggle` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 13 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: radiogroup, toolbar |
| Ícones que se transformam `morph-icons` | Fundamentos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 12 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Campo de texto `input` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Validação de formulário `form` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: switches |
| Código de verificação `otp` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Caixa de seleção, rádio e interruptor `choice` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 6 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Controle deslizante `slider` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: slider |
| Controle segmentado `segmented` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Busca com lista `combobox` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: comboinput |
| Seletor de data `datepicker` | Formulários | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Envio de arquivos `dropzone` | Formulários | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Paleta de cores 3D `palette` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 20 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: radiogroup |
| Lista de opções `select` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: selectlike |
| Campo numérico `number` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 6 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Seletor de pessoas e tags `people` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 6 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: comboinput |
| Intervalo de datas `daterange` | Formulários | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Alterações não salvas `dirty` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: switches |
| Campo de dinheiro `money` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Telefone com país `phone` | Formulários | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Campo de senha `password` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 7 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Campo copiável `copyfield` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Escolha em cartões `choice-cards` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: radiogroup |
| Editor com IA `ai-editor` | Formulários | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Abas `tabs` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 7 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: tablist |
| Menu lateral `sidebar` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 7 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Menu suspenso `menu` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: menubutton |
| Paleta de comandos `command` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Trilha e paginação `breadcrumb` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 8 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Etapas `stepper` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Acordeão `accordion` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: accordion |
| Menu de contexto e barra de menus `contextmenu` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: menubutton |
| Abas com rolagem `tabs-many` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 12 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: tablist |
| Tour de apresentação `tour` | Navegação | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Aviso rápido `toast` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Alerta e faixa `alert` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Diálogo e confirmação `dialog` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Painel lateral `sheet` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Progresso e carregamento `progress` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Esqueleto automático `skeleton` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 17 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: switches |
| Estado vazio `empty` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Balão e cartão de prévia `popover` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Páginas de erro e resultado `result` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 15 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Carregamento com logo `logo-loader` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 9 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Faixas de aviso em fila `banners` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Diálogo no celular `sheet-mobile` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: dialogtrigger |
| Confirmar e alertar `confirm` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: switches |
| Carregamento com quatro pontos `orbit` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Espera longa `wait-long` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Sincronizando `sync` | Feedback | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Tabela de dados `table` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 17 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: selectlike, switches |
| Cartões de indicadores `stats` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 13 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Gráficos: área, barras e meta `charts` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: accordion |
| Cartão e cartão recolhível `collapsible` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 3 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: accordion |
| Tabela em cartões `table-stack` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 8 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Linha do tempo `timeline` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Conversa `chat` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Carrossel `carousel` | Dados | 🟡 Com ressalvas | [K-04](#k-04) P3 | ✓ / ✓ | varredura 8 larguras + celular; 16 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Galeria e visualizador `gallery` | Dados | 🟡 Com ressalvas | [K-01](#k-01) P2 | ✓ / ✓ | varredura 8 larguras + celular; 19 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Carrossel de imagens `carousel-images` | Dados | 🟡 Com ressalvas | [K-03](#k-03) P2, [K-04](#k-04) P3 | ✓ / ✓ | varredura 8 larguras + celular; 9 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Destaque com fotos `hero` | Dados | 🟡 Com ressalvas | [K-04](#k-04) P3 | ✓ / ✓ | varredura 8 larguras + celular; 7 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Coverflow 3D `coverflow` | Dados | 🟡 Com ressalvas | [K-04](#k-04) P3 | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Conversa em sequência `conversation` | Dados | 🟡 Com ressalvas | [K-05](#k-05) P3 | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Player de vídeo `video` | Dados | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 13 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba (interrompido: ver nota); APG: slider |
| Texto animado por palavra `text-effect` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Brilho e embaralhamento de texto `text-shimmer` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Faixa rolante `marquee` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Cartão com inclinação 3D `tilt` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Cartão que vira `flip-card` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Faixa rolante 3D `marquee3d` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Grade retrô em perspectiva `retro-grid` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 1 clique no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Nuvem em esfera 3D `sphere` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Anel 3D `ring3d` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 4 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Palavras que viram em 3D `flip-words` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 0 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Revelar ao rolar `reveal` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Fundo com gradiente animado `aurora` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 2 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Imagem em pontos `halftone` | Movimento | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 5 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Painel de controle `tpl-dashboard` | Modelos | 🟡 Com ressalvas | [K-02](#k-02) P2 | ✓ / ✓ | varredura 8 larguras + celular; 22 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Tela de entrada `tpl-login` | Modelos | 🟡 Com ressalvas | [K-02](#k-02) P2 | ✓ / ✓ | varredura 8 larguras + celular; 11 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Pagamento `tpl-checkout` | Modelos | 🟡 Com ressalvas | [K-02](#k-02) P2 | ✓ / ✓ | varredura 8 larguras + celular; 16 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba |
| Página de preços `tpl-pricing` | Modelos | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; 13 cliques no iframe, axe escuro/claro, temas, larguras, Reiniciar, Nova aba; APG: accordion |

### 4.3 Animações (63)

| Elemento | Categoria | Resultado | Problemas | Exportação React / HTML | Testes executados |
| --- | --- | --- | --- | --- | --- |
| Aparecer subindo `fade-up` | Entrada | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Ampliar e focar `scale-in` | Entrada | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Deslizar pela borda `slide-in` | Entrada | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 6 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Lista em cascata `stagger-list` | Entrada | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Desaparecer `fade-out` | Saída | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Sumir e fechar o espaço `collapse-remove` | Saída | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 3 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Deslizar para dispensar `swipe-dismiss` | Saída | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 3 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Elevar ao passar o mouse `hover-lift` | Ao passar o mouse | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Botão magnético `magnetic-button` | Ao passar o mouse | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho hover, 1 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Holofote que segue o cursor `spotlight` | Ao passar o mouse | 🟡 Com ressalvas | [S-11](#s-11) P2, [S-20](#s-20) P3 | — / — | varredura 8 larguras + celular, axe; gatilho hover, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Sublinhado que cresce `underline-grow` | Ao passar o mouse | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; gatilho hover, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Dock com ampliação `dock-magnify` | Ao passar o mouse | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Grade de pontos que reage ao cursor `dot-grid` | Ao passar o mouse | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cursor que gruda nos itens `sticky-cursor` | Ao passar o mouse | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Lupa sobre a foto `magnifier-lens` | Ao passar o mouse | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Encolher ao pressionar `press-scale` | Ao clicar | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-11](#s-11) P2 | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Onda a partir do clique `ripple` | Ao clicar | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Explosão de curtida `like-burst` | Ao clicar | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; gatilho press, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Troca de tema com revelação circular `theme-reveal` | Ao clicar | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Confete ao clicar `confetti-burst` | Ao clicar | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 6 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Faísca ao clicar `click-spark` | Ao clicar | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 6 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Pilha de cartões `card-stack` | Ao clicar | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 6 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Botão com estados `stateful-button` | Ao clicar | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 5 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Segurar para confirmar `hold-to-confirm` | Ao clicar | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 2 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Onda de pontos `dots-wave` | Carregamento | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-11](#s-11) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Brilho no esqueleto `skeleton-shimmer` | Carregamento | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-11](#s-11) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 3 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Indicador do estilete `stylus-loader` | Carregamento | 🟡 Com ressalvas | [S-10](#s-10) P2, [S-11](#s-11) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 3 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Troca de página com direção `directional-page` | Troca de página | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cartão que se expande `shared-element` | Troca de página | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Palavras que surgem `word-reveal` | Texto | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Máquina de escrever `typewriter` | Texto | 🟡 Com ressalvas | [S-11](#s-11) P2, [A-04](#a-04) P3 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 2 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Texto embaralhado `text-scramble` | Texto | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Brilho no texto `text-shimmer` | Texto | 🟡 Com ressalvas | [S-11](#s-11) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Palavras que giram em 3D `flip-words` | Texto | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Contagem crescente `number-counter` | Texto | 🟡 Com ressalvas | [A-03](#a-03) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Marca-texto desenhado `highlighter-draw` | Texto | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Número deslizante `number-roll` | Texto | 🟡 Com ressalvas | [S-10](#s-10) P2 | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 6 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Letras que reagem ao cursor `reactive-letters` | Texto | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 3 ajustes × código, recorte 1440/360, fps 59, movimento reduzido |
| Revelar ao rolar `scroll-reveal` | Rolagem | 🟡 Com ressalvas | [S-04](#s-04) P2 | — / — | varredura 8 larguras + celular, axe; gatilho scroll, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Progresso da rolagem `scroll-progress` | Rolagem | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; gatilho scroll, 2 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Desfoque progressivo na borda `progressive-blur` | Rolagem | 🟡 Com ressalvas | [S-20](#s-20) P3 | — / — | varredura 8 larguras + celular, axe; gatilho scroll, 6 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Texto revelado pela rolagem `scroll-text-reveal` | Rolagem | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho scroll, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Marca de seleção desenhada `check-draw` | Microinterações | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Troca de ícone `icon-swap` | Microinterações | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 3 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Ícone de menu que vira X `morph-menu` | Microinterações | 🟢 Aprovado | — | — / — | varredura 8 larguras + celular, axe; gatilho press, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Salto do contador `badge-bump` | Microinterações | 🟡 Com ressalvas | [S-11](#s-11) P2 | — / — | varredura 8 larguras + celular, axe; gatilho press, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cartão inclinável em 3D `tilt-3d` | 3D e profundidade | 🟡 Com ressalvas | [A-01](#a-01) P2 | — / — | varredura 8 larguras + celular, axe; gatilho hover, 2 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cartão que vira `flip-card` | 3D e profundidade | 🟡 Com ressalvas | [S-22](#s-22) P3 | — / — | varredura 8 larguras + celular, axe; gatilho press, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cartão holográfico `holo-card` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Carrossel em anel 3D `ring-carousel` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho drag, 8 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Cubo 3D de fotos `cube-3d` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho drag, 7 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Paralaxe em camadas `depth-parallax` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 2 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Página que vira `page-turn` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho drag, 5 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Esfera de etiquetas `tag-sphere` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 3 ajustes × código, recorte 1440/360, fps 59, movimento reduzido |
| Cartões em leque `fan-cards` | 3D e profundidade | 🟡 Com ressalvas | [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular, axe; gatilho hover, 6 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Botão com profundidade `button-3d` | 3D e profundidade | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; gatilho press, 6 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |
| Letreiro rolante `marquee` | Fundos e ambiente | 🟡 Com ressalvas | [S-11](#s-11) P2, [A-02](#a-02) P2, [A-03](#a-03) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 5 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Fundo aurora `aurora` | Fundos e ambiente | 🟡 Com ressalvas | [S-11](#s-11) P2, [A-02](#a-02) P2, [A-03](#a-03) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Grade retrô em perspectiva `retro-grid` | Fundos e ambiente | 🟡 Com ressalvas | [S-11](#s-11) P2, [A-03](#a-03) P2 | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Grade cintilante `flickering-grid` | Fundos e ambiente | 🟡 Com ressalvas | [S-11](#s-11) P2, [A-03](#a-03) P2 | — / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Luz que corre pela borda `border-beam` | Fundos e ambiente | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 5 ajustes × código, recorte 1440/360, fps 60, movimento reduzido |
| Partículas brilhantes `sparkles-text` | Fundos e ambiente | 🟡 Com ressalvas | [S-11](#s-11) P2 | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 5 ajustes × código, recorte 1440/360, fps 59, movimento reduzido |
| Feixe animado entre etapas `animated-beam` | Fundos e ambiente | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular, axe; reproduzir/pausar/reiniciar, 4 ajustes × código, recorte 1440/360, fps 61, movimento reduzido |

### 4.4 Modelos de tela (25)

| Elemento | Categoria | Resultado | Problemas | Exportação React / HTML | Testes executados |
| --- | --- | --- | --- | --- | --- |
| Estrutura de aplicativo `app-shell` | Estrutura de aplicativo | 🟡 Com ressalvas | [S-16](#s-16) P3, [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 11 cliques, axe escuro/claro |
| Lista e detalhe `master-detail` | Lista e detalhe | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 16 cliques, axe escuro/claro |
| Painel de visão geral `dashboard-overview` | Painéis | 🟡 Com ressalvas | [S-04](#s-04) P2, [L-01](#l-01) P2, [S-16](#s-16) P3 | ✓ / ✓ | varredura 8 larguras + celular; molduras 1280/768/375, 1 clique, axe escuro/claro |
| Página de configurações `settings` | Configurações | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 9 cliques, axe escuro/claro |
| Gestão de usuários `user-management` | Usuários | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 21 cliques, axe escuro/claro |
| Formulário em etapas `multi-step-form` | Formulários | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 4 cliques, axe escuro/claro |
| Entrada em tela dividida `auth-split` | Entrada e cadastro | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; molduras 1280/768/375, 3 cliques, axe escuro/claro |
| Tabela de gestão `admin-table` | Tabelas administrativas | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 30 cliques, axe escuro/claro |
| Funções e permissões `permissions-matrix` | Permissões | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 19 cliques, axe escuro/claro |
| Lista de primeiros passos `onboarding-checklist` | Primeiros passos | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 4 cliques, axe escuro/claro |
| Página de perfil `profile` | Perfil | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 5 cliques, axe escuro/claro |
| Relatório de análise `analytics-report` | Análises | 🟡 Com ressalvas | [S-04](#s-04) P2, [L-02](#l-02) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 3 cliques, axe escuro/claro |
| Finalizar compra `checkout` | Loja | 🟢 Aprovado | — | ✓ / ✓ | varredura 8 larguras + celular; molduras 1280/768/375, 9 cliques, axe escuro/claro |
| Preços `pricing` | Loja | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / ✓ | varredura 8 larguras + celular; molduras 1280/768/375, 9 cliques, axe escuro/claro |
| Página de produto `product-page` | Loja | 🟡 Com ressalvas | [S-16](#s-16) P3 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 36 cliques, axe escuro/claro |
| Histórico de pedidos `order-history` | Loja | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 23 cliques, axe escuro/claro |
| Páginas de erro `error-pages` | Estados da tela | 🟡 Com ressalvas | [S-16](#s-16) P3 | ✓ / ✓ | varredura 8 larguras + celular; molduras 1280/768/375, 8 cliques, axe escuro/claro |
| Página de apresentação `landing-page` | Marketing | 🟡 Com ressalvas | [S-16](#s-16) P3 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 18 cliques, axe escuro/claro |
| Grade bento `bento-grid` | Marketing | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 9 cliques, axe escuro/claro |
| Depoimentos `testimonials` | Marketing | 🟢 Aprovado | — | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 6 cliques, axe escuro/claro |
| Calendário do mês `month-calendar` | Produtividade | 🟡 Com ressalvas | [S-04](#s-04) P2, [S-16](#s-16) P3, [S-22](#s-22) P3 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 43 cliques, axe escuro/claro |
| Quadro de tarefas `task-board` | Produtividade | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 25 cliques, axe escuro/claro |
| Caixa de entrada `helpdesk-inbox` | Atendimento | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 27 cliques, axe escuro/claro |
| Cancelar assinatura `cancel-subscription` | Conta e assinatura | 🟡 Com ressalvas | [S-04](#s-04) P2 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 8 cliques, axe escuro/claro |
| Agendamento `booking` | Agendamento | 🟡 Com ressalvas | [S-04](#s-04) P2, [L-03](#l-03) P3 | ✓ / — | varredura 8 larguras + celular; molduras 1280/768/375, 9 cliques, axe escuro/claro |

### 4.5 Guias (3)

| Elemento | Categoria | Resultado | Problemas | Exportação React / HTML | Testes executados |
| --- | --- | --- | --- | --- | --- |
| Como levar uma peça para o seu projeto `use-in-project` | Guias | 🔴 Reprovado | [S-09](#s-09) P1, [S-15](#s-15) P3, [S-19](#s-19) P3 | n/a | varredura 8 larguras + celular; 10 links, 9 cliques, axe |
| Hierarquia de mensagens `feedback-hierarchy` | Guias | 🟢 Aprovado | — | n/a | varredura 8 larguras + celular; 8 links, 7 cliques, axe |
| Os quatro estados dos dados `data-states` | Guias | 🟡 Com ressalvas | [S-04](#s-04) P2 | n/a | varredura 8 larguras + celular; 5 links, 6 cliques, axe |

### 4.6 Controles da Área de testes, um por um

Para cada um dos 421 controles dos 79 componentes: página nova da Área de testes, valor alterado pelo próprio painel (texto de 140 caracteres que termina numa palavra longa sem espaço, outra opção, outro valor), espera até o código parar de mudar (ele é montado com atraso de 180 ms), comparação da prévia e do "Como usar", e o link `?props=` recarregado para conferir se a configuração volta igual (código e painel). Os controles sem mudança visível em repouso foram conferidos fazendo a interação seguinte do componente (abrir, passar o mouse, digitar, clicar duas vezes), com e sem a mudança.

| Resultado | Controles | Leitura |
| --- | --- | --- |
| Mudam a prévia e o código | 288 | ✅ |
| Mudam o código; a prévia muda só na interação seguinte (validação, lado do balão, atraso da dica, idioma do calendário…) | 51 | ✅ comportamento, não aparência |
| Mudam a prévia e não o código | 59 | 55 escolhem dados de exemplo da demo (esperado); 4 são propriedades reais em 3 componentes ([C-01](#c-01)) |
| Sem mudança em repouso | 23 | 9 mudam ao abrir ou interagir (Seletor de data, Barra de salvar, Lista de opções, Painel lateral, Menu suspenso, Menu de contexto); 9 dependem de outro controle e o painel avisa (ex.: "Só no tipo Com carregamento") ou agem só depois de salvar ou confirmar; 3 no Menu de navegação só funcionam com prévia larga ([C-08](#c-08)); 2 dependem de outro controle sem aviso ([C-09](#c-09)) |
| Erros de console ao mudar | 0 | ✅ |
| Link `?props=` reabre igual | 420 de 421 | exceção em [C-10](#c-10) |
| Prévia passa do palco com texto longo | 4 | [C-05](#c-05) |

Variações e estados: os 372 chips aplicam as propriedades e ficam marcados (`aria-pressed`), sem erro; o único caso estranho são os nomes repetidos de [C-02](#c-02). "Voltar ao padrão" restaurou o código e o painel nos 79 componentes; a prévia remonta igual (a diferença de HTML medida em 45 deles é só de serialização entre a marcação do servidor e a do navegador, como `style="opacity:1"` × `style="opacity: 1;"`, conferido em 4).

### 4.7 Problemas de elementos específicos

<a id="c-03"></a>
#### C-03 · P1 · Confirmar e alertar: "Abrir no editor" falha

| | |
| --- | --- |
| Elemento | Confirmar e alertar (`component:confirm`) · Janelas |
| Resolução | Qualquer |
| Passos | Abrir `/components/confirm` → "Abrir no editor de código" (ou `/code?component=confirm`) com internet |
| Evidência | Console do editor: `Error: Não foi possível encontrar "../_shared/focus", importado em Dialog.tsx`. A prévia do editor fica em branco. O inspetor da skill `thoth-standards` acusa o mesmo: o `files` da definição não lista `components/_shared/focus.ts`, que `Dialog.tsx` importa. Captura: `editor-confirm.png` |
| Observação | No momento da auditoria, a árvore de trabalho tinha uma alteração não versionada, de outra sessão, acrescentando `focus.ts` aos `files` do Confirm. Ela não foi auditada (fora do commit `358eb34`) |
| Correção recomendada | Listar `components/_shared/focus.ts` em `files` (`src/catalog/components/confirm/definition.tsx`) e conferir com o inspetor os outros componentes que importam `Dialog` |
| Situação | ✅ **Corrigido** (alteração de outra sessão, mantida): o inspetor confirma a lista completa, e nenhum outro componente que importa `Dialog.tsx` deixa de listar `focus.ts`. Ver [seção 14](#14-correções-aplicadas) |

<a id="c-01"></a>
#### C-01 · P2 · "Como usar" ignora propriedades reais

| | |
| --- | --- |
| Elementos | Controle deslizante (`slider`) · Campos; Alternador e barra de ferramentas (`toggle-group`) · Botões; Comparação antes e depois (`compare-slider`) · Mídia |
| Passos | Na Área de testes, mudar o controle e ler "Como usar" (página nova por controle, esperando o código estabilizar) |
| Evidência | **Controle deslizante:** "Marcas" vem ligado e a prévia mostra "0%", "Padrão" e "100%", mas o código é `<Slider label=… value={value} onValueChange={setValue} step={5} format={…} />`, sem `marks` (nem `min`/`max`). **Alternador:** o `usage` da definição é um texto fixo (`usage: () => …`, com `iconOnly` sempre e sem `size`), então "Tamanho" e "Só ícones" nunca mudam o código. **Comparação:** com "Dois cliques voltam ao meio" desligado o `usage` gera `snapTo: null`, que o gerador de JSX omite; como o padrão do componente é `snapTo = 50` (`CompareSlider.tsx:123`), o código copiado volta a ter o duplo clique. Captura: `slider-marcas-sem-codigo.png` |
| Contexto | Dos 421 controles, 59 mudam a prévia e não o código: 55 deles só escolhem dados de exemplo da demo ("Conteúdo", "Exemplo", "Estado vazio", "Tela estreita"…), o que é esperado; estes 3 componentes são os casos reais |
| Correção recomendada | Passar `marks` no `usage` do slider (`src/catalog/components/number-field/definition.tsx`), gerar o `usage` do Alternador a partir de `p.size` e `p.iconOnly`, e escrever `snapTo={null}` explicitamente na Comparação |

<a id="c-08"></a>
#### C-08 · P2 · Menu de navegação: três controles sem efeito na Área de testes em 1440 px

| | |
| --- | --- |
| Elemento | Menu de navegação (`navigation-menu`) · Navegação |
| Resolução | Janela de 1440 px (prévia com o painel lateral da Área de testes) |
| Passos | `/playground/navigation-menu` em 1440 px: ligar "Descrições", "Ícones" ou "Cartão em destaque" e abrir o menu da prévia |
| Evidência | Em 1440 px a prévia fica no modo estreito (botão "Menu") e nenhum dos três muda nada, nem com o menu aberto. Em 1920 px a prévia mostra o menu de computador ("Produto") e os três funcionam. O painel não avisa a dependência |
| Correção recomendada | Descrição nos três controles ("Aparece no menu de computador, numa prévia larga") ou largura mínima de prévia para este componente |

<a id="c-09"></a>
#### C-09 · P3 · Controles que dependem de outro sem aviso

Carrossel: "Tempo em cada slide" só age com "Troca automática" ligada (padrão desligado). Avatar: "Máximo no grupo" só age no modo grupo. Os outros controles com dependência já dizem isso na descrição ("Só no tipo Com carregamento", "Só aparece em telas estreitas", "Vale só para o conteúdo Visualização"). Correção: a mesma frase nestes dois.

<a id="c-10"></a>
#### C-10 · P3 · O link não guarda "Colunas: 1" na Escolha em cartões

De 421 controles, 420 voltam iguais ao recarregar o endereço com `?props=`. A exceção: Escolha em cartões com "Colunas" = 1 (`?props={"columns":"1"}`): depois de recarregar, o código e o painel voltam ao padrão. Provável causa: `sanitizeProps` (`src/features/library/use-component-props.ts:8`) descarta o valor quando o tipo não bate com o do padrão.

<a id="c-07"></a>
#### C-07 · P2 · Exemplos executáveis com cores fora dos tokens

| | |
| --- | --- |
| Elementos | Alerta (`alert`), Confirmar e alertar (`confirm`), Tour guiado (`guided-tour`), Etapas (`stepper`) |
| Evidência | Os `App.tsx` de exemplo usam `bg-neutral-900` / `bg-red-600`, da paleta padrão do Tailwind, que o THOTH não gera. No Editor de código o elemento com `bg-neutral-900` do exemplo do Alerta sai com fundo `rgba(0, 0, 0, 0)`. No projeto exportado (Tailwind padrão) a cor aparece, então o exemplo muda de cara entre o editor e o `.zip` |
| Correção recomendada | Trocar por tokens (`bg-surface`, `bg-error`) nos exemplos de `sandbox-apps.ts` e dos lotes |

<a id="c-02"></a>
#### C-02 · P3 · Nomes repetidos entre variações e estados

Campo de texto ("Padrão"), Cartão de indicador ("Carregando") e Progresso circular ("Indeterminado") têm uma variação e um estado com o mesmo nome. Clicar em qualquer um aplica o primeiro e os dois chips ficam marcados (`aria-pressed="true"`) ao mesmo tempo. No Progresso circular as propriedades diferem (`example: 'upload'` só na variação), então o estado "Indeterminado" nunca é aplicado como está escrito. Correção: nomes únicos.

<a id="c-05"></a>
#### C-05 · P3 · Texto longo não quebra e passa do espaço

Com 140 caracteres no controle de texto da Área de testes, a prévia passa do palco em 4 componentes: Botão (868 px num palco de 802), Selo de status (823), unidade do Controle deslizante (999) e título do Índice da página (816). O Botão usa `whitespace-nowrap` de propósito; num contêiner estreito do projeto real, o texto vaza. Correção sugerida: `max-w-full` com `truncate` opcional ou quebra de linha nos rótulos.

<a id="c-06"></a>
#### C-06 · P3 · Balão: variação fora da faixa do controle

A variação "Sempre painel inferior" do Balão (`popover`) usa `sheetBelow: 4000`, fora da faixa do controle (0 a 1200). Depois de aplicar a variação, o controle mostra 1200 e mover um passo muda o comportamento. Achado do inspetor da skill, conferido na definição.

<a id="k-01"></a>
#### K-01 · P2 · Galeria e visualizador presa num iframe de 2000 px no celular

| | |
| --- | --- |
| Elemento | Galeria e visualizador (`kit:gallery`) · Dados |
| Resolução | 360, 375 e 390 px |
| Evidência | Conteúdo da demo com 4165 px (360) a 4485 px (390) de altura; o iframe para em 2000 px (`MAX_HEIGHT` em `src/features/kit/KitFrame.tsx:78`). Metade da galeria fica numa rolagem interna dentro da página, que no celular disputa o gesto com a rolagem da página. Captura: `kit-galeria-360-fim-do-iframe.png` |
| Correção recomendada | Subir o limite (ou removê-lo para itens `wide`) e usar `scrolling="no"` quando a altura acompanhar o conteúdo |

<a id="k-02"></a>
#### K-02 · P2 · Modelos do Kit presos no layout de celular depois de redimensionar

| | |
| --- | --- |
| Elementos | Painel de controle (`kit:tpl-dashboard`), Tela de entrada (`kit:tpl-login`), Pagamento (`kit:tpl-checkout`) · Modelos |
| Passos | Abrir em 1440 px, reduzir a janela para 360 px e voltar para 1440 px |
| Evidência | Painel de controle: altura do iframe 858 → 1921 → **1651** (recarregando: 858) e o modelo continua no layout estreito de celular, com a tabela virando cartões. Tela de entrada: 760 → 574 → **598** (recarregando: 760). Pagamento: 832 → 1408 → **1242**. Capturas: `kit-painel-antes.png`, `kit-painel-depois-de-redimensionar.png` |
| Correção recomendada | Conferir o script da demo dos modelos (troca automática para "Celular" quando o iframe estreita, sem voltar) e unidades de altura de viewport dentro do iframe que se alimentam da altura do próprio iframe |

<a id="k-03"></a>
#### K-03 · P2 · Carrossel de imagens: o foco se perde ao fechar o visualizador

| | |
| --- | --- |
| Elemento | Carrossel de imagens (`kit:carousel-images`) · Dados |
| Passos | Abrir "Imagem 1 de 6" (abre o visualizador), apertar Esc |
| Evidência | O foco entra no diálogo (bom) e o Esc fecha (bom), mas depois o foco fica no `body`, não volta ao botão da imagem. Quem usa teclado recomeça do topo da página |
| Correção recomendada | No `orthos.js` (projeto Orthos UI, depois `kit:import`), guardar o elemento que abriu e devolver o foco ao fechar |

<a id="k-04"></a>
#### K-04 · P3 · Carrosséis: trilho sem foco e papéis não permitidos

Carrossel e Carrossel de imagens: o trilho rolável não recebe foco (axe `scrollable-region-focusable`); Carrossel, Carrossel de imagens, Destaque com fotos e Coverflow 3D usam papéis não permitidos nos slides (`aria-allowed-role`, menor).

<a id="k-05"></a>
#### K-05 · P3 · Contraste no Avatar e na Conversa em sequência

Iniciais dos avatares empilhados 4,31 e 4,33:1; a bolha da mensagem "chegando" na Conversa em sequência 3,64:1, nos dois temas.

<a id="a-01"></a>
#### A-01 · P2 · Cartão inclinável em 3D: reflexo fora do código

| | |
| --- | --- |
| Elemento | Cartão inclinável em 3D (`animation:tilt-3d`) · Profundidade |
| Passos | Passar o mouse no cartão (o reflexo acompanha o cursor), mexer em "Reflexo" e ler o código |
| Evidência | O código (`src/catalog/animations/definitions/expressive.tsx:309`) só tem a inclinação: não há a camada do reflexo, e o parâmetro `glare` não é usado. Mudar "Reflexo" de 0,18 para 0,5 não muda nada no código. Captura: `tilt-3d-reflexo-sem-codigo.png` |
| Correção recomendada | Acrescentar a camada do reflexo ao código, usando `p.glare` |

<a id="a-02"></a>
#### A-02 · P2 · Letreiro rolante e Fundo aurora: duração padrão fora da faixa do controle

O padrão é 18000 ms (letreiro) e 14000 ms (aurora), mas o controle "Duração" vai de 50 a 3000 ms: ele aparece no máximo (3000) e um passo para a esquerda leva a 2990 ms, deixando o letreiro 6 vezes mais rápido. Não há como voltar ao padrão pelo controle, só por "Voltar ao padrão". Correção: faixa própria por animação (`controls.duration` com `max` adequado).

<a id="a-03"></a>
#### A-03 · P2 · "Repetir" sem efeito em 5 animações

**Contagem crescente** conta uma vez (1,2 s) e para no valor final mesmo com "Repetir" ligado; depois disso "Pausar" e "Reproduzir" não mudam nada na tela (comparação de pixels por 4 s). No sentido oposto, **Letreiro rolante** e **Fundo aurora** continuam se movendo com "Repetir" desligado, embora a dica diga "toca uma vez" (conferido por pixels depois de Reiniciar); **Grade retrô em perspectiva** e **Grade cintilante** têm a mesma assinatura sem `loop` no código da demo. Causa: as funções das demos não recebem `loop` (`sequences.tsx`, `Counter`; `ambient.tsx`, `Marquee`, `Aurora`, `RetroGrid`, `FlickeringGrid`). Correção: respeitar `loop` (Motion `repeat` / `animation-iteration-count`) ou esconder "Repetir" onde ele não se aplica.

<a id="a-04"></a>
#### A-04 · P3 · Máquina de escrever: cursor continua piscando pausado

Com "Pausar", o texto para, mas o cursor segue piscando (`animate-pulse`). Correção: pausar também o cursor, para "Pausar" parar todo o movimento.

<a id="l-01"></a>
#### L-01 · P2 · Painel de visão geral estoura a 375 px

| | |
| --- | --- |
| Elemento | Painel de visão geral (`layout:dashboard-overview`) · Painéis |
| Resolução | Moldura "Celular · 375 px" (e a página aberta em 360 a 390 px, que escolhe essa moldura sozinha) |
| Evidência | O conteúdo da tela mede 635 px dentro de 373 px: o cartão "Requisições" (gráfico) e "Publicações recentes" saem pela direita. A grade `grid gap-4 @4xl:grid-cols-[…]` não define colunas abaixo de `@4xl`, então a coluna implícita cresce até a largura mínima do gráfico. O inspetor também aponta que a tela não declara `@container`. Capturas: `tela-painel-375-atual.png` |
| Proposta (simulada) | `.grid > * { min-width: 0 }` injetado na cópia de testes: 635 → **373 px**, tudo cabe. Captura: `tela-painel-375-proposta-simulada.png` |
| Correção recomendada | `grid-cols-1` (ou `min-w-0` nos filhos) na grade e `@container` na raiz da tela |

<a id="l-02"></a>
#### L-02 · P2 · Relatório de análise estoura a 375 px

Mesmo defeito do L-01: 731 px de conteúdo em 373 px (gráfico "Visitantes"). Com `min-width: 0` simulado: 373 px. Capturas: `tela-relatorio-375-atual.png`, `tela-relatorio-375-proposta-simulada.png`.

<a id="l-03"></a>
#### L-03 · P3 · Agendamento: lista de definição inválida

axe `definition-list` e `dlitem` (8 nós): o `<dl>` tem filhos que não são `dt`/`dd` (ou `div` que os agrupe corretamente). Correção: agrupar cada par num `div` dentro do `dl`.

## 5. Navegação e mecanismos compartilhados

Testados como uma pessoa usaria, no build de produção, com teclado e mouse reais (Playwright), num perfil limpo do navegador.

| Mecanismo | Resultado | O que foi feito e o que aconteceu |
| --- | --- | --- |
| Busca global (Ctrl K, `/`) | ✅ | Abre com Ctrl K, com `/` e pelo botão do cabeçalho; o campo recebe o foco. "botao" (sem acento) acha 22 resultados, com "Botão" primeiro; "xyzqwv" mostra o estado vazio com sugestões; "diálogo" + ↓ + Enter abre a peça e fecha a busca; Esc fecha; fechar pelo botão devolve o foco ao botão "Buscar". |
| Busca na lista (`?q=`) | ✅ | Digitar "data" em Componentes filtra para 9 cartões e grava `?q=data`; "Limpar busca" volta à lista inteira. |
| Filtros de categoria | ✅ com observação ([S-21](#s-21)) | Componentes (28 categorias), Kit HTML (7 grupos) e Animações (11 categorias) filtram e gravam `?category=` / `?group=`. A troca de filtro **substitui** a entrada do histórico: o botão Voltar do navegador sai da lista em vez de voltar ao filtro anterior. Modelos de tela não têm filtro (25 itens, sem necessidade). |
| Ordenação | n/a | O catálogo não oferece ordenação (a ordem é por categoria, documentada em `src/catalog/index.ts`). Só Inspirações tem ordenação. |
| Endereço inválido | ✅ com observação | `/components?category=nao-existe&q=<script>` não executa nada (o texto é escapado), mas mostra a lista vazia sem dizer que a categoria não existe. |
| Favoritos | ✅ | "Favoritar" e a tecla `f` marcam; a página Favoritos lista; recarregar mantém; remover mostra o aviso "Removido dos favoritos". Corrida testada 18 vezes (tecla `f` de 0 a 600 ms depois de abrir a página): nenhum favorito perdido. |
| Histórico ("Vistos por último") | ❌ **P0** ([S-01](#s-01)) | Abrir uma animação, uma tela ou a Área de testes pelo endereço (link, aba nova, recarregar) **apaga o histórico salvo** e deixa só a peça atual. Navegando por cliques dentro do app, o histórico acumula certo. |
| Tema | ✅ | 10 trocas rápidas com `t` terminam no tema certo, com o iframe do Kit acompanhando; o tema persiste ao recarregar; 20 trocas seguidas numa página do Kit não acumulam nós nem ouvintes. |
| Atalhos | ✅ | `?` abre a lista e Esc fecha; `g c`, `g k`, `g a`, `g l`, `g u`, `g p`, `g f`, `g d` levam ao lugar certo; `j` / `k` vão para a próxima e a anterior; `[` recolhe o menu (248 → 60 px). Digitar "gk tf" num campo não dispara atalho nenhum. |
| Voltar e avançar (páginas) | ✅ | Próximo → Voltar → Avançar mantêm título e endereço; a prévia de Abas volta ao estado inicial depois de sair e voltar (esperado). |
| Voltar e avançar (Área de testes) | ❌ P2 ([S-02](#s-02)) | Abrir `/playground/button?props={"variant":"destructive","label":"Excluir tudo"}`, trocar de componente no seletor e apertar Voltar: a prévia volta com os valores padrão ("Criar projeto") e o endereço perde o `?props=`. |
| Inspetor (Área de testes) | ✅ com observação ([S-23](#s-23)) | "Inspecionar" abre a aba Elemento; clicar no Cartão seleciona `div.relative.rounded-xl` (320 × 143) com caixa, margem, borda e espaço interno (29 campos); mudar a margem de cima para 24 gera a lista de alterações e "Copiar CSS"; mudar uma propriedade desfaz as edições com o aviso "Alterações do inspetor desfeitas". O CSS copiado usa só `div` como seletor. |
| Redimensionar a prévia | ✅ com observação ([S-07](#s-07)) | As alças aceitam setas, gravam `?w=` no endereço e o tamanho volta ao recarregar. As alças não expõem o valor atual a leitores de tela. |
| Copiar código | ✅ | O botão de cópia de cada arquivo copia o que está na tela; "Copiar arquivos" junta tudo com o caminho de cada arquivo; "Copiar para IA" copia 13,5 mil caracteres de especificação que já refletem a variação escolhida (ex.: `destructive`). |
| Código mostrado = arquivo real | ✅ | As abas `Button.tsx`, `DatePicker.tsx` e `DataTable.tsx` mostram exatamente o arquivo do repositório (comparação caractere a caractere, sem os números de linha e com as quebras de linha normalizadas). |
| Baixar `.zip` | ✅ | Componente, item do Kit, animação e tela baixam o projeto; os `.zip` foram abertos, compilados e executados (seção 9). |
| Abrir e fechar sobreposições 20 vezes | ✅ | Diálogo, gaveta, menu suspenso e balão: número de nós do DOM e de ouvintes igual antes e depois; memória +0,3 a 0,7 MB depois da coleta de lixo. Sem vazamento aparente. |
| Navegar 30 peças seguidas (`j` × 15, `k` × 15) | ✅ | Nós iguais, +2 ouvintes, memória +3,3 MB depois da coleta. Sem sinal de vazamento. |
| Redimensionar rápido durante a prévia | ✅ | Carrossel, Kit, letreiro, tabela e tela, de 1100 a 360 e de volta a 1440 em 1 s: medidas finais iguais às iniciais. Exceção: modelos do Kit ([K-02](#k-02)). |
| Menu no celular | ✅ | É um `<dialog>` nativo: abre, o foco entra, 40 Tabs seguidos ficam dentro da gaveta, Esc fecha e devolve o foco ao botão "Abrir navegação", tocar num link fecha o menu. |
| Páginas inexistentes | ✅ | `/components/nao-existe`, `/kit/…`, `/animations/…`, `/layouts/…`, `/guides/…`, `/playground/…` e `/qualquer-coisa` respondem 404 de verdade, com a página "Página não encontrada" e caminhos de volta. |
| Movimento reduzido nas listas | ✅ | Com `prefers-reduced-motion: reduce`, a lista de Animações fica parada (`data-motion="reduce"`). |
| "Validar agora" | ✅ | Botão (React): "Aprovado com dependências". Acordeão do Kit (HTML): "Aprovado". |
| Editor de código | ✅ | `/code?component=date-picker` monta o React no ambiente isolado; `/code?kit=tabs` roda o HTML. O ambiente isolado pede a fonte Geist ao Google Fonts (requisição externa; sem internet, cai na fonte do sistema). |
| Falha ao carregar uma parte sob demanda | ⚠️ P2 ([S-08](#s-08)) | Simulado bloqueando o arquivo da rota: aparece "Algo deu errado ao abrir esta página" com a mensagem técnica em inglês; "Tentar de novo" só resolve se o arquivo voltar a existir. Depois de um novo deploy, numa aba aberta antes, ele não volta. |

## 6. Responsividade

Cada uma das 267 páginas foi aberta em 1440 px e redimensionada ao vivo por 1920 → 1280 → 1024 → 768 → 390 → 375 → 360 → 768 → 1440, medindo a cada passo a rolagem lateral da página, da prévia, do iframe do Kit e da moldura das telas. Depois, cada página foi aberta do zero num celular emulado de 360 × 800 com toque. As 25 telas também foram medidas nas molduras de 1280, 768 e 375 px.

| Verificação | Resultado |
| --- | --- |
| Rolagem lateral da página (267 páginas × 9 larguras + celular) | Nenhuma rolagem lateral real. Só a página inicial mede 2 px a mais em 360 px (sem rolagem visível; [S-24](#s-24)) |
| Prévias de componentes e animações com conteúdo mais largo que o palco | Nenhuma com os valores padrão. Com texto de 140 caracteres: Botão e Selo de status ([C-05](#c-05)) |
| Iframes do Kit com rolagem lateral (375, 768 e largura total, e redimensionando) | Nenhum |
| Iframe do Kit cortado pela altura máxima | Galeria e visualizador no celular ([K-01](#k-01)) |
| Estado depois de reduzir e voltar a largura | Igual ao inicial em 264 de 267 páginas. Diferente nos modelos do Kit ([K-02](#k-02)) |
| Conteúdo das telas nas molduras de 1280 / 768 / 375 px | 23 de 25 sem estouro. Painel de visão geral e Relatório de análise estouram em 375 px ([L-01](#l-01), [L-02](#l-02)) |
| Redimensionar rápido (1100 → 360 → 1440 em 1 s) durante carrossel, letreiro, tabela e tela | Medidas finais iguais às iniciais |
| Área de testes no celular | Propriedades e código ficam abaixo da prévia, em abas; sem rolagem lateral. A folha inferior do inspetor no celular não foi testada |
| Barra da prévia no celular | Os botões "Tablet · 768 px" e "Largura total" continuam aparecendo em telas de 360 px, onde não mudam nada visível (refinamento, sem item próprio) |

## 7. Qualidade visual

Todas as prévias foram revisadas em folhas de contato (tema escuro, 1440 px) e as telas em três larguras.

- **Coerência:** os 79 componentes React seguem o mesmo sistema (tokens, raios `md`/`xl`, alturas de controle 28/32/40 px, Geist). Nenhuma prévia quebrada, vazia ou com estilo faltando.
- **Diferença intencional:** o Kit HTML (biblioteca Orthos UI) tem identidade própria (botão primário branco, outros raios e sombras). Isso é escolha de projeto: as equivalências entre React e Kit aparecem marcadas como "equivalente, não idêntico". Não foi tratado como defeito.
- **Cores fora dos tokens:** o código dos componentes usa `#000` só em máscaras de degradê (Abas, Área de rolagem) e `rgb(0 0 0 / …)` no escurecimento do Tour guiado e na sombra do Campo de mensagem para IA; Página de produto guarda as cores dos produtos como dados. Aceitável; os exemplos executáveis com cores da paleta do Tailwind são o caso real ([C-07](#c-07)).
- **Tipografia fora da escala:** `leading-[1.7]` no Bloco de código, `text-[0.95em]` na Lista de dados e um `clamp()` com unidade de contêiner nos rótulos do Gráfico de rosca (este último é intencional, para o rótulo acompanhar o tamanho do gráfico). Desvio da convenção sem efeito visível ruim (P3, não listado à parte).
- **Detalhes vistos nas capturas, sem defeito:** o divisor do Comparação antes e depois começa perto da borda porque faz um "passeio" ao aparecer (previsto); Número deslizante e Marca-texto desenhado mostram estados intermediários do movimento; Árvore de itens corta a última linha e a dica no rodapé com reticências (rolagem interna e `truncate` de propósito).
- **Contraste:** o tema escuro das prévias passa no axe; o tema claro tem o problema sistêmico do texto terciário e dos selos ([S-04](#s-04)); o app tem os rótulos do menu lateral ([S-03](#s-03)).

## 8. Acessibilidade

### 8.1 axe em todas as páginas (tema escuro, 1440 px)

| Regra (axe) | Impacto | Páginas | Onde | Item |
| --- | --- | --- | --- | --- |
| `color-contrast` | sério | 267 | Menu lateral (3,67:1 e 4,2:1); números de linha (2,24:1) e comentários (3,67:1) nos blocos de código | [S-03](#s-03), [S-19](#s-19) |
| `region` | moderado | 267 | Lista de avisos fora de região | [S-18](#s-18) |
| `scrollable-region-focusable` | sério | 103 | Área rolável do código no painel de exportação | [S-05](#s-05) |
| `aria-prohibited-attr` | sério | 82 | Ícone "O que é verificado" | [S-06](#s-06) |
| `heading-order` | moderado | 15 | Demonstrações que começam em `h3` | [S-17](#s-17) |
| `landmark-*` (main duplicado / aninhado / não único) | moderado | 9 | Telas e Menu lateral com `<main>` próprio | [S-16](#s-16) |
| `label-content-name-mismatch` | sério | 8 | Nome acessível sem o texto visível | [S-22](#s-22) |
| `link-in-text-block` | sério | 3 | Links só pela cor | [S-15](#s-15) |
| `aria-required-attr` | crítico | 1 | Alças de redimensionar da Área de testes | [S-07](#s-07) |
| `definition-list`, `dlitem` | sério | 1 | Agendamento | [L-03](#l-03) |

A verificação automática do próprio THOTH (texto ao lado de cada prévia) deu "nenhum problema" nos 79 componentes.

### 8.2 Teclado (padrões WAI-ARIA)

Testado com teclas reais, a partir do elemento anterior à prévia (Tab), em todos os componentes React e itens do Kit que expõem cada papel:

| Padrão | Peças testadas | Resultado |
| --- | --- | --- |
| Abas (setas, Home, End) | 4 | ✅ setas movem e selecionam |
| Botão de menu (Enter, setas, Esc, foco de volta) | 5 | ✅ (o menu React usa `aria-activedescendant`: o foco fica no menu e o item ativo muda, padrão válido) |
| Lista de opções / select | 4 | ✅ |
| Combobox editável | 4 | ✅ lista abre ao digitar, `aria-activedescendant`, Enter escolhe |
| Grupo de rádio | 7 | ✅ nos React (setas movem e marcam). No Kit, "Alternar" (`kit:toggle`) as setas só movem o foco e Espaço/Enter marcam: é o comportamento do padrão de barra de ferramentas do APG, aceitável |
| Slider | 5 | ✅ setas e End mudam o valor |
| Acordeão / divulgação | 7 | ✅ (o Acordeão de imagens abre ao receber foco, de propósito) |
| Árvore | 1 | ✅ |
| Grade (Mapa de calor de atividade) | 1 | ✅ setas, Home e End andam pelos dias |
| Diálogos e painéis (Diálogo, Confirmar e alertar, Gaveta, Balão, Seletor de data, Central de notificações; no Kit: Diálogo, Painel, Painel no celular, Balão, Confirmação, Seletor de data, Intervalo de datas) | 13 | ✅ Enter abre, o foco entra, Esc fecha e o foco volta ao botão que abriu. Exceção: Carrossel de imagens ([K-03](#k-03)) |

Foco visível: a passada de Tab nas prévias React parou em 243 elementos (70 componentes); todos mudam de aparência ao receber foco. No Kit, a medida não foi conclusiva para os campos de número e os sliders (o anel fica num pseudo-elemento ou no polegar do slider, que a medida não enxerga); conferir à vista.

### 8.3 Movimento reduzido

| Onde | Resultado |
| --- | --- |
| Lista de Animações com `prefers-reduced-motion` | ✅ nada toca sozinho (`data-motion="reduce"`) |
| Página de cada animação (63) | ✅ as de linha do tempo ficam paradas até "Reproduzir" e tocam depois do clique; as interativas reagem ao mouse (de propósito) |
| Código exportado | ⚠️ 14 animações e 9 componentes não tratam a preferência fora do THOTH ([S-10](#s-10)) |

## 9. Código e exportação

### 9.1 `check:exports` (validação real, fora do THOTH)

Execução completa na cópia do HEAD, com pasta de trabalho própria. Cada exportação vira um projeto npm limpo (React) ou uma página só com os arquivos exportados (HTML), passa por `tsc --noEmit` estrito e `vite build` e é aberta no Chrome (renderização, console, cliques nos controles, acessibilidade básica, 375 px sem rolagem lateral).

| Tipo | React | HTML |
| --- | --- | --- |
| Componentes (79) | 79 aprovados com dependências | 51 aprovados · 28 sem implementação (motivo exibido) |
| Kit HTML (85) | 85 aprovados com dependências | 73 aprovados · 12 aprovados com dependências |
| Animações (63) | 9 aprovadas · 26 aprovadas com dependências · 28 sem implementação (trechos que dependem do componente) | 9 aprovadas · 54 sem implementação (Motion só em React) |
| Modelos de tela (25) | 25 aprovados com dependências | 3 aprovados · 2 aprovados com dependências · 20 sem implementação |
| **Total** | **224 projetos React validados** | **150 páginas HTML validadas** |

- **504 casos, 374 com implementação, 374 aprovados.** Os 130 sem implementação mostram o motivo e oferecem o Markdown para IA.
- Na execução completa, 3 projetos falharam por "Tempo esgotado ao avaliar a expressão" (`component:radar-chart`, `component:activity-heatmap`, `layout:user-management`). Reexecutados sozinhos com `--only`, os três passaram: eram instabilidade do validador sob carga de CPU, não defeito das peças (ver [S-14](#s-14)).
- O relatório novo é idêntico ao `src/features/export/report.json` versionado, fora esses três casos transitórios.
- A execução completa levou 28 min nesta máquina (4 min só de `npm install`), contra 12 a 15 min citados na documentação interna, por causa da disputa de CPU com outra sessão.

### 9.2 Os `.zip` baixados pela interface

Baixados com o botão "Baixar .zip", descompactados, compilados com as dependências que o próprio `package.json` declara e abertos no Chrome:

| Peça | Arquivos | `tsc --noEmit` | `vite build` | Execução |
| --- | --- | --- | --- | --- |
| Seletor de data (React) | 11 | ok | ok | 22 elementos visíveis, 0 erros |
| Aparecer subindo (React, Motion) | 8 | ok | ok | renderiza; único erro é o `favicon.ico` do servidor local de teste |
| Finalizar compra (tela, React) | 11 | ok | ok | 84 elementos visíveis, 0 erros |
| Acordeão (Kit, HTML) | 5 | n/a | n/a | 23 elementos visíveis, 0 erros |
| Finalizar compra (tela, HTML = modelo Pagamento do Kit) | 7 | n/a | n/a | 68 elementos visíveis, 0 erros |

### 9.3 O que o código entrega

| Verificação | Resultado |
| --- | --- |
| Código mostrado = arquivo real | ✅ (3 arquivos comparados caractere a caractere) |
| "Como usar" acompanha os controles | ✅ na maioria; exceções em [C-01](#c-01) e na tabela da seção 4 |
| Markdown para IA | ✅ gerado para as 252 peças sem erro; o copiado reflete a variação escolhida |
| Imports | ✅ nenhum `~/` nem `@brand` nos arquivos exportados (o inspetor e a leitura dos 374 pacotes concordam) |
| Dependências declaradas | ✅ `package.json` só com o que os imports pedem, com versões fixas (React 19.3.1, Motion 14.14.0, Tailwind CSS 4.3.5, Vite 8.3.8). O projeto exportado usa TypeScript 5.9.3; o THOTH usa o 7 |
| Mídia | Fotos e vídeo de exemplo (`/fotos/…`, `/kit/assets/…`) vão no `.zip` e a portabilidade aparece como "adaptável"; quem usa "Copiar arquivos" em vez do `.zip` precisa trazer as imagens |
| Dependências ocultas do THOTH | Nenhuma no código. O guia de uso tem uma ([S-09](#s-09)); os exemplos de 4 componentes usam cores que o THOTH não gera ([C-07](#c-07)) |
| Movimento reduzido fora do THOTH | ⚠️ [S-10](#s-10) |
| Ajustes das animações no código | ⚠️ [S-11](#s-11), [A-01](#a-01) |
| Formato escolhido | ⚠️ a escolha de formato acompanha a pessoa e pode cair num formato sem implementação ([S-20](#s-20)) |

## 10. Testes técnicos

| Verificação | Resultado |
| --- | --- |
| Erros de console e exceções | **0** nas 267 páginas (carga no desktop, 9 redimensionamentos, carga no celular), nos 85 iframes do Kit, nas 63 animações e nas 25 telas. Única exceção: o Editor de código acusa a falta do esm.sh porque o teste bloqueou a rede (esperado; com rede, roda) |
| Erros de rede (4xx/5xx, falhas) | 0, fora dos 404 esperados (páginas inexistentes, a imagem quebrada proposital do estado "imagem quebrada" do Avatar e o `favicon.ico` do projeto exportado servido por um servidor local) |
| Hidratação (React 19 em produção registra os erros #418/#423/#425) | Nenhum em 267 páginas, no desktop e no celular |
| Renderização no servidor | Todas as rotas respondem com HTML completo; 404 reais para ids inexistentes. O inspetor acusou erro de SSR na Tabela de dados e na Barra de ações, mas é da demonstração renderizada fora do app (usa `useToast`); o componente não depende do provedor (falso positivo) |
| Tipos | `tsc --noEmit` na cópia do HEAD: código de saída 0 |
| Contratos (inspetor da skill `thoth-standards`, 252 peças) | 17 erros: 13 de SSR das demos (falso positivo acima), 3 de nomes repetidos ([C-02](#c-02)) e 1 de arquivo faltando ([C-03](#c-03)). Avisos analisados: [S-10](#s-10), [S-11](#s-11), [C-07](#c-07), [A-02](#a-02), [C-06](#c-06), [L-01](#l-01) |
| Vazamento de memória | Sem sinal: 20 aberturas seguidas de diálogo, gaveta, menu e balão mantêm o número de nós e de ouvintes; 30 navegações seguidas, +2 ouvintes e +3,3 MB depois da coleta |
| Imports dinâmicos | Falha tratada com tela de erro, mas sem recuperação depois de um deploy ([S-08](#s-08)) |
| Comunicação com iframes | Tema do app chega aos 85 iframes do Kit (claro e escuro); "Reiniciar" remonta sem erro; "Nova aba" abre a demo sozinha, sem erro. O iframe do Kit não tem `sandbox` (já registrado em `.claude/skills/thoth-standards/references/doc-drift.md`) e o `orthos.js` grava duas chaves no `localStorage` do THOTH (`orthos.tour.*` e a largura do menu lateral da demo) |
| Armazenamento local | Favoritos e tema persistem. Histórico perde visitas ([S-01](#s-01)). Restauração de cópia de segurança, migrações e sincronização entre abas: ver `ARCHITECTURE_REVIEW.md` (D1 a D6) |
| Desempenho | Lista de Animações engasga ao rolar ([S-12](#s-12)); a maioria das páginas de peça chega à rede ociosa em 1,2 a 1,5 s no build local (as do Player de vídeo e das telas com muitas fotos levam mais). O vídeo do Player tem 47 MB (4K) mas usa `preload="metadata"`, então só baixa ao tocar |

## 11. Comparação visual

Capturas reais do build de produção do HEAD. As "propostas" foram feitas injetando CSS na página dentro do navegador de testes: o produto não foi alterado, e cada proposta mostra a medida antes e depois.

| Problema | Atual | Proposta (simulada) |
| --- | --- | --- |
| Painel de visão geral a 375 px ([L-01](#l-01)): conteúdo de 635 px numa tela de 373 px | ![](elements-audit/tela-painel-375-atual.png) | `.grid > * { min-width: 0 }` → 373 px ![](elements-audit/tela-painel-375-proposta-simulada.png) |
| Relatório de análise a 375 px ([L-02](#l-02)): 731 px em 373 px | ![](elements-audit/tela-relatorio-375-atual.png) | mesma regra → 373 px ![](elements-audit/tela-relatorio-375-proposta-simulada.png) |
| Rótulos do menu lateral a 3,67:1 e 4,2:1 ([S-03](#s-03)) | ![](elements-audit/menu-lateral-rotulos-pequenos.png) | sem o `/80` e contador em `fg-muted` → 0 ocorrências no axe ![](elements-audit/menu-lateral-rotulos-pequenos-proposta-simulada.png) |
| Tabela de dados no tema claro, 11 ocorrências de contraste ([S-04](#s-04)) | ![](elements-audit/tabela-tema-claro-atual.png) | `--color-fg-subtle: #6B6862` → 6 ocorrências (restam os selos) ![](elements-audit/tabela-tema-claro-proposta-simulada.png) |
| Guia "Como levar uma peça" seguido à risca ([S-09](#s-09)) | ![](elements-audit/guia-passo-a-passo-atual.png) | com o `thoth-theme.css` da exportação ![](elements-audit/guia-com-thoth-theme.png) |
| Modelo "Painel de controle" do Kit antes e depois de redimensionar ([K-02](#k-02)) | ![](elements-audit/kit-painel-antes.png) | (sem proposta: o defeito está no script da demo) ![](elements-audit/kit-painel-depois-de-redimensionar.png) |

Outras evidências na pasta: `area-de-testes-antes.png` e `area-de-testes-depois-de-voltar.png` ([S-02](#s-02)), `falha-ao-carregar-parte-sob-demanda.png` ([S-08](#s-08)), `kit-galeria-360-fim-do-iframe.png` ([K-01](#k-01)), `slider-marcas-sem-codigo.png` ([C-01](#c-01)), `tilt-3d-reflexo-sem-codigo.png` ([A-01](#a-01)), `editor-confirm.png` ([C-03](#c-03)).

## 12. Plano de correção priorizado

Ordem pensada para corrigir sem quebrar o que funciona: primeiro o que perde dados ou quebra um caminho prometido, depois o que atinge muitas peças de uma vez (tokens, painel de código, exportação), por fim os refinamentos. Cada etapa tem um teste de regressão que pode virar script.

| Etapa | Itens | O que fazer | Risco de regressão | Como provar que funcionou |
| --- | --- | --- | --- | --- |
| 1 | [S-01](#s-01) (P0) | Em `src/data/store.ts`, escritas feitas durante a carga entram por cima do valor carregado (merge), nunca no lugar dele. Corrige junto D1 e D3 de `ARCHITECTURE_REVIEW.md` | Médio: toca a camada de dados inteira (favoritos, histórico, referências, trechos, tokens) | O roteiro de 5 cargas completas de S-01 no build de produção, lendo o IndexedDB; a corrida de favoritos (`f` de 0 a 600 ms); restaurar cópia de segurança com trecho + favorito (D1) |
| 2 | [C-03](#c-03) (P1) | Listar `components/_shared/focus.ts` nos `files` do Confirmar e alertar (há uma alteração não versionada de outra sessão fazendo isso) | Baixo | `/code?component=confirm` sem erro no console; inspetor `component:confirm` sem `[ERRO]` |
| 3 | [S-09](#s-09) (P1) | Reescrever o caminho React do guia em torno do painel de exportação (`.zip` ou Copiar arquivos + `thoth-theme.css`) | Baixo (texto) | Repetir o experimento: projeto limpo seguindo o guia → botão primário com fundo e 32 px |
| 4 | [S-02](#s-02), [L-01](#l-01), [L-02](#l-02), [K-01](#k-01), [K-02](#k-02), [K-03](#k-03) | Restaurar `?props=` ao voltar; `min-w-0`/`grid-cols-1` e `@container` nas duas telas; limite de altura do iframe; script dos modelos do Kit e foco do visualizador (no projeto Orthos UI, depois `kit:import`) | Baixo, localizado | Os passos de cada cartão; varredura de larguras das telas e do Kit |
| 5 | [S-03](#s-03), [S-04](#s-04), [S-13](#s-13), [S-19](#s-19) | Ajustar tokens (`fg-subtle` claro, `success`, `primary-hover` escuro, comentários de código) e o `/80` do menu | Médio: tokens mudam o app inteiro | axe `color-contrast` em todas as páginas nos dois temas; folhas de contato antes e depois |
| 6 | [S-05](#s-05), [S-06](#s-06), [S-07](#s-07), [S-22](#s-22), [K-04](#k-04) | `tabIndex`/`role` na área do código, `button` no ícone do relatório, `aria-valuenow` nas alças, nomes acessíveis que contenham o texto visível | Baixo | axe sem `scrollable-region-focusable`, `aria-prohibited-attr`, `aria-required-attr` e `label-content-name-mismatch` |
| 7 | [S-10](#s-10), [S-11](#s-11), [A-01](#a-01), [A-02](#a-02), [A-03](#a-03), [C-01](#c-01), [C-07](#c-07) | `MotionConfig reducedMotion="user"` no `main.tsx` exportado e `@media` nos 4 CSS; `code()` usando os ajustes (ou escondendo os que não se aplicam); reflexo no código do 3D; faixa de duração por animação; `loop` na contagem; `marks` no "Como usar"; tokens nos exemplos | Médio: muda o que as pessoas copiam | `check:exports` completo sem falha; inspetor sem avisos de "Código reflete os ajustes" e "Movimento reduzido no código"; abrir as exportações com `prefers-reduced-motion` |
| 8 | [S-08](#s-08), [S-12](#s-12), [S-14](#s-14) | Recarga automática em `vite:preloadError` (ou Skew Protection); montagem preguiçosa dos cartões de animação; esperas por condição no validador | Médio | Simulação de 404 no chunk; medição de fps ao rolar `/animations` num aparelho real; `check:exports` sob carga |
| 9 | P3 restantes | [S-15](#s-15) a [S-18](#s-18), [S-20](#s-20), [S-21](#s-21), [S-23](#s-23), [S-24](#s-24), [C-02](#c-02), [C-05](#c-05), [C-06](#c-06), [K-05](#k-05), [A-04](#a-04), [L-03](#l-03) | Baixo | Itens individuais |

Depois de cada etapa: `tsc --noEmit`, build de produção, a varredura de páginas (console e larguras) e o `check:exports` dos itens tocados. As suítes usadas nesta auditoria podem ser reaproveitadas (seção 13.3).

## 13. Registro de progresso

### 13.1 Cobertura

| Categoria | Elementos | Varredura (8 larguras + celular) | Interação específica | Teclado (APG) | axe | Exportação |
| --- | --- | --- | --- | --- | --- | --- |
| Componentes React | 79 | 79 | 79 (421 controles, 372 variações e estados, cliques na prévia, link da Área de testes, "Voltar ao padrão") | 79 (padrão escolhido pelos papéis) | 79 (página + prévia clara) | 79 React + 51 HTML |
| Kit HTML | 85 | 85 | 85 (cliques no iframe, Reiniciar, Nova aba, temas, larguras) | 85 | 85 (escuro e claro) | 85 React + 85 HTML |
| Animações | 63 | 63 | 63 (reprodução, gatilhos, ajustes × código, recorte, fps, movimento reduzido) | n/a | 63 (página + prévia clara) | 35 React + 9 HTML |
| Modelos de tela | 25 | 25 | 25 (molduras 1280/768/375, cliques) | n/a | 25 (escuro e claro) | 25 React + 5 HTML |
| Guias | 3 | 3 | 3 (links internos, botões das demos) | n/a | 3 | n/a |
| Páginas gerais | 12 | 12 | busca, filtros, favoritos, tema, atalhos, 404 | menu no celular | 12 | n/a |

### 13.2 Falsos positivos descartados (não precisam ser investigados de novo)

| Sinal automático | Por que não é defeito |
| --- | --- |
| `check:exports`: 3 falhas por tempo esgotado (radar, mapa de calor, gestão de usuários) | Passaram ao rodar sozinhas; viraram [S-14](#s-14) |
| Player de vídeo do Kit: "Reiniciar" não respondeu na suíte | Reproduzido sozinho: clique em 208 ms, demo remontada |
| Menu suspenso React: foco não vai para um `menuitem` | Usa `aria-activedescendant` (válido no APG); o item ativo muda com as setas |
| Rádios React, Mapa de calor, sobreposições do Kit: falhas de teclado na suíte | Reproduzidos com Tab real: todos corretos. O Mapa de calor começa no último dia, onde → e ↓ não têm para onde ir |
| Menu no celular: "Tab sai da gaveta" | É um `<dialog>` modal nativo; 40 Tabs seguidos ficaram dentro |
| Animações "paradas" (Marca-texto desenhado, Grade cintilante, Palavras que giram em 3D, Feixe animado entre etapas) e gatilhos "mortos" (Dock com ampliação, Grade de pontos que reage ao cursor, Troca de tema com revelação circular, Troca de página com direção, Página que vira) | Comparação por pixels: todas se movem e reagem. A primeira medida não enxergava canvas, SVG e pseudo-elementos, e o mouse estava fora do alvo |
| Recorte de movimento fora do palco (Letreiro rolante, Número deslizante, Revelar ao rolar, Desfoque progressivo na borda, Fundo aurora, Grade retrô, Luz que corre pela borda, Confete ao clicar, entradas e saídas) | O movimento sai de propósito e é cortado por um contêiner interno |
| Inspetor: erro de SSR na Tabela de dados e na Barra de ações em lote | Só a demonstração usa `useToast`; o componente não precisa de `ToastProvider` |
| "Controle sem efeito" em sobreposições (Diálogo, Confirmar e alertar, Painel lateral, Aviso rápido, Menu suspenso, Menu de contexto, Menu de navegação, Lista de opções, Busca com lista, Seletor de data) | O efeito só aparece com a sobreposição aberta; conferido abrindo cada uma depois de mudar o controle (seção 4.6) |
| Estouro da página inicial a 375 px | Só depois de reduzir a janela; a carga direta em 375 px não estoura ([S-24](#s-24)) |
| Erro de console vazio na troca de tema | Não se reproduziu isoladamente |
| Selo de status em `/components/badge` | Endereço errado no roteiro (o id é `status-badge`) |

### 13.3 O que não foi possível e o que fica para depois

- Leitor de tela real, Safari e Firefox, aparelho físico (seção 2.5).
- Na verificação por controle (seção 4.6), os 23 controles sem efeito em repouso foram conferidos com a interação seguinte; os 51 que mudam só o código (comportamento) foram aceitos pela mudança no código, sem abrir cada sobreposição. "Barra de salvar" (Tempo para salvar, Falha ao salvar), "Proteger depois de editar" do Diálogo e "Ação falha" do Confirmar agem depois de salvar, editar ou confirmar e não tiveram esse passo executado.
- Folha inferior do inspetor no celular e "Validar agora" em todas as peças (testado em 2).
- Cartões das listas (miniaturas do Kit nos dois temas) foram vistos só no tema escuro.
- Peças criadas depois do commit auditado (ex.: `command-palette`, `expandable-tabs`, `wheel-picker` e a animação em `from-21st.tsx`, em andamento em outra sessão) ficaram fora.
- As suítes (Playwright + axe, sem dependência nova no projeto) ficaram no diretório temporário da sessão. Se forem úteis, podem virar `scripts/check-elements.mjs` numa etapa futura, com aprovação.

## 14. Correções aplicadas

Feitas em 17/11/2026, depois do laudo, a pedido ("Corrigir o P0" e "Prossiga com as correções da auditoria"). Estão na árvore de trabalho, **sem commit**. As seções 1 a 13 continuam descrevendo o commit auditado (`358eb34`).

Como foi verificado: `tsc --noEmit` e build de produção de uma cópia do `358eb34` com **só** estes arquivos aplicados (o trabalho em andamento de outras sessões ficou de fora), servida em 127.0.0.1, com os mesmos roteiros da auditoria (Playwright + axe) e o `check:exports` das peças tocadas. S-12 e S-21 foram conferidos depois, quando a sessão Inspirações terminou, num build da árvore de trabalho inteira (todas as sessões juntas), que também passou no `tsc` e compilou.

### 14.1 Situação por item

| Item | Situação | O que mudou | Como foi verificado |
| --- | --- | --- | --- |
| [S-01](#s-01) (P0) | ✅ Corrigido | `src/data/store.ts`: as escritas feitas enquanto a store carrega entram numa fila e são reaplicadas **sobre** o valor salvo, em vez de substituí-lo; uma escrita numa store que nada abriu ainda dispara a carga (resolve também D1 e D3 de [`ARCHITECTURE_REVIEW.md`](ARCHITECTURE_REVIEW.md)); `reload()` durante a primeira carga espera por ela em vez de correr em paralelo | Roteiro de S-01 (cargas completas pelo endereço, lendo o IndexedDB): `[card, checkout, fade-up, dialog, button]` (antes: só a última peça). Controle por cliques: igual. Cópia de segurança com 1 trecho + 1 favorito restaurada num perfil limpo e recarregada: os dois continuam salvos. Corrida da tecla `f` (18 tentativas, de 0 a 600 ms): nenhum favorito perdido. Captura da página inicial depois de 4 cargas completas: `historico-corrigido.png` |
| [C-03](#c-03) (P1) | ✅ Corrigido por outra sessão | `components/_shared/focus.ts` listado nos `files` do Confirmar e alertar (a alteração não versionada citada no cartão, mantida como estava) | Inspetor da skill: "Arquivos listados completos: 4 arquivo(s)"; `check:exports` (14.3) |
| [S-09](#s-09) (P1) | ✅ Corrigido | Caminho React do guia reescrito em torno do painel de código: `.zip` ou Copiar arquivos, dependências da página, `@import "./thoth-theme.css"` logo depois do Tailwind, caminho `./components/button/Button`. A exportação de tokens do Sistema de design virou passo opcional (colada depois do tema, troca as cores, pois usa os mesmos nomes de variável). "Dúvidas comuns" acompanha | Página do guia no build: traz `thoth-theme.css` e o caminho novo, sem o `@theme` antigo. O experimento da auditoria já tinha medido o botão com `thoth-theme.css`: fundo #3F63E6 e 32 px |
| [S-02](#s-02) | ✅ | `useComponentProps` usa os `?props=` do endereço também ao trocar de componente | Roteiro do cartão: depois de Voltar, endereço com `?props=` e prévia "Excluir tudo" |
| [C-10](#c-10) | ✅ | `sanitizeProps` aceita um valor que é opção do próprio controle ("1" para `columns: 3`) | `/playground/choice-cards?props={"columns":"1"}` recarregado: código com `columns={1}` |
| [L-01](#l-01), [L-02](#l-02) | ✅ | `grid-cols-1` nas grades do Painel de visão geral e do Relatório de análise (a coluna implícita deixa de crescer até a largura mínima do gráfico) | Celular 375 px: nenhuma sobra lateral na tela nem na página |
| [K-01](#k-01) | ✅ | Limite de altura do iframe do Kit de 2000 para 6000 px (`KitFrame.tsx`) | Galeria e visualizador a 360 px: iframe de 4166 px = conteúdo, sem rolagem interna |
| [S-03](#s-03) | ✅ | Títulos de grupo do menu sem o `/80`; contador do item ativo em `fg-muted` | axe `color-contrast` em `/components/button`, tema escuro: 0 |
| [S-04](#s-04) | ✅ Ampliado | Tema claro: `fg-subtle` #74716A → #6B6862 e `success` #1F8A55 → #186C42. As contas mostraram o mesmo defeito em `error`, `warning` e `info` nos selos (3,4 a 4,1:1), então eles também mudaram: #AF272F, #954908, #0B6585 (todos com pelo menos 4,6:1 no selo sobre #F1EFEA, #F7F6F2 e branco). `bun run brand` regenerou os tokens: o `tokens.json` estava desatualizado em relação ao `source.ts` e voltou a bater. Tabela de cores de `brand/guidelines/brand-guidelines.md` atualizada | axe só dentro da prévia clara: Tabela de dados 11 → 0; Cartão de indicador, Lista de dados e a tela Preços: 0 |
| [S-13](#s-13) | ✅ | `primary-hover` do tema escuro #5274EC → #4969E8 (texto branco com 4,70:1) | Valor lido no build |
| [S-19](#s-19) | ✅ Comentários | Comentários do código: escuro #6E6C66 → #8A8780 (pelo menos 4,7:1 nos fundos de código), claro #8E8B84 → #6B6862 (4,8:1). Os números de linha continuam decorativos, como o cartão propõe | Valores lidos no build; os números de linha seguem com 2,24:1 (13 ocorrências do axe na página da Tabela de dados) |
| [S-05](#s-05) | ✅ | A área rolável do painel de código virou região focável com nome ("Código de Button.tsx") e anel de foco | axe `scrollable-region-focusable`: 0 (Tabela de dados e Botão) |
| [S-06](#s-06) | ✅ | O ícone "O que é verificado" virou `<button>` | axe `aria-prohibited-attr`: 0 |
| [S-07](#s-07) | ✅ | As alças de redimensionar sempre expõem `aria-valuenow` (tamanho medido) e `aria-valuemax` | axe `aria-required-attr`: 0; valores lidos: 802/802 (largura) e 418/4000 (altura) |
| [S-22](#s-22) (React) | ✅ | Nome vindo do conteúdo (texto só para leitores de tela) no lugar de `aria-label`: Barra de ações (o "Esc" é dica de tecla, com `aria-keyshortcuts`), Menu lateral, Estrutura de aplicativo, Calendário do mês, Pilha de cartões, Cartão que vira (só a face visível é lida), Cartões em leque, Cursor que gruda nos itens | axe `label-content-name-mismatch`: 0 nas 8 páginas. Itens do Kit: 14.2 |
| [S-10](#s-10) | ✅ | O `main.tsx` exportado monta `<MotionConfig reducedMotion="user">` quando o código usa `motion`; o CSS de Onda de pontos, Brilho no esqueleto, Indicador do estilete e Sublinhado que cresce ganhou `@media (prefers-reduced-motion: reduce)`. Nota da skill (`references/accessibility.md`) atualizada | Código das páginas com a regra; `check:exports` (14.3) |
| [S-11](#s-11) | ✅ | Campo novo `settings` nas animações: o painel mostra só os ajustes que o código usa (15 animações). O Atraso entrou no código das 3 animações de carregamento em CSS. O texto digitado entra no código de Palavras que surgem, Máquina de escrever e Texto embaralhado e no HTML de Brilho no texto. O Markdown para IA lista só os ajustes usados | Letreiro, Aurora e Holofote sem Atraso nem Curva; Aparecer subindo com os três; código com `const text = "…"` nas três animações de texto |
| [A-01](#a-01) | ✅ | Camada do reflexo no código do Cartão inclinável em 3D, usando `glare` | Código com o `radial-gradient` e a opacidade 0,18 |
| [A-02](#a-02) | ✅ | Faixa de duração por animação (`durationRange`): Letreiro de 4 a 40 s, Aurora de 4 a 30 s | Controle "Duração" de 4000 a 40000, em 18000 |
| [A-03](#a-03) | ✅ | "Repetir" sai das animações contínuas (carregamento e fundos, que rodam sem parar); a Contagem crescente repete com "Repetir" ligado | Amostras do contador a cada 300 ms: chega a 2.048 e volta a contar (994, 1.901…) |
| [A-04](#a-04) | ✅ | O cursor da Máquina de escrever pausa junto com o texto | `animation-play-state: paused` depois de "Pausar" |
| [C-01](#c-01) | ✅ | "Como usar": Controle deslizante com `min`, `max` e `marks`; Alternador gerado a partir de Tamanho e Só ícones; Comparação com `snapTo={null}` escrito | Na Área de testes: `marks={[…]}` no Controle deslizante, `size="sm"` sem `iconOnly` no Alternador, `snapTo={null}` na Comparação; `check:exports` (14.3) |
| [C-07](#c-07) | ✅ | Exemplos de Alerta, Confirmar e alertar, Tour guiado e Etapas com tokens (`bg-primary`, variante destrutiva) no lugar de `bg-neutral-900` e `bg-red-600` | `check:exports` (14.3) |
| [S-08](#s-08) | ✅ | Arquivo de uma versão antiga que sumiu do servidor: a página recarrega uma vez (pelo evento `vite:preloadError` e pela tela de erro), nunca duas no mesmo minuto; se ainda falhar, aparece "O THOTH foi atualizado" com "Recarregar a página" | 404 simulado no `code.lazy-*.js` com a página aberta: 1 recarga automática e a mensagem nova. Captura: `atualizado-recarregue.png` |
| [S-12](#s-12) | 🟡 Parcial | As demonstrações da lista montam num momento ocioso e saem da memória quando ficam a mais de 800 px da tela (`LazyMount.tsx`, arquivo novo da sessão Inspirações, que reescreveu as listas e manteve a mudança) | Build da árvore inteira, mesmo roteiro da auditoria (rolar de 600 em 600 px a 1440 × 900), duas rodadas, contra a linha de base do HEAD medida na mesma hora: animações rodando no fim 20 → **8**; pior tarefa longa 244 e 260 ms → **102 e 106 ms**; quadros por segundo sem ganho claro (mediana 44 e 56 → 40 e 52; 10 % piores 8 e 49 → 20 e 33). A comparação inclui a reescrita das listas pela outra sessão. Falta medir num aparelho real; se ainda engasgar, o próximo passo é montar menos demonstrações por vez |
| [S-14](#s-14) | ✅ | O validador repete uma vez, numa página nova, a verificação que lança erro antes de reprovar a exportação | O `check:exports` de 14.3 já rodou com esta versão |
| [S-15](#s-15) | ✅ | Links dentro de parágrafos sublinhados (página inicial, guia, link de exemplo do Sistema de design) | axe `link-in-text-block`: 0 em `/`, `/design-system` e no guia |
| [S-20](#s-20) | ✅ | O painel abre no formato que existe quando o preferido não tem implementação, sem trocar a preferência; a aba clicada na própria página continua valendo | Com HTML escolhido antes: Holofote, Desfoque progressivo e Aparecer subindo abrem em React com código; clicar em HTML na própria página ainda mostra o aviso e o link para o Markdown |
| [S-21](#s-21) | ✅ Corrigido pela sessão Inspirações | Cada troca de filtro cria um passo no histórico (só a digitação na busca substitui o passo); uma categoria que não existe mostra um aviso | Build da árvore inteira: Componentes → Botões → Campos e Voltar leva a Botões; `?category=nao-existe` mostra “nao-existe” não existe em Categoria: esse filtro foi ignorado. |
| [S-23](#s-23) | ✅ | "Copiar CSS" com seletor só de tag ganha um comentário dizendo qual elemento foi alterado (tag e classes) | `tsc` e leitura do código; não automatizado |
| [C-02](#c-02) | ✅ | Nomes únicos: estado "Normal" no Campo de texto, variação "Esqueleto ao carregar" no Cartão de indicador, variação "Envio sem porcentagem" no Progresso circular | `tsc` e leitura das definições |
| [C-06](#c-06) | ✅ | A faixa de "Painel inferior abaixo de" do Balão vai até 4000 px, o valor da variação | Leitura da definição |
| [C-08](#c-08), [C-09](#c-09) | ✅ | Descrições nos controles que dependem de outro: Menu de navegação (os três), Carrossel ("Tempo em cada slide") e Avatar ("Máximo no grupo") | Leitura das definições |
| [L-03](#l-03) | ✅ | No `<dl>` do Agendamento, cada par fica direto no seu `div` (o ícone foi para dentro do `dt`) | axe `definition-list` e `dlitem`: 0 |

### 14.2 O que não foi corrigido

| Item | Por quê |
| --- | --- |
| [K-02](#k-02), [K-03](#k-03), [K-04](#k-04), [K-05](#k-05) e S-22 no Kit (Seletor de data, Intervalo de datas, Telefone com país, Envio de arquivos) | O código fica no projeto Orthos UI (`C:\wamp64\www\Orthos-UI`, outro repositório, com git próprio) e chega ao THOTH por `kit:import`. Mexer naquele repositório precisa de confirmação |
| [S-16](#s-16), [S-17](#s-17), [S-18](#s-18) | P3 de alcance amplo: o `<main>` das telas só sai renderizando a prévia num iframe; os níveis de título pedem um `headingLevel` em vários componentes; a lista de avisos é uma camada superior, que o próprio cartão admite aceitar |
| [S-24](#s-24) | Precisa de um iPhone para confirmar; no Chrome não há rolagem lateral |
| [C-05](#c-05) | O Botão não quebra linha de propósito (`whitespace-nowrap`); mudar isso afeta o app inteiro e pede uma decisão de design |

### 14.3 Exportação das peças tocadas

`check:exports` das 30 peças tocadas (14 animações, 11 componentes, 5 telas), já com o validador novo: 60 exportações, 39 com implementação, **39 aprovadas e nenhuma falha** (animações: 5 em HTML e 9 em React; componentes: 8 em HTML e 11 em React; telas: 1 em HTML e 5 em React). As outras 21 são formatos que a peça não tem, com o motivo exibido na página, como na auditoria. A execução levou 16 min, 10 deles no `npm install`. O `report.json` do repositório não foi gravado (`--no-write`): ele continua descrevendo as exportações do commit auditado até a próxima rodada completa.

### 14.4 Arquivos alterados

| Área | Arquivos |
| --- | --- |
| Dados do usuário | `src/data/store.ts` |
| Área de testes | `src/features/library/use-component-props.ts` |
| Guia | `src/features/guides/UseInProjectGuide.tsx` |
| Telas | `src/catalog/layouts/screens/` `Dashboard.tsx`, `Analytics.tsx`, `AppShell.tsx`, `MonthCalendar.tsx`, `Booking.tsx` |
| Kit HTML | `src/features/kit/KitFrame.tsx` |
| Tokens | `brand/tokens/source.ts` e os gerados `colors.css`, `tailwind.css`, `tokens.json`; `brand/guidelines/brand-guidelines.md` |
| App | `src/components/app/Sidebar.tsx`, `src/components/app/route-states.tsx`, `src/router.tsx`, `src/routes/index.tsx`, `src/features/dashboard/HowItWorks.tsx`, `src/features/design-system/TokenPreview.tsx` |
| Código e exportação | `src/components/code/CodeBlock.tsx`, `src/components/code/CodePanel.tsx`, `src/features/export/project.ts`, `markdown.ts`, `use-export.ts`, `scripts/check-exports.mjs` |
| Inspetor e relatório | `src/features/library/A11yReport.tsx`, `src/features/inspector/ViewportResizer.tsx`, `src/features/inspector/controller.ts` |
| Animações | `src/catalog/types.ts`, `src/catalog/animations/runtime.ts`, `src/routes/animations/$animationId.tsx`, `definitions/` (`ambient`, `effects`, `effects-2`, `entrance-exit`, `expressive`, `interaction`, `sequences`), `interactive/FanCards.tsx`, `interactive/StickyCursor.tsx` |
| Componentes | `definition.tsx` de action-bar, sidebar, number-field, tag-input, compare-slider, input, stat-card, progress-ring, tooltip, badge, carousel e navigation-menu; `action-bar/ActionBar.tsx`; `sandbox-apps.ts` |
| Dentro do trabalho de outra sessão | `src/components/preview/LazyMount.tsx` (arquivo novo dela) e uma linha de `src/routes/animations/index.tsx` (S-12) |
| Documentação | `docs/ARCHITECTURE.md` (como as stores carregam e gravam); `.claude/skills/thoth-standards/references/accessibility.md` |
| Laudo | este arquivo; capturas `elements-audit/historico-corrigido.png` e `elements-audit/atualizado-recarregue.png` |

### 14.5 Depois, em 18/11/2026

Fechamento dos itens que a seção 14.2 deixou abertos, pela sessão da revisão de arquitetura ([ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md)):

| Item | Situação |
| --- | --- |
| [S-17](#s-17) | ✅ Título de seção (para leitores de tela) antes da demonstração dos componentes, da lista de favoritos e de cada aba do Sistema de design; as listas já tinham o seu desde a reescrita da sessão Inspirações |
| [S-18](#s-18) | ✅ A lista de avisos fica dentro de `<section aria-label="Avisos">` |
| [S-16](#s-16), [C-05](#c-05) | Ficam como estão, por decisão registrada em [DECISIONS/0008](../DECISIONS/0008-itens-que-ficam-como-estao.md) |
| [S-24](#s-24) | Aberto: depende de um iPhone |
| K-02 a K-05 e S-22 no Kit | Abertos: são do projeto Orthos UI |
| Laudo do Confirmar e alertar (skill `element-auditor`) | ✅ Foco preso no botão durante a ação demorada (o Botão em carregamento não fica mais `disabled`), papel `alertdialog`, "Fechar" que balança a janela durante a ação, contraste do botão destrutivo em todas as superfícies, "Ação falha" independente da espera, "Como usar" e demo coerentes com o tom, descrição mais curta |
