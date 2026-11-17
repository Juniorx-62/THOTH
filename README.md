<p align="center">
  <img src="brand/logo/thoth-on-color.svg" alt="THOTH" width="260">
</p>

<p align="center"><strong>Laboratório de front-end</strong> · componentes, animações, telas, tokens de design, código e referências num só lugar.</p>

---

O THOTH é um laboratório pessoal de front-end, que guarda tudo no próprio navegador (local-first). Tudo o que aparece nele funciona de verdade:

- as prévias mostram os componentes reais;
- o código exibido é o arquivo-fonte de verdade, importado com `?raw`;
- as animações têm controles ao vivo;
- o Editor de código roda o seu código num ambiente isolado.

A interface é em português e foi escrita para que até quem não programa entenda cada tela (guia em [docs/TEXTOS.md](docs/TEXTOS.md)).

## Áreas

| Área | Rota | O que faz |
| --- | --- | --- |
| **Início** | `/` | Explica o que é o THOTH e como usar ("Encontre, Teste, Copie", com demonstrações que funcionam), mostra uma vitrine ao vivo e o seu espaço: o que você viu por último, favoritos e sugestões |
| **Componentes** | `/components` | 79 componentes React em 28 categorias. Cada um tem prévia ao vivo, variações, estados, propriedades, código em **React, HTML ou Markdown para IA**, dependências, portabilidade, validação fora do THOTH, referência e favoritos, além de verificação automática de acessibilidade |
| **Kit HTML** | `/kit` | 85 componentes e telas em HTML, CSS e JavaScript puro (biblioteca Orthos UI). Cada um traz demonstração isolada, código pronto (HTML, página completa, CSS e JS só do componente, arquivo único) e a versão para React, opções, guia de uso e acessibilidade. Serve para qualquer site, sem React |
| **Área de testes** | `/playground/:id` | Prévia em destaque e painel de propriedades (números mudam digitando ou arrastando). **Inspecionar**, no estilo do DevTools: medidas, cores, contraste e caixa (margem, borda, espaço interno) de cada pedaço, edição por arraste ou digitação, texto editado na própria prévia, classes, distâncias com Alt e a lista de alterações com **Copiar CSS**. A largura da prévia muda arrastando a borda. O link guarda a configuração e o tamanho |
| **Animações** | `/animations` | 63 animações em 11 categorias, entre elas efeitos 3D e de mouse (cartão holográfico, carrossel em anel, cubo de fotos, página que vira, lupa, cursor que gruda…). Cada uma toca sozinha ao aparecer na tela e repete com o mouse parado em cima. Tem reproduzir, pausar e reiniciar, duração, atraso, curva de aceleração e código ao vivo (React, HTML nas de CSS e Markdown para IA), e respeita o movimento reduzido |
| **Modelos de tela** | `/layouts` | 25 telas completas (painéis, login, loja, apresentação, calendário, caixa de entrada…), responsivas por container queries, com anatomia e código em React (com os componentes que a tela usa), HTML quando o Kit tem a mesma tela, e Markdown para IA |
| **Guias** | `/guides` | Como combinar componentes em situações reais, com exemplos ao vivo |
| **Editor de código** | `/code` | CodeMirror com vários arquivos e execução isolada: HTML/CSS/JS funciona offline, React/TSX via sucrase + esm.sh. Tem console, dependências detectadas e trechos salvos. Abre componentes React e do Kit HTML |
| **Sistema de design** | `/design-system` | Edição de cores (com verificação de contraste WCAG), fontes, espaçamentos, cantos, sombras, bordas e opacidade, com prévia em componentes reais. Exporta CSS ou JSON |
| **Inspirações** | `/inspiration` | Referências com URL, imagem (envio, colagem ou URL), categoria, etiquetas, descrição e notas, com busca, filtros e favoritos |
| **Favoritos** · **Configurações** | `/favorites` · `/settings` | Favoritos de tudo; tema, movimento, código, cópia de segurança, restauração e volta ao padrão |

