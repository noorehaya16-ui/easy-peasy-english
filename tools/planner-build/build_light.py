"""Builds assets/planner-light.css: the pastel (light) glass version of every rule in planner-glass.css.
Run again after any change to planner-glass.css:  python3 tools/planner-build/build_light.py
Hand-written parts (pastel colours, card styles, animations) live in light-extra.css next to this file."""
import re, os
here = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(here, '../../plugins/easy-peasy-planner/assets/')
css = open(A + 'planner-glass.css', encoding='utf8').read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
SKIP = re.compile(r'\.bk\b|\.bk[3:.]|bkcover|\.epp-wood|cabinet|\.cab|shelfcard|\.board|\.prop|\.rn\b|\.readnow|rowwrap|t-scene|epp-cert|stk \.s\.on|stk-|\.stc|stslot svg|epp-pop|data-theme|data-shelf|\.gold|\.danger|epp-listen|sticky \.epp-btn|epp-chip small')
OUTER = re.compile(r'\.epp-card$|\.epp-glasscard$|\.epp-side$|\.epp-dock$|\.epp-hero$|\.epp-today$|\.epp-coach$|\.epp-lock$|\.fa$|\.fb$|\.epp-bubble(:before)?$|\.epp-task(\[data-t\])?$')
W = re.compile(r'rgba\(255,\s*255,\s*255,\s*([\d.]+)\)')
def f(x): return ('%.3f' % x).rstrip('0').rstrip('.')
def tint(k, lo=0): return lambda m: 'rgba(var(--ln),%s)' % f(max(lo, min(1, float(m.group(1)) * k)))
PALE = '#ffd0e6|#ffe3f1|#ffc2de|#ffd9eb|#ffd9ea'
def decl(p, v, sel):
    imp = ' !important' if '!important' in v else ''; v = v.replace('!important', '').strip(); o = v
    outer = any(OUTER.search(s.strip()) for s in sel.split(','))
    if p == 'color':
        if v == 'var(--mag)' or v == '#a14a77': v = '#fff'
        elif v == '#fff': v = 'var(--tx)'
        else: v = W.sub(lambda m: 'rgba(var(--txr),%s)' % f(max(.78, float(m.group(1)))), v); v = re.sub(PALE, 'var(--mag)', v); v = re.sub('#ffd0cc|#ffc4c0', '#a3261e', v)
    elif p in ('stroke', 'fill'):
        if v == 'var(--mag)': v = '#fff'
        elif v == '#fff': v = 'var(--mag)' if 'svg' in sel or 'text' in sel else 'var(--fl)'
        else: v = W.sub(tint(.8 if 'text' not in sel else 1.05), v); v = re.sub(PALE, 'var(--gC)', v).replace('#ffe38a', '#b87800')
    elif p.startswith('background') and p != 'background-size':
        if v == '#fff': v = 'var(--fl)' if re.search(r'\.(b|cbar|bars|xp) i|\.cbar i|heat', sel) else 'var(--mag)'
        elif 'input' in sel or 'textarea' in sel: v = W.sub('rgba(255,255,255,.8)', v)
        elif outer and 'gradient' not in v: v = W.sub('rgba(255,255,255,.62)', v)
        elif outer: v = 'linear-gradient(150deg,rgba(255,255,255,.85),rgba(255,255,255,.5))'
        elif 'gradient' in v: v = re.sub(r'#fff\b', 'var(--m1)', v); v = re.sub('#ffe8f3|#fff0f8|#ffc2de', 'var(--fl)' if '.epp-bars' in sel or '.xp' in sel else 'var(--mag)', v); v = v.replace('#ffe3a0', 'var(--gA)'); v = W.sub(tint(.6), v)
        else: v = W.sub(lambda m: m.group(0) if float(m.group(1)) >= .85 else tint(.6)(m), v)
        v = v.replace('rgba(40,0,30,.28)', 'rgba(var(--ln),.14)').replace('rgba(50,8,44,.88)', 'rgba(255,255,255,.96)').replace('rgba(110,8,70,.92)', 'var(--g3)')
    elif p.startswith('border') or p == 'outline':
        if outer: v = W.sub('rgba(255,255,255,.95)', v)
        else: v = W.sub(tint(.75), v)
        v = re.sub(r'#fff\b', 'var(--mag)', v).replace('#ffe38a', '#b87800'); v = re.sub(PALE, 'var(--gC)', v)
    elif p == 'box-shadow':
        if outer: v = 'inset 0 1px 0 #fff,0 20px 36px -24px rgba(var(--ln),.55)'
        else:
            parts = re.split(r',(?![^(]*\))', v)
            v = ','.join(q if 'inset' in q and '255' in q else re.sub(r'rgba\((?:\d+),(?:\d+),(?:\d+),([\d.]+)\)', tint(.5), q) for q in parts)
    elif p == 'filter': v = W.sub(tint(.5), v)
    elif p == 'text-shadow': v = 'none'
    elif p == 'color-scheme': v = 'light'
    elif p == 'font' or p == 'accent-color': v = v if p == 'font' else 'var(--mag)'
    return None if v == o else '%s:%s%s' % (p, v, imp)
def pre(s):
    s = s.strip()
    return s.replace('.epp-glass', '.epp-glass[data-tone=light]', 1) if s.startswith('.epp-glass') and not s.startswith('.epp-glasscard') else '.epp-glass[data-tone=light] ' + s
out = []
def walk(t, media=''):
    i = 0
    while i < len(t):
        j = t.find('{', i)
        if j < 0: break
        sel = t[i:j].strip(); d = 1; k = j + 1
        while d: d += {'{': 1, '}': -1}.get(t[k], 0); k += 1
        body = t[j + 1:k - 1]; i = k
        if sel.startswith('@media'):
            if 'print' not in sel: walk(body, sel)
            continue
        if sel.startswith('@') or sel == '.epp-glass' or sel == '.epp-glass.epp-kids': continue
        ss = [s for s in re.split(r',(?![^(]*\))', sel) if not SKIP.search(s)]
        if not ss: continue
        ds = []
        for q in re.split(r';(?![^(]*\))', body):
            if ':' not in q: continue
            p, v = q.split(':', 1); r = None if p.strip().startswith('--') else decl(p.strip(), v.strip(), ','.join(ss))
            if r: ds.append(r)
        if ds:
            r = ','.join(pre(s) for s in ss) + '{' + ';'.join(ds) + '}'
            out.append(media + '{' + r + '}' if media else r)
walk(css)
head = '/* Built by tools/planner-build/build_light.py from planner-glass.css. Do not edit by hand. */\n'
open(A + 'planner-light.css', 'w', encoding='utf8').write(head + '\n'.join(out) + '\n' + open(os.path.join(here, 'light-extra.css'), encoding='utf8').read())
print(len(out), 'rules')
