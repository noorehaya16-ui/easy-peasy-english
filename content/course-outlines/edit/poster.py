"""Edits the owner's own poster pages: lifts the old lettering off the artwork
(only text pixels are touched) and sets new text in the same place.
Coordinates are page px (952x1232); backgrounds are 2x."""
import os, sys, numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); S = 2

def _basis(xx, yy, deg):
    return np.stack([xx**i * yy**j for i in range(deg+1) for j in range(deg+1-i)], -1)

def lift(img, x, y, w, h, thr=14, deg=2, grow=3, whole=False, skip=(), seed=None):
    """Remove everything that is not smooth panel colour inside the rect."""
    X, Y, W, H = [int(round(v*S)) for v in (x, y, w, h)]
    r = img[Y:Y+H, X:X+W].astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx = xx/W; yy = yy/H
    A = _basis(xx, yy, deg).reshape(H*W, -1); P = r.reshape(-1, 3)
    med = np.array(seed)[::-1] if seed else np.median(P, 0); ok = np.abs(P-med).max(1) < 45
    for _ in range(6):
        idx = np.flatnonzero(ok); idx = idx[::max(1, len(idx)//20000)]
        c, *_ = np.linalg.lstsq(A[idx], P[idx], rcond=None)
        fit = A @ c; ok = np.abs(P-fit).max(1) < thr
    fit = fit.reshape(H, W, 3)
    if whole: m = np.ones((H, W), np.float32)
    else:
        m = (~ok).reshape(H, W).astype(np.uint8)
        m = cv2.dilate(m, np.ones((2*grow+1,)*2, np.uint8)).astype(np.float32)
        m = np.maximum(m, cv2.GaussianBlur(m, (5, 5), 0))
    for a, b, c_, d in skip: m[max(0, int(b*S)-Y):int((b+d)*S)-Y, max(0, int(a*S)-X):int((a+c_)*S)-X] = 0
    m = m[..., None]
    img[Y:Y+H, X:X+W] = np.clip(r*(1-m)+fit*m, 0, 255).astype(np.uint8)

def heal(img, x, y, w, h, test, grow=5, rad=6):
    """Inpaint lettering (picked by colour test) on textured artwork."""
    X, Y, W, H = [int(round(v*S)) for v in (x, y, w, h)]
    r = img[Y:Y+H, X:X+W]
    m = test(r[..., ::-1].astype(int)).astype(np.uint8)
    m = cv2.dilate(m, np.ones((2*grow+1,)*2, np.uint8))
    img[Y:Y+H, X:X+W] = cv2.inpaint(r, m, rad, cv2.INPAINT_TELEA)

def clone(img, src, dst, scale=1.0, blank=None):
    """Multiply-copy a piece of the page's own artwork onto a pale panel."""
    x, y, w, h = [int(v*S) for v in src]
    c = img[y:y+h, x:x+w].copy()
    if blank:
        yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]/S; c[blank(xx, yy)] = 255
    p = cv2.resize(c, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA).astype(np.float32)
    X, Y = int(dst[0]*S), int(dst[1]*S); d = img[Y:Y+p.shape[0], X:X+p.shape[1]].astype(np.float32)
    img[Y:Y+p.shape[0], X:X+p.shape[1]] = np.clip(d*np.clip(p/245, 0, 1), 0, 255).astype(np.uint8)

INK = '#17171f'
def bl(x, y, w, items, size=17, gap=8, color=INK, dot=None, ind=13, lh=1.22, wt=600):
    o = f'<div class="b" style="left:{x}px;top:{y}px;width:{w}px;font-size:{size}px;line-height:{lh};color:{color};font-weight:{wt}">'
    for t in items:
        o += f'<div style="position:relative;padding-left:{ind}px;margin-bottom:{gap}px"><i style="background:{dot or color}"></i>{t}</div>'
    return o+'</div>'
def tx(x, y, w, t, size=17, color=INK, align='left', wt=600, lh=1.22, font='Mukta', extra=''):
    return f'<div class="b" style="left:{x}px;top:{y}px;width:{w}px;font:{wt} {size}px/{lh} {font};color:{color};text-align:{align};{extra}">{t}</div>'
def title(x, y, w, t, size, color='#fff', outline=None, font='Dosis', lh=1.05):
    e = 'text-transform:uppercase;letter-spacing:.2px;'
    if outline: e += f'-webkit-text-stroke:{outline[1]}px {outline[0]};paint-order:stroke fill;filter:drop-shadow(0 3px 2px rgba(0,0,0,.3));'
    else: e += 'text-shadow:0 2px 2px rgba(0,0,0,.28);'
    return tx(x, y, w, t, size, color, 'center', 800, lh, font, e)

CSS = '''@font-face{font-family:Mukta;font-weight:500;src:url(fonts/mukta-latin-500-normal.woff2)}@font-face{font-family:Mukta;font-weight:600;src:url(fonts/mukta-latin-600-normal.woff2)}@font-face{font-family:Mukta;font-weight:700;src:url(fonts/mukta-latin-700-normal.woff2)}
@font-face{font-family:Fira;font-weight:800;src:url(fonts/fira-sans-condensed-latin-800-normal.woff2)}@font-face{font-family:Dosis;font-weight:800;src:url(fonts/dosis-latin-800-normal.woff2)}
*{margin:0;padding:0;box-sizing:border-box}body{width:952px}.pg{position:relative;width:952px;height:1232px;overflow:hidden}.pg>img{position:absolute;left:0;top:0;width:952px;height:1232px}
.b{position:absolute;font-family:Mukta}.b i{position:absolute;left:0;top:.5em;width:5px;height:5px;border-radius:50%}'''

def make(name, src, fn):
    img = cv2.imread(os.path.join(HERE, 'bg', src)); html = fn(img)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    cv2.imwrite(os.path.join(HERE, 'out', name+'.jpg'), img, [cv2.IMWRITE_JPEG_QUALITY, 91])
    open(os.path.join(HERE, name+'.html'), 'w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><div class="pg"><img src="out/{name}.jpg">{html}</div>')
