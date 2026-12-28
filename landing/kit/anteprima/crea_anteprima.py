"""Crea anteprima.html, un file unico, da modello.html e dai file del plugin. Uso: python3 anteprima/crea_anteprima.py"""
import base64, json, re
from pathlib import Path
Q = Path(__file__).parent
P = Q.parent / 'boony-beta'
L = P / 'landing'
def dato(f, tipo):
    return f'data:{tipo};base64,' + base64.b64encode(f.read_bytes()).decode()
def leggi(f):
    return f.read_text(encoding='utf-8')
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f'url({dato(L / m[1], "font/woff2")})', leggi(L / 'landing.css'))
piatti = {f.stem: dato(f, 'image/webp') for f in (L / 'piatti').glob('*.webp')}
js = leggi(L / 'landing.js')
chiave = '`${Q.img}p${p}.webp`'
assert chiave in js, 'landing.js: è cambiata la riga che carica i piatti, aggiorna crea_anteprima.py'
js = js.replace(chiave, "PIATTI['p' + p]")
prova = json.loads(leggi(L / 'prova.json')) | {'img': ''}
pezzi = {
    '<!--CSS base.css-->': f'<style>{leggi(Q / "divi-base.css")}</style>',
    '<!--CSS beta.css-->': f'<style>{leggi(P / "assets/beta.css")}</style>',
    '<!--CSS landing.css-->': f'<style>{css}</style>',
    '<!--JS beta.js-->': f'<script>{leggi(P / "assets/beta.js")}</script>',
    '<!--JS landing.js-->': f'<script>window.PIATTI={json.dumps(piatti)};{js}</script>',
    '<!--PROVA-->': json.dumps(prova, ensure_ascii=False).replace('<', '\\u003c'),
}
h = leggi(Q / 'modello.html')
for segno, testo in pezzi.items():
    assert segno in h, f'manca {segno} in modello.html'
    h = h.replace(segno, testo)
h = re.sub(r'src="((?:img|piatti)/[^"]+)"', lambda m: f'src="{dato(L / m[1], "image/webp")}"', h)
(Q.parent / 'anteprima.html').write_text(h, encoding='utf-8')
print('Creato anteprima.html,', len(h) // 1024, 'KB')
