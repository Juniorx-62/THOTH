# Estudo tipográfico

Escolha em vigor: **Geist** (interface e títulos) e **Geist Mono** (rótulos técnicos e código). Sem segunda família de exibição desde que a serifa saiu (ADR 0016, mantido na 0017).

## Candidatas avaliadas
Avaliação por critérios, **sem renderização comparativa** (nenhuma das outras fontes está instalada no projeto, e instalar sete famílias só para comparar não se justificava). É uma análise de adequação, não um teste visual.

| Família | Pontos fortes | Ressalvas para o THOTH |
|---|---|---|
| **Geist** (escolhida) | Já empacotada (`@fontsource-variable/geist`), variável de 100 a 900, números tabulares, par com Geist Mono da mesma família, cobre o português | Menos personalidade que uma display; depende do peso e do espaçamento para ter voz |
| Inter | Muito legível em tela, grande cobertura | É a mais usada: dá aparência genérica, o oposto do pedido |
| Manrope | Geométrica, moderna, boa para títulos | Sem par mono; peso 800 fica "redondo" demais com os cantos pequenos |
| Plus Jakarta Sans | Personalidade amigável | Caráter de marca de consumo, não de ferramenta técnica |
| DM Sans | Limpa, boa em tamanhos médios | Pouca distinção em títulos pesados |
| IBM Plex Sans | Credibilidade técnica, tem versão mono | Mais fria e estreita; pesa a leitura de títulos longos |
| Sora | Forte em títulos | Muito larga; ruim em colunas estreitas e no celular |
| Space Grotesk | Muito característica | Caráter "tech" marcado demais, difícil de sustentar em texto corrido |

## Decisão
Manter a Geist e dar voz pelo **peso 800 e espaçamento -0,04 em nos títulos**, pelos rótulos em Geist Mono caixa-alta e por uma escala com passos de exibição. Motivos: já está no projeto (zero dependência nova), tem a mono irmã, cobre os pesos usados e mantém o texto legível.

## Escala em vigor (de `brand/tokens/source.ts`)
| Passo | Tamanho | Uso |
|---|---|---|
| 2xs a xs | 12 px | Rótulos, legendas, selos (piso de 12 px) |
| sm | 14 px | Texto de interface |
| base / md / lg | 16 / 18 / 18 px | Texto em destaque, títulos de diálogo |
| xl | 24 px | Títulos de seção |
| 2xl / 3xl | 32 / 36 px | Títulos de página |
| 4xl | 48 px | Vitrine |
| 5xl / 6xl / 7xl | 56 / 68 / 80 px | Exibição (manchete do início, letras de amostra) |

Pesos: 400 (texto), 500 (rótulos), 600 (destaques), 700 e 800 (títulos). Alturas de linha: 1,0 a 1,05 nos títulos de exibição; 1,25 a 1,6 no texto.

## Limites
- Falta um teste visual lado a lado com ao menos Inter e Manrope renderizadas com o conteúdo real.
- O peso 800 só existe porque a Geist é variável; fora do THOTH, quem copiar os títulos precisa da versão variável.
