# Relatório: Copiar prompt (botões e conteúdos de IA)

## O modelo decidido

- **Um botão, um nome, um significado:** "Copiar prompt" (`CopyPrompt.tsx`, antes `CopyForAi`). Copia uma especificação em Markdown para colar numa IA. A dica diz o que será copiado e para qual tecnologia (React ou "HTML, CSS e JavaScript puro").
- **A aba "Prompt para IA"** (antes "Markdown para IA") só serve para **ler** o mesmo texto. O botão dentro dela ("Copiar prompt") copia o mesmo texto. Conferido no navegador: o texto copiado pelo botão da página e pelo botão da aba é idêntico (13 676 caracteres no botão React).
- **Modelos de site:** os dois botões ("prompt da página" e "prompt do site") viraram **um**. O texto traz o site inteiro (objetivo, mapa de páginas, direção, requisitos, checklist) e detalha a página aberta, que ele indica pelo nome. Hoje os 16 modelos têm página única, então página e site coincidem; o texto diz isso.
- **Estúdio:** ganhou "Copiar prompt" (especificação + código com os valores da tela) ao lado de "Copiar código" (só o código).
- **Área de testes:** ganhou o mesmo botão (antes não tinha).

## Conteúdo

- Componentes, Kit, animações, famílias e telas já tinham `exportMarkdown` (objetivo, visual com tokens, comportamento, propriedades, responsividade, acessibilidade, dependências, código, aceite). Mudei só a frase "É um ação (botão)" (erro de gênero) para "Tipo: ...".
- Sites: antes autorais devolviam só o texto escrito à mão, sem imagens e sem páginas. Agora têm Objetivo, Páginas, Direção visual (com as cores do texto), Estrutura/textos/comportamento, **Imagens usadas** (lidas do código do site), Requisitos, Dependências e Checklist. Sites montados por seções listam as seções com grade e estrutura.
- Estúdio: `studio-prompt.ts` (tipo, cores, ângulo/centro, movimento, contraste medido, acessibilidade, dependências, código).
- **Defeito encontrado ao ler os textos:** animações (famílias) copiadas antes de o código carregar saíam com "O código desta animação ainda está carregando" e sem código. Agora `use-export.ts` espera o carregamento antes de montar o texto.
- **Defeito encontrado ao ler os textos:** na lista de imagens do Cais, a leitura do código cruzava pastas e nomes (ex.: `/fotos/viagens/ana.webp`, que não existe). Agora os caminhos escritos por inteiro entram exatos, e os montados por lista aparecem como "pastas + nomes", sem inventar pares.

## Evidências

- `node scripts/check-prompts.mjs` gera e confere **498 prompts** (todos os componentes, itens do Kit, animações e telas em React e HTML; todos os modelos de site; os 6 tipos do Estúdio): seções obrigatórias, nenhum `undefined`/`NaN`/`TODO`/`{{`, nenhum caminho local. Passa. Antes da correção acima, 20 prompts de animação falhavam.
- Testes: `site-prompt.test.ts` e `studio-prompt.test.ts` (seções, página indicada, imagens, ausência de placeholders e de caminhos locais). 72 testes, todos passam; `tsc --noEmit` limpo; `vite build` ok.
- `check-pages` (375 e 1280 px), 0 problemas em: /sites/cais-viagens, /kit/accordion, /animations/entrance-exit, /playground/button, /studio, /layouts/auth-screens, e os dois do primeiro lote. `check-exports --only=component:button,kit:accordion --no-write`: aprovados.
- Navegador (porta 3110, a 3109 estava ocupada): em /components/button, /playground/button, /kit/accordion, /layouts/auth-screens, /animations/entrance-exit, /studio e /sites/* há **exatamente um** botão "Copiar prompt", e nenhum "Copiar para IA"/"Markdown para IA" no texto da página. Em 375 px o botão tem 141 × 32 px e não há rolagem lateral. Clipboard bloqueado: aparece o aviso de erro "O navegador bloqueou a área de transferência. Abra a aba 'Prompt para IA'..." e o botão não mostra "copiado". Clipboard liberado: o botão vira "Prompt copiado" por 2 s, com região `role="status"` para o leitor de tela e um aviso na tela.
- Textos revisados (lidos por inteiro): `prompts-ia-exemplos/` (componente Botão, animação Entrada e saída, Kit Acordeão em HTML, tela Checklist de início, sites Cais e Clínica, Estúdio malha).

## O que não verifiquei / pendências

- Leitor de tela de verdade (NVDA/VoiceOver): só conferi que a região `role="status"` existe e recebe o texto. Tecla Enter/Espaço pelo teclado: o elemento é um `<button>` nativo, mas o teste com a tecla injetada no painel não foi conclusivo; não confirmei o foco visível (o contorno computado era `none`; o estilo do foco é do componente Botão, fora desta tarefa).
- Tema claro/escuro e movimento reduzido: não mudam este botão; não olhei capturas nos dois temas.
- Fotos do Basis (`camiseta-${cor}-${f}`) não entram na lista de imagens do prompt: o padrão não é detectado por `assetUrls`.
- Prompt de tela de 120 mil caracteres (Telas de entrada): completo, porém longo; não cortei.
- O prompt de um site com várias páginas (nenhum existe hoje) foi só testado com dados sintéticos.
- Apaguei por engano a pasta de cache `node_modules/.vite` (compartilhada via junction); é só cache e o Vite a recria, mas outros servidores de desenvolvimento podem ter precisado recarregar.
- check-exports não foi rodado para todas as peças: só Botão e Acordeão; meu código não muda o código exportado.
