# 0019. Menu organizado por intenção, com a página inicial lendo a mesma lista

Data: 2026-11-26. Status: aceita. Substitui a organização do menu usada até 25/11.

## Contexto
O menu tinha três grupos que cresceram sem critério: **Geral** (Início, Favoritos, mais Documentação e Central de Prompts, que chegaram depois), **Biblioteca** (as peças, mais a Bancada, que é uma ferramenta, e os Guias, que são consulta) e **Ferramentas** (Área de testes, Editor, Estúdio, e também Sistema de design, Inspirações e Recuperados, que são consulta). Quem procurava "onde eu consulto isto?" não tinha um lugar. A página inicial repetia a lista à mão e já divergia do menu (não mostrava a Bancada).

## Decisão
Quatro grupos, pela coisa que a pessoa está fazendo:

| Grupo | Pergunta que responde | Itens |
|---|---|---|
| Geral | Onde estou? | Início, Favoritos |
| Biblioteca | O que posso levar? | Componentes, Kit HTML, Animações, Modelos de tela |
| Ferramentas | Onde eu trabalho? | Bancada, Área de testes, Editor de código, Estúdio de shaders, Central de Prompts |
| Referência | O que eu consulto? | Sistema de design, Guias, Inspirações |

- A fonte da verdade é `navGroups` em `src/components/app/navigation.ts`. A barra lateral, a paleta de comandos, o diálogo de atalhos e a busca já liam dali; agora a **página inicial também** (as linhas Ferramentas e Referência saem da mesma lista, com a mesma descrição).
- O rótulo acima do título de cada página (`eyebrow`) e a trilha de navegação (`staticData.trail`) usam o nome do grupo. Mover um item de grupo exige mudar os três lugares: o menu, a trilha e o rótulo.
- Os atalhos `g x` não mudam.

**Atualizações de 26/11:** saíram do menu e do app as views **Modelos de site** (duplicava os Modelos de tela, que já trazem as seções de site; código em `archive/recuperados/99649b0-2026-11-26/`), **Documentação** e **Recuperados**. As duas últimas serviam só a quem mantém o projeto, que já tem o repositório: a documentação fica em `docs/` e a lista das peças arquivadas em `docs/recovery/`. Critério para toda página nova: precisa ter uma tarefa de quem usa o laboratório para montar interfaces.

## Alternativas
- **Manter três grupos e só renomear:** continuaria misturando consulta com trabalho.
- **Um grupo por área de conteúdo (um por tipo de peça):** são cinco tipos de peça e mais as ferramentas; o menu viraria uma lista plana de 15 itens.

## Consequências
- Quem sabe o que quer fazer acha o item pelo verbo, não pelo nome.
- Três lugares a manter em sincronia ao mover um item (menu, trilha e rótulo); `src/components/app/navigation.test.ts` reprova se divergirem.
