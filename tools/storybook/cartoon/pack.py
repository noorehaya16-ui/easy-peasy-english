"""Puts the cut characters (cutposters.py) into the plugin: small webp pictures with a soft floor shadow, and cast.js.
   python pack.py CUT_DIR PLUGIN_ASSETS_DIR"""
import sys, json, glob, os
import numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool
# group, id, name, height in the scene (part of the picture), b = cut at the waist so it stands on the lower edge, poses
L = [
 ('girl', 'reader', 'Reading Girl', .52, 0, 'read:085'), ('boy', 'bag', 'School Boy', .64, 0, 'walk:049'), ('boy', 'blue', 'Boy In Blue', .62, 0, 'stand:082'), ('girl', 'rain', 'Girl With Umbrella', .66, 0, 'walk:094'),
 ('boy', 'snack', 'Boy With Snacks', .48, 0, 'eat:108'), ('girl', 'hijab', 'Girl In Blue Hijab', .58, 0, 'eat:038'), ('girl', 'iftar', 'Girl At Iftar', .66, 0, 'drink:039'), ('girl', 'flower', 'Running Girl', .56, 0, 'run:016'),
 ('boy', 'hood', 'Boy In Green Hoodie', .58, 0, 'happy:114'), ('boy', 'thumb', 'Boy In Green Shirt', .62, 0, 'like:109'), ('boy', 'ball', 'Football Boy', .56, 0, 'play:138'), ('boy', 'light', 'Boy With Sparkler', .56, 0, 'happy:081'),
 ('boy', 'tie', 'Boy In White Jacket', .64, 0, 'happy:123'), ('boy', 'arms', 'Boy In Stripes', .56, 0, 'worry:120'), ('boy', 'tired', 'Tired Boy', .6, 0, 'tired:013'), ('boy', 'glass', 'Boy With Round Glasses', .54, 0, 'sit:151'),
 ('boy', 'baby', 'Little Boy', .42, 0, 'cry:130'), ('boy', 'sleep', 'Sleeping Boy', .24, 0, 'sleep:112'), ('both', 'twins', 'Brother And Sister', .56, 0, 'happy:107'),
 ('girl', 'braids', 'Girl With Braids', .5, 0, 'sit:042'), ('girl', 'pony', 'Girl With Ponytails', .5, 0, 'sit:015'), ('girl', 'laugh', 'Laughing Girl', .46, 0, 'laugh:023'), ('girl', 'burger', 'Hungry Girl', .5, 0, 'eat:031'), ('girl', 'coffee', 'Girl In Red', .52, 0, 'sit:026'),
 ('girl', 'bored', 'Bored Girl', .5, 0, 'bored:044'), ('girl', 'alone', 'Lonely Girl', .5, 0, 'sad:122'), ('girl', 'cream', 'Girl In Cream', .5, 0, 'sad:053'), ('girl', 'green', 'Girl In Mint', .5, 0, 'sad:021'), ('girl', 'boots', 'Quiet Girl', .48, 0, 'sad:022'), ('girl', 'afraid', 'Worried Girl', .5, 0, 'worry:096'),
 ('girl', 'teddy', 'Girl With Teddy', .3, 0, 'rest:148'), ('girl', 'artist', 'Little Artist', .5, 0, 'draw:141'),
 ('boy', 'cheer', 'Cheerful Boy', .6, 1, 'happy:080'), ('boy', 'yellow', 'Boy In Yellow', .64, 1, 'like:149'), ('boy', 'point', 'Pointing Boy', .62, 1, 'point:113'), ('boy', 'scared', 'Scared Boy', .62, 1, 'scared:073'), ('boy', 'curly', 'Curly Boy', .64, 1, 'smile:043'), ('boy', 'hoodie', 'Boy In Blue Hoodie', .62, 1, 'smile:092'), ('boy', 'explorer', 'Explorer Boy', .64, 1, 'smile:143'), ('boy', 'tea', 'Boy With A Cup', .62, 1, 'drink:104'), ('boy', 'teen', 'Teenage Boy', .66, 1, 'smile:056'), ('boy', 'sweet', 'Boy With Pudding', .5, 1, 'eat:033'),
 ('girl', 'sunny', 'Girl In Overalls', .56, 1, 'happy:046,shrug:063,puzzled:019'), ('girl', 'plait', 'Girl In Yellow', .62, 1, 'smile:007,grin:034'), ('girl', 'pink', 'Girl In Pink', .6, 1, 'smile:077'), ('girl', 'winter', 'Girl In Winter Cap', .62, 1, 'smile:091'), ('girl', 'camp', 'Camping Girl', .64, 1, 'smile:083'), ('girl', 'pencil', 'Girl With Pencils', .62, 1, 'happy:087'), ('girl', 'dream', 'Dreaming Girl', .6, 1, 'think:002'), ('girl', 'stripe', 'Girl In Green Stripes', .6, 1, 'worry:084'), ('girl', 'bow', 'Girl With A Bow', .58, 1, 'angry:128'), ('girl', 'messy', 'Shocked Girl', .54, 1, 'shock:088,panic:001,scared:036'), ('girl', 'tear', 'Sad Girl', .62, 1, 'cry:035,worry:076,upset:117,tired:012'), ('girl', 'hair', 'Tired Girl', .62, 1, 'tired:052,cross:075'), ('girl', 'polo', 'Girl With Buns', .6, 1, 'smile:057'), ('girl', 'azure', 'Girl In Blue', .62, 1, 'smile:079'), ('girl', 'mustard', 'Girl With Short Hair', .6, 1, 'smile:066'),
 ('grown', 'teacher', 'Teacher', .72, 0, 'teach:106'), ('grown', 'miss', 'School Head', .68, 1, 'smile:105,proud:102,kind:050'), ('grown', 'aunt', 'Aunt', .68, 1, 'smile:086'), ('grown', 'student', 'College Student', .66, 1, 'smile:025,calm:145,think:071,look:051,plain:003'), ('grown', 'friend', 'Best Friend', .6, 1, 'happy:047,like:030,point:027,doubt:140'),
 ('grown', 'sister', 'Big Sister', .62, 1, 'happy:163,joy:164,laugh:165,think:166,shock:169,win:167,go:168,draw:191,worry:190,proud:189'),
 ('grown', 'zara', 'Young Woman', .62, 1, 'shrug:193,bored:177,cross:178,listen:181,cake:197,point:180,smell:182,iron:179,cook:183,plan:195,rope:187,poor:184,magic:185'), ('grown', 'seat', 'Woman Sitting', .54, 0, 'think:186'),
 ('grown', 'boss', 'Brave Woman', .68, 1, 'brave:199'), ('grown', 'office', 'Office Worker', .66, 1, 'show:200'), ('both', 'family', 'Family In The Kitchen', .56, 1, 'cook:192')]
