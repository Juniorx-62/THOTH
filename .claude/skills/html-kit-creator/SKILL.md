---
name: html-kit-creator
description: Cria ou altera peças do Kit HTML do THOTH, a biblioteca Orthos UI em HTML semântico, CSS com tokens --ac-* e JavaScript puro ativado por data-ac e Orthos.init, e as integra ao laboratório - autoria no projeto Orthos UI, importação com kit:import, miniaturas nos dois temas, prévia isolada em iframe, temas, movimento reduzido, metadados, equivalente React e exportação HTML. Use quando pedirem um componente ou uma tela em HTML, CSS e JS puro (sem React), um item novo ou uma correção no Kit HTML, a versão HTML de um componente React do THOTH, ou para atualizar o Kit com uma versão nova do Orthos UI.
argument-hint: "[componente HTML ou id do Kit]"
---

# Criar ou alterar uma peça do Kit HTML

O Kit HTML **não é escrito dentro do THOTH**: ele é importado da biblioteca Orthos UI, um repositório à parte. Uma peça nova ou uma correção nasce no Orthos UI, segue as regras de lá e só depois entra no THOTH pelo importador. Leia também `.claude/skills/thoth-standards/SKILL.md` (mapa e regras gerais).

## Arquivos que nunca se editam à mão no THOTH

`public/kit/orthos.css`, `public/kit/orthos.js`, `public/kit/assets/**`, `src/catalog/kit/items.json`, `src/catalog/kit/data/*.json` (o importador apaga e recria a pasta), `public/kit/thumbs/*` e `src/catalog/kit/thumb-frames.json`. Uma edição manual some no próximo `kit:import`. Ajustes que são só do THOTH (HTML da demo do player, miniaturas de fotos em 2×) moram em `scripts/import-orthos.mjs`. O do player reescreve código e para a importação com erro se a origem mudar; o das miniaturas só evita sobrescrever arquivos. O foco dos diálogos no toque (`quietFocus`) é do Orthos UI: a importação para se o `orthos.js` de origem não o tiver. Ajuste novo que reescreva código segue o padrão da checagem e precisa de aprovação.

## Onde fica o Orthos UI

Um projeto separado, com git, documentação, testes e publicação próprios. Nesta máquina, a cópia em uso é `C:\wamp64\www\Orthos-UI` (pode existir outra cópia, mais antiga, na pasta do usuário: não use essa). Nesta skill, caminhos com o prefixo `orthos:` são relativos a essa pasta; os demais são do THOTH. Antes de trabalhar:

1. Confirme com o usuário a pasta de origem e que ele quer a mudança no Orthos UI (é outro repositório, com commits e deploy próprios).
2. Confira que a pasta tem `orthos:src/orthos.css` (o importador recusa sem ele) e veja `git -C <pasta> log --oneline -3`.
3. Leia lá `orthos:docs/criando-componentes.md` (passo a passo e lista de conferência), `orthos:docs/convencoes.md`, `orthos:docs/arquitetura.md` e `orthos:docs/design-system.md`. Eles são a fonte de verdade do Orthos UI; o resumo prático está em [references/orthos-authoring.md](references/orthos-authoring.md).

## 1. Procure o que já existe

- No Kit: `rg -i "<termo>" src/catalog/kit/items.json` (campos `name`, `aka`, `description`, `keywords`) e os grupos em `kitGroups` (`src/catalog/kit/index.ts`).
- Equivalente React: `componentToKit` e `layoutToKit` em `src/features/export/counterparts.ts`. Se o pedido é "a versão HTML do componente X", leia o componente React e as notas de acessibilidade dele: a peça HTML implementa o mesmo padrão com o visual e os nomes de opção do Orthos UI.
- Se já existe uma peça parecida, amplie-a mantendo a API pública (o Orthos UI nunca removeu uma API pública).

## 2. Escolha a forma (regra do Orthos UI)

| A peça… | Forma |
| --- | --- |
| é só aparência | classes CSS `ac-*` |
| precisa de teclado, estado ou ARIA sobre um HTML existente | classes + `data-ac="nome"` com comportamento em `C['nome']` |
| é criada sob demanda e não existe no HTML | função em `Orthos` (como `Orthos.toast`, `Orthos.confirm`) |

Parta de um elemento nativo (`<button>`, `<dialog>`, `<select>`, `<input>`) e acrescente comportamento.

## 3. Escreva no Orthos UI

Siga a ordem de `orthos:docs/criando-componentes.md`: estilos em `orthos:src/orthos.css`, comportamento em `orthos:src/orthos.js`, demonstração num `orthos:site/demos-*.js`, guia em `orthos:site/guia.js`, testes em `orthos:tests/componentes.html`, `python build.py` e a documentação afetada. Regras que mais pesam (detalhes em [references/orthos-authoring.md](references/orthos-authoring.md)):

