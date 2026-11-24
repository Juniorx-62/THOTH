# Regras das frentes da auditoria integral

> **Atualização de 23/11, 20:40:** o ritmo (lotes curtos, no máximo 2 agentes por vez, sempre Sonnet), o diário EM VOO e a retomada estão em [PLANO-DE-EXECUCAO.md](PLANO-DE-EXECUCAO.md) e valem junto com estas regras. Onde houver conflito sobre ritmo e checkpoints, vale o plano.

Este arquivo orienta os agentes que executam as frentes da auditoria integral de 23/11/2026. A sessão principal (orquestrador) consolida tudo em [PROGRESSO.md](PROGRESSO.md) e [RELATORIO.md](RELATORIO.md).

## 1. Contexto

- Projetos, todos na branch `main`: THOTH em `C:\Users\4Selet\www\THOTH`, Orthos UI em `C:\Users\4Selet\www\orthos-ui` e GLYPHOS em `C:\Users\4Selet\www\GLYPHOS`.
- Linha de base (01:01): THOTH `cbee2e9`, Orthos UI `dc94871`, GLYPHOS `e50bcc8`, árvores limpas. Depois disso, a execução noturna alterou no THOTH `src/features/export/assets.ts`, `assets.test.ts`, `graph.ts` e `report.json` e `src/catalog/layouts/screens/ProfileCards.tsx` (correção A-01), e criou os relatórios parciais.
- O prompt da auditoria, com o texto integral do usuário, fica em `C:\Users\4Selet\.claude\scheduled-tasks\auditoria-integral-0100\SKILL.md`, da linha 61 em diante. Leia as seções da sua frente e, sempre, os princípios (linhas 77 a 128), os limites de autonomia (seção 8, linhas 740 a 776), os status (seção 9, linhas 777 a 800) e a postura (seção 11, linhas 868 a 879).
- A execução noturna já validou, e não é preciso repetir salvo dúvida concreta: `npm run verify` e `npm run build` do THOTH e do GLYPHOS; `python build.py --check` e o hook de pre-commit do Orthos UI; as rotas HTTP do THOTH (200 e 404); a varredura dos SVGs do GLYPHOS; e o `check:exports` completo depois da correção A-01. Nada de interação, resoluções, teclado, Lighthouse, catálogos, playgrounds ou editor foi validado.
- Padrões de qualidade do usuário para o THOTH: valem como definição de "bom" e nenhuma correção pode desfazê-los. Leia `C:\Users\4Selet\.claude\projects\C--Users-4Selet-www-THOTH\memory\padrao-de-qualidade-pecas.md` e `imagens-reais.md` antes de mexer em peças, telas ou animações (logo oficial, fotos reais de `public/fotos` e nunca degradê no lugar de foto, texto centralizado e não selecionável, animar só `transform`, `opacity` e `clip-path`). O trabalho do React Bits está pausado na branch `claude/reactbits-componentes-5b790d` e fica fora da auditoria.
- Leia a documentação antes de alterar. THOTH: `docs/` (ARCHITECTURE, CONVENTIONS, DEVELOPMENT, TESTING, TEXTOS e DECISIONS) e as skills em `.claude/skills` (thoth-standards, element-auditor, html-kit-creator). Orthos UI: `CLAUDE.md` e `docs/`. GLYPHOS: `docs/` e as skills em `.claude/skills` (glyphos-standards, glyphos-icon-creator).

## 2. Limites inegociáveis

1. Nenhum `git commit`, `push`, `merge`, `rebase`, `reset`, `stash`, `checkout`, `restore` ou `clean` nos três repositórios.
2. Não toque em `THOTH\.claude\worktrees` nem na branch `claude/reactbits-componentes-5b790d`. A porta 3100 é do usuário: não use em testes e não encerre. O mesmo vale para a porta 3200 (um `node .output/server/index.mjs` do usuário, iniciado às 00:31).
3. Não remova funcionalidades, não troque tecnologias, não altere contratos públicos sem necessidade comprovada, não adicione dependências ao `package.json` e não faça refatorações amplas.
4. Corrija só problema comprovado: reproduza, ache a causa, aplique a menor correção segura, rode o teste relacionado e a regressão. Não invente problemas e não mexa no que está bom.
5. Não altere testes para acomodar implementação errada e não desative recursos para esconder falhas.
6. Todo texto de interface, documentação e relatório vai em português do Brasil. Código e identificadores seguem as convenções de cada projeto.

## 3. Trabalho simultâneo (vários agentes nos mesmos repositórios)

