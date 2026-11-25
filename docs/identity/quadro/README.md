# Quadro de validação da identidade

Página única para validar a identidade em vigor (Escriba Malaquita, ADR 0015): telas reais, marca, cor com contraste calculado, tipografia, estrutura, componentes e checklist de aprovação.

- Capturas: `node docs/identity/quadro/capturas.mjs` (precisa do site em `localhost:3000` e do Chrome) grava em `img/`.
- Página: `python docs/identity/quadro/build.py` lê os tokens de `brand/tokens/colors.css` e gera `quadro.html` (sem `<html>`/`<body>`, pronta para artefato).
