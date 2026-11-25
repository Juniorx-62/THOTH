# Inspirações: logos dos sites referenciados

## O que foi feito
- `scripts/fetch-logos.mjs`: baixa uma vez o ícone oficial de cada site (SVG, apple-touch-icon, maior PNG declarado ou favicon), converte raster para WebP de até 256 px no Chrome local e guarda em `public/inspiration/logos/<id>.<ext>`. Grava `src/features/inspiration/logos.json` (extensão e placa clara/escura, pela luminância da logo) e `public/inspiration/CREDITOS.md` (origem de cada arquivo, uso só para identificar o site).
- Resultado: **136 de 159** referências com logo (727 KB no total); **23** com monograma (letra + cor derivada do endereço), porque o site não oferece ícone utilizável (só favicon de 16 a 32 px, bloqueio 403/429/404, ou SVG com script/estilo externo). Estão listadas em `CREDITOS.md`.
- O app não consulta nenhum site para mostrar as logos: só lê os arquivos locais.
- `SiteLogo.tsx`: placa de tamanho fixo (sem salto de layout), `loading="lazy"`, placa clara ou escura constante nos dois temas, monograma se a imagem falhar.
- `ReferenceCover`: sem captura mostra a logo grande e o nome; com captura mostra a captura e uma logo pequena no canto. Captura do usuário tem prioridade.
- Tipo `Reference.logo?` (`monogram` | `url`), opcional. Armazenamento passou à versão 5: nada é perdido; `logo` inválido (ex.: `javascript:`) é descartado. Referências iniciais resolvem a logo pelo id (não gravam nada).
- Formulário: opção explícita "Mostrar o ícone do próprio site", com aviso de que o navegador contacta o site. Desligada por padrão (monograma). Tenta `/apple-touch-icon.png`, depois `/favicon.ico`, depois monograma.
- Testes: `src/features/inspiration/logo.test.ts` (5 testes: nome do site, monograma, resolução, validação, candidatos).

## Evidências
- tsc sem erros; 72 testes passam; `check-catalog` sem erros; `vite build` ok; `check-pages --only=/inspiration`: 2 verificações, 0 problemas.
- Navegador (porta 3107): 159 cartões, 136 logos + 23 monogramas, zero imagens quebradas entre as já carregadas; todos os 136 arquivos do manifesto existem (script), sem órfãos; sem rolagem lateral em 375 px.
- Capturas em `inspiracoes-evidencias/`: quadro 1280 (escuro, claro, meio da lista), painel 1280 claro, painel 375 claro, quadro 375 escuro, formulário.

## Pendente / não verificado
- Não olhei o painel em 375 escuro, o quadro 375 claro, nem 768 px; troquei o tema por atributo no DOM, não pelo botão.
- Lista (modo de linhas) não foi inspecionada visualmente (usa a versão compacta da capa).
- A opção "ícone do site" no formulário só foi vista aberta; não salvei uma referência com ela nem conferi a cadeia de fallback no navegador.
- Algumas logos de resolução 48 a 64 px podem ficar levemente suaves na placa grande.
- `check-exports` não rodado (não mexi em peças do catálogo).
- Movimento reduzido: nada animado foi adicionado.
