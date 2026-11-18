# Revisão de arquitetura do THOTH

| | |
| --- | --- |
| Data | 17 de novembro de 2026 |
| Base | `main` em `358eb34` (antes das entregas paralelas desta data) |
| Escopo | Estrutura do repositório, direção de dependências, catálogo e exportação, dados local-first, isolamento, tokens, SSR e build, qualidade, scripts e documentação |
| Fora do escopo | Acessibilidade e responsividade peça a peça: estão em [ELEMENTS_AUDIT.md](ELEMENTS_AUDIT.md), feita em paralelo |
| Alterações de código | Nenhuma. Só este documento (e o README, num pedido separado) |

## Situação em 18 de novembro

Este relatório descreve o commit `358eb34`. As entregas de 17 e 18 de novembro executaram o plano da seção 9; o que segue é o estado de cada item.

| Item | Situação | Onde |
| --- | --- | --- |
| D1, D3 (P0) | ✅ Escritas feitas durante a carga entram por cima do valor salvo (auditoria de elementos, verificado no build de produção) e, depois, toda escrita não gravada passou a ser reaplicada também ao recarregar por outra aba | `1f4c2bc`, `d4ec448` |
| D2 (P1) | ✅ Cópia de segurança versão 2, conferida inteira antes de aplicar, lida pelo `migrate` de cada store, só imagens embutidas; restaurar e apagar tudo só terminam depois de gravar | `d4ec448` |
| D4, D5, D6 (P2, P3) | ✅ `flush()` antes de recarregar e ao fechar a página; `onversionchange` e bloqueio do banco avisados sem cair para o localStorage; espelho do tema em dia | `d4ec448` |
| Q1, Q2, C2, T1 (P1) | ✅ `npm run verify` (tipos, 12 testes, `check:deps`, `check:brand`, `check:catalog`), sem dependência nova | `945627d` |
| C1 (P2) | ✅ Índice leve gerado dos registries (`catalog-index.json`, cerca de 68 KB): Configurações, Inspirações, Favoritos e Sistema de design não baixam mais o catálogo de 1,3 MB (medido no build de produção) | `2c6b515` |
| C3 (P3) | Decidido: definições agrupadas mudam quando a peça for alterada; nada de novos arquivos de lote ([DECISIONS/0008](../DECISIONS/0008-itens-que-ficam-como-estao.md)) | docs |
| A1, A2 (P3) | ✅ `ScrubInput` em `components/preview`; `a11y-check` em `lib/`; sandbox em `features/sandbox/` com os atributos nomeados | `945627d`, `4e8739a` |
| A3 (P3) | ✅ Inspirações, Kit HTML, página inicial e animações: as rotas ficam com rota, `head` e `loader` | `eff9033`, `4e8739a` |
| S1, S2 (P3) | ✅ Fronteira de confiança do Kit registrada; `nosniff`, `Referrer-Policy` e `X-Frame-Options` em toda página, sem CSP de propósito | `4e8739a`, docs |
| T2, Q6 (P3) | ✅ Cores da marca lidas dos tokens (meta, manifest, imagem de compartilhamento); `engines`, `check:seo`, `og`; nenhum script exige Bun | `945627d`, `4e8739a` |
| Q3, Q4 (P3) | Decidido: sem ESLint por ora; arquivos grandes divididos na próxima alteração ([DECISIONS/0008](../DECISIONS/0008-itens-que-ficam-como-estao.md)) | docs |
| Q5, DOC1, DOC2, DOC3 (P2, P3) | ✅ `DEVELOPMENT.md`, `TESTING.md`, `DECISIONS/`, histórico em `docs/history/`, ARCHITECTURE, CONVENTIONS, ADDING_CONTENT e TEXTOS alinhados ao código | docs |
| O1 (P3) | ✅ `.playwright-mcp/` ignorado e entrada antiga do `.gitignore` removida; worktree e branches já incorporadas removidas | `945627d` |

O que continua aberto depende de algo fora do repositório: confirmar no iPhone a sobra de 2 a 6 px da página inicial (S-24 da auditoria de elementos), testar com leitor de tela, Safari e Firefox, e as quatro correções do Kit HTML que são do projeto Orthos UI.

## Como ler

Cada achado traz uma classificação e uma prioridade.

| Classificação | Significado |
| --- | --- |
| **Comprovado** | Reproduzido no navegador ou verificado no código, com o caminho e a linha |
| **Risco potencial** | O código permite a falha, mas ela não foi reproduzida |
| **Melhoria opcional** | Há ganho real, mas não há defeito |
| **Preferência de organização** | Questão de clareza ou de previsibilidade, sem defeito |

| Prioridade | Uso |
| --- | --- |
| **P0** | Problema crítico de arquitetura, segurança ou integridade |
| **P1** | Importante para manutenção e confiabilidade |
| **P2** | Organização e qualidade |
| **P3** | Opcional ou refinamento |

### O que foi executado

Só verificações que não alteram o projeto:

- um script de leitura (Node, fora do repositório) que montou o grafo real de imports de `src/` e procurou ciclos (componentes fortemente conexos);
- buscas no código (`any`, `@ts-ignore`, APIs do navegador, `postMessage`, `iframe`, cabeçalhos);
- `tsc --noEmit`: passou (código de saída 0);
- o servidor de desenvolvimento local com Playwright, num perfil de navegador de teste, para reproduzir os achados da camada de dados;
- leitura do build de produção em `.output/` (gerado às 13:59 a partir da mesma árvore do commit `358eb34`), com o tamanho comprimido de cada chunk.

A reprodução de D3 no build de produção foi feita pela sessão da auditoria de elementos, que rodou em paralelo.

## 1. Resumo executivo

**A arquitetura do THOTH está bem organizada e não precisa ser reconstruída.** A direção de dependências é quase toda consistente: há uma única inversão real entre camadas e nenhum ciclo além do ciclo de tipos que o próprio TanStack gera. O catálogo é de fato a fonte de verdade: o código mostrado é o arquivo real (`?raw`), a exportação lê esses mesmos arquivos e a regra de componente copiável não tem nenhuma violação. O isolamento do código do usuário (Editor de código e "Validar agora") está correto. O SSR está cuidadoso: as stores entregam um estado de carregamento no servidor, o tema é aplicado antes do primeiro quadro e as APIs do navegador ficam protegidas.

Os problemas reais se concentram em quatro pontos:

1. **Dados (P0):** duas falhas com a mesma causa perdem dados sem avisar. No build de produção, abrir uma peça direto pelo endereço (ou recarregar a página dela) apaga o histórico de "vistos por último". Em Configurações, restaurar uma cópia de segurança não grava os trechos salvos nem os conjuntos de tokens, que somem ao recarregar, embora o aviso diga "Cópia de segurança restaurada". Um arquivo malformado derruba a página e grava um valor inválido. A causa está numa primitiva central (`createPersistentStore`): uma escrita feita antes de a store carregar substitui tudo o que estava salvo, ou nem chega a ser gravada.
2. **Catálogo (P2, escalabilidade):** metadados e implementação moram no mesmo módulo. Por isso o chunk `catalog` (1.375 KB, 401 KB comprimido) entra em **todas** as páginas, até em Configurações: o menu lateral precisa só de quatro contagens, e o `head()` de cada rota precisa só de nomes e descrições. O tamanho cresce a cada lote novo.
3. **Portão de qualidade (P1):** um push na `main` publica na Vercel, e o `build` não confere tipos. Não há CI nem testes automatizados, e todas as verificações são manuais. Hoje quatro sessões mexem no repositório ao mesmo tempo, o que aumenta esse risco.
4. **Documentação (P2):** os documentos oficiais divergem do código em pontos concretos, e registros históricos (10 arquivos e cerca de 3 MB de capturas) dividem a pasta `docs/` com a documentação oficial.

**Ordem recomendada:** primeiro corrigir a primitiva da store e a restauração, com testes (fase 0). Depois, criar um portão rápido antes do deploy e validar a cópia de segurança (fase 1). Em seguida, consolidar a documentação e separar os metadados do catálogo (fase 2). O resto são refinamentos pequenos e independentes (fase 3).

### Números de referência

| Item | Valor |
| --- | --- |
| Arquivos em `src/` | 431 (cerca de 66 mil linhas TS/TSX; 47 mil delas em `catalog/`) |
| Componentes React | 79 em 28 categorias (definições em 51 arquivos `definition.tsx`) |
| Kit HTML | 85 itens em 7 grupos |
| Animações | 63 (52 em Motion, 11 em CSS) em 11 categorias |
| Modelos de tela | 25 |
| Guias / exemplos do editor | 3 / 6 |
| Pares React ↔ Kit HTML | 51 componentes e 5 telas |
| `any` | 11, todos em registries heterogêneos e comentados (permitido em CONVENTIONS) |
| `@ts-ignore` / `@ts-expect-error` | 0 |
| Ciclos de import | 1, `routeTree.gen.ts` ↔ `router.tsx` (só de tipos, gerado pelo TanStack) |
| Testes automatizados | 0 |

