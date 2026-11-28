# 0022. Nome curto em português e termo em inglês em cada peça

Data: 2026-11-28. Status: aceita.

## Contexto
Muitos nomes do catálogo eram descrições ("Botão de criar com ações", "Holofote que segue o cursor", "Tela que se endireita ao rolar"). Cada componente e cada animação precisa de um nome de verdade, e a peça deve ser achada pelo nome em português e pelo termo em inglês.

## Decisão
- `name` é um substantivo curto em português ("Dica", "Ondulação", "Botão flutuante"). O que a peça faz fica na descrição.
- `term` (obrigatório em `ComponentDefinition` e `AnimationDefinition`) é o termo usual em inglês ("Tooltip", "Ripple", "Speed dial").
- Termos que o mercado usa sem traduzir ficam iguais nos dois ("Dock", "Kanban", "Sonar").
- O termo aparece embaixo do nome no cartão e ao lado do título na página. Entra no índice leve, no título do prompt para IA e nas três buscas (Ctrl+K, Componentes e Animações), com o mesmo peso do nome.
- O nome no código (`techName`) continua na página do componente, num selo.
- A regra e a tabela dos componentes estão em `docs/TEXTOS.md`, em "Nomes das peças".

## Alternativas
- Um apelido em inglês só nas etiquetas (`tags`): a busca acharia, mas a tela continuaria sem mostrar o termo, e as etiquetas pesam menos na busca.
- Uma tabela de nomes separada das definições: duas fontes de verdade para o mesmo nome.

## Impacto
- As 233 peças foram renomeadas de uma vez. Favoritos e histórico guardam o id, então continuam valendo.
- A validação de exportação (`report.json`) marca as peças como mudadas; ela é refeita na próxima validação completa.
