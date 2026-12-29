"""Branded game cover without outside photos: soft pink page, white card with the game title,
level tag, and up to 3 of the plugin's own 3D pictures on white tiles.
Run: python3 -I tools/game-cover.py <font.ttf> <out.webp> '<json spec>' [pics folder]
spec = {"title": "...", "tag": "Adults B1", "pics": ["duck", "sock", "clock"]}"""
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
PICS = os.path.join(HERE, '..', 'plugins', 'easy-peasy-games', 'assets', 'pics')
FONT, OUT, spec = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
if len(sys.argv) > 4: PICS = sys.argv[4]
W, H = 1200, 675
PINK, PURPLE, ROSE, GOLD, INK = (253, 231, 239), (91, 42, 134), (188, 50, 101), (201, 162, 74), (40, 22, 52)


def font(size, wght):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f


im = Image.new('RGB', (W, H), PINK)
d = ImageDraw.Draw(im)
# soft circles in the corners
for (x, y, r, c) in [(1120, 40, 170, (248, 208, 224)), (60, 640, 140, (243, 220, 236)), (1150, 620, 90, (246, 214, 230))]:
    d.ellipse((x - r, y - r, x + r, y + r), fill=c)

pics = [p for p in spec.get('pics', []) if os.path.exists(os.path.join(PICS, p + '.webp'))][:3]
left_w = 640 if pics else 1080
# title
size = 78
while size > 40:
    f = font(size, 800)
    lines = textwrap.wrap(spec['title'], width=max(8, int(left_w / (size * 0.58))), break_on_hyphens=False)
    if len(lines) <= 4 and max(f.getlength(l) for l in lines) <= left_w: break
    size -= 4
tag = spec.get('tag', '')
tf = font(30, 700)
y = (H - (len(lines) * int(size * 1.15) + (70 if tag else 0))) // 2
x0 = 70
if tag:
    tw = tf.getlength(tag)
    d.rounded_rectangle((x0, y, x0 + tw + 44, y + 52), radius=26, fill=PURPLE)
    d.text((x0 + 22, y + 9), tag, font=tf, fill=(255, 255, 255))
    y += 76
for l in lines:
    d.text((x0, y), l, font=f, fill=INK)
    y += int(size * 1.15)
d.rounded_rectangle((x0, y + 10, x0 + 120, y + 20), radius=5, fill=GOLD)

# pictures on white tiles, stacked on the right
if pics:
    n = len(pics)
    tile = 230 if n < 3 else 200
    pos = {1: [(820, 222)], 2: [(760, 120), (900, 330)], 3: [(740, 80), (930, 240), (740, 400)]}[n]
    for (px, py), p in zip(pos, pics):
        sh = Image.new('RGBA', (tile + 40, tile + 40), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((20, 26, tile + 20, tile + 26), radius=34, fill=(120, 40, 90, 70))
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        im.paste(sh, (px - 20, py - 20), sh)
        d.rounded_rectangle((px, py, px + tile, py + tile), radius=34, fill=(255, 255, 255))
        pic = Image.open(os.path.join(PICS, p + '.webp')).convert('RGBA')
        s = tile - 44
        pic = pic.resize((s, s), Image.LANCZOS)
        im.paste(pic, (px + 22, py + 22), pic)
im.save(OUT, 'WEBP', quality=86)
print(OUT, pics)
