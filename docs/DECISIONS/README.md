# Decisões de arquitetura

Registros curtos das escolhas que dão forma ao THOTH: o contexto, a decisão e o que ela implica. Uma decisão nova ganha o próximo número; uma decisão revista ganha um registro novo, que aponta para o antigo.

| Nº | Decisão |
| --- | --- |
| [0001](0001-local-first-com-driver.md) | Dados do usuário só no navegador, atrás de um driver de persistência |
| [0002](0002-catalogo-como-codigo.md) | O catálogo é código; o código mostrado é o arquivo real; um índice leve gerado |
| [0003](0003-exportacao-dos-arquivos-reais.md) | A exportação é montada a partir dos arquivos reais e validada fora do THOTH |
| [0004](0004-sandbox-sem-same-origin.md) | Código de quem usa roda num sandbox sem `allow-same-origin`; sem CSP |
| [0005](0005-kit-html-em-srcdoc.md) | O Kit HTML roda em iframes `srcdoc` da mesma origem: isolamento de estilo |
| [0006](0006-sem-bibliotecas-de-interface.md) | Nenhuma biblioteca de componentes, de estado ou de gráficos; interface em português |
| [0007](0007-testes-sem-dependencia-nova.md) | Testes com o executor do Node e um portão rápido antes do push |
| [0008](0008-itens-que-ficam-como-estao.md) | Itens das auditorias que ficam como estão, e por quê |
| [0009](0009-validacao-automatica-no-github.md) | A validação das exportações roda sozinha no GitHub, só para o que mudou |
| [0010](0010-animacoes-de-uma-fonte-so.md) | Cada animação tem uma fonte só: a prévia executa o código que a pessoa copia |
| [0011](0011-3d-e-fisica-sem-dependencias.md) | 3D e física sem bibliotecas novas: WebGL puro e física própria; Model Viewer e Lanyard 3D ficam de fora |
| [0012](0012-identidade-grafite-e-indigo.md) | Identidade visual: Grafite & Índigo |
| [0013](0013-paleta-multicolor-e-simbolo-lua-e-amostra.md) | Paleta multicolor e símbolo "Lua e amostra" |
| [0014](0014-identidade-escriba.md) | Identidade "Escriba" como padrão e fim das texturas decorativas |
| [0015](0015-identidade-unica-escriba-malaquita.md) | Identidade única do site: Escriba Malaquita |
| [0016](0016-identidade-l-laranja-vivo.md) | Identidade do site: L · Laranja vivo |
| [0017](0017-identidade-o-limao-e-lavanda.md) | Identidade do site: O · Limão e lavanda |
| [0018](0018-animacoes-individuais-e-familias-extras.md) | Animações individuais de volta; famílias como cartões extras |
| [0019](0019-menu-por-intencao.md) | Menu organizado por intenção, com a página inicial lendo a mesma lista |
| [0020](0020-familias-em-mosaico-e-corte-de-48-animacoes.md) | Cartão de família em mosaico; 46 animações e 2 famílias saem |
| [0021](0021-area-de-testes-com-duas-abas.md) | Área de testes e Editor de código numa tela só, com duas abas |
| [0022](0022-nome-em-portugues-e-termo-em-ingles.md) | Nome curto em português e termo em inglês em cada peça |
| [0023](0023-sem-familias-de-animacoes.md) | Sem famílias: cada efeito é uma peça própria |
| [0024](0024-organizacao-das-categorias.md) | Categorias reorganizadas e ordem explícita das peças (`order`) |
| [0025](0025-biblioteca-unica-com-filtro-de-tecnologia.md) | Uma biblioteca só (React e HTML) com filtro de tecnologia, e o nome Orthos UI |
| [0026](0026-suporte-offline-com-service-worker.md) | Suporte offline com um service worker simples |
| [0027](0027-toda-peca-em-react-e-html.md) | Toda peça em React e em HTML: cinco relações, portes das animações e HTML estático gerado |
| [0028](0028-paletas-alternaveis-revisadas.md) | Paletas alternáveis revisadas: neutros quentes, um acento só e contraste AA testado |
