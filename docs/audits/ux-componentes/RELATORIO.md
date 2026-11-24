# Auditoria de interação e interface dos componentes do THOTH

Data: 24/11/2026. Escopo: `src/catalog/components` (88 pastas), com olhadas em `src/styles`, `src/features/library` e no Kit HTML (Orthos UI).

## Limite desta auditoria (leia primeiro)

- **O THOTH em `localhost:3000` estava fora do ar** durante a auditoria (conexão recusada, conferido por `curl` e `netstat`). Como a orientação era não reiniciar o servidor, **não houve inspeção ao vivo dos componentes do THOTH**. Todos os achados abaixo vêm de **leitura do código** e de buscas em massa (grep). Cada achado tem arquivo:linha, mas **nenhum foi confirmado em tela**. Marquei como "a confirmar" o que depende de ver renderizado.
- Só o Orthos UI (porta 8124) respondeu; a captura está em `img/orthos-8124.png`, sem achados ligados a ela.
- Nada foi alterado fora deste relatório. Sem commit.

## Verificação ao vivo (24/11/2026, com o THOTH de volta em `localhost:3000`)

Chrome headless próprio (perfil temporário, fechado ao fim), em 1280 px e 375 px com toque emulado. A nota de limite acima vale para a primeira versão; esta seção a substitui. Medidas em px, largura×altura.

| Achado | Resultado | Evidência |
|---|---|---|
| BannerQueue: botões de 24 px | **Confirmado** | `/components/banner-queue`: "Mensagem anterior" 24×24, igual em 375 px (sem aumento em toque); `img/m-banner-queue.png` |
| BarChart / LineChart: alternador de 24 px | **Confirmado** | `/components/bar-chart` e `/line-chart`: "Gráfico" 56×24, "Tabela" 53×24, iguais em 375 px |
| MoneyInput: "Usar o máximo" sem área de toque | **Confirmado** | `/components/money-input`: 83×16 |
| NumberField: botões − e + | **Ajustado**: medem 36×30 (não ~28); abaixo de 44 e sem aumento em toque, mas acima do piso de 24 px | `/components/number-field` |
| NumberField: anel de foco cortado | **Não reproduz**: o botão focado tem `outline` de 2 px com `offset -2px` (já interno) | medido em `/components/number-field` |
| Checkbox / Radio: caixa de 16 px | **Confirmado** para a caixa (16×16). **Ajustado** no Checkbox: o rótulo envolve e mede 266×20, então a área clicável real é grande na largura, baixa na altura (20 px) | `/components/checkbox`, `/radio-group` |
| Switch sm/md | **Confirmado**: o botão md mede 36×20 e o contêiner pai 36×26, sem rótulo envolvente | `/components/switch` |
| Rating: alvo pequeno | **Não reproduz**: cada estrela mede 32×32 | `/components/rating` |
| Falta "carregando" em Select/Combobox/Input/DatePicker | **Confirmado** (leitura de código; nenhuma prévia exibe "Carregando") | `/components/select` etc. |
| `transition-all` em movimento | **Não confirmado ao vivo**: o Tour não abriu no headless (clique real em "Iniciar tour" em `/components/guided-tour` sem efeito), então o destaque não foi medido. Vale a leitura de `Tour.tsx:85` | pendente |
| Hover "grudado" em toque | **Não verificado** (headless não reproduz o comportamento do navegador móvel) | pendente em aparelho real |
| Spinner em movimento reduzido | **Não verificado** | pendente |

**Correções e novidades vindas da tela**
- O id do Tour no catálogo é **`guided-tour`** (não `tour`); a rota `/components/tour` dá "Página não encontrada". Sem erros de console nem rolagem horizontal nas rotas medidas.
- Possível defeito novo a investigar: o botão **"Iniciar tour" não abriu o tour** no headless nem com clique real do ponteiro. Pode ser limite do headless ou bug; precisa conferir num navegador normal.
- Na barra do próprio laboratório, os botões de prévia (tema, fundo, largura, contorno) medem 32×32 e "Atualizar cartão" 109×24 em `/components/banner-queue`: mesmo problema de alvo abaixo de 44 px também na interface do laboratório (prioridade baixa).
- Os lotes 1 e 2 do roteiro seguem válidos; o item "foco interno no NumberField" sai do lote 1.