- Altere arquivos existentes só com a ferramenta Edit, em trechos pequenos e relendo antes de editar. Nunca reescreva um arquivo existente inteiro com Write, nunca rode formatador no repositório inteiro e nunca desfaça mudanças que não são suas.
- Arquivos novos (testes, scripts de verificação, evidências) são livres.
- Cada gerador tem um dono, e os outros agentes não o rodam:
  - `python build.py`, que escreve o `dist/` do Orthos UI: frente F8 (o orquestrador roda de novo no fim);
  - `npm run check:exports` completo e `src/features/export/report.json` do THOTH: frente F1;
  - `npm run catalog:index`, `npm run build` e `npm run dev` do GLYPHOS: frente F6;
  - `kit:import`, `kit:thumbs`, `catalog:index` e `npm run build` do THOTH: orquestrador.
  Quem não é dono e altera algo que exige regenerar registra a necessidade na entrega.
- Use os servidores que já estão no ar, sem reiniciá-los: THOTH em `http://localhost:3000` (vite dev), GLYPHOS em `http://localhost:3110` (vite dev) e Orthos UI em `http://localhost:8124` (http.server na raiz do repositório: `/dist/`, `/tests/componentes.html`, `/index.html`). O vite recarrega sozinho depois de um Edit.

## 4. Recursos da máquina

- O notebook tem 7,7 GB de RAM e pouca folga. No máximo um Chrome por agente, headless, com perfil próprio (`--user-data-dir` na sua pasta temporária), aberto só durante cada teste e fechado no fim, inclusive em caso de erro. Não deixe processos órfãos e encerre só os que você abriu (pelo PID).
- Antes de abrir o Chrome, rodar build ou instalar dependências, confira a memória com `(Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes`. Em repouso, com os três servidores no ar, ela fica perto de 900 MB. Abaixo de 600, espere 30 s e confira de novo, por até 5 minutos. Se não melhorar, siga com um teste leve por vez e registre que a máquina estava sob pressão (isso afeta medições de tempo).
- O Chrome do usuário roda em segundo plano com o perfil padrão (`User Data`). Não o encerre e não use esse perfil.
- O Chrome fica em `C:\Program Files\Google\Chrome\Application\chrome.exe`. Flags úteis: `--headless=new --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --remote-debugging-port=<sua porta>`. Antes de escrever ferramenta nova, veja as existentes: `GLYPHOS\scripts\lib\chrome.mjs`, `GLYPHOS\tests\e2e\run.mjs`, `THOTH\scripts\check-pages.mjs`, `THOTH\scripts\check-exports.mjs` e `THOTH\scripts\lib`.
- Não use o navegador embutido do app (ferramentas `mcp__Claude_Browser__*`), que é compartilhado entre os agentes.
- Portas por frente: CDP em `9300 + número da frente` e servidor auxiliar em `9400 + número da frente` (por exemplo, F7 usa 9307 e 9407).
- Temporários vão em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F<n>\`. Ao terminar, apague o que não for evidência.

## 5. Entrega

- Arquivo da frente: `docs/audits/auditoria-integral/frentes/F<n>-<tema>.md`, no THOTH, com:
  - escopo e método (comandos e ambiente);
  - testes (Cenário | Esperado | Obtido | Status | Evidência);
  - achados (Id `F<n>-NN` | Projeto | Prioridade P0 a P4 | Onde, como arquivo:linha ou rota | Evidência | Situação: Corrigido, Aberto ou Aceito com motivo);
  - correções (arquivos, causa, regressão executada e resultado);
  - o que não foi validado, com o motivo;
  - medições.
  Capturas leves e essenciais vão em `frentes/F<n>/`.
- Status: Aprovado (testado e funcionando), Reprovado (testado e falhou), Não validado (não foi possível testar) e Parcial (só parte foi verificada). Não declare Aprovado sem executar.
- Prioridade: P0 crítico (indisponível, perda de dados, vulnerabilidade grave); P1 alto (função importante quebrada, exportação inválida, falha grave de UX); P2 médio (usabilidade, acessibilidade, responsividade, desempenho perceptível); P3 baixo (refinamento); P4 evolução (não é defeito).
- Resposta final ao orquestrador: até umas 500 palavras, sem logs. Traga a cobertura e o status de cada item, os achados e correções com ids, os arquivos alterados, o que exige regeneração e o que não foi validado.
- Se uma ferramenta for negada ou bloqueada, tente outra via. Se não houver, marque Não validado e siga. Não pare para perguntar.
