---
name: component-creator
description: Cria ou amplia componentes React do catálogo do THOTH (src/catalog/components) com implementação copiável, tokens e acessibilidade, e integra a peça ao laboratório - definition.tsx com metadados, propriedades, controles do painel, variações, estados e prévia ao vivo, exemplo executável, registro, equivalente do Kit HTML e validação da exportação fora do THOTH. Use quando pedirem um componente React novo para a biblioteca, uma propriedade, variação ou estado novo num componente existente, ou para trazer um padrão de interface (de uma referência, imagem ou outra biblioteca) para os Componentes do THOTH.
argument-hint: "[componente ou padrão de interface]"
---

# Criar ou ampliar um componente React

Antes de escrever código, leia `.claude/skills/thoth-standards/SKILL.md`, `.claude/skills/thoth-standards/references/code-conventions.md`, `.claude/skills/thoth-standards/references/visual-identity.md` e `.claude/skills/thoth-standards/references/accessibility.md`. Esta skill só acrescenta o que é específico de componentes.

## 1. Entenda o pedido e procure o que já existe

Procure o mesmo padrão em todo o catálogo, não só nos componentes, pelo nome, pela função e por sinônimos (uma "linha do tempo com marcos clicáveis" pode ser `timeline` ou `stepper`):

```bash
rg -il "<termo em português>|<termo em inglês>|<sinônimo>" src/catalog/components src/catalog/layouts
rg -i "<termo>" src/catalog/kit/items.json src/catalog/animations/definitions
```

Decida com o que encontrou:

| Situação | Caminho |
| --- | --- |
| Já existe um componente com o mesmo comportamento | Amplie-o (propriedade, variação ou estado), preservando o contrato. Veja "Alterar um componente existente". |
| O pedido é uma composição de componentes existentes numa tela | Skill `layout-creator`. |
| O pedido é só movimento (efeito, transição, microinteração) | Skill `animation-creator`. Se o movimento deve entrar num componente (um campo que treme no erro), pergunte se a pessoa quer a peça do laboratório, a mudança no componente ou as duas; a mudança no componente segue esta skill. |
| Precisa existir sem React | Skill `html-kit-creator`. |
| Padrão novo | Siga esta skill. |

Se a escolha mudar um contrato existente ou houver duas leituras razoáveis do pedido, pergunte ao usuário antes.

## 2. Defina tipo, categoria e lugar

- **Categoria**: um `id` de `componentCategories` (`src/catalog/categories.ts`). Categoria nova só com aprovação: precisa de nome, descrição, ícone do Hugeicons e de um perfil em `COMPONENT_PROFILE` (`src/features/export/markdown.ts`).
- **Id** em kebab-case, estável (vira URL e chave de dados guardados). Nome em português (`docs/TEXTOS.md`, "Nomes dos componentes React"); o nome técnico vem do arquivo de entrada.
- **Pasta** `src/catalog/components/<id>/` com `<Nome>.tsx` (e auxiliares, se houver) e `definition.tsx`.
- **Registro e exemplo executável** ficam juntos, e a escolha do arquivo não muda a ordem na lista (ela segue as categorias):

  | Arquivo do registro | Onde fica o `App.tsx` do exemplo |
  | --- | --- |
  | `components/registry.ts` (a base) | mapa `baseApps` em `components/sandbox-apps.ts`, com o `wrap` de lá |
  | `registry-extra-forms.ts` (campos e controles de formulário) | `extraFormsSandbox`, com o `wrap` do próprio arquivo |
  | `registry-extra-visual.ts` (gráficos, código, quadros, carrossel) | `extraVisualSandbox`, com o `wrap` do próprio arquivo |
  | `registry-extra-structure.ts` (navegação e estrutura: barra lateral, menus, árvores, áreas de rolagem) | `extraStructureSandbox`, com o `App.tsx` escrito por inteiro (o arquivo não tem `wrap`) |
  | `registry-extra-21st.ts` (lote por origem: padrões vindos do 21st.dev) | `extra21stSandbox`, com o `wrap` do próprio arquivo |

  Na dúvida, use o lote mais recente que combine com a peça ou `registry.ts`. Os lotes guardam o próprio mapa para não importar `sandbox-apps.ts` (evita ciclo); `sandbox-apps.ts` junta todos em `sandboxApps`. Um lote novo exige registrar o array em `registry.ts` e o mapa em `sandbox-apps.ts`: só crie com motivo.
