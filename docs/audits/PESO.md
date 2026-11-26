# Peso do projeto (medido em 26/11/2026)

| Parte | Tamanho | Observação |
|---|---|---|
| `public/kit/` | 64 MB | 47,5 MB é um só arquivo: `assets/video/floresta-outono.mp4`. |
| `public/fotos/` | 6,4 MB | 696 imagens WebP no projeto todo; as maiores têm 410 a 530 KB. |
| `public/animations/` | 5,7 MB | |
| `public/inspiration/` | 0,76 MB | |
| `src/catalog/catalog-index.json` | 130 KB | Índice de metadados. Não confundir com o pacote `catalog` do build (código das peças), citado antes com 1,9 MB. |

## O vídeo de 47 MB
- Só o Kit usa (`src/catalog/kit/data/video.json`), com `preload="metadata"` nas duas ocorrências: o navegador baixa só o cabeçalho, não o arquivo inteiro. **O custo é de repositório e de deploy, não de navegação.**
- Recodificar (H.264 a 1.080p com CRF 26, ou WebM/VP9) deve levar o arquivo a 6 a 10 MB. **Não feito:** este ambiente não tem `ffmpeg`, e trocar um ativo do Kit sem conferir o resultado no player seria arriscado.
- Como fazer, quando houver `ffmpeg`: `ffmpeg -i floresta-outono.mp4 -vf scale=-2:1080 -c:v libx264 -crf 26 -preset slow -an -movflags +faststart saida.mp4`. Guardar o original em `archive/` e registrar em `docs/recovery/INVENTARIO-REMOVIDOS.md` antes de substituir; conferir o player do Kit nos dois temas.

## JPEGs do Kit
`canyon-estrelas-g.jpg` (896 KB), `casa-lago-g.jpg` (719 KB) e `baloes-g.jpg` (718 KB) são os maiores. Converter para WebP (como o resto do projeto) economizaria cerca de 40% a 60%, mas exige trocar as referências dentro de `src/catalog/kit/data/*.json` e a cópia em `public/kit/`. Mesma regra: arquivar o original, conferir no navegador.

## O que NÃO é problema
- As fotos de `public/fotos/` já são WebP (conferido na contagem de extensões).
- **Não medi** o pacote `catalog` do build (o "1,9 MB" vem de uma medição anterior da sessão); para refazer, rodar `npm run build` e olhar o maior arquivo em `.output/public/assets/`.
