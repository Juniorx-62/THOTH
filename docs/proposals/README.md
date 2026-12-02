# Proposta da tela inicial (A a F)

Feita para você olhar antes de decidir, como combinado: a tela inicial só fica com isto se você aprovar.

| Item | O que mudou |
| --- | --- |
| A | Nova ordem da página: Peças funcionando, Biblioteca e ferramentas e, por fim, Continue de onde parou (`src/routes/index.tsx`), igual para quem chega pela primeira vez e para quem volta. |
| B | Os quatro números viraram atalhos por categoria (Botões, Campos, Janelas, Navegação, Tabelas, Gráficos e HTML puro), cada um com a contagem. |
| C | Sexto item em "Peças funcionando": o modelo de tela "Painel de visão geral", ao vivo. |
| D | O cartão da Ana Souza ganhou controles de **Cor** (4 opções) e **Cantos** (reto, padrão, redondo); o brilho do cursor e os botões seguem. |
| E | O mascote do cartão Animações cabe inteiro, em qualquer largura (FitStage). |
| F | Dispensado: a B já tira os números que quebravam em 3 + 1 no celular. |

## Antes e depois
- `home-antes-desktop.png`, `home-antes-celular.png`
- `home-depois-desktop.png`, `home-depois-celular.png`

O "antes" já inclui o Cursor Glow do cartão (pedido à parte).

## Desfazer
Os arquivos de antes estão em `home-antes/*.antes`. Para voltar:

```powershell
Copy-Item docs/proposals/home-antes/HomeHero.tsx.antes src/features/dashboard/HomeHero.tsx
Copy-Item docs/proposals/home-antes/Showcase.tsx.antes src/features/dashboard/Showcase.tsx
Copy-Item docs/proposals/home-antes/YourSpace.tsx.antes src/features/dashboard/YourSpace.tsx
Copy-Item docs/proposals/home-antes/index.tsx.antes src/routes/index.tsx
```

`home-proposta.patch` traz a diferença completa. Se aprovar, apague esta pasta.