src, out = sys.argv[1:3]; os.makedirs(out + '/cast', exist_ok=True)
def one(a):
    cid, p, n, h, b = a; im = Image.open(f'{src}/{n}.png'); H = int(min(720, 1050 * h, im.height)); im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
    if not b: # soft shadow where the character touches the floor
        s = max(8, H // 26); c = Image.new('RGBA', (im.width, H + s)); al = np.asarray(im.getchannel('A'), float)[int(H * .86):].max(0) / 255; x = np.where(al > .5)[0]; x0, x1 = x.min(), x.max(); yy, xx = np.mgrid[0:H + s, 0:im.width]
        d = ((xx - (x0 + x1) / 2) / ((x1 - x0) * .56)) ** 2 + ((yy - H + s * .35) / (s * 1.25)) ** 2; a = np.clip(1 - d, 0, 1) ** .8 * 95; z = np.zeros((H + s, im.width, 4), 'uint8'); z[..., 0] = 26; z[..., 1] = 18; z[..., 2] = 32; z[..., 3] = a
        c = Image.fromarray(z, 'RGBA'); c.alpha_composite(im, (0, 0)); im = c
    im.save(f'{out}/cast/{cid}-{p}.webp', quality=84, alpha_quality=88, method=5); return [p, im.width, im.height]
if __name__ == '__main__':
    J = [(i, *q.split(':'), h, b) for g, i, nm, h, b, ps in L for q in ps.split(',')]; assert len({(j[0], j[1]) for j in J}) == len(J)
    for f in glob.glob(out + '/cast/*.webp'): os.remove(f)
    with Pool(4) as pool: R = pool.map(one, J)
    rows = []; k = 0
    for g, i, nm, h, b, ps in L: c = len(ps.split(',')); rows.append(dict(id=i, name=nm, g=g, h=h, b=b, p=R[k:k + c])); k += c
    open(out + '/cast.js', 'w').write('/* Story book characters. Written by tools/storybook/cartoon/pack.py. g group, h height in a scene, b stands on the lower edge, p pictures [name, width, height]. */\nwindow.EPSB_CAST = [\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n];\n'); print(len(rows), 'characters', len(R), 'pictures')