## 2. Diagnóstico da estrutura atual

### Raiz do repositório

| Caminho | Responsabilidade real | Avaliação |
| --- | --- | --- |
| `brand/` | Fonte de verdade da marca: `geometry.ts`, `tokens/source.ts` e os artefatos gerados (CSS, JSON, SVG); diretrizes em `guidelines/` | Adequada. Os arquivos gerados trazem o aviso "do not edit". Não há verificação de que estejam em dia com a fonte (T1) |
| `scripts/` | Gerador da marca, importador do Kit HTML, miniaturas, imagem OG, migração de ícones, verificações (`check-pages`, `check-exports`, `check-seo`) e um cliente CDP sem dependências (`lib/chrome.mjs`) | Adequada e sem dependências externas. `check-seo.mjs` e `og-image.mjs` não estão no `package.json` (Q6) |
| `public/` | Ícones, manifest, fotos dos exemplos, Kit HTML (`kit/orthos.{css,js}`, fotos, vídeo, miniaturas) | Adequada. Créditos ao lado de cada mídia |
| `docs/` | 5 documentos oficiais, a pasta `audits/`, 10 registros históricos e 3 pastas de capturas (cerca de 3 MB) | Mistura documentação oficial e histórico (DOC1) |
| `src/` | Aplicação | Ver abaixo |
| `vite.config.ts`, `tsconfig.json` | Plugins (Tailwind, TanStack Start, Nitro, React) e aliases `~` e `@brand` | Os aliases aparecem nos dois arquivos, o que é a prática comum. Nada a mudar |
| `package.json`, `bun.lock` | Bun como gerenciador de pacotes (a Vercel instala com Bun) | Sem campo `engines`; o script `brand` exige Bun (Q6) |
| `.claude/` | `launch.json` (versionado) e uma worktree antiga em `worktrees/` (ignorada por `.git/info/exclude`) | A worktree `font-size-review-8dae1f` e duas branches locais já foram incorporadas à `main` (O1) |
| `.playwright-mcp/` | Registros de uma ferramenta, fora do `.gitignore` | Não deve ser versionada (O1) |

Não há código de infraestrutura misturado com o da aplicação: o servidor se resume a `src/start.ts` (middlewares de cache e CSRF) e a três rotas de servidor (`sitemap.xml`, `robots.txt`, `llms.txt`). Não foram encontrados arquivos órfãos em `src/`: todo módulo é importado por outro módulo ou por uma rota.

### `src/`: o que a documentação diz e o que o código faz

| Diretório | Documentação | Código | Situação |
| --- | --- | --- | --- |
| `routes/` | "Páginas finas: leem o catálogo e as stores, compõem features/" | 4 rotas têm de 299 a 412 linhas, com componentes e estado próprios | Diverge (A3) |
| `catalog/` | Registries tipados, `<id>/Componente.tsx + definition.tsx` | Em 27 das 78 pastas a definição está no arquivo de outro componente; o registro se espalha por arquivos de lote | Diverge (C3) |
| `features/` | Lógica e partes de cada área | 14 módulos sem ciclos. `inspector` (3.808 linhas) e `export` (2.910) são os maiores | De acordo |
| `components/` | `ui` reexporta o catálogo; `app`, `code`, `preview`, `brand` | `ui/` também tem `Badge` e `Kbd` próprios; `preview/` importa de `features/inspector` | Diverge em parte (A1, Q5) |
| `data/` | Stores, drivers, a UI nunca toca o armazenamento | De acordo, com um espelho do tema no localStorage para o script de inicialização | De acordo, com defeitos na primitiva (D1 a D6) |
| `lib/` | Utilitários | Genéricos e sem dependências internas (é uma camada folha) | De acordo |
| `styles/` | `app.css`, `catalog.css`, `code.css` | `catalog.css` entra no tema exportado e no sandbox: uma única fonte | De acordo |

## 3. Mapa das dependências

Contagem de imports estáticos e dinâmicos entre diretórios de `src/` (os imports `?raw` e `?url` não entram, porque são texto):

```mermaid
flowchart TD
  routes["routes/"]
  features["features/ (14 módulos)"]
  components["components/"]
  catalog["catalog/"]
  data["data/"]
  lib["lib/"]
  brand["brand/"]

  routes -->|79| features
  routes -->|53| components
  routes -->|28| catalog
  routes -->|24| data
  routes -->|25| lib
  features -->|70| catalog
  features -->|37| components
  features -->|20| data
  features -->|44| lib
  components -->|25| catalog
  components -->|12| data
  components -->|20| lib
  components -.->|3 inversões| features
  catalog -->|49 só definition.tsx| lib
  data -->|5| lib
  data --> brand
  features --> brand
  components --> brand
```

O que o grafo mostra:

- **Nenhuma camada de baixo importa uma de cima**, com uma exceção: `components/` → `features/` (3 imports).
  - `components/preview/ControlField.tsx:4-5` → `features/inspector/{scrub,ScrubInput}`: **inversão real** (A1). Um controle genérico depende de uma funcionalidade.
  - `components/app/CommandPalette.tsx:27` → `features/search/search-index.ts`: aceitável se `components/app` for tratado como a **casca** do app, que compõe funcionalidades (proposta na seção 7).
- `data/` só depende de `lib/` e de `brand/`. Nunca de `components/`, `features/` ou `catalog/`. Os erros chegam à interface por um barramento de eventos (`data/events.ts`), sem import de UI.
- `catalog/` só depende de `lib/`, e só nos arquivos de metadados (`definition.tsx` usa `lib/code/jsx.ts`). **Nenhum arquivo copiável do catálogo importa `~/` ou `@brand/`**: a regra de portabilidade está íntegra.
- `lib/` é folha: não importa nada de `src/`.
- Dependências entre funcionalidades, todas sem ciclo:

| De | Para | Motivo |
| --- | --- | --- |
| `dashboard` | `kit`, `search` | A tela inicial mostra o Kit ao vivo e a busca |
| `guides` | `kit` | O guia "Usar no projeto" reaproveita partes do Kit |
| `kit`, `library` | `favorites` | Botão de favorito |
| `library` | `inspector` | A página do componente embute o inspetor |
| `inspector` | `library` | `describe.ts` usa `a11y-check.ts` (A2) |
| `export` | `code-playground` | `check.ts` reaproveita o sandbox (A2) |

Não há reexportações que escondam problemas: os únicos `index.ts` são `catalog/index.ts`, `catalog/kit/index.ts`, `components/ui/index.ts` e `data/persistence/index.ts`, e todos têm papel claro. Os imports relativos são curtos (nenhum `../../..`), porque o alias `~/` é usado fora do catálogo.

**Conclusão:** vale a pena **escrever** as regras de dependência (seção 7), porque hoje elas existem só na prática. Não vale a pena uma ferramenta pesada para impor as regras: há uma violação. Uma verificação simples, como a usada nesta auditoria, pode entrar depois no portão de qualidade (P3-9).

## 4. Problemas identificados

### Dados local-first

#### D1 · Restaurar a cópia de segurança perde dados sem avisar

**Comprovado · P0**

- **Arquivos:** `src/data/backup.ts:47-60`, `src/data/store.ts:121-128` e `:71-80`, `src/routes/settings.tsx:70`.
- **Evidência:** `restoreBackup` chama `store.set()` direto em cada store. Em `set()`, se a store ainda está em `loading` (ninguém a assinou nesta página), ela marca `dirtyBeforeReady` e **não agenda a gravação** (linha 127). A página de Configurações assina `settings`, `history` e `references`, e o menu lateral assina `favorites`. `snippets` e `token-sets` não são assinadas ali. Teste no navegador: em `/settings`, restaurei um arquivo com um trecho e um favorito. O favorito foi gravado no IndexedDB, o trecho não. Depois de recarregar, o trecho não existia, mas o aviso tinha dito "Cópia de segurança restaurada".

```mermaid
sequenceDiagram
  participant UI as Configurações
  participant B as restoreBackup
  participant S as snippetsStore em loading
  participant DB as IndexedDB
  UI->>B: arquivo .json
  B->>S: set(dados do backup)
  Note over S: marca dirtyBeforeReady e não agenda gravação
  B-->>UI: resolve
  UI->>UI: aviso "Cópia de segurança restaurada"
  Note over UI,DB: a pessoa recarrega sem abrir /code
  DB-->>S: load() lê o valor antigo
  Note over S: o trecho restaurado se perdeu
```

- **Consequência:** a cópia de segurança é o único jeito de levar os dados para outro navegador (o README diz que não há sincronização). Restaurar e fechar a aba antes de abrir o Editor de código ou o Sistema de design perde trechos e conjuntos de tokens.
- **Solução:** corrigir a primitiva (ver D3) e fazer a restauração esperar a gravação: `await Promise.all(stores.map((s) => s.ready()))` antes de aplicar, e um `flush()` na store (cancela o atraso de 120 ms e espera o `persist()`) antes de resolver.
- **Risco da mudança:** baixo. A API das funções de repositório não muda.