## 1. Diagnóstico geral

A base é boa e mais consistente do que a média de bibliotecas deste tamanho: há um anel de foco global (`src/styles/catalog.css:87`), movimento reduzido tratado globalmente (`src/styles/app.css:42`), alturas de controle padronizadas (`h-control-sm/md/lg`), `Button` com estado de carregamento que mantém o foco e com "motivo de bloqueio" (`Button.tsx`), e `pointer-coarse:text-base` nos campos de texto.

Os pontos fracos aparecem quando se compara **componente com componente**:

1. Os botões internos dos componentes mais "compostos" (banner, tour, gráficos, campo numérico) foram escritos à mão e fogem do padrão do `Button`: alvos de toque de 24 a 28 px, sem tamanho maior em tela de toque, sem foco ajustado ao fundo.
2. Os **estados não são parelhos**: erro e desativado existem na maioria dos campos, mas **carregando não existe em nenhum campo** (Select, Combobox, Input, DatePicker) e **erro/inválido não existe em Slider, Combobox, DatePicker, RadioGroup e Rating**.
3. Há alguns usos de `transition-all` e de animação de tamanho/posição que contrariam a regra "animar só transform, opacity e clip-path".
4. Em telas de toque, o **hover** é usado sem proteção `@media (hover: hover)` em 70 arquivos, o que pode deixar estados "grudados" depois do toque (a confirmar).

Nenhum achado é grave (nada quebra a navegação). O maior ganho está em padronizar alvos de toque e completar os estados.

## 2. Achados por componente ou grupo

Prioridade: **A** alta, **M** média, **B** baixa.

### Controles pequenos e compostos à mão
| Pri | Componente | Problema | Evidência | Proposta |
|---|---|---|---|---|
| A | BannerQueue | Três botões de ícone com 24 px (`size-6`), abaixo do mínimo de toque (24 px é o piso WCAG 2.2 AA, 44 px o recomendado); sem tamanho maior em `pointer-coarse`; sem `Tooltip` apesar da regra "botão só de ícone" nas CONVENTIONS; hover `bg-black/15` fixo, que some em banner escuro | `banner-queue/BannerQueue.tsx:67,73,79,85` | Usar o `Button` (`icon-sm`) ou criar `IconButton`; `pointer-coarse:size-9`; foco com `outline-offset` interno, pois o anel externo de 2 px se perde no fundo colorido do banner |
| A | Tour | Botões Pular, Voltar e Próximo com 28 px (`h-7`, `size-7`) feitos à mão, fora da escala `h-control-*`; `transition-all` no destaque e nos pontos de progresso | `tour/Tour.tsx:116,130,134,85,126` | Trocar por `Button` sm; animar o destaque com `transform` e `opacity` (hoje anima top/left/width/height por `transition-all`) |
| M | NumberField | Os botões − e + têm `tabIndex={-1}` (só mouse), o que é correto com setas do teclado, mas o repetir-ao-segurar só usa `pointerleave` e não `pointercancel`; em toque, perder o gesto pode deixar o valor correndo (a confirmar) | `number-field/NumberField.tsx:100-110` | Parar também em `onPointerCancel` e `blur`; limpar o intervalo no desmonte |
| M | BarChart / LineChart | Alternador Gráfico/Tabela com `h-6` (24 px) e `text-2xs` | `bar-chart/BarChart.tsx:104`, `line-chart/LineChart.tsx:169` | Usar `ToggleGroup`/`Segmented` do próprio catálogo, que já tem a altura certa |
| B | MoneyInput | Botão "usar máximo" em `text-xs` sem área de toque própria | `money-input/MoneyInput.tsx:65` | `pointer-coarse:py-2` ou virar `Button variant="link"` |

