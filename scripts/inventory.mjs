/**
 * Inventário dos recursos ativos e cobertura da lista pedida (briefing, seção 6), gerados do catálogo.
 *   node scripts/inventory.mjs            grava docs/component-inventory/INVENTARIO-ATIVOS.md
 * Só lê src/catalog/catalog-index.json; não toca no app.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const d = JSON.parse(readFileSync(join(root, 'src/catalog/catalog-index.json'), 'utf8'))
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const hay = (x) => norm([x.id, x.name, ...(x.tags ?? [])].join(' '))

// termos do briefing -> expressões que os procuram (id, nome e etiquetas, sem acento)
const WANTED = {
  components: {
    Botões: /\bbutton|botao/, Inputs: /text-field|\binput|campo de texto/, Textareas: /textarea|area de texto/, Selects: /\bselect|combobox/,
    Checkboxes: /checkbox|caixa de selecao/, 'Radio buttons': /radio/, Switches: /switch|interruptor/, Modais: /dialog|modal|janela/,
    Tooltips: /tooltip|dica/, Popovers: /popover/, Dropdowns: /dropdown|menu suspenso/, Tabs: /\btabs?\b|abas/, Accordions: /accordion|sanfona/,
    Cards: /\bcard|cartao/, Badges: /badge|selo/, Avatares: /avatar/, Breadcrumbs: /breadcrumb|trilha/, Paginação: /pagination|paginacao/,
    Tabelas: /table|tabela|data-list/, Navegação: /navbar|navigation|navegacao|nav-|menu/, Sidebars: /sidebar|barra lateral|app-shell/,
    Headers: /header|cabecalho|top-?bar|navbar/, Notificações: /alert|notific|banner/, Toasts: /toast/, Skeletons: /skeleton|esqueleto/,
    Loaders: /spinner|loader|carregando/, 'Empty states': /empty|vazio/, 'Progress bars': /progress|progresso/,
    Uploads: /upload|dropzone|enviar arquivo|arquivo/, Calendários: /calendar|calendario|date-picker|data/,
  },
  layouts: {
    'Landing pages': /landing|hero|destaque/, Dashboards: /dashboard|painel/, 'Painéis administrativos': /admin|painel|gerenciamento/,
    'Autenticação': /login|auth|entrar|cadastr|sign/, 'Perfil': /profile|perfil/, 'Configurações': /settings|configura/, 'Documentação': /docs|document/,
    'Catálogos': /catalog|loja|vitrine|produtos/, 'Páginas de produto': /product|produto/, 'Tabelas de gerenciamento': /table|tabela|gerenciamento/,
    Onboarding: /onboarding|boas-vindas|primeiros passos/, 'Páginas de erro': /error|erro|404|nao encontrad/, Checkout: /checkout|pagamento|payment/,
  },
  animations: {
    Hover: /hover|ao passar/, 'Transições': /transi/, 'Entradas e saídas': /entrada|entrance|saida|exit|fade/, 'Carregamento': /loading|carreg|spinner/,
    'Feedback de ações': /feedback|confirm|sucesso|check/, Microinterações: /micro|botao|button/, 'Navegação': /menu|nav|tab/, 'Scroll': /scroll|rolagem/,
    'Profundidade': /depth|3d|parallax|profundidade|tilt/, 'SVG': /svg|desenho|draw/, 'CSS': /css/, 'Motion': /motion|spring|mola/,
    Glassmorphism: /glass|vidro/, Neumorphism: /neumorph/, Gradientes: /gradient|degrade/, 'Backgrounds animados': /fundo|background|aurora|shader/,
    'Mesh gradients': /mesh|malha/, 'Noise / granulado': /noise|granul|ruido/, Blur: /blur|desfoque/, Glow: /glow|brilho/, 'Bordas animadas': /border|borda/,
    'Efeitos de cursor': /cursor/, 'Elementos flutuantes': /float|flutu|antigravity/, '3D': /3d|globe|cube|cubo/,
  },
}

let md = `# Inventário dos recursos ativos

Gerado por \`node scripts/inventory.mjs\` a partir de \`src/catalog/catalog-index.json\` (${new Date().toISOString().slice(0, 10)}).
Totais: **${d.components.length}** componentes React, **${d.animations.length}** animações (inclui as famílias), **${d.layouts.length}** modelos de tela, **${d.examples.length}** exemplos. O Kit HTML (85 peças) tem inventário próprio em \`src/catalog/kit\`.

Status de cada recurso hoje: **cadastrado** (existe e passa nas conferências automáticas). Nenhum está "testado" ou "validado": isso depende do QA no navegador (\`docs/audits/\`).

## Cobertura da lista pedida no briefing (seção 6)
Uma linha por termo; "peças" = quantas do catálogo casam com o termo (por id, nome ou etiqueta). **0 = lacuna real a conferir**, não prova de ausência (o nome pode ser diferente).

`
const section = (title, key) => {
  const items = d[key]
  let out = `\n### ${title}\n\n| Termo | Peças | Exemplos |\n|---|---|---|\n`
  const gaps = []
  for (const [term, rx] of Object.entries(WANTED[key])) {
    const hits = items.filter((x) => rx.test(hay(x)))
    if (!hits.length) gaps.push(term)
    out += `| ${term} | ${hits.length} | ${hits.slice(0, 4).map((h) => h.id).join(', ') || '—'} |\n`
  }
  out += gaps.length ? `\n**Sem nenhuma peça encontrada:** ${gaps.join(', ')}.\n` : '\nTodos os termos têm ao menos uma peça.\n'
  return out
}
md += `
## Leitura crítica da cobertura (feita à mão sobre a tabela)
- **Fortes:** botões, campos, seleção, modais, abas, cartões, selos, avatares, paginação, tabelas, toasts, esqueletos, estados vazios, progresso, envio de arquivos.
- **Fracos (uma peça só ou aproximada):** Headers (apenas \`navigation-menu\`, sem cabeçalho de aplicativo dedicado), Sidebars (apenas \`sidebar\`), Calendários (apenas \`date-picker\`, sem calendário de mês completo nem agenda), Uploads (apenas \`dropzone\`, sem lista de arquivos com progresso).
- **Lacunas reais:** modelo de **página de documentação**; efeitos de **neumorfismo** e **mesh gradient**.
- O casamento é por nome e etiqueta; um termo com acertos não garante que a peça esteja completa ou testada.
`
md += section('Componentes (6.1)', 'components') + section('Páginas e layouts (6.2)', 'layouts') + section('Animações e efeitos (6.3 e 6.5)', 'animations')

const table = (title, items) => `\n## ${title}\n\n| ID | Nome | Categoria | Etiquetas |\n|---|---|---|---|\n` + items.map((x) => `| \`${x.id}\` | ${x.name} | ${x.category} | ${(x.tags ?? []).slice(0, 5).join(', ')} |`).join('\n') + '\n'
md += table('Componentes', d.components) + table('Modelos de tela', d.layouts) + table('Animações (inclui as 11 famílias)', d.animations)

mkdirSync(join(root, 'docs/component-inventory'), { recursive: true })
writeFileSync(join(root, 'docs/component-inventory/INVENTARIO-ATIVOS.md'), md)
console.log('inventário gravado:', md.length, 'caracteres')
for (const key of ['components', 'layouts', 'animations']) {
  const gaps = Object.entries(WANTED[key]).filter(([, rx]) => !d[key].some((x) => rx.test(hay(x)))).map(([t]) => t)
  console.log(key.padEnd(11), 'lacunas:', gaps.length ? gaps.join(', ') : 'nenhuma')
}
