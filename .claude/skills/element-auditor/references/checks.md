# Checagens por tipo de peça

Cada linha diz o que conferir, como obter a evidência e quando passa. Itens marcados com **(obrigatória)** decidem entre "Aprovado" e "Inconclusivo". Receitas de navegador e comandos: `.claude/skills/thoth-standards/references/verification.md`.

## Comuns a todos os tipos

| Checagem | Evidência | Passa quando |
| --- | --- | --- |
| Contratos **(obrigatória)** | saída de `inspect-element.mjs <tipo>:<id>` | zero `[ERRO]`; cada `[aviso]` analisado (defeito real ou justificado) |
| Leitura do código **(obrigatória)** | arquivo e linhas lidos | estado, efeitos com limpeza, eventos, casos de borda (lista vazia, texto longo, valores no limite), sem import do app |
| Tipos **(obrigatória)** | saída e código de saída do `tsc --noEmit` | sai com 0 |
| Renderização no servidor | inspetor ("Renderiza no servidor", "Renderização determinística") e console da página ao carregar | sem exceção, sem aviso de hidratação |
| Console **(obrigatória)** | mensagens do console depois de carregar e depois de cada interação | nenhum erro; avisos explicados |
| Temas **(obrigatória)** | captura ou cores lidas (`getComputedStyle`) no escuro e no claro | legível nos dois, sem cor fixa destoando, contraste AA nos textos principais |
| 375 px **(obrigatória)** | `document.documentElement.scrollWidth - innerWidth` na página em 375 px (e a prévia em "Celular · 375 px") | 0 |
| Movimento reduzido | página com `prefers-reduced-motion: reduce` e `dataset.motion === 'reduce'`; leitura do código exportado | na página: nada essencial depende de animação, nada toca sozinho, movimento em JS respeita. No código exportado: a peça respeita a preferência fora do THOTH (lembre que `useReducedMotionConfig()` sem `MotionConfig` devolve `false`; veja `.claude/skills/thoth-standards/references/accessibility.md`) |
| Teclado **(obrigatória** para peças interativas**)** | sequência de teclas e `document.activeElement` / `aria-*` a cada passo | ordem lógica, foco visível, padrão WAI-ARIA, Esc fecha e devolve o foco |
| Textos | leitura da definição e da interface | português do Brasil, sem travessão, regras de `docs/TEXTOS.md`, dados de exemplo plausíveis |
| Exportação **(obrigatória)** | `node scripts/check-exports.mjs --only=<tipo>:<id> --formats=react,html --no-write` (com `--no-write` o script imprime só o resumo por formato; em falha, compare os problemas com os do "Validar agora" da página) | status Aprovado ou Aprovado com dependências em cada formato disponível; igual ou melhor que o `report.json` guardado |
| Relação de cada formato **(obrigatória)** | selo no painel de código (Nativo, Gerado, Invólucro, Equivalente, Estático) e campo `relation` de cada formato em `src/features/export/report.json`, contra o código que o `loadExport` monta (tabela abaixo) | a relação descreve o que o código é; peça sem HTML tem o motivo na página (e, nas animações da exceção, na definição) |
| Dependências | inspetor e lista de dependências da exportação | só pacotes permitidos; pacote novo com `KNOWN_VERSIONS`, `PACKAGE_REASON`, `package.json` e README |
| Regressões **(obrigatória** quando a peça mudou**)** | consumidores inspecionados e abertos no navegador; comparação com a versão publicada | nenhum consumidor quebrou; diferenças em relação à versão publicada são intencionais |

## Relação de cada formato (decisão 0027)

Tipo `Relation` em `src/features/export/types.ts`; decisão em `docs/DECISIONS/0027-toda-peca-em-react-e-html.md`. Confira a relação de cada formato disponível e a falta de cada indisponível:

| Relação | Honesta quando | Desonesta (P1) |
| --- | --- | --- |
| `native` (Nativo) | código escrito para a tecnologia: o componente React, o HTML do Kit, o CSS de `fromCss`, o porte de `animations/vanilla/` | porte que não acompanha os ajustes da página ou que só reproduz parte do efeito sem dizer (P2 se a diferença estiver dita no comentário do porte) |
| `generated` (Gerado) | derivado da mesma fonte declarativa (`fromSpec` → CSS em `spec-html.ts`), igual por construção | código escrito à mão marcado como gerado |
| `wrapper` (Invólucro) | o mesmo código do Orthos UI montado pelo React (`kitReact`) | qualquer outra coisa |
| `counterpart` (Equivalente) | par em `counterparts.ts` cujo item do Kit cobre o comportamento principal, com `note` sobre o que muda além do visual e dos nomes de opção | par parcial (o Kit não faz o que a peça faz); diferença de comportamento sem `note` é P2 |
| `static` (Estático) | estrutura e visual no estado inicial, sem comportamento, gerado no build (`scripts/export-static.mjs`) e com a lista de comportamentos a ligar; componente só se for peça de apresentação | estático apresentado como "HTML" sem a palavra "estático"; estático de componente em que o comportamento é a peça; estático cujo hash da fonte não bate com a peça atual sem o aviso de desatualizado |

