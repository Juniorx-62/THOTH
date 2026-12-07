---
name: layout-creator
description: Cria ou amplia modelos de tela do THOTH (src/catalog/layouts) - telas completas e funcionais como painéis, formulários, entrada e cadastro, loja, agenda, caixa de entrada, configurações e páginas de apresentação - montadas com os componentes do catálogo, responsivas por container queries, com hierarquia visual clara, dados de exemplo plausíveis, estados de interface, anatomia (structure e grid), temas, prévia em larguras reais e exportação React com os componentes que usam. Use quando pedirem uma tela, página, modelo de tela, template, dashboard ou fluxo de aplicação para o laboratório, ou para ampliar uma tela existente.
argument-hint: "[tela ou fluxo de aplicação]"
---

# Criar ou ampliar um modelo de tela

Um modelo de tela do THOTH é um pedaço de aplicação que funciona: filtros filtram, formulários validam, abas trocam, listas mostram estado vazio. Não é uma composição visual parada. Leia antes `.claude/skills/thoth-standards/SKILL.md`, `.claude/skills/thoth-standards/references/visual-identity.md` e `.claude/skills/thoth-standards/references/accessibility.md`. Padrões concretos em [references/screen-patterns.md](references/screen-patterns.md), nesta skill.

## 1. Defina o propósito e procure o que existe

- Qual tarefa real a tela resolve, para quem, e qual é a ação principal? Escreva isso em uma frase antes de desenhar: ela vira a `description`.
- As telas existentes estão em `src/catalog/layouts/screens/`. Abra as do mesmo tipo (tabela em [references/screen-patterns.md](references/screen-patterns.md)) e reaproveite a estrutura delas. Ampliar uma tela existente (um estado novo, um passo novo) costuma ser melhor que uma tela quase igual.
- O Kit HTML tem telas prontas (`tpl-dashboard`, `tpl-login`, `tpl-checkout`, `tpl-pricing`, `result`): se a tela nova tiver o mesmo propósito, ela ganha versão HTML pelo `layoutToKit`. Sem par, ela sai em HTML estático (seção 5).

## 2. Monte com o catálogo

- Importe os componentes por caminho relativo: `import { Button } from '../../components/button/Button'`. A exportação leva todos eles junto, e a página lista "Peças da biblioteca usadas nesta tela" lendo esses imports.
- Peças compartilhadas entre telas estão em `src/catalog/layouts/parts.tsx` (`AppFrame`, `Panel`, `Stat`, `StatusPill`, `Avatar`). Se usar, liste `parts.tsx` em `files` (o `withParts` de `registry.ts` faz isso).
- Falta uma propriedade num componente? Amplie o componente (skill `component-creator`, preservando o contrato) em vez de copiar ou reescrever o componente dentro da tela. Marcação própria da tela é aceita para o que é só dela (cabeçalho, grade, blocos de conteúdo).
- Nada de dependência nova: gráficos, tabelas e calendários já existem no catálogo.

## 3. Escreva a tela

`src/catalog/layouts/screens/<Nome>.tsx`, com `export default function <Nome>Layout()`:

- **Responsiva pela moldura, não pela janela**: raiz `@container`, variantes `@md:`, `@xl:`, `@2xl:`, `@3xl:`, `@4xl:`, `@5xl:` (nunca `sm:`/`md:`/`lg:`). A moldura mostra 1280, 768 e 375 px reais. Abaixo de 768 px, menus viram painéis, colunas empilham, tabelas viram listas ou rolam dentro do próprio bloco.
- **Hierarquia**: um título principal, uma ação principal por área (`primary` é tinta rara), o resto rebaixado (`secondary`, `ghost`). Escala de texto por papel; cartões `p-4` e `rounded-xl`.
- **Estados de interface** que os fluxos da tela produzem, alcançáveis na própria tela, como as telas existentes fazem: resultado vazio de busca ou filtro (`AdminTable`, `Inbox`, `MasterDetail`, `OrderHistory`, `TaskBoard`, `Users`), envio em andamento (`Booking`, `Checkout`, `CancelSubscription`, `ProductPage`), erro de validação embaixo do campo (`Checkout` com `aria-invalid`, `Booking` com `role="alert"`), alterações não salvas (`Settings`, `Permissions` com `SaveBar`/`useDirty`) e confirmação de sucesso (`Booking`, `CancelSubscription`). Use o componente do catálogo quando ele existir para o caso (`EmptyState`, `SaveBar`, `Button` com `loading`) e as regras de `docs/TEXTOS.md`. Esqueleto de carregamento só faz sentido se a tela simula uma espera.
- **Dados de exemplo** como constantes no arquivo da tela, em português, plausíveis no Brasil (nomes, R$, datas dd/mm, cidades), identificados como exemplo. Data de referência fixa (o "hoje" da demo), nunca `new Date()` na renderização.
- **Acessibilidade**: marcos (`header`, `nav`, `main`, `aside`, `section` com título), títulos em ordem, ids com `useId()`, foco e Esc nos painéis, alternativa de teclado para arrastar.
- Só tokens e só imports permitidos; textos em português; sem travessão na interface.

