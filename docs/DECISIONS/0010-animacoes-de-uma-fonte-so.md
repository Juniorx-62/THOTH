# 0010 · Cada animação tem uma fonte só

Estende [0003](0003-exportacao-dos-arquivos-reais.md) às animações.

**Contexto.** As animações tinham uma demonstração (`Demo`) e um código copiável (`code`) escritos lado a lado. Em novembro de 2026, 51 das 66 eram assim, e em cerca de 30 a prévia já fazia uma coisa e o código copiado outra (passos, cores, molas, elementos que só existiam na prévia).

**Decisão.** A definição recebe uma fonte de `src/catalog/animations/source.tsx`, que gera a prévia e o código:

- `fromSpec`: valores do Motion num elemento;
- `fromCss`: a prévia renderiza o próprio HTML e CSS exportados, restritos a ela;
- `fromFile`: um componente real em `interactive/`, com um mapa `props(p)` que alimenta a prévia e vira os valores padrão do código.

`transitionCode` é impresso a partir de `toTransition`. O `check:catalog` falha quando a prévia de um `fromFile` passa uma propriedade que o código não consegue escrever.

**Consequências.** Mudar a prévia muda o código copiado, e não há segunda cópia para esquecer. Efeitos que antes eram só um trecho passam a sair como componente React pronto. O palco da prévia (conteúdo, moldura, classes de layout) continua só da prévia, por `stage` e `Frame`.
