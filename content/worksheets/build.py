"""Printable worksheets (sample). python3 build.py <out folder>, then: node pdf.js <out folder>. Needs: pip install segno"""
import base64, os, sys, segno
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
out = sys.argv[1]
def uri(p, t): return f"data:{t};base64," + base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode()
F = 'content/course-outlines/src/fonts/'
fonts = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url({uri(p,'font/woff2')})}}" for n, w, p in [
    ('Fredoka', 600, F+'fredoka-latin-600-normal.woff2'), ('Nunito', 600, F+'nunito-latin-600-normal.woff2'),
    ('Nunito', 800, F+'nunito-latin-800-normal.woff2'), ('Nastaliq', 400, 'content/worksheets/fonts/noto-nastaliq-urdu-arabic-400-normal.woff2')])
LOGO = uri('content/course-outlines/src/logo.png', 'image/png')
pic = lambda n: uri(f'plugins/easy-peasy-games/assets/pics/{n}.webp', 'image/webp')
QR = segno.make('https://easypeasyeng.net/games/', error='m').svg_data_uri(border=0, dark='#431549')

# --- small scenes: a table or a box drawn here, pictures from the school's own set
TABLE = '<g fill="#e9c9a0" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round"><path d="M{a} 50V94h5V50M{b} 50V94h5V50"/><rect x="{x}" y="45" width="{w}" height="7" rx="2"/></g>'
def table(x=22, w=76): return TABLE.format(x=x, w=w, a=x+5, b=x+w-10)
def im(n, x, y, s): return f'<image href="{pic(n)}" x="{x}" y="{y}" width="{s}" height="{s}"/>'
def box_back(x): return f'<path d="M{x} 62l5-6h34l5 6z" fill="#c99a5f" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round"/>'
def box_front(x): return f'<rect x="{x}" y="62" width="44" height="32" rx="1.5" fill="#f0d3a8" stroke="#8a5a2b" stroke-width="1.6"/><path d="M{x+18} 62v9h8v-9" fill="#fff6e6" stroke="#8a5a2b" stroke-width="1.2"/>'
def box(x, inside=''): return box_back(x) + inside + box_front(x)
def closed(x): return f'<g fill="#f0d3a8" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round"><rect x="{x+2}" y="66" width="40" height="28" rx="1.5"/><rect x="{x-1}" y="58" width="46" height="9" rx="2" fill="#dcb27a"/></g>'
def scene(g, w=120, h=100): return f'<svg viewBox="0 0 {w} {h}"><path d="M4 95H{w-4}" stroke="#cbb9d0" stroke-width="1.4" stroke-linecap="round"/>{g}</svg>'

ex = [('in', scene(box(38, im('cat', 40, 32, 40)))), ('on', scene(table() + im('cat', 40, 7.5, 40))),
      ('under', scene(table() + im('cat', 41, 57, 39))), ('next to', scene(table(8, 62) + im('cat', 74, 55, 42)))]
q1 = [('The dog is', 'the table.', 'under', scene(table() + im('dog', 41, 57, 39))),
      ('The apple is', 'the box.', 'on', scene(closed(38) + im('apple', 43, 25.5, 34))),
      ('The ball is', 'the box.', 'in', scene(box(38, im('ball', 43, 39, 34)))),
      ('The rabbit is', 'the box.', 'next to', scene(closed(14) + im('rabbit', 64, 54, 43))),
      ('The bird is', 'the table.', 'on', scene(table() + im('bird', 41, 9, 38))),
      ('The duck is', 'the table.', 'next to', scene(table(8, 62) + im('duck', 74, 55, 42)))]
room = scene(table(16, 84) + im('apple', 42, 15.5, 31) + im('cat', 37, 56, 41) + box(128, im('ball', 133, 39, 34)) , 190)
draw = scene(table(8, 78) + closed(98), 190)
yn = [('The apple is on the table.', 'Yes'), ('The cat is in the box.', 'No'), ('The ball is in the box.', 'Yes'), ('The ball is under the table.', 'No')]

