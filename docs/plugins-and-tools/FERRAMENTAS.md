# Ferramentas, skills e MCP avaliados (25/11/2026)

**Resultado: nenhuma foi instalada.** Motivos: rodam na configuração global do Claude Code (fora do repositório), o conteúdo foi visto só por agregadores (não li os arquivos nos repositórios oficiais) e, para o THOTH, ou duplicam o que já existe ou não têm uso claro. A decisão pode ser revista; o passo a passo de cada uma está abaixo para quando valer a pena.

Licenças e popularidade abaixo vêm de resultados de busca e de páginas de terceiros. **Confirme no repositório oficial antes de instalar.**

| Ferramenta | O que é | Licença (não confirmada no GitHub) | Conta/chave | Veredito para o THOTH |
|---|---|---|---|---|
| Anthropic `frontend-design` | Skill de direção de design para o Claude Code | Conflito: Apache-2.0 na cópia de `anthropics/skills`; sem arquivo de licença apontado em `anthropics/claude-code` | Não | **Candidata mais útil.** Já existem 6 skills do projeto em `.claude/skills` (criação e auditoria de peças); avaliar depois de ler o `SKILL.md` oficial |
| `vercel-labs/agent-skills` (`react-best-practices`, `web-design-guidelines`) | Regras de desempenho React e auditoria de UI | MIT | Não | **Candidata.** Sobrepõe o que `element-auditor` já faz; ler as regras antes e usar só se acrescentar |
| UI/UX Pro Max (`nextlevelbuilder`) | Skill de decisões de UI/UX | MIT | Não | **Não instalar agora.** Cobre estilos e paletas; o THOTH já tem identidade decidida (ADR 0012) |
| shadcn/ui MCP (oficial) | Servidor MCP para consultar o registro do shadcn | Ver repositório oficial | Não (o da comunidade pede token do GitHub para limite de taxa) | **Não.** O THOTH tem catálogo próprio (ADR 0002) e não usa bibliotecas de interface (ADR 0006) |
| 21st.dev / Magic UI | Registros de componentes | Variável por componente | Alguns pedem conta | **Não.** Já são referências de estudo (`docs/referencias-21st.md`); copiar código exige checar a licença de cada peça |
| Playwright | Automação de navegador | Apache-2.0 | Não | **Não.** O projeto já tem QA próprio em Chrome (`scripts/check-pieces.mjs`, `scripts/lib/chrome.mjs`); instalar duplicaria |
| Figma MCP | Leitura e escrita de arquivos Figma | Serviço pago/conta | **Sim** (conta Figma) | Já disponível nesta máquina; usar só se houver um arquivo Figma do THOTH |
| Emil Kowalski (skills) | Princípios de animação e interface | Não pesquisado | — | Não avaliado: sem fonte confiável encontrada |
| Penpot | Alternativa open source ao Figma | Não pesquisado | — | Não avaliado |

## Como instalar (se decidir)

Sempre leia o código da skill no repositório oficial antes: ela instrui o modelo e pode pedir comandos.

- Skills da Vercel: `npx skills add vercel-labs/agent-skills`
- shadcn MCP oficial: `pnpm dlx shadcn@latest mcp init --client claude` (ou `.mcp.json` com `npx shadcn@latest mcp`); depois reinicie o Claude Code e confira com `/mcp`
- `frontend-design`: pelo marketplace de plugins do Claude Code (`/plugin`)

Para atualizar ou remover: `/plugin` (plugins) ou apague a pasta da skill em `.claude/skills`; MCP, remova a entrada de `.mcp.json`.

## Fontes consultadas

- [Frontend Design (marketplace da Claude)](https://claude.com/marketplace/plugins/frontend-design)
- [shadcn/ui: MCP](https://ui.shadcn.com/docs/mcp)
- [vercel-labs/agent-skills (cópia do README)](https://cdn.jsdelivr.net/gh/akikungz/vercel-agent-skills@main/README.md)
- [UI UX Pro Max (GitHub)](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
