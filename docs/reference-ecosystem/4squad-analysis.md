# 4Squad — análise como fonte de referência

> Fase 1 · somente leitura. Nenhum arquivo do 4Squad foi criado, alterado ou executado.
> Nenhum `.env`, credencial, nome de cliente ou dado pessoal foi lido para este documento.

| Campo | Valor |
|---|---|
| Caminho de origem | `C:\Users\4Selet\www\4squad` (monorepo) |
| Parte relevante | `frontend/` (as demais — `radar-api/`, `publicador/`, `infra/` — são backend/infra) |
| Natureza | Produto SaaS privado (`"private": true`, sem `LICENSE`, sem campo `license`) |
| Stack do frontend | React 19.2 · TanStack Start/Router 1.168+ · Tailwind 4.2 · Radix (4 pacotes) · Hugeicons · motion 12 (só 1 peça) · Vite 8 · bun |
| Pode rodar localmente sem alterar o repo? | **Não.** Sem `node_modules`; a vitrine `/base` responde 404 sem sessão de equipe (exige API + Docker). |
| Fonte de verdade da biblioteca | `frontend/src/components/base/` + vitrine `frontend/src/routes/base.tsx` + catálogo `.claude/skills/frontend/reference/componentes.md` |
| Proximidade com o THOTH | **A maior das três fontes**: mesma stack-base, mesma filosofia de "base própria sem biblioteca de UI". |

---

## 1. Resumo técnico

### Organização

- `src/routes/` — rotas finas (endereço, moldura e escolha da tela).
- `src/components/base/` — ~50 `.tsx/.ts` + ~20 `.css`, exportados por `index.ts`. **É a biblioteca reutilizável.**
- `src/components/squad/` (app do criador), `console/` (painel administrativo), `acesso/` (entrar, confirmar senha, aparelhos, página legal).
- `src/lib/` — clientes de API e ganchos (`http`, `api`, `portal`, `preferencias`, `rascunho`, `parametros`, `acessos`, `papeis`, `tours`, `aparencia`, `problemas`, `aoSair`).

### Estilo e tokens

- `styles.css`: `@import "tailwindcss" source(none)`, `@source "../src"`, `@theme inline`. Não há `tailwind.config`.
- Tokens `--b-*` em `components/base/base.css`, com tema claro em `:root, [data-tema="claro"]` e escuro em `[data-tema="escuro"]`:
  - superfícies: `--b-fundo`, `--b-camada`, `--b-superficie`, `--b-hover`;
  - texto: `--b-texto`, `--b-texto-2`, `--b-texto-3`;
  - bordas: `--b-borda` (áreas) e `--b-borda-forte` (controles);
  - ação e destaque: `--b-primario` e o destaque teal `--b-destaque*` / `--b-foco`;
  - estados: `--b-ok`, `--b-atencao`, `--b-erro`, `--b-info`, `--b-neutro`, cada um com `-fundo`;
  - domínio: `--b-aprovar`, `--b-agendado`… (específicos do produto);
  - grupos: `--b-menu-*`, `--b-aviso-*`, `--b-grafico-*`;
  - raio e sombra: raio de 8px e 12px; sombras com anel derivado do token de borda.
- Ponte para o Tailwind: `--color-b-*`, com escala de texto `apoio` 13, `corpo` 15, `secao` 20 e `pagina` 30.
- Temas e paletas:
  - tema no `data-tema` do `<html>`, aplicado antes da pintura;
  - `data-paleta` é a paleta do sistema e só troca os neutros;
  - `data-esquema` tem 7 esquemas de cor, usados só na vitrine.
- Fontes: Inter e Sora (só no logo), ambas OFL e auto-hospedadas.
- Nomenclatura: tudo em português (`Botao`, `aoTrocar`, `rotulo`, `carregando`). As classes seguem BEM `b-peca__parte--variacao`, e o estado vai em `data-*`.
- Ícones: Hugeicons, sempre via `<Icone icone={…} />`.

### Comportamento