- HTML semântico; a demo funciona só com a biblioteca (é o que vai para a aba Código e para o THOTH).
- Sem framework, sem dependência, sem sintaxe que precise de transpilação.
- Tokens `--ac-*`; tema escuro também em `@media (prefers-color-scheme: dark)`; texto de 12 px ou mais; campos com 16 px no toque; alvos de 24 px ou mais.
- Teclado WAI-ARIA, foco visível que volta para quem abriu, ARIA acrescentada pelo JavaScript.
- Movimento reduzido com estado parado (`reduce()` no JS, `@media (prefers-reduced-motion: reduce)` no CSS).
- **Ciclo de vida**: `Orthos.init(raiz)` ativa uma vez por elemento (marca `data-ac-init-<nome>`) e precisa ser chamado para HTML inserido depois. **Não existe desmontagem**: ouvintes, observadores e flutuantes de um elemento removido continuam vivos. Por isso, temporizadores e animações param quando o elemento sai da tela ou do documento (`el.isConnected`), e ouvintes globais conferem se o elemento ainda existe. Não prometa limpeza que a biblioteca não faz.

Verifique no próprio Orthos UI antes de importar: suíte `orthos:tests/componentes.html` passando (com a janela visível), os dois temas, 320 a 1440 px sem rolagem lateral, teclado, movimento reduzido e `python build.py --check` sem pendências.

## 4. Traga para o THOTH

```bash
node scripts/import-orthos.mjs C:/wamp64/www/Orthos-UI
```

```bash
node scripts/kit-thumbs.mjs <id>
```

(`npm run kit:import -- <pasta>` e `npm run kit:thumbs -- <id>`.) O importador abre o site do Orthos UI num Chrome sem janela e regrava tudo o que é gerado; o script de miniaturas fotografa a demo nos dois temas e atualiza `thumb-frames.json`. Logo depois, confira `git diff --stat -- public/kit src/catalog/kit`: devem mudar só as peças que você alterou (mais `orthos.css`/`orthos.js`). Itens sumindo ou mudando sem motivo indicam origem desatualizada: pare e avise.

## 5. Integre ao laboratório

Detalhes em [references/thoth-integration.md](references/thoth-integration.md).

- Peça animada fora do grupo Movimento (carregadores, ícones que mudam): acrescente o id ao conjunto `ANIMATED` de `src/features/kit/KitParts.tsx`, para o cartão mostrar a demo ao vivo.
- **Regra do cartão: peça animada que reage ao mouse reage também no cartão.** Se a demo segue o cursor, pausa com o mouse em cima, vira ou troca no clique ou gira ao arrastar, acrescente o id a `GESTURES` (mesmo arquivo) com os gestos que ela aceita (`'hover'`, `'press'`, `'drag'`; o primeiro dá a dica do cartão). Sem isso, a demo ao vivo fica inerte sob o link do cartão. Botões de apoio da página de demonstração (enviar um logo, tela cheia) não contam, e rolagem fica de fora (a roda do mouse não chega a uma caixa rolável dentro do iframe do cartão). Regra completa em `docs/ADDING_CONTENT.md`.
- Mesmo padrão de um componente React ou de uma tela: ligue em `componentToKit` ou `layoutToKit` (`counterparts.ts`) só se a peça cobre o comportamento principal, com `note` sobre o que muda.
- Perfil do Markdown para IA errado para o grupo: exceção em `KIT_ID_PROFILE` (`src/features/export/markdown.ts`).

Busca, listas, SEO e o editor de código reconhecem a peça sozinhos.

## 6. Verifique no THOTH

1. `node .claude/skills/thoth-standards/scripts/inspect-element.mjs kit:<id>` sem erros (miniaturas, guia, API, mídia, perfil, exportação).
2. `/kit/<id>`: a demo no iframe renderiza sem erro no console, acompanha a altura do conteúdo e troca de tema sem recarregar ("Prévia escura" e "Prévia clara"); "Reiniciar" remonta o comportamento; em "Celular · 375 px" não há rolagem lateral; as abas de código (HTML, CSS isolado, JS isolado, página pronta, arquivo único) aparecem; "Opções (API)", "Quando usar", "Quando evitar", "Boas práticas" e "Teclado e leitores de tela" completos.
3. Cartão em `/kit`: miniatura nítida nos dois temas (ou demo ao vivo, se animada). Se a demo animada reage ao ponteiro, pare o mouse sobre o cartão e use o gesto: ela responde como na página, sem abrir a página, e a dica do canto nomeia o gesto.
4. `/code?kit=<id>`: o projeto HTML roda isolado.
5. `node scripts/check-exports.mjs --only=kit:<id> --no-write` (e os componentes React ligados a ele; o GitHub grava o `report.json` depois do push). Mudou `orthos.css` ou `orthos.js` de forma ampla? Confira com `--kinds=kit --no-write` e refaça as miniaturas das peças afetadas.
6. Para um conjunto de páginas: `node scripts/check-pages.mjs <origem> --only=/kit/<id>` (com `MSYS_NO_PATHCONV=1` no Git Bash).

## 7. Entregue

Relate as mudanças nos dois repositórios separadamente (Orthos UI e THOTH), com a evidência de cada verificação. Commits, push e deploy, em qualquer dos dois, só com pedido do usuário; no Orthos UI, `dist/` vai no mesmo commit da mudança de fonte.
