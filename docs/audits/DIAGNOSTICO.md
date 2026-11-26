# Diagnóstico do THOTH (25/11/2026)

Registro do diagnóstico entregue no início da sessão e do que mudou desde então. Fonte: leitura do repositório, `npm run verify`, build e abertura das telas no navegador.

## Estado encontrado
| Área | Achado | Hoje |
|---|---|---|
| Dependências | `node_modules` vazio; `tsc` e `vite` não rodavam | Instaladas (`bun install`) |
| Camadas | `data/` importava `features/` (reprova `check:deps`) | Corrigido (`src/data/logo-guard.ts`) |
| Identidade | Camadas de fundo quase iguais (1,06:1), azul único, textura genérica, logo só uma letra | Identidade O aplicada, símbolo crescente + losango, sem textura (ADR 0017) |
| Catálogo | 154 animações reduzidas a 11 entradas por consolidação em famílias | 165 cartões (ADR 0018) |
| Peso | Pacote `catalog` 1,9 MB; `public/` 76 MB; JPEGs do Kit de 400 a 900 KB | **Aberto** |
| Qualidade medida | Auditoria noturna de 23/11 com etapas "NÃO VALIDADAS" | QA em andamento |
| Memória | Sem registro do que foi removido | `archive/` (49 arquivos), Recuperados, guarda no `verify` |

## Pontos fortes preservados
Catálogo como código, arquitetura em camadas com `check:deps`, estratégia local-first, navegação enxuta, busca global e favoritos, exportação dos arquivos reais, validação automática.

## Regressões encontradas
1. Galeria de animações escondida em famílias (corrigida).
2. Fundos removidos sem aviso (8 restaurados).
3. Serifa e régua da identidade intermediária (retiradas por decisão do usuário).

## Funcionalidades questionáveis (opinião, não validada com uso)
Inspirações (159 itens) é curadoria, não laboratório; Estúdio de shaders está na primeira versão; famílias de animação duplicam os efeitos que agrupam.

## Oportunidades abertas
Central de Prompts, níveis cadastrado/testado/validado nas peças, coleções, tutoriais por peça, redução de peso, modelo de página de documentação, calendário completo.

Ver também `docs/CHECKLIST-PEDIDOS.md` (pedidos × estado) e `TASKS.md`.