- **Dados:** `useState` + `useEffect` sobre `lib/http.ts`. O TanStack Query está instalado, mas nenhuma tela usa.
- **Formulários:** sem biblioteca.
  - Botão nunca `disabled`: o clique diz o que falta.
  - Rascunho de formulário longo no servidor; janela de cadastro guardada por 15 minutos.
  - Aviso antes de sair com mudanças não salvas.
- **Estado:** nenhum global.
  - Filtros, busca, página e aba ficam no endereço.
  - Preferências ficam no servidor, com cópia local.

### Vitrine `/base`

`frontend/src/routes/base.tsx`, com 1.041 linhas e ~40 seções, mostra cada peça em uso, nos dois temas e com dados fictícios. É a melhor porta de entrada para estudar as peças, mas só abre com sessão de equipe.

---

## 2. Componentes reutilizáveis (`components/base`)

Legenda:
- **Compat.** = esforço de levar a peça ao THOTH. Alta = cópia e adaptação de tokens; média = refazer a mecânica; baixa = acoplada ao domínio.
- **Rx** = depende de Radix, que o THOTH não usa.

| Peça | Arquivo | Categoria | O que é | Variantes / estados | Deps | Compat. | Equivalente atual no THOTH |
|---|---|---|---|---|---|---|---|
| Botao / BotaoLink / BotaoIcone / BotaoArquivo | Botao.tsx | Ação | botão com `carregando`, `motivo` (cadeado + "Falta:"), nunca `disabled` | primario, contorno, secundario, fantasma, perigo, remover, link · p/m/g | — | alta | `button` (variar com o padrão "motivo") |
| CampoTexto / CampoArea / CampoSenha / CampoBusca | Campos.tsx | Formulário | rótulo, ajuda e erro ligados por aria | erro, obrigatório, senha com olho | — | alta | `text-field` |
| CampoSelecao | Campos.tsx | Formulário | select estilizado com grupos | — | **Rx** | média | `select` |
| Marcador / EscolhaCartoes / SeletorCor | Campos.tsx, Extras.tsx | Formulário | checkbox animado, rádio em cartões, cores em bolinhas | colunas, desligada | — | alta | `checkbox`, `radio-group` (cartões: novo) |
| PuxadorAltura | Campos.tsx | Formulário | alça para redimensionar textarea | — | — | alta | novo |
| CampoDataHora / FiltroPeriodo | Periodo.tsx | Formulário / filtro | calendário próprio, intervalo de datas | dias, intervalo | **Rx** popover | média | novo (data / intervalo) |
| SeletorPessoas | SeletorPessoas.tsx | Formulário | multiseleção de pessoas com avatar | um, vários | **Rx** popover | média | `combobox` (multi: novo) |
| CampoCodigo | CampoCodigo.tsx | Formulário | código de 6 dígitos | sucesso | input-otp + motion 12 | média | `otp-input` |
| CampoCopiavel | CampoCopiavel.tsx | Formulário | campo de leitura com "Copiar" | copiado | — | alta | `copy-button` (campo: novo) |
| AreaEnvio / SeletorArquivos / RecorteFoto | vários | Mídia | soltar arquivo, biblioteca de arquivos, recorte 512×512 | arrastando, erro | via Janela (**Rx**) | alta / média | novo |
| Cartao / CartaoNumero | Exibicao.tsx | Exibição / dashboard | cartão em 2 camadas; KPI com variação e minigráfico | simples, link | — | alta | `card` (KPI com sparkline: novo) |
| Selo / Aviso | Exibicao.tsx | Feedback | etiqueta de estado; aviso dentro da tela | tons ok/atenção/erro/info | — | alta | badge? (não há), alerta inline: novo |
| CabecalhoPagina / SoLeitura | Exibicao.tsx | Layout | título, apoio, ações e trilha | só leitura | — | alta | `PageHeader` interno (não catalogado) |
| Vazio / SemValor / Esqueletos / Sincronizando | Exibicao.tsx, Esqueletos.tsx | Estados | vazio com ação, valor ausente com motivo, skeleton com a forma real | brilho, pulso, parado | — | alta | `empty-state`, `skeleton` |
| Carregando / EsperaDaArea / EsperaLonga | Carregando.tsx | Estados | esperas por escala; a da área só aparece depois de 250ms | pontos, símbolo, tela | — | alta | `spinner`, `progress` |
| Trilha / Paginacao / VerMais | Navegar.tsx | Navegação | breadcrumb, paginação, "ver mais" | — | — | alta | `breadcrumbs-pagination` |
| Abas / Segmentado | Navegacao.tsx | Navegação | abas com contador e rolagem lateral; controle segmentado | — | — | alta | `tabs` (segmentado: novo) |
| MenuLateral / GavetaMenu / BarraTopo | Navegacao.tsx, Topo.tsx | Layout admin | menu recolhível (270 ↔ 54px) que abre por cima ao passar o mouse; gaveta abaixo de 900px | aberta, recolhida | **Rx** (gaveta, dropdown) | média | layouts `Dashboard` / `AdminTable` (shell) |
| PainelFlutuante / BalaoPrevia | Navegar.tsx, BalaoPrevia.tsx | Overlay | popover com campos (vira janela no celular); hovercard | — | **Rx** popover | média | `popover`, `tooltip` |
| MenuAcoes / FiltroMenu / FiltroNumeros | Navegar.tsx, FiltroNumeros.tsx | Ação / filtro | menu "…" com confirmação de perigo; filtro com contagem; KPIs que filtram a lista | — | **Rx** dropdown (os 2 primeiros) | média / alta | `dropdown-menu` |
| PaletaComandos | PaletaComandos.tsx | Navegação | Ctrl+K com grupos e leitura preguiçosa | — | **Rx** dialog | média | `CommandPalette` interno (não catalogado) |
| Janela / Confirmar / JanelaPassos | Janela.tsx, JanelaPassos.tsx | Modal | modal "seguro" (clique fora não fecha depois de editar; a janela pulsa); confirmação assíncrona; wizard em passos | grande, perigo, carregando | **Rx** dialog | média | `dialog` (confirmar e wizard: novos) |
| PainelLateral | PainelLateral.tsx | Painel lateral | inline (sem véu) ou offcanvas; vira folha de baixo no celular; setas anterior/próximo | inline, offcanvas | **Rx** dialog | média | `drawer` |
| AvisosRapidos | AvisosRapidos.tsx | Feedback | toast escuro com aria-live | ok, erro | — | alta | `toast` |
| FaixasTopo | Faixas.tsx | Feedback | banners da conta em fila | 8 tons | — | alta | novo |
| PaginaErro | Erro.tsx | Estados | 404/403/401/500/503/offline/versão | embutida, tentar de novo | `lib/http` | média | novo |
| Tour / ConviteTour / PainelPassos / PassoAPasso | Tour.tsx, PainelPassos.tsx, PassoAPasso.tsx | Orientação | tour com alvos; convite; checklist de primeiros passos | — | **Rx** popover (Tour) | média | novo |
| LinhaDoTempo / ListaLogs | LinhaDoTempo.tsx, Logs.tsx | Exibição / auditoria | andamento em passos; histórico em frases com detalhe JSON | feito/agora/depois/problema | — | alta | novo |
| Graficos (área, colunas, horas, empilhada, horizontais, meta, legenda) | Graficos.tsx | Dashboard | SVG próprio no tamanho real, com alternativa "Ver tabela" | vazio | — | alta | `line-chart`, `bar-chart` |
| CalendarioMes | CalendarioMes.tsx | Agenda | mês em grade com pílulas e arrastar e soltar | arrasto | — | alta | novo |
| Conversa / Balao | Conversa.tsx | Mensagens | chat com `role="log"`, 7 variantes de balão | — | — | alta | novo |
| Avatar / PilhaAvatares | Extras.tsx | Pessoas | iniciais, foto, pilha com "+N" | — | — | alta | novo |
| `.b-tabela` (só CSS) | tabela.css | Tabela | `table-layout: fixed`, ações em vagas fixas, vira cartões abaixo de 1280px | `--3acoes` | — | alta | `data-table` |
| Celular / Navegador (molduras) | vários | Prévia | molduras de aparelho para prévias | — | — | média | — (útil ao `LayoutFrame`) |
| BotaoGerar, JanelaPrevia, TelaStory, TrocaDeAcesso, DiaVazio | vários | Domínio | peças do Instagram e da IA do produto | — | — | **baixa** | não importar |