- **Posição na prévia** (`layout`): `center` (padrão), `top` (alinha no topo, para peças que crescem para baixo, como `date-picker`, `tag-input` e `notification-center`) ou `fill` (largura total: tabelas, gráficos, faixas; a página empilha prévia, variações e código).
- **Regra: a peça fica centrada na prévia.** Toda peça que não é `fill` aparece no centro horizontal da área de prévia (o palco já centraliza `center` e `top`); não encoste a demonstração à esquerda com `w-full` ou margens próprias, e dê à demo uma largura própria (`w-[min(340px,100%)]`, `max-w-sm`). Use `top` só se a peça abre algo para baixo que sairia do palco; o padrão é `center`. Confira no navegador, em 1440 e 390 px, que o centro da peça coincide com o centro da prévia (diferença de até 24 px).

## 3. Implemente o componente

Siga [references/implementation-checklist.md](references/implementation-checklist.md). O essencial:

- Um arquivo copiável: só os imports permitidos, `cx` local, nada do app.
- API previsível: controlado e não controlado, `className` por último, textos padrão em português substituíveis, tipos exportados.
- Padrão WAI-ARIA do tipo de componente, teclado completo, foco visível, nomes acessíveis.
- Tokens, escala de texto, alturas de controle, temas claro e escuro sem código condicional.
- Seguro no servidor (SSR) e com movimento reduzido em tudo o que se move.

## 4. Escreva a definição

Modelo comentado em [references/definition-template.md](references/definition-template.md). Pontos que mais quebram:

- Cada chave de `controls` existe em `defaultProps`; valores de `select`/`segmented` estão nas opções; números dentro de `min`/`max`.
- `defaultProps` com valores primitivos (a Área de testes guarda só primitivos no link).
- Variações (`variants`) mostram configurações típicas; estados (`states`) mostram situações (vazio, erro, carregando, texto longo). Nomes únicos entre as duas listas.
- `files` lista a entrada primeiro e todo arquivo do catálogo que o código importa.
- `usage(props)` reflete as propriedades atuais e importa da entrada (`./<Nome>`) e de todo outro componente do catálogo que o trecho usa (`<Button>` também precisa de `import { Button } from './Button'`). `npm run check:snippets` (dentro do `verify`) compila o trecho de cada variação e estado, e o App.tsx, contra o componente real: mudou uma propriedade, ele aponta cada exemplo que ficou velho.
- `a11y` diz o que o teclado e o leitor de tela encontram, em frases para quem não é da área.
- `Preview` com dados de exemplo plausíveis, que funciona bem também reduzida no cartão da lista.

## 5. Integre ao laboratório

1. Acrescente a definição ao registro escolhido.
2. Escreva o `App.tsx` executável no mapa que corresponde ao registro (tabela do passo 2). Ele abre no editor, é o exemplo da exportação React e é compilado com TypeScript estrito: tipe os estados, caiba em 375 px (`w-full max-w-…`) e importe só arquivos que estão em `files`.
3. O app passa a usar o componente? Reexporte em `src/components/ui/index.ts`.
4. Resolva o lado HTML (passo 6).
5. Foto nova em `public/fotos/`? Créditos em `public/fotos/CREDITOS.md` (e aprovação do usuário para baixar).

Busca, contagens, início, SEO, favoritos e páginas vizinhas reconhecem o componente sozinhos.

## 6. Resolva o lado HTML

**Todo componente novo sai em React e em HTML, ou diz por que não sai** (decisão 0027, `docs/DECISIONS/0027-toda-peca-em-react-e-html.md`). O Orthos UI é outro projeto e não se altera daqui: o HTML que ele não tem nasce no THOTH. Siga a ordem e pare no primeiro degrau que servir:

| Ordem | Caminho | Quando | Relação no painel e no relatório |
| --- | --- | --- | --- |
| 1 | Equivalente do Orthos UI: `componentToKit` em `src/features/export/counterparts.ts`, com `note` sobre o que muda além do visual e dos nomes de opção | o item do Kit cobre o **comportamento principal** (par parcial fica de fora) | `counterpart` (Equivalente) |
| 2 | HTML nativo escrito no THOTH | sem equivalente, e o comportamento é a peça (assinatura, recorte de foto, kanban, editor) | `native` (Nativo) |
| 3 | HTML estático | sem equivalente e a peça é de apresentação (o visual é o que importa e não há comportamento que a pessoa espere copiar) | `static` (Estático) |