#### D2 · A restauração não valida nem migra o que entra

**Comprovado · P1**

- **Arquivos:** `src/data/backup.ts:47-60`.
- **Evidência:** o único teste é `backup.app === 'thoth'` (linha 49). O arquivo não guarda a versão de cada store (`stores: { chave: dados }`), e o dado restaurado é gravado com a versão atual, então o `migrate()` nunca roda sobre ele. No navegador, um arquivo com `favorites: {}` derrubou a página ("Algo deu errado ao abrir esta página… Cannot read properties of undefined (reading 'length')") e gravou `{ v: 1, data: {} }` no IndexedDB. Na carga seguinte, o `migrate` recusa esse valor e os favoritos voltam vazios. Além disso, `fetch(dataUrl)` (linha 54) aceita qualquer URL que esteja no arquivo, não só `data:`.
- **Consequência:** uma cópia antiga, editada à mão ou truncada derruba a interface e apaga a store afetada. Mudanças futuras de formato não se aplicam às cópias restauradas.
- **Solução:** formato de cópia `version: 2`, com `{ v, data }` por store. Passar cada valor pelo mesmo caminho de leitura da store (expor o `decode`/`migrate` atual como `store.accept(raw, v)`), recusando o arquivo inteiro antes de aplicar qualquer parte. Aceitar a versão 1 tratando os dados como versão 1 de cada store. Aceitar só `data:image/…` nos anexos. A validação de tokens já segue esse modelo (`isTokenSet` em `src/routes/design-system.tsx:64`).
- **Risco da mudança:** baixo. Exige manter a leitura do formato 1.

#### D3 · Abrir uma peça direto pelo endereço apaga o histórico

**Comprovado no build de produção · P0 (mesma causa de D1)**

- **Arquivos:** `src/data/store.ts:76`, `src/data/stores/history.ts` (`recordView`) e os efeitos que o chamam nas páginas de detalhe (`src/routes/components/$componentId.tsx:44`, `kit/$kitId.tsx:67`, `animations/$animationId.tsx:71`, `layouts/$layoutId.tsx:57`, `playground/$componentId.tsx:76`).
- **Evidência:** `const data = dirtyBeforeReady ? snapshot.data : (stored ?? snapshot.data)`. Se alguém chama `set(fn)` antes da carga, `fn` roda sobre `initial()`. Quando a carga termina, esse resultado vence, e o valor salvo é descartado e regravado por cima. A auditoria de elementos ([ELEMENTS_AUDIT.md](ELEMENTS_AUDIT.md)) reproduziu isso no build de produção, lendo `thoth/kv` depois de cada carga completa pelo endereço:
  1. `/components/button` → `[component:button]`
  2. `/kit/dialog` → `[kit:dialog, component:button]`
  3. `/animations/fade-up` → `[animation:fade-up]` (os anteriores sumiram)
  4. `/layouts/checkout` → `[layout:checkout]`
  5. `/playground/card` → `[component:card]`

  A tela inicial passou a mostrar só "Cartão" em "Vistos por último". As mesmas visitas, feitas por cliques dentro do app, acumulam certo. No servidor de desenvolvimento, uma carga fria de `/components/dialog` preservou o histórico: o resultado depende de tempo (às vezes a carga da store termina antes do efeito), não de contrato. Nos favoritos, 18 tentativas de corrida não perderam nada.
- **Consequência:** "Vistos por último" volta a ter um item cada vez que alguém abre uma peça por um link, por um favorito do navegador ou recarregando a página. Qualquer escrita nova feita cedo (um atalho, um efeito na montagem, uma store nova) corre o mesmo risco.
- **Solução:** em `set()` durante `loading`, disparar `load()` (no navegador), enfileirar o atualizador e reaplicar a fila sobre o valor lido. Depois de pronta, gravar normalmente. Valores diretos (como na restauração) viram "substituir", que é o efeito pretendido.
- **Risco da mudança:** baixo, se coberto por testes (P1-2). O snapshot do servidor continua `loading`, sem diferença na hidratação.

#### D4 · Sincronização entre abas e gravação no fechamento

**Risco potencial · P2**

- **Arquivos:** `src/data/store.ts:41-51` e `:136-139`.
- **Evidência:** a gravação espera 120 ms. Quando chega um aviso de outra aba pelo `BroadcastChannel`, `reload()` relê a chave e substitui o estado local. Se havia uma alteração local ainda esperando para ser gravada, ela é perdida, porque o `persist()` grava o snapshot que acabou de ser substituído. Cada chave é um documento inteiro, então vence a última gravação. Também não há gravação ao fechar a página (`pagehide`). Não reproduzido.
- **Consequência:** perda rara de uma alteração feita nos últimos 120 ms, com duas abas abertas ou ao fechar a aba.
- **Solução:** com o `flush()` de D1, chamar `flush()` antes de `reload()` e no `pagehide`.
- **Risco da mudança:** baixo.

#### D5 · Não há caminho seguro para mudar a versão do IndexedDB

**Risco potencial · P2 (antes de qualquer mudança de esquema do banco)**

- **Arquivos:** `src/data/persistence/indexeddb.ts:15-31`, `src/data/persistence/index.ts:18-33`.
- **Evidência:** `DB_VERSION = 1`, sem `db.onversionchange`. A mensagem de `onblocked` ("Outra aba do THOTH está impedindo…") nunca aparece: o `catch` de `getBackend()` engole o erro e passa para o localStorage em silêncio.
- **Consequência:** no dia em que o banco subir de versão, uma aba antiga aberta bloqueia a atualização. A aba nova grava no localStorage, e essas alterações nunca mais são lidas quando o IndexedDB voltar.
- **Solução:** `db.onversionchange = () => db.close()` com um aviso para recarregar. Diferenciar o erro de bloqueio da falta de suporte e mostrar o aviso em vez de cair para o localStorage. Documentar a estratégia de versão nos três níveis: banco (`DB_VERSION`), store (`version` + `migrate`, que já existe e funciona) e arquivo de cópia (D2).
- **Risco da mudança:** baixo.

#### D6 · O espelho do tema no localStorage fica de fora da restauração e da limpeza

**Comprovado · P3**

- **Arquivos:** `src/data/stores/settings.ts:30-42`, `src/components/app/preferences.tsx:169`, `src/data/backup.ts:62-67`.
- **Evidência:** `updateSettings` copia o tema para `thoth:theme-preference`, que o script de inicialização lê antes de o React carregar. `restoreBackup` usa `store.set` (não copia) e `resetAllData` só apaga as chaves do driver (no IndexedDB, essa chave não está lá). A chave também está escrita à mão no script, em vez de usar `THEME_STORAGE_KEY`.
- **Consequência:** depois de restaurar ou de "Apagar tudo", a próxima carga pinta o tema antigo e troca em seguida.
- **Solução:** espelhar o tema também na restauração e apagar a chave em `resetAllData`; montar o script com a constante.
- **Risco da mudança:** muito baixo.

### Catálogo e exportação

#### C1 · O catálogo inteiro entra em todas as páginas

**Comprovado · P2 (passa a P1 se o catálogo continuar crescendo em lotes)**

- **Arquivos:** `src/components/app/Sidebar.tsx:7` e `:42-45`, `src/features/search/search-index.ts:1-6`, `src/features/seo/page-heads.ts:9`, `src/catalog/index.ts`, `src/catalog/layouts/registry.ts:3-15`.
- **Evidência:** no build de produção, `catalog-*.js` tem 1.375 KB (401 KB comprimido), o maior chunk do app. Ele contém as 79 definições com `Preview`, as 63 demos e as 25 telas, porque `layouts/registry.ts` importa cada tela direto, sem `lazy`. Três consumidores presentes em toda página precisam só de metadados e mesmo assim importam `~/catalog`:
  - o menu lateral, para 4 contagens (`catalog.components.length` …);
  - a paleta de comandos, para o índice de busca (id, nome, descrição, etiquetas);
  - o `head()` de cada rota, por `page-heads.ts`, para nome e descrição.

```mermaid
flowchart LR
  subgraph Toda_pagina [Toda página]
    Sidebar["Sidebar: 4 contagens"]
    Palette["CommandPalette: busca"]
    Heads["head() das rotas"]
  end
  Index["catalog/index.ts"]
  Sidebar --> Index
  Palette --> Search["search-index.ts"] --> Index
  Heads --> Index
  Index --> Comps["79 definições com Preview"]
  Index --> Anims["63 demos de animação"]
  Index --> Screens["25 telas, importadas direto"]
  Comps & Anims & Screens --> Chunk["chunk catalog: 1.375 KB, 401 KB comprimido"]
```

