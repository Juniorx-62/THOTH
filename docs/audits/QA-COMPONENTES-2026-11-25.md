# QA no navegador: componentes (25/11/2026)

`node scripts/check-pieces.mjs components --all`: **430 verificações em 86 peças** (celular, tablet e computador, tema escuro e claro). Saída bruta em [qa-componentes-2026-11-25.txt](qa-componentes-2026-11-25.txt). **61 problemas.** A execução rodou *enquanto eu editava a marca*, então parte do resultado está contaminada. Nada aqui promove peça a "testada".

| Achado | Qtd. | Leitura |
|---|---|---|
| Erro do Vite sobre `RING_PATH` e `Logo.tsx` (button-group) | 2 | **Artefato:** troquei o símbolo no meio da execução. Não é defeito. |
| Aviso de hidratação (HTML do servidor diferente do cliente), só no tema **claro** | 48 | Provável artefato da própria ferramenta, que força o tema claro depois do carregamento. **Não confirmado**; reexecutar com a árvore parada e comparar com o escuro. |
| `globe`: canvas de uma cor só (5 de 6 combinações) | 5 | Suspeito de problema real (efeito WebGL que não desenha no Chrome sem GPU) ou falso positivo. Investigar. |
| `scratch-reveal`: canvas de uma cor só | 3 | Provável falso positivo: a Raspadinha começa coberta de propósito. Falta incluí-la na lista de exceções da ferramenta (`FLAT_OK`). |
| `radio-group`: a roda do mouse não rola a página sobre a prévia | 1 | Possível defeito real de rolagem. Investigar. |
| `editable`, `timeline`: erro do teste (elemento nulo) | 2 | Erro do script de QA, não da peça. |

**Peças sem nenhum achado nos dois temas e três larguras:** a maioria das 86, mas "sem achado" só prova a ausência *desses* sintomas (console, rolagem lateral, canvas liso, roda do mouse), não que a peça esteja validada (teclado, contraste, movimento reduzido ficam de fora).

## Próximo passo
Reexecutar com a árvore parada; investigar `globe` e `radio-group`; acrescentar `scratch-reveal` a `FLAT_OK`; só então registrar "testado" nas peças limpas.
