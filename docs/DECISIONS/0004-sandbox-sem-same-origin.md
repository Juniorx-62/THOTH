# 0004 · Sandbox sem `allow-same-origin`, e sem CSP

**Contexto.** O Editor de código e o "Validar agora" executam código que não é do THOTH.

**Decisão.**

- Esse código roda em `<iframe sandbox>` **sem** `allow-same-origin` (origem opaca): sem acesso ao DOM, aos cookies ou ao armazenamento do THOTH. Os atributos ficam em `features/sandbox/sandbox.ts` (`SANDBOX_PLAYGROUND`, `SANDBOX_VALIDATION`). As mensagens só são aceitas da própria janela do iframe e com marca.
- As páginas recebem `X-Content-Type-Options`, `Referrer-Policy` e `X-Frame-Options` (`src/start.ts`).
- **Não** há `Content-Security-Policy`: documentos `srcdoc` herdam a política da página, e o sandbox precisa de esm.sh, jsDelivr, Google Fonts e scripts embutidos.

**Consequências.** Nunca acrescentar `allow-same-origin` a esses iframes. Uma CSP só entra com um plano que mantenha o sandbox funcionando, testado no Editor e no "Validar agora".
