# THOTH — Reference Ecosystem

Análise de três projetos independentes como fontes de referência para a biblioteca do THOTH:

| Fonte | Tipo | Stack da interface | Roda sem alterar o repo? | Documento |
|---|---|---|---|---|
| **Orthos UI** | biblioteca de componentes | HTML + CSS + JS puro, `data-ac` | sim (estático) | [orthos-analysis.md](orthos-analysis.md) |
| **4Selet V2** | produto SaaS (Laravel) | Blade + Bootstrap 5 + jQuery + CSS próprio | não | [4selet-v2-analysis.md](4selet-v2-analysis.md) |
| **4Squad** | produto SaaS (monorepo) | React 19 + TanStack Start + Tailwind 4 + Radix | não | [4squad-analysis.md](4squad-analysis.md) |

## Documentos

| Documento | Conteúdo |
|---|---|
| [orthos-analysis.md](orthos-analysis.md) | tokens, ativação, as 81 páginas e os 69 comportamentos, 4 modelos, API, licenças, pontos de isolamento, mapa de tokens |
| [4selet-v2-analysis.md](4selet-v2-analysis.md) | stack real, ~30 componentes reutilizáveis, 13 telas, padrões transversais, dívidas de a11y, licença |
| [4squad-analysis.md](4squad-analysis.md) | base de ~50 peças, 15 telas administrativas, hierarquia de feedback, regressão visual, compatibilidade de stack |
| [component-inventory.md](component-inventory.md) | matriz consolidada: o que enriquece os 26 componentes atuais, 36 componentes novos priorizados, animações e hooks |
| [screen-inventory.md](screen-inventory.md) | 29 telas por tipo, composições reutilizáveis, cobertura dos 10 layouts atuais, limitação das capturas |
| [integration-strategy.md](integration-strategy.md) | licenças, estratégias A–D comparadas, integrado × biblioteca separada, metadata `SourceOrigin`, isolamento, mapa de tokens |
| [recommendations.md](recommendations.md) | conclusões e **proposta da Fase 2** (aguardando autorização) |
| [captures/orthos/](captures/orthos/) | 15 capturas reais do Orthos (1440×900) |

## Regras seguidas na Fase 1

- **Somente leitura nas três fontes.** `git status` limpo nos três repositórios depois da análise. Nada foi instalado nem executado dentro deles, e nenhum arquivo foi movido ou copiado de um repositório para outro.
- **Nenhum segredo nem dado pessoal lido.** Nenhum `.env`, credencial, nome de cliente ou e-mail foi lido ou citado.
- **O Orthos foi servido por um servidor estático externo** (só GET, a partir de uma pasta temporária) para as capturas.
- **Nenhuma alteração funcional no THOTH.** Só esta pasta de documentação foi criada.
- **Independência preservada.** O THOTH não referencia os diretórios de origem; renomeá-los ou apagá-los não afeta nada.

## Resumo da recomendação

- **Reconstrução nativa (B)** como padrão, porque nenhuma fonte tem licença declarada.
- **Fichas de tela (D)** num módulo leve *Sources*.
- **iframe isolado (C)** só para o Orthos e só com autorização.
- O conteúdo reconstruído entra nos módulos existentes com metadata de origem (`SourceOrigin`).

A Fase 2 está descrita em [recommendations.md](recommendations.md) e **não será executada sem autorização**.