## Levar para outro projeto

Componentes, itens do Kit HTML, animações e modelos de tela têm o mesmo painel de código, com três opções:

- **React:** os arquivos reais, nas pastas que os imports esperam, com o `thoth-theme.css` (tokens e utilitários do THOTH para Tailwind CSS 4), um exemplo e o `.zip` de um projeto Vite pronto para `npm install` e `npm run dev`. No Kit HTML, o mesmo componente montado pelo React.
- **HTML:** HTML, CSS e JavaScript puro. Para um componente React, aparece o equivalente do Kit HTML quando existe, marcado como "equivalente, não idêntico"; quando não existe, o painel diz por quê.
- **Markdown para IA:** uma especificação completa para colar no Claude, no ChatGPT ou em outra IA e pedir a implementação no projeto de destino, em React ou em HTML, com objetivo, visual, comportamento, propriedades, acessibilidade, dependências e o código de referência. O botão **Copiar para IA** copia o mesmo texto.

Cada implementação mostra as dependências, o passo a passo, a portabilidade (portátil, portátil com dependências, adaptável) e o resultado da validação fora do THOTH:

- `bun run check:exports` cria um projeto limpo para cada exportação, instala só as dependências declaradas, roda `tsc` e `vite build` e abre o resultado no Chrome (console, cliques, acessibilidade básica, 375 px);
- **Validar agora**, na página, roda a exportação no ambiente isolado do editor, sem nada do THOTH.

