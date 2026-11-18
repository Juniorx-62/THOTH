<p align="center">
  <img src="brand/logo/thoth-on-color.svg" alt="THOTH" width="260">
</p>

<p align="center"><strong>Laboratório de front-end</strong> · componentes, animações, telas, tokens de design, código e referências num só lugar.</p>

O THOTH reúne, numa interface em português, 82 componentes React, 85 componentes em HTML, CSS e JavaScript puro (o Kit HTML), 66 animações, 25 modelos de tela, guias de padrões, um editor de código e um editor de tokens de design. Cada peça tem prévia ao vivo e mostra o código que roda de verdade. Ela pode sair do THOTH em React, em HTML ou como especificação para uma IA. O que é seu (favoritos, histórico, referências, trechos e tokens) fica no seu navegador.

Site: <https://thoth-lab.vercel.app>

## Princípios

- **O código mostrado é o que roda.** As prévias usam os componentes reais, e o código exibido é o próprio arquivo-fonte, importado com `?raw`. O THOTH é feito com os componentes que cataloga.
- **Local-first.** Não há cadastro nem servidor de dados. Tudo fica no navegador, com cópia de segurança em JSON.
- **Peças portáteis.** A exportação monta o projeto a partir dos mesmos arquivos e é validada fora do THOTH, em projetos limpos.
- **Feito em casa.** Nenhuma biblioteca de componentes, de estado ou de gráficos. Posicionamento flutuante, tabelas, gráficos e stores são do próprio projeto.
- **Para quem não programa também.** Cada tela é escrita para quem não é da área, seguindo o guia [docs/TEXTOS.md](docs/TEXTOS.md).
- **Acessível por padrão.** Padrões WAI-ARIA, verificação automática de acessibilidade nas prévias e respeito ao movimento reduzido.

## Áreas do laboratório

