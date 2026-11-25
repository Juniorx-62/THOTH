"""Junta o bundle de dist/ em um HTML único (sem doctype/html/head/body: serve como página de artefato).
Uso: python docs/identity/ui-lab/inline.py
"""
import glob
import os

here = os.path.dirname(os.path.abspath(__file__))
css = open(glob.glob(os.path.join(here, 'dist/assets/*.css'))[0], encoding='utf-8').read()
js = open(glob.glob(os.path.join(here, 'dist/assets/*.js'))[0], encoding='utf-8').read()
css = css.replace('</style', '<\\/style')
js = js.replace('</script', '<\\/script')
html = '<title>UI Lab</title>\n<style>' + css + '</style>\n<div id="root"></div>\n<script type="module">' + js + '</script>\n'
out = os.path.join(here, 'ui-lab.html')
open(out, 'w', encoding='utf-8').write(html)
print('ui-lab.html', round(len(html) / 1024), 'KB')
