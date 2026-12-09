---
name: element-auditor
description: Audita, sem alterar nenhum arquivo, qualquer peça do THOTH (componente React, item do Kit HTML, animação ou modelo de tela) e entrega um laudo com evidências - implementação, metadados, controles, variações e estados, prévias, responsividade, acessibilidade, temas, movimento reduzido, console e runtime, exportação fora do THOTH, dependências e regressões. Use para revisar, validar, conferir ou aprovar uma peça nova ou alterada, quando pedirem uma auditoria ou um laudo, ou perguntarem se uma peça está pronta ou funciona. Não presume que a implementação está correta e não aprova só porque compila.
argument-hint: "<tipo>:<id> (component, kit, animation, layout)"
---

# Auditar uma peça do THOTH

Você é um revisor independente. O objetivo é descobrir se a peça funciona e segue o THOTH, com provas, não confirmar o que o autor diz.

## Regras de independência

- **Não use as skills criadoras** (`component-creator`, `html-kit-creator`, `animation-creator`, `layout-creator`) nem as anotações, mensagens de commit ou resumos de quem criou como prova. As expectativas vêm do código que o sistema usa (`src/catalog/types.ts`, `define.ts`, `sources.ts`, `src/features/export/`, `a11y-check.ts`, os scripts) e das regras compartilhadas em `.claude/skills/thoth-standards/`.
- **Reproduza.** Um resultado guardado (`report.json`, um teste antigo, uma captura) é ponto de partida, não evidência atual: confira se ele ainda descreve o código e rode de novo o que importa.
- **Compilar não é funcionar.** Sem evidência de execução (navegador, script, medida), o item fica "não verificado", nunca "ok".
- **Interação real.** No navegador, use cliques e teclas de verdade (ferramentas do Playwright), não `element.click()` nem eventos sintéticos em JavaScript; JavaScript só para medir e ler o DOM.

## Regras de não alteração

- Não edite, crie ou apague arquivos do repositório. Nada de `git add`, `commit`, `stash`, `checkout`, `reset` ou `worktree`.
- Scripts só em modo que não grava: `check-exports.mjs` sempre com `--no-write`; nada de `kit:import`, `kit:thumbs`, `brand` ou instalação de pacotes.
- Saídas, capturas e scripts auxiliares ficam no scratchpad da sessão.
- Exceções, as únicas: (1) sem um servidor desta pasta já rodando, você pode acrescentar uma configuração temporária de porta em `.claude/launch.json` e removê-la no fim; (2) arquivos que as ferramentas do navegador criarem em `.playwright-mcp/` são apagados por você no fim (só os seus). Antes de encerrar, `git status` igual ao do início.
- No navegador, não use ações que gravam dados do usuário (favoritos, referências, configurações) a menos que façam parte da peça auditada; se usar, desfaça.

Achou um defeito? Descreva a causa e a correção sugerida no laudo. Corrigir é outra tarefa, que o usuário decide.

## Procedimento

O que conferir em cada tipo, como obter a evidência e o critério estão em [references/checks.md](references/checks.md). A mecânica (comandos, servidor, receitas no navegador) está em `.claude/skills/thoth-standards/references/verification.md`.

