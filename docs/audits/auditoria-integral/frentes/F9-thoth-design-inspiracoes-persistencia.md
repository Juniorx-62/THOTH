# F9 · THOTH: sistema de design, inspirações e persistência local

Status: **Parcial** (L1.1 a L1.3 executados em 23/11/2026; ver "Não validado").

## Escopo e método

- Projeto: `C:\Users\4Selet\www\THOTH`, app em `http://localhost:3000` (vite dev). Portas: CDP 9309, auxiliar 9409. Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F9\`; evidências em `F9/`.
- Escopo: `/design-system` (tokens, contraste WCAG, exportações CSS e JSON, importação, persistência), `/inspiration` (referências, links, imagens, edição, exclusão, duplicatas, persistência) e persistência local de todo o THOTH (IndexedDB, localStorage, sessionStorage, dados corrompidos, armazenamento bloqueado e cheio, duas abas, backup e restauração).
- Fora do escopo: catálogo e busca (F2), exportação de peças (F1), área de testes e editor (F3), textos (F11), segurança geral (F12), desempenho (F14).
- Método: leitura do código (`src/data`, `src/features/design-system`, `src/features/inspiration`, `src/routes/settings.tsx`) e testes no Chrome headless por CDP (cliente de `scripts/lib/chrome.mjs`, perfil limpo na pasta temporária).

## Diário

- (início) leitura das regras, do prompt, da F7 e do código da camada de dados.
- Leitura de `src/data` (store, events, persistence, stores/*), `token-set.ts`, `backup.ts`: a F7-10 (localStorage fora do try: já coberto em `settings.ts`) e a F7-11 (`DataNotifications` no `AppShell`) já têm equivalente no THOTH.
- FEITO (teste verde: `npm test` 30/30, `typecheck` limpo): src/data/stores/references.ts, settings.ts, persistence/fallbacks.ts | rejeitar `url` não http(s) e imagem não http(s) vindas de backup/armazenamento, sanear enums de configurações, JSON corrompido no driver localStorage | src/data/audit-f9.test.ts

## Inventário de armazenamento

IndexedDB `thoth` (`kv`: settings, token-sets, references, favorites, history, snippets; `assets`: capas), com queda para localStorage (`thoth:*`, sem imagens) e depois memória. `localStorage` `thoth:theme-preference` (espelho do tema para o script de boot). `sessionStorage` `RELOADED_AT` (anti-laço de recarga). Sincronia entre abas por `BroadcastChannel('thoth-sync')`.

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
| --- | --- | --- | --- | --- |
| IndexedDB com envelopes corrompidos (settings com tema inválido, references com `javascript:`, token-sets "lixo", favorites string, history sem dados, snippets inválidos) em /settings, /inspiration, /design-system, /favorites | páginas abrem, sem erro de console nem "Algo deu errado" | abrem, 0 erros, 0 links `javascript:` | Aprovado | Temp/F9/run.mjs |
| indexedDB e localStorage lançando `SecurityError` | funciona em memória e avisa | página abre, aviso "bloqueando o armazenamento" | Aprovado (equivalente a F7-10/F7-11 já coberto) | run.mjs |
| `QuotaExceededError` no put | aviso de armazenamento cheio | toast exibido | Aprovado | run.mjs |
| Duas abas: aba B grava tema claro e avisa pelo BroadcastChannel | aba A troca para claro | A virou `light` | Aprovado | run.mjs |
| Design system: duplicar conjunto, importar JSON inválido / `{}` / cores vazias | mensagem clara, nada importado | 3 mensagens corretas | Aprovado | ds.mjs |
| Exportar tokens (CSS e JSON) | variáveis de cor e tema claro/escuro | CSS com `--color-*`; JSON sem id e válido em `isTokenSet` | Aprovado | ds.mjs, teste unitário |
| Contraste WCAG da marca (8 pares x 2 temas) | todos >= 4,5:1 | mínimo 4,67:1 (accent-fg sobre accent, claro) | Aprovado | cálculo; teste unitário de referência (21:1, 4,5, 3) |
| Backup/armazenamento com url `javascript:`/`data:` e capa por URL não http(s) | descartados | antes: passavam intactos; depois: descartados | Reprovado, corrigido (F9-01) | `src/data/audit-f9.test.ts` |
| Configurações com valores fora do domínio (tema "banana") | padrão campo a campo | antes: valor inválido ia ao estado; depois: padrão | Reprovado, corrigido (F9-02) | idem |
| localStorage com JSON cortado | tratado como sem dado | antes: SyntaxError virava erro de carga; depois: undefined | Reprovado, corrigido (F9-03) | idem |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F9-01 | THOTH | P1 | `src/data/stores/references.ts` (migrate) | Restaurar um backup ou ler dados adulterados aceitava `url` de qualquer esquema (`<a href>` em Inspirações) e capa por URL qualquer (o backup "nunca busca endereço" deixava de valer) | Corrigido |
| F9-02 | THOTH | P3 | `src/data/stores/settings.ts` (migrate) | Valores fora do domínio (tema, movimento, booleanos) entravam no estado | Corrigido |
| F9-03 | THOTH | P2 | `src/data/persistence/fallbacks.ts` | `JSON.parse` sem proteção no driver localStorage: dado cortado deixava as stores em estado de erro | Corrigido |
| F9-04 | THOTH | P3 | rota `/code` com o dev server | 504 "Outdated Optimize Dep" nos pacotes do CodeMirror após nova otimização do vite (efeito de dev, mostra "O THOTH foi atualizado"); é F3, não é da produção | Aceito (dev) |

## Correções

| Id | Arquivos | Causa | Regressão |
| --- | --- | --- | --- |
| F9-01 | references.ts | migrate sem checar esquema | `audit-f9.test.ts`: 2 testes, verdes |
| F9-02 | settings.ts (`sanitizeSettings`) | spread cru | `audit-f9.test.ts`, verde |
| F9-03 | fallbacks.ts | sem try/catch | `audit-f9.test.ts`, verde |

## Não validado

- Edição de cor com contraste ruim pela interface (só o cálculo e a lista de pares foram verificados); cenários de duplicatas e exclusão de referências, upload de imagem grande e arrastar e soltar em Inspirações: validados só por leitura do código (formulário valida http(s)).
- Duas abas com IndexedDB bloqueado por versão (`onblocked`): coberto por código da F7-11 equivalente, não reproduzido.

## Medições
