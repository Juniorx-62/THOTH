# Plano de melhorias: THOTH, Orthos UI e GLYPHOS (novembro de 2026)

Resultado de uma pesquisa de referências na web e do que foi decidido para cada projeto. Os números das fontes são autodeclarados (marketing ou blogs), não verificados.

## Referências pesquisadas

- **21st.dev**: registro comunitário de componentes React (shadcn/Tailwind) com mais de 12 mil componentes, templates de página inteira e temas. O código é copiado para o projeto, não importado. Tem também uma seção de ícones que busca por significado em várias bibliotecas ([21st.dev](https://21st.dev/?tab=home), [ícones](https://21st.dev/icons)).
- **Bibliotecas de blocos** (Shadcnblocks, Tailark, Aceternity, Magic UI): vendem seções de página e templates multipágina; o diferencial é o template completo, não só o bloco ([review](https://dev.to/ausrobdev/top-5-shadcn-ui-block-libraries-2026-in-depth-review-4inb)).
- **Bibliotecas de ícones** (Lucide, Phosphor, Iconify): copiar como SVG/JSX, ajustar tamanho, cor e espessura do traço, vários pesos, busca por significado ([comparativo](https://dev.to/svgicons/lucide-vs-tabler-vs-phosphor-which-free-icon-set-fits-your-ui-4ocl), [Iconify](https://iconify.design/docs/)).

## THOTH

| Melhoria | Estado |
| --- | --- |
| **Aba "Modelos de site"** (`/sites`): sites inteiros montados com as seções do catálogo, com prévia em três larguras, mapa de páginas, direção visual, checklist e "Copiar para IA" | **Feita**: 8 modelos (SaaS, lista de espera, agência, loja, blog, app, evento, institucional) |
| Cada site com páginas internas navegáveis (preços, produto, artigo) em vez de só a página inicial | **Feita**: seletor de páginas na prévia, cada página com suas seções, menu e rodapé |
| **Copiar prompt** (padrão 21st.dev): botões "Copiar prompt do site" e "Copiar prompt da página", com objetivo, direção, seções com estrutura e grade, requisitos técnicos e checklist, prontos para colar numa IA | **Feita** |
| Novo componente **Raspadinha** (`scratch-reveal`), do Ink Reveal do 21st.dev | **Feita** |
| **Famílias de efeitos** (fundos, cursor, texto, clique): cada família é um só componente com o efeito escolhido dentro; página nova com palco grande, seletor com miniaturas e ajustes do efeito | **Feita** (3D, rolagem e entrada seguem avulsos) |
| **Estúdio de shaders e degradês** (`/studio`): degradê linear, radial, cônico, malha e shader fluido; cores, movimento e granulado; site de teste (aplicativo, loja, portfólio), contraste do texto, salvar no navegador, abrir em nova guia e copiar o código | **Feita** (primeira versão) |
| 13 modelos de site, "Abrir em nova guia" (`/sites/ver/<id>`) | **Feita** |
| Exportar o site inteiro (um arquivo por seção + página que as une) | Próxima |
| Modelos enviados pela pessoa (importar uma composição própria de seções) | Ideia |
| Engenharia reversa assistida: colar a URL de uma referência e gerar o briefing de seções, tokens e tipografia | Ideia (exige cuidado com direitos autorais: só estrutura e medidas, nunca o código ou o texto copiado) |

## Orthos UI

Plano, ainda não implementado: página de **modelos de página em HTML puro** espelhando os modelos de site do THOTH (mesmas seções, sem React); comando de **copiar o componente com CSS e JS recortados** direto da prévia; busca por sinônimos na documentação.

## GLYPHOS

**Correção:** a primeira versão deste plano propunha ajuste de traço, sprite em lote, busca por sinônimos e coleções por uso. Foi escrita sem ler o projeto: os quatro já existem (controle de traço, `sprite.svg` e ZIP, léxico pt/en, coleções temáticas).

**Feito:** exportação em **Vue 3** e **Svelte 5** (props de tamanho, cor e traço), com teste unitário. Pendente: incluir Vue e Svelte no ZIP em lote e conferir os componentes gerados compilando em Vue e Svelte de verdade.

## Como conferir

`bun run typecheck`, `bun run build`, `bun run check:pages` e `bun run check:seo` no THOTH. Os dois últimos validam as páginas e o SEO das novas rotas `/sites`.
