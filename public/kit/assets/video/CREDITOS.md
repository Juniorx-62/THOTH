# Vídeo da demo do player

`floresta-outono.mp4` (3840 × 2160, 24 quadros por segundo, 31,25 s, 48,6 MB, sem som): *Floresta no outono*, montagem de seis cenas de floresta no outono feita com cinco vídeos do [Pexels](https://www.pexels.com/pt-br/). Vai do voo de drone sobre copas vermelhas e laranja às copas douradas vistas de baixo, folhas de bordo contra o sol, folhas caindo entre árvores amarelas e o sol atravessando as folhas, e volta ao drone chegando ao sol. Sem pessoas, textos nem construções. As cenas se fundem em 1 s e o fim escurece em 1,25 s.

| # | Cena | Vídeo no Pexels | Autor | Trecho usado | Velocidade |
|---|---|---|---|---|---|
| 1 | Drone sobre copas vermelhas e laranja | [29143112](https://www.pexels.com/video/aerial-view-of-autumn-forest-at-golden-hour-29143112/) | [AP Vibes](https://www.pexels.com/@apvibes/) | 0 a 5 s | real |
| 2 | Câmera sob copas douradas | [29041749](https://www.pexels.com/video/golden-autumn-leaves-in-sunlit-forest-29041749/) | [Bofforss](https://www.pexels.com/@bofforss-98489800/) | 0,5 a 6,5 s | 96 % (50 qps, um quadro a cada dois) |
| 3 | Folhas de bordo contra o sol | [34548631](https://www.pexels.com/video/golden-autumn-leaves-in-sunlight-34548631/) | [정규송 Nui MALAMA](https://www.pexels.com/@nui-malama-169330637/) | 1 a 6,2 s | 80 % (29,97 qps, todos os quadros a 24) |
| 4 | Folhas caindo entre árvores amarelas | [34715066](https://www.pexels.com/video/scenic-autumn-forest-with-vibrant-foliage-34715066/) | [경북 김](https://www.pexels.com/@kgb0346/) | 4 a 9,2 s | 80 % (29,97 qps, todos os quadros a 24) |
| 5 | Sol atravessando as folhas | [37445169](https://www.pexels.com/video/autumn-leaves-and-sunlight-through-trees-37445169/) | [Reggie A Brown](https://www.pexels.com/@reggieabrown/) | 2 a 8,5 s | real |
| 6 | Drone chegando ao sol | [29143112](https://www.pexels.com/video/aerial-view-of-autumn-forest-at-golden-hour-29143112/) | [AP Vibes](https://www.pexels.com/@apvibes/) | 5 a 10,5 s | real |

Todos vêm do arquivo original em 3840 × 2160 de cada página (o botão “Download grátis”). A referência pedida para o vídeo foi o [29041764](https://www.pexels.com/video/scenic-autumn-forest-with-golden-leaves-29041764/), do mesmo autor e lugar da cena 2: ele tem só 8,9 s, curto demais para a demo mostrar o avanço e o recuo de 10 s, por isso entrou na montagem uma cena irmã dele.

Cor: quase nada mudou. A cena 2 ganhou 5 % de saturação; a 3, 4 % de contraste e 6 % de saturação; a 4, 3 % de saturação; a 5, que é mais verde, foi aquecida de leve nos tons médios e ganhou 8 % de saturação. As cenas 1 e 6 estão como vieram.

Codificação: H.264 perfil High, nível 5.1, yuv420p, BT.709, duas passagens a 12,5 Mbit/s (máximo de 18 Mbit/s), um quadro-chave a cada 2 s no máximo (o avanço e o recuo de 10 s respondem na hora) e o índice no início do arquivo (começa a tocar antes de baixar tudo). Como a demo usa `preload="metadata"`, a página não baixa o vídeo até a pessoa dar play.

`floresta-outono-capa.webp` (1920 × 1080, 443 KB): a capa do player. É o primeiro quadro do vídeo (cena 1: o drone sobre as copas vermelhas e laranja, com o sol aparecendo entre os galhos), tirado do arquivo original, não do vídeo recodificado. Como o vídeo começa nesse mesmo quadro, a imagem só ganha movimento quando a pessoa dá play, sem salto. As copas preenchem a imagem toda, por isso a capa pesa mais que uma de céu liso. Com qualidade 75, não há perda visível no tamanho em que o player aparece; a 80, ela passaria de 520 KB.

## Licença

[Licença do Pexels](https://www.pexels.com/pt-br/license/) (conferida em 16/11/2026): fotos e vídeos podem ser baixados e usados de graça, inclusive editados, e o crédito não é obrigatório (o THOTH dá crédito mesmo assim, na página do componente e aqui). Não é permitido vender cópias sem alteração, redistribuir os vídeos em outras plataformas de banco de imagens ou de papéis de parede, sugerir que pessoas ou marcas das imagens endossam um produto, nem usá-los como parte de uma marca.

## Como refazer

Com o ffmpeg (foi usado um build de novembro de 2026, com libx264) e os seis arquivos 4K na pasta, com o número do vídeo no nome (`29143112-4k.mp4` etc.):

```bash
IN=(-ss 0.0 -t 5.2 -i 29143112-4k.mp4 -ss 0.5 -t 6.2 -i 29041749-4k.mp4 -ss 1.0 -t 5.4 -i 34548631-4k.mp4
    -ss 4.0 -t 5.4 -i 34715066-4k.mp4 -ss 2.0 -t 6.7 -i 37445169-4k.mp4 -ss 5.0 -t 5.6 -i 29143112-4k.mp4)
L="(PTS-STARTPTS)*1.2487487"
FC="[0:v]setpts=PTS-STARTPTS,fps=24,trim=duration=5.0,setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s1];
[1:v]setpts=(PTS-STARTPTS)*25/24,fps=24,trim=duration=6.25,setpts=PTS-STARTPTS,eq=saturation=1.05,setsar=1,format=yuv420p[s2];
[2:v]setpts=$L,fps=24,trim=duration=6.5,setpts=PTS-STARTPTS,eq=contrast=1.04:saturation=1.06,setsar=1,format=yuv420p[s3];
[3:v]setpts=$L,fps=24,trim=duration=6.5,setpts=PTS-STARTPTS,eq=saturation=1.03,setsar=1,format=yuv420p[s4];
[4:v]setpts=PTS-STARTPTS,fps=24,trim=duration=6.5,setpts=PTS-STARTPTS,colorbalance=rm=0.03:bm=-0.03,eq=saturation=1.08,setsar=1,format=yuv420p[s5];
[5:v]setpts=PTS-STARTPTS,fps=24,trim=duration=5.5,setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s6];
[s1][s2]xfade=transition=fade:duration=1:offset=4.0[x1];[x1][s3]xfade=transition=fade:duration=1:offset=9.25[x2];
[x2][s4]xfade=transition=fade:duration=1:offset=14.75[x3];[x3][s5]xfade=transition=fade:duration=1:offset=20.25[x4];
[x4][s6]xfade=transition=fade:duration=1:offset=25.75[x5];[x5]fade=t=out:st=30.0:d=1.25,format=yuv420p[v]"
X="-c:v libx264 -preset slow -tune film -profile:v high -level:v 5.1 -pix_fmt yuv420p -b:v 12500k -maxrate 18M -bufsize 25M
   -x264-params keyint=48:min-keyint=12:aq-mode=3:rc-lookahead=30:bframes=3 -colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -y "${IN[@]}" -filter_complex "$FC" -map "[v]" $X -pass 1 -an -f null -
ffmpeg -y "${IN[@]}" -filter_complex "$FC" -map "[v]" $X -pass 2 -an -movflags +faststart floresta-outono.mp4
ffmpeg -i 29143112-4k.mp4 -frames:v 1 -vf "scale=1920:1080:flags=lanczos" -c:v libwebp -preset photo -quality 75 -compression_level 6 floresta-outono-capa.webp
```

Antes de trocar este vídeo, confira a nitidez em tamanho real: mais resolução não recupera uma gravação borrada. O arquivo precisa ficar abaixo de 100 MB, o limite do GitHub. Depois de trocar, rode `node scripts/kit-thumbs.mjs video` para refazer as miniaturas do Kit.
