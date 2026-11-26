"""Gera quadro.html: quadro de validação da identidade em vigor (O · Limão e lavanda), a partir dos tokens reais.
Uso: python docs/identity/quadro/build.py   (antes: node ...shots5.mjs para atualizar img/)
O HTML não leva <html>/<head>/<body>: serve como página de artefato.
"""
import base64, os, re

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..', '..', '..'))


def rd(*p):
    return open(os.path.join(root, *p), encoding='utf-8').read()


css = rd('brand', 'tokens', 'colors.css')


def block(sel_re):
    m = re.search(sel_re + r"\s*\{([^}]*)\}", css)
    return dict(re.findall(r'--color-([\w-]+):\s*(#[0-9A-Fa-f]{6})', m.group(1)))


T = {'dark': block(r"(?::root,\s*)?\[data-theme='dark'\]"), 'light': block(r"\[data-theme='light'\]")}


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def cr(a, b):
    hi, lo = sorted([lum(a), lum(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def b64(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())


def svg(name):
    s = rd('brand', 'logo', name)
    s = re.sub(r'<title>.*?</title>', '', s, flags=re.S)
    return re.sub(r'\swidth="[\d.]+"\sheight="[\d.]+"', ' width="100%"', s, count=1)


def tokens_css(t):
    keys = ['background', 'background-subtle', 'surface', 'surface-elevated', 'muted', 'border', 'border-strong', 'fg', 'fg-muted', 'fg-subtle', 'primary', 'primary-hover', 'primary-fg', 'primary-emphasis', 'secondary', 'accent', 'accent-fg', 'ring', 'success', 'warning', 'error', 'info']
    return ''.join('--%s:%s;' % (k, t[k]) for k in keys)


def swatch_group(theme):
    groups = [
        ('Neutros', ['background', 'background-subtle', 'surface', 'surface-elevated', 'muted', 'border', 'border-strong', 'fg', 'fg-muted', 'fg-subtle', 'fg-disabled']),
        ('Marca', ['primary', 'primary-hover', 'primary-fg', 'primary-emphasis', 'accent', 'accent-fg', 'ring']),
        ('Estados', ['success', 'warning', 'error', 'info']),
        ('Dados', ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']),
    ]
    out = ''
    for name, ks in groups:
        out += '<div class="grp"><h4 class="mono">%s</h4><div class="sw">' % name
        for k in ks:
            v = T[theme][k]
            out += '<div class="s"><i style="background:%s"></i><b class="mono">%s</b><code>%s</code></div>' % (v, k, v)
        out += '</div></div>'
    return out


def contrast_rows(theme):
    t = T[theme]
    pairs = [
        ('Texto / fundo', 'fg', 'background', 4.5), ('Texto secundário / superfície', 'fg-muted', 'surface', 4.5),
        ('Texto terciário / superfície', 'fg-subtle', 'surface', 4.5), ('Texto do botão / botão (limão)', 'primary-fg', 'primary', 4.5),
        ('Destaque (links) / fundo', 'primary-emphasis', 'background', 4.5), ('Acento / superfície', 'accent', 'surface', 3),
        ('Rótulo sobre acento', 'accent-fg', 'accent', 4.5), ('Foco / fundo', 'ring', 'background', 3),
        ('Erro / superfície', 'error', 'surface', 3), ('Sucesso / superfície', 'success', 'surface', 3),
    ]
    rows = ''
    for label, a, b, mn in pairs:
        r = cr(t[a], t[b])
        ok = r >= mn
        rows += '<tr><td>%s</td><td class="n">%.1f:1</td><td class="n">%s</td><td class="%s">%s</td></tr>' % (label, r, ('%.1f' % mn).replace('.0', ''), 'ok' if ok else 'no', 'passa' if ok else 'falha')
    return rows


shots = {}
for name in ['inicio', 'componentes', 'guias', 'config', 'celular']:
    for th in ['dark', 'light']:
        shots[(name, th)] = b64(os.path.join(here, 'img', '%s-%s.jpg' % (name, th)), 'image/jpeg')

labels = [('inicio', 'Início'), ('componentes', 'Componentes'), ('guias', 'Guias'), ('config', 'Configurações'), ('celular', 'Celular')]
tabs = ''.join('<button type="button" class="tab" data-tab="%s" aria-selected="%s">%s</button>' % (k, 'true' if i == 0 else 'false', v) for i, (k, v) in enumerate(labels))
panels = ''
for i, (k, v) in enumerate(labels):
    panels += '<figure class="shot%s" data-panel="%s"%s><img class="on-dark" src="%s" alt="%s no tema escuro"><img class="on-light" src="%s" alt="%s no tema claro"><figcaption class="mono">%s · captura real do site</figcaption></figure>' % (' phone' if k == 'celular' else '', k, '' if i == 0 else ' hidden', shots[(k, 'dark')], v, shots[(k, 'light')], v, v)

btn_dark = cr(T['dark']['primary-fg'], T['dark']['primary'])
btn_light = cr(T['light']['primary-fg'], T['light']['primary'])
criteria = [
    ('Identidade', 'A personalidade é reconhecível?', 'Limão sobre carvão, lavanda de apoio, títulos pesados e apertados, cantos médios. A leitura de "personalidade" é sua.'),
    ('Identidade', 'A paleta tem hierarquia?', 'Ação em limão, seleção e marca em lavanda, o resto neutro; estados em cores próprias (aviso em laranja, erro em vermelho-rosado). Medido: texto carvão sobre o limão, %.0f:1.' % btn_dark),
    ('Identidade', 'A tipografia é consistente?', 'Uma família de interface (Geist) com títulos em peso 800 e Geist Mono nos rótulos.'),
    ('Usabilidade', 'A tarefa principal é óbvia?', 'No início: "Explorar componentes" é o único botão limão. Precisa do seu olhar.'),
    ('Usabilidade', 'A navegação é previsível?', 'Não mudei a estrutura do menu. Só as cores e o indicador de seleção (lavanda).'),
    ('Usabilidade', 'O conteúdo é fácil de escanear?', 'Títulos pesados e maiores separam as seções. Precisa do seu olhar.'),
    ('Implementação', 'Responsivo em larguras reais?', 'Conferido em 1440 e 390 px, sem rolagem lateral, em início, Componentes, Guias e Configurações.'),
    ('Implementação', 'Teclado e foco funcionam?', 'O anel de foco é limão no escuro e mostarda no claro, com contraste de 3:1 ou mais. Não testei com leitor de tela.'),
    ('Implementação', 'Estados e feedback estão completos?', 'Os estados dos componentes seguem os do THOTH; não refiz cada um. Veja a seção de componentes abaixo.'),
    ('Acabamento', 'Sem ruído decorativo?', 'Sem textura, régua nem marcas de corte. Resta o movimento das frases do início. No tema claro o botão limão tem um contorno fino para não se perder no fundo.'),
    ('Acabamento', 'A animação tem propósito?', 'Só nas frases do início (entrada, termo que alterna, brilho do cursor). Respeita "reduzir movimento".'),
    ('Acabamento', 'Sem desalinhamentos ou bugs?', 'Sem erro de console nas telas conferidas. Peças com cor própria (animações, seletor de cor, globo) ainda não foram migradas.'),
]
crit_rows = ''
for i, (g, q, a) in enumerate(criteria):
    crit_rows += '<tr><td class="mono">%s</td><td><label for="c%d">%s</label></td><td class="dim">%s</td><td><input id="c%d" type="checkbox" data-k="c%d" aria-label="Aprovo: %s"></td></tr>' % (g, i, q, a, i, i, q)

page = open(os.path.join(here, 'template.html'), encoding='utf-8').read()
subs = {
    '{{TOK_DARK}}': tokens_css(T['dark']),
    '{{TOK_LIGHT}}': tokens_css(T['light']),
    '{{LOGO_H_DARK}}': svg('thoth-horizontal-inverse.svg'),
    '{{LOGO_H_LIGHT}}': svg('thoth-horizontal.svg'),
    '{{LOGO_S_DARK}}': svg('thoth-symbol-inverse.svg'),
    '{{LOGO_S_LIGHT}}': svg('thoth-symbol.svg'),
    '{{TABS}}': tabs,
    '{{PANELS}}': panels,
    '{{SW_DARK}}': swatch_group('dark'),
    '{{SW_LIGHT}}': swatch_group('light'),
    '{{CR_DARK}}': contrast_rows('dark'),
    '{{CR_LIGHT}}': contrast_rows('light'),
    '{{CRITERIA}}': crit_rows,
    '{{NCRIT}}': str(len(criteria)),
}
for k, v in subs.items():
    page = page.replace(k, v)
open(os.path.join(here, 'quadro.html'), 'w', encoding='utf-8').write(page)
print('quadro.html', round(len(page) / 1024), 'KB')
