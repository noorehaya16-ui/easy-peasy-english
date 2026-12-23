"""Cuts characters off a plain green sheet, left to right.  python key.py SHEET OUTPREFIX"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import label, binary_dilation, binary_closing
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
over = g - np.maximum(r, b); ref = np.median(over[:20]); al = np.clip((1 - over / ref - .12) / .7, 0, 1); al[al < .06] = 0
g = np.minimum(g, np.maximum(r, b)); a = np.dstack([r, g, b])
l, n = label(binary_dilation(al > .5, iterations=2)); sz = np.bincount(l.ravel()); sz[0] = 0; ks = [k for k in np.where(sz > sz.max() * .3)[0]]; ks.sort(key=lambda k: np.where(l == k)[1].mean())
for i, k in enumerate(ks):
    o = Image.fromarray((np.dstack([a, al * (l == k)]) * 255).astype('uint8'), 'RGBA'); o = o.crop(Image.fromarray(((l == k) * 255).astype('uint8')).getbbox()); o.save(f'{sys.argv[2]}{i + 1}.png'); print(o.size)
