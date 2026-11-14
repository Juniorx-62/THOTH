# Estratégia de integração

Como o conteúdo das três fontes deve entrar no THOTH sem violar as regras do projeto:
- as fontes continuam independentes;
- o THOTH não ganha dependência obrigatória delas;
- nenhum segredo é copiado;
- a licença é verificada antes de qualquer cópia.

## 1. Restrição que decide quase tudo: licença

| Fonte | Licença | Pode copiar código literal? |
|---|---|---|
| Orthos UI | nenhum arquivo de licença (todos os direitos reservados ao titular) | só com autorização explícita do titular |
| 4Selet V2 | nenhum arquivo; o `"MIT"` do `composer.json` é herança do esqueleto Laravel | só com autorização explícita do titular |
| 4Squad | nenhum; `"private": true` | só com autorização explícita do titular |

Os três repositórios pertencem ao próprio usuário. Mesmo assim, a regra 10 ("não introduza código de terceiros sem avaliar sua licença e permissões") e a orientação da missão ("quando não for possível confirmar a permissão de cópia, utilize a referência para reconstrução independente ou registre a restrição") pedem duas coisas:

1. **Por padrão, reconstrução independente** (estratégia B). Nenhuma linha é copiada; a fonte serve de especificação visual e de comportamento.
2. **Cópia literal só depois de uma autorização registrada.** Um campo `license` na metadata de cada item guarda isso (ver §4), e a Fase 2 pede essa decisão explicitamente ao usuário.

Os ativos de terceiros dentro das fontes ficam fora em qualquer cenário:
- fotos Unsplash e vídeo Pexels;
- vídeos de guia;
- fontes Inter, Sora e Instrument Serif (o THOTH já tem Geist).

## 2. As quatro estratégias

### A. Importação ou adaptação direta

Copiar o arquivo-fonte e adaptá-lo (tokens, ícones, idioma).

| Prós | Contras |
|---|---|
| mais rápido para peças já em React | **bloqueado pela licença** até haver autorização |
| fidelidade total ao original | o 4Squad depende de Radix em ~17 peças, e o THOTH não usa Radix (regra: sem dependência nova sem justificativa) |
| | o Orthos e o 4Selet não são React; não há o que importar diretamente |
| | traz convenções alheias: props em português, BEM `b-*`, hex fixos |

**Aplicável a:** pouquíssimos casos. São peças do 4Squad sem Radix e sem `lib/`: Graficos, CalendarioMes, LinhaDoTempo, `.b-tabela`, Avatar e Conversa. Mesmo nesses casos, só com autorização e com tradução de API e tokens. Na prática, o resultado é quase uma reescrita.

### B. Reprodução nativa (recomendada como padrão)

Reconstruir a peça em React 19 + Tailwind 4 + tokens THOTH + Motion, seguindo o padrão `defineComponent` do catálogo, com a fonte como referência registrada no campo `reference`.

| Prós | Contras |
|---|---|
| sem risco de licença (reconstrução independente) | é o maior trabalho por item |
| identidade THOTH preservada (Stylus Theta, tokens, escuro por padrão) | exige estudar a fonte peça a peça |
| entra no Playground, nos controles, na busca, nos favoritos e no código copiável | |
| corrige as dívidas das fontes: a11y do 4Selet, Radix do 4Squad, CSS global do Orthos | |
| nenhum vínculo com os diretórios originais | |

**Aplicável a:** todos os componentes, composições, layouts e animações selecionados em [component-inventory.md](component-inventory.md) e [screen-inventory.md](screen-inventory.md).

### C. Incorporação isolada (iframe / sandbox)

Executar a peça original numa sandbox, como o Code Playground já faz com `sandbox="allow-scripts allow-modals"` e sem `allow-same-origin`.

