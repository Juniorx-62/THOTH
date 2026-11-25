# Estúdio de shaders e degradês (/studio e /studio/ver)

## Comparativo com outras ferramentas

Fonte: leitura das páginas públicas em 25/11/2026. O editor do reactbits.dev (Background Studio) exige JavaScript e a leitura automática só alcançou o texto de apresentação; ShaderGradient e Unicorn Studio só devolveram o título. **Não consegui conferir controle a controle**; o que segue é o que as páginas afirmam.

| Recurso | reactbits.dev (Background Studio) | Haikei | meshgradient.com | Estúdio THOTH (agora) |
|---|---|---|---|---|
| Fundos animados com presets | sim | sim (geradores SVG) | galeria | sim, 20 presets em 4 grupos |
| Código pronto | sim | não | exporta | React, CSS, Tailwind 4 e SVG (por tipo) |
| Imagem em alta resolução / vídeo / GIF | sim | PNG e SVG | exporta | **não tem** (pendente) |
| Link compartilhável | sim | — | — | só "abrir em nova guia" com o estado no endereço |
| Pontos arrastáveis | — | — | sim | sim (malha), com setas e toque |
| Paleta aleatória | — | sim (dado) | — | sim |
| Editor de shader em código | — | — | — | sim (GLSL com realce, erros por linha, uniformes) |
| Aplicar num site de verdade | — | — | — | sim, nos modelos de /sites |
| Desfazer/refazer, JSON | não confirmado | — | — | sim |

Ainda faltam ao estúdio: exportar imagem/vídeo/GIF, mais geradores (ondas, blobs), deformar malha por pontos de controle (hoje são manchas radiais) e link curto compartilhável.

## O que foi feito
- **Celular (375 px)**: o palco agora vem antes dos controles e fica fixo sob o cabeçalho; em 1280 px também fica fixo (altura menor) para ver o efeito enquanto mexe nas cores. Antes a coluna longa de controles tirava o resultado da tela.
- **Editor GLSL** em CodeMirror (carregado sob demanda): realce, números de linha, desfazer, linhas com erro marcadas e lista de erros clicável que leva à linha. Parser de log para ANGLE e Mesa.
- **Uniformes**: `u_res`, `u_time`, `u_grain`, `u_c0..u_c3` e novo `u_mouse` (ponteiro/dedo, suavizado). O componente exportado também traz o mouse. 4 exemplos (Ondas, Lanterna que segue o mouse, Anéis, Grade de pontos).
- **Presets**: de 7 para 20, agrupados (Degradês, Malhas, Shaders, Código).
- **Exportação**: React (CSS dentro do componente), CSS, Tailwind 4 (classes + CSS complementar), SVG (linear, radial, malha). Shaders saem só como componente React; abas indisponíveis ficam desativadas com explicação.
- **JSON**: exportar/importar com validação (`sanitizeState`, também usado para endereço e armazenamento local, que antes aceitavam qualquer coisa).
- **Desfazer/refazer** com botões e Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y; arrastos e sliders contam como um passo só.
- **Paleta aleatória**.
- **Aplicar no site**: escolhe um dos modelos de /sites e abre `/sites/ver/<id>?fundo=estudio` com o fundo atrás do site (estado passado por localStorage do navegador). Mudança mínima em `src/routes/sites/ver.$siteId.tsx`.
- Correção: o arraste dos pontos da malha dependia de `e.buttons`; agora usa estado de arraste.

## Evidências
- Navegador (porta 3106): 375 px — palco no topo e fixo ao rolar (top 52 px = altura do cabeçalho), sem rolagem horizontal; arraste real do ponto da malha moveu de 18%/22% para 54%/43%; setas moveram o ponto; GLSL: linha inválida digitada gerou "linha 1 'nope': undeclared identifier" e marcou a linha. 1280 px, tema claro — editor com realce; importar JSON mudou para cônico e desativou a aba SVG; palco fixo em 1280 (top 60 px). /studio/ver sem erro de console. /sites/ver/cais-viagens?fundo=estudio mostrou o fundo Aurora atrás do site.
- `tsc --noEmit` sem erros; 87 testes passando (27 do estúdio, incluindo geração e **compilação com tsc estrito em pasta limpa de ~80 arquivos exportados** de todos os tipos, movimentos e formatos); `check-catalog` sem erros; `vite build` ok; `check-pages --only=/studio --extra=/studio/ver` e `--only=/sites --extra=/sites/ver/cais-viagens`: 0 problemas.

## Não verificado / pendente
- Movimento reduzido e navegação completa por teclado: o código trata (`GlslShader` desenha um quadro parado), mas não consegui emular a preferência no navegador integrado.
- Toque físico em celular real: só mouse/arraste emulado e viewport 375 px.
- Tela cheia e abrir em nova guia: links e botões conferidos, mas a tela cheia não foi acionada no navegador integrado.
- Aplicar no site: sites com seções de fundo próprio e texto escuro podem ficar com pouco contraste sobre fundos escuros (é justamente o que se quer ver); não há ajuste de cor do texto nessa rota.
- `check-exports` não se aplica (o estúdio não é peça do catálogo).
- Comparativo com ShaderGradient, Unicorn Studio e reactbits.dev incompleto (ver acima).
