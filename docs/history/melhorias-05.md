# Melhorias 05: fluidez, ícones, fotos reais, 3D e inspetor

Registro da quinta rodada de melhorias.

## O que mudou para quem usa

| Área | Antes | Agora |
|---|---|---|
| **Menu lateral** | Ao recolher e abrir, os textos e ícones pulavam de lugar e as páginas pesadas engasgavam | Só a largura anima: os ícones ficam parados, os textos somem e voltam suavemente. O conteúdo ao lado não redesenha telas inteiras a cada quadro |
| **Tema claro e escuro** | Algumas partes trocavam antes das outras (miniaturas, demos do Kit HTML, editor) e a página travava | A página inteira troca no mesmo quadro, com um único esmaecimento. Miniaturas, demos em quadro (iframe) e a prévia do Editor de código entram juntas |
| **Cards** | Prévias davam zoom ao passar o mouse (o texto piscava), animações reiniciavam só de cruzar o card e algumas prévias mostravam barras de rolagem | O card só acende a borda. Animações esperam o mouse parar um instante antes de repetir e terminam a volta ao sair. Prévias não têm barras de rolagem |
| **Ícones** | Lucide | Hugeicons (gratuito, traço de 1,5 px arredondado), o mais próximo do visual do higgsfield.ai. O Central Icon System, usado pelo Higgsfield, é pago |
| **Vídeo do Kit HTML** | Regravação de 960 × 540, sem som e borrada | Trecho de 67 s de *Sintel* (Blender, CC BY 3.0) em 1920 × 818, com som, falas, legendas em português, capa e link do YouTube: usa todos os recursos do player |
| **Miniaturas do Kit HTML** | 480 × 300 (borradas em telas retina) | 960 × 600, fotografadas em densidade 2× |
| **Fotos das demos do Kit HTML** | Miniaturas `-p` de 480 × 320 | 960 × 640, reduzidas das fotos grandes |
| **Fotos reais** | Gradientes, iniciais e blocos coloridos no lugar de produtos, pessoas e lugares | Fotos reais da Unsplash nos exemplos de componentes, telas e na página inicial ([créditos](../../public/fotos/CREDITOS.md)) |
| **Animações** | 51 em 10 categorias | 63 em 11: nova categoria **3D e profundidade** e efeitos de mouse (cartão holográfico, carrossel em anel 3D, cubo de fotos, paralaxe em camadas, página que vira, esfera de etiquetas, cartões em leque, botão com profundidade, grade de pontos, cursor que gruda, letras que reagem e lupa) |
| **Área de testes** | Propriedades e prévia | **Inspecionar** no estilo do DevTools (medidas, cores, contraste, caixa editável, classes, texto editável na prévia, distâncias com Alt, alterações com Copiar CSS), números que mudam arrastando e prévia redimensionável pela borda |

## Por dentro

- **Troca de tema** (`setThemePreference` em `src/components/app/preferences.tsx`): a transição de visualização começa antes de qualquer mudança, então a foto "antes" está toda no tema antigo. Dentro dela o React desenha o tema novo de forma síncrona, o `<html>` recebe os tokens, as transições dos componentes ficam congeladas e o que é assíncrono espera um pouco (imagens marcadas com `data-theme-image` decodificam; prévias isoladas com `data-theme-channel` confirmam por mensagem). Depois a página esmaece uma vez só.
- **Assinaturas menores**: `useSetting('chave')` faz o componente redesenhar só quando aquela configuração muda. Recolher o menu não redesenha mais blocos de código, prévias e miniaturas.
- **Cards fora da tela** (`cv-auto`, com `content-visibility: auto`) não calculam estilo, layout nem pintura. Troca de tema e mudança de largura só pagam pelos cards visíveis.
- **Telas em miniatura** (`LayoutFrame`) e **demos ao vivo do Kit HTML** escrevem a escala direto no DOM ao mudar de tamanho, sem redesenhar a tela de dentro.
- **Código-fonte dos efeitos 3D** é baixado só quando a página do efeito abre (`lazySource`).

## Medições (Chrome sem janela, 1440 × 900, build de produção)

| Página | Recolher o menu: quadros travados | Trocar o tema: maior quadro | Trocar o tema: maior tarefa |
|---|---|---|---|
| Componentes | 2 e 6 → 0 e 0 | 292 ms → 90 ms | 141 ms → 53 ms |
| Modelos de tela | 4 e 6 → 0 e 0 | 306 ms → 90 ms | 133 ms → 55 ms |
| Kit HTML | 1 e 0 → 0 e 0 | 90 ms → 77 ms | sem tarefas longas |

Na troca de tema, o tempo que sobra acontece com a imagem antiga parada na tela, antes do esmaecimento, e não durante a animação.

## Validação

- `bun run typecheck` e `bun run build` sem erros.
- Varredura de todas as páginas (`bun run check:pages`): 261 páginas no desktop (1366 px) e no celular (375 px, toque), 522 verificações sem erros de console nem conteúdo vazando.
- Inspetor, efeitos 3D, vídeo e fotos testados com mouse, toque e teclado, nos temas claro e escuro.