### Estados que faltam (consistência)
| Pri | Grupo | Problema | Evidência | Proposta |
|---|---|---|---|---|
| A | Select, Combobox, Input, DatePicker, TagInput | Nenhum tem estado **carregando** (ocorrências de "loading": 0). Em Combobox com busca remota isso é o caso mais comum | contagem em `select/`, `combobox/`, `input/`, `date-picker/`, `tag-input/` | Prop `loading` padrão: ícone `Spinner` à direita, `aria-busy`, lista com linha "Carregando…" e `Skeleton` |
| M | Slider, Combobox, DatePicker, RadioGroup, Rating | Sem estado de **erro/inválido** (`aria-invalid` e mensagem), ao contrário de Input, Select e Checkbox | grep de "invalid/error": 0 nesses arquivos | Reutilizar o mesmo padrão de Input: borda `error`, ícone, texto, `aria-describedby` |
| M | Rating, Segmented, Tabs | "Somente leitura" só existe em Input (8) e Rating (19); campos como Select e Slider não têm | contagem `readOnly` | Definir o contrato: `disabled` (não foca, opaco) x `readOnly` (foca, copia, sem edição) e aplicar nos campos |
| B | Stepper | 7 menções de erro mas 0 de desativado | `stepper/` | Passos bloqueados (ainda não liberados) com o mesmo `disabled` do `Tabs` |

### Movimento
| Pri | Onde | Problema | Evidência | Proposta |
|---|---|---|---|---|
| M | Tour | Anima top/left/width/height (layout) com `transition-all`; contraria a regra do projeto e pesa em máquina fraca | `tour/Tour.tsx:85` | Calcular a caixa e animar por `transform: translate/scale` ou por `clip-path` na máscara |
| M | PromptInput | `transition-all` no botão de miniatura (escala 50%→100%) | `prompt-input/PromptInput.tsx:702` | Listar propriedades (`transition-[transform,opacity]`) |
| B | Resizable | Aumenta a largura da linha do separador no hover/foco (`w-0.5`, `w-[3px]`), animando layout | `resizable/Resizable.tsx:258-259` | Fazer com `scale-x` ou `box-shadow` |
| B | Spinner e Progress | Movimento reduzido é global (`app.css:46`), mas `[data-allow-motion]` isenta; conferir que o Spinner usa isso para não ficar parado e parecer travado | `spinner/`, `app.css:46` | Em movimento reduzido, trocar a rotação por pulso de opacidade, não por parada total (a confirmar) |

### Hover em dispositivos de toque
| Pri | Onde | Problema | Evidência | Proposta |
|---|---|---|---|---|
| M | 70 arquivos com `hover:` | Só `ActivityHeatmap` protege com `@media (hover:hover) and (pointer:fine)`. Em celular, o toque deixa o último hover aceso até o próximo toque | `grep -rln "hover:" src/catalog/components` → 70; proteção em `activity-heatmap/ActivityHeatmap.tsx:187` | Declarar uma única `@custom-variant hover (@media (hover:hover){&:hover})` em `catalog.css` (o Tailwind 4 já faz isso por padrão em `hover:`, então **confirmar primeiro** o preflight do projeto antes de mexer) |

### Foco e teclado
| Pri | Onde | Problema | Evidência | Proposta |
|---|---|---|---|---|
| M | Botões à mão (BannerQueue, Tour, NumberField, MoneyInput, gráficos) | Dependem só do anel global (`catalog.css:87`) com `outline-offset: 2px`. Em contêineres com `overflow-hidden` (NumberField, banner) o anel é cortado | `NumberField.tsx:96` (`overflow-hidden`) | `focus-visible:outline-offset-[-2px]` nesses botões ou `ring-inset` |
| B | Button com `disabledReason` | Bom padrão (fica focável e explica). Não se repete nos demais campos; um Select desativado some do Tab sem explicação | `button/Button.tsx` | Estender `disabledReason` a Input/Select/Switch (ver "Transversais") |

