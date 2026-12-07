---
name: thoth-standards
description: Referência central do THOTH, o laboratório de front-end deste repositório (React 19, TanStack Start com SSR, Tailwind CSS 4, Motion, Hugeicons e o Kit HTML da biblioteca Orthos UI) - mapa da arquitetura, onde fica a fonte de verdade de cada coisa, convenções de código e nomes, tokens e identidade visual, textos em português, acessibilidade, responsividade, SSR e carregamento sob demanda, exportação, dependências e como verificar no navegador. As skills de criação e de auditoria do THOTH já a consultam por conta própria. Use diretamente para perguntas como "como o THOTH faz X", "qual é a convenção", "onde fica", e antes de mudanças que nenhuma outra skill do THOTH cobre (rotas, áreas do app, dados do usuário, guias, exemplos do editor).
---

# Padrões do THOTH

Referência compartilhada pelas outras skills do THOTH. Ela não ensina a criar uma peça específica: diz como o sistema funciona e quais regras valem para tudo. Leia esta página inteira e abra só as referências que a tarefa pede.

## Regra zero: o código vence a documentação

Os documentos em `docs/` descrevem a intenção, mas alguns trechos ficaram para trás. Antes de seguir um exemplo de documentação, confira o tipo ou o arquivo real que ele descreve. As divergências já conhecidas estão em [references/doc-drift.md](references/doc-drift.md). Se achar uma nova, siga o código e avise o usuário (não corrija a documentação sem que ele peça).

Não invente convenções. Quando um caso não estiver coberto aqui, procure duas ou três peças parecidas no catálogo e siga o que elas fazem, de preferência as mais recentes (`git log --format=%ad --date=short -- <pasta>` mostra a idade).

## Mapa rápido

| Área | Onde está | Registro | Rota |
| --- | --- | --- | --- |
| Componentes React | `src/catalog/components/<pasta>/` (`Nome.tsx` + `definition.tsx`) | `components/registry.ts` e lotes `registry-extra-*.ts` | `/components/:id`, `/playground/:id` |
| Exemplo executável de cada componente | mapas `…Sandbox` dos lotes, reunidos em `components/sandbox-apps.ts` | mesmo | `/code?component=:id` |
| Kit HTML (Orthos UI) | importado: `public/kit/orthos.{css,js}`, `src/catalog/kit/items.json`, `src/catalog/kit/data/<id>.json` | gerado por `scripts/import-orthos.mjs` | `/kit/:id`, `/code?kit=:id` |
| Animações | `src/catalog/animations/definitions/*.tsx` (+ `interactive/` para efeitos com arquivo próprio) | `animations/registry.ts`, `registry-extra.ts`, `registry-3d.ts` | `/animations/:id` |
| Modelos de tela | `src/catalog/layouts/screens/<Nome>.tsx` (+ `parts.tsx`) | `layouts/registry.ts`, `registry-extra.ts` | `/layouts/:id` |
| Guias | metadados em `src/catalog/guides.ts`, páginas em `src/features/guides/` | `guides.ts` | `/guides/:id` |
| Exemplos do editor | `src/catalog/examples/registry.ts` | mesmo | `/code?example=:id` |
| Categorias | `src/catalog/categories.ts` (componentes, animações, telas, referências) | | |
| Acesso ao catálogo | `src/catalog/index.ts` (`getComponent`, `catalog.components`…) | | |
| Tokens | `brand/tokens/source.ts` gera `brand/tokens/*.css` e `tokens.json` | `npm run brand` | `/design-system` |
| Classes utilitárias, variantes e keyframes dos componentes (CSS) | `src/styles/catalog.css` (vai no `thoth-theme.css` exportado) | | |
| Auxiliares de código compartilhados pelos componentes | `src/catalog/components/_shared/` (`floating.ts`, `focus.ts`); hook de uma peça fica na pasta dela (`save-bar/use-dirty.ts`) | | |
| Utilitários do app (não copiáveis) | `src/lib/` (busca, cor, atalhos, `src/lib/code/jsx.ts`, `src/lib/code/dependencies.ts`) | | |
| Exportação | `src/features/export/` | `counterparts.ts` é a única tabela feita à mão | painel de código de cada peça |
| Validação fora do THOTH | `scripts/check-exports.mjs` grava `src/features/export/report.json` | | |

