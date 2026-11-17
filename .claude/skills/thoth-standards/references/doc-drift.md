# Onde a documentação e o código divergem

Conferido no código em 17/11/2026. Siga o código. Se o usuário pedir para alinhar a documentação, estes são os pontos. Ao achar uma divergência nova, acrescente-a aqui com o arquivo que prova o comportamento real.

| Documento | O que diz | O que o código faz | Prova |
| --- | --- | --- | --- |
| `docs/ADDING_CONTENT.md`, "Novo componente" | `files: [{ name: 'Badge.tsx', source }]` com `import source from './Badge.tsx?raw'` | `files: [{ name, path }]`, com `path` relativo a `src/catalog`; o texto é carregado sob demanda | `SourceFile` em `src/catalog/types.ts`; `src/catalog/sources.ts`; qualquer `definition.tsx` recente |
| `docs/ADDING_CONTENT.md`, "Novo modelo de tela" | registrar "importando a fonte com `?raw`" | `files: [{ name, path: 'layouts/screens/X.tsx' }]` (e `parts.tsx` quando usado, via `withParts`) | `src/catalog/layouts/registry.ts` |
| `src/catalog/types.ts`, comentário de `files` | "real source imported with ?raw" | o tipo é `{ name, path }` e nada é importado com `?raw` | o próprio arquivo |
| `docs/CONVENTIONS.md` e `ADDING_CONTENT.md`, imports permitidos | `react`, `@hugeicons/*`, `motion/react` e arquivos do catálogo | também `react-dom` (`createPortal`), nos componentes flutuantes; a exportação sempre declara `react-dom` | `rg "from 'react-dom'" src/catalog/components`; `npmDeps` em `src/features/export/build.ts` |
| `docs/ADDING_CONTENT.md`, `files` | lista a "fonte real" | precisa listar também os arquivos do catálogo importados (auxiliares de `_shared`, outros componentes), porque o editor de código só recebe esses arquivos | `fromComponent` em `src/features/code-playground/CodePlayground.tsx`; `resolveFile` em `sandbox.ts` |
| `docs/TEXTOS.md`, "Categorias" | lista de categorias de componentes e de telas | componentes também têm `data-display` (Exibição de dados), `media` (Mídia) e `layout` (Estrutura); telas também têm Marketing, Produtividade, Conta e assinatura, Agendamento e Atendimento | `src/catalog/categories.ts` |
| `src/catalog/categories.ts`, `layoutCategories` | parece a lista que controla as categorias de telas | nenhum código a consome: a página agrupa pelo texto `category` de cada tela | `rg layoutCategories src` |
| README, contagens de peças | números fixos | os números mudam a cada lote | conte nos registros (`node .claude/skills/thoth-standards/scripts/inspect-element.mjs component` lista todos os itens do tipo) |
| `docs/ADDING_CONTENT.md`, "Kit HTML" | descreve só a importação | itens novos são escritos no projeto Orthos UI, com regras próprias (`orthos:docs/criando-componentes.md`, na pasta do Orthos UI) | skill `html-kit-creator` |
| `docs/ARCHITECTURE.md`, seção "Kit HTML" | "iframe `srcdoc` … para que os estilos e scripts globais do kit nunca toquem o THOTH" | correto, mas o iframe não tem `sandbox`: é da mesma origem, e o app lê o `contentDocument` para medir a altura e trocar o tema | `src/features/kit/KitFrame.tsx` |
