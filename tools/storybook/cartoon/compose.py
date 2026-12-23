"""Paints drawn characters into a render of illustrate.py (CARDS=...): grass stays in front of them, scene light on them.
   python compose.py IN.png OUT.png"""
import sys, json
import numpy as np
from PIL import Image, ImageEnhance
from scipy.ndimage import gaussian_filter as G, maximum_filter as M
src, out = sys.argv[1:3]; a = np.asarray(Image.open(src).convert('RGB'), float) / 255; see = np.asarray(Image.open(src[:-4] + '-z.png').convert('RGB'), float)[..., 1] / 255; h, w = a.shape[:2]
a = np.clip((a - .03) / .9, 0, 1); a = a * a * (3 - 2 * a) * .45 + a * .55; a = np.asarray(ImageEnhance.Color(Image.fromarray((a * 255).astype('uint8'))).enhance(1.32), float) / 255
for png, (x0, y0), (x1, y1) in json.load(open(src[:-4] + '.json')):
    x0, x1, y0, y1 = [int(round(q)) for q in (x0 * w, x1 * w, y0 * h, y1 * h)]; im = Image.open(png).resize((x1 - x0, y1 - y0), Image.LANCZOS); L = Image.new('RGBA', (w, h)); L.paste(im, (x0, y0)); c = np.asarray(L, float) / 255; al = c[..., 3]; c = c[..., :3]
    yy = np.clip((np.arange(h)[:, None] - y0) / (y1 - y0), 0, 1); c = c * np.array([1.03, .985, .9]); c = c * (1 - .16 * yy[..., None] ** 3) # warm evening light, darker near the ground
    rim = np.clip(al - np.roll(G(al, w / 500), (int(w / 300), int(w / 260)), (0, 1)), 0, 1)[..., None]; c = 1 - (1 - np.clip(c, 0, 1)) * (1 - rim * .5 * np.array([1, .82, .5]))
    ys, xs = np.mgrid[0:h, 0:w]; sh = np.exp(-(((xs - (x0 + x1) / 2) / ((x1 - x0) * .46)) ** 2 + ((ys - y1 + h * .008) / (h * .02)) ** 2) ** 1.5); a = a * (1 - .5 * sh[..., None])
    m = np.where(yy < .6, M(see, w // 60), see) # only grass near the feet may cover a character
    al = (al * np.clip(m * 1.05, 0, 1))[..., None]; a = a * (1 - al) + c * al
Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(out)
