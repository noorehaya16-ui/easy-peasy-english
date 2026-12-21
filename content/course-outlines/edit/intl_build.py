import os, statistics
from PIL import Image
from overlay import HERE, S

LV = {
 'pre': dict(img='bg/pre-03.jpg', col='#d81b60', dark='#ad1457', cefr='Pre A1', cam='Starters', weeks='12 Weeks', name='Pre A1', nxt='A1',
   x0=146, x1=830, y0=368, bx=(146,752), ha=290, hb=175, patches=[('v',134,408,838,1130)], rib=(272, 156, 470, 146, ['Aligned With', 'International Standards'], (30, 30)), pill=(283, 312, 434, 45),
   can=[('Listening', 'I can understand simple words, songs and 2&ndash;3 step classroom instructions.'),
        ('Speaking', 'I can greet, say my name and ask for things politely in short sentences.'),
        ('Reading', 'I can recognise letters, sounds and simple picture words.'),
        ('Writing', 'I can trace letters and shapes with a steady hand.')],
   beyond=['Listening carefully and taking turns', 'Speaking up with confidence', 'Fine motor control for writing', 'Curiosity and joy in learning'],
   check=['Weekly 1-minute progress video for parents', 'Phonics sound check every 2 weeks', 'Week 12: 30-second &ldquo;Show &amp; Tell&rdquo;']),
 'a1': dict(img='bg/a1-5.jpg', col='#c2185b', dark='#880e4f', cefr='A1', cam='Movers', weeks='8 Weeks', name='A1', nxt='A2',
   x0=146, x1=830, y0=446, bx=(146,830), ha=268, hb=172, compact=True, patches=[('v',134,500,838,1130)], rib=(222, 140, 520, 118, ['Aligned With', 'International Standards'], (28, 30)), pill=(278, 270, 420, 42),
   can=[('Listening', 'I can understand familiar words and short, slow talk about family, home and my day.'),
        ('Speaking', 'I can introduce my family, ask and answer simple questions and count things.'),
        ('Reading', 'I can read short, simple sentences and stories with picture help.'),
        ('Writing', 'I can write short sentences and a simple story with capitals and full stops.')],
   beyond=['Working with a partner', 'Creative storytelling', 'Presenting in front of a group', 'Learning from feedback'],
   check=['Mid-term assessment at the end of Week 4', 'Final assessment at the end of Week 8', 'Weekly parent feedback', 'Practice tasks: listen and tick, read and match, picture stories']),
 'a2': dict(img='bg/a2-2.jpg', col='#1b3a6b', dark='#0f2447', cefr='A2', cam='Flyers', weeks='8 Weeks', name='A2', nxt='B1',
   x0=146, x1=852, y0=457, bx=(146,852), ha=262, hb=178, compact=True, patches=[('v',134,455,866,1138)], rib=(246, 166, 412, 224, ['Aligned With', 'International', 'Standards'], (36, 40)), pill=None,
   can=[('Listening', 'I can follow the main points of clear, simple talks, stories and conversations.'),
        ('Speaking', 'I can talk about the past, present and future and give a simple opinion.'),
        ('Reading', 'I can understand short articles and stories and find the main idea.'),
        ('Writing', 'I can write connected paragraphs and a short essay with an introduction and conclusion.')],
   beyond=['Critical thinking through debates', 'Public speaking on camera', 'Checking and improving my own writing', 'Note-taking from listening'],
   check=['Week 4 and Week 8 speaking and writing reviews', '1-to-1 written feedback', 'Review focus: fluency, accuracy, vocabulary, pronunciation', 'Every Sunday: WhatsApp voice note for parents']),
}
SKILL_COL = {'Listening': '#1e88e5', 'Speaking': '#43a047', 'Reading': '#7b3fb0', 'Writing': '#fb8c00'}

def grad(img, x0, y0, x1, y1):
    px = img.load(); W, H = img.size; stops = []
    for y in range(int(y0), int(y1) + 1, 20):
        cols = []
        for x in list(range(int(x0), int(x0) + 6, 2)) + list(range(int(x1) - 6, int(x1), 2)):
            cols.append(px[min(int(x * S), W - 1), min(int(y * S), H - 1)][:3])
        m = tuple(int(statistics.median(c[i] for c in cols)) for i in range(3))
        stops.append((y - y0, m))
    h = y1 - y0
    css = ','.join(f'rgb({m[0]},{m[1]},{m[2]}) {100 * (o / h):.0f}%' for o, m in stops)
    return f'<div style="position:absolute;left:{x0}px;top:{y0}px;width:{x1 - x0}px;height:{h}px;background:linear-gradient(to bottom,{css})"></div>'

