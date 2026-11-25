# Famílias de interação: cursor, hover, clique e menu

Área: `cursor-effects`, `hover-effects`, `click-effects`, `menu-effects`. Branch `claude/familias-interacao-904c8f`.

## O que mudou

1. **Palco nunca parado.** Novo `src/features/animations/StageInvite.tsx`:
   - cursor, hover e menu: um ponteiro de demonstração percorre o palco sozinho e dispara os mesmos eventos de ponteiro do mouse. O mouse real assume na hora; ao sair, a demonstração volta.
   - No celular o dedo é repassado como mouse, então os efeitos de cursor seguem o dedo (antes ignoravam o toque).
   - clique: dica visível "Clique/Toque no palco para experimentar" até o primeiro toque.
2. **Pertinência.**
   - Antigravidade e Linhas magnéticas saíram de cursor para hover (são superfícies que reagem ao ponteiro, não desenham nada no lugar do cursor).
   - "Cursor que gruda nos itens" saiu de hover e foi para menus, renomeado "Destaque que segue o item" (é um indicador de barra de navegação). O id não mudou.
   - "Ícone de menu que vira X" saiu de clique para menus.
3. **Ordem** do melhor para o pior (o primeiro é a prévia). Menus: o Dock passa a ser o primeiro e a miniatura `menu-effects-*.webp` foi trocada pela dele. Cursor fantasma continua primeiro e prévia de cursor.
4. **Textos.** Descrições das 4 famílias reescritas (mencionam a demonstração). O membro de menu que mostrava `aria-expanded="false"` agora diz "Menu fechado/aberto".

## Tabela (nota de 1 a 5 é minha, por uso real)

"Mouse" e "Toque": ✔ visto funcionando; ◐ funciona por leitura do código ou por eventos sintéticos, não visto em movimento; — não se aplica. Toque = o dedo é repassado como mouse pelo palco (cursor, hover e menu).

| Membro | Família | Nota | Mouse | Toque | Decisão |
|---|---|---|---|---|---|
| Cursor fantasma | cursor | 5 | ✔ (1280 e 375) | ✔ demo | 1º, prévia |
| Fluido que segue o cursor | cursor | 5 | ✔ | ◐ | fica |
| Cursor de bolhas | cursor | 4 | ✔ | ◐ | fica |
| Fitas que seguem o cursor | cursor | 4 | ✔ | ◐ | fica |
| Enxame que segue o cursor | cursor | 4 | ✔ | ◐ | fica |
| Trilha de fotos no cursor | cursor | 4 | ◐ (soltou foto no DOM) | ◐ | fica |
| Rastro de pixels | cursor | 3 | ◐ | ◐ | fica |
| Cursor-alvo | cursor | 3 | ◐ | ◐ | fica |
| Bolhas que se fundem | cursor | 3 | ✔ | ◐ | fica |
| Mira que segue o cursor | cursor | 2 | ◐ | ◐ | fica (utilitário) |
| Blocos com brilho na borda | hover | 5 | ✔ demo | ◐ | 1º |
| Reflexo ao passar o mouse | hover | 4 | ◐ | ◐ | fica |
| Lente de vidro líquido | hover | 4 | ◐ | ◐ | fica |
| Superfície de vidro | hover | 4 | ◐ | ◐ | fica |
| Grade que ganha cor | hover | 4 | ◐ | ◐ | fica |
| Lente de revelação | hover | 4 | ◐ | ◐ | fica |
| Holofote que segue o cursor | hover | 3 | ◐ | ◐ | fica |
| Botão magnético | hover | 3 | ◐ | — | fica |
| Cartão que se desfaz | hover | 3 | ◐ | ◐ | fica |
| Transição em pixels | hover | 3 | ◐ | ◐ | fica |
| Grade de pontos | hover | 3 | ◐ | ◐ | fica |
| Lupa sobre a foto | hover | 3 | ◐ | ◐ | fica |
| Ícones de vidro | hover | 3 | ◐ | ◐ | fica |
| Adesivo que descola | hover | 3 | ◐ | ◐ | fica |
| Cartão de pixels | hover | 3 | ◐ | ◐ | fica |
| Antigravidade | hover (veio de cursor) | 3 | ✔ | ◐ | movido |
| Linhas magnéticas | hover (veio de cursor) | 3 | ✔ | ◐ | movido |
| Parede em movimento | hover | 2 | ◐ | ◐ | fica |
| Sublinhado que cresce | hover | 2 | ◐ | — | fica (básico, CSS) |
| Elevar ao passar o mouse | hover | 2 | ◐ | — | fica (básico, CSS) |
| Explosão de curtida | clique | 5 | ✔ reage | ◐ | 1º |
| Confete ao clicar | clique | 5 | ✔ reage | ◐ | fica |
| Botão com estados | clique | 4 | ✔ reage | ◐ | fica |
| Segurar para confirmar | clique | 4 | ◐ (exige segurar) | ◐ | fica |
| Encolher ao pressionar | clique | 4 | ✔ reage | ◐ | fica |
| Onda a partir do clique | clique | 4 | ✔ reage | ◐ | fica |
| Faísca ao clicar | clique | 3 | ✔ reage | ◐ | fica |
| Marca de seleção desenhada | clique | 3 | ✔ reage | ◐ | fica |
| Troca de ícone | clique | 3 | ✔ reage | ◐ | fica |
| Interruptor com mola | clique | 3 | ✔ reage | ◐ | fica |
| Pilha de cartões | clique | 3 | ◐ (clique sem mudança no DOM) | ◐ | fica, rever |
| Pasta que abre | clique | 3 | ✔ reage | ◐ | fica |
| Salto do contador | clique | 3 | ✔ reage | ◐ | fica |
| Troca de tema com revelação | clique | 2 | não clicado (troca o tema do app) | ◐ | fica |
| Ilha dinâmica | clique | 2 | ✔ reage | ◐ | fica |
| Controle elástico | clique (arrastar) | 2 | ◐ | ◐ | fica |
| Dock com ampliação | menu | 5 | ✔ demo | ◐ | 1º, prévia |
| Menu que escorre | menu | 4 | ✔ carrega | ◐ | fica |
| Navegação gosmenta | menu | 4 | ✔ carrega | ◐ | fica |
| Menu em camadas | menu | 4 | ✔ carrega | ◐ | fica |
| Barra que vira cartões | menu | 3 | ✔ carrega | ◐ | fica |
| Menu de bolhas | menu | 3 | ✔ carrega | ◐ | fica |
| Destaque que segue o item | menu (veio de hover) | 3 | ✔ carrega | ◐ | movido e renomeado |
| Ícone de menu que vira X | menu (veio de clique) | 2 | ✔ carrega | ◐ | movido |