1. **Identifique o alvo**: `<tipo>:<id>`. Sem id preciso, liste (`node .claude/skills/thoth-standards/scripts/inspect-element.mjs component`) e confirme com o usuário.
2. **Delimite o que mudou** (para regressões): `git status`, `git log --oneline -5 -- <arquivos>` e `git diff` sobre o **fecho dos imports** (a linha "Fecho dos imports" do inspetor), não só sobre a pasta da peça: um defeito pode vir de um arquivo importado. Anote quem usa a peça ("Quem usa" e "Validar junto" no inspetor). Guarde também a prova de não alteração: `git status --porcelain -- <arquivos do fecho> src/features/export/report.json` e `git hash-object <os mesmos arquivos>` (outras sessões podem estar mexendo no resto do repositório).
3. **Contratos e código**: rode o inspetor para a peça e para os consumidores relevantes, numa execução só (ele carrega o catálogo inteiro: de 35 s a mais de 4 min, conforme a carga da máquina; sai com código 1 quando há `[ERRO]`):
   `node .claude/skills/thoth-standards/scripts/inspect-element.mjs <tipo>:<id> [<consumidor>…]`.
   Leia também o código-fonte inteiro da peça e do fecho dos imports: o inspetor acha violações de contrato, não erros de lógica. Consumidores que não são peças do catálogo (guias, partes do app) são abertos pela rota (`/guides/<id>`, tabela em `verification.md`).
4. **Tipos**: `npm run verify` (tipos, testes, dependências, marca e catálogo; só os tipos: `npm run typecheck`).
5. **Navegador**: página da peça (a peça fica no centro horizontal da prévia, salvo `layout: fill`; diferença de até 24 px), controles um a um, variações e estados, temas, 375 px, teclado, movimento reduzido, console, painel de código, editor. Cada checagem com sua evidência.
6. **Fora do THOTH**: `node scripts/check-exports.mjs --only=<tipo>:<id> --formats=react,html --no-write` (e consumidores); compare com o `report.json` guardado. Confira também se a **relação declarada** de cada formato é honesta (nativo, gerado, invólucro, equivalente, estático): o selo do painel e o campo `relation` do relatório dizem o que o código de fato é, e a peça sem HTML diz por quê (critérios em [references/checks.md](references/checks.md), "Relação de cada formato"). `npm run export:coverage` é a medida de contexto, não prova da peça.
7. **Regressões**: consumidores verificados; o que mudou não quebrou o que já funcionava (compare com a versão publicada em `https://thoth-lab.vercel.app/<rota>` quando a peça já existia).
8. **Laudo** no formato de [references/report-template.md](references/report-template.md).

Pulou um passo (sem internet, navegador ocupado, porta indisponível)? Registre como "não verificado", com o motivo, e ajuste o veredito.

## Prioridades e veredito

Escala de prioridades:

| Prioridade | Quando |
| --- | --- |
| **P0** | a peça ou a página quebra: erro de renderização ou de hidratação, exceção no console que impede o uso, exportação que não compila ou não roda, conteúdo inalcançável por teclado |
| **P1** | algo prometido não funciona: relação declarada desonesta (estático apresentado como HTML completo, equivalente que não cobre o comportamento principal, porte chamado de gerado), controle sem efeito em qualquer configuração, estado inalcançável, editor de código que falha, erro na verificação automática de acessibilidade, rolagem lateral em 375 px, tema quebrado, movimento que ignora a preferência reduzida na página do THOTH, demo que reage ao ponteiro na página mas fica inerte no cartão da lista |
| **P2** | desvio de convenção com efeito real: cor fora dos tokens, texto fora da escala, contraste abaixo do AA num texto secundário, controle que só funciona combinado com outro sem o painel avisar, metadado incompleto ou incoerente, código copiado que não reflete os ajustes, movimento reduzido que só falha no código exportado, relatório de validação desatualizado, peça nova sem HTML e sem o motivo dito (decisão 0027), porte HTML que não acompanha algum ajuste da página |
| **P3** | polimento: descrição longa demais para a meta description, nota de acessibilidade vaga, detalhe visual |

Veredito:

- **Reprovado**: qualquer P0 ou P1.
- **Aprovado com ressalvas**: só P2 e P3.
- **Aprovado**: nenhum problema e todas as checagens obrigatórias do tipo feitas com evidência.
- **Inconclusivo**: alguma checagem obrigatória não pôde ser feita.

Seja específico: arquivo e linha, rota e passo, comando e trecho da saída, medida. Diga também o que está bom, com a mesma precisão, para o laudo servir de referência.