Detalhes em [ARCHITECTURE.md](docs/ARCHITECTURE.md#exportação-react-html-e-markdown-para-ia).

Também em todo o THOTH:

- Busca global (Ctrl K / ⌘K) e atalhos de teclado (`g c`, `g k`, `g a`…; `?` mostra a lista).
- Anterior e Próximo no fim de cada peça (componentes, Kit HTML, animações, modelos de tela e guias), na ordem da lista, com as teclas `j` e `k`; as outras peças da mesma categoria ("Mais em Campos", por exemplo) e, nos modelos de tela e guias, links para os componentes usados.
- Trilha de navegação, avisos, esqueletos de carregamento, estados vazios e navegação por teclado.
- Blocos de código que quebram as linhas longas em vez de rolar para o lado.

## Stack

React 19 · TypeScript · TanStack Start (SSR, file routes) · Vite 8 · Tailwind CSS 4 · Bun · Motion · Hugeicons (`@hugeicons/react` + `@hugeicons/core-free-icons`)

Dependências adicionais, cada uma com motivo:

| Pacote | Por quê |
| --- | --- |
| `codemirror` + `@codemirror/*` | Editor real (desfazer, indentação, busca, autocompletar) no Editor de código |
| `@lezer/*` | O mesmo analisador do editor colore todos os blocos de código estáticos |
| `sucrase` | Transpila TSX/JSX no navegador para rodar React no ambiente isolado (carregado sob demanda) |
| `@fontsource-variable/geist(-mono)` | Fontes da marca empacotadas: funcionam offline |
| `nitro` | Adaptador de deploy do TanStack Start (gera o servidor para Node, Vercel e outros) |

Não há bibliotecas de componentes, de gráficos nem de estado: tudo isso foi implementado no projeto. O Kit HTML é a biblioteca Orthos UI (HTML, CSS e JS puro), servida como arquivos estáticos em `public/kit/`.

## Executar

```bash
bun install
```

```bash
bun run dev
```

Abra http://localhost:3000.

```bash
bun run build
```

```bash
bun run preview
```

| Script | Descrição |
| --- | --- |
| `dev` | Servidor de desenvolvimento com SSR e HMR |
| `build` | Build de produção (cliente + SSR) |
| `preview` | Serve o build de produção |
| `start` | Roda o servidor Node gerado em `.output/` |
| `typecheck` | `tsc --noEmit` |
| `brand` | Regenera logos, ícones e tokens a partir de `brand/geometry.ts` e `brand/tokens/source.ts` |
| `kit:import` | Importa o Kit HTML de uma pasta do Orthos UI (`bun run kit:import <pasta>`) |
| `kit:thumbs` | Gera as miniaturas do Kit HTML nos temas claro e escuro |
| `check:pages` | Abre todas as páginas no desktop e no celular e aponta erros no console e conteúdo vazando da tela |
| `check:exports` | Valida cada exportação (React e HTML) fora do THOTH e grava `src/features/export/report.json` |

Os scripts `kit:*`, `check:pages` e `check:exports` usam o Chrome (ou o Edge) instalado no computador. Se ele estiver em outro lugar, defina `CHROME_PATH`. O `check:exports` também usa o npm e precisa de internet na primeira vez.

## Deploy

O build usa o **Nitro**, que detecta o ambiente de hospedagem:

- **Vercel:** importe o repositório e escolha a predefinição **TanStack Start**. Mantenha build, saída e instalação no padrão: a Vercel instala com Bun (por causa do `bun.lock`), roda `bun run build` e o Nitro gera `.vercel/output` automaticamente.
- **Node (VPS, Docker):** `bun run build` e depois `bun run start` (porta definida por `PORT`).

## Estrutura

```
brand/                      Identidade visual (fonte de verdade da marca)
  geometry.ts               Geometria do símbolo e do logotipo
  tokens/source.ts          Tokens → gera colors.css, typography.css, design-tokens.css, tailwind.css, tokens.json
  logo/  icons/             SVGs gerados (+ concepts/ com as direções exploradas)
  guidelines/               brand-guidelines.md, logo-usage.md, visual-language.md
scripts/
  generate-brand.ts         Gerador de todos os artefatos de marca
  import-orthos.mjs         Importador do Kit HTML; kit-thumbs.mjs gera as miniaturas
  check-pages.mjs           Varredura de páginas (console e largura) no desktop e no celular
  check-exports.mjs         Validação das exportações em projetos limpos (npm, tsc, Vite, Chrome)
  migrate-icons.mjs         Troca imports do lucide-react pelo Hugeicons (usa icon-map.json); pode rodar de novo
  lib/chrome.mjs            Cliente mínimo do Chrome DevTools Protocol, sem dependências
public/                     favicon, ícones e manifest
  kit/                      orthos.css, orthos.js, fotos e miniaturas do Kit HTML
docs/                       ARCHITECTURE.md, ADDING_CONTENT.md, CONVENTIONS.md, TEXTOS.md
src/
  routes/                   Rotas (TanStack file routes); code.lazy.tsx separa o editor
  catalog/                  Conteúdo estático: registries de componentes, Kit HTML, animações, telas e exemplos
    components/<id>/        Componente.tsx (código real, copiável) + definition.tsx (metadados, controles, variações)
    kit/                    items.json (lista) + data/<id>.json (detalhe sob demanda)
    animations/             runtime.ts (curvas, reprodução) + definitions/
    layouts/                screens/ + parts.tsx + registry.ts
    examples/               Projetos iniciais do Editor de código
  data/                     Camada de dados local-first
    persistence/            Drivers: IndexedDB → localStorage → memória
    stores/                 favoritos, histórico, referências (+ imagens), configurações, trechos, token sets
    models/token-set.ts     Modelo de token set, conversão para CSS vars, exportação
    backup.ts               Exportar, restaurar e voltar ao padrão
  components/
    ui/                     UI kit do app (reexporta os componentes do catálogo)
    app/                    Estrutura: menu lateral, cabeçalho, busca, atalhos, preferências
    code/  preview/         CodeBlock, CodePanel, PreviewCanvas, ControlField
    brand/                  <ThothSymbol/>, <ThothLogo/>
  features/                 Lógica e partes de cada área (dashboard, kit, library, code-playground…)
    export/                 Exportação React/HTML, Markdown para IA, portabilidade e validação
  lib/                      Utilitários: busca, cor/contraste, atalhos, JSX, dependências, colorização, in-view
  styles/                   app.css (Tailwind + tokens + utilitários do app), catalog.css (o que os componentes usam; vai no thoth-theme.css), code.css
```

A arquitetura completa está em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Dados e persistência

Favoritos, histórico, referências (com imagens no IndexedDB), trechos salvos, token sets e preferências ficam no navegador. A interface nunca acessa o armazenamento diretamente: ela usa *stores* com uma API de domínio, que falam com um `PersistenceDriver`. Para ter um servidor no futuro, basta implementar um driver HTTP (veja [ARCHITECTURE.md](docs/ARCHITECTURE.md#backend-futuro)). A cópia de segurança completa (JSON, com as imagens) fica em **Configurações → Dados**.

## Como adicionar conteúdo

[docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md) mostra passo a passo como adicionar:

- componentes e categorias
- animações
- modelos de tela
- exemplos do Editor de código
- a atualização do Kit HTML
- referências (pela interface, ou como conteúdo inicial)

## Convenções

[docs/CONVENTIONS.md](docs/CONVENTIONS.md) trata de tokens em vez de cores fixas, componentes copiáveis, acessibilidade, nomenclatura e estrutura de arquivos. Os textos da interface seguem [docs/TEXTOS.md](docs/TEXTOS.md).

## Marca

Identidade visual completa em [brand/guidelines/brand-guidelines.md](brand/guidelines/brand-guidelines.md).

## Créditos

- **Ícones:** Hugeicons, conjunto gratuito (traço arredondado de 1,5 px), sob a licença MIT. A troca do Lucide para o Hugeicons é feita por `scripts/migrate-icons.mjs`, com a tabela de equivalências em `scripts/icon-map.json`.
- **Kit HTML:** biblioteca Orthos UI. Os ícones das demos são do Hugeicons (MIT).
- **Fotos:** Unsplash, sob a Licença da Unsplash: as do Kit HTML ([créditos](public/kit/assets/fotos/CREDITOS.md)) e as dos exemplos React ([créditos](public/fotos/CREDITOS.md)).
- **Vídeo:** *Floresta no outono*, montagem de 31 segundos em 4K com cinco vídeos do Pexels, de uso livre pela [Licença do Pexels](https://www.pexels.com/pt-br/license/) ([créditos](public/kit/assets/video/CREDITOS.md)).

## Limitações conhecidas

- **Rodar React no Editor de código precisa de internet:** React, Motion, Hugeicons e o Tailwind do ambiente isolado vêm do esm.sh e do jsDelivr. Projetos HTML/CSS/JS rodam offline. O mesmo vale para **Validar agora** numa exportação React.
- **Exportação:** a versão HTML de um componente React é o equivalente do Kit HTML (mesmo padrão e comportamento, outro visual e outros nomes de opção), e existe para 51 dos 79 componentes; para os demais, o caminho é o Markdown para IA. Animações em Motion só saem em React, e as que são trechos de um componente (usam estado de fora) não viram componente pronto. Os componentes React exportados precisam de Tailwind CSS 4; o `thoth-theme.css` ajusta as escalas que o Tailwind também tem (`text-base` = 14 px).
- O posicionamento flutuante (dica, balão, menu, lista de opções) é próprio. Ele vira de lado e se mantém dentro da tela, mas não segue elementos dentro de áreas com rolagem aninhada durante transformações complexas.
- Imagens de referência ocupam a cota de armazenamento do navegador. Elas são reduzidas para no máximo 1600 px em WebP, e o uso aparece em Configurações.
- Sem sincronização entre dispositivos (por escolha, nesta versão): use a cópia de segurança em JSON.
- O bundle principal inclui o catálogo React (e os ícones que ele usa). O detalhe de cada item do Kit HTML, o código-fonte mostrado nas abas, o editor e o transpilador só são carregados quando usados.
- A verificação de acessibilidade das prévias é automática e cobre os erros mais comuns. Não substitui um teste com leitor de tela.