---

## 3. Telas e composições de referência

| Tela | Arquivo | Tipo | Padrões de UX notáveis |
|---|---|---|---|
| Moldura do console | `console/Moldura.tsx` | Layout admin | menu recolhível com hover; itens filtrados por funcionalidade e nível; esqueleto do grupo com a contagem lembrada; Ctrl+K; áreas carregadas sob demanda |
| Início do console | `console/Inicio.tsx` | Dashboard | saudação com período; fila "Esperando você"; comparação com o período anterior |
| Equipe (usuários) | `console/Usuarios.tsx` | Gestão de usuários | tabela com ações em vagas fixas que vira cartão; janela de novo usuário com rascunho; consequência escrita em cada confirmação; reautenticação (428) |
| Permissões da pessoa | `console/PermissoesPessoa.tsx` | Permissões | árvore com recuo (marcar o filho marca o pai e vice-versa); exceções por pessoa; trava com motivo; "Voltar ao papel" |
| Papéis | `console/Papeis.tsx` | Permissões | acordeão com um aberto por vez; resumo "N de M permissões"; papel travado |
| Contas / Funcionalidades | `console/Contas.tsx`, `Funcionalidades.tsx` | Multi-tenant | interruptores por conta organizados como o menu; "Sempre ligado" travado com motivo |
| Criadores (lista, ficha e novo) | `console/criadores/*` | CRUD | wizard que volta ao passo do campo recusado pela API; histórico em frases |
| Aprovações + Agenda | `console/PainelConta.tsx` | Fluxo de aprovação | painel lateral reservado; "Aprovar e próximo"; atalhos A e R; devolver com nota |
| Agenda do app | `squad/agenda.tsx` | Agenda | calendário com arrastar e soltar; bandeja "sem dia ainda" |
| Configurações | `squad/conta.tsx`, `console/Aparencia.tsx` | Configurações | grade de cartões de ajuste; edição curta em popover; aparência gravada na hora |
| Minha marca | `squad/marca.tsx` | Formulário longo | rascunho recuperado; rodapé de salvar com estado; prévia presa a partir de 880px |
| Configurar | `squad/configurar.tsx` | Onboarding | Voltar, Pular, Terminar depois; "Sair sem salvar?" |
| Privacidade (LGPD) | `console/Privacidade.tsx` | Admin de dados | concluir exige digitar EXCLUIR e senha recente |
| Entrar | `acesso/Entrar.tsx` | Autenticação | sempre no claro; código alternativo ao link |
| Página legal | `acesso/PaginaLegal.tsx` | Conteúdo | sumário preso; seção atual marcada; funciona sem JS |

