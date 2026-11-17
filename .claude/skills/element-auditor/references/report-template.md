# Modelo de laudo

Entregue o laudo na conversa. Grave em arquivo só se o usuário pedir (em `docs/`, seguindo o padrão das auditorias que já existem lá); um laudo nunca altera a peça auditada.

```markdown
# Laudo: <Nome da peça> (`<tipo>:<id>`)

Data: dd/mm/aaaa · Base: commit `<hash curto>` (+ mudanças não commitadas, se houver) · Ambiente: <servidor de desenvolvimento na porta N / build de produção / site publicado (só se HEAD = origin/main e a peça não tem mudanças locais)>, <navegador>, <largura(s)>

**Veredito: <Aprovado | Aprovado com ressalvas | Reprovado | Inconclusivo>.** <Uma frase com o motivo principal.>

## Escopo

- Arquivos da peça: <lista>
- Mudou desde <commit/data>: <resumo do diff, ou "peça existente, sem mudanças">
- Consumidores verificados: <telas e componentes que importam a peça, ou "nenhum">

## Problemas

| ID | Prioridade | Onde | Problema | Evidência | Correção sugerida |
| --- | --- | --- | --- | --- | --- |
| E01 | P1 | `src/catalog/…/Arquivo.tsx:42` · `/rota` | <o que está errado, em uma frase> | <comando + trecho da saída, medida, texto do console, captura> | <o que mudar, sem aplicar> |

Totais: N problemas (P0: n · P1: n · P2: n · P3: n).

## Checagens

| Checagem | Resultado | Evidência |
| --- | --- | --- |
| Contratos (inspetor) | ok / problema E0x / não verificado | `0 erro(s), 1 aviso(s)…` |
| Tipos | … | `tsc --noEmit` saiu com 0 |
| Console | … | … |
| Temas | … | … |
| 375 px | … | `scrollWidth - innerWidth = 0` |
| Teclado | … | sequência testada |
| Movimento reduzido | … | … |
| Exportação fora do THOTH | … | `check-exports --no-write`: Aprovado com dependências |
| <checagens do tipo> | … | … |

## O que está bom

- <pontos fortes verificados, com a mesma precisão>

## Não verificado

- <checagem>: <por que não foi possível e como verificar depois>

## Método

<Ferramentas usadas (inspetor, tsc, Playwright, check-exports), interação real com mouse e teclado, medidas no DOM. Arquivos temporários ficaram em <scratchpad> e foram apagados; o repositório não foi alterado: `git status --porcelain` e `git hash-object` dos arquivos da peça e do `report.json` iguais antes e depois (mudanças de outras sessões no resto do repositório listadas à parte).>
```

Regras de escrita: português do Brasil, frases curtas, sem travessão; cada problema reproduzível por outra pessoa a partir da coluna "Evidência"; nada de "parece" sem medida.
