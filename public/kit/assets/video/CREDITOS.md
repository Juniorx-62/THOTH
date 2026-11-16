# Vídeo da demo do player

`sintel.mp4` (1920 × 818, 24 quadros por segundo, 1 min 07 s, 24,7 MB, com som): trecho de [Sintel](https://durian.blender.org/), curta de animação da Blender Foundation (projeto Durian, 2010). Vem do arquivo `Sintel.2010.1080p.mkv` da [página de download oficial](https://durian.blender.org/download/) (servido por download.blender.org). Mostra o título sobre as montanhas de neve, a conversa de Sintel com o guardião na cabana e o começo da lembrança da cidade: tem música, fala e nenhuma cena de luta.

O trecho vai de 1:28,542 a 2:35,833 do filme (quadros 2125 a 3739), com os cortes nas próprias mudanças de cena. Foi recodificado a partir do H.264 de 10 Mbit/s do arquivo oficial, sem mudar a resolução: H.264 perfil High, yuv420p, duas passagens a 2,75 Mbit/s, um quadro-chave a cada 2 s no máximo (o avanço e o recuo de 10 s respondem na hora) e o índice no início do arquivo (começa a tocar antes de baixar tudo). O som 5.1 virou estéreo AAC de 160 kbit/s, com +8 dB e um limitador nos picos (−21 LUFS, pico −1,7 dBTP). No começo, o som sobe em 0,6 s; no fim, a imagem escurece em 0,75 s e o som some em 1 s.

`sintel-capa.webp` (1920 × 818, 141 KB): a capa do player. É o quadro 3110 do filme (2:09,6, ou 0:41 do trecho), tirado do arquivo oficial, não do vídeo recodificado.

`sintel-legendas-pt-br.vtt`: legendas em português. Os tempos são os das legendas oficiais do filme (a faixa em português embutida no `Sintel.2010.1080p.mkv`, igual à `sintel_pt.srt` da página de download, exceto pelo fim da primeira fala), deslocados para o começo do trecho. O texto parte dessa faixa; seis falas foram revisadas pela faixa oficial em inglês para ficarem fiéis e naturais no português do Brasil: “passado escuro” virou “passado sombrio”, “ainda ter sangue” virou “ainda estar viva”, “Eu preciso encontrar alguém” virou “Estou procurando alguém”, “Alguém próximo?” virou “Alguém muito querido?”, “uma tarefa perigosa para uma aventureira só” virou “uma busca perigosa para uma caçadora solitária” e “Eu sigo sozinha há mais tempo que eu me lembre” virou “Estou sozinha desde que me entendo por gente”. As falas ficam um pouco acima da base (`line:-5`) para não ficarem sob a barra de controles do player.

O botão “Assistir no YouTube” leva ao [filme inteiro no canal oficial da Blender](https://www.youtube.com/watch?v=eRsGyueVLvQ) (“Sintel - Open Movie by Blender Foundation”, canal Blender, conferido em 15/11/2026).

[Creative Commons Atribuição 3.0](https://creativecommons.org/licenses/by/3.0/deed.pt_BR) (conferida em 15/11/2026 na [página de licença do filme](https://durian.blender.org/sharing/)): uso livre, inclusive comercial, desde que haja atribuição. Para um trecho, a atribuição pedida é **© copyright Blender Foundation | durian.blender.org** (quem exibir o filme inteiro precisa mostrar os créditos completos). Os logotipos (Blender, Durian, Creative Commons) e as marcas ficam fora da licença.

## Como refazer

Com o ffmpeg (foi usado o 6.1) e o `Sintel.2010.1080p.mkv` na pasta:

```bash
V="[0:v]trim=start_frame=2125:end_frame=3740,setpts=PTS-STARTPTS,fade=t=out:st=66.5417:d=0.75[v]"
A="[0:a]atrim=start=88.541667:end=155.833333,asetpts=PTS-STARTPTS,pan=stereo|FL=FL+0.7071*FC+0.7071*SL|FR=FR+0.7071*FC+0.7071*SR,volume=8dB,alimiter=limit=0.794:attack=5:release=60:level=0:latency=1,afade=t=in:st=0:d=0.6,afade=t=out:st=66.2917:d=1[a]"
X="-c:v libx264 -preset veryslow -tune film -profile:v high -level:v 4.0 -pix_fmt yuv420p -b:v 2750k -maxrate 6M -bufsize 12M -x264-params keyint=48:min-keyint=12:aq-mode=3:rc-lookahead=60:bframes=3 -colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -i Sintel.2010.1080p.mkv -filter_complex "$V" -map "[v]" $X -pass 1 -an -f null -
ffmpeg -i Sintel.2010.1080p.mkv -filter_complex "$V;$A" -map "[v]" -map "[a]" $X -pass 2 -c:a aac -b:a 160k -movflags +faststart sintel.mp4
```

Antes de trocar este vídeo, confira a nitidez em tamanho real: mais resolução não recupera uma gravação borrada. O arquivo precisa ficar abaixo de 100 MB, o limite do GitHub.
