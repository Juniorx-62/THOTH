# 0021. Área de testes e Editor de código numa tela só, com duas abas

Data: 2026-11-28. Status: aceita. Ajusta a ADR 0019 (menu por intenção).

## Contexto
O menu tinha duas entradas em Ferramentas para o mesmo trabalho, testar um componente: a **Área de testes** (`/playground/<id>`), onde se mudam as propriedades e o código sai gerado, e o **Editor de código** (`/code`), onde se escreve o código à mão. A diferença entre as duas não ficava clara para quem chegava, e a decisão foi juntá-las numa tela só.

## Decisão
- Uma entrada no menu, **Área de testes** (`g p`), com duas abas no começo da barra de ferramentas: **Propriedades** e **Editor de código** (`src/features/code-playground/TestAreaModes.tsx`). As duas barras usam o mesmo espaçamento, então as abas não saem do lugar quando o modo muda.
- As URLs continuam as mesmas (`/playground/<id>` e `/code`), para não quebrar links, e o editor continua num chunk separado. O menu acende a Área de testes nas duas (`also` em `navigation.ts`), e a trilha do editor é "Área de testes › Editor de código".
- **Propriedades → Editor de código** leva o componente e as propriedades alteradas (`/code?component=<id>&props=…`). Com propriedades alteradas, o `App.tsx` nasce do "Como usar" daquela configuração (`appFromUsage`). Sem alteração, nasce da demonstração escrita à mão (`sandboxApps`), como antes.
- Se o editor já tem aquele componente com as mesmas propriedades, a aba reabre o projeto como está, com as edições.
- Se a aba troca um projeto mudado à mão e não salvo, aparece o aviso "O projeto anterior foi trocado", com **Voltar a ele**. O rascunho guarda `edited` e `origin.props` para isso.
- **Editor de código → Propriedades** volta ao componente de onde o projeto veio, com as mesmas propriedades. Num projeto escrito do zero, abre o primeiro componente.
- O atalho `g e` saiu junto com a entrada do menu.

## Alternativas
- Uma rota só, com o editor dentro da página de propriedades: quebraria os links `/code?…` (página do componente, Kit HTML, busca e paleta de comandos) e carregaria o CodeMirror junto da página de propriedades.
- Deixar as duas telas separadas: mantinha a dúvida sobre qual das duas usar.

## Impacto
- Um item a menos no menu, na página inicial (que lê a mesma lista) e na busca. A Área de testes passa a ser achada também por "editor de código", pela descrição.
- O teste do menu (`navigation.test.ts`) passa a conferir 10 páginas, e não 11.
