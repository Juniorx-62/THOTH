# Todas as identidades aplicadas no site

Artefato para validar as 20 identidades montadas: cada uma aplicada sobre o site real (Início e Componentes, claro e escuro), com comparação com a em vigor, contraste e marcação de escolha.

- `overlay.py` junta as camadas (A a L recuperadas do Git, ADR 0012 e 0013, propostas iniciais com tokens derivados e as referências N a P em `referencias2.py`) em `overlay.css` e `identidades.json`.
- `capturar.mjs` aplica cada camada ao site em `localhost:3000` e captura as telas (`IDS=n,o,p` captura só algumas). Precisa de Chrome.
- `build.py` gera `todas.html`, sem `<html>`/`<body>`, pronto para artefato.
- As pastas `tmp/` (arquivos antigos do Git) e `img/` e o `todas.html` são gerados e ficam fora do Git.