| Área | Rota | O que tem |
| --- | --- | --- |
| Início | `/` | O que é o THOTH e como usar, uma vitrine ao vivo e o seu espaço: vistos por último, favoritos e sugestões |
| Componentes | `/components` | 82 componentes React em 28 categorias, com variações, estados, propriedades, código e verificação de acessibilidade |
| Kit HTML | `/kit` | 85 componentes e telas da biblioteca [Orthos UI](https://orthos-ui.vercel.app/), com demonstração isolada, opções, guia de uso e versão para React |
| Área de testes | `/playground/:id` | Propriedades editáveis, largura da prévia ajustável e um inspetor no estilo do DevTools (medidas, cores, contraste, caixa e **Copiar CSS**). O link guarda a configuração |
| Animações | `/animations` | 66 animações em 11 categorias, com reproduzir, pausar, duração, atraso, curva de aceleração e código ao vivo |
| Modelos de tela | `/layouts` | 25 telas completas, responsivas por container queries, com a anatomia e os componentes que cada uma usa |
| Guias | `/guides` | Como combinar componentes em situações reais, com exemplos ao vivo |
| Editor de código | `/code` | CodeMirror com vários arquivos, console e execução isolada: HTML, CSS e JS funcionam offline; React e TSX, pelo esm.sh |
| Sistema de design | `/design-system` | Cores (com contraste WCAG), fontes, espaçamentos, cantos, sombras, bordas e opacidade, com exportação em CSS ou JSON |
| Inspirações | `/inspiration` | Referências com link, imagem, categoria, etiquetas e notas, com busca, filtros e exibição em grade ou lista. Colar ou soltar um link ou uma imagem já abre o formulário preenchido |
| Favoritos · Configurações | `/favorites` · `/settings` | Favoritos de tudo; tema, movimento, código, cópia de segurança e volta ao padrão |

Em todo o laboratório há busca global (`Ctrl K` ou `⌘K`), atalhos de navegação (`g c`, `g k`, `g a`…; `?` mostra a lista) e Anterior/Próximo entre as peças, também pelas teclas `j` e `k`.

## Levar uma peça para outro projeto

Componentes, itens do Kit HTML, animações e modelos de tela têm o mesmo painel de código, com três saídas:

| Saída | O que entrega |
| --- | --- |
| **React** | Os arquivos reais, nas pastas que os imports esperam, o `thoth-theme.css` (tokens e utilitários para Tailwind CSS 4), um exemplo e o `.zip` de um projeto Vite pronto para rodar |
| **HTML** | HTML, CSS e JavaScript puro. Para um componente React, o equivalente do Kit HTML quando existe, marcado como "equivalente, não idêntico" |
| **Markdown para IA** | Uma especificação completa (objetivo, visual, comportamento, propriedades, acessibilidade e código de referência) para pedir a implementação a uma IA. O botão **Copiar para IA** copia o mesmo texto |

Num projeto com Tailwind CSS 4, o tema exportado entra logo depois do Tailwind:

```css
@import "tailwindcss";
@import "./thoth-theme.css";
```

Cada exportação mostra as dependências, o passo a passo, a portabilidade e o resultado da validação fora do THOTH. O script `check:exports` monta um projeto limpo para cada exportação, compila e executa no Chrome. Na página, **Validar agora** roda a exportação no ambiente isolado do editor. Os detalhes estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#exportação-react-html-e-markdown-para-ia).

## Tecnologias

| Camada | O que usa |
| --- | --- |
| Interface | React 19, TypeScript, Tailwind CSS 4, Motion, Hugeicons (`@hugeicons/react` e `@hugeicons/core-free-icons`) e as fontes Geist empacotadas, que funcionam offline |
| Aplicação | TanStack Start (SSR e rotas por arquivo), Vite 8 e Nitro, que gera o servidor para a Vercel, para Node e para outros ambientes |
| Editor de código | CodeMirror 6; Lezer, que também colore os blocos de código estáticos; Sucrase, que transpila TSX no navegador e só carrega quando é usado |
| Dados | IndexedDB, com localStorage e memória como reserva, sem bibliotecas |
| Kit HTML | Orthos UI, servido como arquivos estáticos em `public/kit/` |
| Ferramentas | Bun (pacotes), Node.js (scripts) e Chrome ou Edge (verificações e miniaturas) |
| Publicação | Vercel |

## Arquitetura em resumo

- **Catálogo** (`src/catalog`): o conteúdo é código versionado, organizado em registries tipados. As páginas leem o catálogo por `src/catalog/index.ts`.
- **Dados do usuário** (`src/data`): stores com uma API por domínio (`toggleFavorite`, `createReference`…) sobre um driver de persistência (IndexedDB → localStorage → memória). A interface nunca acessa o armazenamento direto.
- **Exportação** (`src/features/export`): montada sob demanda a partir dos arquivos do catálogo, seguindo os imports reais. Não existe uma segunda cópia do código.
- **Isolamento:** o código do editor roda num iframe com `sandbox` e sem `allow-same-origin`, sem acesso ao DOM nem aos dados do THOTH. As demos do Kit HTML ficam em iframes próprios, para que os estilos globais da biblioteca não alcancem o app.
- **Tokens:** `brand/tokens/source.ts` gera o CSS da marca nos namespaces do Tailwind 4. A paleta padrão do Tailwind é removida, então só existem as cores da marca.

A arquitetura completa está em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). O diagnóstico mais recente, com o plano de evolução, está em [docs/audits/ARCHITECTURE_REVIEW.md](docs/audits/ARCHITECTURE_REVIEW.md).

## Estrutura

```
THOTH/
├── brand/          identidade visual: geometria do logo, tokens (fonte e CSS gerado) e diretrizes
├── docs/           arquitetura, desenvolvimento, testes, decisões, convenções, textos, SEO, auditorias e histórico
├── public/         ícones, manifest, fotos dos exemplos e o Kit HTML (orthos.css, orthos.js, mídia e miniaturas)
├── scripts/        geração da marca, importação do Kit HTML, miniaturas e verificações (verify, check:*)
└── src/
    ├── routes/     páginas (rotas por arquivo) e as rotas de servidor de sitemap, robots e llms.txt
    ├── catalog/    componentes, Kit HTML, animações, modelos de tela, guias, exemplos e o índice leve
    ├── features/   lógica e partes de cada área: exportação, sandbox, inspetor, editor, busca, SEO…
    ├── components/ casca do app, UI kit (reexporta o catálogo), blocos de código e prévias
    ├── data/       stores, drivers de persistência, cópia de segurança e conteúdo inicial
    ├── lib/        utilitários: busca, cor e contraste, atalhos, análise de código, SEO
    └── styles/     app.css, catalog.css (vai junto no tema exportado) e code.css
```