- **Consequência:** páginas que não mostram o catálogo (Configurações, Inspirações, Editor, Sistema de design) baixam e interpretam todo ele. Cada lote novo aumenta o custo de todas as páginas: com as 6 peças da segunda rodada do 21st.dev, entregues no mesmo dia, o chunk passou para 1.438 KB (421 KB comprimido). O README já lista isso como limitação. A causa é estrutural: metadados e implementação moram no mesmo objeto.
- **Solução (em etapas, sem duplicar a fonte de verdade):**
  1. Telas e demos pesadas sob demanda: `Component: lazy(() => import('./screens/X'))` no registry de telas, com `Suspense` nas páginas que as mostram.
  2. Um índice leve de metadados derivado das mesmas definições: cada item ganha um `meta.ts` (id, nome, descrição, categoria, etiquetas, data, arquivos, referência) que a definição completa espalha (`defineComponent({ ...meta, Preview, controls… })`). O menu lateral, a busca, o SEO, o `sitemap` e o `llms.txt` passam a ler só esse índice.
  3. As listas e as páginas de detalhe continuam lendo as definições completas.
- **Risco da mudança:** médio. Exige `Suspense` no SSR, e o glob de `src/catalog/sources.ts` precisa excluir `meta.ts`. A ordem dentro de cada categoria segue a ordem do registry e tem de ser mantida. Validar com `check:pages` no build de produção.

#### C2 · Tabelas mantidas à mão sem verificação

**Risco potencial · P2**

- **Arquivos:** `src/features/export/counterparts.ts`, `src/catalog/components/sandbox-apps.ts` e os arquivos de lote, `src/features/export/markdown.ts:26-67`, `src/lib/code/dependencies.ts:9-20`, `src/features/export/build.ts:29-35` e `:178`.
- **Evidência:** pares React ↔ Kit, apps de exemplo e perfis do Markdown usam ids em texto, sem verificação. Hoje está tudo íntegro: conferi no navegador e não há ids repetidos nem pares quebrados. Mas `build.ts:178` faz `getKitItem(pair.kit)!`: um par desatualizado (por exemplo, depois de um `kit:import` que renomeie um item) quebra a exportação HTML daquele componente. `KNOWN_VERSIONS` repete à mão as versões do `package.json`, e o comentário da linha 9 diz que elas vêm "from package.json at build time", o que não é verdade. Hoje as versões batem com as instaladas.
- **Consequência:** a quebra só aparece ao abrir a página afetada, e a versão exportada pode divergir da que o THOTH usa depois de uma atualização de pacote.
- **Solução:** um `check:catalog` rápido, sem navegador, que confere ids únicos, categorias existentes, pares e apps apontando para ids reais, arquivos de `files` existentes (`hasSource`) e `KNOWN_VERSIONS` igual ao `package.json`. Ou ler as versões do `package.json` (`resolveJsonModule` já está ligado).
- **Risco da mudança:** muito baixo.

#### C3 · Definições em pastas de outros componentes e registro por lote

**Comprovado (divergência da documentação) · P3**

- **Arquivos:** `src/catalog/components/*/definition.tsx`, `registry.ts`, `registry-extra-{forms,structure,visual,21st}.ts`, `sandbox-apps.ts`, `src/catalog/animations/registry*.ts`.
- **Evidência:** 51 arquivos `definition.tsx` definem 79 componentes. 27 pastas não têm a sua: `alert` e `avatar` estão em `badge/definition.tsx`, cinco componentes em `number-field/definition.tsx`, cinco em `context-menu/definition.tsx`. O registro e os apps de exemplo se espalham por arquivos criados a cada lote, que agrupam por data de entrada e não por estrutura. A sessão paralela de hoje cria mais um, `animations/registry-21st.ts`. Para incluir um componente, até oito lugares podem mudar.
- **Consequência:** é preciso saber a história do projeto para achar a definição de um componente. A documentação (ARCHITECTURE, ADDING_CONTENT, README) e as novas skills partem de "uma pasta, uma definição".
- **Solução:** não criar novos arquivos de lote. Mover cada definição para a própria pasta quando o componente for alterado (ou de uma vez, mecanicamente, antes da etapa 2 de C1). O `check:catalog` de C2 reduz o risco de esquecer um passo. Enquanto isso, a documentação deve dizer como é hoje.
- **Risco da mudança:** baixo (as definições são objetos), desde que a ordem do registry seja mantida.

### Direção de dependências e distribuição de responsabilidades

#### A1 · Um controle genérico depende de uma funcionalidade

**Comprovado · P3**

- **Arquivos:** `src/components/preview/ControlField.tsx:4-5`, `src/features/inspector/scrub.ts`, `src/features/inspector/ScrubInput.tsx`.
- **Evidência:** o campo numérico de arrastar é usado pelo painel de propriedades (genérico) e pelo inspetor, mas mora no inspetor.
- **Consequência:** `components/` passa a depender de `features/`, a única inversão do grafo.
- **Solução:** mover `scrub.ts` e `ScrubInput.tsx` para `components/preview/`. O inspetor passa a importar de lá.
- **Risco da mudança:** muito baixo.

#### A2 · Infraestrutura compartilhada dentro de uma funcionalidade

**Preferência de organização · P3**

- **Arquivos:** `src/features/library/a11y-check.ts` (usado por `library`, `inspector/describe.ts:5` e `export/check.ts:16`), `src/features/code-playground/sandbox.ts` (usado por `export/check.ts:17`).
- **Evidência:** o verificador de acessibilidade é genérico (recebe um elemento do DOM). O sandbox tem dois carregadores CommonJS em strings de template, com regras diferentes de propósito: o editor resolve pelo nome do arquivo (`sandbox.ts:190-207`), e a validação pelo caminho real (`check.ts:136-160`). A fronteira de isolamento está definida em dois arquivos, com atributos diferentes (`allow-scripts allow-modals` e `allow-scripts`).
- **Consequência:** quem revisa o isolamento precisa saber que ele está em dois lugares. A dependência `export → code-playground` existe só por causa disso.
- **Solução:** `a11y-check.ts` em `lib/`. Os montadores de documento do sandbox num módulo próprio (`features/sandbox/` ou `lib/sandbox/`), com os dois carregadores e os atributos de `sandbox` em constantes nomeadas e comentadas.
- **Risco da mudança:** baixo. Não mexe no comportamento, só no lugar.

#### A3 · Rotas que não são finas

**Comprovado (divergência da convenção) · P3**

- **Arquivos:** `src/routes/inspiration.tsx` (412 linhas, 10 `useState`), `src/routes/kit/$kitId.tsx` (375 linhas, 6 componentes internos), `src/routes/index.tsx` (339 linhas, `YourSpace`, `Suggestion`, `Tips`), `src/routes/animations/$animationId.tsx` (299 linhas, 7 `useState`, 4 `useEffect`).
- **Evidência:** CONVENTIONS diz "Páginas (`src/routes`) ficam finas e compõem `features/` e `components/`". Nestas quatro, a interface da página mora na rota.
- **Consequência:** partes úteis em outros lugares (a documentação do Kit, o "seu espaço" da tela inicial) não podem ser reaproveitadas sem mexer na rota. Não há efeito no bundle, porque a divisão de código por rota já isola esse código.
- **Solução:** ajustar a regra à realidade ("a rota pode ter a interface que só ela usa; extraia para `features/` quando for reaproveitada ou passar de cerca de 250 linhas") e extrair quando essas páginas forem alteradas.
- **Risco da mudança:** muito baixo.

### Isolamento e segurança

O que está correto e **não deve mudar**:

- **Editor de código:** `<iframe sandbox="allow-scripts allow-modals">` sem `allow-same-origin` (`CodePlayground.tsx:540`) e `referrerPolicy="no-referrer"`. O app aceita mensagens só da própria janela do iframe e com a marca `__thoth` (`:173`), corta cada texto em 20.000 caracteres e guarda no máximo 500 linhas (`:176`). O código roda em origem opaca: sem acesso ao DOM, aos cookies ou ao armazenamento do THOTH.
- **"Validar agora":** `sandbox="allow-scripts"`, ainda mais restrito, com a mesma conferência de origem (`check.ts:81` e `:97`) e tempo-limite.
- **`postMessage(…, '*')`:** necessário, porque uma origem opaca não pode ser endereçada. Só trafegam o nome do tema e o pedido de verificação, e as respostas são conferidas por `event.source`.
- **`new Function`:** só dentro do sandbox.

#### S1 · Os iframes do Kit HTML têm a mesma origem do THOTH

**Risco potencial · P3 (documentação)**

- **Arquivos:** `src/features/kit/KitFrame.tsx:129-137` e `:142-147`, `src/features/kit/KitParts.tsx:219-228`.
- **Evidência:** os iframes do Kit usam `srcDoc` **sem** `sandbox`, de propósito: o THOTH lê `contentDocument` para ajustar a altura e o tema. `openKitInNewTab` abre um `blob:` da mesma origem. O conteúdo é próprio, vem do Orthos UI por `kit:import` e fica versionado.
- **Consequência:** é isolamento de estilo, não de segurança. Se um dia entrar HTML de terceiros por esse caminho, ele terá acesso ao IndexedDB e ao localStorage do THOTH.
- **Solução:** registrar essa fronteira de confiança em ARCHITECTURE e numa decisão (`docs/DECISIONS/`): só `kit:import` alimenta o `KitFrame`, e HTML de usuário vai sempre para o sandbox do editor. Não mudar o código: um `sandbox` quebraria a altura e o tema.
- **Risco da mudança:** nenhum (documentação).