def patchx(img, p):
    px = img.load(); W, H = img.size
    t = p[0]
    if t == 'v': return grad(img, *p[1:5])
    x0, y0, x1, y1 = p[1:5]
    if t == 'f':
        c = px[int(p[5][0] * S), int(p[5][1] * S)][:3]
        return f'<div style="position:absolute;left:{x0}px;top:{y0}px;width:{x1-x0}px;height:{y1-y0}px;background:rgb({c[0]},{c[1]},{c[2]})"></div>'
    sy = p[5]; stops = []
    for x in range(int(x0), int(x1) + 1, 20):
        cols = [px[int(xx * S), int(sy * S)][:3] for xx in range(x, x + 8, 2)]
        m = tuple(int(statistics.median(c[i] for c in cols)) for i in range(3))
        stops.append(f'rgb({m[0]},{m[1]},{m[2]}) {100*(x-x0)/(x1-x0):.0f}%')
    return f'<div style="position:absolute;left:{x0}px;top:{y0}px;width:{x1-x0}px;height:{y1-y0}px;background:linear-gradient(to right,{",".join(stops)})"></div>'

def ring(img, x, y, w, h):
    px = img.load(); W, H = img.size; cols = []
    for dx in range(int(x), int(x + w), 4):
        for yy in (y - 3, y + h + 3): cols.append(px[int(dx * S), int(yy * S)][:3])
    return tuple(int(statistics.median(c[i] for c in cols)) for i in range(3))