## 4. Registre

Em `src/catalog/layouts/registry.ts` ou `registry-extra.ts`, com `defineLayout`:

- `id` em kebab-case; `name` e `description` em português (a descrição vira meta description).
- `category`: um dos textos de `layoutCategories` (`src/catalog/categories.ts`); categoria nova entra nessa lista também.
- `structure`: as regiões da tela (`{ name, detail }`), dizendo o que cada uma faz e como muda nas telas estreitas.
- `grid`: a receita em uma linha, com as larguras em px dos pontos de quebra (veja os existentes).
- `Component` e `files` (`[{ name: '<Nome>.tsx', path: 'layouts/screens/<Nome>.tsx' }]`, mais `parts.tsx` se usado).
- Mesmo propósito de uma tela do Kit: `layoutToKit` em `src/features/export/counterparts.ts`.

## 5. Resolva o lado HTML

**Toda tela nova sai em React e em HTML, ou diz por que não sai** (decisão 0027, `docs/DECISIONS/0027-toda-peca-em-react-e-html.md`). O Orthos UI é outro projeto e não se altera daqui. Ordem:

| Ordem | Caminho | Quando | Relação no painel e no relatório |
| --- | --- | --- | --- |
| 1 | Equivalente: `layoutToKit` em `src/features/export/counterparts.ts` | uma tela do Kit tem o mesmo propósito e cobre o fluxo principal (par parcial fica de fora) | `counterpart` (Equivalente) |
| 2 | HTML estático gerado no build: `scripts/export-static.mjs` (etapa 6) | todos os outros casos | `static` (Estático) |

O estático, como a decisão o descreve (seção "Decisão", item 3):

- **Sai do build, não do navegador do usuário**: só o build dá um resultado validável.
- **Captura**: uma rota isolada renderiza a tela com as animações instantâneas; o script lê o HTML num Chrome com movimento reduzido e compila só as classes usadas com o `compile()` do Tailwind, mais os tokens dos dois temas.
- **O que é gravado**: `src/features/export/static/layout-<id>.json`, com o hash da fonte (a tela mudou depois da captura: aviso de estático desatualizado, então capture de novo a cada mudança) e a lista de comportamentos a ligar (filtros, abas, envio, validação), que a pessoa liga no projeto dela.
- **O que não leva**: comportamento. Filtro não filtra, aba não troca, formulário não valida. Por isso a tela continua tendo de funcionar em React (seção 3), e os estados de interface aparecem no estático só no estado inicial.

A etapa 6 está em andamento: se `scripts/export-static.mjs` ainda não existir ou não aceitar a tela, não escreva HTML à mão nem chame outra coisa de estático. Entregue com o HTML indisponível, diga que a tela espera o estático e registre a pendência na entrega.

**Regra de honestidade**: nunca chame de "HTML" o que é estático sem dizer "estático" (na descrição, na entrega, numa mensagem). Equivalente também se diz: é outra tela, com o visual do Orthos UI.

## 6. Verifique de verdade

Mecânica em `.claude/skills/thoth-standards/references/verification.md`.

1. Tipos (`npm run verify`; só os tipos: `npm run typecheck`).
2. `node .claude/skills/thoth-standards/scripts/inspect-element.mjs layout:<id>`: zero erros (renderização no servidor, container queries, arquivos, exportação).
3. `/layouts/<id>` em 1280, 768 e 375 px e nos dois temas: nada vaza, nada some, leitura em ordem.
4. Use a tela: cada filtro, aba, botão, campo e passo faz o que promete; os estados que os fluxos produzem (vazio, envio, erro, sucesso, alterações não salvas) aparecem quando devem; teclado e Esc funcionam.
5. Acessibilidade da tela no servidor de desenvolvimento: `auditElement` (receita em `verification.md`) sem erros.
6. Console limpo; "Peças da biblioteca usadas nesta tela" lista o que a tela importa.
7. Exportação nos dois formatos: React disponível; HTML com o selo de relação esperado (Equivalente ou Estático) ou, se o estático ainda não puder ser gerado, indisponível com o motivo. Depois `node scripts/check-exports.mjs --only=layout:<id> --formats=react,html --no-write` (o GitHub grava o `report.json` depois do push): Aprovado em cada formato disponível.
8. No estático: abra a página exportada nos dois temas e em 375 px; a estrutura e o visual batem com o estado inicial da tela em React, e a lista de comportamentos a ligar cobre o que a `structure` promete.
9. Medida: `npm run export:coverage` (a tela entra em "HTML completo" se for equivalente, em "HTML estático" se for estática). Ela lê o `report.json`: até a validação gravar o relatório, diga o resultado esperado, não uma medida.
10. Cartão em `/layouts`: a miniatura reduzida se entende.

## 7. Entregue

Arquivos, componentes reaproveitados (e algum ampliado, com o motivo), o lado HTML (equivalente, estático ou pendente, com o motivo), evidências por verificação e limitações. Sem commit, push ou deploy sem pedido.