#### S2 · Sem cabeçalhos de segurança

**Comprovado · P3**

- **Arquivos:** `src/start.ts`.
- **Evidência:** não há `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` nem `Referrer-Policy` no código nem em configuração da Vercel (não há `vercel.json`).
- **Consequência:** outro site pode exibir o THOTH num iframe. A única ação destrutiva é "Apagar tudo", com confirmação, e os dados são só locais, por isso o impacto é baixo.
- **Solução:** no middleware que já existe em `start.ts`, acrescentar `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `X-Frame-Options: SAMEORIGIN` nas respostas HTML. **Não** acrescentar CSP sem um plano: documentos `srcdoc` herdam a CSP da página, e o sandbox precisa de esm.sh, jsDelivr, Google Fonts e scripts embutidos.
- **Risco da mudança:** baixo para os três cabeçalhos; alto para uma CSP.

### Tokens e identidade visual

O fluxo é sólido: `brand/tokens/source.ts` gera `colors.css`, `typography.css`, `design-tokens.css`, `tailwind.css` e `tokens.json`. A mesma fonte alimenta o app (`app.css`), o tema exportado (`features/export/theme.ts`, que compõe os arquivos gerados com `src/styles/catalog.css`), o sandbox (`sandbox.ts:11-27`), o Kit (`KitFrame.tsx:2`, cores do fundo) e o Sistema de design (`data/models/token-set.ts`). Os nomes seguem os namespaces do Tailwind 4, e a paleta padrão é removida (`--color-*: initial`); o tema exportado tira esses resets para não apagar as cores do projeto de destino. O Kit HTML tem tokens próprios (`--ac-*`) por ser uma biblioteca independente. **Nada disso deve mudar.**

#### T1 · Nada confere se os arquivos gerados estão em dia

**Risco potencial · P3**

- **Arquivos:** `scripts/generate-brand.ts`, `brand/tokens/*.css`.
- **Evidência:** a geração é manual (`bun run brand`), e não há modo de conferência. O script depende do Bun, que não está instalado nesta máquina.
- **Consequência:** uma edição em `source.ts` sem gerar os arquivos chega à produção com tokens antigos, e o Sistema de design (que lê a fonte em TypeScript) passa a divergir do CSS.
- **Solução:** `generate-brand --check` (gera em memória e compara), chamado pelo portão de qualidade.
- **Risco da mudança:** muito baixo.

#### T2 · Cores escritas à mão fora dos tokens

**Comprovado · P3**

- **Arquivos:** `src/components/app/preferences.tsx:12`, `src/routes/__root.tsx:20`, `public/manifest.webmanifest:11-12`, `scripts/og-image.mjs:26`.
- **Evidência:** `#0B0B0A` e `#F7F6F2` (fundo escuro e claro de `source.ts:97` e `:130`) aparecem como texto nesses arquivos. Os exemplos HTML das animações também usam esses valores, mas de propósito, para funcionarem sozinhos.
- **Consequência:** mudar o fundo da marca exige caçar valores.
- **Solução:** importar `colors` de `@brand/tokens/source` em `preferences.tsx` e `__root.tsx` (o `KitFrame` já faz isso) e gerar o manifest no `generate-brand.ts`.
- **Risco da mudança:** muito baixo.

### SSR, Vite, Nitro e publicação

O que está correto: as APIs do navegador ficam protegidas (`useIsoLayoutEffect`, testes com `typeof`). As stores entregam `getServerSnapshot()` com `status: 'loading'`, sem divergência na hidratação. O tema é aplicado por `ScriptOnce` antes do primeiro quadro, com `suppressHydrationWarning` só no `<html>`. O middleware de `start.ts` mantém a proteção CSRF das server functions e põe cache de borda só em HTML 200. O editor e o sucrase ficam fora do bundle principal (`code.lazy.tsx` e `import('sucrase')`), e o código-fonte mostrado é carregado sob demanda (`catalog/sources.ts`). O Nitro detecta a Vercel. Nenhum problema de SSR foi encontrado.

#### Q1 · Nada confere o código antes do deploy automático

**Comprovado · P1**

- **Arquivos:** `package.json` (`"build": "vite build"`); não existe `.github/`.
- **Evidência:** o push na `main` publica na Vercel. O `vite build` não confere tipos. `typecheck`, `check:pages` (precisa de um servidor rodando), `check:exports` (12 a 15 minutos) e `check-seo` (depois do deploy) são manuais.
- **Consequência:** um erro de tipo ou um par quebrado no catálogo pode chegar à produção. Com várias sessões mexendo no repositório ao mesmo tempo, o risco é maior.
- **Solução:** um script `verify` rápido, com `typecheck`, `check:catalog` (C2), `generate-brand --check` (T1) e os testes da camada de dados (Q2). Rodar antes de cada push e, se fizer sentido, numa GitHub Action. As verificações lentas (`check:pages`, `check:exports`) continuam manuais e documentadas em TESTING.
- **Risco da mudança:** baixo. Não muda o build da Vercel.

#### Q2 · Não há testes automatizados

**Comprovado · P1**

- **Evidência:** nenhum `*.test.*` nem executor de testes. D1 e D2 teriam sido pegos por testes de lógica pura com um driver em memória (que já existe: `createMemoryDriver`).
- **Consequência:** a parte mais delicada (dados do usuário) depende de teste manual.
- **Solução:** Vitest como única dependência nova (só de desenvolvimento), porque ele reaproveita o `vite.config.ts` (aliases e `?raw`). Escopo inicial: `store.ts` (escrita antes da carga, restauração, `reload`, `flush`), `backup.ts` (formatos 1 e 2, arquivo inválido) e as funções puras da exportação (`importSpecifiers`, `resolveRelative`, `assetUrls`, `tokenBlock`).
- **Risco da mudança:** baixo.

#### Q3 · Comentários de ESLint sem ESLint instalado

**Comprovado · P3 (melhoria opcional)**

- **Evidência:** mais de 60 comentários `eslint-disable` em `src/` (48 de `react-hooks/exhaustive-deps` e 13 de `@typescript-eslint/no-explicit-any`), mas não há ESLint no `package.json` nem arquivo de configuração. Os comentários documentam a intenção, mas nenhuma ferramenta confere as dependências dos hooks.
- **Solução:** decidir. Ou instalar `eslint` com `eslint-plugin-react-hooks` (só essa regra), ou trocar os comentários por uma nota curta explicando a intenção.
- **Risco da mudança:** baixo.

#### Q4 · Arquivos grandes demais para a responsabilidade

**Preferência de organização · P3**

- **Evidência:** `features/code-playground/CodePlayground.tsx` (609 linhas: carregamento por intenção, rascunho, compilação, console, tema e interface) e `features/inspector/overlay-engine.ts` (1.096 linhas). Os arquivos grandes do catálogo (`effects.tsx`, telas) são conteúdo e podem continuar como estão.
- **Solução:** separar `CodePlayground` em hooks (`use-playground-draft`, `use-sandbox-run`) na próxima alteração.
- **Risco da mudança:** baixo.

#### Q5 · Versões do app que existem também no catálogo

**Comprovado (precisão da documentação) · P3**

- **Evidência:** `components/ui/Kbd.tsx` e `catalog/components/kbd/Kbd.tsx`, `components/ui/Badge.tsx` e `catalog/components/badge/StatusBadge.tsx`, `components/code/CodeBlock.tsx` e `catalog/components/code-block/CodeBlock.tsx`, e a paleta de comandos, que agora também entra no catálogo. ARCHITECTURE diz que "o código exibido na biblioteca é exatamente o que roda no app", o que vale para os 23 componentes reexportados por `components/ui/index.ts`, não para esses.
- **Solução:** dizer na documentação quais primitivas são do app e por quê (hidratação, atalhos, realce de código). Adotar a versão do catálogo quando ela cobrir o caso.
- **Risco da mudança:** nenhum (documentação).

#### Q6 · Ambiente e scripts pouco explícitos

**Comprovado · P3**

- **Evidência:** não há campo `engines`, mas o Nitro exige Node 22.22 ou mais recente e o TanStack Start, 22.12 (`node_modules/*/package.json`). O script `brand` chama o Bun direto. `check-seo.mjs` e `og-image.mjs` não estão no `package.json`. O Nitro está numa versão candidata (`3.0.261103-rc`), fixada pelo `bun.lock`.
- **Solução:** `engines.node`, `check:seo` e `og` no `package.json`, e os requisitos no README e no DEVELOPMENT.
- **Risco da mudança:** muito baixo.

### Repositório e operação

#### O1 · Restos de trabalho anterior

**Comprovado · P3**

- **Evidência:** a worktree `.claude/worktrees/font-size-review-8dae1f` (HEAD solto em `b5e885e`) e as branches `claude/font-size-review-8dae1f` e `fix/previews-and-mobile-ux`, todas já incorporadas à `main` (`git branch --merged main`). A pasta `.playwright-mcp/` não está no `.gitignore`. O `.gitignore` ainda lista `dist` e `.vinxi`, que não são mais gerados. O `report.json` (248 KB) é reescrito a cada `check:exports`: duas sessões rodando a verificação ao mesmo tempo geram conflito.
- **Solução:** remover a worktree e as branches incorporadas, ignorar `.playwright-mcp/` e combinar quem roda `check:exports` (registrar em TESTING).
- **Risco da mudança:** nenhum.

### Documentação

#### DOC1 · Histórico misturado com a documentação oficial

**Comprovado · P2**

- **Evidência:** `docs/` tem 5 documentos oficiais (ARCHITECTURE, CONVENTIONS, ADDING_CONTENT, TEXTOS, SEO) e a nova pasta `audits/`, ao lado de 10 registros (`auditoria-geral-02`, `auditoria-resultados-02`, `auditoria-ux-03`, `melhorias-04` a `06`, `tipografia`, `ui-polish-audit`, `ui-polish-results`, `referencias-21st`) e de 3 pastas de capturas (`auditoria-02/`, `tipografia/`, `ui-polish/`, cerca de 3 MB). Nenhum documento oficial aponta para eles.
- **Consequência:** quem chega não sabe o que é regra atual e o que é registro de época.
- **Solução:** mover os registros para `docs/history/`, com um índice de uma linha por documento (data e assunto). `referencias-21st.md` pode ficar como referência. As skills em `.claude/skills/` apontam só para os documentos oficiais, que não mudam de lugar.
- **Risco da mudança:** nenhum para o código.

#### DOC2 · Pontos em que a documentação diverge do código

**Comprovado · P2**

| Documento | Diz | O código |
| --- | --- | --- |
| ARCHITECTURE, ADDING_CONTENT, README | Cada componente tem `<id>/Componente.tsx + definition.tsx` | 27 de 78 pastas não têm `definition.tsx` (C3) |
| CONVENTIONS, ARCHITECTURE | Rotas finas | 4 rotas de 299 a 412 linhas (A3) |
| README | `components/ui` reexporta o catálogo | Também tem `Badge` e `Kbd` próprios (Q5) |
| `lib/code/dependencies.ts:9` | Versões "from package.json at build time" | Escritas à mão (C2) |
| `features/code-playground/sandbox.ts:4` | `sandbox="allow-scripts"` | O iframe usa `allow-scripts allow-modals` |
| README (scripts) | Lista os scripts do `package.json` | Falta `check-seo.mjs` e `og-image.mjs`; falta `docs/SEO.md` na estrutura |
| ARCHITECTURE | — | Não descreve as rotas de servidor (`sitemap`, `robots`, `llms.txt`), o middleware de `start.ts`, o inspetor (3.808 linhas), o espelho do tema, o formato da cópia de segurança nem a fronteira de confiança do Kit |

#### DOC3 · Regras espalhadas e documentos que faltam

**Comprovado · P2 (DEVELOPMENT e TESTING) e P3 (DECISIONS)**

- **Evidência:** "Antes de commitar" está em CONVENTIONS, "Conferir antes de publicar" em ADDING_CONTENT, a conferência pós-deploy em SEO e a tabela de scripts no README. Não há registro das decisões que dão identidade ao projeto.
- **Solução:**
  - `docs/DEVELOPMENT.md`: requisitos (Bun, Node 22.22 ou mais recente, Chrome para os scripts), portas, `CHROME_PATH`, scripts, fluxo de publicação.
  - `docs/TESTING.md`: o que cada verificação cobre e não cobre, quanto tempo leva, quando rodar, quem grava `report.json`.
  - `docs/DECISIONS/`: registros curtos para local-first com driver, catálogo como código e `?raw`, exportação a partir dos arquivos reais, sandbox sem `allow-same-origin`, Kit em `srcdoc` da mesma origem, interface em português e nenhuma biblioteca de componentes, estado ou gráficos.
  - O README fica como porta de entrada e aponta para esses documentos, sem repeti-los.

## 5. Oportunidades de melhoria

Quais verificações valem a pena, e quais não, neste projeto:

| Mecanismo | Recomendação | Motivo |
| --- | --- | --- |
| Testes unitários (Vitest) | **Sim, P1** | Camada de dados e funções puras da exportação: barato, rápido e onde os defeitos de verdade estão |
| Integridade do catálogo (`check:catalog`) | **Sim, P1** | Pega pares, ids e arquivos quebrados em segundos, sem navegador |
| Testes de integração | Um cenário, P2 | Restaurar cópia → recarregar → conferir, com o cliente CDP que já existe em `scripts/lib/chrome.mjs` |
| Testes de exportação | Já existe | `check:exports` é forte (projetos limpos, `tsc`, `vite build`, Chrome). Manter |
| Testes de componente | Não agora | As prévias já passam pela verificação de acessibilidade, por `check:exports` e por `check:pages` |
| Regressão visual | Não agora | Exigiria dependência nova e daria falsos positivos com fontes e animações. As auditorias com capturas cumprem esse papel |
| Acessibilidade automática | Já existe em parte | `a11y-check` nas prévias e nas exportações. A varredura com axe está na auditoria de elementos |
| Ciclos de dependência | Opcional, P3 | Hoje não há ciclos. Um script de 100 linhas basta se o portão de qualidade existir |

Outras melhorias opcionais estão no plano da seção 9 (P3).

## 6. Pontos que devem permanecer inalterados

- **Catálogo como código:** registries tipados, código-fonte real por `?raw` carregado sob demanda e componentes copiáveis, que importam só `react`, `motion`, Hugeicons e arquivos relativos do catálogo (zero violações).
- **Exportação montada a partir dos arquivos reais:** grafo de imports, `thoth-theme.css` composto dos tokens gerados e de `catalog.css`, portabilidade calculada e uma única tabela manual (`counterparts.ts`).
- **Contrato de dados:** `PersistenceDriver` e `AssetStore`, funções de repositório por domínio, envelope `{ v, data, updatedAt }` com `migrate`, avisos por `dataEvents`. O defeito está na primitiva `set`/`load`, não no desenho.
- **Isolamento do código do usuário:** sandbox sem `allow-same-origin`, conferência de `event.source` e marcas nas mensagens.
- **Kit HTML em `srcdoc`** com URLs absolutas a partir da raiz (há um motivo documentado: o leitor antecipado do Chrome).
- **Tokens:** `source.ts` como fonte única, namespaces do Tailwind 4 e `--color-*: initial`.
- **SSR:** snapshot de servidor em `loading`, `ScriptOnce` para o tema, cache de borda só para HTML 200 e CSRF mantido.
- **Nenhuma biblioteca externa** de componentes, de estado ou de gráficos.
- **Rotas por arquivo** do TanStack e o editor separado em `code.lazy.tsx`.
- **Scripts sem dependências** (`scripts/lib/chrome.mjs`).

## 7. Estrutura proposta

A estrutura atual já é a certa na maior parte. A proposta é pequena: muda a posição de 4 arquivos, cria um módulo (sandbox), separa o histórico da documentação e escreve as regras.

```
THOTH/
├── brand/                  identidade e tokens (sem mudança; + modo --check no gerador)
├── scripts/                + check-catalog.mjs (ou testes); check-seo e og-image no package.json
├── public/                 sem mudança
├── docs/
│   ├── ARCHITECTURE.md     corrigido (DOC2) e com as partes que faltam
│   ├── CONVENTIONS.md      regra de rotas e regras de dependência
│   ├── ADDING_CONTENT.md   como é hoje (definições) e o check:catalog
│   ├── DEVELOPMENT.md      novo: ambiente, scripts, publicação
│   ├── TESTING.md          novo: verificações, cobertura, quando rodar
│   ├── TEXTOS.md · SEO.md  sem mudança
│   ├── DECISIONS/          novo: decisões de arquitetura
│   ├── audits/             auditorias em curso (esta, ELEMENTS_AUDIT)
│   └── history/            registros antigos e capturas, com índice
└── src/
    ├── routes/             sem mudança de rotas
    ├── catalog/            + meta.ts por item e índice leve (C1, etapa 2)
    ├── features/
    │   ├── sandbox/        novo: documentos do sandbox (editor e validação)
    │   └── …               inspector sem ScrubInput; library sem a11y-check
    ├── components/
    │   ├── app/            casca do app: pode compor features e data
    │   ├── preview/        + scrub.ts e ScrubInput.tsx
    │   └── ui/ code/ brand/
    ├── data/               primitiva corrigida, flush, cópia versão 2
    ├── lib/                + a11y-check.ts
    └── styles/