O caminho completo de uma peça (definição → registro → `src/catalog/index.ts` → rota → prévia → abas de código → exportação → validação) está em [references/architecture.md](references/architecture.md).

## Regras que valem para todas as peças

1. **Investigue antes de criar.** Procure a mesma ideia em todos os tipos de peça (componentes, Kit HTML, animações, telas): `rg -i "<termo>" src/catalog` e `src/catalog/kit/items.json` (campos `name`, `aka`, `keywords`). Duplicar um padrão é pior do que estender o que existe, desde que o contrato atual continue valendo.
2. **Preserve contratos.** Não renomeie ids, propriedades, exports ou caminhos de arquivo que já existem: ids viram URLs, favoritos e histórico guardados no navegador, entradas do `report.json` e chaves de `counterparts.ts`. Propriedade nova entra com valor padrão que mantém o comportamento antigo.
3. **Código copiável.** Arquivos de implementação do catálogo importam só `react`, `react-dom`, `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e outros arquivos do catálogo por caminho relativo. Nunca `~/` nem `@brand/` neles. Detalhes em [references/code-conventions.md](references/code-conventions.md).
4. **Só tokens.** Cores, tipografia, raios, sombras e curvas vêm dos tokens. A paleta padrão do Tailwind não existe no THOTH. Detalhes em [references/visual-identity.md](references/visual-identity.md).
5. **Textos em português do Brasil para quem não é da área**, seguindo `docs/TEXTOS.md`. Código, identificadores e comentários em inglês.
6. **Acessibilidade e responsividade não são etapa final.** Padrão WAI-ARIA, teclado, nome acessível, 375 px sem rolagem lateral, temas claro e escuro, movimento reduzido. Detalhes em [references/accessibility.md](references/accessibility.md).
7. **SSR.** Toda rota é renderizada no servidor. Nada de `window`, `document`, `localStorage` ou `matchMedia` no topo do módulo ou durante a renderização. Veja a seção SSR de [references/architecture.md](references/architecture.md#ssr-e-carregamento-sob-demanda).
8. **Sem dependências novas sem justificativa e sem aprovação do usuário.** O que um pacote novo exige está em [references/export-and-dependencies.md](references/export-and-dependencies.md#dependências).
9. **Pense em quem copia.** O código mostrado é o arquivo real (carregado de `src/catalog/sources.ts`). Ele precisa ser legível, sem dependência escondida do app, e precisa funcionar fora do THOTH (`check:exports`).
   **React e HTML.** Toda peça nova sai nos dois formatos ou diz por que não sai ([DECISIONS/0027](../../../docs/DECISIONS/0027-toda-peca-em-react-e-html.md)), e cada formato declara a relação honesta: nativo, gerado, invólucro, equivalente ou estático. Estático nunca é chamado de "HTML" sem a palavra "estático". Ordem por tipo e medida (`npm run export:coverage`) em [references/export-and-dependencies.md](references/export-and-dependencies.md), seção "Relação de cada formato".
10. **Prove que funciona.** Compilar não basta: abra a peça no navegador, use cada controle, troque o tema, encolha para 375 px e leia o console. Como fazer nesta máquina: [references/verification.md](references/verification.md).

## Arquivos gerados: nunca edite à mão

| Arquivo | Quem gera | Como mudar |
| --- | --- | --- |
| `src/routeTree.gen.ts` | plugin do TanStack Router | criando ou renomeando arquivos em `src/routes/` |
| `brand/tokens/colors.css`, `typography.css`, `design-tokens.css`, `tailwind.css`, `tokens.json`, SVGs de `brand/logo` e `brand/icons` | `scripts/generate-brand.ts` | editando `brand/tokens/source.ts` ou `brand/geometry.ts` e rodando `npm run brand` |
| `public/kit/orthos.css`, `public/kit/orthos.js`, `src/catalog/kit/items.json`, `src/catalog/kit/data/*.json`, fotos em `public/kit/assets/` | `scripts/import-orthos.mjs` | no projeto Orthos UI, depois `kit:import` (skill `html-kit-creator`) |
| `public/kit/thumbs/*.webp`, `src/catalog/kit/thumb-frames.json` | `scripts/kit-thumbs.mjs` | rodando o script para os ids que mudaram |
| `src/features/export/report.json` | `scripts/check-exports.mjs --stale`, no GitHub Actions depois de cada push na `main` | não grave à mão: localmente use `--no-write`; o GitHub valida só o que mudou e faz o commit ([DECISIONS/0009](../../../docs/DECISIONS/0009-validacao-automatica-no-github.md)) |

## Restrições de arquitetura

- Páginas (`src/routes`) ficam finas: leem o catálogo por `src/catalog/index.ts` e compõem `src/features/` e `src/components/`.
- O catálogo (código versionado) e os dados do usuário (`src/data`, local-first) não se misturam. A interface só fala com as stores pelas funções de repositório.
- Os componentes do catálogo são o próprio UI kit do app (`src/components/ui/index.ts` os reexporta): mudar um componente muda o app inteiro. Procure os usos antes (`rg "components/<pasta>/<Arquivo>" src`).
- Não reorganize pastas, não mova arquivos entre lotes e não troque padrões que funcionam por preferência pessoal.
- Commit, push e deploy só quando o usuário pedir. O push na `main` publica o site.

## Qual skill usar

| Pedido | Skill |
| --- | --- |
| Componente React novo, ou propriedade, variação ou estado num existente | `component-creator` |
| Componente ou tela em HTML, CSS e JS puro (Kit HTML, Orthos UI) | `html-kit-creator` |
| Animação, microinteração, efeito ou transição para o laboratório de Animações | `animation-creator` |
| Tela completa (painel, formulário, loja, agenda…) montada com o catálogo | `layout-creator` |
| Revisar, validar ou aprovar qualquer peça, com evidências | `element-auditor` |
| Dúvida de convenção, arquitetura, tokens, exportação ou verificação | esta skill |

Use uma só quando ela basta. Um componente novo não precisa de uma animação nova; uma tela nova só chama `component-creator` se precisar de um componente que não existe.

## Referências

- [references/architecture.md](references/architecture.md): fluxo de uma peça, prévias, editor isolado, SSR e carregamento sob demanda, busca e SEO automáticos.
- [references/code-conventions.md](references/code-conventions.md): TypeScript, nomes, imports permitidos, arquivos listados na definição, API das propriedades, auxiliares compartilhados.
- [references/visual-identity.md](references/visual-identity.md): tokens, tipografia, espaçamento, elevação, temas, ícones, fotos e textos.
- [references/accessibility.md](references/accessibility.md): regras, padrões WAI-ARIA, movimento reduzido e a verificação automática da prévia.
- [references/export-and-dependencies.md](references/export-and-dependencies.md): React, HTML e Markdown para IA, relação de cada formato (nativo, gerado, invólucro, equivalente, estático) e cobertura (`npm run export:coverage`), portabilidade, tema exportado, equivalentes do Kit HTML, dependências e validação.
- [references/verification.md](references/verification.md): comandos, servidor de desenvolvimento, navegador automatizado e armadilhas desta máquina.
- [references/doc-drift.md](references/doc-drift.md): onde a documentação e o código divergem hoje.
- [scripts/inspect-element.mjs](scripts/inspect-element.mjs): confere os contratos de uma peça (metadados, arquivos, imports, controles, exportação e relatório de validação) sem alterar nada. Uso: `node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:<id>` (ou `kit:`, `animation:`, `layout:`).
