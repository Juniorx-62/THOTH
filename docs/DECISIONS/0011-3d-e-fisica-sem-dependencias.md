# 0011 · 3D e física sem bibliotecas novas

**Contexto.** Parte do catálogo do React Bits depende de 3D (three.js, ogl) ou de física (matter-js, rapier). O THOTH entrega código para copiar e exporta os arquivos reais ([0003](0003-exportacao-dos-arquivos-reais.md)), então toda dependência de uma peça passa a ser dependência de quem a leva para outro projeto. A [0006](0006-sem-bibliotecas-de-interface.md) pede que uma biblioteca nova tenha uma vantagem que o código próprio não dá.

Foram avaliadas:

| Opção | Peso aproximado | O que daria que não temos |
| --- | --- | --- |
| three.js | 150 a 200 kB gzip, mesmo com carregamento sob demanda | Modelos 3D (arquivos GLB), iluminação e materiais realistas |
| ogl | cerca de 12 kB gzip | Só o que WebGL puro já faz com um shader de tela cheia |
| matter-js | cerca de 25 kB gzip | Física 2D pronta (colisão, juntas, cordas) |
| rapier | WASM de 1 a 2 MB | Física 3D completa |

**Decisão.** Nenhuma dessas bibliotecas entra agora.

- **Fundos e efeitos de luz:** WebGL puro, com um shader de fragmento em tela cheia e um laço de quadros (29 fundos feitos assim). É o que three.js e ogl fazem nessas peças, sem o pacote.
- **Física:** código próprio em 2D (gravidade, quique, empilhamento, cordas por integração de Verlet), como em "Palavras que caem". Cobre bolas que caem e se empilham, cordas e crachás pendurados, sem matter-js.
- **3D de objeto:** CSS 3D (cubos, esferas de imagens, cartões inclinados) e Canvas 2D com projeção própria.

**Ficam de fora**, por exigirem de fato uma dessas bibliotecas:

- **Model Viewer:** carrega e ilumina um modelo GLB; sem three.js seria reescrever um carregador e um renderizador PBR.
- **Lanyard (crachá em 3D):** é three.js mais rapier, e um modelo. A versão 2D em corda de Verlet entra no lugar, e a peça é registrada como "inspirada em", não como equivalente.

**Se mudar de ideia.** Para aceitar three.js, o caminho é um registro novo que aponte para este: `three` como única dependência, importada com `import()` dentro da peça (não pesa no resto do laboratório), listada no `check:deps` e na exportação como dependência da peça, e validada por `check:exports`.

**Consequências.** As peças continuam copiáveis com React e Motion e nada mais. O custo é de qualidade: um efeito feito à mão pode ficar um pouco abaixo do original em fidelidade.