```

### Regras de dependência

```mermaid
flowchart TD
  routes["routes/"] --> shell["components/app (casca)"]
  routes --> features["features/*"]
  shell --> features
  features --> generic["components/ui, code, preview, brand"]
  shell --> generic
  features --> catalog["catalog/"]
  features --> data["data/"]
  shell --> data
  generic --> catalog
  catalog --> lib["lib/"]
  data --> lib
  generic --> lib
  features --> lib
```

1. `lib/` não importa nada de `src/`.
2. Os arquivos copiáveis do catálogo importam só pacotes permitidos e arquivos relativos do catálogo. Os de metadados (`definition.tsx`, registries) podem usar `lib/`.
3. `data/` importa só `lib/` e `brand/`.
4. `components/{ui,code,preview,brand}` não importam `features/`, `data/` nem `routes/`.
5. `components/app` é a casca: pode compor `features/` e `data/`, nunca `routes/`.
6. Uma funcionalidade pode usar outra, sem ciclos. Infraestrutura usada por várias (sandbox, verificador de acessibilidade) sai para `lib/` ou para um módulo próprio.
7. Nada importa `routes/`, exceto o `routeTree.gen.ts`.

Hoje só a regra 4 tem uma violação (A1).

## 8. Comparação entre a estrutura atual e a proposta

| Área | Atual | Proposta | Por quê |
| --- | --- | --- | --- |
| Camadas de `src/` | 7 diretórios | Os mesmos 7 | Já são proporcionais ao projeto |
| `components/preview` | Importa `features/inspector` | Contém `ScrubInput` e `scrub` | Elimina a única inversão |
| Sandbox | Em `code-playground/sandbox.ts` e em `export/check.ts` | `features/sandbox/` | A fronteira de isolamento num lugar só |
| Verificador de acessibilidade | `features/library/` | `lib/` | Usado por três funcionalidades |
| Metadados do catálogo | Junto com a implementação | `meta.ts` espalhado na definição, índice leve | Tira 401 KB comprimidos das páginas que não mostram o catálogo |
| Definições de componentes | 51 arquivos para 79 componentes | Uma por pasta, quando alteradas | Previsível para pessoas e skills |
| Registro | `registry.ts` + 4 lotes (componentes), 3 + 1 novo (animações) | Sem lotes novos; consolidar mantendo a ordem | Organizado por estrutura, não por história |
| Dados | Escrita antes da carga substitui o salvo; restauração sem gravação garantida | Fila de atualizadores, `flush()`, cópia versão 2 | Integridade |
| Verificações | Manuais | `verify` rápido antes do push | Deploy automático com segurança |
| `docs/` | Oficial e histórico juntos | `docs/` oficial, `history/`, `DECISIONS/` | Saber o que é regra |
| README | Porta de entrada e manual técnico | Porta de entrada que aponta para `docs/` | Menos repetição |

## 9. Plano de execução priorizado

Fases pequenas e independentes. Cada item pode virar um commit próprio. Esforço: **P** até 2 horas, **M** até um dia, **G** mais de um dia.

### Fase 0: integridade de dados

**P0-1 · Corrigir a primitiva da store e a restauração (D1, D3)**

- **Descrição:** `set()` em `loading` dispara a carga, enfileira o atualizador e o reaplica sobre o valor lido. Acrescentar `flush()`. `restoreBackup` espera `ready()` de todas as stores, aplica e chama `flush()` antes de resolver.
- **Arquivos:** `src/data/store.ts`, `src/data/backup.ts`.
- **Dependências:** nenhuma (os testes de P1-2 podem vir junto).
- **Risco:** baixo.
- **Esforço:** P.
- **Benefício:** a cópia de segurança passa a ser confiável, e escritas antecipadas deixam de apagar dados.
- **Concluído quando:** no build de produção, abrir cinco peças seguidas direto pelo endereço deixa as cinco em "Vistos por último". Em `/settings`, restaurar uma cópia com trechos e tokens e recarregar sem abrir outra página mantém os dois. Uma escrita feita antes da carga se soma ao valor salvo, em vez de substituí-lo. `typecheck` e `build` passam.

### Fase 1: confiabilidade

**P1-1 · Cópia de segurança versão 2, validada (D2)**

- **Descrição:** `{ v, data }` por store, leitura pelo `migrate` de cada store, recusa do arquivo inteiro se uma parte for inválida, anexos só `data:image/…`, leitura do formato 1.
- **Arquivos:** `src/data/backup.ts`, `src/data/store.ts` (expor `accept`), `src/routes/settings.tsx` (mensagem).
- **Dependências:** P0-1.
- **Risco:** baixo.
- **Esforço:** P.
- **Benefício:** um arquivo ruim não derruba a página nem apaga dados.
- **Concluído quando:** restaurar `{ "favorites": {} }` mostra um erro e não muda nada, e uma cópia antiga (versão 1) continua sendo restaurada.

**P1-2 · Testes da camada de dados e das funções puras da exportação (Q2)**

- **Descrição:** Vitest (dependência só de desenvolvimento), driver em memória e casos de `store`, `backup`, `importSpecifiers`, `resolveRelative`, `assetUrls`, `tokenBlock`.
- **Arquivos:** `package.json`, `src/data/*.test.ts`, `src/features/export/*.test.ts`.
- **Dependências:** P0-1 (os testes descrevem o comportamento corrigido).
- **Risco:** baixo.
- **Esforço:** M.
- **Benefício:** os defeitos desta auditoria não voltam.
- **Concluído quando:** os testes rodam em menos de 10 segundos e cobrem D1, D2, D3 e D4.

**P1-3 · Portão rápido antes do deploy (Q1, C2)**

- **Descrição:** `check:catalog` (ids, categorias, pares, apps, arquivos, versões) e o script `verify` (`typecheck` + `check:catalog` + testes + `generate-brand --check`). Opcional: GitHub Action com o mesmo script.
- **Arquivos:** `scripts/check-catalog.mjs` (ou testes), `package.json`, `docs/TESTING.md`.
- **Dependências:** P1-2 para os testes. O resto é independente.
- **Risco:** baixo.
- **Esforço:** M.
- **Benefício:** nenhum push quebra tipos ou o catálogo sem ninguém perceber.
- **Concluído quando:** `verify` roda em menos de um minuto e falha ao quebrar de propósito um par em `counterparts.ts`.

### Fase 2: organização e documentação

**P2-1 · Documentação consolidada (DOC2, DOC3)**

- **Descrição:** corrigir ARCHITECTURE, CONVENTIONS e ADDING_CONTENT; criar DEVELOPMENT e TESTING; tirar do README o que for para eles.
- **Arquivos:** `docs/*.md`, `README.md`.
- **Dependências:** nenhuma. Ideal depois de P1-3, para documentar o `verify`.
- **Risco:** nenhum para o código. Se mudar o caminho de um documento oficial, avisar as skills.
- **Esforço:** M.
- **Benefício:** quem chega encontra regras que valem.
- **Concluído quando:** cada linha da tabela de DOC2 está resolvida e cada regra existe em um só documento.

**P2-2 · Histórico em `docs/history/` (DOC1)**

- **Descrição:** mover os 10 registros e as 3 pastas de capturas e criar um índice.
- **Arquivos:** `docs/auditoria-*`, `docs/melhorias-*`, `docs/tipografia*`, `docs/ui-polish*`.
- **Dependências:** nenhuma.
- **Risco:** nenhum (nenhum link aponta para eles).
- **Esforço:** P.
- **Benefício:** `docs/` passa a mostrar só o que vale hoje.
- **Concluído quando:** a raiz de `docs/` tem só documentos oficiais e pastas organizadas.

**P2-3 · Banco e abas (D4, D5)**

- **Descrição:** `onversionchange`, distinguir bloqueio de falta de suporte, `flush()` antes de `reload()` e no `pagehide`.
- **Arquivos:** `src/data/persistence/*`, `src/data/store.ts`.
- **Dependências:** P0-1.
- **Risco:** baixo.
- **Esforço:** P.
- **Benefício:** caminho seguro para mudar o esquema do banco e nenhuma perda de alteração recente.
- **Concluído quando:** com duas abas abertas, uma alteração feita nos 120 ms anteriores ao aviso da outra aba não se perde.

**P2-4 · Metadados do catálogo separados da implementação (C1)**

- **Descrição:** etapa 1: telas sob demanda. Etapa 2: `meta.ts` e índice leve para o menu, a busca, o SEO, o `sitemap` e o `llms.txt`.
- **Arquivos:** `src/catalog/**`, `src/components/app/Sidebar.tsx`, `src/features/search/search-index.ts`, `src/features/seo/*`, `src/catalog/sources.ts` (excluir `meta.ts`).
- **Dependências:** P3-6 ajuda nos componentes. Telas e animações podem começar antes.
- **Risco:** médio (Suspense no SSR, ordem dentro das categorias).
- **Esforço:** G, em etapas.
- **Benefício:** o chunk `catalog` sai das páginas que não mostram o catálogo, e o custo deixa de crescer com cada lote.
- **Concluído quando:** em `/settings` do build de produção, o chunk `catalog` não é baixado, e `check:pages` e `check:exports` continuam sem falhas.

### Fase 3: refinamentos

| Id | Descrição | Arquivos | Dependências | Risco | Esforço | Benefício | Concluído quando |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P3-1 | `ScrubInput` e `scrub` em `components/preview` (A1) | `components/preview`, `features/inspector` | — | Muito baixo | P | Sem inversão de camadas | O grafo não mostra `components → features` fora da casca |
| P3-2 | `a11y-check` em `lib/`; módulo `features/sandbox/` (A2) | `features/library`, `features/code-playground`, `features/export/check.ts` | — | Baixo | P | Isolamento revisado num lugar só | `export` deixa de importar `code-playground` |
| P3-3 | Cabeçalhos `nosniff`, `Referrer-Policy`, `X-Frame-Options` (S2) | `src/start.ts` | — | Baixo | P | Proteção básica | Os cabeçalhos aparecem nas respostas HTML e os sandboxes continuam funcionando |
| P3-4 | Cores da marca importadas dos tokens; manifest gerado (T2) | `preferences.tsx`, `__root.tsx`, `generate-brand.ts` | — | Muito baixo | P | Uma fonte para o fundo | Nenhum `#0B0B0A` escrito à mão no app |
| P3-5 | `generate-brand --check` (T1) | `scripts/generate-brand.ts` | — | Muito baixo | P | Tokens sempre em dia | Falha quando `source.ts` muda sem gerar |
| P3-6 | Uma definição por pasta; parar os lotes (C3) | `src/catalog/components/**` | — | Baixo | M | Previsibilidade | Cada pasta tem a sua definição e a ordem do catálogo não muda |
| P3-7 | Espelho do tema na restauração e na limpeza (D6) | `backup.ts`, `settings.ts`, `preferences.tsx` | P0-1 | Muito baixo | P | Sem troca de tema na carga | Depois de restaurar ou apagar tudo, a primeira pintura já usa o tema certo |
| P3-8 | `engines`, `check:seo`, `og` no `package.json` (Q6) | `package.json` | — | Muito baixo | P | Ambiente explícito | `npm run check:seo` funciona |
| P3-9 | Verificação de dependências e ciclos no `verify` | `scripts/` | P1-3 | Muito baixo | P | As regras da seção 7 passam a ser conferidas | Uma inversão nova faz o `verify` falhar |
| P3-10 | Limpeza: worktree, branches incorporadas, `.playwright-mcp/`, `.gitignore` (O1) | `.gitignore`, git | — | Nenhum | P | Repositório limpo | `git worktree list` mostra só a principal |
| P3-11 | Rotas grossas: extrair ao alterar (A3) | 4 rotas | — | Muito baixo | M | Reaproveitamento | Nenhuma rota passa de cerca de 250 linhas |
| P3-12 | `CodePlayground` em hooks (Q4) | `features/code-playground` | P3-2 | Baixo | M | Responsabilidades claras | Componente com menos de 300 linhas |
| P3-13 | Decidir sobre o ESLint de hooks (Q3) | `package.json` ou comentários | — | Baixo | P | Regra conferida ou comentário honesto | Nenhum `eslint-disable` sem ESLint |
| P3-14 | `docs/DECISIONS/` e fronteira de confiança do Kit (DOC3, S1) | `docs/DECISIONS/` | P2-1 | Nenhum | P | Decisões registradas | Uma decisão por tema da lista de DOC3 |

## 10. Riscos e cuidados

- **Skills que leem a documentação:** `.claude/skills/` (criadas em paralelo nesta data) apontam para `README.md`, `docs/ARCHITECTURE.md`, `ADDING_CONTENT.md`, `CONVENTIONS.md` e `TEXTOS.md`. Mudar o caminho de um deles exige atualizar as skills no mesmo commit.
- **Glob do código-fonte:** `src/catalog/sources.ts` inclui todo `*.ts` e `*.tsx` de `components/`, exceto definições e registries. Um `meta.ts` novo precisa entrar na lista de exclusões, ou aparece como arquivo de código e entra no índice usado pela exportação.
- **Ordem do catálogo:** `groupByCategory` mantém a ordem do registry dentro de cada categoria. Consolidar registries ou trocar por `import.meta.glob` (ordem alfabética) muda a ordem na tela, os links Anterior/Próximo e a Área de testes, a menos que exista um campo de ordem.
- **Formato da cópia de segurança:** cópias da versão 1 já existem nas máquinas de quem usa. A leitura delas precisa continuar.
- **SSR e `lazy`:** telas sob demanda precisam de `Suspense` com um conteúdo de espera que não mude o layout. Validar com `check:pages` no build de produção, não no servidor de desenvolvimento.
- **CSP:** não acrescentar sem plano. Ela vale também para os documentos `srcdoc` e pode quebrar o editor (esm.sh, jsDelivr, Google Fonts, scripts embutidos). Nunca acrescentar `allow-same-origin` aos sandboxes.
- **`report.json`:** `check:exports` reescreve o arquivo inteiro. Só uma sessão por vez deve rodar a verificação.
- **Deploy:** o push na `main` publica. Depois de publicar, rodar `node scripts/check-seo.mjs https://thoth-lab.vercel.app`.
- **Ambiente:** sem Bun, use `node node_modules/vite/bin/vite.js dev` e os scripts `.mjs` com Node. O script `brand` exige Bun.

## 11. Critérios de validação

Para cada fase:

1. `tsc --noEmit` e `vite build` sem erro.
2. Os testes (a partir de P1-2) passando.
3. `check:pages` sem erros de console e sem rolagem lateral, no build de produção, no desktop e no celular.
4. `check:exports --only=…` nos itens tocados (catálogo e exportação).
5. Cenários específicos:
   - abrir peças direto pelo endereço, no build de produção: o histórico acumula (P0-1);
   - restaurar uma cópia em `/settings` e recarregar: tudo está lá (P0-1);
   - restaurar uma cópia inválida: aviso de erro, nada muda (P1-1);
   - em `/settings` do build de produção, o chunk `catalog` não aparece na rede (P2-4);
   - o grafo de imports sem `components → features` fora da casca e sem ciclos novos (P3-1, P3-9).
6. A documentação aponta para caminhos que existem, e cada regra está num só lugar.

### Conferência da proposta

| Restrição | Situação |
| --- | --- |
| React 19 | Nada usa API nova; `lazy` e `Suspense` já são estáveis no SSR do React 19 |
| TanStack Start | Rotas, `loader`, `head` e `validateSearch` não mudam; o middleware de `start.ts` só ganha cabeçalhos |
| SSR | As stores continuam devolvendo `loading` no servidor; a carga só dispara no navegador (`typeof window`) |
| Vite e Nitro | Sem mudança de configuração; Vitest reaproveita o `vite.config.ts` |
| Geração de tokens | O gerador continua igual; só ganha o modo `--check` |
| Catálogo como fonte de verdade | `meta.ts` é espalhado na definição, sem cópia; a exportação continua lendo os arquivos reais |
| Local-first | Mesmos drivers e mesmo contrato; a correção é na primitiva |
| Isolamento | Nenhum sandbox ganha permissão; `X-Frame-Options` vale só para o documento principal |
| Exportações | O grafo, o tema e os montadores não mudam; mover `ScrubInput` e `a11y-check` não toca o catálogo |
| Dependências novas | Só Vitest (desenvolvimento) e, se decidido, ESLint com a regra de hooks |

## 12. Respostas diretas

- **A arquitetura está bem organizada?** Sim. As camadas são proporcionais, a direção de dependências é consistente e as decisões centrais (catálogo como código, exportação a partir dos arquivos reais, local-first com driver, sandbox opaco) são boas e devem ficar.
- **Onde estão os problemas estruturais?** Na primitiva de persistência (escrita antes da carga), na falta de separação entre metadados e implementação no catálogo e na falta de um portão antes do deploy.
- **O que está acoplado demais?** Os metadados do catálogo às implementações (C1) e a infraestrutura do sandbox a uma funcionalidade (A2).
- **O que está no lugar errado?** `ScrubInput`, `scrub` e `a11y-check` (infraestrutura dentro de funcionalidades), definições em pastas de outros componentes e a interface de quatro páginas nas rotas.
- **O que simplificar?** O registro por lotes e as tabelas mantidas à mão, que passam a ser conferidas por script.
- **O que reorganizar?** O histórico de `docs/` e os documentos de desenvolvimento e testes.
- **O que não tocar?** A seção 6.
- **Como crescer sem acumular complexidade?** Uma pasta por item com a sua definição, um índice leve de metadados, `check:catalog` e testes da camada de dados no portão de qualidade, e as regras de dependência escritas.
