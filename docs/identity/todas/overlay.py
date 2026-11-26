"""Gera overlay.css (camadas de todas as identidades, para aplicar sobre o site) e identidades.json (metadados).
Fonte: camadas A a L recuperadas do Git (commit fe84491), tokens das ADR 0012 e 0013 (commits 790f8f4 e 3de8bf5)
e as duas propostas iniciais (derivadas de 4 cores). Uso: python docs/identity/todas/overlay.py
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import referencias2 as r2

here = os.path.dirname(os.path.abspath(__file__))
tmp = os.path.join(here, 'tmp')


def rd(p):
    return open(p, encoding='utf-8').read()


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def cr(a, b):
    hi, lo = sorted([lum(a), lum(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def mix(a, b, t):
    x = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    y = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(round(p + (q - p) * t) for p, q in zip(x, y))


def ensure(c, against, mn, toward):
    for _ in range(24):
        if cr(c, against) >= mn:
            break
        c = mix(c, toward, .08)
    return c


# ── 1) A a L (e G antiga) recuperadas ──
old = rd(os.path.join(tmp, 'identities.old.css'))
blocks = re.findall(r"\[data-identity='(\w)'\]\[data-theme='(\w+)'\]\s*\{([^}]*)\}", old)
TOK = {}
for i, th, body in blocks:
    TOK[(i, th)] = dict(re.findall(r'--color-([\w-]+):\s*(#[0-9a-fA-F]{6})', body))

# ── 2) ADR 0012 e 0013: tokens do site naquela época ──
def adr_tokens(src):
    s = rd(src)
    a = s.index('export const colors')
    mid = s.index('  light: {', a)
    end = s.index('/** Syntax highlighting')
    out = {}
    for th, blk in (('dark', s[a:mid]), ('light', s[mid:end])):
        out[th] = {k.strip("'"): v for k, v in re.findall(r"\n\s+('?[\w-]+'?):\s*'(#[0-9A-Fa-f]{6})'", blk)}
    return out


for key, f in (('t03', 'source.0012.ts'), ('t04', 'source.0013.ts')):
    t = adr_tokens(os.path.join(tmp, f))
    for th in ('dark', 'light'):
        TOK[(key, th)] = t[th]

# ── 3) propostas iniciais: tokens derivados de bg, cartão, borda e acento ──
def derive(bg, card, border, accent, accent2, dark):
    toward = '#ffffff' if dark else '#000000'
    fg = mix(bg, '#ffffff', .93) if dark else mix(bg, '#000000', .93)
    muted = mix(bg, '#ffffff', .64) if dark else mix(bg, '#000000', .68)
    subtle = mix(bg, '#ffffff', .50) if dark else mix(bg, '#000000', .56)
    onacc = '#000000' if cr('#000000', accent) >= cr('#ffffff', accent) else '#ffffff'
    emph = ensure(accent, bg, 4.5, toward)
    elev = mix(card, toward, .04)
    return {
        'background': bg, 'background-subtle': mix(bg, card, .5), 'surface': card, 'surface-elevated': elev, 'surface-overlay': mix(card, toward, .08),
        'muted': elev, 'border': border, 'border-strong': ensure(mix(border, toward, .4), card, 3, toward), 'fg': fg, 'fg-muted': muted, 'fg-subtle': subtle,
        'fg-disabled': mix(bg, toward, .3), 'primary': accent, 'primary-hover': mix(accent, toward, .12), 'primary-fg': onacc, 'primary-emphasis': emph,
        'secondary': elev, 'secondary-hover': mix(elev, toward, .05), 'secondary-fg': fg, 'accent': accent2, 'accent-fg': '#000000' if cr('#000000', accent2) >= cr('#ffffff', accent2) else '#ffffff',
        'ring': emph, 'chart-1': accent, 'chart-2': accent2, 'chart-3': muted, 'chart-4': subtle, 'chart-5': border,
    }


TOK[('t01', 'dark')] = derive('#0b0e13', '#12161d', '#283040', '#e8a93b', '#6fa3e8', True)
TOK[('t01', 'light')] = derive('#faf8f3', '#ffffff', '#ddd6c7', '#e8a93b', '#2f5fa8', False)
TOK[('t02', 'dark')] = derive('#08110f', '#0f1c19', '#243b36', '#3dd6a3', '#f27a5e', True)
TOK[('t02', 'light')] = derive('#f3f8f6', '#ffffff', '#c9dbd4', '#0b7a58', '#b8412a', False)

# ── 3b) 2ª leva de referências (N a P) ──
for i in r2.P:
    for th in ('dark', 'light'):
        TOK[(i, th)] = r2.tokens(i, th)

# ── 4) lista e metadados ──
LIST = [
    ('l', 'L · Laranja vivo', 'Laranja-vermelho, branco e preto: em vigor no site (escolhida)', 'vigor'),
    ('m', 'Escriba Malaquita', 'Lima, menta e verdes, títulos serifados (anterior)', 'camada'),
    ('g', 'G · Escriba', 'Pergaminho, tinta e cinábrio; títulos serifados e régua', 'camada'),
    ('a', 'A · Editorial', 'Grafite, marfim e violeta; títulos serifados', 'camada'),
    ('b', 'B · Clara', 'Areia, carvão e verde ácido; cantos generosos', 'camada'),
    ('c', 'C · Técnica', 'Preto azulado, branco e ciano; cantos retos', 'camada'),
    ('d', 'D · Ouro moderno', 'Tinta quente, ouro na ação e violeta de apoio', 'camada'),
    ('e', 'E · Aurora', 'Tinta violeta, violeta vivo e menta', 'camada'),
    ('f', 'F · Neutro suave', 'Pedra quente, violeta contido, ouro queimado', 'camada'),
    ('h', 'H · Lima', 'Lima, verde-floresta e menta (referência sua)', 'camada'),
    ('i', 'I · Violeta e amarelo', 'Violeta profundo e amarelo na ação (referência sua)', 'camada'),
    ('j', 'J · Ciano e rosa', 'Ciano gelado e rosa vivo (referência sua)', 'camada'),
    ('k', 'K · Magenta e preto', 'Preto puro e um magenta (referência sua)', 'camada'),
    ('n', 'N · Floresta e carmesim', 'Verde-floresta, carvão e carmesim; títulos serifados (referência sua)', 'camada'),
    ('o', 'O · Limão e lavanda', 'Limão, carvão e lavanda elétrica; títulos pesados (referência sua)', 'camada'),
    ('p', 'P · Mocha e âmbar', 'Mocha, âmbar queimado e champanhe; títulos serifados (referência sua)', 'camada'),
    ('t04', 'Violeta e ouro', 'ADR 0013, padrão anterior', 'adr'),
    ('t03', 'Grafite e índigo', 'ADR 0012', 'adr'),
    ('t01', 'Obsidiana e âmbar', 'Proposta inicial B (tokens derivados)', 'inicial'),
    ('t02', 'Verdigris e coral', 'Proposta inicial C (tokens derivados)', 'inicial'),
]
import subprocess
cur = subprocess.run(['git', 'show', 'c171f54:brand/tokens/colors.css'], capture_output=True, text=True, encoding='utf-8', cwd=os.path.abspath(os.path.join(here, '..', '..', '..'))).stdout
for th, rx in (('dark', r"(?::root,\s*)?\[data-theme='dark'\]"), ('light', r"\[data-theme='light'\]")):
    m = re.search(rx + r"\s*\{([^}]*)\}", cur)
    TOK[('m', th)] = dict(re.findall(r'--color-([\w-]+):\s*(#[0-9A-Fa-f]{6})', m.group(1)))

meta = []
for i, name, about, kind in LIST:
    row = {'id': i, 'name': name, 'about': about, 'kind': kind}
    for th in ('dark', 'light'):
        t = TOK[(i, th)]
        row[th] = {
            'sw': [t['background'], t['surface'], t['primary'], t['accent']],
            'btn': round(cr(t['primary-fg'], t['primary']), 1),
            'txt': round(cr(t['fg'], t['background']), 1),
            'link': round(cr(t['primary-emphasis'], t['background']), 1),
        }
    meta.append(row)
json.dump(meta, open(os.path.join(here, 'identidades.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ── 5) CSS da camada ──
css = '/* gerado por overlay.py: aplicar sobre o site com data-identity="<id>" */\n'
css += old  # A a L (e G) como eram no site
for i in ('t01', 't02', 't03', 't04'):
    for th in ('dark', 'light'):
        body = ''.join('  --color-%s: %s;\n' % (k, v) for k, v in TOK[(i, th)].items() if not k.startswith('syntax'))
        css += "[data-identity='%s'][data-theme='%s'] {\n%s}\n" % (i, th, body)
    # cantos da época
    css += "[data-identity='%s'] {\n  --radius-xs: 4px;\n  --radius-sm: 6px;\n  --radius-md: 8px;\n  --radius-lg: 10px;\n  --radius-xl: 14px;\n  --radius-2xl: 20px;\n}\n" % i
css += r2.css()
# neutraliza a estrutura da Escriba Malaquita nas identidades antigas que não a tinham (especificidade baixa: as regras das próprias camadas vencem)
css += """
:where(html[data-identity]:not([data-identity='g'])) .font-display { font-family: var(--font-sans); font-weight: 600; letter-spacing: -0.025em; }
:where(html[data-identity]:not([data-identity='g'])) .page-rule { border-bottom-color: var(--color-border); }
:where(html[data-identity]:not([data-identity='g'])) .page-rule::after { display: none; }
:where(html[data-identity]:not([data-identity='g'])) .crop-marks::before { display: none; }
:where(html[data-identity]:not([data-identity='g'])) .text-shimmer { color: var(--color-fg); background-image: linear-gradient(100deg, var(--color-fg) 40%, var(--color-accent) 50%, var(--color-fg) 60%); background-size: 200% 100%; background-position: 100% 0; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; font-style: normal; animation: shimmer 7s linear 1.2s infinite; }
"""
open(os.path.join(here, 'overlay.css'), 'w', encoding='utf-8').write(css)
print(len(meta), 'identidades;', len(css) // 1024, 'KB de CSS')
for r in meta:
    print(r['id'].ljust(4), r['name'].ljust(24), 'botão escuro/claro', r['dark']['btn'], r['light']['btn'])
