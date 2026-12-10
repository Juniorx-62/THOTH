# 0026. Suporte offline com um service worker simples

Data: 2026-12-01. Status: aceita.

## Contexto
O `manifest.webmanifest` declara `display: standalone` (o app se oferece como instalável), mas nenhum service worker estava registrado: instalado, o THOTH não abria sem internet. Os dados das pessoas já moram só no navegador (ADR 0001).

## Decisão
`public/sw.js`, registrado só em produção por `__root.tsx`:
- **Páginas:** rede primeiro; sem rede, a última cópia aberta daquela página, ou a página inicial.
- **Arquivos com hash no nome** (`/assets/`: scripts, estilos, fontes do build): cópia guardada, atualizada em segundo plano.
- **Demais arquivos** (miniaturas, fotos, imagens de compartilhamento em `public/`): rede primeiro, cópia guardada só sem rede. Eles trocam de conteúdo sem trocar de nome; com a cópia guardada primeiro, uma miniatura refeita aparecia velha na visita seguinte (2026-12-09, `thoth-v2`).
- Só guarda o que a pessoa já abriu; ignora outras origens, requisições que não são GET e o servidor de desenvolvimento.

## Consequências
- Funciona sem internet nas páginas já visitadas; a primeira visita a uma página precisa de rede.
- Uma versão nova do site vale na visita seguinte (os arquivos têm hash; as páginas vêm da rede quando há conexão).
- Mudar a estratégia exige subir `VERSION` em `sw.js`, o que apaga as cópias antigas.