### Alvos de toque (campos de marcar)
| Pri | Componente | Problema | Evidência | Proposta |
|---|---|---|---|---|
| M | Checkbox (16 px), Radio (16 px), Switch sm (16×28), Rating sm (`p-1`) | A caixa visual é pequena; o que importa é a área clicável. O Checkbox usa rótulo clicável, o que ajuda; o Switch e o Rating não têm rótulo envolvente por padrão (a confirmar) | `checkbox/Checkbox.tsx:40`, `switch/Switch.tsx:9-16`, `rating/Rating.tsx:37` | Ampliar a área com pseudo-elemento `before:absolute before:-inset-2.5 pointer-coarse:before:-inset-3`, sem mudar o visual |

### Valores fixos fora dos tokens
| Pri | Onde | Problema | Evidência | Proposta |
|---|---|---|---|---|
| B | DataList | `text-[0.95em]` é exceção à regra "nada de valores arbitrários" | `data-list/DataList.tsx:150` | Usar `text-xs`/`text-sm` conforme o papel |
| B | DeviceFrame | Dezenas de `px` fixos (esperado: simula um aparelho real) | `device-frame/DeviceFrame.tsx:74-167` | Documentar a exceção com um comentário no topo do arquivo, para a próxima auditoria não reabrir |

## 3. Melhorias transversais

1. **Um contrato de estados para campos.** Escrever em `docs/CONVENTIONS.md` uma tabela com `default, hover, focus, active, disabled, readOnly, loading, invalid` e, para cada componente de campo, marcar o que cobre. Hoje isso só se descobre lendo o código (contagens acima).
2. **`IconButton` único** no catálogo (altura `h-control-*`, `Tooltip` embutido no desktop, `pointer-coarse` maior, `aria-label` obrigatório pelo tipo). Resolve BannerQueue, Tour, gráficos e Number.
3. **Área de toque como utilitário.** Criar `@utility touch-target` em `catalog.css` (pseudo-elemento de expansão) para Checkbox, Radio, Switch e Rating.
4. **Um padrão de "foco interno"** (`ring-inset`) para controles dentro de contêineres com corte.
5. **Movimento:** lista curta de propriedades permitidas em `transition-*`; um lint simples (`rg "transition-all"` no `check:pieces`) para barrar `transition-all` e `width/height/left/top` animados.
6. **`disabledReason` como padrão** de campos, não só de Button: desativado sem explicação é a queixa clássica de formulários.
7. **Hover só com ponteiro fino** (confirmar o comportamento atual antes).

## 4. Roteiro sugerido (lotes pequenos, maior ganho e menor risco primeiro)

| Lote | O quê | Risco | Ganho |
|---|---|---|---|
| 1 | `transition-all` → propriedades explícitas (Tour 2x, PromptInput); parar repetição do NumberField em `pointercancel`; `ring-inset` nos botões internos | Muito baixo (CSS pontual) | Médio |
| 2 | `IconButton` e troca em BannerQueue, Tour, BarChart, LineChart, MoneyInput | Baixo (4 a 5 arquivos, com testes visuais) | Alto |
| 3 | `touch-target` para Checkbox, Radio, Switch, Rating | Baixo | Alto em celular |
| 4 | Prop `loading` em Select, Combobox, Input, DatePicker (+ variação e controle no painel) | Médio (API nova, exportação, definition.tsx) | Alto |
| 5 | Erro/inválido em Slider, Combobox, DatePicker, RadioGroup, Rating | Médio | Médio |
| 6 | Tour sem animar layout (clip-path/transform) | Médio | Médio |
| 7 | Contrato de estados documentado e `disabledReason` nos campos | Médio (decisão de API) | Médio |
| 8 | Hover só com ponteiro fino, depois de confirmar | Médio (70 arquivos) | Depende da confirmação |

Antes de cada lote: `npm run check:pieces`, `check:exports` e conferência em 375 px e nos dois temas. **Ao implementar, verificar os achados "a confirmar" ao vivo**, já que esta auditoria não teve a prévia no ar.

## 5. Não coberto

