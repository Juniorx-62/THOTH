# Replicar o site: Vila · clínica de saúde

> Prompt gerado pelo THOTH. Tecnologia: React 19 + TypeScript + Tailwind CSS 4. Página tratada neste prompt: **Início** (o site tem uma única página, com rolagem).

## Objetivo

Site de uma clínica: especialidades com preço, equipe com registro profissional, convênios e agendamento que valida e confirma. Segmento: Saúde.

## Páginas

- Início ← página deste prompt

## Direção visual e de texto

Calma e confiável: branco-gelo com verde-sálvia, tipografia amigável, rostos e registros profissionais e agendamento que valida.

Cores citadas na especificação: `#f5f8f5`, `#17261f`, `#2f7d5b`, `#e3eee6`.

## Estrutura, textos e comportamento

Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma clínica: especialidades com preço, equipe com registro profissional, convênios e agendamento que valida e confirma.

Direção de arte: Branco-gelo (#f5f8f5), tinta (#17261f), verde-sálvia (#2f7d5b) e verde claro (#e3eee6).

Estrutura: barra com marca; abertura com selo, título "Cuidado que começa ouvindo." e retrato; quatro especialidades com preço e convênios; equipe de três com CRM; três passos; cartão verde de agendamento; perguntas; rodapé.

Interação: formulário de agendamento (especialidade, nome, telefone, dia) que valida e confirma no lugar.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.

## Requisitos técnicos

- Layout responsivo (375, 768 e 1280 px) com container queries; nada rola de lado.
- Temas por tokens de cor (variáveis CSS); sem cor fixa na interface além das do próprio conteúdo do site.
- Acessibilidade: landmarks (header, main, footer), um único h1, títulos em ordem, foco visível, teclado completo, contraste AA e `prefers-reduced-motion` respeitado.
- Imagens com `alt` descritivo (ou `alt=""` quando decorativas), `width`/`height` e `loading="lazy"` abaixo da dobra.
- Componentes pequenos e reutilizáveis, um arquivo por seção; sem dependências além de React e Tailwind CSS 4.
- Textos em português do Brasil, específicos do assunto, com dados de exemplo plausíveis. Nada de "Lorem ipsum".

## Dependências

- `react` e `react-dom` 19; Tailwind CSS 4. Ícones: SVG inline. Nenhuma outra biblioteca.

## Antes de terminar, confira

- [ ] Registro profissional de cada profissional
- [ ] Agendamento com validação e confirmação
- [ ] Aviso de privacidade para dados de saúde (LGPD)
- [ ] Um único h1 por página e hierarquia de títulos sem saltos
- [ ] Contraste AA nos dois temas e foco visível no teclado
- [ ] Imagens com largura e altura definidas e texto alternativo
- [ ] Título, descrição e imagem de compartilhamento por página
