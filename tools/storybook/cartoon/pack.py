"""Crop the pictures made by cartoon.py, save them as webp and write the list for the app.
   python pack.py PICTURES_DIR PLUGIN_ASSETS_DIR"""
import os, sys, json
from PIL import Image
NAMES = [('girl', 'Girl'), ('boy', 'Boy'), ('girl2', 'Older Girl'), ('boy2', 'Older Boy'), ('student', 'Student'), ('princess', 'Princess'), ('hero', 'Super Hero'), ('king', 'King'), ('astronaut', 'Astronaut'), ('mother', 'Mother'), ('father', 'Father'), ('grandma', 'Grandmother'), ('grandpa', 'Grandfather'), ('teacher', 'Teacher'), ('doctor', 'Doctor'), ('toddler', 'Little Brother')]
POSES = ['happy', 'wave', 'read', 'sad', 'think', 'wow', 'run', 'angry']
src, out = sys.argv[1:3]; os.makedirs(out + '/cast', exist_ok=True); rows = []
for cid, name in NAMES:
    ps = []
    for p in POSES:
        f = '%s/%s-%s.png' % (src, cid, p)
        if not os.path.exists(f): continue
        try: im = Image.open(f).convert('RGBA')
        except Exception: continue
        b = im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox(); w, h = im.size
        if b[0] < 1 or b[1] < 1 or b[2] > w - 1 or b[3] > h - 1: print('touches the edge:', cid, p, b, im.size)
        im = im.crop(b); im.save('%s/cast/%s-%s.webp' % (out, cid, p), quality=86, alpha_quality=92, method=6); ps.append([p, im.width, im.height])
    if ps: rows.append({'id': cid, 'name': name, 'p': ps})
head = '/* Story book characters made with our own 3D Cartoon Maker (tools/storybook/cartoon). Written by pack.py. */\n'
open(out + '/cast.js', 'w').write(head + 'window.EPSB_CAST = [\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n];\n')
print(sum(len(r['p']) for r in rows), 'pictures')
