"""Rendered places (places.py) to the plugin: a little more colour, then webp.   python packplaces.py PNG_DIR PLUGIN_ASSETS_DIR"""
import sys, glob, os
from PIL import Image, ImageEnhance as E
from multiprocessing import Pool
def one(f): im = Image.open(f).convert('RGB'); im = E.Contrast(E.Color(im).enhance(1.16)).enhance(1.07); im.save(f'{sys.argv[2]}/scenes/{os.path.basename(f)[:-4]}.webp', quality=82, method=6)
if __name__ == '__main__':
    with Pool(4) as p: p.map(one, [f for f in glob.glob(sys.argv[1] + '/*.png') if not f.endswith('-z.png')])
