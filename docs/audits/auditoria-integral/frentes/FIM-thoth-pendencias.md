# FIM - pendências do THOTH (diário)

| Item | Situação |
| --- | --- |
| F12-01 | corrigido |
| F10-04 | corrigido (CodePlayground.tsx) |
| F14-06 | corrigido (Browse.tsx) |
| F14-04 | aceito (lazy aplicado) |
| F14-02 | corrigido (import dinâmico de ~/catalog só ao testar componente) |
| F3-05, F3-06, F2-06, F14-01 | aceito, com motivo (ver abaixo) |
| F11-01, F12-02, F13-02 | aceito (decisão do dono / evolução) |

## Diário detalhado

**F12-01 (corrigido).** `.gitignore`: `.env`, `.env.*` e `!.env.example`. Regressão: `git check-ignore .env .env.local` ignora os dois; `.env.example` segue rastreável. (GLYPHOS e Orthos UI ficam fora, são de outro agente.)

**F10-04 (corrigido).** `CodePlayground.tsx` (arquivo com edições alheias do buffer de console: não tocadas; só a linha de atalhos foi ampliada): rodapé do editor agora diz "Esc e depois Tab sai do editor" com `Kbd`. Regressão: Playwright em `/code` na 9404, dica presente (1), editor e prévia montados, console sem erros.

**F14-06 (corrigido).** Medida: Playwright calculou a razão de contraste de todo `.font-mono.text-2xs` / `.text-fg-subtle` visível em `/components`, `/animations`, `/kit`, `/code`: a única falha era o contador da faceta ativa (fundo `bg-muted`, `#86847C` sobre `#232320`) em `Browse.tsx` (2 pontos). Agora `text-fg-muted` quando `current`. Depois: 0 falhas nas 4 rotas. `valid-source-maps` é do ambiente de build, sem ação.

**F14-04 (aceito, com motivo).** As 9 fotos de 1600 px (2,1 MB) são os ladrilhos da demo Masonry (`interactive/Masonry.tsx`, do trabalho React Bits, pausado). Acrescentei `loading="lazy"` e `decoding="async"`, mas as imagens ficam a ~1.100 px do topo, dentro da margem de pré-carga do navegador, então o peso não mudou na medida (mesmas 9 requisições). Reduzir exige variantes de ~640 px em `public/fotos/premium` e o código exportado da demo aponta para esses caminhos; fica como evolução.

**F14-02 (corrigido).** `/code` não importa mais `~/catalog` estaticamente: usa `exampleRegistry` (módulo leve de strings) e `await import('~/catalog')` só em `fromComponent`. Medida: `/code` não requisita `catalog/index`; `/code?component=button` requisita (carga sob demanda) e funciona; editor, prévia e console sem erros.

**F14-01 (aceito, com motivo).** Build mede o chunk `catalog` em 1,93 MB (o 2,4 MB do relatório era a soma de saída anterior). Há dezenas de importadores de `~/catalog` (`from '~/catalog'`), que reúne as três vitrines; `manualChunks` por seção não reduz o que cada rota baixa sem trocar esses importadores, e uma divisão sem isso só reparte o mesmo peso. Ciclo próprio, não tentado para não arriscar as rotas.

**F3-05 (aceito, com motivo).** Número de linha refere-se ao documento montado; corrigir exige mapear o deslocamento em `sandbox.ts`, que tem edição alheia pendente, e rede de testes própria.

**F3-06 (aceito, com motivo).** Batimento do iframe e botão Parar são evolução e mexem em `CodePlayground.tsx` e no sandbox com edições alheias; o app não trava (145 quadros/s).

**F2-06 (aceito, com motivo).** Busca/filtros em `/layouts` é evolução de interface (decisão do dono); `layouts/index.tsx` tem edição alheia.

**F11-01, F12-02, F13-02 (aceitos).** Decisão do dono / evolução, sem alteração.