def ur(t): return f'<p class="ur" lang="ur" dir="rtl">{t}</p>'
def sec(n, t, sub, body, cls=''): return f'<section class="{cls}"><h2><b>{n}</b>{t}</h2>{sub}{body}</section>'
def page(cls, level, who, title, lead, body, foot='More practice: play our English games'):
    return f'''<div class="page {cls}"><header><img src="{LOGO}" alt="Easy Peasy English"><div class="tags"><span>{level}</span>{f'<span>{who}</span>' if who else ''}</div></header>
<h1>{title}</h1><p class="lead">{lead}</p>{body}
<footer><img src="{QR}" alt=""><div><strong>{foot}</strong><br>easypeasyeng.net/games</div><div class="r">WhatsApp +92 316 2138218<br>© Easy Peasy English</div></footer></div>'''
NAME = '<div class="name"><span>Name</span><i></i><span>Date</span><i class="s"></i><span>Score</span><i class="xs"></i></div>'
ln = lambda w='': f'<i class="ln" style="width:{w}"></i>' if w else '<i class="ln"></i>'

kids = page('kids', 'Level A1', '6 to 9 Years', 'Where Is the Cat?', 'Learn to use <b>in</b>, <b>on</b>, <b>under</b> and <b>next to</b>.', NAME +
  '<div class="ex">' + ''.join(f'<figure>{s}<figcaption>{w}</figcaption></figure>' for w, s in ex) + '</div>' +
  sec(1, 'Look and Write', '<p class="in">Write <b>in</b>, <b>on</b>, <b>under</b> or <b>next to</b>. You can use a word twice.</p>' + ur('تصویر دیکھیں اور درست لفظ لکھیں۔ ایک لفظ دو بار بھی آ سکتا ہے۔'),
      '<div class="six">' + ''.join(f'<div>{s}<p>{i}. {a} {ln("15mm")} {b}</p></div>' for i, (a, b, _, s) in enumerate(q1, 1)) + '</div>') +
  '<div class="two">' + sec(2, 'Yes or No?', '<p class="in">Look at the picture. Circle <b>Yes</b> or <b>No</b>.</p>' + ur('تصویر دیکھیں اور درست جواب پر دائرہ لگائیں۔'),
      room + '<ol class="yn">' + ''.join(f'<li><em>{t}</em><span>Yes</span><span>No</span></li>' for t, _ in yn) + '</ol>') +
  sec(3, 'Read and Draw', '<p class="in">Read the sentences. Draw the things.</p>' + ur('جملے پڑھیں اور تصویر میں یہ چیزیں بنائیں۔'),
      draw + '<ol class="dr"><li>There is a cup on the table.</li><li>There is a ball under the table.</li><li>There is a star on the box.</li><li>There is a flower next to the box.</li></ol>') + '</div>' +
  sec(4, 'Write About You', ur('اپنے بارے میں جملے مکمل کریں۔'), f'<div class="you"><p>Where is your bag? My bag is {ln()}</p><p>Where is your pencil? My pencil is {ln()}</p></div>'))

G2 = [('', 'potatoes do we need?', 'How many'), ('', 'milk is in the fridge?', 'How much'), ('', 'are these mangoes?', 'How much'),
      ('', 'bags do you have?', 'How many'), ('', 'sugar do you want in your tea?', 'How much'), ('', 'people are in the shop?', 'How many')]
