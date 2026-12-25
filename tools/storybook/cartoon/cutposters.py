"""Cuts the owner's idiom poster characters out of their white background.
   python cutposters.py content/idioms/cartoons OUTDIR 085 108 ..."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from multiprocessing import Pool
from scipy.ndimage import label, minimum_filter, gaussian_filter as G, binary_erosion, binary_opening, binary_dilation, distance_transform_edt as D
src, out = sys.argv[1:3]
STRICT = '003 012 044 050 096 141 123 026 109 102'.split(); KEEP = '094 003 012 030 050 141 013 102 039 038 189 190 191 195 200 161 199 178 049'.split() # white clothes and paper stay
FLOOR = {'015': [(0, .3, .84)], '023': [(.62, 1, .8)], '122': [(0, .3, .85)], '148': [(.86, 1, .7), (0, 1, .93)], '186': [(0, .24, .9), (.86, 1, .9)], '042': [(0, .2, .93), (.8, 1, .93)], '130': [(.83, 1, .88)], '177': [(0, .1, .9)], '166': [(0, .06, .9)]}
def patch(o): # the white pages of the book are as white as the background: paint them back behind the picture
    m = Image.new('L', o.size, 0); k = o.width / 850; P = [[(152, 309), (162, 298), (178, 292), (210, 289), (248, 290), (247, 303), (200, 306), (155, 322)]]; P = [[(x * o.width / 300, (y - 10) * o.width / 300) for x, y in P[0]], [(q[0] * k, q[1] * k) for q in ((360, 822), (384, 822), (408, 850), (436, 820), (446, 850), (426, 880), (372, 876), (352, 850))], [(q[0] * k, q[1] * k) for q in ((156, 792), (200, 752), (206, 800), (160, 800))]]
    for q in P: ImageDraw.Draw(m).polygon(q, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.5)); b = Image.new('RGBA', o.size, (244, 236, 220, 255)); b.putalpha(m); b.alpha_composite(o); return b
def cut(n):
    c = Image.open(f'{src}/{n}.jpg').convert('RGB'); k = 3; c = c.resize((c.width * k, c.height * k), Image.LANCZOS); a = np.asarray(c, float); h, w = a.shape[:2]
    lo = a.min(-1); sat = a.max(-1) - lo; bg = (lo > (250 if n in STRICT else 243 if n == '094' else 232)) & (sat < 16)
    l, m = label(bg); e = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); area = np.bincount(l.ravel()); op = np.isin(l, e[e > 0])
    # white areas closed in between arm and body: only when really pure white and not small
    l2, m2 = label((lo > 247) & (sat < 8)); area = np.bincount(l2.ravel())
    for q in np.where(area > w * h * .0005)[0]:
        if q and n not in KEEP:
            z = l2 == q
            if np.median(lo[z]) >= 253 and np.percentile(lo[z], 12) >= 250: op |= binary_dilation(z, iterations=3) & (lo > 225)
    for x0, x1, y0 in FLOOR.get(n, []): # pale shadow on the floor
        z = np.zeros_like(op); z[int(y0 * h):, int(x0 * w):int(x1 * w)] = True; op |= z & (sat < 22) & (lo > 120)
    near = D(~op) < 42; dark = minimum_filter(lo, 31) < 105; top = np.arange(h)[:, None] < h * (.42 if n in STRICT + KEEP else .8)
    op |= near & dark & top & (lo > 188) & (sat < 34) # white shining through between the hair
    fg = binary_opening(~op, iterations=2); l, m = label(fg); z = np.bincount(l.ravel()); z[0] = 0; fg = np.isin(l, np.where(z > z.max() * .025)[0]) # small far bits go, a loose shoe or a second child stays
    fg = binary_erosion(fg, iterations=2, border_value=1); al = np.clip(G(fg.astype(float), 1.5, mode='nearest') * 1.5 - .3, 0, 1)
    core = binary_erosion(fg, iterations=4, border_value=1); i = D(~core, return_distances=False, return_indices=True); b = a.copy(); q = ~core; b[q] = .3 * a[q] + .7 * a[i[0][q], i[1][q]]
    o = Image.fromarray(np.dstack([b, al * 255]).astype('uint8'), 'RGBA'); o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); o = patch(o) if n == '085' else o; o.save(f'{out}/{n}.png'); return n, o.size
if __name__ == '__main__':
    with Pool(4) as p:
        for r in p.imap(cut, sys.argv[3:]): print(*r, end='; ')
