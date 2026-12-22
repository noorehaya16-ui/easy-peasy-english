"""Turns a render of illustrate.py into a painted picture: air between near and far, soft light, brush strokes, paper.
   python paint.py IN.png OUT.jpg"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates
def load(p): return np.asarray(Image.open(p).convert('RGB'), np.float32) / 255
def kuwahara(im, r, q=8): # brush strokes: every pixel takes the calmest of 8 directions around it
    h, w = im.shape[:2]; num = 0; den = 0; ys, xs = np.mgrid[0:h, 0:w].astype(np.float32); s = r * .55
    m = np.stack([G(im[..., c], s) for c in range(3)], -1); v = sum(np.maximum(G(im[..., c] ** 2, s) - m[..., c] ** 2, 0) for c in range(3))
    for k in range(8):
        dx, dy = np.cos(k * np.pi / 4) * r * .75, np.sin(k * np.pi / 4) * r * .75; co = [ys + dy, xs + dx]
        a = 1 / (1e-4 + map_coordinates(v, co, order=1, mode='nearest')) ** (q / 2); num = num + np.stack([map_coordinates(m[..., c], co, order=1, mode='nearest') for c in range(3)], -1) * a[..., None]; den = den + a
    return num / den[..., None]
def paint(src, out):
    im = load(src); z = load(src[:-4] + '-z.png'); h, w = im.shape[:2]; u = w / 1000
    sky = z.max(-1) < .004; depth = np.where(sky, 0, z[..., 0]); who = G((z[..., 1] > .5).astype(np.float32), 2 * u)[..., None]
    fog = np.clip(depth - .04, 0, 1) ** .8 * .4; fog = G(fog.astype(np.float32), 1.2 * u)[..., None]; warm = np.array([1, .87, .7], np.float32); im = im * (1 - fog) + warm * fog
    lum = im.max(-1, keepdims=True); hot = im * np.clip((lum - .82) / .18, 0, 1); im = 1 - (1 - np.clip(im, 0, 1)) * (1 - .3 * np.stack([G(hot[..., c], 9 * u) for c in range(3)], -1)) * (1 - .24 * np.stack([G(hot[..., c], 34 * u) for c in range(3)], -1))
    big = kuwahara(im, 3.4 * u); fine = kuwahara(im, 1.5 * u); p = (big * .8 + fine * .2) * (1 - who) + (fine * .6 + im * .4) * who
    e = np.abs(fine - np.stack([G(fine[..., c], 2.2 * u) for c in range(3)], -1)).mean(-1, keepdims=True); p = p * (1 - np.clip(e * 1.5, 0, .3)) # soft pencil edge
    rng = np.random.default_rng(3); n = G(rng.standard_normal((h, w)), .8 * u); n /= n.std(); b = G(rng.standard_normal((h, w)), (1.4 * u, 7 * u)); b /= b.std(); p = p * (1 + .013 * n + .014 * b)[..., None]
    g = p.mean(-1, keepdims=True); p = g + (p - g) * 1.1; Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).save(out, quality=94)
if __name__ == '__main__': paint(*sys.argv[1:3])
