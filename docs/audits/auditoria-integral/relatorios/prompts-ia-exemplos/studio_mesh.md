# Implementar fundo animado

> Prompt gerado pelo Estúdio do THOTH. Tecnologia: CSS puro (funciona em qualquer projeto).

## Objetivo

Um fundo de seção do tipo malha de degradês (vários `radial-gradient` sobrepostos, um por ponto de cor), com 4 cores, que ocupa a área toda atrás do conteúdo. O resultado esperado é o mesmo fundo, com as mesmas cores, o mesmo movimento e a mesma legibilidade do texto por cima.

## Contexto visual

- Tipo: Malha.
- Cores, da primeira à última: `#0b1020` (0%), `#1d4ed8` (35%), `#7c3aed` (70%), `#ec4899` (100%).
- Grão (textura de ruído sobre o fundo): 0.08.
- Cor do texto por cima: `#ffffff` (escolhida automaticamente pelo contraste); pior contraste medido 3.5:1 (AA só para texto grande).

## Comportamento e movimento

- Movimento: o degradê desliza e volta (fluir); um ciclo dura 18 s.
- Com `prefers-reduced-motion: reduce` o fundo fica parado (um quadro estático), sem esconder nada.
- Anime só `transform`, `opacity` ou propriedades registradas com `@property`; nunca `width`, `height`, `top` ou `left`.

## Acessibilidade

- O fundo é decorativo: `aria-hidden="true"`, fora da ordem de tabulação, sem texto.
- Texto sobre o fundo com contraste de pelo menos 4,5:1 (3:1 para texto grande) em todos os pontos, não só na média.

## Dependências

- Nenhuma: só CSS.

## Referência de implementação

Os arquivos abaixo reproduzem o fundo da tela. Os caminhos indicam a estrutura esperada.

### `fundo.css`

```css
.fundo {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: radial-gradient(at 18% 22%, #1d4ed8 0, transparent 58%),
    radial-gradient(at 82% 18%, #7c3aed 0, transparent 58%),
    radial-gradient(at 78% 82%, #ec4899 0, transparent 58%),
    #0b1020;
  background-size: 200% 200%;
  animation: fundo-fluxo 18s ease-in-out infinite;
}

.fundo::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity: 0.08;
  mix-blend-mode: overlay;
  pointer-events: none;
}

@keyframes fundo-fluxo {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .fundo { animation: none; }
}
```

## Instruções de implementação

1. Analise o projeto de destino (framework, estilos, tokens) e encaixe o fundo na seção indicada, sem refatorações não relacionadas.
2. Mantenha as cores como variáveis ou tokens do projeto quando houver equivalente.
3. Valide em execução real: 375 px e 1280 px, tema claro e escuro, movimento reduzido, console sem erros.

## Critérios de aceite

- Mesmas cores e mesmo movimento do Estúdio.
- Texto legível sobre o fundo (AA).
- Parado com movimento reduzido; sem rolagem lateral em 375 px.