- **Procure o equivalente de verdade**: `rg -i "<termo>" src/catalog/kit/items.json` e abra o item em `/kit/<id>`; use a demo antes de ligar. Nome parecido não é comportamento igual.
- **Estático só com motivo.** Ele leva estrutura e visual no estado inicial, sem cliques, abrir e fechar nem animação. Componente em que o comportamento é a peça não ganha estático: vai para o degrau 2. A política fica na tabela à mão `src/features/export/static-policy.ts` e o HTML sai do build (`scripts/export-static.mjs`), etapas 6 e 7 da decisão.
- **HTML nativo (degrau 2)**: escreva o porte à mão em `src/catalog/components/<id>/html.ts` seguindo [`references/html-port.md`](references/html-port.md) (contrato, tokens, JS por atributos `data-`, acessibilidade equivalente e validação). É achado sozinho por `import.meta.glob`: não edite registro nem `static-policy.ts`.
- **Infraestrutura que ainda não existe**: se o degrau escolhido não tiver como ser gravado no código (sem lugar para o HTML nativo do componente, sem `static-policy.ts` ou sem o script), não improvise um formato. Entregue o componente com o HTML indisponível, diga o degrau que ele espera e o motivo, e registre a pendência na entrega para o usuário decidir.
- **Honestidade**: nunca chame de HTML o que é estático sem dizer "estático"; nem de idêntico o que é equivalente.

## 7. Verifique de verdade

Não declare pronto só porque compila. Mecânica dos comandos e do navegador em `.claude/skills/thoth-standards/references/verification.md`.

1. **Tipos**: `npm run verify` (tipos, testes, dependências, marca e catálogo; só os tipos: `npm run typecheck`).
2. **Contratos**: `node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:<id>`. Zero erros; leia cada aviso e resolva ou justifique. O aviso "Relatório atualizado?" é esperado depois de mudar o código da peça: o GitHub valida de novo depois do push.
3. **Página** `/components/<id>`: console sem erros; "Acessibilidade: nenhum problema nas verificações automáticas."; cada variação aplicada muda a prévia; o painel de código mostra React, o HTML com o selo de relação do degrau escolhido no passo 6 (ou o motivo de não haver) e o Markdown para IA.
4. **Área de testes** `/playground/<id>`: mude cada controle e confirme que a prévia responde; "Voltar ao padrão" volta.
5. **Temas**: claro e escuro, pela prévia e pelo app.
6. **Larguras**: 375 px sem rolagem lateral (página e prévia no modo celular); desktop.
7. **Teclado**: percorra a peça só com teclado; Esc fecha o que abrir e devolve o foco.
8. **Movimento reduzido**: com `prefers-reduced-motion: reduce`, nada essencial depende de animação.
9. **Editor**: `/code?component=<id>` roda o `App.tsx` sem "Não foi possível encontrar".
10. **Fora do THOTH**: "Validar agora" na página e `node scripts/check-exports.mjs --only=component:<id> --formats=react,html --no-write` (o `report.json` é gravado pelo GitHub Actions depois do push, não à mão). Status esperado em cada formato disponível: Aprovado ou Aprovado com dependências.
11. **Cartão** em `/components?category=<categoria>`: a prévia reduzida se entende.
12. **Medida**: `npm run export:coverage` (com `-- --faltando`, a lista das peças sem HTML). Ela lê o `report.json`, então só reflete o componente depois que a validação gravar o relatório; até lá, diga o resultado esperado, não uma medida.

Achou um problema? Corrija e repita a verificação afetada. Se algo não puder ser verificado (sem internet para o `check:exports`, navegador ocupado), diga exatamente o que ficou sem verificar.

## 8. Entregue

Relate: arquivos criados e alterados, decisões (categoria, lote, o degrau do lado HTML com a relação ou o motivo de não haver HTML), o resultado de cada verificação com a evidência (saída do comando, texto do relatório de acessibilidade, medida de largura) e o que ficou pendente. Não faça commit, push ou deploy sem pedido. Para uma revisão independente, o usuário pode pedir a skill `element-auditor`.

## Alterar um componente existente

- Leia a interface de propriedades atual antes de acrescentar algo: a propriedade pedida pode já existir, com o mesmo nome ou outro. Se existir, mostre ao usuário e pergunte o que falta.
- Não renomeie propriedades, valores, exports ou o id. Propriedade nova é opcional, com padrão que mantém o comportamento atual.
- Antes de mexer, veja quem usa a entrada ("Quem usa" no inspetor, que também dá os ids e o comando de validação; ou `rg "components/<pasta>/<Arquivo>" src`): telas, outros componentes, guias e o próprio app (se estiver em `src/components/ui/index.ts`).
- Depois, verifique o componente e cada consumidor relevante, e rode a validação de todos: `node scripts/check-exports.mjs --only=component:<id>,layout:<tela-que-usa> --no-write`.
- Componente antigo com id diferente da pasta ou com várias definições num arquivo continua assim.
