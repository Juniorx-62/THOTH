# UI Lab

Laboratório de componentes com seletor de **26 identidades visuais**: as 10 direções do briefing (B01 a B10) e as 16 geradas no THOTH (T01 a T16: propostas iniciais, ADR 0012, ADR 0013 e variações A a L).

- **Código:** [App.tsx](App.tsx), arquivo único (React + Tailwind CSS + lucide-react). TypeScript estrito.
- **HTML único para abrir ou publicar:** [ui-lab.html](ui-lab.html).
- **Recompilar:** `node node_modules/vite/bin/vite.js build --config docs/identity/ui-lab/vite.config.ts` e depois `python docs/identity/ui-lab/inline.py`.
- **Checar tipos:** `node node_modules/typescript/bin/tsc -p docs/identity/ui-lab/tsconfig.json`.
- **Atalhos:** `[` e `]` trocam de identidade, `M` alterna claro/escuro, `Ctrl+K` / `⌘K` foca o seletor.
- O texto e o rótulo sobre o accent são calculados (preto ou branco; o texto de destaque é escurecido ou clareado até 4,5:1 sobre o cartão). A faixa "Paleta e contraste" mostra as razões reais.
- `lucide-react` é dependência **de desenvolvimento** do THOTH, usada só aqui.