**Captura visual:** não foi possível sem alterar o repositório (instalar dependências) e sem subir a API.
- A regressão visual (`infra/regressao-visual/`, Playwright em 8 larguras: 1920, 1440, 1366, 1280, 1024, 768, 390 e 360) guarda as imagens **no servidor**, não no repositório.
- Os 117 PNGs do repositório são ícones e assets, não capturas.
- As telas acima estão documentadas a partir do código. A reprodução visual (estratégia B) é o caminho para tê-las no THOTH.

---

## 4. Padrões transversais que valem levar ao THOTH

1. **Hierarquia fixa de feedback:**
   - conta inteira: `FaixasTopo`;
   - parte da tela: `Aviso`;
   - estado: `Selo`;
   - sucesso: aviso rápido;
   - erro após um clique: `alertar`;
   - ação destrutiva: `Confirmar`.
2. **Quatro estados obrigatórios**: carregando, vazio, erro e com dados.
   - Falha nunca vira lista vazia.
   - Com dados à vista, o erro aparece como aviso compacto.
   - A espera da área só aparece depois de 250ms.
3. **Botão que explica**: em vez de `disabled`, o clique diz o que falta (`motivo` / `aoFaltar`).
4. **Janela segura**: depois de editar, o clique fora não fecha; a janela pulsa.
5. **Toque**:
   - alvo de 44px por `::after` em `pointer: coarse`;
   - gaveta que fecha puxando;
   - `svh` para alturas;
   - menus que só abrem no toque completo.
