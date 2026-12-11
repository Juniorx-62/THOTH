# Onde a documentação e o código divergem

As divergências encontradas em 17/11/2026 foram corrigidas em 18/11/2026: `docs/ARCHITECTURE.md`, `CONVENTIONS.md`, `ADDING_CONTENT.md` e `TEXTOS.md` descrevem o código atual (`files: [{ name, path }]`, `react-dom` nos imports permitidos, `files` completo para o Editor, categorias, Kit HTML escrito no Orthos UI, fronteira de confiança do `KitFrame`). Siga o código; ao achar uma divergência nova, acrescente-a aqui com o arquivo que prova o comportamento real.

| Documento | O que diz | O que o código faz | Prova |
| --- | --- | --- | --- |
| README, contagens de peças | números fixos | os números mudam a cada lote | `npm run check:catalog` imprime as contagens atuais |
