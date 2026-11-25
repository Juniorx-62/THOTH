# Relatório: aba "Modelos de site" (/sites)

Sessão sites-replicas, 24 e 25/11/2026. Porta de desenvolvimento 3101.

## O que mudou

Os 16 sites "autorais" inventados saíram do registro e dos arquivos. No lugar entraram **12 réplicas**, cada uma de um original identificável, com a referência (nome, link e nota do que foi estudado) nos metadados, na página do modelo (bloco "Original replicado") e no prompt copiável. O desenho e o comportamento foram replicados; código, textos, logotipos e imagens dos originais não.

| Modelo (id) | Original | Segmento | Comportamento replicado |
| --- | --- | --- | --- |
| sorriso-odontologia | Aurea dental studio (21st.dev) | Saúde | seção da equipe escurece com a rolagem, avaliações em faixa com setas e teclado |
| assinatura-portfolio | Glass portfolio (21st.dev) | Portfólio | assinatura manuscrita, seções numeradas, linhas que atenuam as outras |
| brisa-suplementos | YukoHealth storefront (21st.dev) | Loja | título em degradê, aviso que fecha, carrinho, sanfona |
| zenite-agencia-webgl | ZEN WebGL shader agency (21st.dev) | Agência 3D/WebGL | shader WebGL próprio que segue o ponteiro, texto que acende letra por letra, faixa, sanfona |
| mosaico-assistente-ia | Mosa AI (21st.dev) | SaaS e IA | abertura em foto, cartões de cena, abas de casos de uso com teclado |
| funil-crm | AI CRM dashboard (21st.dev) | Painel | kanban de 5 colunas; mover cartões, filtro e somas recalculam |
| plano-pilates | Forma pilates studio (21st.dev) | Fitness | dias da semana em abas, filtros, reserva e lista de espera |
| prancha-skate | Slab skate shop (21st.dev) | Loja | contador de entrada, shape que flutua, troca de cor, "ver na parede", sacola |
| rolo-app-camera | Shutter Roll (21st.dev) | Landing de produto | número em pontos, seletor de filme, assistente de 3 passos |
| planta-portfolio-ia | Synapse Folio (21st.dev) | Portfólio | duotone azul, etiquetas de arquivo, interruptor de trama |
| prensa-editora | Stripe Press | Editorial | grade de capas, filtro, diálogo do livro (Esc, foco) |
| pluma-estudio-3d | Kora 3D creative agency (21st.dev) | Agência 3D | cenas de tela cheia, mascote e letras que seguem o ponteiro, pontos e teclado, formulário |

Código: `src/catalog/sites/authored/*.tsx`, registro e construtor de prompt em `src/catalog/sites/sites.ts` (`replica()`), página em `src/routes/sites/$siteId.tsx` e `index.tsx`. `kit.tsx` ganhou `useScrollVar` (progresso de rolagem em variável CSS).

## Evidências

- Originais estudados no navegador embutido: texto completo e estrutura (Aurea, Glass, Yuko, ZEN, Mosa, Slab, Shutter Roll, Synapse, Stripe Press) e capturas em `capturas-sites/originais/` (12 imagens).
- Réplicas a 375 px e 1366 px: capturas do `check-pages` em `capturas-sites/` (`desktop_sites_ver_<id>.png` e `celular_sites_ver_<id>.png`).
- `tsc --noEmit`: sem erros. Testes: 67 de 67. `check-catalog --write`: sem erros. `vite build`: concluído.
- `check-pages` em `/sites`, nas 12 páginas de detalhe e nas 12 de `/sites/ver/<id>`: **0 problemas** nas duas larguras (sem erro de console, sem rolagem lateral). O script esgotou memória ao rodar tudo de uma vez; rodei em blocos.
- Medido a 375 px: `scrollWidth` igual à largura nas 12 prévias.
- Interações testadas por script no navegador (clique e teclado): kanban (mover, filtrar, soma), pilates (dia, filtro por professora, reserva), loja Brisa (carrinho, aviso, esgotado), skate (cor, parede, sacola), Prensa (filtro, diálogo, Esc, carrinho), Mosaico (abas e seta), Rolo (filme, 3 passos), Sorriso (faixa, setas, fundo escuro com a rolagem), Pluma (seta do teclado e formulário). WebGL da Zênite: contexto criado e quadro desenhado.
- Problemas achados e corrigidos na validação: contexto WebGL perdido no segundo mount (React em desenvolvimento) deixava a abertura da Zênite em branco; degradê do título da Brisa com contraste insuficiente.

## O que não foi verificado ou ficou aquém

- **Lado a lado exato:** não há captura do original e da réplica na mesma largura para todos. Do original só capturei o que a página mostrou no painel (a larguras entre 480 e 800 px). Nenhum original foi capturado a 375 px.
- **AI CRM dashboard e Forma pilates:** não têm demonstração pública; o estudo foi só da imagem de capa. O comportamento é interpretado. Está dito nas notas dos modelos.
- **Fidelidade não medida em pixels:** cores, escalas e espaços foram lidos nas capturas e em estilos computados de poucos elementos (Aurea, Glass); nos demais, a leitura foi visual. Não afirmo igualdade, só a mesma estrutura, ritmo e comportamento.
- **768 px:** não conferi à mão. **Movimento reduzido** e **teclado completo** (Tab em toda a página): implementados (animações paradas, estado final), mas não testados com a preferência ligada. As réplicas têm paleta própria e não seguem o tema claro/escuro do app; o tema do app só afeta a moldura.
- **Rolagem suave por pontos (Pluma):** a troca de cena por teclado funciona; a animação de rolagem não pôde ser observada porque o painel do navegador roda oculto e para animações.
- Animações de entrada (fade) aparecem pela metade nas capturas feitas com o painel oculto; no uso normal terminam em 0,7 s.
- 12º requisito de cobertura ("blog/editorial"): atendido por um catálogo de editora (Stripe Press), não por um blog com artigos. Falta um modelo de blog propriamente dito.
- `check-exports` não se aplica: modelos de site não são peças com exportação. A seção "Antes de publicar" e o prompt foram revisados à mão.
- O botão "Copiar prompt da página" e "do site" continuam iguais nos modelos de uma página; a unificação do rótulo é de outra sessão.
- Publicação e conferência do deploy: ver abaixo.

## Publicação

Commit 5fec432 na main. Deploy da Vercel: success. Em produção (thoth-lab.vercel.app): /sites, /sites/zenite-agencia-webgl, /sites/ver/sorriso-odontologia e /sites/ver/pluma-estudio-3d respondem 200; ids antigos (por exemplo /sites/cais-viagens) respondem 404 por terem saído. Não abri as páginas em produção no navegador: só conferi o código de resposta.