- **Sem HTML** (indisponível): aceitável numa peça antiga ainda na fila da decisão; numa peça nova, só com o motivo dito. Nas animações, a única exceção é 3D ou WebGL pesado (`thoth-mascot`), com o comentário `// Sem porte HTML: …` na definição.
- **Prova**: leia o código do formato (painel ou `check-exports`) e compare com o que a relação promete; para `counterpart`, use a demo do Kit em `/kit/<id>` e faça nela o fluxo principal da peça. O texto do painel não é prova.
- **Medida de contexto**: `npm run export:coverage` separa "HTML completo" (native, generated, counterpart) de "HTML estático". Ela lê o `report.json` guardado: serve para situar a peça, não como evidência atual.

## Componente React (`component:<id>`)

| Checagem | Como | Passa quando |
| --- | --- | --- |
| Página **(obrigatória)** | `/components/<id>` | carrega, prévia visível, código e "Como usar" aparecem |
| Acessibilidade automática **(obrigatória)** | texto junto da prévia | "Acessibilidade: nenhum problema nas verificações automáticas." (com pontos, abra a lista e registre cada um) |
| Controles **(obrigatória)** | `/playground/<id>`: para cada controle, mude o valor pelo painel (clique, digitação ou arraste) e compare o `innerHTML` da prévia antes e depois (`section[aria-label="Prévia: <Nome>"] [data-preview-frame]`). Faça isso a partir dos padrões e a partir de cada variação: um controle pode depender de outro | todo controle muda a prévia (ou a interação seguinte) em toda configuração em que aparece; dependências entre controles estão ditas na `description`; nenhum quebra; "Voltar ao padrão" restaura |
| Variações e estados **(obrigatória)** | clique em cada chip de variação e de estado | cada um aplica as propriedades e a prévia muda de acordo com o nome |
| "Como usar" acompanha | mude um controle e leia o trecho de código | o trecho reflete o valor novo |
| Prévia nos dois temas | "Prévia escura" e "Prévia clara" na barra da prévia | ver "Temas" |
| Prévia no celular | "Celular · 375 px" na barra da prévia; janelas e flutuantes também numa janela real de 375 px (eles saem da moldura) | nada cortado nem vazando |
| Exemplo executável | leitura do `App.tsx` (inspetor, linha "Exemplo executável") | usa a própria peça e tokens; nada da paleta padrão do Tailwind |
| Editor de código **(obrigatória)** | `/code?component=<id>` | a prévia do editor monta o `App.tsx`; sem "Não foi possível encontrar …" nem erro no console do editor |
| "Validar agora" | botão no painel de exportação | sem problemas (precisa de internet) |
| Cartão da lista | `/components?category=<categoria>` | a prévia reduzida aparece e se entende |
| Link da Área de testes | mude controles e recarregue a URL com `?props=` | a configuração volta igual |

## Item do Kit HTML (`kit:<id>`)

| Checagem | Como | Passa quando |
| --- | --- | --- |
| Origem | inspetor ("Origem", "Arquivos gerados") e `git status -- public/kit src/catalog/kit` | sem edição manual em arquivo gerado; diferenças vieram do `kit:import` |
| Demo **(obrigatória)** | `/kit/<id>`: iframe "Demonstração: <Nome>" | renderiza, altura acompanha o conteúdo, sem erro no console (inclusive do iframe) |
| Comportamento **(obrigatória)** | use a demo com mouse e teclado dentro do iframe | faz o que a API e as notas prometem |
| Temas | "Prévia escura" / "Prévia clara" | troca sem recarregar e fica legível |
| Reinício | botão "Reiniciar" | remonta sem erro e sem duplicar comportamento |
| 375 px | "Celular · 375 px" | sem rolagem lateral dentro da demo |
| Documentação da página | seções "Como usar no seu projeto", "Opções (API)", "Quando usar", "Quando evitar", "Boas práticas", "Teclado e leitores de tela" | completas e coerentes com a demo |
| Miniaturas | cartão em `/kit` nos dois temas | nítidas, enquadradas, correspondem à demo atual |
| Gesto no cartão **(obrigatória quando a demo animada reage ao ponteiro)** | pare o mouse sobre o cartão em `/kit` e use o gesto na demo ao vivo; inspetor, linha "Cartão da lista" | a demo responde como na página dela, sem abrir a página, e a dica do canto nomeia o gesto; o id está em `GESTURES` (`src/features/kit/KitParts.tsx`), senão a demo fica inerte sob o link do cartão |
| Editor | `/code?kit=<id>` | roda isolado sem erro |
| Exportação HTML **(obrigatória)** | `check-exports --only=kit:<id> --no-write` | inclui "isolation" ok (sem React e sem recursos externos) |

