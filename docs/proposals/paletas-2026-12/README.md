# Revisão das paletas alternáveis (dezembro de 2026)

Decisão registrada no [ADR 0028](../../DECISIONS/0028-paletas-alternaveis-revisadas.md). Branch `claude/revisao-paletas-248e77`, com `trabalho/identidade-e-recuperacao` mesclado (o ADR era 0027 e virou 0028, porque o 0027 já é "Toda peça em React e HTML"). As evidências abaixo são do estado depois do merge.

## 1. Onde há troca de paleta

| # | Paleta | Onde vive | Onde aparece |
| --- | --- | --- | --- |
| A | Marca THOTH (limão `#FFF21A`, lavanda `#A668FF` / `#7036D6`, carvão `#171717`, papel `#F7F6F0`) | `brand/tokens/source.ts` → `colors.css` | O site inteiro; é a primeira opção de "Marca da prévia" |
| B | Conjuntos do Sistema de design criados pela pessoa | `src/data/stores/token-sets.ts` (`allTokenSets`) | Sistema de design e "Marca da prévia" |
| C | Marcas por segmento | `src/data/models/segment-themes.ts` (`segmentTokenSets`) | Seletor "Marca da prévia" em `src/routes/layouts/$layoutId.tsx` |
| D | Tema das configurações (Escuro, Claro, Do sistema) | `src/routes/settings.tsx`, `src/data/stores/settings.ts` | Configurações; não há cor de destaque configurável |
| E | Esquemas do Seletor de tema | `src/catalog/components/theme-picker/schemes.ts` (antes no `definition.tsx`) e o exemplo de `sandbox-apps.ts` | `/components/theme-picker` |
| F | Cores prontas do Seletor de cor | `src/catalog/components/color-picker/definition.tsx` | `/components/color-picker` |
| G | Degradê padrão e 20 predefinições do Estúdio | `src/features/studio/model.ts` (`DEFAULT_STATE`, `PRESETS`) e o padrão de `FlowShader.tsx` | `/studio` |

Fora da revisão: as cores de séries dos gráficos (donut, radar, kanban, avatar) não são escolhidas pela pessoa, e o Orthos UI não pode ser alterado.

