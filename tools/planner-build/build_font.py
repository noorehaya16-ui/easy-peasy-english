"""Small Urdu font for the planner: keeps every joined shape (glyph) that the Urdu text in the given folders needs.
Run:  python3 tools/planner-build/build_font.py FULL_FONT.woff2 OUT.woff2 FOLDER [FOLDER ...]
Needs: pip install fonttools brotli uharfbuzz. Text that uses other words still shows, built from single letter shapes."""
import sys, os, re, io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools import subset
full, out, dirs = sys.argv[1], sys.argv[2], sys.argv[3:]
AR = r'\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff'
RUN = re.compile('[%s][%s\\s\u200c\u200d]*' % (AR, AR)); WORD = re.compile('[%s\u200c\u200d]+' % AR)
runs, words = set(), set()
for d in dirs:
    for r, _, fs in os.walk(d):
        if '.git' in r: continue
        for f in fs:
            if not f.endswith(('.php', '.js', '.json', '.md', '.py', '.html', '.txt', '.csv')): continue
            t = open(os.path.join(r, f), encoding='utf8', errors='ignore').read()
            t = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m[1], 16)) if 0x600 <= int(m[1], 16) < 0x780 else ' ', t)
            for m in RUN.findall(t): runs.add(re.sub(r'\s+', ' ', m).strip()); words.update(WORD.findall(m))
f = TTFont(full); f.flavor = None; b = io.BytesIO(); f.save(b)
font = hb.Font(hb.Face(b.getvalue())); order = f.getGlyphOrder(); keep = set()
def shape(s):
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties()
    def step(msg):  # shapes used on the way (first, middle, last forms) must stay too, or the letters do not join
        if msg.startswith('end lookup'): keep.update(order[g.codepoint] for g in buf.glyph_infos)
        return True
    buf.set_message_func(step); hb.shape(font, buf); keep.update(order[g.codepoint] for g in buf.glyph_infos)
for s in runs | words: shape(s)
cm = f.getBestCmap(); L = [c for c in 'ابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیےئؤآأۓۂ' if ord(c) in cm]
for a in L:  # every letter alone, first, middle, last
    shape(a)
    for c in L: shape(a + c); shape('ب' + a + c); shape(a + c + 'ب')
o = subset.Options(); o.layout_features = ['*']; o.layout_closure = False; o.flavor = 'woff2'; o.hinting = False; o.notdef_outline = True; o.name_IDs = ['*']; o.glyph_names = False
s = subset.Subsetter(o); s.populate(glyphs=keep, unicodes=list(cm)); s.subset(f); f.flavor = 'woff2'; f.save(out)
print(len(words), 'words', len(keep), 'shapes', os.path.getsize(out) // 1024, 'KB')
