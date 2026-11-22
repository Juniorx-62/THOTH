# Testes e verificações

O que cada verificação cobre, quanto tempo leva e quando rodar. Regra curta: **`npm run verify` antes de cada push**; as verificações lentas quando a mudança chega a elas.

## O portão: `npm run verify`

Menos de um minuto. Falha se qualquer etapa falhar.

| Etapa | Comando avulso | O que cobre |
| --- | --- | --- |
| Tipos | `npm run typecheck` | `tsc --noEmit` estrito em `src/` e `vite.config.ts` |
| Testes | `npm test` | `src/**/*.test.ts`: a primitiva das stores (escritas antes da carga, abas, `flush`, `accept`) e a cópia de segurança (formatos 1 e 2, arquivo danificado, anexos, ida e volta) |
| Dependências | `npm run check:deps` | As [regras de dependência](ARCHITECTURE.md#regras-de-dependência) entre as pastas de `src/`, a regra dos arquivos copiáveis do catálogo e a ausência de ciclos |
| Marca | `npm run check:brand` | Os arquivos gerados de `brand/` e as cores do manifest batem com `brand/geometry.ts` e `brand/tokens/source.ts` |
| Catálogo | `npm run check:catalog` | Ids repetidos, categorias que não existem, pares React ↔ Kit e apps de exemplo apontando para ids reais, arquivos de `files` existentes e completos (o Editor só recebe os listados), `KNOWN_VERSIONS` igual ao instalado e o índice leve em dia. Avisa peças sem resultado no `report.json` e peças cujo código mudou depois da validação guardada |
| Exemplos de uso | `npm run check:snippets` | Compila com o TypeScript do projeto, contra os arquivos reais, todo “Como usar” (`usage()` com as propriedades padrão, de cada variação e de cada estado) e todo App.tsx de exemplo (estrito). Pega propriedade renomeada, tipo que mudou e componente usado sem import. Os trechos viram módulos em `node_modules/.cache/thoth-snippets/`: o estado de quem usa (`value`, `setValue`) entra como `any` |

Os testes rodam no Node, com a memória como armazenamento: código que precisa do Vite (`import.meta.glob`, `?raw`) é conferido pelos scripts de catálogo e de exportação, não por `npm test` ([DECISIONS/0007](DECISIONS/0007-testes-sem-dependencia-nova.md)).

Teste novo: um arquivo `*.test.ts` ao lado do módulo, com `node:test` e `node:assert/strict`. Módulos que olham `window` precisam de `Object.assign(globalThis, { window: {} })` antes do `import()` (veja `src/data/store.test.ts`).

## Verificações lentas

| Comando | Quando | Tempo | O que cobre | Observações |
| --- | --- | --- | --- | --- |
| `npm run check:pages -- <origem>` | Mudou algo que aparece nas páginas | 5 a 10 min (todas); segundos com `--only=/kit,/components` | Abre cada rota no desktop e no celular: erros no console, falhas de carregamento, conteúdo mais largo que a tela | Rode no **build de produção** (`npm run build` e `npm run start`): no servidor de desenvolvimento a varredura completa esgota o navegador |
| `npm run check:pieces` | Criou ou mudou uma peça (componente ou animação) | segundos por peça; no PR, só as peças que mudaram (`--changed`) | Abre a página de cada peça no Chrome em 375, 768 e 1280 px, nos dois temas: erros no console, rolagem lateral, canvas de uma cor só e a roda do mouse sobre a prévia (tem de rolar a página). Ex.: `npm run check:pieces -- animations plasma silk` ou `-- --changed` | Sobe o próprio servidor do Vite (ou use `BASE=<origem>`). Roda no PR (`checks.yml`, job `pieces`) |
| `npm run check:exports` | **Roda sozinho no GitHub depois de cada push** (veja abaixo). Localmente, para conferir antes de publicar | 12 a 15 min (todas); segundos a poucos minutos com `--stale` ou `--only=component:id` | Leva cada exportação React e HTML para um projeto limpo: arquivos, imports, dependências, classes, `tsc`, `vite build`, render, console, cliques, acessibilidade básica, 375 px | Localmente, use `--no-write`: quem grava o `report.json` é o GitHub. Uma execução por pasta de trabalho (há uma trava). Sob carga, o Chrome sem janela pode falhar uma peça: rode só ela de novo |
| `npm run check:seo -- <origem>` | Depois de cada deploy | 1 a 2 min | Cada página do sitemap no HTML do servidor: status, título, descrição, canonical, Open Graph, JSON-LD, um H1, `noindex` onde deve | Dois avisos conhecidos: `/code` sem H1 no servidor e `/design-system` sem JSON-LD ([SEO.md](SEO.md)) |

Na página de cada peça, **Validar agora** roda a exportação no sandbox do Editor, sem nada do THOTH (sem `tsc` nem `vite build`).

## Validação automática no GitHub

**Antes do merge.** Mudanças chegam à `main` por pull request. Em cada PR, `.github/workflows/checks.yml` roda dois checks: `verify` (`npm run verify`) e `exports` (`check-exports --stale --no-write`, as peças que o PR mudou, sem gravar nada). Com os dois exigidos na proteção da `main`, um PR vermelho não entra.

**Depois do merge.**
Depois de cada push na `main`, `.github/workflows/exports.yml` roda `npm run verify` e `node scripts/check-exports.mjs --stale`, que valida só as peças cujo código mudou: cada resultado do `report.json` guarda a impressão digital do código validado (`src/features/export/fingerprint.ts`). Se algo mudou, o workflow grava o relatório num commit "chore(export): valida as peças alteradas" e a Vercel publica de novo. Uma peça com problema deixa o workflow vermelho (o GitHub avisa por e-mail), com o resultado já gravado. Para validar tudo: Actions → "Validação das exportações" → Run workflow.

Enquanto a validação nova não chega, o painel da peça mostra **Validação desatualizada** e o `check:catalog` lista essas peças. Antes de publicar, `git pull --rebase`: o robô pode ter gravado o relatório depois do último push. [DECISIONS/0009](DECISIONS/0009-validacao-automatica-no-github.md)

## No navegador

- Teste a mudança nos temas claro e escuro, em 375 px e no desktop.
- A verificação automática de acessibilidade das prévias (`lib/a11y-check.ts`) cobre os erros mais comuns: nome dos controles, rótulos, `alt`, foco, ids repetidos.
- Para a camada de dados (histórico, favoritos, cópia de segurança), teste num navegador visível ou sem janela: abas escondidas atrasam temporizadores e o IndexedDB.

## O que nada aqui cobre

- Leitor de tela real, Safari e Firefox, aparelhos físicos (a auditoria de elementos registra o que ficou para eles).
- Regressão visual por comparação de imagens: as auditorias com capturas (`docs/audits/`, `docs/history/`) cumprem esse papel quando há uma rodada de revisão.
