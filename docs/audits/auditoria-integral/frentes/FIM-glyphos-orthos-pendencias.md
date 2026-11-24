# Fim da auditoria: pendências do GLYPHOS e do Orthos UI (24/11)

Diário do agente. Regra: `EM VOO` antes de editar, `FEITO` só depois do verde. Sem commit.

## Diário

- FEITO: GLYPHOS `.gitignore` | F12-01 (`.env`, `.env.*`) | verificado no diff; sem teste automático (arquivo de configuração).
- FEITO: Orthos UI `.gitignore` | F12-01 | idem.
- FEITO: GLYPHOS `src/start.ts` | F12-03 (comentário aponta `docs/audits/2026-11-fase-7.md`, SEC-02) | `tsc`.
- FEITO: GLYPHOS `scripts/validation/licenses.ts` | F12-06 (`url` de licenças e fontes exige `https:`; as marcas já eram validadas por `URL_RE` em `scripts/lib/catalog.ts:95`) | `check:licenses` verde.
- THOTH `.gitignore` (F12-01): fora do escopo deste agente (não editar o THOTH); fica para o agente do THOTH.
- FEITO: GLYPHOS `route-states.tsx`, `CreationsLibrary.tsx` (2), `IconDetail.tsx` (3), `routes/categories/$categoryId.tsx` (1) | F10-10 (`<Link className={buttonClass()}>` com `UiIcon`; fim dos `<Link><Button>`) | `tsc` e Playwright: 0 `a button` em /library, /icons/arrow-right, /categories/arrows, 404.
- FEITO: GLYPHOS `routes/__root.tsx` + `route-states.tsx` | F10-07 (o título genérico da raiz saía antes do `<title>` do 404 e vencia; removido, o 404 e o erro têm o seu) | Playwright: `document.title` = "Página não encontrada · GLYPHOS" no 404 de rota e de ícone, e o HTML do servidor (404) traz só esse `<title>`; /icons e / mantêm o seu.
- PARCIAL: GLYPHOS `routes/categories/index.tsx:129` | F10-08 (chips de categoria `min-h-[24px]`) | altura medida passou de 22 para 23,5 px (154 chips, sem rolagem horizontal a 1280 e 390); não chegou a 24 por causa da escala do conteúdo, abaixo de 24 só nesse caso. Links de texto das migalhas e do índice: aceitos (exceção de espaçamento da WCAG 2.5.8, links em texto corrido).
- FEITO: Orthos `src/orthos.js` (toaster) | F10-11 (nome do canto do topo: "Notificações no topo (Alt+T)") | Playwright: os dois `section` têm nomes distintos.
- FEITO: Orthos `tests/componentes.html` | F11-03 (aviso de largura mínima, visível abaixo de 1024 px) | Playwright: oculto a 1280, visível a 800; suíte 301/301 a 1280.
- FEITO: Orthos `index.html`, `site/site.js` | F14-08 (nome do botão de tema e da marca = texto visível; `aria-label` removido, espaço entre "Orthos" e "UI") | Playwright: link "Orthos UI" e botão "Tema escuro/claro" achados por nome.
- ACEITO: F14-08 OTP | colar funciona (o manipulador trata o texto colado e chama `preventDefault`, o que o Lighthouse sinaliza por heurística): Playwright colou "123456" e o campo ficou com 123456.
- FEITO: Orthos `src/orthos.js` (datepicker `render`) | F4-17 (um dia sempre entra no Tab) | Playwright: 1 dia com tabindex 0 em 3 trocas de mês. `build.py` e `build.py --check` verdes.
- JÁ RESOLVIDO: F4-14 (`ac-bars__bar` já tem `role="img"` e `aria-label`). F12-06: as marcas já eram validadas (`URL_RE`); o que faltava (licenças e fontes) entrou no `check:licenses`.

## Aceitos, com motivo
- F6-04 (contagem das abas ignora o estilo): decisão de interface; contar por tipo exigiria 4 consultas por tecla. F6-05, F6-06, F6-07, F6-09: editorial/produto. F6-08: renomear muda URL e componente exportado. F6-10, F6-11, F7-04, F7-16: evolução.
- F7-03, F7-09, F7-13, F7-14, F7-15: já aceitos no relatório da frente (comportamento documentado ou sem efeito hoje).
- F11-02: o modelo copiável usa `main` certo quando standalone; o aninhamento vem do site (decisão do dono). F4-06: exige reestruturar o calendário e conferir com leitor de tela real. F4-15: ajuste de design. F5-15: `role="group"` é CSS puro, documentar. F5-16 a F5-18, F8-04, F8-11, F8-13: já aceitos. F8-09, F8-10, F8-12: decisão de contrato/design.
- F12-01 no THOTH: fora do escopo (não editar o THOTH); `.gitignore` do THOTH continua sem `.env`.

## Validação final
GLYPHOS: `npm run typecheck`, `npm test` e `npm run verify` verdes. Orthos: `build.py --check` em dia, suíte 301/301 a 1280 px.
