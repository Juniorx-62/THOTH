# Distribuição de cor 60-30-10 (medida)

Identidade em vigor: **O · Limão e lavanda** (ADR 0017). Medido em 25/11/2026 por `node scripts/measure-6030.mjs`.

## Método
Em cada página (1440 × 900), uma grade de **1.000 pontos** (50 × 20). Em cada ponto, olha o elemento pintado mais acima e classifica a **cor de fundo** dele:
- **Estrutura (≈60%):** `background` e `background-subtle` (fundo da página e do menu).
- **Superfícies (≈30%):** `surface`, `surface-elevated`, `surface-overlay`, `muted`, `secondary` (cartões, menus, controles).
- **Destaque (≈10%):** `primary`, `primary-hover`, `accent` (limão e lavanda).
- **Imagem:** foto, vídeo, canvas ou iframe. **Outros:** qualquer outra cor (estados, prévias com cores próprias).

## Resultado
| Página | Estrutura | Superfícies | Destaque | Outros |
|---|---|---|---|---|
| Início | 81% | 14% | 1% | 4% |
| Componentes | 56% | 40% | 0% | 4% |
| Animações | 56% | 40% | 0% | 4% |
| Guias | 57% | 38% | 0% | 5% |
| Sistema de design (escuro) | 80% | 7% | 5% | 8% |
| Configurações | 92% | 3% | 0% | 5% |
| **Média, tema escuro** | **70%** | **24%** | **1%** | **5%** |
| **Média, tema claro** | **64%** | **23%** | **1%** | **12%** |

(Os temas claro e escuro dão o mesmo em quase todas as páginas; a diferença da média clara vem do Sistema de design, onde as prévias usam as cores do conjunto em edição.)

## Leitura
- **Estrutura:** 64% a 70%, ligeiramente acima de 60%. Está certo: o fundo domina a interface.
- **Superfícies:** 23% a 24%, abaixo de 30%. Páginas de listagem (Componentes, Animações, Guias) chegam a 38% a 40%, que é onde há muitos cartões; páginas de formulário e texto ficam perto de 3% a 14%.
- **Destaque:** **cerca de 1%**, muito abaixo de 10%. É proposital, não falha: a apresentação de direção pede que o destaque seja **raro** (ação primária, seleção e foco). Em interface, os 10% seriam um botão do tamanho de uma faixa; aqui o limão e a lavanda aparecem em botões, indicador do menu, foco e palavras de destaque, que ocupam pouca área de fundo.
- **O que a medição não conta:** texto e ícones em limão, mostarda ou lavanda (a cor aparece mais do que 1% sugere), bordas e sombras.

## Limites
Amostragem de 1.000 pontos por página, em uma largura, sem rolagem (só a primeira tela). Cores de estado e fotos entram em "Outros" e "Imagem". Não é medição de pixel exato.
