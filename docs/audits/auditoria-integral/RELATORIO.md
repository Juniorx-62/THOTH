# Auditoria integral: THOTH, Orthos UI e GLYPHOS

Data: 2026-11-23 (execução autônoma noturna, 01:00 a 02:00, sem acompanhamento). Diário: [PROGRESSO.md](PROGRESSO.md).

## 1. Resumo executivo

**Cobertura real desta execução: parcial.** Rodei todos os portões automatizados dos três projetos, as validações de exportação do THOTH, os builds de produção, a suíte de componentes do Orthos no navegador, o teste do hook de pre-commit do Orthos e varreduras de segurança. **Não** cobri, por falta de tempo, a navegação manual tela a tela, a varredura nas sete resoluções, o Lighthouse, os testes de teclado e leitor de tela e o uso interativo dos catálogos e playgrounds. Esses itens estão como **Não validado** e não entram nas notas como se tivessem passado.

- **Estado geral:** os três projetos estão saudáveis nos portões automatizados. Nenhum P0 ou P1 encontrado.
- **Corrigido (1):** A-01, P2, exportação React de dois modelos de tela saía sem as fotos (404).
- **Aberto (1):** A-02, P3, 12 falhas na suíte do Orthos, que muito provavelmente vêm da janela em segundo plano (ver seção 6).
- **Riscos restantes:** áreas não validadas; sem `package-lock.json` (o THOTH e o GLYPHOS usam outro gerenciador), então `npm audit` não rodou.

## 2. Resultados por projeto

| Projeto | Portões | Resultado |
|---|---|---|
| THOTH | `npm run verify` (tipos, testes, deps, marca, catálogo, snippets); `npm run build`; `check:exports` completo | Aprovado. Exports: 2 falhas antes da correção, 0 depois (nos dois modelos). |
| Orthos UI | `python build.py --check`; hook de pre-commit em clone temporário; `tests/componentes.html` | `dist/` em dia. Hook bloqueia `dist/` velho e libera após o build: Aprovado. Suíte: 266 de 278 passaram, 12 falharam (Parcial). |
| GLYPHOS | `npm run verify` (validação, índices, tipos, testes, deps, licenças, marca); `npm run build`; URLs `/svg/<estilo>/<slug>.svg` | Aprovado. 6394 SVGs de contorno, 1746 sólidos e 2510 duotone, todos com viewBox 24 e sem script, `on*`, `foreignObject` ou imagem externa. |

## 3. Integração

- **Orthos → THOTH:** `check:exports` valida 73 peças do Kit HTML (+12 com dependências) e 85 do Kit em React: Aprovado. O Orthos anuncia 85 componentes na suíte, enquanto o prompt da auditoria cita 81: confira a contagem oficial na documentação.
- **GLYPHOS → THOTH/Orthos:** não validado nesta execução.

## 4. Testes executados

| Cenário | Esperado | Obtido | Status |
|---|---|---|---|
| Rotas do THOTH (/, /components, /kit, /animations, /layouts, /code, /design-system, /favorites, /guides, /inspiration, /settings, /playground, robots, sitemap, llms.txt) | 200 (ou 307 do /playground) | Todas conforme o esperado; rota inexistente devolve 404 com a página do app | Aprovado |
| Servidores locais: THOTH 3000, GLYPHOS 3110, Orthos 8124 | 200 | 200, e o GLYPHOS serve SVG com `image/svg+xml` | Aprovado |
| `check:exports` completo (650 s) | sem falhas | 2 falhas (A-01) | Reprovado, depois corrigido |
| `check:exports --only` dos dois modelos corrigidos | sem falhas | 2 de 2 aprovados | Aprovado |
| Teste novo `assets.test.ts` | toda foto detectada existe em `public/` | 4 de 4 | Aprovado |
| Sandbox do editor do THOTH (revisão do código) | sem `allow-same-origin`, mensagens checadas por `e.source` | Conforme (`allow-scripts allow-modals`) | Aprovado (só leitura de código) |
| Suíte do Orthos no navegador | todos passam | 266/278 | Parcial |
| Resoluções, teclado, leitor de tela, Lighthouse, persistência, catálogos e playgrounds | — | não executado | Não validado |

## 5. Correções

**A-01 (P2): fotos de exemplo ausentes na exportação de modelos de tela.**
`auth-screens` e `profile-cards` montam o caminho da foto a partir de um campo de dados (`` `/fotos/pessoas/${q.photo}.webp` ``). O detector de mídia não resolvia esse padrão, então o ZIP saía sem os `.webp` e o projeto exportado dava 404.

- Mudanças: detector movido para [assets.ts](../../../src/features/export/assets.ts) (puro, testável em Node; `graph.ts` o reexporta) e estendido para esse padrão. Em [ProfileCards.tsx](../../../src/catalog/layouts/screens/ProfileCards.tsx) a equipe ganhou o campo `photo`, para o campo `id` não gerar caminhos falsos. Teste novo em [assets.test.ts](../../../src/features/export/assets.test.ts).
- Regressão: `tsc`, `npm test` (22 de 22) e `check:exports` nos dois modelos passaram. O teste varre todos os modelos de tela e garante que cada foto detectada existe.
- `src/features/export/report.json` foi regenerado pelo `check:exports` completo; a diferença é grande porque o relatório inteiro foi reescrito.

## 6. Pendências

| Id | Prioridade | Descrição | Próximo passo |
|---|---|---|---|
| A-02 | P3 | Orthos: 12 testes de foco, animação e lightbox falharam com a janela do teste em segundo plano (0 quadros por segundo, aviso da própria página). | Rodar `tests/componentes.html` numa janela visível e em primeiro plano. Se persistirem, tratar como defeito. |
| A-03 | P4 | Sem `package-lock.json` no THOTH e no GLYPHOS (existe `bun.lock` no THOTH): `npm audit` não roda. | Rodar `bun audit` ou equivalente; decisão do dono. |
| A-04 | P3 | `components/compare-slider` cita `/fotos/sem-tratamento.webp` e `/fotos/tratada.webp`, que não existem em `public/`. | Provavelmente trecho ilustrativo para o usuário trocar pelas próprias fotos; confirmar e, se for o caso, deixar isso explícito no texto. |

## 7. Oportunidades de evolução

- Rodar `check:exports` em CI por mudança de arquivo (`--stale`), para pegar casos como o A-01 antes do push.
- Expor no THOTH a contagem oficial de componentes do Orthos a partir de uma única fonte.

## 8. Indicadores de qualidade (0 a 100)

Notas prudentes: quando a área não foi testada, a nota é "n/a", não um número alto.

| Critério | Nota | Base |
|---|---|---|
| Funcionamento | 85 | Portões, builds, rotas e exports passam; interação manual não testada |
| UX/UI | n/a | Não avaliado |
| UX Writing | n/a | Não avaliado |
| Acessibilidade | n/a | Só a suíte do Orthos (parcial) |
| Responsividade | n/a | Não avaliada |
| Performance | n/a | Só builds; sem Lighthouse |
| Segurança | 75 | Sandbox e SVGs verificados; sem auditoria de dependências |
| Qualidade das exportações | 90 | 100% após a correção, em ambiente temporário independente |
| Documentação | n/a | Só divergência de contagem do Orthos |
| Integração | 70 | Orthos → THOTH validado; GLYPHOS → THOTH/Orthos não |
