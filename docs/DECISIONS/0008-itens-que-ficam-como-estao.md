# 0008 · Itens das auditorias que ficam como estão

Decisões tomadas ao fechar duas auditorias internas de novembro de 2026 (de arquitetura e de elementos). Os relatórios não são mantidos no repositório; os códigos dos itens (C-05, S-16, Q3…) ficam só como identificação das decisões abaixo.

| Item | Decisão | Por quê |
| --- | --- | --- |
| C-05 · o Botão não quebra linha (`whitespace-nowrap`) | Fica | Rótulos de botão são curtos. Quebrar mudaria a altura dos controles lado a lado no app inteiro; texto longo pede outro rótulo, não um botão de duas linhas |
| S-16 · `<main>` das telas dentro do `<main>` do THOTH | Fica | No projeto exportado a tela é a página inteira, e o `<main>` está certo. Tirá-lo só na prévia pediria renderizar as telas num iframe, um custo desproporcional para um aviso P3 |
| Q3 · ESLint | Não entra agora | Os comentários `eslint-disable` registram decisões sobre dependências de hooks. A conferência automática que vale o custo está no `verify` (tipos, testes, dependências); o ESLint fica para quando houver um caso concreto |
| C3 · definições agrupadas nos primeiros lotes | Ficam até a próxima alteração da peça | Mover 27 definições não muda comportamento. Componentes novos têm o próprio `definition.tsx`, e não se criam mais arquivos de lote |
| Q4 · arquivos grandes (`CodePlayground.tsx`, `overlay-engine.ts`) | Divididos na próxima alteração | Separar sem mudar comportamento pede testes de interface que hoje não existem; o risco não compensa sem uma mudança real ali |
| S-24 · página inicial 2 a 6 px mais larga no celular | Aberto: depende de aparelho | No Chrome não há rolagem lateral; precisa de um iPhone para confirmar |

## 2026-12-01
- **Cartões de Menu de navegação, Menu lateral, Visão geral e peças parecidas na galeria de componentes** saem cortados com esmaecimento de borda: são telas de aplicativo inteiras, e encolhê-las até caber (abaixo de 0,4) deixa o texto ilegível. O corte com esmaecimento é o tratamento padrão do `FitStage` para peças grandes.