| Prós | Contras |
|---|---|
| fidelidade de 100% ao comportamento original | exige **cópia estática** dos arquivos da fonte dentro do THOTH (ler o diretório original em tempo de execução violaria a regra de independência), e portanto autorização de licença |
| CSS e JS da fonte não vazam para o THOTH | o tema do THOTH não alcança o conteúdo do iframe, a não ser por `postMessage` |
| útil para o Orthos, que é HTML + CSS + JS puro e já roda estático | sem controles de props, sem código React copiável |
| | peso: `orthos.css` + `orthos.js` ≈ 443 KB |
| | inviável para o 4Selet (Blade e servidor) e para o 4Squad (exige API) |

**Aplicável a:** só o Orthos, só como "espécime vivo" de referência. Os melhores candidatos são as peças de movimento e mídia que seriam caras de reconstruir: halftone, coverflow, esfera 3D, editor com IA e player de vídeo. Só com autorização de cópia.

### D. Referência em tela cheia

Ficha de referência com capturas, origem, padrões de UX anotados, componentes envolvidos e um link para a recomposição B, quando existir.

| Prós | Contras |
|---|---|
| zero código copiado; funciona para telas que não rodam (4Selet, 4Squad) | não é interativa (só imagens) |
| reaproveita o módulo **Inspiration Board** já existente (referências com imagem, tags e notas) | as capturas do 4Selet e do 4Squad dependem de um ambiente descartável (ver [screen-inventory.md §4](screen-inventory.md#4-limitação-das-capturas)) |
| documenta o "porquê" de cada padrão | |

**Aplicável a:** telas completas (as 29 do inventário) e os 4 modelos do Orthos, como etapa anterior ou complementar à recomposição B.

### Comparação

| Critério | A | B | C | D |
|---|---|---|---|---|
| Risco de licença | alto | **nenhum** | alto | **nenhum** |
| Independência dos diretórios de origem | sim (cópia) | **sim** | sim (cópia estática) | **sim** |
| Identidade visual THOTH | parcial | **total** | nenhuma | n/a |
| Interatividade | total | **total** | total | nenhuma |
| Entra no Playground e nos controles | sim | **sim** | não | não |
| Fidelidade ao original | total | alta | **total** | visual |
| Esforço por item | médio | alto | baixo* | **baixo** |
| Fontes onde é viável | 4Squad | **todas** | só Orthos | **todas** |

\* baixo por item, depois de montada a infraestrutura do iframe.

**Decisão recomendada:**
- **B** como padrão para tudo que entra no catálogo;
- **D** para telas completas e como registro de origem;
- **C** opcional, restrita ao Orthos e condicionada à autorização;
- **A** não recomendada.

## 3. Onde o conteúdo entra: módulos existentes ou Reference Library separada?

| Opção | Descrição | Avaliação |
|---|---|---|
| **1. Só integrar** | componentes reconstruídos entram em `/components`, animações em `/animations`, telas em `/layouts`; a origem fica no campo `reference` | simples; mas a origem fica invisível e não há onde guardar as fichas D |
| **2. Biblioteca separada** | novo módulo `/references` com tudo das três fontes, à parte do catálogo | duplica busca, favoritos e playground; cria um "segundo THOTH"; os componentes não ganham controles |
| **3. Híbrido (recomendado)** | o conteúdo **reconstruído** entra nos módulos existentes (biblioteca, animações, layouts), com metadata de origem. Um módulo leve **Sources** (`/sources`) mostra cada fonte, suas fichas de tela (D), o mapa de cobertura (o que já foi trazido e o que falta), licenças e decisões. A busca global e os filtros ganham a faceta "Origem". | mantém um único catálogo; a origem fica rastreável; as fichas D têm casa; não acopla o THOTH aos diretórios |

A opção 3 reaproveita a infraestrutura:
- a faceta de origem entra em `search-index.ts`;
- as fichas D seguem o mesmo modelo de dados das referências do Inspiration Board;
- os filtros por origem entram em `/components` e `/layouts`.

## 4. Metadata de origem (`ReferenceMetadata`)

Proposta de tipo (Fase 2), opcional em `ComponentDefinition`, `AnimationDefinition` e `LayoutDefinition`:

```ts
/** Where a catalogue entry was derived from. Never a runtime dependency. */
export interface SourceOrigin {
  /** Stable id of the source project. */
  source: 'orthos' | '4selet-v2' | '4squad'
  /** Name of the piece in the source (as the source calls it). */
  sourceName: string
  /** Path inside the source repo, informational only — never read at runtime. */
  sourcePath?: string
  /** Source commit/version the analysis was based on. */
  sourceRevision?: string
  strategy: 'adapted' | 'reproduced' | 'embedded' | 'reference'
  /** What was kept, changed or dropped (tokens, a11y fixes, Radix removed…). */
  adaptations?: string[]
  /** Copy permission at the time of integration. */
  license: {
    status: 'owner-authorized' | 'independent-rebuild' | 'third-party'
    spdx?: string          // e.g. 'MIT' for Hugeicons paths
    note?: string
  }
  analyzedAt: string // ISO date
}
```

E um registro estático das fontes em `src/catalog/sources.ts`, com dados declarados e nenhuma leitura de disco:

```ts
export interface SourceProject {
  id: SourceOrigin['source']
  name: string
  kind: 'component-library' | 'product'
  stack: string[]
  license: string            // e.g. 'Sem licença — titular: autor do THOTH'
  runnable: 'static' | 'needs-backend'
  docs: string               // link to docs/reference-ecosystem/*.md
}
```

**Garantia de independência:**
- `sourcePath` e `sourceRevision` são texto informativo.
- Nenhum código do THOTH abre, importa ou observa os diretórios de origem.
- Se as três pastas forem renomeadas, movidas ou apagadas, o THOTH continua compilando e funcionando igual.

## 5. Isolamento técnico (se a estratégia C for aprovada)

- Os arquivos do Orthos são copiados uma vez para `public/sources/orthos/<versão>/` (estáticos, versionados), **com autorização registrada**. Nunca há um link para `Downloads/`.
- O iframe usa `sandbox="allow-scripts"`, sem `allow-same-origin`, sem `allow-top-navigation` e sem `allow-forms`.
- O tema é enviado por `postMessage` (`{type:'theme', value}`); o iframe valida a origem antes de aplicar `data-theme`.
- O CSS da fonte nunca é importado no documento do THOTH. A regra global de movimento reduzido do Orthos (`!important` em `.ac *`) quebraria o Animation Lab.
- CSP do iframe sem rede externa (o Orthos não usa nenhuma).

## 6. Mapeamento de tokens

| Papel | THOTH | Orthos | 4Selet V2 | 4Squad |
|---|---|---|---|---|
| fundo | `--color-background` | `--ac-bg` | `--background` | `--b-fundo` |
| superfície | `--color-surface` | `--ac-surface` | `--card` | `--b-superficie` |
| superfície 2 | `--color-surface-elevated` | `--ac-surface-2` | `--tertiary` (casca) | `--b-camada` |
| muted | `--color-muted` | `--ac-surface-3` | `--muted` | `--b-hover` |
| borda | `--color-border` / `-strong` | `--ac-border` / `-strong` | `--border` / `--input` | `--b-borda` / `-forte` |
| texto | `--color-fg` / `-muted` / `-subtle` | `--ac-text` / `-2` / `-3` | `--foreground` / `--muted-foreground` | `--b-texto` / `-2` / `-3` |
| primária | `--color-primary` | `--ac-accent` | `--primary` | `--b-destaque` |
| foco | `--color-ring` | `--ac-ring` | `--ring` | `--b-foco` |
| estados | `--color-success` / `-warning` / `-error` / `-info` | `--ac-success` / `-warning` / `-danger` | `--destructive` (+ tons do badge) | `--b-ok` / `-atencao` / `-erro` / `-info` |

Os valores das fontes **não** são importados. Cada peça reconstruída usa apenas os tokens THOTH, e a identidade continua a do THOTH.
