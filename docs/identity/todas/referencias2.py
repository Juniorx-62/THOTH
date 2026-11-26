"""2ª leva de referências do usuário (N a P): paletas completas, claro e escuro, e o CSS de cada camada."""

KEYS = ['background', 'background-subtle', 'surface', 'surface-elevated', 'surface-overlay', 'muted', 'border', 'border-strong', 'fg', 'fg-muted', 'fg-subtle', 'fg-disabled', 'primary', 'primary-hover', 'primary-fg', 'primary-emphasis', 'secondary', 'secondary-hover', 'secondary-fg', 'accent', 'accent-fg', 'ring', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

# valores na ordem de KEYS
P = {
    'n': {  # preto carvão #171717, verde-floresta #06110C, vermelho carmesim #A31C1B
        'dark': '#08110C #0B1710 #11201A #172A22 #1E352B #172A22 #25392F #5F8068 #F2EFE8 #B7C2B8 #93A296 #4D5F54 #A31C1B #BC2423 #FFFFFF #FF7A72 #172A22 #1E352B #F2EFE8 #7CC4A4 #06110C #FF7A72 #FF7A72 #7CC4A4 #E0B45A #8FA0C8 #93A296',
        'light': '#F3EFE8 #EAE5DA #FBF9F4 #FBF9F4 #FFFFFF #E4DFD2 #D6CFBF #7F7A69 #171717 #4A4A47 #62625E #B8B3A6 #A31C1B #8C1514 #FFFFFF #A31C1B #E4DFD2 #DAD4C4 #171717 #1F5C3F #FFFFFF #A31C1B #A31C1B #1F5C3F #B07D24 #3C5BA8 #8A8576',
        'radii': ['2px', '3px', '4px', '6px', '8px', '10px'],
    },
    'o': {  # limão #FFF21A, preto carvão #171717, lavanda elétrica #A668FF
        'dark': '#171717 #1B1B1B #212121 #2A2A2A #333333 #2A2A2A #3A3A3A #7A7A7A #F6F6F0 #BDBDB6 #9A9A94 #5A5A56 #FFF21A #FFF75C #171717 #FFF21A #2A2A2A #333333 #F6F6F0 #A668FF #14052E #FFF21A #FFF21A #A668FF #5EEAD4 #FF8AB3 #9A9A94',
        'light': '#F7F6F0 #EEEDE4 #FFFFFF #FFFFFF #FFFFFF #E8E7DC #D9D8CB #858479 #171717 #4A4A44 #62625B #B8B7AA #FFF21A #F2E500 #171717 #6B5F00 #E8E7DC #DEDDD0 #171717 #7036D6 #FFFFFF #6B5F00 #6B5F00 #7036D6 #1F8A6A #C2307F #858479',
        'radii': ['6px', '8px', '12px', '14px', '18px', '24px'],
    },
    'p': {  # marrom mocha #5B4632, âmbar queimado #C8792C, dourado champanhe #F4D9A0
        'dark': '#17110C #1B140F #231A13 #2C2118 #362921 #2C2118 #43342A #8A735E #F7EBD6 #CDBBA0 #A8957C #66584A #C8792C #D68A3E #1A0E04 #E8A55C #2C2118 #362921 #F7EBD6 #F4D9A0 #2A1B08 #E8A55C #E8A55C #F4D9A0 #A8957C #C98F6B #8A735E',
        'light': '#FBF3E4 #F4E8D2 #FFFBF3 #FFFBF3 #FFFFFF #EFE0C6 #E2CFAE #8F785C #2B1E12 #5E4B38 #75604A #C9B898 #C8792C #B96A1F #1A0E04 #8C4A0E #EFE0C6 #E6D3B0 #2B1E12 #5B4632 #FFFFFF #8C4A0E #8C4A0E #5B4632 #A8741F #B4527A #8F785C',
        'radii': ['3px', '4px', '6px', '8px', '10px', '14px'],
    },
}


def tokens(i, th):
    v = P[i][th].split()
    assert len(v) == len(KEYS), (i, th, len(v))
    return dict(zip(KEYS, v))


def css():
    out = '\n/* ===== Referências do usuário, 2ª leva (N a P) ===== */\n'
    names = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
    for i, d in P.items():
        for th in ('dark', 'light'):
            out += "[data-identity='%s'][data-theme='%s'] {\n%s}\n" % (i, th, ''.join('  --color-%s: %s;\n' % (k, v) for k, v in tokens(i, th).items()))
        out += "[data-identity='%s'] {\n%s}\n" % (i, ''.join('  --radius-%s: %s;\n' % (k, r) for k, r in zip(names, d['radii'])))
    out += """[data-identity='n'] .font-display, [data-identity='n'] :is(h1, h2) { font-family: var(--font-display); font-weight: 400; letter-spacing: -0.01em; }
[data-identity='p'] .font-display, [data-identity='p'] :is(h1, h2) { font-family: var(--font-display); font-weight: 400; letter-spacing: -0.015em; }
[data-identity='o'] .font-display, [data-identity='o'] :is(h1, h2) { font-family: var(--font-sans); font-weight: 800; letter-spacing: -0.04em; }
"""
    return out
