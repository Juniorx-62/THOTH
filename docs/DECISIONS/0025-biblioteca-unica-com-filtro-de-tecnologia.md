# 0025. Uma biblioteca só, com filtro de tecnologia, e o nome Orthos UI

Data: 2026-12-01. Status: aceita. Revê parte da [0019](0019-menu-por-intencao.md) (o menu tinha "Componentes" e "Kit HTML" separados).

## Contexto
Quem chega pensa na peça ("um menu", "um diálogo"), não na tecnologia. O menu pedia uma escolha antes de ver o que existe, e o mesmo componente aparecia em duas listas. Além disso, a tela explicava que o "Kit HTML" se chama Orthos UI porque os arquivos são `orthos.css` e `orthos.js`.

## Decisão
- **Uma lista só de componentes** em `/components`, com os de React e os de HTML puro lado a lado. O filtro **Tecnologia** (React ou HTML) separa quando for preciso; **Categoria** vale para React e **Grupo** para o Orthos UI. Cada cartão diz a tecnologia ("React · Botões", "HTML · Formulários").
- **Um nome só: Orthos UI.** "Kit HTML" deixa de aparecer na interface, nos textos e na documentação. Os nomes técnicos (pasta `src/catalog/kit`, tipo `kit`, rota `/kit/<id>`) ficam como estão: mudá-los quebraria favoritos, histórico e links salvos.
- **Links antigos continuam valendo.** `/kit` e `/kit?group=…` redirecionam para `/components?tech=html…`. As páginas de peça seguem em `/kit/<id>`.
- **Menu:** a entrada "Kit HTML" (atalho `g k`) sai; "Componentes" fica ativa também nas páginas `/kit/*`.
- **Favoritos** de React e de HTML moram na mesma lista; a lista combinada usa o prefixo `react:` e `html:` para ids iguais não se confundirem.

## Consequências
- `catalog/kit` e a lista de componentes são carregados juntos na galeria: o peso da página aumenta um pouco até a divisão do catálogo por peça.
- `/kit` sai do sitemap (é só redirecionamento).
- Abrir só o HTML mostra a lista de categorias do React com zeros; é o preço do filtro único.