def page(k):
    d = LV[k]; img = Image.open(os.path.join(HERE, d['img'])).convert('RGB')
    x0, x1, y0 = d['x0'], d['x1'], d['y0']; W = x1 - x0; col = d['col']
    out = f'<img src="{d["img"]}">'
    # ribbon over old banner
    rx, ry, rw, rh, lines, sizes = d['rib']
    out += f'<div style="position:absolute;left:{rx}px;top:{ry}px;width:{rw}px;height:{rh}px;background:{col};border-radius:16px;box-shadow:0 6px 0 {d["dark"]};border:3px solid #fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 {sizes[0]}px/1.05 Fredoka;color:#fff;text-transform:uppercase;text-align:center">'
    out += ''.join(f'<div style="font-size:{sizes[min(i, 1)]}px">{t}</div>' for i, t in enumerate(lines)) + '</div>'
    if d['pill']:
        px_, py_, pw_, ph_ = d['pill']
        out += f'<div style="position:absolute;left:{px_}px;top:{py_}px;width:{pw_}px;height:{ph_}px;box-sizing:border-box;border-radius:22px;background:#fff;border:3px solid {col};font:800 23px/{ph_ - 6}px Nunito;color:#1c1c28;text-align:center">International Level Guide</div>'
    for p in d['patches']:
        out += patchx(img, p)
    def box(x, y, w, h, title, tcol, body, tint='#fff'):
        return (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;box-sizing:border-box;background:{tint};border:3px solid {tcol};border-radius:18px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.18)">'
                f'<div style="background:{tcol};color:#fff;font:700 19px/1 Fredoka;padding:8px 16px 8px;letter-spacing:.3px">{title}</div><div style="padding:8px 14px">{body}</div></div>')
    # badges
    bx0, bx1 = d['bx']; bw = (bx1 - bx0) / 3; yy = y0 + 4
    for i, (t, v) in enumerate([('CEFR Level', d['cefr']), ('Similar Cambridge Level', d['cam']), ('Course Length', d['weeks'])]):
        out += f'<div style="position:absolute;left:{bx0 + i * bw}px;top:{yy}px;width:{bw}px;height:50px;box-sizing:border-box;background:linear-gradient({col},{d["dark"]});border:3px solid #fff;border-radius:16px;text-align:center;padding-top:3px;box-shadow:0 3px 8px rgba(0,0,0,.25)"><div style="font:700 11px/1 Fredoka;color:#ffe0ec;text-transform:uppercase;letter-spacing:.4px">{t}</div><div style="font:700 21px/1.15 Fredoka;color:#fff">{v}</div></div>'
    # can-do
    ya = yy + 60; ha = d['ha']
    rows = ''.join(f'<div style="display:flex;gap:12px;align-items:center;background:{SKILL_COL[n]}14;border-left:6px solid {SKILL_COL[n]};border-radius:10px;padding:{5 if d.get('compact') else 8}px 10px;margin-bottom:{4 if d.get('compact') else 6}px"><span style="flex:none;width:96px;text-align:center;background:{SKILL_COL[n]};color:#fff;font:700 15px/1 Fredoka;text-transform:uppercase;border-radius:10px;padding:{6 if d.get('compact') else 8}px 0">{n}</span><span style="font:700 {14.5 if d.get('compact') else 15.5}px/1.28 Nunito;color:#26323d">{t}</span></div>' for n, t in d['can'])
    out += box(x0, ya, W, ha, 'What Your Child Can Do By The End', col, rows)
    # two columns
    yb = ya + ha + 10; hb = d['hb']; cw = (W - 10) / 2
    li = lambda arr, c: ''.join(f'<div style="display:flex;gap:8px;align-items:flex-start;margin:{3 if d.get('compact') else 5}px 0;font:700 {12.5 if d.get('compact') else 13.5}px/1.22 Nunito;color:#26323d"><span style="flex:none;width:20px;height:20px;border-radius:50%;background:{c};color:#fff;font:700 12px/20px Fredoka;text-align:center">{i + 1}</span><span>{t}</span></div>' for i, t in enumerate(arr))
    out += box(x0, yb, cw, hb, 'Skills Beyond English', '#7b3fb0', li(d['beyond'], '#7b3fb0'), '#faf6fd')
    out += box(x0 + cw + 10, yb, cw, hb, 'How Progress Is Checked', '#fb8c00', li(d['check'], '#fb8c00'), '#fff8ee')
    # path
    yc = yb + hb + 10; hc = min((1132 if k == 'a2' else 1124) - yc, 200)
    steps = [('Pre A1', 'Starter'), ('A1', 'Beginner'), ('A2', 'Elementary'), ('B1', 'Intermediate')]; blocks = ''
    for i, (sn, desc) in enumerate(steps):
        cur, nx = sn == d['name'], sn == d['nxt']
        bg = f'linear-gradient({col},{d["dark"]})' if cur else '#fdd835' if nx else '#e3e6e8'; fg = '#fff' if cur else '#37474f'
        lab = 'This Course' if cur else 'Next Step' if nx else '&nbsp;'
        hh = (30 + i * 10) if d.get('compact') else (44 + i * 16)
        blocks += f'<div style="text-align:center"><div style="font:800 11px Nunito;color:{col if cur else "#555"};margin-bottom:2px">{lab}</div><div style="width:112px;height:{hh}px;border-radius:12px 12px 0 0;background:{bg};color:{fg};font:700 19px/1 Fredoka;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.18)">{sn}<span style="font:700 11px Nunito;margin-top:3px;opacity:.9">{desc}</span></div></div>'
        if i < 3: blocks += f'<div style="align-self:center;color:{col};font:700 26px Fredoka;margin-bottom:{hh//2 - 8}px">&rsaquo;</div>'
    body = f'<div style="display:flex;align-items:flex-end;justify-content:center;gap:4px">{blocks}</div><div style="font:700 11px Nunito;color:#37474f;text-align:center;margin-top:6px">CEFR and Cambridge levels are used as a level guide only.</div>'
    out += box(x0, yc, W, hc, 'Your Child&rsquo;s Learning Path', '#43a047', body, '#f3faf0')
    return f'<div class="pg">{out}</div>'

for k in LV:
    html = ['<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
      '@font-face{font-family:Fredoka;font-weight:700;src:url(fonts/fredoka-latin-700-normal.woff2)}',
      '@font-face{font-family:Nunito;font-weight:700;src:url(fonts/nunito-latin-700-normal.woff2)}',
      '@font-face{font-family:Nunito;font-weight:800;src:url(fonts/nunito-latin-800-normal.woff2)}',
      '@page{size:952px 1232px;margin:0}*{margin:0;padding:0}body{width:952px}.pg{position:relative;width:952px;height:1232px;overflow:hidden}.pg>img{position:absolute;left:0;top:0;width:952px;height:1232px}',
      '</style></head><body>', page(k), '</body></html>']
    open(os.path.join(HERE, f'intl-{k}.html'), 'w').write(''.join(html))
print('ok')