g = lambda n: f'<span class="n">({n})</span>{ln("19mm")}'
adult = page('adult', 'Level A2', 'Teens and Adults', 'At the Market: How Much or How Many?', 'Ask about prices and quantities when you go shopping.', NAME +
  '''<table><tr><th>We Say</th><th>When</th><th>Example</th></tr>
<tr><td><b>How many</b></td><td>with things we can count: eggs, bags, onions</td><td>How many eggs do you need?</td></tr>
<tr><td><b>How much</b></td><td>with things we cannot count: rice, milk, sugar</td><td>How much rice do you need?</td></tr>
<tr><td><b>How much</b></td><td>to ask about a price</td><td>How much is this bag?</td></tr></table>''' +
  sec(1, 'Sort the Words', '<p class="in">Write each word in the correct box.</p>',
      '<p class="bank">onions · sugar · eggs · milk · bananas · flour · tomatoes · oil</p><div class="sort"><div><b>How many …?</b></div><div><b>How much …?</b></div></div>') +
  sec(2, 'Complete the Questions', '<p class="in">Write <b>How much</b> or <b>How many</b>.</p>',
      '<ol class="g2">' + ''.join(f'<li>{ln("25mm")} {b}</li>' for _, b, _ in G2) + '</ol>') +
  sec(3, 'Complete the Conversation', '<p class="in">Use each word once.</p>',
      f'''<p class="bank">all · else · kilo · many · much · tomatoes</p><dl>
<dt>Shopkeeper</dt><dd>Good morning. Can I help you?</dd><dt>Sana</dt><dd>Yes, please. I need some {g(1)}.</dd>
<dt>Shopkeeper</dt><dd>How {g(2)} kilos do you want?</dd><dt>Sana</dt><dd>Two kilos, please. How {g(3)} are they?</dd>
<dt>Shopkeeper</dt><dd>They are 150 rupees a {g(4)}. Anything {g(5)}?</dd><dt>Sana</dt><dd>No, thank you. That is {g(6)}.</dd></dl>''') +
  sec(4, 'Find the Mistake', '<p class="in">Each question has one mistake. Write the correct question.</p>',
      '<ol class="fm">' + ''.join(f'<li><span>{t}</span>{ln()}</li>' for t in ['How much eggs are in the box?', 'How many is this bag?', 'How many water do you drink every day?']) + '</ol>') +
  sec(5, 'Your Turn', '<p class="in">You are at the market. Write two questions for the shopkeeper.</p>', f'<div class="you"><p>{ln()}</p><p>{ln()}</p></div>'))

li = lambda xs: '<ol>' + ''.join(f'<li>{x}</li>' for x in xs) + '</ol>'
ans = page('ans', 'For Parents and Teachers', '', 'Answers', 'Let the student finish first. Then check the answers together.',
  '<h3>Where Is the Cat?</h3><div class="two">' + sec(1, 'Look and Write', '', li(w for _, _, w, _ in q1)) +
  sec(2, 'Yes or No?', '', li(a for _, a in yn)) + '</div><div class="two">' +
  sec(3, 'Read and Draw', '', '<p>Check that the cup is on the table, the ball is under the table, the star is on the box and the flower is next to the box.</p>') +
  sec(4, 'Write About You', '', '<p>Answers will be different. Examples: My bag is on the chair. My pencil is in my bag.</p>') + '</div>' +
  '<h3>At the Market: How Much or How Many?</h3><div class="two">' +
  sec(1, 'Sort the Words', '', '<p><b>How many:</b> onions, eggs, bananas, tomatoes</p><p><b>How much:</b> sugar, milk, flour, oil</p>') +
  sec(2, 'Complete the Questions', '', li(w for _, _, w in G2)) + '</div><div class="two">' +
  sec(3, 'Complete the Conversation', '', li(['tomatoes', 'many', 'much', 'kilo', 'else', 'all'])) +
  sec(4, 'Find the Mistake', '', li(['How <b>many</b> eggs are in the box?', 'How <b>much</b> is this bag?', 'How <b>much</b> water do you drink every day?'])) + '</div>' +
  sec(5, 'Your Turn', '', '<p>Answers will be different. Examples: How much are the onions? How many bananas are in this bag?</p>'))

