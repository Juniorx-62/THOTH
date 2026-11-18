# 0005 · O Kit HTML em iframes `srcdoc` da mesma origem

**Contexto.** A biblioteca Orthos UI tem estilos e scripts globais que não podem tocar o app.

**Decisão.** Cada demo do Kit roda num `<iframe srcdoc>` com a biblioteca inteira, **sem** `sandbox`: o app lê o `contentDocument` para acompanhar a altura e trocar o tema sem recarregar. É isolamento de estilo, não de segurança.

**Consequências.** Só `kit:import` (conteúdo próprio e versionado) alimenta o `KitFrame`. HTML de quem usa o THOTH nunca vai para ele, e sim para o sandbox do Editor ([0004](0004-sandbox-sem-same-origin.md)). Mudanças no Kit nascem no projeto Orthos UI (skill `html-kit-creator`).