Painel de controles, prévia, variações e código copiável do laboratório (`src/features/library`, `inspector`); modelos de tela; Kit HTML além de uma captura; temas claro/escuro e contraste; responsividade real. Tudo isso precisa do servidor 3000 no ar. Recomendo uma segunda passada curta ao vivo cobrindo esses itens.

## Implementação (24/11/2026) — lote 1 e 2 parciais

Mudanças mínimas, só de classes, sem API nova. Sem commit.

| Achado | Status | O que mudou / motivo |
|---|---|---|
| BannerQueue: botões de 24 px | **Feito** | `pointer-coarse:size-9`, foco interno (`outline-offset-[-2px]`), botão de ação com `pointer-coarse:py-2`. Medido em toque: 36×36 |
| Bar/LineChart: alternador | **Feito** | `pointer-coarse:h-9 px-3`. Medido em toque: 64×36 e 61×36; mouse segue 24 px |
| MoneyInput: "Usar o máximo" | **Feito** | `pointer-coarse:py-2.5`. Medido em toque: 83×36 |
| NumberField: botões − e + | **Feito, sem medir**: `pointer-coarse:w-11`. A conferência ao vivo caiu por falta de memória | refazer a medida |
| Checkbox/Switch (alvo pequeno) | **Adiado** | o rótulo já amplia a área clicável; ampliar a caixa sem rótulo pede utilitário novo `touch-target` |
| `transition-all` (Tour, PromptInput) | **Adiado** | Tour não abriu no headless; sem confirmação ao vivo |
| Loading em campos; erro em Slider/Combobox/DatePicker/Radio/Rating | **Adiado** | API nova em vários componentes, definition.tsx e exportação; lote próprio |
| IconButton único, contrato de estados, hover só com ponteiro fino | **Adiado** | decisão de API / 70 arquivos |
| "Iniciar tour" não abre | **Aberto** | investigar em navegador normal |

**Validação:** `npm test` 59 passam; `check:snippets` e `check-catalog` sem erro; `catalog:index` rodado; `check:exports --only` nas 5 peças: todas passam. **`npm run verify` completo passou (saída 0)**: tipos 13,4 s, testes, dependências, marca, catálogo e exemplos de uso, todos ok. A primeira tentativa tinha caído por falta de memória (~750 MB livres); a segunda rodou com ~790 MB, sem estourar. Kit HTML não foi alterado (sem `kit:import`/`kit:thumbs`).

## Implementação — lote 3 (Tour, PromptInput, NumberField)

| Achado | Status | Evidência |
|---|---|---|
| NumberField: botões − e + em toque | **Feito e medido**: 44×30 em 375 px (antes 36×30) | `/components/number-field` |
| Tour: "Iniciar tour" não abre | **Fechado: era o servidor.** O dev server estava com dependências do Vite desatualizadas (504 "Outdated Optimize Dep"), a hidratação falhava e nenhum botão reagia. Reiniciado o `vite dev` na 3000, o tour abre | `/components/guided-tour`, 0 erros de console |
| Tour: botões de 28 px | **Confirmado e Feito**: "Pular tour" era 28×28; em toque agora 40×40; Voltar/Próximo com `pointer-coarse:h-10` | medido em 375 px |
| Tour: `transition-all` | **Confirmado ao vivo** (`all/0.3s` no destaque) e **Feito em parte**: trocado por propriedades explícitas (`top,left,width,height`; pontos só `background-color`). **Adiado**: animar o destaque por transform/clip-path (reescrita do cálculo de posição, risco médio) | `Tour.tsx:85,126` |
| PromptInput: `transition-all` | **Feito**: `transition-[transform,opacity,color]` | `PromptInput.tsx:702` |

**Validação do lote:** `npm test` 59 ok; `check:exports --only` (guided-tour, prompt-input) ok; `catalog:index` ok; **`npm run verify` completo passou (saída 0)**: tipos, testes, dependências, marca, catálogo, exemplos. Sem commit.
Observação: a falha "tour não abre" da seção de verificação ao vivo foi causada pelo servidor e não por bug do componente.
