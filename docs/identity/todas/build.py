"""Gera todas.html (artefato): todas as identidades aplicadas no site. Antes: overlay.py e capturar.mjs.
Uso: python docs/identity/todas/build.py
"""
import base64, json, os

here = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(os.path.join(here, 'identidades.json'), encoding='utf-8'))
imgs = {}
for r in meta:
    for screen in ('inicio', 'componentes'):
        for th in ('dark', 'light'):
            k = '%s-%s-%s' % (r['id'], screen, th)
            imgs[k] = 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(here, 'img', k + '.jpg'), 'rb').read()).decode()
page = open(os.path.join(here, 'template.html'), encoding='utf-8').read()
safe = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
page = page.replace('{{DATA}}', safe(meta)).replace('{{IMGS}}', safe(imgs))
open(os.path.join(here, 'todas.html'), 'w', encoding='utf-8').write(page)
print('todas.html', round(len(page) / 1024), 'KB;', len(imgs), 'imagens')