## Animação (`animation:<id>`)

| Checagem | Como | Passa quando |
| --- | --- | --- |
| Reprodução **(obrigatória)** | `/animations/<id>`: Reproduzir, Pausar, Reiniciar, Repetir (ou o gesto, nos interativos) | cada comando age; pausa congela; reinício recomeça |
| Ajustes **(obrigatória)** | mude Duração, Atraso, Curva e cada controle próprio | a demo **e** o código mudam; o inspetor não acusa "código não muda" sem justificativa |
| Valores do painel | inspetor ("Parâmetros padrão") e o painel | padrões dentro das faixas dos controles |
| Movimento reduzido **(obrigatória)** | `prefers-reduced-motion: reduce` | nos cartões da lista nada toca sozinho; na página, demo `timeline` só toca depois de Reproduzir (demos interativas se movem sempre na página, de propósito); o código exportado trata a preferência |
| Cartão da lista | `/animations?category=<categoria>` | toca ao aparecer, repete com o mouse em cima, para fora da tela; ritmo coerente com `cycle`/`continuous` |
| Gesto no cartão **(obrigatória quando a demo reage ao ponteiro)** | pare o mouse sobre o cartão e use o gesto na demo (passar o mouse, clicar, arrastar, rolar); inspetor, linha "Gestos no cartão" | a demo responde como na página dela, sem abrir a página, e a dica do canto nomeia o gesto; uma demo `timeline` que reage ao ponteiro declara `gestures` (senão fica inerte sob o link do cartão) |
| Propósito | descrição, categoria e a própria demo | o movimento tem função (retorno, orientação, continuidade); sem enfeite gratuito; duração adequada ao uso |
| Exportação **(obrigatória)** | painel e `check-exports --only=animation:<id> --formats=react,html --no-write` | React e HTML aprovados, inclusive `reducedMotion` (nada de `transform` rodando 500 ms depois de carregar com a preferência ligada) e `isolation` no HTML; a fonte segue a ordem `fromCss` > `fromSpec` > `fromTimeline` (se existir) > `fromFile` com porte em `vanilla/`; HTML indisponível só na exceção de 3D ou WebGL pesado, com o motivo; trecho só quando inevitável |
| Porte acompanha | com porte: mude cada ajuste da página e leia o objeto `options` no topo do `.js` exportado; abra a página exportada e use o gesto | cada ajuste chega ao porte e o comportamento (gesto, teclado, textos) é o da versão React |

## Modelo de tela (`layout:<id>`)

| Checagem | Como | Passa quando |
| --- | --- | --- |
| Larguras **(obrigatória)** | `/layouts/<id>` em 1280, 768 e 375 px | nada vaza ou some; leitura em ordem; navegação adaptada |
| Funcionamento **(obrigatória)** | use cada filtro, aba, campo, botão e passo | faz o que a `structure` promete; os estados que os fluxos produzem (vazio, envio, erro, sucesso, alterações não salvas) são alcançáveis e dizem o que fazer |
| Acessibilidade **(obrigatória)** | `auditElement` no servidor de desenvolvimento (receita em `verification.md`) sobre a moldura da tela; marcos e títulos | sem erros; um título principal; marcos coerentes |
| Peças usadas | seção "Peças da biblioteca usadas nesta tela" | lista o que a tela importa; nenhum componente copiado para dentro da tela |
| Dados | leitura do arquivo | dados de exemplo plausíveis, sem `new Date()`/`Math.random()` na renderização |
| Exportação **(obrigatória)** | `check-exports --only=layout:<id> --formats=react,html --no-write` | React aprovado, com os arquivos dos componentes incluídos; HTML equivalente (`layoutToKit`) ou estático, aprovado, ou indisponível com o motivo |

## Como medir que um controle mudou a prévia

Com o Playwright, antes e depois de cada interação real:

```js
// devolve um resumo estável do conteúdo da prévia
(() => {
  const frame = document.querySelector('section[aria-label^="Prévia"] [data-preview-frame]')
  const html = frame ? frame.innerHTML : ''
  let h = 0
  for (let i = 0; i < html.length; i++) h = (h * 31 + html.charCodeAt(i)) | 0
  return { length: html.length, hash: h }
})()
```

Hash igual depois de mudar um controle = controle sem efeito visível (P1), a menos que o efeito só apareça numa interação seguinte (abra, passe o mouse, digite) e você confirme isso.