css = fonts + '''@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font:600 11.5pt/1.35 Nunito;color:#2b1830;-webkit-print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:8mm 13mm 7mm;display:flex;flex-direction:column;break-after:page;overflow:hidden}.page:last-child{break-after:auto}
header{display:flex;justify-content:space-between;align-items:center}header img{height:13mm}.tags{display:flex;gap:2mm}.tags span{border:.4mm solid #682872;color:#682872;border-radius:9mm;padding:.8mm 3.5mm;font-weight:800;font-size:10pt}
h1{font:600 25pt/1.1 Fredoka;color:#682872;margin-top:3mm}.adult h1,.ans h1{font-size:22pt}.lead{font-size:12pt}b{font-weight:800;color:#bc3265}
.name{display:flex;gap:2mm;align-items:end;margin:3mm 0;font-size:10.5pt}.name i{flex:4;border-bottom:.3mm solid #77617c;height:6mm}.name .s{flex:2}.name .xs{flex:1}
h2{font:600 14pt/1.2 Fredoka;color:#682872;display:flex;align-items:center;gap:2mm}h2 b{background:#682872;color:#fff;width:7mm;height:7mm;border-radius:50%;display:grid;place-items:center;font:600 11pt Fredoka;flex:none}
h3{font:600 15pt Fredoka;color:#bc3265;margin:5mm 0 2mm;border-bottom:.4mm solid #dfbccd;padding-bottom:1mm}
.ln{display:inline-block;border-bottom:.3mm solid #77617c;height:5mm;vertical-align:baseline}.in{font-size:11pt}.ur{font:400 9.5pt/2 Nastaliq;color:#4f3a55;text-align:right}svg{display:block;width:100%}
.ex{display:grid;grid-template-columns:repeat(4,1fr);border:.5mm solid #dfbccd;border-radius:4mm;padding:1.5mm 3mm}.ex svg{height:26mm}figcaption{text-align:center;font:600 14pt/1.1 Fredoka;color:#bc3265}
.kids{justify-content:space-between}.kids>*{flex:none}.six{display:grid;grid-template-columns:repeat(3,1fr);gap:1mm 2mm}.six svg{height:27mm}.kids>section{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center}.kids>section>div,.kids>section>h2{width:100%}.kids>section:last-of-type>h2{width:auto}.ur{line-height:1.7}.six p{text-align:center;font-size:11pt;white-space:nowrap}
.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.two>section>svg{height:30mm}ol{padding-left:5.5mm}.yn em{font-style:normal;display:inline-block;width:56mm}.yn li{white-space:nowrap}.yn li span{margin-left:3.5mm}.yn li,.dr li{margin-top:1mm;font-size:11pt}
.you p{display:flex;align-items:end;gap:2mm;margin-top:2.5mm}.you .ln{flex:1}
.adult{justify-content:space-between}table{border-collapse:collapse;width:100%;font-size:11pt}th{background:#682872;color:#fff;text-align:left;font-weight:800}td,th{border:.3mm solid #cdb3d2;padding:.8mm 2.5mm}
.bank{border:.35mm dashed #bc3265;border-radius:2mm;padding:1mm 3mm;text-align:center;font-weight:800;margin:1mm 0 2mm}.sort{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.sort div{border:.35mm solid #cdb3d2;border-radius:2mm;height:17mm;padding:.5mm 3mm}
.g2{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,auto);grid-auto-flow:column;column-gap:10mm}.g2 li{margin-top:1mm;white-space:nowrap}dl{display:grid;grid-template-columns:25mm 1fr;gap:0 2mm;align-items:baseline}dt{font-weight:800;color:#682872}dd{margin:0}.n{font-size:9.5pt}
.fm li{margin-top:.8mm}.fm li span{display:inline-block;width:84mm}.fm .ln{width:90mm}.adult section{display:flex;flex-wrap:wrap;align-items:center;column-gap:4mm}.adult section>*{width:100%}.adult section>h2,.adult section>.in{width:auto}
.ans section{margin-top:3mm}.ans .two{align-items:start}
footer{display:flex;align-items:center;gap:3mm;border-top:.3mm solid #dfbccd;padding-top:2mm;margin-top:2mm;font-size:9pt}footer img{width:13mm}footer .r{margin-left:auto;text-align:right}.ans footer{margin-top:auto}'''
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'worksheets.html'), 'w').write(f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Printable Worksheets Sample</title><style>{css}</style>{kids}{adult}{ans}</html>')