## 2. Critério e referências
O que se repete nas referências atuais:
- **Neutros quentes no lugar do cinza frio** e um único acento forte. A cor Pantone de 2026 é um branco ([Pantone](https://www.pantone.com/articles/press-releases/pantone-announces-color-of-the-year-2026-cloud-dancer), [NPR](https://www.npr.org/2025/12/04/nx-s1-5632651/pantones-color-of-the-year-2026-white)); a de 2025 era um marrom.
- **Escalas perceptuais:** o Tailwind 4 grava a paleta em oklch ([Tailwind, cores](https://tailwindcss.com/docs/color)); o shadcn oferece bases neutras que diferem só no croma, Stone puxando para o quente ([shadcn, temas](https://ui.shadcn.com/docs/theming)); o Linear gera temas em LCH a partir de base, acento e contraste, com menos azul nos neutros ([Linear, redesenho](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- **Escalas com papéis e contraste garantido:** Radix Colors separa fundo, componente, borda, sólido e texto em 12 passos ([Radix](https://www.radix-ui.com/colors), [a escala](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)); o Geist se define como "alto contraste e acessível" ([Geist, cores](https://vercel.com/geist/colors)).
- **Terrosos, sálvia, oliva, terracota e ocre** em alta; o neon e o degradê roxo-rosa vistos como gastos, com o neon sobrevivendo só como acento pequeno ([Adobe](https://www.adobe.com/express/learn/blog/what-trending-color-palettes-mean), [Lounge Lizard](https://www.loungelizard.com/blog/web-design-color-trends/), [Updivision](https://updivision.com/blog/post/ui-color-trends-to-watch-in-2026), [Screenhance](https://screenhance.com/blog/mockup-trends-2026)). Malhas de degradê seguem em uso, com granulado e tons suaves ([Kittl](https://www.kittl.com/blogs/grainy-blur-effect-stl/)).

As fontes de tendência são blogs de design: serviram de direção, e o contraste foi medido, não suposto. Nenhuma paleta copia a marca de um produto.

## 3. Antes e depois

Contraste: os pares de `scripts/check-contrast.mjs` (texto, texto discreto, botão, destaque, foco, avisos) mais a borda de campo (`border-strong` ≥ 3:1). "Falhas antes" é a medição das paletas antigas.

### C. Marcas por segmento (prévia dos modelos de tela)

| Paleta | Decisão | Antes (escuro / claro, ação) | Depois (escuro / claro, ação) | Falhas antes → depois |
| --- | --- | --- | --- | --- |
| Café | Ajustar | `#D9A066` / `#B5651D`; destaque e foco herdados (lavanda e limão) | `#D9A066` / `#9C5517`; destaque ameixa `#C9A6E0` / `#6E4A8C`; texto creme | Botão claro 4,34:1; borda 1,95 e 1,78 → nenhuma |
| Viagens | Ajustar | Ciano `#3FC1D9` / `#0E7C97` sobre azul-gelo `#F2F8FB` | Verde-mar `#7CC4C9` / `#1F6A72` sobre areia `#F6F4EF`; destaque coral | Texto discreto 4,46:1; borda 2,69 e 1,67 → nenhuma |
| Esporte | Aposentar o verde elétrico | Lima `#A3E635` / `#3F7D0B` (quase o limão do THOTH) | Grafite com laranja-sinal `#FF6B2C` / `#C2410C` | Borda 2,34 e 1,71 → nenhuma |
| Ateliê | Nova | — | Papel `#F4F2ED` e tinta `#1C1A17`, terracota `#E59572` / `#A9471F`, destaque ardósia | — → nenhuma |
| Bem-estar | Nova | — | Sálvia `#A9C29B` / `#4A6640` sobre oliva e creme, destaque mel | — → nenhuma |
| Produto digital | Nova | — | Índigo `#A9ABF5` / `#4440A8` sobre neutros quentes, destaque argila | — → nenhuma |

### E. Seletor de tema

| Esquema | Decisão | Antes | Depois |
| --- | --- | --- | --- |
| Oceano | Aposentar: navy e ciano genéricos | `#0B1E2D`, ação `#3FB8E0` | Sai; entra **Grafite** `#141413`, um só acento `#8FA7FF` |
| Floresta | Ajustar: verde-limão saturado | `#10201A`, ação `#7FD66B` | **Sálvia** `#141A15`, ação `#A9C29B`, escolhido `#D9B26A` |
| Areia | Manter, com ajuste | Texto discreto `#8F8266` a 3,28:1 | Texto discreto `#6B5F48` (AA), ação `#A9471F` |
| Névoa | Nova (faltava um segundo claro) | — | `#EEEFF3`, ação `#5457C2`, escolhido `#B0507A` |

### F. Seletor de cor (cores prontas)

| Antes | Decisão | Depois |
| --- | --- | --- |
| Limão `#FFF21A`, Lavanda `#A668FF` | Manter (são da marca) | Iguais |
| Ciano `#6FB3E0` | Ajustar | Ardósia `#5B7FA6` |
| Verde `#45B97C` | Ajustar | Sálvia `#7E9C76` |
| Laranja `#F08A3E` | Ajustar | Ocre `#C99A3E` |
| Vermelho `#FF5C7C` | Ajustar | Terracota `#C2643F` |
| Roxo `#8B5CF6` | Aposentar: repetia a Lavanda | Índigo `#4F55C4` |
| Osso `#F6F6F0`, Grafite `#1D1D1B` | Manter | Iguais |

### G. Estúdio de shaders

Pior contraste do texto (que o Estúdio escolhe sozinho) contra as cores do degradê:

| Predefinição | Decisão | Antes | Depois |
| --- | --- | --- | --- |
| Padrão (malha) | Ajustar: o degradê azul-roxo-rosa de sempre | `#0b1020 #1d4ed8 #7c3aed #ec4899`, 3,53:1 | `#121120 #2e2a6b #6b3a5c #8a4a32` (índigo e argila), 6,76:1 |
| Neon (cônico) | Aposentar | Ciano e roxo neon, 1,81:1 | **Duna** `#f3ebdd #e6cfae #d9b48f`, 10,16:1 |
| Prisma (cônico) | Aposentar: arco-íris | 5 matizes saturados, 2,15:1 | **Opala** `#ece6f6 #d8ecef #f5e4da`, 15,87:1 |
| Floresta (malha) | Ajustar | `#84cc16` lima, 1,98:1 | Musgo `#0f1a12 #2c4a32 #56724a #355449`, 5,38:1 |
| Plasma (shader) | Ajustar | Roxo, rosa e amarelo, 1,53:1 | `#0f0d14 #3d2470 #86385c #94542a`, 5,90:1 |
| Pôr do sol, Oceano, Lavanda, Grafite, Papel, Eclipse, Aurora, Algodão-doce, Vinho, Fluxo azul, Brasa, Neblina e as 4 de código | Manter | — | Iguais. São demonstrações de degradê de claro a escuro: o Estúdio já mostra o veredito de contraste de cada uma |

### A, B e D
- **A, marca THOTH:** manter. É a identidade em vigor (ADR 0017) e já passa no `check-contrast`.
- **B, conjuntos da pessoa:** não são do THOTH; nada muda.
- **D, tema das configurações:** manter; não há paleta de destaque para revisar.

## 4. Evidências

### `npm run verify` (07/12/2026, depois do merge)
```
✓ Tipos (tsc --noEmit)
✓ Testes
✓ Dependências
✓ Marca
✓ Catálogo
✓ Exclusões
✓ Contraste
✓ Fotos
✓ Exemplos de uso
Tudo certo para o push.
```

Os testes de contraste novos (`segment-themes.test.ts`, `schemes.test.ts`, `studio/model.test.ts`): 16 de 16 passando.

### Exportação das peças alteradas
`node scripts/check-exports.mjs --only=component:color-picker,component:theme-picker --no-write`, depois do merge: as duas passam (`component.react.pass-deps 2`). O `report.json` não foi regravado; a validação oficial roda no GitHub Actions depois do push na main.

### No navegador
Servidor de desenvolvimento na porta 3217, Chrome sem janela (`scripts/lib/chrome.mjs`), 1280 px. Para cada marca e tema, o roteiro escolheu "Segmento: …" na prévia de `/layouts/landing-page` e de `/layouts/record-detail` (tela nova do branch mesclado) e leu as variáveis aplicadas. As 24 combinações (2 telas × 6 marcas × 2 temas) bateram com os valores esperados e o console ficou sem erros. Na primeira rodada, a primeira combinação falhou porque o servidor ainda estava frio; na segunda rodada, as 24 passaram.

| Marca | Escuro (`--color-primary`, fundo) | Claro (`--color-primary`, fundo) |
| --- | --- | --- |
| Café | `#D9A066`, `#1A1410` | `#9C5517`, `#FBF6EE` |
| Viagens | `#7CC4C9`, `#0F1719` | `#1F6A72`, `#F6F4EF` |
| Esporte | `#FF6B2C`, `#121212` | `#C2410C`, `#F5F5F2` |
| Ateliê | `#E59572`, `#161514` | `#A9471F`, `#F4F2ED` |
| Bem-estar | `#A9C29B`, `#131612` | `#4A6640`, `#F4F5EF` |
| Produto digital | `#A9ABF5`, `#131218` | `#4440A8`, `#F7F6F3` |

Capturas nesta pasta:
- Marcas na página de apresentação: `segmento-<marca>-dark.png` e `segmento-<marca>-light.png` (cafe, viagens, esporte, atelie, bem-estar, produto-digital).
- Marcas no detalhe de registro: `record-detail-segmento-<marca>-dark.png` e `-light.png`.
- Seletor de tema: `theme-picker-dark.png`, `theme-picker-light.png`. Seletor de cor: `color-picker-dark.png`, `color-picker-light.png`.
- Peças novas do branch mesclado, nos dois temas: `filter-bar-*.png`, `phone-field-*.png`. Elas não têm paleta própria e seguem os tokens.
- Estúdio: `estudio-padrao.png`, `estudio-duna.png`, `estudio-opala.png`, `estudio-floresta.png`, `estudio-plasma.png`.

### Imagens de compartilhamento
`THOTH_URL=http://localhost:3217 npm run og:pieces -- color-picker theme-picker`: as duas foram regeradas (`public/og/components/color-picker.jpg` e `theme-picker.jpg`). Na primeira tentativa, a prévia do color-picker não montou a tempo e ele foi refeito sozinho. A lista `src/features/seo/og-images.json` não mudou. A imagem geral do site (`public/og/thoth.jpg`) não mostra nenhuma paleta revisada.
