# 0028. Paletas alternáveis revisadas: neutros quentes, um acento só e AA testado

Data: 2026-12-07. Status: aceita.

## Contexto
O THOTH oferece paletas para trocar em quatro lugares: as marcas por segmento da prévia dos modelos de tela (`src/data/models/segment-themes.ts`), os esquemas de exemplo do Seletor de tema, as cores prontas do Seletor de cor e as predefinições do Estúdio de shaders. Algumas tinham envelhecido: ciano e verde-limão elétricos, o degradê azul-roxo-rosa e o arco-íris cônico. As referências de 2025 e 2026 (Tailwind 4 em oklch, as bases neutras do shadcn, Radix Colors, Geist, o tema em LCH do Linear e a cor Pantone de 2026) apontam para neutros quentes, tons dessaturados e um só acento forte. Além disso, nada conferia o contraste dessas paletas: três marcas tinham a borda de campo abaixo de 3:1 e o Café claro tinha o texto do botão a 4,34:1.

## Decisão
- **Marcas por segmento:** Café e Viagens ajustados; o verde elétrico do Esporte sai e o segmento passa a usar grafite com um só acento laranja-sinal. Entram Ateliê (papel e terracota), Bem-estar (sálvia e oliva) e Produto digital (índigo sobre neutros quentes). Cada marca define também texto, destaque (`accent`) e foco (`ring`), para não herdar o limão e a lavanda do THOTH.
- **Seletor de tema:** Oceano sai (vira Grafite), Floresta vira Sálvia, Areia fica com o texto discreto mais escuro e entra Névoa (clara). Os esquemas passam a morar em `schemes.ts`.
- **Seletor de cor:** Ciano, Verde, Laranja, Vermelho e Roxo dão lugar a Índigo, Ardósia, Sálvia, Ocre e Terracota. Limão, Lavanda, Osso e Grafite ficam.
- **Estúdio:** o degradê padrão vira índigo e argila; Neon e Prisma saem e entram Duna e Opala; Floresta e Plasma ficam com cores menos saturadas.
- **Contraste testado:** `segment-themes.test.ts` confere nas marcas os mesmos pares de `check-contrast.mjs`, mais a borda de campo. `schemes.test.ts` confere os esquemas e `model.test.ts` as predefinições revisadas do Estúdio (texto ≥ 4,5:1 sobre todas as cores).
- **Hexadecimal:** as paletas continuam em hexadecimal, porque o projeto inteiro (tokens da marca, `check-contrast`, Estúdio) usa hexadecimal. O oklch serviu para escolher os tons, não para gravá-los.

## Consequências
- São só dados em arrays: nada vai para `archive/`. A lista do que saiu está no CHANGELOG (o relatório com capturas saiu do repositório; fica no histórico do Git).
- Uma paleta nova que não passe em AA quebra `npm test`, e com ele o `verify`.
- Quem tinha escolhido "Oceano" ou "Floresta" no Seletor de tema volta à primeira opção: a escolha não é salva, só existe na demonstração.
