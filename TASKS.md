# Tarefas

Prioridade P0 a P3. Decisões ficam em `docs/DECISIONS/` (ADRs).

## Concluídas
- [x] Instalar dependências e corrigir violação de camadas (P0)
- [x] Recuperar peças removidas para `archive/` e inventariar (P0)
- [x] Arquivos de continuidade e `CLAUDE.md` (P0)

## Em andamento
- [ ] Confirmar `npm run verify` com `archive/` presente (P0)

## Pendentes
- [ ] Tag `ponto-seguro-2026-11-25` e commit das mudanças: **precisa de autorização**
- [ ] Decidir o ponto de recuperação visual: **bloqueado, aguarda o usuário** (P0)
- [ ] Decidir sobre o commit `9029075` (`recuperado/telas-replicas`) (P0)
- [ ] Conferir equivalência das 20 peças de `c284b01` e a 8ª peça de fundo (P1)
- [ ] Avaliar peças individualmente com evidência; só então marcar testado/validado (P1, depende das anteriores)
- [ ] Verificação que acuse peça órfã ou exclusão sem arquivar, dentro de `verify` (P1)
- [ ] Hooks de continuidade, testados antes de ligar (P2)
- [ ] Área "Recuperados" na interface, com filtro por status (P2, depende do inventário)
- [ ] Tutoriais por peça e ambiente de testes isolado (P2)
- [ ] Pesquisa e instalação de skills/ferramentas (Playwright, shadcn MCP, etc.), conferindo licença e risco; **exige autorização por instalação** (P3)
- [ ] Central de Prompts completa, divisão do `catalog`, redução de `public/` (P2/P1)

## Identidade visual (seção 25)
- [x] Estudo e comparação das 3 propostas (`docs/identity/comparacao-identidades.html`)
- [ ] Usuário escolhe a direção: **bloqueado**
- [ ] Resolver conflito primário × warning na proposta escolhida, estudo tipográfico (Geist já em uso), ADR, migração por `brand/tokens/source.ts`, revisão das páginas
