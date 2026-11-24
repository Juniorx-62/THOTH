# Auditoria integral: resumo em português simples

Feito entre 23 e 24/11/2026. Nada foi commitado. Detalhes técnicos: [RELATORIO.md](RELATORIO.md) e a pasta `frentes/`.

## Como terminou

Os três projetos passam em todas as conferências automáticas, as construções de produção funcionam, a suíte do Orthos UI passa 301 de 301 testes e as 175 exportações do THOTH funcionam. Os endereços 3000 (THOTH), 3110 (GLYPHOS) e 8124 (Orthos UI) estão no ar.

## THOTH

**O que foi ajustado:** o foco do teclado voltou a aparecer em seis peças. O editor de código parou de travar com laço infinito de mensagens ou com rascunho vazio, e a prévia não quebra mais com `</script>` no código. Links de inspirações não aceitam mais endereços perigosos, e dados salvos corrompidos não derrubam a tela. Restaurar uma cópia de segurança agora pede confirmação. A galeria de modelos de tela ficou bem mais leve no celular. Textos de erro ficaram em português claro. O `.env` agora é ignorado pelo Git, e o editor avisa como sair dele com o teclado.

**O que ficou de fora:** o pacote do catálogo continua grande (1,9 MB); dividi-lo só espalharia o mesmo peso e arriscaria as rotas. Busca em "Modelos de tela", botão Parar no editor e ícones do GLYPHOS no THOTH são melhorias novas, não defeitos. As fotos pesadas da demo Masonry pertencem ao trabalho do React Bits, que está pausado.

## Orthos UI

**O que foi ajustado:** o menu do celular agora prende o foco como um diálogo de verdade. Vários componentes foram corrigidos nas rodadas anteriores (teclado, foco, avisos, vídeo), com mais testes. Dois avisos com o mesmo nome foram diferenciados, o botão de tema e a marca têm nome claro, a página de testes avisa que precisa de tela larga e o `.env` é ignorado.

**O que ficou de fora:** itens de design e de documentação que mudam contratos públicos, o calendário (precisa de teste com leitor de tela real) e o título com travessão, que é convenção do projeto.

## GLYPHOS

**O que foi ajustado:** a busca ficou mais certeira, a exportação em sprite mantém o estilo Sólido, o app não cai mais com dados bloqueados e avisa quando não consegue salvar. O campo de nome não cobre mais o botão Desfazer no celular, os botões da navegação do exemplo têm nome, o 404 tem título próprio e os botões dentro de links foram trocados por links estilizados. As licenças agora exigem endereços seguros.

**O que ficou de fora:** mudanças de nome de ícones (quebram links), contagens por tipo na busca (muito custo por tecla) e ajustes editoriais.

## Em todos os projetos: o que não foi testado

Leitor de tela real, Firefox e Safari, contraste completo de cores e todas as peças (testei amostras). Decisões suas pendentes: política de segurança do navegador (CSP), `h1` duplicado nas prévias de telas e uso de ícones do GLYPHOS no THOTH.