## Requisitos

- Node.js 22.22 ou mais recente, a versão mínima do Nitro.
- [Bun](https://bun.sh), opcional: o `bun.lock` é o lockfile do projeto, e é com ele que a Vercel instala. Nenhum script exige Bun.
- Chrome ou Edge, para os scripts `kit:*`, `og`, `check:pages` e `check:exports`. Se o navegador estiver em outro lugar, defina `CHROME_PATH`.

## Executar localmente

```bash
bun install
```

```bash
npm run dev
```

Abra <http://localhost:3000>. Sem o Bun, `npm install` também funciona; a diferença é que as versões vêm das faixas do `package.json`, não do `bun.lock`.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com SSR e recarga automática, na porta 3000 |
| `npm run build` | Build de produção (cliente e servidor). Não confere tipos |
| `npm run preview` · `npm run start` | Serve o build de produção (`start` roda o servidor Node de `.output/`; `PORT` define a porta) |
| `npm run verify` | O portão antes do push, em menos de um minuto: tipos, testes, regras de dependência, marca e catálogo |
| `npm test` | Testes automatizados (`src/**/*.test.ts`) |
| `npm run brand` | Regenera logos, ícones, tokens e as cores do manifest a partir de `brand/geometry.ts` e `brand/tokens/source.ts` |
| `npm run catalog:index` | Regenera o índice leve do catálogo depois de incluir ou renomear peças |
| `npm run kit:import <pasta>` · `npm run kit:thumbs [ids]` | Importa o Kit HTML de uma cópia do Orthos UI; gera as miniaturas nos dois temas |
| `npm run check:pages` | Abre todas as páginas no desktop e no celular e aponta erros no console e conteúdo que passa da tela |
| `npm run check:exports` | Valida cada exportação fora do THOTH e grava `src/features/export/report.json` |
| `npm run check:seo` | Confere o SEO técnico de todas as páginas do sitemap |
| `npm run og` | Gera a imagem de compartilhamento (`public/og/thoth.jpg`) |

A lista completa, com as variáveis de ambiente, está em [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). `bun run <script>` também funciona.

## Build e publicação

```bash
npm run verify
```

```bash
npm run build
```

O Nitro detecta onde o build roda:

- **Vercel:** use a predefinição **TanStack Start** e mantenha build, saída e instalação no padrão. A Vercel instala com Bun, roda `bun run build`, e o Nitro gera `.vercel/output`. Cada push na `main` publica o site.
- **Node (VPS, Docker):** `npm run build` e depois `npm run start`.

O endereço usado nos links canônicos, no sitemap e no Open Graph vem de `VITE_SITE_URL` (o padrão é `https://thoth-lab.vercel.app`). Depois de publicar, confira o SEO com `npm run check:seo -- https://thoth-lab.vercel.app`, como descreve [docs/SEO.md](docs/SEO.md).

## Desenvolver

1. Rode `npm run dev` e confira a mudança nos temas claro e escuro, em 375 px e no desktop.
2. Antes de cada push, rode `npm run verify`.
3. Se mudou algo que aparece nas páginas, rode `npm run check:pages` no build de produção. Se mudou algo que é exportado, rode `npm run check:exports` e faça commit do `report.json`. O que cada verificação cobre está em [docs/TESTING.md](docs/TESTING.md).
4. Para incluir conteúdo, siga [docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md). Para o estilo do código, siga [docs/CONVENTIONS.md](docs/CONVENTIONS.md).

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [Arquitetura](docs/ARCHITECTURE.md) | Camadas e regras de dependência, catálogo e índice leve, dados, rotas, Kit HTML, exportação, tokens e isolamento |
| [Desenvolvimento](docs/DEVELOPMENT.md) | Ambiente, scripts, variáveis, publicação e trabalho em paralelo |
| [Testes e verificações](docs/TESTING.md) | O portão `verify`, as verificações lentas e o que cada uma cobre |
| [Adicionar conteúdo](docs/ADDING_CONTENT.md) | Componentes, categorias, animações, telas, exemplos, Kit HTML e referências, passo a passo |
| [Convenções](docs/CONVENTIONS.md) | Tokens, componentes copiáveis, acessibilidade, dados e nomes |
| [Decisões](docs/DECISIONS/README.md) | Por que o THOTH é como é: local-first, catálogo como código, sandbox, Kit HTML |
| [Textos da interface](docs/TEXTOS.md) | Como escrever para quem não é da área |
| [SEO](docs/SEO.md) | Metadados, sitemap, dados estruturados e conferência depois do deploy |
| [Marca](brand/guidelines/brand-guidelines.md) | Identidade visual, uso do logo e linguagem visual |
| [Revisão de arquitetura](docs/audits/ARCHITECTURE_REVIEW.md) · [Auditoria de elementos](docs/audits/ELEMENTS_AUDIT.md) | As auditorias de novembro de 2026, com evidências e o que foi corrigido |
| [Skills do Claude Code](.claude/skills/) | Padrões compartilhados e fluxos para criar componentes, itens do Kit HTML, animações e modelos de tela, e para auditar qualquer peça com evidências |

Registros de auditorias e melhorias anteriores ficam em [docs/history/](docs/history/README.md).

## Limitações conhecidas

- Rodar React no Editor de código, e **Validar agora** numa exportação React, precisa de internet: React, Motion, Hugeicons e o Tailwind do ambiente isolado vêm do esm.sh e do jsDelivr. Projetos em HTML, CSS e JS rodam offline.
- A versão HTML de um componente React é o equivalente do Kit HTML (mesmo padrão e comportamento, com outro visual e outros nomes de opção). Ela existe para 52 dos 82 componentes; para os demais, use o Markdown para IA. Animações em Motion só saem em React.
- Os componentes React exportados precisam do Tailwind CSS 4. O `thoth-theme.css` ajusta as escalas que o Tailwind também tem (`text-base` passa a ter 14 px).
- As páginas que mostram prévias (componentes, animações, telas, início) carregam o catálogo React inteiro. As demais, o menu e a busca usam um índice leve; o detalhe do Kit HTML, o código-fonte das abas, o editor e o transpilador só carregam quando são usados.
- Não há sincronização entre dispositivos. Para levar os dados, use a cópia de segurança em JSON (Configurações → Dados). Ao restaurar, o arquivo inteiro é conferido antes: se alguma parte estiver danificada, nada muda.
- As imagens de referência ocupam a cota de armazenamento do navegador. Elas são reduzidas para no máximo 1600 px, em WebP, e o uso aparece em Configurações.
- O posicionamento flutuante (dica, balão, menu, lista de opções) é próprio. Ele não acompanha elementos dentro de áreas com rolagem aninhada durante transformações complexas.
- A verificação automática de acessibilidade cobre os erros mais comuns. Ela não substitui um teste com leitor de tela.

## Créditos e licenças

- **Ícones:** Hugeicons, conjunto gratuito (traço arredondado de 1,5 px), sob a licença MIT.
- **Kit HTML:** biblioteca Orthos UI. Os ícones das demos também são do Hugeicons (MIT).
- **Fotos:** Unsplash, sob a Licença da Unsplash: as do [Kit HTML](public/kit/assets/fotos/CREDITOS.md) e as dos [exemplos React](public/fotos/CREDITOS.md).
- **Vídeo:** *Floresta no outono*, montagem de 31 segundos em 4K com cinco vídeos do Pexels, sob a [Licença do Pexels](https://www.pexels.com/pt-br/license/) ([créditos](public/kit/assets/video/CREDITOS.md)).

O repositório ainda não tem um arquivo de licença para o código do THOTH.