6. **Responsividade**:
   - cortes 899 / 1279 / 1023 / 599 / 479;
   - container queries;
   - `minmax(0,1fr)`;
   - tabela vira cartões abaixo de 1280px.
7. **Regressão visual em 8 larguras**, com estados interativos capturados (menu recolhido, gaveta, janelas, erro, carregando). É um bom modelo para os testes do próprio THOTH.
8. **Movimento contido**: no máximo um destaque animado por área, sempre respeitando `prefers-reduced-motion`.

---

## 5. Compatibilidade com o THOTH

| Aspecto | 4Squad | THOTH | Adaptação |
|---|---|---|---|
| Framework / roteador | React 19 + TanStack Start | igual | nenhuma |
| Tailwind | 4.2, `@theme inline`, `--color-b-*` | 4, `@theme`, `--color-*` | renomear tokens (`b-superficie` → `surface`, `b-texto-3` → `fg-subtle` etc.) |
| Overlays | Radix (~17 peças) | `<dialog>` nativo + Motion | reescrever a mecânica; aproveitar o desenho e a regra de UX |
| Animação | CSS + motion 12 em 1 peça | Motion 14 + CSS | conferir a API no `CampoCodigo` |
| Ícones | Hugeicons | Lucide | trocar os ícones (mapeamento manual) |
| Idioma da API | português (`aoTrocar`, `rotulo`) | inglês (`onChange`, `label`) | traduzir as props |
| Dados | `useEffect` + `lib/http` | local-first (stores) | descartar a camada de pedidos; manter o modelo de 4 estados |

---

## 6. Licença e restrições

- **Código:** proprietário e privado. Não há `LICENSE` nem campo `license`. Reaproveitar depende de autorização do titular.
  - O usuário é o titular dos três projetos, mas isso precisa estar registrado na decisão da Fase 2.
  - Até lá, o caminho padrão é a **reconstrução independente** (estratégia B), não a cópia literal.
- **Fontes:** Inter e Sora são OFL. O THOTH já usa Geist, então não há por que importá-las.
- **Hugeicons free:** a licença não foi verificada neste repositório. O THOTH usa Lucide (ISC).
- **LGPD:** as telas de produto exibem dados pessoais quando rodam com a API. Copiar o **código e o desenho** não leva dados.
  - Não importar: imagens da regressão visual, prints de produção, textos legais, vídeos de guia (`public/guias`) e fotos de `public/entrar`.
  - Os exemplos no THOTH usam só dados fictícios.

---

## 7. Riscos de reaproveitamento

1. **Sessão, papéis e funcionalidades** (`temFuncionalidade`, `nivelDe`, `SoLeitura`, reautenticação 428): copiar o **padrão**, nunca o contrato da API.
2. **Peças com acoplamento a `lib/`:** `Erro.tsx`, `Marca.tsx`, `Preferencias.tsx`. As demais peças da base são independentes.
3. **Textos de negócio dentro das peças** ("Pede o papel Administrador", contato de suporte): revisar cada string.
4. **Débito visual** que não deve servir de modelo:
   - classes antigas no estilo shadcn;
   - `console/agente/` e `console/geracao/`, vindos de código compilado.
5. **`base.css` com 1.839 linhas**: copiar por peça, extraindo só as regras `b-<peca>`.

**Recomendação:** o 4Squad é a melhor fonte para padrões administrativos (moldura, usuários, permissões, aprovações, configurações) e para a disciplina de estados e feedback. Estratégia dominante: **B, reprodução nativa** em React + tokens THOTH, com a vitrine `/base` como especificação. Ver [integration-strategy.md](integration-strategy.md).
