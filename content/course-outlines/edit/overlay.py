import sys, os, json, statistics
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2.0  # bg is 224dpi, page space is 952x1232 (112dpi)

def ring_color(img, x, y, w, h):
    px = img.load(); W, H = img.size
    pts = []
    for dx in range(int(x), int(x + w), 3):
        for yy in (y - 3, y + h + 3):
            pts.append((dx, yy))
    for dy in range(int(y), int(y + h), 3):
        for xx in (x - 3, x + w + 3):
            pts.append((xx, dy))
    cols = []
    for (a, b) in pts:
        a = int(min(max(a * S, 0), W - 1)); b = int(min(max(b * S, 0), H - 1))
        cols.append(px[a, b][:3])
    return tuple(int(statistics.median(c[i] for c in cols)) for i in range(3))

def light_color(img, x, y, w, h):
    px = img.load(); cols = []
    for a in range(int(x * S), int((x + w) * S), 4):
        for b in range(int(y * S), int((y + h) * S), 4):
            c = px[a, b][:3]
            if min(c) > 215: cols.append(c)
    if not cols: return None
    return tuple(int(statistics.median(c[i] for c in cols)) for i in range(3))

def patch(img, x, y, w, h, mode='ring'):
    col = light_color(img, x, y, w, h) if mode == 'light' else None
    r, g, b = col or ring_color(img, x, y, w, h)
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:rgb({r},{g},{b})"></div>'

def bullets(x, y, w, items, size=15, color='#1f1f1f', dot='#222', gap=5, lh=1.2, font='Nunito', weight=700, plain=False):
    out = f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;font:{weight} {size}px/{lh} {font};color:{color}">'
    for it in items:
        pad = 0 if plain else 14
        dotel = '' if plain else f'<span style="position:absolute;left:2px;top:{size*0.5}px;width:5px;height:5px;border-radius:50%;background:{dot}"></span>'
        out += f'<div style="position:relative;padding-left:{pad}px;margin-bottom:{gap}px">{dotel}{it}</div>'
    return out + '</div>'

def text(x, y, w, t, size=16, color='#1f1f1f', weight=700, font='Nunito', align='left', lh=1.2):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;text-align:{align};font:{weight} {size}px/{lh} {font};color:{color}">{t}</div>'

def build(name, pages_count, edits):
    html = ['<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
            '@font-face{font-family:Fredoka;font-weight:700;src:url(fonts/fredoka-latin-700-normal.woff2)}',
            '@font-face{font-family:Nunito;font-weight:700;src:url(fonts/nunito-latin-700-normal.woff2)}',
            '@font-face{font-family:Nunito;font-weight:800;src:url(fonts/nunito-latin-800-normal.woff2)}',
            '@page{size:952px 1232px;margin:0}*{margin:0;padding:0}body{width:952px}',
            '.pg{position:relative;width:952px;height:1232px;overflow:hidden;break-after:page}.pg img{position:absolute;left:0;top:0;width:952px;height:1232px}',
            '</style></head><body>']
    for i in range(1, pages_count + 1):
        key = f'{i:02d}' if name == 'pre' else str(i)
        f = f'bg/{name}-{key}.jpg'
        img = Image.open(os.path.join(HERE, f)).convert('RGB')
        body = ''
        for e in edits.get(i, []):
            kind = e[0]
            if kind == 'patch':
                body += patch(img, *e[1:])
            elif kind == 'raw':
                body += e[1]
        html.append(f'<div class="pg"><img src="{f}">{body}</div>')
    html.append('</body></html>')
    open(os.path.join(HERE, f'{name}.html'), 'w').write(''.join(html))

def P(x, y, w, h, mode='ring'): return ('patch', x, y, w, h, mode)
def R(h): return ('raw', h)
