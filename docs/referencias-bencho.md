# Referência: bencho.dev (levantamento público, 25/11/2026)

Bencho é uma biblioteca de **blocos** React (microinterações). Este documento registra só o que está **visível publicamente** e o que o THOTH pode aprender. Nada aqui é código copiado: o código dos blocos do plano Pro fica atrás do pagamento e a licença deles proíbe repassar os blocos "como estão, como kit ou biblioteca". O THOTH constrói equivalentes **originais** a partir do gesto de cada bloco.

## O que o produto mostra
| Área | O que é (observado) |
|---|---|
| **Vitrine** | Grade de blocos **vivos**: cada cartão já responde ao mouse. Filtro por **gesto**: Hover, Press, Drag, Slide, Swipe, Type, Select, Loading. 43 blocos nomeados na vitrine. |
| **Painel do bloco** | Abre **por cima da vitrine** (não é uma página nova). Abas **Preview | Code**; ações **Salvar**, **Copiar link**, **Som ligado/desligado**, **Fechar**; botão **Mostre como** (dica de uso). |
| **Ajustes ("tune")** | Painel recolhível com controles **agrupados por tipo**: SWITCHES (ex.: Fill: Dark, Stroke: Off) e LEVELS (ex.: Volume 0 a 100%). Os ajustes mudam o bloco ao vivo. |
| **Bench (bancada)** | Tela livre para **arranjar blocos vivos**: `Ctrl K` busca e arrasta, duplo clique abre o bloco, clique direito abre o menu, `Espaço` + arrastar move, `Ctrl` + rolagem dá zoom, `L` trava no lugar. Também monta telas inteiras ("Build real products"). |
| **Finds** | Inspirações de interação, **com crédito ao autor**, filtradas por gesto (Hover, Press, Drag, Slide, Swipe, Scroll, Type, Select, Magnetic, Morph, Parallax, Elastic, Reveal, Refract). |
| **Sounds** | 180+ sons de interface (Pro). |
| **MCP** | Servidor para o assistente de IA achar e adicionar blocos ao projeto (Pro). |
| **Planos** | Grátis: 6 blocos (Huddle, Card swap, Asset swap, Stacked bars, Wake slider, ASCII wake). Pro: 180+ blocos com código, downloads, MCP, bancada ilimitada, sons. |
| **Página inicial** | Manchete centralizada e grande, texto de apoio com termos em destaque, linha de logos de assistentes, botão em pílula, faixa de "usado por", prova social, perguntas frequentes. |

## Os 43 blocos públicos × o que o THOTH já tem
Casamento **por nome**, conferido à mão sobre os acertos do catálogo (`node scripts/bencho-map.mjs`). Não sei como cada bloco do Pro se comporta por dentro; a coluna "ideia" é inferida do nome.

**Já existe algo equivalente (22):** wake-slider (`slider`, `elastic-slider`), rolling-counter (`number-counter`), heat-word (`activity-heatmap`, `text-effects`), like (`like-burst`), glass-bubble (`magnifier-lens`, `fluid-glass`), magnet-select (`magnetic-button`), picker (`date-picker`, `wheel-picker`), carousel, liq-toggle (`switch`, `toggle-group`; sem o efeito líquido), tilt, card-swap (`news-stack`; `CardSwap` está arquivado), stacked-bars (`bar-chart`), ascii-wake (`ascii-text`), toast-stack (`banner-queue`, `toast`), image-compare (`compare-slider`), one-time-code (`otp-input`), image-accordion, palette (`command-palette`), dock (`dock-magnify`), particles (`swarm-cursor`, `particles`), eye-tracker (`cursor-effects`, parcial), slingshot (`elastic-slider`, parcial).

**Lacunas reais (21):** huddle (sala de voz), asset-swap (troca com números animados), context-meter, folding-bill, voice-note, time-scrubber (linha do tempo arrastável), label-input (rótulo animado, conferir `text-field`), generate (botão de geração com estados), todo-tower, pull (puxar para atualizar), liq-create, **emoji-reactions**, **signature** (assinatura), **step-player**, action-node, **slide-confirm** (deslizar para confirmar), checklist animada, aspect (proporção ajustável), drag-ball (física), seek (busca de mídia), sound.

## O que aprender para a apresentação do THOTH (em ordem de valor)
1. **Painel sobreposto com Preview | Código** em cada peça, mantendo o contexto da galeria atrás. Hoje o THOTH abre uma página e leva o teste para outra rota (`/playground`).
2. **Ajustes agrupados no próprio painel**, ao vivo, com recolher. O THOTH já tem controles por peça; falta juntá-los ao painel e agrupar por tipo (interruptores, níveis, escolhas).
3. **Filtro por gesto** (Hover, Press, Drag, Slide, Swipe, Type, Select, Loading) além da categoria técnica. O catálogo já guarda o gesto (`trigger`, `gestures`); falta expor como filtro.
4. **Salvar** e **Copiar link** no painel (favoritos já existem; links por peça já existem).
5. **Bancada**: tela para arranjar peças vivas (busca com `Ctrl K`, arrastar, zoom, travar). Novo; é a maior mudança.
6. **Peças novas originais** para as lacunas mais úteis: reações com emoji, deslizar para confirmar, assinatura, puxar para atualizar, passos com player, linha do tempo arrastável, medidor de contexto, rótulo animado, redimensionar proporção.
7. **Início**: manchete centralizada e faixa de uso real (contadores, tecnologias), botão em pílula. Sem provas sociais inventadas: o THOTH não tem logos de clientes.

## O que não vale copiar
- Sons de interface e MCP exigem produto e hospedagem próprios; ficam fora até haver demanda (o `llms.txt` do THOTH já serve assistentes).
- Provas sociais ("14.351 designers"), preços e prazos: não se aplicam.
- Código, textos ou arte dos blocos: não são nossos.

## Limites do levantamento
Li a vitrine, a página de um bloco (Huddle), Bench e Finds pelo navegador, só texto e estrutura da página; não vi imagem. Não abri o código dos blocos, não criei conta e não contornei paywall.
