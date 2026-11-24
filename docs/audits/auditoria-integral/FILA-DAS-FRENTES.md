# Fila das frentes

> **Substituída em 23/11, às 20:40, por [PLANO-DE-EXECUCAO.md](PLANO-DE-EXECUCAO.md)** (lotes curtos, no máximo 2 agentes, diário EM VOO). Este arquivo fica como registro do plano original.

Plano de delegação da auditoria integral (23/11/2026). No máximo 4 agentes por vez, por causa da memória do notebook. Cada brief segue o mesmo modelo das frentes já lançadas: ler [REGRAS-DAS-FRENTES.md](REGRAS-DAS-FRENTES.md), as seções indicadas do prompt (`C:\Users\4Selet\.claude\scheduled-tasks\auditoria-integral-0100\SKILL.md`) e o [RELATORIO.md](RELATORIO.md); trabalhar sem perguntar; entregar `frentes/F<n>-<tema>.md` e um resumo de até 500 palavras. Portas: CDP `9300 + n` e auxiliar `9400 + n`.

## Onda 1 (lançada às 06:30)

- **F1, THOTH, exportações.** React, HTML/CSS/JS, Markdown para IA e ZIP; rigor e lacunas do `check:exports`; pendência A-04. Dona do `check:exports` completo e do `report.json`.
- **F2, THOTH, catálogo, controles, Kit HTML no app, busca e atalhos.** Varredura de todas as páginas, controles, fidelidade do código mostrado, Ctrl+K, j/k, favoritos.
- **F4, Orthos UI, componentes A.** Fundamentos, Formulários, Navegação e Modelos de tela (42 itens).
- **F6, GLYPHOS, catálogo, busca, desenhos e expansão.** Dona de `catalog:index`, `build` e `dev` do GLYPHOS.

## Próximas (entram conforme abre vaga, nesta ordem)

- **F3, THOTH, área de testes, inspetor, links compartilháveis e editor de código.** Prompt: 4.1 ("Área de testes e inspetor" e "Editor de código"), seção 7 e Etapa 6.
  - Controles, prévia, ajuste de largura, inspetor e CSS copiado do elemento certo.
  - Links compartilháveis abertos em perfil limpo, parâmetros inválidos ou antigos.
  - Editor: vários arquivos, HTML, CSS, JS, React e TSX, erros de sintaxe e de execução, console, imports entre arquivos, laço infinito e execução interrompida (o app continua respondendo?), rascunhos depois de recarregar.
  - Isolamento: sandbox sem `allow-same-origin`, sem acesso ao armazenamento nem ao DOM do app, `postMessage` validado.
- **F5, Orthos UI, componentes B.** Feedback, Dados e Movimento (43 itens). Atenção especial a toasts, diálogos, painéis inferiores, tabelas, filtros, gráficos, galerias, player de vídeo, fundos animados e efeitos 3D. Mesmas regras da F4: testar com `/src/`, sem rodar `build.py`.
- **F7, GLYPHOS, playground, exportações e biblioteca pessoal.** Prompt: 4.3 ("Playground", "Exportações" e "Coleções e biblioteca pessoal") e seção 6.
  - Playground: estilo, traço, cores, tamanho, opacidade, fundos e compartilhamento.
  - Exportações validadas fora do app: SVG, HTML acessível, JSX e TSX compilados, classe CSS, Data URI, PNG em 16, 24, 48, 256 e 1024 px com transparência, ZIP, sprite, arquivo React, README de licença e `/svg/<estilo>/<slug>.svg`.
  - Coleções e favoritos: criação, remoção, duplicatas, persistência, backup e restauração, dados corrompidos, armazenamento indisponível.
- **F8, Orthos UI, API JS, independência, build/dist, documentação e suíte.** Prompt: 4.2 ("API JavaScript", "Independência", "Build e distribuição" e "Documentação").
  - API: `Orthos.toast`, `confirm`, `alert`, `command`, `tour`, `lightbox` e os demais métodos públicos.
  - Uso em HTML estático (file:// e http), sem framework e com framework; conflitos com CSS externo.
  - `build.py` e `dist/` contra `src/`; documentação gerada contra o código.
  - Cobertura de `tests/componentes.html` e a A-02 repetida sem estrangulamento.
  - Contagem: 85 itens = 81 componentes + 4 modelos de tela.
  - Dona do `python build.py`.
- **F9, THOTH, sistema de design, inspirações e persistência local.** Prompt: 4.1 ("Sistema de design" e "Inspirações") e seção 6.
  - Tokens, contraste WCAG, exportação em CSS e JSON e consistência dos valores.
  - Inspirações: incluir, links, imagens, preenchimento automático, editar e excluir, estados vazios e de erro.
  - Favoritos e preferências, migração de dados antigos, dados corrompidos, backup e restauração, armazenamento indisponível ou cheio.

## Onda 2 (depois da onda 1, porque edita arquivos que as outras frentes tocam)

- **F10, responsividade e acessibilidade nos três projetos.** Prompt: Etapa 4.
  - As 7 resoluções nas rotas principais: overflow, cortes, sobreposição, alvos pequenos, menus, tabelas e modais.
  - Semântica, marcos, títulos, ARIA, rótulos, contraste, teclado e foco visível, ordem de tabulação, foco em diálogos, árvore de acessibilidade e `prefers-reduced-motion`.
  - A acessibilidade interna dos componentes fica com F2, F4 e F5.
- **F11, UX/UI e UX Writing nos três projetos.** Prompt: Etapas 2 e 3.
  - Avaliação de quem chega pela primeira vez.
  - Todos os textos, seguindo `docs/TEXTOS.md` do THOTH e as convenções de cada projeto.
  - Reescrever só o que é problemático, sem padronizar os três artificialmente.
- **F12, segurança e dependências nos três projetos.** Prompt: seção 7.
  - `innerHTML` e XSS, sanitização, isolamento e `postMessage`, validação de URL.
  - Importação de JSON e de arquivos, SVG malicioso, vulnerabilidades de dependências, exposição de informação.
  - Cabeçalhos do servidor de produção, rodando na porta 9412.
- **F13, integração e consistência do ecossistema.** Prompt: seção 5.
  - Orthos → THOTH: Kit HTML fiel, sincronização do `kit:import`, comportamento exportado.
  - GLYPHOS → THOTH e Orthos: ícones nos componentes, `currentColor`, traço, tamanhos, URLs estáticas, acessibilidade.
  - Identidade, terminologia e padrões de interação, sem forçar interfaces iguais.

## Onda 3 (sozinha, com a máquina quieta)

- **F14, desempenho.** Prompt: Etapa 5.
  - Carregamento, interatividade, bundles, imports, dependências duplicadas, re-renderizações e tarefas longas.
  - Listas grandes (10.000 ícones), SVG, animações, listeners e timers, vazamentos de memória, imagens, fontes, hidratação e requisições redundantes.
  - Lighthouse em builds de produção.
  - Para cada otimização: problema, causa, melhoria esperada, risco e prova.

## Orquestrador (depois das ondas)

1. Consolidar os achados e conferir as correções de cada frente.
2. Regenerar o `dist/` do Orthos UI (`python build.py` e `--check`) e o que mais as frentes pedirem.
3. Rodar a validação final: verify, testes, builds, `check:exports`, suíte do Orthos e servidores.
4. Escrever os relatórios finais nos três projetos e deixar as portas 3000, 8124 e 3110 no ar.