Nenhum membro foi removido: nenhum estava quebrado nos testes que consegui fazer.

## Evidências

- `tsc --noEmit`: sem erros. Testes: 67 de 67. `check-catalog --write`: sem erros. `vite build`: ok.
- `check-exports --only=animation:cursor-effects,animation:hover-effects,animation:click-effects,animation:menu-effects --no-write`: 4 aprovadas.
- `check-pages http://localhost:3105 --only=/animations` contra o build de produção: 24 verificações, 0 com problema. Contra o servidor de desenvolvimento ele falha por `ERR_INSUFFICIENT_RESOURCES` (um arquivo por módulo), não por bug da página.
- Capturas em 375 px: cursor (demonstração com rastro e dica de toque, sem rolagem lateral, palco 343×503), hover e menu (dock). Capturas em 1280 px: cursor fantasma, fluido, bolhas, fitas, enxame, pixels, fotos, bolhas que se fundem, antigravidade, linhas magnéticas.
- Teste por DOM nos 8 membros de menu e nos 16 de clique (carregam, têm alvo visível, o clique alterou o DOM, exceto os citados).

## O que não verifiquei

- Nenhum teste com toque real em celular, só emulação de viewport. O repasse do dedo é código novo e não foi visto em movimento.
- Tema claro, 768 px, movimento reduzido e teclado não foram testados nestas famílias. O palco das famílias é sempre escuro.
- O painel do navegador ficava oculto, então `requestAnimationFrame` era limitado: as capturas de animação são amostras, e várias notas "◐" vêm de leitura do código e não de ver o efeito.
- Hover feito só com CSS `:hover` (Sublinhado, Elevar, Reflexo, Ícones de vidro, Adesivo) não responde à demonstração automática, só ao mouse real. No celular dependem do toque. Pendência: dar a esses um convite próprio.
- Pilha de cartões, Segurar para confirmar e Controle elástico não mudaram com cliques sintéticos; não confirmei se é limitação do teste.
