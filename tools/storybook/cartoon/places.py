"""The 30 places of the Story Book Maker: rich storybook scenes without people (the writer adds the characters).
   python places.py OUT.png place     env: W (px, square), SAMPLES
   The app shows the middle 3/4 for wide and tall pictures, so nothing important stands at the very edge; the sky is calm for words."""
import sys, os, math, random, time
import numpy as np, bpy, bmesh, mathutils
import illustrate as I
from illustrate import grain, glow, raw, leaves, tuft, K
from cartoon import lin, plain, smin
V = mathutils.Vector; M4 = mathutils.Matrix; E = mathutils.Euler; F = np.float32; R = random.Random(11); G = [M4.Identity(4)]; C = {}; HAZE = [None]; BUMP = [1.0]; pi = math.pi
def key(*k):
    def d(f):
        if k not in C: C[k] = f()
        return C[k]
    return d
def put(me, l=(0, 0, 0), r=(0, 0, 0), s=1):
    o = bpy.data.objects.new(me.name, me); o.matrix_world = G[-1] @ M4.LocRotScale(V(l), E(r), V(s) if isinstance(s, (tuple, list)) else V((s,) * 3)); bpy.context.scene.collection.objects.link(o); return o
class at:
    def __init__(s, x, y, z=None, sc=1, rz=0): s.m = M4.LocRotScale(V((x, y, float(H(x, y)) if z is None else z)), E((0, 0, rz)), V((sc,) * 3))
    def __enter__(s): G.append(G[-1] @ s.m)
    def __exit__(s, *a): G.pop()
def P(c, r=.75, **k): return key('p', c, r, str(k))(lambda: plain(c, r, **k))
def T(a, b, sc=5, r=.85, **k): return key('t', a, b, sc, r, str(k))(lambda: grain(a, b, sc, r, **k))
def L(c, p=3): return key('l', c, p)(lambda: glow(c, p))
def box(l, s, m, r=(0, 0, 0), b=.025):
    x, y, z = (q / 2 for q in s); o = put(raw('box', [(i * x, j * y, k * z) for k in (-1, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, False), l, r)
    q = o.modifiers.new('b', 'BEVEL'); q.width = min(b, x * .9, y * .9, z * .9); q.segments = 2; return o
def cyl(l, r1, r2, h, m, r=(0, 0, 0), n=28):
    v = [(math.cos(2 * pi * i / n) * q, math.sin(2 * pi * i / n) * q, z) for q, z in ((r1, 0), (max(r2, 1e-4), h)) for i in range(n)]; me = raw('cyl', v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m); me.polygons[n].use_smooth = me.polygons[n + 1].use_smooth = False; return put(me, l, r)
def sph(m, seg=28):
    def f():
        me = bpy.data.meshes.new('sph'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=1); b.to_mesh(me); b.free(); me.shade_smooth(); me.materials.append(m); return me
    return key('s', m.name, seg)(f)
def ball(l, s, m, r=(0, 0, 0), seg=28): return put(sph(m, seg), l, r, s)
def tube(pts, r0, r1, m, n=10):
    c = [V(p) for p in pts]; q = []; N = 7
    for i in range(len(c) - 1):
        a, b, d, e = c[max(0, i - 1)], c[i], c[i + 1], c[min(len(c) - 1, i + 2)]
        for j in range(N + (i == len(c) - 2)): t = j / N; q.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    v = []; f = []
    for i, p in enumerate(q):
        d = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized(); u = d.cross(V((.13, .97, .2))).normalized(); w = d.cross(u); r = r0 + (r1 - r0) * i / (len(q) - 1)
        for k in range(n): a = 2 * pi * k / n; v.append(tuple(p + (u * math.cos(a) + w * math.sin(a)) * r))
    for i in range(len(q) - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, i * n + n + (k + 1) % n, i * n + n + k))
    return put(raw('tube', v, f + [tuple(range(n)), tuple(range(len(v) - n, len(v)))], m))
def prism(l, w, d, h, m): return put(raw('gable', [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (0, -d / 2, h), (-w / 2, d / 2, 0), (w / 2, d / 2, 0), (0, d / 2, h)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], m, False), l)

# ---- light and air
SKY = {'day': ('#3f9fe0', ['#fff0d0', (.08, '#e6f2ec'), (.2, '#a5daf2')], '#ffdfb0', 6, (4, -5.5, -5.2), '#dcecf0'), 'gold': ('#5fb4dd', ['#ffc56e', (.06, '#ffd68c'), (.15, '#ffe6b8'), (.27, '#a9dbe6')], '#ffb861', 7.5, (4.6, -4.2, -3.6), '#ffe2b0'), 'rise': ('#7fb2e0', ['#ffb27a', (.07, '#ffc6a0'), (.17, '#ffd9c4'), (.32, '#c9c6ea')], '#ffbd8a', 6, (-3.6, -4.5, -3.2), '#ffd2b8'), 'set': ('#5d4a96', ['#ff9a45', (.06, '#ff8a55'), (.16, '#f07a78'), (.3, '#a5629c')], '#ff9a55', 6, (4.4, 3.4, -2.6), '#f49a78'),
 'night': ('#0d1440', ['#3a4c94', (.12, '#26357c'), (.3, '#17225c')], '#8fa8ff', 1.5, (3.5, 4, -5), '#2b3a80'), 'storm': ('#2c3450', ['#77829c', (.12, '#66718e'), (.3, '#474f6c')], '#c5cfee', 1.6, (3, 4, -6), '#6b7590'), 'snow': ('#79b4e2', ['#fbe9dc', (.08, '#eaf0f6'), (.22, '#bfdcf2')], '#ffe2c0', 4, (4.4, -5, -4), '#eaf1f7'), 'space': ('#0a0a2a', ['#1b1550', (.2, '#151040')], '#fff2dc', 6, (5, 4.5, -3), None), 'sea': ('#1b78b0', ['#3f9fc0', (.2, '#2a8ab6'), (.4, '#5cc3dc')], '#c8f4ff', 3.4, (1.4, 2, -6), '#3a9cc0'), 'in': ('#fff1dc', ['#ffe9cc', (.3, '#fff1dc')], '#ffd9a0', 4, (3.4, 4.6, -4.6), None), 'cave': ('#120f2c', ['#1c1640', (.3, '#120f2c')], '#8f7fff', .2, (0, 4, -5), '#2a2060')}
def light(k, fill=300, world=1.0):
    top, low, sc, sp, sd, HAZE[0] = SKY[k]; I.world(top, low, None, world); sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = sp; sun.angle = .07; sun.color = lin(sc)[:3]; o = put(raw('e', [], [], P('#ffffff'))); bpy.data.objects.remove(o); o = bpy.data.objects.new('sun', sun); bpy.context.scene.collection.objects.link(o); o.rotation_euler = V(sd).to_track_quat('-Z', 'Y').to_euler()
    if fill: area((-1.5, -9, 5), (0, 1, 1), fill, 5, '#ffe9d2')
def area(l, t, e, s, c):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.size = s; d.color = lin(c)[:3]; o = bpy.data.objects.new('a', d); bpy.context.scene.collection.objects.link(o); o.location = l; o.rotation_euler = (V(t) - V(l)).to_track_quat('-Z', 'Y').to_euler()
def lamp(l, e, c, s=.15): d = bpy.data.lights.new('p', 'POINT'); d.energy = e; d.color = lin(c)[:3]; d.shadow_soft_size = s; o = bpy.data.objects.new('p', d); bpy.context.scene.collection.objects.link(o); o.location = G[-1] @ V(l)

# ---- land
def H(x, y):
    a = np.abs(x); r = np.clip((y - 3) / 8, 0, 1); r = r * r * (3 - 2 * r); return BUMP[0] * (.07 * np.sin(x * .9 + .6) * np.cos(y * .7) + r * (.45 + .4 * np.sin(x * .33 + 2.2)) + np.clip((y - 11) / 14, 0, 1) * (1.2 + 1.0 * np.sin(x * .2 + .8)))
def path(y): return -.15 - 1.0 * math.sin((y + 1.5) * .4) * min(1, max(0, (y + 6) / 7))
def straight(y): return 0
def land(a, b, sc=.9, way=None, wc='#dcb983', w=.55, end=11, extra=None):
    g = grain(a, b, sc); N = g.node_tree.nodes; K_ = g.node_tree.links; s = N['Principled BSDF']; ramp = [n for n in N if n.type == 'VALTORGB'][0]; at_ = N.new('ShaderNodeVertexColor'); at_.layer_name = 'p'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin(wc); K_.new(at_.outputs[0], mx.inputs[0]); K_.new(ramp.outputs[0], mx.inputs[6]); K_.new(mx.outputs[2], s.inputs['Base Color'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 14; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .05; K_.new(nz.outputs[0], bp.inputs['Height']); K_.new(bp.outputs[0], s.inputs['Normal'])
    xs = np.linspace(-34, 34, 420); ys = np.concatenate([np.linspace(-10, 8, 260), np.linspace(8.2, 60, 160)]); X, Y = np.meshgrid(xs, ys); Z = H(X, Y); Z = Z + (extra(X, Y) if extra else 0); n = len(xs)
    me = raw('land', np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(len(ys) - 1) for i in range(n - 1)], g); ca = me.color_attributes.new('p', 'FLOAT_COLOR', 'POINT')
    k = np.clip(1 - (np.abs(X - np.array([way(y) for y in ys])[:, None]) - w - .05 * np.sin(Y * 3)) / .14, 0, 1) * (Y < end) if way else X * 0
    ca.data.foreach_set('color', np.repeat(k.reshape(-1, 1), 4, 1).astype(F).ravel()); put(me)
def spots(n, clear=None, y0=-7.4, y1=13, pw=1.7, gap=.6):
    c = 0
    while c < n:
        y = y0 + (y1 - y0) * R.random() ** pw; x = R.uniform(-1, 1) * (1.2 + (y + 9) * .62)
        if clear and abs(x - clear(y)) < gap: continue
        c += 1; yield x, y
def grass(n=6500, c=(('#6f9f3c', '#b9cc5a'), ('#4d8437', '#8fb548')), h=.17, clear=None, no=None, **k):
    tf = [tuft(T(*c[i % len(c)], 1, trans=.2, spread=1), 16, h, i) for i in range(5)]
    for x, y in spots(n, clear, **k):
        if not (no and no(x, y)): put(R.choice(tf), (x, y, float(H(x, y)) - .01), (0, 0, R.random() * 6.3), R.uniform(.55, 1.15))
def flowers(n=40, clear=None, cols=('#fff6e6', '#f7a6b8', '#f6c445', '#c79be0', '#f08a6b'), no=None):
    fl = []
    for q in cols:
        v = []; f = []
        for k in range(6):
            a = k * pi / 3; i = len(v); c, s = math.cos(a), math.sin(a)
            for r, w, z in ((.0, .004, 0), (.02, .013, .006), (.038, .011, .004), (.046, 0, -.002)):
                for t in (-1, 1): v.append((c * r - s * w * t, s * r + c * w * t, z))
            for j in range(3): f.append((i + 2 * j, i + 2 * j + 1, i + 2 * j + 3, i + 2 * j + 2))
        fl.append(raw('petal', v, f, P(q, .6, sheen=.3)))
    for cx, cy in spots(n, clear, y1=8, pw=1.2, gap=.9):
        q = R.choice(fl)
        for _ in range(R.randint(3, 7)):
            x = cx + R.gauss(0, .24); y = cy + R.gauss(0, .24)
            if (clear and abs(x - clear(y)) < .6) or (no and no(x, y)): continue
            h = R.uniform(.14, .27); z = float(H(x, y)); s = R.uniform(1.2, 2); cyl((x, y, z), .004, .004, h, P('#5f8f3c'), n=6); put(q, (x, y, z + h), (R.uniform(.2, .8), R.uniform(-.3, .3), R.random() * 6), s); ball((x, y - .004, z + h + .004), .012 * s, P('#e8a020'), seg=12)
def rock(x, y, s=.4, c=('#8f8a86', '#bdb6ac'), z=None):
    def f(i):
        me = bpy.data.meshes.new('rock'); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=4, radius=1); q = random.Random(i); D = [(V((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized(), q.uniform(.72, .95)) for _ in range(12)]
        for v in b.verts:
            k = min([1] + [d / max(1e-3, v.co.dot(n)) for n, d in D if v.co.dot(n) > d]); v.co *= k * (1 + .03 * math.sin(9 * v.co.x + i) * math.sin(8 * v.co.y) + .015 * math.sin(23 * v.co.z))
        b.to_mesh(me); b.free(); me.shade_smooth(); me.materials.append(T(*c, 3)); return me
    i = R.randrange(4); put(key('rock', i, c)(lambda: f(i)), (x, y, (float(H(x, y)) if z is None else z) + s * .3), (0, 0, R.random() * 6), (s, s * R.uniform(.8, 1.1), s * R.uniform(.6, .85)))

# ---- plants
GREEN = (('#6f9a34', '#c4c94e'), ('#4f8238', '#9db445')); AUT = (('#c98f35', '#e9c65a'), ('#c26a35', '#e59a4e')); PINK = (('#e58fae', '#ffd0dd'), ('#d87a9c', '#f7b4c8')); DARK = (('#22442f', '#3f6b45'), ('#1c3a30', '#35593e')); JUNG = (('#2f7a3a', '#7fb848'), ('#256a3c', '#5aa04a'))
def bark(): return T('#5b3d2b', '#8a6244', 9, .9)
def clump(c, n=900, size=.09, seed=0): return key('clump', c, n, size, seed)(lambda: leaves('clump', n, 1, size, T(*c, 2.2, .6, trans=.35), .85, seed))
def tree(x, y, s=1, col=GREEN, big=True, fruit=None):
    with at(x, y, None, s, R.random() * .6):
        q = random.Random(int(x * 97 + y * 31)); tube([(0, 0, -.2), (.06, 0, .8), (-.04, 0, 1.7), (.05, 0, 2.6)], .26, .13, bark())
        for a in range(5): b = a * 1.26 + .3; tube([(0, 0, .35), (math.cos(b) * .25, math.sin(b) * .25, .1), (math.cos(b) * .55, math.sin(b) * .55, -.08)], .12, .03, bark(), 8)
        for d in (-1, 1): tube([(0, 0, 1.5), (d * .45, 0, 2.1), (d * .95, 0, 2.6)], .11, .05, bark(), 8)
        core = T(col[1][0], col[1][0], 2)
        for i in range(17 if big else 9):
            a = i * 2.4; r = (i / (17 if big else 9)) ** .5; X = math.cos(a) * r * 1.3; Y = math.sin(a) * r * 1.05; Z = 2.75 + .95 * (1 - r * r) + q.uniform(-.2, .2); z = q.uniform(.5, .68) * (1 if big else 1.25); put(clump(col[q.random() < .4], 900 if big else 600, .115 if big else .15, i % 3), (X, Y, Z), (0, 0, q.random() * 6), z); ball((X, Y, Z), z * .74, core, seg=16)
            if fruit and i % 2: 
                for _ in range(2): b = q.uniform(3.4, 6); ball((X + math.cos(b) * z * .9, Y + math.sin(b) * z * .9, Z - z * q.uniform(0, .5)), .075, P(fruit, .35), seg=14)
def bush(x, y, s=.5, col=GREEN, fl=None):
    for dx, dz, k in ((0, .5, .75), (-.7, .3, .55), (.7, .32, .58)):
        X = x + dx * s; z = float(H(X, y)) + dz * s; put(clump(col[dx < 0], 600, .15), (X, y, z), (0, 0, R.random() * 6), s * k); ball((X, y, z), s * k * .76, T(col[1][0], col[1][0], 2), seg=16)
        if fl:
            for _ in range(7): a = R.uniform(3.3, 6.1); b = R.uniform(-.1, 1.1); ball((X + math.cos(a) * math.cos(b) * s * k, y + math.sin(a) * math.cos(b) * s * k, z + math.sin(b) * s * k * .9), .05 * (s + .4), P(fl, .6), seg=12)
def needles(col, i):
    q = random.Random(i); v = []; f = []
    for _ in range(1500):
        a = q.random() * 2 * pi; r = q.random() ** .6; c, s = math.cos(a), math.sin(a); z = .55 * (1 - r) ** 1.0 - .12 * r * r + q.gauss(0, .035); l = .2 + .1 * q.random(); w = .016; n = len(v); p = V((c * r * .92, s * r * .92, z)); d = V((c + q.gauss(0, .35), s + q.gauss(0, .35), -.55)).normalized() * l; u = V((-s, c, 0)) * w
        v += [tuple(p - u), tuple(p + u), tuple(p + d * .7 + u * .8), tuple(p + d), tuple(p + d * .7 - u * .8)]; f.append((n, n + 1, n + 2, n + 3, n + 4))
    return raw('needle', v, f, T(*col, 2.2, .6, trans=.2))
def pine(x, y, s=1, col=(('#24573f', '#4f8a55'),), snow=False):
    with at(x, y, None, s, R.random() * 6):
        cyl((0, 0, -.2), .17, .05, 2.6, bark()); core = T(col[0][0], col[0][0], 2)
        for i in range(7):
            t = i / 6; r = 1.15 * (1 - t) + .22; z = .55 + 2.6 * t; put(key('ndl', col[0], i % 3)(lambda: needles(col[0], i % 3)), (0, 0, z), (0, 0, i * 1.1), (r, r, .75 + .3 * (1 - t))); cyl((0, 0, z - .02), r * .86, .03, .46, core)
            if snow: put(key('sn', i % 3)(lambda: needles(('#e9f2fb', '#ffffff'), 9 + i % 3)), (0, 0, z + .07), (0, 0, i), (r * .9, r * .9, .8 + .3 * (1 - t)))
def frond(L_, w, mat, seed=0, droop=.8, n=26):
    v = []; f = []
    for i in range(n):
        t = i / n; x = L_ * t * (1 - .12 * t); z = L_ * (.42 * t - droop * t * t); l = w * math.sin(pi * min(1, t * .94 + .08)) ** .7
        for d in (-1, 1): k = len(v); v += [(x, 0, z), (x + .05 * L_, 0, z - .01), (x + l * .55 + .03, d * l, z - l * .45), (x + l * .55 - .02, d * l, z - l * .47)]; f.append((k, k + 1, k + 2, k + 3))
    return raw('frond', v, f, mat)
def palm(x, y, s=1, lean=.5, nut=True):
    with at(x, y, None, s):
        p = [(0, 0, -.2), (lean * .25, 0, 1), (lean * .65, 0, 2.1), (lean * 1.15, 0, 3.1)]; tube(p, .17, .1, T('#8a6540', '#b88f5c', 14), 12); fr = [key('fr', i)(lambda: frond(1.9, .42, T(('#3f8a3c', '#4f9a40')[i], ('#8dbb48', '#a4c850')[i], 2, .55, trans=.25), i)) for i in (0, 1)]
        for i in range(11): put(fr[i % 2], p[-1], (R.uniform(-.2, .2), R.uniform(-.35, .3), i * 2 * pi / 11 + R.uniform(-.2, .2)), R.uniform(.85, 1.1))
        if nut:
            for i in range(4): ball((p[-1][0] + math.cos(i * 1.6) * .16, math.sin(i * 1.6) * .16, 2.98), .12, P('#6b4428', .7), seg=16)
def fern(x, y, s=.7, c=('#2f7a3a', '#7fb848')):
    m = key('fern', c)(lambda: frond(1.3, .3, T(*c, 2, .6, trans=.25), 0, .75, 20))
    for i in range(9): put(m, (x, y, float(H(x, y)) - .03), (0, R.uniform(-.75, -.3), i * .7 + R.random() * .3), s * R.uniform(.75, 1.1))
def mush(x, y, s=.2, c='#d8453c'):
    with at(x, y, None, s):
        cyl((0, 0, -.1), .22, .16, 1, P('#fdf0dc', .6)); ball((0, 0, .95), (.62, .62, .45), P(c, .35)); cyl((0, 0, .8), .58, .6, .06, P('#f7e2c8'))
        for i in range(9): a = i * 2.4; b = .25 + .14 * i; ball((math.cos(a) * math.sin(b) * .61, math.sin(a) * math.sin(b) * .61, .95 + math.cos(b) * .45), (.09, .09, .05), P('#fff8ec'), seg=12)
def cloud(x, y, z, s=1, c='#fff3e2', e=.38, i=0):
    def f():
        m = plain(c, 1); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = e; B = [[(-2, 0, 0, .55), (-1.25, 0, .25, .8), (-.3, 0, .6, 1.02), (.75, 0, .35, .85), (1.6, 0, .05, .62), (2.2, 0, -.05, .42)], [(-2.1, 0, 0, .5), (-1.3, 0, .15, .72), (-.4, 0, .3, .8), (.55, 0, .62, 1.0), (1.45, 0, .2, .75), (2.15, 0, 0, .5)], [(-1.7, 0, 0, .6), (-.8, 0, .4, .9), (.2, 0, .3, .82), (1.0, 0, .5, .8), (1.8, 0, .05, .6)]][i]
        def d(p):
            o = None
            for a, _, w, r in B: g = np.linalg.norm(p - np.array((a, 0, w), F), axis=-1) - r * (1 - .25 * min(1, abs(a) / 2.6)); o = g if o is None else smin(o, g, .22)
            return K.smax(o, -.3 - p[..., 2], .2)
        o = K.mesh('cloud', d, (-3.2, -1.1, -.4), (3.2, 1.1, 1.7), .08, m); me = o.data; o.location = (0, 0, -900); return me
    put(key('cl', c, e, i)(f), (x, y, z), (0, 0, 0), s)
def clouds(c='#fff3e2', e=.38):
    for x, y, z, s, i in ((-14.5, 36, 14.5, 1.2, 0), (13, 38, 16.2, 1.35, 1), (2, 42, 19.5, .95, 2)): cloud(x, y, z, s, c, e, i)
def mount(x, y, w, h, c=('#6f7f9c', '#98a5ba'), snow=.55, seed=0):
    n = 90; t = np.linspace(-1, 1, n); X, Y = np.meshgrid(t, t); q = np.random.default_rng(seed); r = np.sqrt(X * X + Y * Y); Z = np.clip(1 - r, 0, 1) ** 1.15; a = 1
    for k in range(1, 6): a *= .5; p = q.uniform(0, 6, 4); Z = Z + a * .55 * np.abs(np.sin(X * 2.6 * 1.9 ** k / 2 + p[0] + Y * 1.4 * k) * np.sin(Y * 2.4 * 1.9 ** k / 2 + p[1] - X * k)) * np.clip(1.05 - r, 0, 1)
    Z = Z / Z.max(); g = grain(*c, .5); N = g.node_tree.nodes; J = g.node_tree.links; s = N['Principled BSDF']; ramp = [z for z in N if z.type == 'VALTORGB'][0]; vc = N.new('ShaderNodeVertexColor'); vc.layer_name = 'p'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin('#f7faff'); J.new(vc.outputs[0], mx.inputs[0]); J.new(ramp.outputs[0], mx.inputs[6]); J.new(mx.outputs[2], s.inputs['Base Color'])
    me = raw('mount', np.stack([X * w, Y * w * .7, Z * h], -1).reshape(-1, 3).tolist(), [(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(n - 1) for i in range(n - 1)], g); ca = me.color_attributes.new('p', 'FLOAT_COLOR', 'POINT'); k = np.clip((Z - snow - .07 * np.sin(X * 17) * np.sin(Y * 13)) / .06, 0, 1) if snow else Z * 0; ca.data.foreach_set('color', np.repeat(k.reshape(-1, 1), 4, 1).astype(F).ravel()); put(me, (x, y, -.6))
def water(c='#2f9fc4', z=.02, size=(80, 40), l=(0, 20), rough=.12, bump=.35):
    m = plain(c, rough); N = m.node_tree.nodes; J = m.node_tree.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 3, 1); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 3; q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .25; J.new(tc.outputs['Object'], mp.inputs[0]); J.new(mp.outputs[0], n.inputs[0]); J.new(n.outputs[0], q.inputs['Height']); J.new(q.outputs[0], b.inputs['Normal'])
    x, y = size[0] / 2, size[1] / 2; put(raw('water', [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)], [(0, 1, 2, 3)], m, False), (l[0], l[1], z))
def stars(n=260, z0=7):
    for _ in range(n): x = R.uniform(-34, 34); ball((x, 58, R.uniform(z0, 44)), R.choice((.035, .045, .06, .09)), L('#fff4d0', 5), seg=8)
def birds(x, y, z, n=4, c='#4a4256'):
    for i in range(n): put(raw('b', [(0, 0, 0), (.5, 0, .22), (1, 0, .05), (.5, 0, .14), (-.5, 0, .22), (-1, 0, .05), (-.5, 0, .14)], [(0, 1, 2, 3), (0, 4, 5, 6)], P(c), False), (x + i * 1.1, y, z + (i % 2) * .7), (0, 0, 0), .5 - .06 * i)

# ---- buildings
def win(x, y, z, w=.3, h=.36, m=None, fr='#fff6e6'):
    f = P(fr, .6); box((x, y, z), (w, .04, h), m or P('#8fc6de', .12)); box((x, y - .03, z), (.03, .03, h), f); box((x, y - .03, z), (w, .03, .03), f)
    for d in (-1, 1): box((x + d * w / 2, y - .02, z), (.045, .07, h + .08), f); box((x, y - .02, z + d * h / 2), (w + .08, .07 if d > 0 else .12, .045), f)
def door(x, y, z, w=.36, h=.7, c='#7a4d33'):
    box((x, y, z + h / 2), (w + .1, .06, h + .06), P('#f1dfc4')); box((x, y - .02, z + h / 2), (w, .06, h), T(c, c, 6)); ball((x + w * .33, y - .06, z + h * .48), .025, P('#ffcf5a', .3), seg=12)
    for k in (-1, 0, 1): box((x + k * w * .3, y - .052, z + h / 2), (.012, .02, h * .92), P('#4f3222'))
def tiles(w, d, h, z, c, n=7): # a roof of real tiles
    a = math.atan2(h, w / 2); L_ = math.hypot(h, w / 2) + .16; m = [T(*c, 6), T(c[1], c[0], 4)]
    for s in (-1, 1):
        for i in range(n):
            t = (i + .5) / n; k = max(4, int(d / .24))
            for j in range(k): box((s * (w / 2 + .13 - math.cos(a) * L_ * t), -d / 2 + (j + .5) * d / k, z - .1 + math.sin(a) * L_ * t + .05), (L_ / n * 1.25, d / k * .97, .055), m[(i * 3 + j) % 5 == 0], (0, s * (a - .06), 0), .018)
    box((0, 0, z + h + .06), (.14, d, .1), m[1])
def house(x, y, s=1, wall=('#f3dfc0', '#fff1d8'), roof=('#b5533c', '#d57850'), lit=False, rz=0, doorc='#7a4d33', chim=True):
    g = L('#ffc65c', 3.2) if lit else None
    with at(x, y, float(H(x, y)) - .05, s, rz):
        w = T(*wall, 4); box((0, 0, .55), (1.7, 1.4, 1.15), w); prism((0, 0, 1.1), 1.7, 1.38, .85, w); tiles(1.8, 1.7, .9, 1.12, roof); door(0, -.71, 0, .36, .74, doorc); box((0, -.9, .02), (.6, .3, .09), T('#a9a098', '#cfc7bb', 4))
        for d in (-1, 1): win(d * .54, -.71, .66, m=g)
        win(0, -.7, 1.42, .24, .24, m=g)
        if chim: box((.5, .15, 1.85), (.24, .24, .7), T('#a9705c', '#cd9a86', 8)); box((.5, .15, 2.2), (.32, .32, .08), T('#8a5a4a', '#a9705c', 8))
        for d in (-1, 1): box((d * .54, -.8, .42), (.42, .14, .09), T('#8a5a3a', '#a97850', 6)); [ball((d * .54 + k * .11, -.82, .5), .06, P(c, .7), seg=12) for k, c in ((-1, '#f28aa0'), (0, '#ffd35c'), (1, '#f28aa0'))]
        if lit: lamp((0, -1.3, .6), 14, '#ffb95a')
def tower(x, y, w, h, c, lit=False, step=.42):
    with at(x, y, None):
        box((0, 0, h / 2), (w, w, h), T(*c, 3)); box((0, 0, h + .04), (w + .1, w + .1, .1), P('#f1e6d6')); g = [P('#8fc6de', .1), P('#b9e0ee', .1), L('#ffd98a', 2.2)]; n = max(2, int(w / .42)); z = .5
        while z < h - .25:
            for i in range(n): box(((i + .5) * w / n - w / 2, -w / 2 - .005, z), (w / n * .56, .03, step * .58), g[2 if lit and R.random() < .6 else R.randrange(2)], b=.008)
            z += step
def fence(y, x0, x1, c='#fff6e8', gap=None):
    x = x0
    while x < x1:
        if not (gap and gap[0] < x < gap[1]): z = float(H(x, y)); box((x, y, z + .28), (.1, .05, .62), P(c, .7)); prism((x, y, z + .59), .1, .05, .08, P(c, .7)); [box((x + .11, y + .04, z + k), (.24, .03, .06), P(c, .7)) for k in (.18, .42)]
        x += .22
def lantern(x, y, h=2, lit=True):
    with at(x, y): cyl((0, 0, -.1), .07, .035, h, P('#3b3a48', .4)); cyl((0, 0, 0), .13, .07, .14, P('#3b3a48', .4)); cyl((0, 0, h - .1), .1, .15, .3, L('#ffd07a', 9 if lit else 1.2)); cyl((0, 0, h + .2), .2, .02, .16, P('#3b3a48', .4)); lit and lamp((0, -.3, h), 45, '#ffc070')
def bench(x, y, rz=0):
    with at(x, y, None, 1, rz):
        for k in range(3): box((0, -.12 + k * .13, .42), (1.3, .1, .05), T('#8a5a3a', '#b5814f', 7)); box((0, .22 + k * .03, .56 + k * .14), (1.3, .05, .1), T('#8a5a3a', '#b5814f', 7))
        for d in (-1, 1): box((d * .52, .02, .2), (.06, .4, .42), P('#3b3a48', .4)); box((d * .52, .24, .6), (.06, .05, .6), P('#3b3a48', .4), (-.2, 0, 0))
def basket(x, y, z, cols, s=.3, crate=False):
    if crate: box((x, y, z + s * .3), (s * 2, s * 1.3, s * .6), T('#a5703f', '#cf9a5c', 8))
    else: cyl((x, y, z), s * .7, s, s * .7, T('#a5703f', '#cf9a5c', 20))
    for i in range(26): a = i * 2.4; r = (i / 26) ** .5 * s * (.95 if crate else .82); ball((x + math.cos(a) * r, y + math.sin(a) * r * (.62 if crate else 1), z + s * (.68 + .3 * (1 - (r / s) ** 2))), s * .21, P(R.choice(cols), .35), seg=14)
def awning(x, y, z, w, c, d=.8):
    n = max(5, int(w / .2))
    for i in range(n): X = x - w / 2 + (i + .5) * w / n; m = P(c if i % 2 else '#fff6e8', .8); box((X, y - d / 2, z), (w / n, d, .035), m, (.42, 0, 0), .005); cyl((X, y - d * .96, z - .3), w / n / 2, w / n / 2, .03, m, (pi / 2 - .1, 0, 0), 16)
def bunting(y, z, x0=-4.6, x1=4.6, n=19):
    c = ['#d8504a', '#f2b33a', '#2f8f7a', '#8a55b8', '#f28aa0']; pt = [(x0 + (x1 - x0) * i / (n - 1), y, z - .5 * math.sin(pi * i / (n - 1)) - .1 * math.sin(i * 1.2)) for i in range(n)]; tube(pt, .012, .012, P('#6b5a4a'), 6)
    for i, p in enumerate(pt): put(raw('fl', [(-.15, 0, 0), (.15, 0, 0), (0, -.03, -.34)], [(0, 1, 2)], P(c[i % 5], .8), False), p)

# ---- places. Camera stands at (0, -9.4, 1.9); y grows away from us
def far(col=GREEN, n=15, y0=10, y1=20, pines=0):
    for i in range(n):
        x = (i / (n - 1) * 2 - 1); y = R.uniform(y0, y1); x = x * (y + 9) * .62
        if i / n < pines: pine(x, y, R.uniform(1, 1.5))
        else: tree(x, y, R.uniform(.7, 1.15), col, False)
def green(way=path, **k): land('#5c8f3a', '#9dbb4c', way=way, **k); grass(clear=way)
def park(): light('gold'); green(); flowers(60, path); tree(-3.9, 1.6, 1.35); tree(4.1, 2.6, 1.3, AUT); bench(2.3, .6, -.25); far(); clouds(); bush(-2.5, 3.6, .6, fl='#f7a6b8'); lantern(1.25, 3.2, 1.7, False)
def forest():
    light('gold', 350); land('#4d6f33', '#7f9443', way=path); grass(5000, clear=path, c=(('#4f7f36', '#93ab4c'), ('#3b6a34', '#6f9440'))); flowers(26, path)
    for x, y, s in ((-3.6, -.6, 1.55), (3.9, .3, 1.65), (-4.9, 4, 1.7), (5.2, 5, 1.7), (-2.6, 6.5, 1.35), (2.9, 7.5, 1.4)): tree(x, y, s, GREEN if x < 3 else JUNG)
    for x, y, s in ((-6.4, 7.5, 1.7), (.6, 12, 1.6), (4.6, 10.5, 1.8), (-4, 11, 1.8), (7.5, 8, 1.8)): pine(x, y, s)
    far(JUNG, 12, 13, 22, .5); [mush(x, y, s) for x, y, s in ((-2.2, -3.2, .26), (-1.95, -3.0, .17), (2.4, -2.6, .24), (2.15, -2.3, .15), (3, 1, .3))]; [fern(x, y, .6) for x, y in ((-2.9, -1.6), (3, -1), (-3.3, 2.2), (2.6, 3.4))]; rock(-1.9, .8, .4); rock(2.2, .9, .3)
def jungle():
    light('day', 350); land('#3f7a34', '#7da347', way=path, wc='#b98f5c'); grass(4500, clear=path, c=JUNG); flowers(24, path, ('#f0503c', '#ffb02e', '#e35aa0'))
    for x, y, s, l in ((-3.3, .4, 1.25, .5), (3.6, .9, 1.35, -.6), (-4.8, 4.5, 1.6, .6), (4.9, 5, 1.6, -.4), (-1.9, 8, 1.4, -.4), (2.4, 9, 1.5, .3)): palm(x, y, s, l)
    [fern(x, y, s) for x, y, s in ((-2.9, -2.6, 1), (3, -2.4, 1.05), (-3.6, -.6, 1.2), (3.8, -.4, 1.2), (-2.4, 3, .9), (2.5, 3.6, 1), (-1.6, 6, .9))]; far(JUNG, 16, 9, 17); rock(2.1, -1.2, .35, ('#6f7a62', '#9aa486')); bush(-3.2, 1.8, .7, JUNG, '#f0503c'); bush(3.1, 2.4, .7, JUNG, '#ffb02e'); clouds()
def farm():
    light('day'); green(); flowers(34, path); fence(2.6, -7, 7, gap=(-.9, .5)); far(); clouds(); tree(-4.2, 4.6, 1.35, fruit='#d8362f')
    with at(3.1, 7, None, 1.5, -.25):
        r = T('#a93a34', '#c9544a', 3); box((0, 0, .9), (2.4, 2.4, 1.9), r); prism((0, 0, 1.82), 2.4, 2.38, 1.1, r); tiles(2.5, 2.7, 1.15, 1.85, ('#6d5a56', '#8d7872')); w = P('#fff6e8'); box((0, -1.22, .62), (1.0, .06, 1.25), T('#8d2f2a', '#a93a34', 4)); [box((d * .5, -1.25, .62), (.08, .06, 1.3), w) for d in (-1, 1)]; box((0, -1.25, 1.27), (1.08, .06, .08), w); [box((0, -1.25, .62), (.07, .04, 1.5), w, (0, d * .68, 0)) for d in (-1, 1)]; win(0, -1.2, 2.2, .4, .4)
    hay = T('#c9973a', '#f0cf6a', 16); [cyl((x, y, .38 + float(H(x, y))), .4, .4, .7, hay, (0, pi / 2, .3)) for x, y in ((-3.1, 1.2), (2.7, .9))]; cyl((5.6, 8.5, 0), .85, .85, 4.4, T('#b9c0c8', '#dfe4e8', 3)); ball((5.6, 8.5, 4.4), (.86, .86, .6), T('#8a93a0', '#aab2bc', 3))
    for i in range(5): x = -2.1 + i * .28; ball((x, 1.4 + (i % 2) * .3, float(H(x, 1.4)) + .12), (.17, .17, .14), T('#d9742a', '#f09a45', 6))
def village():
    light('gold'); land('#b9924f', '#d9b873', way=path, wc='#ecd3a0'); grass(3200, clear=path, c=(('#8a9a42', '#c4bf5e'), ('#6f8a3c', '#a5ad50'))); flowers(20, path); mud = (('#c99a66', '#e0b985'), ('#d8b080', '#edcfa2'), ('#c08a5a', '#d9aa78'))
    for x, y, s, r, i in ((-3.4, 2.6, 1.3, .25, 0), (3.3, 3.4, 1.35, -.25, 1), (-2.4, 8, 1.3, .1, 2), (2.3, 9.5, 1.3, -.1, 0), (-6.5, 8, 1.3, .2, 1), (6.4, 9, 1.4, -.2, 2)): house(x, y, s, mud[i], ('#9a5a3c', '#bf7a50'), False, r, '#2f7f78', False)
    mount(-13, 38, 13, 11, ('#b98a66', '#d0a582'), 0, 1); mount(12, 42, 16, 13, ('#a87c62', '#c79a7c'), 0, 2); tree(1.6, 5.6, 1.1); palm(-5, 4.6, 1.2, -.4); tree(5.2, 6, 1.1); far(n=9, y0=14, y1=22)
    with at(1.9, .3): cyl((0, 0, 0), .5, .5, .55, T('#a08a78', '#cbb7a2', 5)); cyl((0, 0, .54), .4, .4, .02, P('#3a7fa0', .1)); [box((d * .5, 0, .8), (.07, .07, 1.5), bark()) for d in (-1, 1)]; cyl((-.5, 0, 1.4), .05, .05, 1, bark(), (0, pi / 2, 0)); cyl((0, 0, .95), .1, .13, .2, T('#8a5a3a', '#b5814f', 7)); tube([(0, 0, 1.15), (0, 0, 1.4)], .012, .012, P('#efe0c0'), 6)
    [cyl((x, y, float(H(x, y))), .14, .1, .3, T('#a8583a', '#c9774f', 5)) for x, y in ((-1.9, .8), (-2.25, 1.0))]; [ball((x, y, float(H(x, y)) + .2), (.2, .2, .2), T('#a8583a', '#c9774f', 5)) for x, y in ((-1.9, .8), (-2.25, 1.0))]
def city():
    BUMP[0] = 0; light('day'); land('#9fa6ae', '#b4bac0', 2); cs = (('#5f8fc0', '#7aa8d4'), ('#d9705c', '#e88c76'), ('#e0a94a', '#eec06a'), ('#5fa58a', '#7cc0a4'), ('#8a6cb4', '#a58acb'), ('#c9b8a0', '#dfd0ba'))
    for i, (x, h) in enumerate(((-7.4, 5), (-5.2, 6.8), (-3.1, 4.6), (-1, 5.8), (1.1, 4.4), (3.2, 6.6), (5.4, 5.2), (7.5, 6.4))): tower(x, 6 + (i % 2) * .5, 1.8, h, cs[i % 6])
    for i in range(11): tower(-13 + i * 2.6, 15 + (i % 3), 2.2, R.uniform(8, 13), (('#a9bccb', '#c0d0dc'), ('#b9b4cc', '#cfcadd'))[i % 2])
    box((0, 1.6, .012), (60, 3.4, .03), T('#4a4e58', '#5c606a', 3)); [box((x * 1.6, 1.6, .035), (.8, .09, .01), P('#fff3d8')) for x in range(-8, 9)]; pav = T('#cfc6b8', '#e2dace', 3)
    for x in range(-14, 15):
        for y in range(6): box((x * .9 + (y % 2) * .45, -7.2 + y * .92 + 1.4, .03), (.87, .89, .08), pav if (x + y) % 3 else T('#c0b6a6', '#d6ccbc', 3))
    [box((x * 1.2, 3.75, .06), (1.18, .8, .14), pav) for x in range(-9, 10)]; [(tree(x, 4.0, .72, GREEN, False)) for x in (-4.2, -1.9, 2.1, 4.4)]; lantern(-3, -.5, 2.6, False); lantern(3.2, -.5, 2.6, False); clouds()
    for x, c in ((-2.4, '#f2b33a'), (2.9, '#d8504a')): box((x, 1.2, .38), (1.5, .75, .38), P(c, .25), b=.12); box((x, 1.2, .68), (.85, .66, .34), P('#bfe3f0', .1), b=.13); box((x, 1.2, .86), (.8, .62, .06), P(c, .25)); [cyl((x + d * .45, .8, .2), .18, .18, .1, P('#2b2b33'), (pi / 2, 0, 0)) for d in (-1, 1)]
def street():
    BUMP[0] = 0; light('gold'); land('#b59a7c', '#cbb294', 2); cs = (('#d98a5c', '#eaa678'), ('#7fa58a', '#9cc0a4'), ('#e0a94a', '#efc36f'), ('#c9788a', '#de96a4'), ('#8a7cb4', '#a89bcb')); aw = ('#c2453d', '#2f7f78', '#d08a2c', '#5b2a86', '#3f6fb5')
    for i in range(5):
        x = -5.2 + i * 2.6; h = 3.3 + (i * 7 % 3) * .45; box((x, 5, h / 2), (2.5, 2.4, h), T(*cs[i], 3)); box((x, 3.78, h), (2.62, .3, .16), P('#fff1dc')); box((x, 3.78, 1.75), (2.5, .1, .1), P('#fff1dc')); awning(x, 3.8, 1.55, 2.2, aw[i]); door(x + .72, 3.78, 0, .5, 1.15, aw[i]); box((x - .35, 3.79, .72), (1.25, .06, .9), L('#ffd99a', 1.5)); [box((x - .35 + k * .62, 3.75, .72), (.05, .06, .95), P('#fff1dc')) for k in (-1, 0, 1)]; [win(x + d * .6, 3.78, 2.5, .5, .7) for d in (-1, 1)]; [ball((x - .35 + k * .28, 3.72, .42), .1, P(R.choice(aw + ('#f2b33a', '#f28aa0')), .4), seg=14) for k in range(-1, 3)]
    for x in range(-16, 17):
        for y in range(16): box((x * .62 + (y % 2) * .31, -7 + y * .62, .02), (.59, .59, .06), T(*(('#a98d74', '#c2a88e') if (x * 3 + y) % 4 else ('#98806a', '#b39a82')), 3))
    [box((x * 1.1, 3.1, .08), (1.08, .9, .2), T('#d5c6b0', '#e8dccb', 3)) for x in range(-9, 10)]; lantern(-3.3, 1.6, 2.6); lantern(3.3, 1.6, 2.6); bunting(2.4, 4.6)
    for x in (-2.1, 2.0): cyl((x, 2.7, .16), .2, .28, .36, T('#a8583a', '#c9774f', 5)); put(clump(GREEN[0], 600, .15), (x, 2.7, .75), s=.38); ball((x, 2.7, .75), .28, T('#4f8238', '#4f8238', 2))
    clouds()
def market():
    BUMP[0] = 0; light('gold'); land('#c9a673', '#dfc294', 1.5); F_ = [('#d8362f', '#e8553a'), ('#f2a02e', '#ffbb4a'), ('#6fa53c', '#9cc654'), ('#7a3f8f', '#9a5cb0'), ('#f5d24a', '#ffe27a')]
    for i in range(6): x = -7 + i * 2.8; h = 3.6 + (i * 5 % 3) * .5; box((x, 8.5, h / 2), (2.7, 2, h), T(*(('#d9b184', '#ecca9f'), ('#c99a72', '#deb48e'), ('#e3c79c', '#f3dcb8'))[i % 3], 3)); [win(x + d * .6, 7.48, h - 1, .5, .8) for d in (-1, 1)]; door(x, 7.46, 0, .7, 1.4, '#2f7f78'); box((x, 7.5, h), (2.8, .2, .16), P('#fff1dc'))
    for x, y, c, r in ((-3.1, 1.8, '#c2453d', .22), (0, 4, '#2f7f78', 0), (3.2, 1.9, '#d08a2c', -.22)):
        with at(x, y, 0, 1.15, r):
            w = T('#8a5a3a', '#b5814f', 7); box((0, 0, .4), (2, .8, .8), w); [box((k * .5, -.41, .4), (.03, .03, .76), P('#5f3d28')) for k in range(-2, 3)]; [box((d * .97, k * .5, 1), (.07, .07, 2.1), w) for d in (-1, 1) for k in (-.7, .7)]; awning(0, .45, 2.05, 2.2, c, 1.3)
            for k in range(3): basket(-.64 + k * .64, -.05, .78, F_[(k * 2 + int(x) + 4) % 5], .29, True)
    for x, y, k in ((-1.7, -.3, 1), (1.8, .2, 0), (2.45, -.2, 2), (-2.4, -.1, 4)): basket(x, y, 0, F_[k], .32)
    for x in range(-14, 15):
        for y in range(14): box((x * .8 + (y % 2) * .4, -7 + y * .8, .01), (.77, .77, .04), T(*(('#cbaa7c', '#dfc297') if (x * 3 + y) % 5 else ('#b99668', '#cfb083')), 3))
    bunting(.6, 4.3, -4.4, 4.4); bunting(3.2, 5.2, -5.5, 5.5); clouds(); palm(-5.6, 5, 1.4, .3)
def school():
    BUMP[0] = .3; light('day'); green(straight, wc='#e6cfa4', w=.75, end=5.4); flowers(44, straight); w = T('#e3b45c', '#f3cd80', 3); t = ('#a8463a', '#c9634c')
    with at(0, 7, 0, 1.25):
        [box((d * 2.6, 0, 1.15), (3.4, 1.8, 2.3), w) for d in (-1, 1)]; [box((d * 2.6, 0, 2.38), (3.6, 2, .14), P('#fff1dc')) for d in (-1, 1)]; box((0, -.2, 1.75), (1.9, 2.1, 3.5), T('#d9954a', '#ebb268', 3)); prism((0, -.2, 3.5), 1.9, 2.1, 1, w); tiles(2.1, 2.4, 1.05, 3.5, t)
        for d in (-1, 1):
            for i in range(4): [win(d * (1.35 + i * .78), -.92, z, .46, .6) for z in (.72, 1.75)]
        door(0, -1.28, 0, .9, 1.25, '#5b2a86'); cyl((0, -1.26, 2.75), .38, .38, .06, P('#fffaf0'), (pi / 2, 0, 0)); box((0, -1.35, 2.85), (.04, .02, .24), P('#2b2130')); box((.08, -1.35, 2.75), (.2, .02, .04), P('#2b2130')); [win(d * .55, -1.26, 1.85, .4, .55) for d in (-1, 1)]
        cyl((3.0, -2.2, 0), .04, .03, 3.8, P('#e8e6e0', .3)); box((3.46, -2.2, 3.45), (.9, .02, .6), P('#1f7a4a')); box((3.12, -2.2, 3.45), (.22, .025, .6), P('#ffffff')); cyl((3.55, -2.22, 3.45), .17, .17, .012, P('#ffffff'), (pi / 2, 0, 0)); cyl((3.61, -2.23, 3.5), .14, .14, .014, P('#1f7a4a'), (pi / 2, 0, 0))
    tree(-4.3, 2, 1.25); tree(4.6, 1.6, 1.2); [bush(d * x, 4.7, .5, fl='#f7a6b8') for d in (-1, 1) for x in (1.4, 2.7)]; far(n=11, y0=13); clouds()
def castle():
    light('gold'); green(w=.65); flowers(56, path); far(n=11, y0=16, y1=24); st = T('#b9aec4', '#d9cfde', 3); rf = ('#6f3fa0', '#8f5cc0')
    def tw(x, y, r, h, roof=1.3):
        cyl((x, y, -.3), r, r * .94, h + .3, st, n=36); cyl((x, y, h - .02), r * 1.15, r * 1.15, .16, P('#efe6f0')); cyl((x, y, h + .12), r * 1.3, .02, roof, T(*rf, 5)); [cyl((x, y, h + .12 + k * roof * .18), r * 1.3 * (1 - k * .18) + .02, r * 1.3 * (.93 - k * .18), .05, T(rf[1], rf[0], 5)) for k in range(5)]; cyl((x, y, h + roof), .015, .015, .5, P('#5b4a3a')); put(raw('fl', [(0, 0, 0), (0, 0, .3), (.45, -.05, .15)], [(0, 1, 2)], P('#f2b33a'), False), (x, y, h + roof + .18))
        for z in (h * .45, h * .78): box((x, y - r * .97, z), (.17, .06, .36), L('#ffcf7a', 2.4)); cyl((x, y - r * .97 - .03, z + .18), .085, .085, .06, L('#ffcf7a', 2.4), (pi / 2, 0, 0))
    with at(-.2, 9, .55, 1.35):
        box((0, 0, 1.1), (4.4, 1.6, 2.4), st); [box((-2.05 + i * .455, -.8, 2.42), (.27, .22, .3), st) for i in range(10)]; tw(-2.3, -.4, .55, 3.2); tw(2.3, -.4, .55, 3.2); tw(-1.05, .7, .5, 4.3); tw(1.05, .7, .5, 4.3); tw(0, 1, .75, 5, 1.8)
        for i in range(60): box((R.uniform(-1.9, 1.9), -.82, R.uniform(.2, 2.1)), (.3, .05, .13), T('#a99cb8', '#cbbfd4', 4))
        box((0, -.85, .55), (1.05, .1, 1.2), P('#efe6f0')); cyl((0, -.8, 1.15), .525, .525, .1, P('#efe6f0'), (pi / 2, 0, 0)); box((0, -.9, .5), (.8, .1, 1.1), T('#6b4630', '#8a5f40', 7)); cyl((0, -.84, 1.05), .4, .4, .1, T('#6b4630', '#8a5f40', 7), (pi / 2, 0, 0))
    tree(-4.2, 2.4, 1.3); tree(4.3, 2, 1.25, PINK); bush(-2.3, 5.2, .6, fl='#f7a6b8'); bush(2.1, 5.2, .6, fl='#fff6e6'); clouds()
def mosque():
    BUMP[0] = .3; light('gold'); green(straight, wc='#f0e0c4', w=1.0, end=7); flowers(40, straight); wl = T('#f1e6d2', '#fffaf0', 3); gr = T('#2f8f7a', '#4fb09a', 4, .35); gd = P('#e6b04a', .25)
    def dome(x, y, z, r): cyl((x, y, z - .02), r * 1.02, r * 1.02, .14, gd); ball((x, y, z + r * .45), (r, r, r * 1.05), gr); cyl((x, y, z + r * 1.42), .03, .01, r * .7, gd); [ball((x, y, z + r * (1.52 + k * .16)), r * (.09 - .015 * k), gd, seg=14) for k in range(2)]; m = tube([(x + math.cos(a) * r * .15, y, z + r * 2.02 + r * .15 + math.sin(a) * r * .15) for a in np.linspace(.9 * pi - 2.6 + .6, .9 * pi + 2.6 + .6, 9)], .022 * r + .008, .022 * r + .008, gd, 8)
    def arch(x, y, z, w, h, m, dp=.08):
        o = [(-w / 2, 0), (w / 2, 0)] + [(math.copysign(abs(math.cos(a)) ** .9, math.cos(a)) * w / 2, h + math.sin(a) * w / 2 + max(0, math.sin(a) - .6) * w * .28) for a in np.linspace(0, pi, 33)]; n = len(o); put(raw('arch', [(a, -dp / 2, b) for a, b in o] + [(a, dp / 2, b) for a, b in o], [tuple(range(n))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], m, False), (x, y, z))
    with at(0, 9, 0, 1.3):
        box((0, 0, 1.2), (5.6, 2.6, 2.4), wl); box((0, 0, 2.45), (5.8, 2.8, .14), gd); [box((-2.7 + i * .45, -1.3, 2.62), (.26, .16, .26), wl) for i in range(13)]; box((0, -.25, 1.5), (2.1, 2.7, 3), wl); box((0, -.25, 3.04), (2.25, 2.85, .12), gd); dome(0, .1, 3.1, 1.2); dome(-2, 0, 2.5, .55); dome(2, 0, 2.5, .55)
        arch(0, -1.6, 0, 1.4, 1.6, gr); arch(0, -1.65, 0, 1.15, 1.5, wl); arch(0, -1.7, 0, .85, 1.35, T('#6b4630', '#8a5f40', 7)); [(arch(d * x, -1.31, .3, .62, .9, gr), arch(d * x, -1.35, .32, .46, .84, L('#ffdf9a', 1.4))) for d in (-1, 1) for x in (1.55, 2.3)]
        for d in (-1, 1): X = d * 3.5; cyl((X, -.6, 0), .34, .3, 4.4, wl); [cyl((X, -.6, z), .42, .42, .12, gd) for z in (1.5, 3, 4.35)]; cyl((X, -.6, 4.45), .24, .24, .7, wl); dome(X, -.6, 5.15, .32)
    palm(-3.9, 2.4, 1.15, .3); palm(3.9, 2.2, 1.15, -.3); [bush(d * 1.9, y, .42, fl='#f7a6b8') for d in (-1, 1) for y in (1.4, 4.2)]; far(n=9, y0=17, y1=24); clouds()
def river():
    light('day'); rv = lambda y: 1.3 + 1.5 * math.sin((y + 5) * .3) - .1 * y; dig = lambda X, Y: -1.0 * np.exp(-((X - (1.3 + 1.5 * np.sin((Y + 5) * .3) - .1 * Y)) / (1.0 + .02 * (Y + 9))) ** 4) * (Y < 14)
    land('#5c8f3a', '#9dbb4c', extra=dig, way=rv, wc='#d9c294', w=1.35, end=13)
    v = []; f = []; Ys = np.linspace(-10, 13, 90)
    for i, y in enumerate(Ys): z = float(H(rv(y), y)) - .16; v += [(rv(y) - 1.7, y, z), (rv(y) + 1.7, y, z)]; f += [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2)] if i < 89 else []
    water('#2f9fc4', -50); m = [q for q in bpy.data.materials if q.name.startswith('')][-1]; w = [o for o in bpy.data.objects if o.name.startswith('water')][-1].data.materials[0]; put(raw('riv', v, f, w))
    grass(clear=rv, gap=1.45); flowers(46, lambda y: rv(y)); [rock(rv(y) + d * 1.25, y, s) for y, d, s in ((-3.4, -1, .4), (-2.2, 1, .34), (.6, -1, .5), (2.8, 1, .55), (5, -1, .5), (-.6, 1, .3))]; tree(-4, 1.6, 1.35); tree(5, 3.2, 1.35); mount(-10, 40, 14, 15, seed=3); mount(9, 44, 17, 18, seed=5); far(n=12, pines=.5); clouds(); bush(-2.5, 3.4, .6, fl='#fff6e6')
def mountain():
    light('day'); green(); flowers(60, path); mount(0, 40, 15, 20, seed=8); mount(-16, 42, 15, 16, seed=3); mount(16, 46, 17, 17, seed=5); [pine(x, y, s) for x, y, s in ((-3.9, 1.5, 1.35), (-5, 3.4, 1.6), (4.2, 2, 1.4), (5.6, 4, 1.7), (3.4, 5.4, 1.2), (-3, 6.4, 1.2))]; far(n=14, y0=11, y1=19, pines=.8); rock(-2.2, -.6, .5); rock(2.6, -.2, .42); rock(2.1, .3, .25); clouds(); birds(-3, 30, 14.5)
def night():
    light('night', 90, .55); land('#2f5a4a', '#4a7a5a', way=path, wc='#8f94b8'); grass(5500, clear=path, c=(('#3f7a5c', '#6fa57c'), ('#2f6350', '#558c6c'))); flowers(34, path, ('#dfe6ff', '#c79be0', '#fff0b8')); house(-2.6, 3.6, 1.45, ('#c9b8b0', '#e6d6c8'), ('#5b4a8a', '#7565a8'), True, .2); lantern(1.9, 1.6, 2); tree(4.3, 3, 1.35, DARK); far(DARK, 13); stars(230); ball((6.5, 54, 24), 2.6, L('#ffeaa8', 1.25)); [cloud(x, 50, z, s, '#5a6aa8', .3, i) for x, z, s, i in ((-14, 17, 1.4, 0), (13, 19.5, 1.2, 1))]
    for _ in range(40): x = R.uniform(-3.5, 3.5); y = R.uniform(-4, 5); ball((x, y, float(H(x, y)) + R.uniform(.3, 1.7)), .022, L('#ffe27a', 14), seg=8)
def storm():
    light('storm', 120, .9); land('#3f5a40', '#5f7a50', way=path, wc='#7f7a70'); grass(6000, clear=path, c=(('#4a6f4a', '#7a9660'), ('#3a5c42', '#5f8055'))); tree(-3.8, 1.8, 1.35, (('#35583c', '#5f8050'),) * 2); tree(4.2, 2.6, 1.35, (('#35583c', '#5f8050'),) * 2); house(1.9, 6.5, 1.15, ('#a9a4a8', '#c4bfc0'), ('#6d4a4a', '#8a6060'), True, -.2); far((('#2f4a3c', '#4a6a4c'),) * 2, 13)
    [cloud(x, y, z, s, c, .1, i) for x, y, z, s, c, i in ((-13, 36, 17, 2.4, '#59627e', 0), (-2, 38, 19.5, 2.8, '#4c5470', 1), (11, 36, 17.5, 2.5, '#5d6684', 2), (5, 34, 21, 2.3, '#454c66', 0), (-8, 34, 21.5, 2.4, '#464e69', 2))]
    b = [(5.2, 16.5), (3.6, 12.2), (4.7, 12.4), (3.2, 8.2), (4.2, 8.4), (2.9, 4.4)]; o = [(6.4, 16.5), (4.6, 13), (5.7, 13.2), (4, 9), (5, 9.1), (2.9, 4.4)]; n = 6; put(raw('bolt', [(x, 33, z) for x, z in b] + [(x, 33, z) for x, z in o], [(i, i + 1, n + i + 1, n + i) for i in range(5)], L('#ffe86a', 2.2), False))
    rn = P('#dfe8ff', .2)
    for _ in range(420): y = R.uniform(-6, 8); tube([(0, 0, 0), (.03, 0, .3)], .0035, .0035, rn, 4).location = (R.uniform(-1, 1) * (y + 9) * .6, y, R.uniform(0, 7))
def sunrise(): light('rise', 330); green(); flowers(60, path); mount(-13, 42, 15, 13, ('#a8788f', '#c79aa8'), .75, 3); mount(13, 44, 16, 14, ('#9a7090', '#bb90a8'), .75, 5); ball((-1, 56, 14.5), 3.6, L('#ffd66a', 1.5)); tree(-4, 2, 1.3); tree(4.3, 3, 1.3, PINK); far(n=12); clouds('#ffe0d0', .4); birds(-6, 34, 12.5); bush(2.6, 3.8, .55, fl='#fff6e6')
def beach(sky, w, setting=False):
    light(sky, 330); land('#dbb679', '#f3d9a2', 1.6, extra=lambda X, Y: -np.clip((Y - 1.2 + .5 * np.sin(X * .5)) / 5, 0, 1) * 5); water(w, -.12, (120, 70), (0, 36), .1, .5); foam = P('#ffffff', .9)
    for j in range(3): tube([(x, 1.75 + j * 1.5 - .5 * math.sin(x * .5) + .12 * math.sin(x * 2.1 + j), -.1) for x in np.linspace(-9, 9, 30)], .07 - .015 * j, .07 - .015 * j, foam, 8)
    palm(-3.6, -.4, 1.4, .7); palm(-4.5, .4, 1.7, .4); [fern(x, y, .6, ('#5a8f3c', '#a4b850')) for x, y in ((-3.5, -1), (3.9, -.2))]
    for x, y, c in ((-1.6, -3.7, '#e8705c'), (2.2, -4.2, '#f2a02e'), (.8, -1.4, '#d85a8a')):
        for i in range(5): a = i * 2 * pi / 5 + x; tube([(x, y, float(H(x, y)) + .03), (x + math.cos(a) * .17, y + math.sin(a) * .17, float(H(x, y)) + .02)], .055, .018, P(c, .8), 8)
    rock(3.7, .2, .55); rock(4.5, .6, .8); rock(3.1, .5, .3)
def sea():
    beach('day', '#1f93bd'); clouds(); birds(3, 30, 12)
    with at(2.3, -1.0): tube([(0, 0, 0), (.12, 0, 1), (.24, 0, 2)], .03, .03, P('#fff6e8', .4), 8); G.append(G[-1] @ M4.LocRotScale(V((.25, 0, 1.75)), E((0, .12, 0)), V((1, 1, 1)))); [put(raw('um', [(0, 0, .5)] + [(math.cos(a) * 1.15 * math.sin(t), math.sin(a) * 1.15 * math.sin(t), .5 - .62 * (1 - math.cos(t)) * 1.5) for t in (.5, 1, 1.45) for a in (i * pi / 5, (i + .5) * pi / 5, (i + 1) * pi / 5)], [(0, 1, 2), (0, 2, 3), (1, 4, 5, 2), (2, 5, 6, 3), (4, 7, 8, 5), (5, 8, 9, 6)], P(('#d8504a', '#fff6e8')[i % 2], .8))) for i in range(10)]; G.pop()
    ball((1.2, -2.5, .23), .23, P('#f2b33a', .4)); [box((2.6, -1.3, .03), (1.6, .7, .03), P('#3f9fb0', .9), (0, 0, .2))]
    with at(-.6, 15, -.1, 1.7): w = T('#8a5a3a', '#b5814f', 7); put(raw('hull', [(-1.1, -.3, .5), (1.2, -.3, .5), (.8, -.15, 0), (-.8, -.15, 0), (-1.1, .3, .5), (1.2, .3, .5)], [(0, 3, 2, 1), (0, 1, 5, 4), (0, 4, 3), (1, 2, 5)], w, False)); cyl((0, 0, .4), .04, .03, 2.7, w); s = P('#fff6e8', .9); put(raw('sail', [(.08, 0, .75), (1.1, -.1, .8), (.06, 0, 3)], [(0, 1, 2)], s, False)); put(raw('sail', [(-.08, 0, .75), (-.85, -.1, .8), (-.06, 0, 2.7)], [(0, 1, 2)], P('#e8705c', .9), False))
def sunset(): beach('set', '#8a5a94'); ball((1.5, 58, 5.2), 4, L('#ffc95a', 1.9)); clouds('#ff9f86', .5); birds(-5, 32, 11, 5)
def desert():
    BUMP[0] = 1.5; light('gold'); land('#d99a4e', '#f0bf74', .7, extra=lambda X, Y: .025 * np.sin(Y * 9 + 2 * np.sin(X * 1.1))); [put(raw('pyr', [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (0, 0, 1.25)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], T('#c08c50', '#dcae70', 6), False), (x, y, 1), (0, 0, .5), s) for x, y, s in ((-6, 34, 5), (1.5, 40, 7), (9, 38, 4.4))]
    def cact(x, y, s):
        with at(x, y, None, s):
            g = T('#3f7f4a', '#6fa85c', 4); tube([(0, 0, -.1), (0, 0, 1), (0, 0, 2)], .24, .2, g, 14); ball((0, 0, 2), .2, g)
            for d, z, h in ((-1, .8, 1.5), (1, 1.1, 1.75)): tube([(0, 0, z), (d * .4, 0, z + .02), (d * .52, 0, z + .25), (d * .54, 0, h)], .13, .12, g, 12); ball((d * .54, 0, h), .12, g); ball((d * .54, 0, h + .13), .07, P('#f28aa0'), seg=12)
            for i in range(60): a = i * 2.4; z = .1 + i * .031; tube([(math.cos(a) * .2, math.sin(a) * .2, z), (math.cos(a) * .3, math.sin(a) * .3, z + .02)], .006, .002, P('#fff3d8'), 4)
            ball((0, 0, 2.2), .1, P('#f0503c'), seg=14)
    cact(-3.4, 1, 1.25); cact(3.7, 2, 1.45); cact(1.8, 7, 1.1); cact(-5, 7, 1.3); [rock(x, y, s, ('#b5764a', '#d59a68')) for x, y, s in ((-2.5, -1.6, .35), (2.6, -.8, .45), (3, -.4, .3), (-3.9, 2.8, .7))]; grass(260, (('#a58a42', '#d0b45e'),), .22); clouds(); ball((-9, 56, 24), 2.6, L('#ffdc78', 1.5))
    [palm(x, y, s, l) for x, y, s, l in ((4.7, 11, 1.3, .3), (3.9, 11.6, 1.1, -.4))]
def snow():
    light('snow', 260); land('#dfe9f4', '#ffffff', .8, way=path, wc='#c3d2e4'); mount(-13, 42, 15, 15, ('#8a9ab8', '#aebbd0'), .3, 3); mount(12, 44, 17, 18, ('#8a9ab8', '#aebbd0'), .3, 5); [pine(x, y, s, snow=True) for x, y, s in ((-3.9, 1.8, 1.4), (-5.2, 4, 1.7), (4.3, 2.4, 1.45), (5.8, 5, 1.8), (-2.8, 8, 1.3))]; [pine(x, R.uniform(12, 18), 1.4, snow=True) for x in (-13, -9, -5, 3, 7, 11, 14)]
    house(1.9, 6, 1.35, ('#a5774f', '#c4966a'), ('#eef4fb', '#ffffff'), True, -.15); w = P('#ffffff', .8, sheen=.4)
    with at(-2.0, .2, None, .95):
        ball((0, 0, .42), .5, w); ball((0, 0, 1.08), .36, w); ball((0, 0, 1.6), .27, w); cyl((0, -.24, 1.6), .045, .003, .28, P('#f08a2e'), (pi / 2, 0, 0)); [ball((d * .09, -.245, 1.68), .03, P('#22202a', .3), seg=12) for d in (-1, 1)]; [ball((0, -.35 + .02 * k, 1.0 + k * .14), .03, P('#22202a', .3), seg=12) for k in range(3)]; tube([(math.cos(a) * .27, math.sin(a) * .27, 1.36) for a in np.linspace(0, 6.4, 14)], .07, .07, P('#c2453d', .9), 10); tube([(.12, -.27, 1.35), (.16, -.36, 1.15), (.15, -.38, .92)], .065, .06, P('#c2453d', .9), 8); cyl((0, 0, 1.8), .3, .3, .03, P('#3b3a48')); cyl((0, 0, 1.82), .2, .2, .28, P('#3b3a48')); [tube([(d * .3, 0, 1.15), (d * .62, 0, 1.35), (d * .85, -.03, 1.62)], .025, .012, bark(), 6) for d in (-1, 1)]
    clouds('#ffffff', .3); [ball((R.uniform(-1, 1) * (y + 9) * .6, y, R.uniform(.2, 8)), .02 + .002 * y, L('#ffffff', 1.4), seg=8) for y in np.random.default_rng(2).uniform(-6, 9, 330)]; [rock(x, y, s, ('#a9b4c4', '#eef4fb')) for x, y, s in ((2.6, -1.2, .35), (-3, -2, .3))]
def room_(wall, floor, plank=True, way=None):
    light('in', 260, .75); w = P(wall, .95); box((0, 3.1, 6), (22, .2, 14), w); fl = T(*floor, 3, .5)
    for i in range(44): box((-9.2 + i * .42, -3.2, -.03), (.41, 12.6, .06), fl if i % 3 else T(floor[1], floor[0], 2, .5), b=.008)
    box((0, 2.95, .14), (18, .1, .3), P('#fffaf0', .6)); area((-3, -4, 6.4), (0, 1, 1), 420, 4, '#ffe2b8')
def bigwin(x, z, w=1.7, h=1.9, cur='#8a55b8'):
    box((x, 2.98, z), (w, .05, h), L('#cfeaf7', 1.25)); f = P('#fffaf0', .5); [box((x + k * w / 2, 2.93, z), (.08, .12, h + .1), f) for k in (-1, 0, 1)]; [box((x, 2.93, z + k * h / 2), (w + .12, .12 if k else .06, .08), f) for k in (-1, 0, 1)]; box((x, 2.86, z - h / 2 - .06), (w + .3, .3, .06), f)
    if cur:
        cyl((x - w * .85, 2.8, z + h / 2 + .24), .035, .035, w * 1.7, T('#8a5a3a', '#b5814f', 7), (0, pi / 2, 0))
        for d in (-1, 1): [cyl((x + d * (w / 2 + .05 + k * .1), 2.82, z - h / 2 - .35), .085, .06, h + .58, P(cur, .9)) for k in range(4)]
def frame(x, z, w, h, c, m=None): box((x, 2.97, z), (w, .07, h), T('#8a5a3a', '#b5814f', 7)); box((x, 2.93, z), (w - .14, .03, h - .14), P(c)); (m or (lambda: None))()
def books(x, y, z, w, dep=.3):
    c = ['#c2453d', '#2f7f78', '#d08a2c', '#5b2a86', '#3f6fb5', '#4c8f57', '#e06a96', '#f2c33a']; q = x
    while q < x + w - .07: t = R.uniform(.05, .1); h = R.uniform(.3, .42); box((q + t / 2, y, z + h / 2), (t * .94, dep, h), P(R.choice(c), .6), b=.008); q += t
def plant(x, y, s=1): cyl((x, y, 0), .18 * s, .26 * s, .4 * s, T('#c9774f', '#de9670', 5)); [put(key('pl')(lambda: frond(1.0, .2, T('#3f8a3c', '#8dbb48', 2, .55, trans=.25), 0, .7, 16)), (x, y, .38 * s), (0, R.uniform(-1.1, -.4), i * .9), s * R.uniform(.7, 1)) for i in range(9)]
def room():
    room_('#f3c9c4', ('#a9703f', '#cf9860')); bigwin(-1.9, 2.5); wd = T('#8a5a3a', '#b5814f', 7)
    with at(2.7, 1.2, 0, 1.15): box((0, .1, .3), (2.4, 3.1, .3), wd); box((0, .1, .55), (2.3, 3, .3), P('#fffaf0', .9), b=.12); box((0, -.4, .66), (2.42, 2.1, .26), P('#5f8fc0', .95), b=.12); box((0, .62, .76), (2.4, .4, .16), P('#fff1dc', .95), b=.07); [box((d * .55, 1.2, .84), (.95, .55, .28), P('#fffaf0', .95), (.25, 0, 0), .13) for d in (-1, 1)]; box((0, 1.66, .95), (2.5, .12, 1.4), wd, b=.06); [box((d * 1.15, -1.45, .4), (.12, .12, .8), wd) for d in (-1, 1)]; [ball((-.8 + i * .55, -1.0 + (i % 2) * .6, .8), (.1, .1, .02), P('#ffe27a'), seg=12) for i in range(4)]
    with at(.35, 2.4, 0): box((0, 0, .4), (.75, .6, .8), wd); [box((0, -.31, z), (.62, .03, .3), T('#a5703f', '#cf9a5c', 7)) for z in (.24, .58)]; [ball((0, -.34, z), .035, P('#ffcf5a', .3), seg=12) for z in (.24, .58)]; cyl((0, 0, .8), .12, .06, .3, P('#e06a96', .4)); cyl((0, 0, 1.08), .28, .17, .34, L('#ffe0a0', 2.6)); lamp((0, -.35, 1.2), 14, '#ffc070')
    with at(-4.1, 2.55, 0): box((0, .1, 1.15), (1.7, .4, 2.3), wd); [box((0, -.02, .32 + k * .56), (1.55, .18 + .1, .5), T('#5f3d28', '#7a5238', 7)) for k in range(4)]; [box((0, -.13, .07 + k * .56), (1.7, .3, .05), wd) for k in range(5)]; [box((d * .82, -.13, 1.15), (.07, .3, 2.3), wd) for d in (-1, 1)]; [books(-.74, -.1, .08 + k * .56, 1.2 if k % 2 else 1.48) for k in range(4)]; ball((.55, -.1, .85), .15, P('#f2a02e', .4))
    cyl((-.4, -1.9, 0), 1.9, 1.9, .035, P('#fff1dc', .95), n=60); cyl((-.4, -1.9, .01), 1.6, 1.6, .035, P('#e06a96', .95), n=60); cyl((-.4, -1.9, .02), 1.1, 1.1, .035, P('#ffd0dd', .95), n=60); frame(1.7, 3.9, 1.2, .95, '#a9dbe6', lambda: (ball((1.7, 2.93, 3.68), (.5, .02, .2), P('#6fa53c')), ball((1.95, 2.92, 4.1), (.12, .02, .12), P('#ffd35c')))); frame(3.3, 3.8, .8, .8, '#fff1dc', lambda: ball((3.3, 2.92, 3.8), (.2, .02, .2), P('#e06a96')))
    br = P('#b5814f', .95, sheen=.5); [ball(l, s, br) for l, s in (((-3.0, 1.0, .3), .3), ((-3.0, .97, .75), .24), ((-3.2, 1, .95), .09), ((-2.8, 1, .95), .09), ((-3.17, .72, .12), .13), ((-2.83, .72, .12), .13))]; ball((-3.0, .77, .7), (.1, .08, .08), P('#f0d3a8')); [ball((-3 + d * .09, .75, .81), .025, P('#22202a', .3), seg=10) for d in (-1, 1)]; ball((-3, .69, .73), .03, P('#22202a', .3), seg=10)
def classroom():
    room_('#fbe6bd', ('#a9703f', '#cf9860')); wd = T('#a5703f', '#d0a068', 7); box((0, 2.95, 3), (5, .1, 2.4), wd, b=.05); box((0, 2.9, 3), (4.7, .08, 2.1), T('#2a6a52', '#357d62', 1.5)); box((0, 2.75, 1.86), (4.7, .22, .06), wd); [box((-.6 + i * .3, 2.72, 1.91), (.16, .04, .04), P(c)) for i, c in enumerate(('#ffffff', '#ffe27a', '#f28aa0'))]; ch = P('#f6f6ee', .9)
    tube([(-1.9, 2.85, 3.0), (-1.6, 2.85, 3.5), (-1.3, 2.85, 3.0)], .02, .02, ch, 6); [tube([(x0, 2.85, z), (x0 + w, 2.85, z)], .015, .015, ch, 6) for x0, w, z in ((-.7, 2.4, 3.6), (-.7, 1.9, 3.2), (-.7, 2.2, 2.8))]; ball((-1.6, 2.86, 2.55), (.18, .01, .18), ch)
    bigwin(-4.2, 2.9, 1.3, 1.9, None); bigwin(4.2, 2.9, 1.3, 1.9, None); cyl((0, 2.95, 4.75), .33, .33, .07, P('#fffaf0'), (pi / 2, 0, 0)); box((0, 2.86, 4.83), (.03, .02, .2), P('#22202a')); box((.07, 2.86, 4.75), (.15, .02, .03), P('#22202a'))
    for x, y in ((-3.3, 1.3), (-1.1, 1.6), (1.1, 1.6), (3.3, 1.3), (-3.5, -1), (3.5, -1)):
        with at(x, y, 0): box((0, 0, .74), (1.3, .7, .07), wd); [box((a * .55, b * .26, .36), (.06, .06, .72), P('#5f7a94', .35)) for a in (-1, 1) for b in (-1, 1)]; box((0, .62, .45), (.55, .45, .06), P(R.choice(('#3f6fb5', '#c2453d', '#4c8f57')), .5)); box((0, .85, .85), (.55, .05, .45), P('#3f6fb5', .5)); [box((d * .22, .62, .22), (.04, .04, .45), P('#5f7a94', .35)) for d in (-1, 1)]; [box((-.3, 0, .8 + k * .06), (.36, .26, .055), P(R.choice(('#c2453d', '#2f7f78', '#d08a2c', '#5b2a86')), .6), (0, 0, R.uniform(-.3, .3))) for k in range(R.randint(1, 3))]; cyl((.35, .1, .77), .06, .07, .16, P('#e06a96', .4)); [cyl((.35 + d * .02, .1, .8), .012, .012, .26, P(c), (d * .15, d * .12, 0), 8) for d, c in ((-1, '#f2c33a'), (1, '#4c8f57'))]
    ball((3.6, -1.05, 1.12), .24, T('#3f8fc4', '#5cae6a', 2.4, .4)); cyl((3.6, -1.05, .77), .14, .05, .12, P('#8a5a3a')); plant(-2.7, 2.5, .9); plant(2.75, 2.5, .9)
def kitchen():
    room_('#fbe3b8', ('#b98a58', '#dcb182')); wd = T('#c98a4e', '#e3ab6c', 5); top = T('#6d4a3a', '#8a6450', 6, .4)
    for i in range(30):
        for j in range(5): box((-6 + i * .41, 2.97, 1.35 + j * .3), (.39, .05, .28), P(('#8fc4b4', '#fffaf0', '#b9dccf')[(i * 2 + j) % 3], .25), b=.01)
    for i in range(9):
        x = -4.8 + i * 1.2
        if i != 4: box((x, 2.5, .55), (1.18, .8, 1), wd); box((x, 2.08, .55), (1.0, .04, .8), T('#d9a060', '#eebf84', 5)); ball((x + .36, 2.03, .8), .04, P('#5f3d28', .3), seg=12)
        if i not in (3, 4, 5): box((x, 2.75, 3.7), (1.18, .5, 1.3), wd); box((x, 2.48, 3.7), (1.0, .04, 1.1), T('#d9a060', '#eebf84', 5)); ball((x + .36, 2.44, 3.3), .04, P('#5f3d28', .3), seg=12)
    box((0, 2.45, 1.1), (11, .95, .1), top); box((0, 2.45, .55), (1.18, .84, 1.02), P('#e8e6e0', .25)); box((0, 2.0, .45), (.9, .05, .5), P('#2b2b33', .1)); box((0, 1.96, .8), (.8, .05, .05), P('#a9b0b8', .2)); [cyl((-.36 + k * .24, 2.02, .95), .05, .05, .06, P('#c2453d', .3), (pi / 2, 0, 0)) for k in range(4)]; bigwin(0, 3.4, 1.9, 1.5, '#e8705c')
    cyl((-.1, 2.4, 1.16), .3, .32, .34, P('#c2453d', .2)); cyl((-.1, 2.4, 1.5), .33, .06, .08, P('#d8605a', .2)); ball((-.1, 2.4, 1.62), .05, P('#2b2b33'), seg=12); [cyl((-2.6 + k * .32, 2.5, 1.15), .12, .12, .3, P(c, .15)) for k, c in enumerate(('#d8504a', '#f2b33a', '#6fa53c', '#e8873a'))]; [cyl((-2.6 + k * .32, 2.5, 1.45), .13, .13, .06, P('#8a5a3a')) for k in range(4)]; basket(2.2, 2.4, 1.13, ('#d8362f', '#f2a02e', '#6fa53c', '#f5d24a'), .32); plant(4.6, 1.6, 1)
    with at(2.7, -.1, 0): cyl((0, 0, 0), .4, .12, .1, top); cyl((0, 0, 0), .1, .1, .82, top); cyl((0, 0, .8), 1.25, 1.25, .08, top, n=48); cyl((0, 0, .88), .5, .5, .015, P('#fff1dc'), n=40); cyl((-.1, 0, .9), .16, .3, .16, P('#5f8fc0', .3)); [ball((-.1 + math.cos(a) * .15, math.sin(a) * .15, 1.08), .1, P(c, .35), seg=16) for a, c in ((0, '#d8362f'), (2, '#f2a02e'), (4, '#6fa53c'))]; [cyl((x, -.35, .88), .08, .09, .2, P('#fffaf0', .3)) for x in (-.75, .7)]
def hospital():
    room_('#d3e8e6', ('#a9b9bb', '#cad6d6')); bigwin(-2.6, 2.7, 1.8, 1.9, '#6fb0b4'); box((1.6, 2.95, 4.1), (1.1, .1, 1.1), P('#fffaf0', .6), b=.05); box((1.6, 2.92, 4.1), (.94, .08, .94), P('#3f9f98', .5)); box((1.6, 2.86, 4.1), (.66, .06, .2), P('#ffffff', .5)); box((1.6, 2.855, 4.1), (.2, .06, .66), P('#ffffff', .5))
    with at(2.4, 1, 0, 1.1, -.25): m = P('#dfe5ea', .25); box((0, 0, .5), (3, 1.4, .12), m); box((0, 0, .68), (2.95, 1.35, .26), P('#fffaf0', .9), b=.11); box((-.5, -.02, .76), (1.95, 1.45, .22), P('#6fc0b8', .95), b=.1); box((1.1, 0, .92), (.55, 1, .22), P('#fffaf0', .95), (0, -.25, 0), .1); [box((d * 1.52, 0, .85 + (d > 0) * .2), (.07, 1.4, .7 + (d > 0) * .4), m, b=.03) for d in (-1, 1)]; [(cyl((a * 1.35, b * .55, .12), .04, .04, .4, m), ball((a * 1.35, b * .55, .1), .1, P('#3b3a48'), seg=14)) for a in (-1, 1) for b in (-1, 1)]; ball((1.0, -.55, 1.15), .001, m)
    with at(-.1, 1.9, 0): cyl((0, 0, 0), .3, .26, .06, P('#a9b0b8', .2)); cyl((0, 0, 0), .03, .03, 2.3, P('#a9b0b8', .2)); box((.16, -.02, 2.05), (.28, .1, .42), P('#cfeaf7', .15), b=.05); tube([(.16, 0, 1.85), (.2, -.1, 1.4), (.5, -.2, 1.0), (.95, -.3, .95)], .012, .012, P('#fffaf0'), 6)
    with at(-3.9, 2.2, 0): box((0, 0, .5), (1.1, .7, 1), P('#fffaf0', .5)); [box((0, -.36, z), (.95, .03, .4), P('#e2eceb', .5)) for z in (.28, .74)]; cyl((-.2, 0, 1), .13, .1, .3, P('#5f8fc0', .2)); [(cyl((-.2 + d * .08, 0, 1.2), .01, .01, .4, P('#5f8f3c'), (0, d * .2, 0), 6), ball((-.2 + d * .17, -.02, 1.6), .1, P(c), seg=14)) for d, c in ((-1, '#f28aa0'), (0, '#ffd35c'), (1, '#c79be0'))]
    plant(-1.6, 2.4, 1); [box((x, 2.5, .45), (.6, .55, .08), P('#3f9f98', .5)) for x in ()]; frame(3.9, 3.6, .8, 1, '#fff1dc', lambda: ball((3.9, 2.92, 3.6), (.2, .02, .2), P('#e8705c')))
def cave():
    BUMP[0] = .6; light('cave', 60, .5); land('#4a3f66', '#6d5f8f', 1.2); c = ('#4a4168', '#7468a0')
    for i in range(170): a = pi * R.random(); y = R.uniform(-5.5, 9); r = 5.4 + R.uniform(-.3, .8) - .06 * abs(y); z = R.uniform(.9, 1.7); rock(math.cos(a) * r * 1.0, y, z, c, math.sin(a) * r * 1.08 - .5)
    for i in range(30): rock(R.uniform(-7, 7), 11.5, 2, c, R.uniform(0, 6))
    for i in range(26): x = R.uniform(-3.8, 3.8); y = R.uniform(-1, 8); h = R.uniform(.5, 1.5); cyl((x, y, 5.4 - .16 * x * x), .22, .01, h, T(*c, 3), (pi, 0, 0), 12)
    def cry(x, y, s, col):
        with at(x, y, None, s):
            for i in range(6): a = i * 1.05; t = 0 if not i else .5; h = 1.5 if not i else R.uniform(.6, 1); cyl((math.cos(a) * .2 * (i > 0), math.sin(a) * .2 * (i > 0), -.05), .16, .19, h * .72, L(col, 2.2), (t * math.sin(a) * -1, t * math.cos(a), 0), 6); q = M4.Rotation(t * math.cos(a), 4, 'Y'); E_ = E((t * math.sin(a) * -1, t * math.cos(a), 0)).to_matrix() @ V((0, 0, h * .72)); cyl((math.cos(a) * .2 * (i > 0) + E_.x, math.sin(a) * .2 * (i > 0) + E_.y, -.05 + E_.z), .19, .005, h * .3, L(col, 2.8), (t * math.sin(a) * -1, t * math.cos(a), 0), 6)
            lamp((0, -.5, .8), 130 * s, col, .4)
    cry(-3.1, .6, 1, '#4fd8ff'); cry(3.2, 1.4, 1.15, '#d86cff'); cry(-2, 5, .9, '#ff7ab8'); cry(2.2, 6, .8, '#5fe8d0'); cry(-3.4, -2.4, .5, '#d86cff'); cry(3.2, -2.2, .5, '#4fd8ff'); lamp((0, 9, 2.6), 420, '#8f9cff', .6); cyl((.2, 3.4, .015), 1.5, 1.5, .02, P('#3f7fc0', .04), n=48)
    [mush(x, y, s, '#4fb8d8') for x, y, s in ((-1.9, -1.6, .22), (-1.7, -1.4, .14), (2.1, -.8, .2))]
def underwater():
    BUMP[0] = 1.2; light('sea', 240, .8); land('#c9b47c', '#e8d6a2', 1.5, extra=lambda X, Y: .02 * np.sin(Y * 8 + 2 * np.sin(X)))
    def weed(x, y, h, c): 
        for i in range(6): X = x + R.uniform(-.35, .35); Y = y + R.uniform(-.2, .2); w = R.uniform(.12, .3); tube([(X + math.sin(k * 1.3 + i) * w * k * .3, Y, float(H(X, Y)) - .05 + k * h * R.uniform(.9, 1.1) / 5) for k in range(6)], .06, .012, T(*c, 3), 8)
    def coral(x, y, s, c):
        with at(x, y, None, s):
            for i in range(8): a = i * .8; d = R.uniform(.25, .6); p = (math.cos(a) * d, math.sin(a) * d * .5, R.uniform(.7, 1.3)); tube([(0, 0, -.05), (p[0] * .5, p[1] * .5, p[2] * .45), p], .11, .07, P(c, .8), 10); ball(p, .085, P(c, .8), seg=14); q = (p[0] * 1.5, p[1], p[2] * .8); tube([(p[0] * .5, p[1] * .5, p[2] * .45), (p[0] * 1.1, p[1] * .8, p[2] * .55), q], .07, .05, P(c, .8), 8); ball(q, .06, P(c, .8), seg=12)
    [weed(x, y, h, c) for x, y, h, c in ((-3.2, .4, 2.6, ('#2f8f6a', '#6fc48a')), (-3.9, 2, 3.4, ('#1f7a5a', '#4fae7a')), (3.5, 1.2, 3, ('#2f8f6a', '#6fc48a')), (4.4, 3.6, 3.6, ('#1f7a5a', '#4fae7a')), (-1.7, 5.5, 2.4, ('#2f8f6a', '#6fc48a')), (1.9, 6.4, 2.6, ('#1f7a5a', '#4fae7a')))]; [coral(x, y, s, c) for x, y, s, c in ((-2.5, -.6, .9, '#f0705c'), (2.6, -.3, 1, '#e86aa8'), (3.4, -1.4, .7, '#f5b04a'), (-3.5, -1.8, .7, '#a578e0'), (-.9, 7, 1.3, '#f0705c'), (3, 5, 1.4, '#a578e0'))]; [rock(x, y, s, ('#5f7a8a', '#8fa8b0')) for x, y, s in ((-3.2, .9, .8), (3.1, .6, .75), (1.9, -1.2, .3), (-4.6, 4, 1.3), (4.9, 5, 1.4))]
    def fish(x, y, z, s, c, d=1): m = P(c, .4); ball((x, y, z), (.42 * s, .13 * s, .27 * s), m); [ball((x + d * k * .16 * s, y, z), (.045 * s, .134 * s, .245 * s * (1 - .12 * k)), P('#fffaf0', .4)) for k in (-.4, .7)]; put(raw('tail', [(0, 0, 0), (-.34 * d, 0, .24), (-.26 * d, 0, 0), (-.34 * d, 0, -.24)], [(0, 1, 2), (0, 2, 3)], m, False), (x - d * .36 * s, y, z), s=s); put(raw('fin', [(-.18, 0, 0), (.14, 0, 0), (-.1 * d, 0, .2)], [(0, 1, 2)], m, False), (x, y, z + .22 * s), s=s); ball((x + d * .26 * s, y - .1 * s, z + .06 * s), .055 * s, P('#ffffff', .3), seg=14); ball((x + d * .275 * s, y - .145 * s, z + .06 * s), .03 * s, P('#22202a', .2), seg=12)
    [fish(*q) for q in ((-2.7, 1.6, 3.4, 1, '#f28a2e', 1), (-1.9, 2.4, 3.9, .7, '#f28a2e', 1), (2.8, 1.8, 3, .95, '#f5d24a', -1), (3.5, 3, 3.9, .8, '#e86aa8', -1), (.8, 7, 4.6, 1, '#7ad0f0', -1), (-.6, 8, 4.2, .9, '#7ad0f0', -1))]
    for x, y, c in ((1.3, -3.6, '#f28a2e'), (-1.6, -3.0, '#e86aa8')): [tube([(x, y, float(H(x, y)) + .04), (x + math.cos(a) * .2, y + math.sin(a) * .2, float(H(x, y)) + .02)], .065, .02, P(c, .8), 8) for a in (.3, 1.55, 2.8, 4.07, 5.3)]
    [ball((R.choice((-2.4, 2.9, -.3, 1.6)) + R.gauss(0, .25), R.uniform(0, 5), R.uniform(.8, 8)), R.uniform(.03, .1), P('#dff6ff', .05), seg=14) for _ in range(70)]
def earth(sc):
    m, N, J, b = K.nodes('earth'); tc = N.new('ShaderNodeTexCoord')
    def ramp(scale, stops, dist=0):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6; n.inputs['Distortion'].default_value = dist; J.new(tc.outputs['Object'], n.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = stops[0][0], stops[1][0]; e[0].color = lin(stops[0][1]); e[1].color = lin(stops[1][1]); [setattr(e.new(p), 'color', lin(c)) for p, c in stops[2:]]; J.new(n.outputs[0], r.inputs[0]); return r.outputs[0]
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; J.new(ramp(sc * 1.7, [(.56, '#000000'), (.68, '#ffffff')], 1.2), mx.inputs[0]); J.new(ramp(sc, [(.5, '#2a80c4'), (.53, '#6fae52'), (.68, '#c0ae66')]), mx.inputs[6]); mx.inputs[7].default_value = lin('#ffffff'); J.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .6; return m
def planet(l, r, a, b, sc, rot=0): ball(l, r, T(a, b, sc, .7), (rot, .3, 0), 64)
def space():
    light('space', 0, .5); BUMP[0] = 0; stars(480, -22); [ball((R.uniform(-30, 30), 57, R.uniform(-22, 40)), .22, L(c, 7), seg=10) for c in ('#ffd8a0', '#a8d0ff', '#ffc0e0') for _ in range(5)]
    ball((0, 14, -15.2), 14.6, earth(2.6), seg=96)
    planet((4.2, 24, 11.5), 2.5, '#d0874a', '#f0bd80', 1.2); G.append(M4.LocRotScale(V((4.2, 24, 11.5)), E((-.28, .35, 0)), V((1, 1, 1)))); [put(raw('ring', [(math.cos(a) * r, math.sin(a) * r, 0) for a in np.linspace(0, 2 * pi, 97) for r in (r0, r1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(96)], P(c, .6))) for r0, r1, c in ((3.0, 3.6, '#f3d8a8'), (3.68, 4.1, '#c99a6c'), (4.16, 4.6, '#e8c491'))]; G.pop(); planet((-6.4, 26, 12.5), 1.6, '#4f9aa8', '#8fd0c8', 1.6); planet((-3.2, 34, 6), .9, '#b85a6c', '#e08a90', 2); [rock(x, 18, s, ('#7a7088', '#a59ab0'), z) for x, z, s in ((-1.6, 8.6, .4), (-.9, 9.3, .22), (1.2, 6, .3), (6.8, 5, .5), (-7, 5.8, .35))]
def rocket(x, y, s=1):
    with at(x, y, None, s): w = P('#f3f1ec', .25); r = P('#d8453c', .3); cyl((0, 0, .5), .42, .5, .7, w); cyl((0, 0, 1.2), .5, .42, 1.1, w); cyl((0, 0, 2.3), .42, .2, .55, r); cyl((0, 0, 2.85), .2, .01, .4, r); cyl((0, 0, 1.15), .515, .515, .12, r); cyl((0, -.42, 1.75), .2, .2, .1, r, (pi / 2, 0, 0)); cyl((0, -.47, 1.75), .14, .14, .07, P('#6fc4e8', .05), (pi / 2, 0, 0)); cyl((0, 0, .25), .34, .24, .26, P('#5f5f70', .3)); [put(raw('fin', [(.4, -.03, 1.1), (.4, .03, 1.1), (.95, -.03, .35), (.95, .03, .35), (.95, -.03, 0), (.95, .03, 0), (.4, -.03, .5), (.4, .03, .5)], [(0, 2, 4, 6), (1, 7, 5, 3), (0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)], r, False), (0, 0, 0), (0, 0, a)) for a in (.35, 2.8, 4.71)]
def moon():
    BUMP[0] = .9; light('space', 200, .5); q = random.Random(4); cr = [(q.uniform(-1, 1) * (y + 9) * .6, y, q.uniform(.35, .8) * (1 + max(0, y) * .1)) for y in [q.uniform(-6.5, 16) for _ in range(34)]] + [(2.4, 1, 1.1), (-1.2, 6, 1.4)]
    def dig(X, Y):
        z = X * 0
        for a, b, r in cr: d = np.sqrt((X - a) ** 2 + (Y - b) ** 2) / r; z = z + r * (.16 * np.exp(-((d - 1) / .22) ** 2) - .2 * np.clip(1 - d ** 3, 0, 1))
        return z
    land('#8a8698', '#b5b0c0', 1.6, extra=dig); [rock(x, y, s, ('#77738a', '#a5a0b5')) for x, y, s in ((-2.4, -1.4, .4), (2.9, -2, .35), (3.3, -1.7, .2), (-4, 3, .7), (5, 6, 1), (.8, 9, .8))]; rocket(-3.2, 3.4, 1.35); stars(330, 2); space_e = ball
    ball((4.6, 40, 17.5), 3.7, earth(1.5), seg=64)
    with at(1.9, 4): cyl((0, 0, 0), .03, .03, 1.9, P('#e8e6e0', .3)); box((.5, 0, 1.6), (.95, .02, .6), P('#1f7a4a')); box((.13, -.005, 1.6), (.22, .03, .6), P('#ffffff')); cyl((.62, -.01, 1.6), .16, .16, .012, P('#ffffff'), (pi / 2, 0, 0)); cyl((.68, -.02, 1.65), .13, .13, .014, P('#1f7a4a'), (pi / 2, 0, 0))
def sky():
    BUMP[0] = 0; light('day', 260); cs = [('#fffaf2', .3), ('#ffeef0', .3)]
    for x, y, z, s, i in ((-4.4, 2, .4, 1.25, 0), (4.6, 2.6, .5, 1.3, 1), (0, 4.6, -.5, 1.7, 2), (-7.5, 8, 1.8, 1.7, 1), (7.6, 9, 2, 1.8, 0), (0, 12, .2, 2.4, 1), (-5, 16, 2.4, 2, 2), (6, 17, 2.4, 2.1, 1), (-1.9, -1.4, -.75, 1.2, 1), (2.2, -1.8, -.8, 1.2, 2), (0, -3.6, -.9, 1, 0), (-14, 34, 13, 1.7, 0), (14, 36, 16, 1.6, 1), (3, 40, 21, 1, 2)): cloud(x, y, z, s, *cs[i % 2], i=i)
    box((0, 10, -1.2), (90, 60, .6), P('#fff4f0', 1))
    for k, c in enumerate(('#e8574c', '#f59a3e', '#ffd95a', '#6cc06a', '#4fa8e0', '#8a6cd0')): put(raw('bow', [(math.cos(a) * r, 0, math.sin(a) * r) for a in np.linspace(0, pi, 81) for r in (11.4 - k * .5, 10.9 - k * .5)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(80)], key('rb', c)(lambda: glow(c, .75)), False), (0, 26, 1.5))
    ball((-9.5, 56, 27), 2.8, L('#ffd95a', 1.4)); birds(3, 24, 10)
    for x, z, y, c in ((-3.4, 5.6, 9, ('#d8504a', '#f2b33a')), (4.1, 6.9, 13, ('#5b2a86', '#f28aa0'))): 
        with at(x, y, z, 1): [put(raw('g', [(math.cos(a) * math.sin(t), math.sin(a) * math.sin(t), math.cos(t) * (1 if t < 1.6 else 1.35)) for t in np.linspace(.02, 2.75, 14) for a in np.linspace(i * pi / 6, (i + 1) * pi / 6, 4)], [(j * 4 + k, j * 4 + k + 4, j * 4 + k + 5, j * 4 + k + 1) for j in range(13) for k in range(3)], P(c[i % 2], .6))) for i in range(12)]; box((0, 0, -1.85), (.45, .45, .35), T('#a5703f', '#cf9a5c', 20)); [tube([(a * .2, b * .2, -1.7), (a * .34, b * .34, -1.2)], .01, .01, P('#6b5a4a'), 5) for a in (-1, 1) for b in (-1, 1)]
def stadium():
    BUMP[0] = 0; light('day', 300); land('#4f9a44', '#6db854', 3)
    for i in range(12): box((0, -8 + i * 1.7, .006), (60, .85, .012), T('#62ac4e', '#7cc45e', 3))
    box((0, 1, .02), (1.7, 11, .02), T('#d0b078', '#e2c690', 3)); [box((0, y, .035), (1.7, .06, .01), P('#ffffff')) for y in (-3.4, 5.2)]
    for x in (-.14, 0, .14): cyl((x, 5.6, 0), .028, .028, .85, P('#f2d9a0', .5))
    [box((d * .07, 5.6, .87), (.13, .04, .03), P('#c99a5c')) for d in (-1, 1)]; cs = ['#2f8f5a', '#ffffff', '#f2b33a', '#3f6fb5', '#d8504a', '#8a55b8', '#4fae7a']; sk = ['#e3b088', '#c68a5e', '#9a6340']; hr = ['#2f2226', '#3a2a20']
    for r in range(10):
        y = 13 + r * .95; z = 1.5 + r * .62; box((0, y, z - .45), (40, .95, .5), T('#a9b0b8', '#c4cad0', 3))
        for i in range(44):
            x = -12.9 + i * .6 + (r % 2) * .3 + R.uniform(-.06, .06)
            if R.random() < .08: continue
            c = R.choice(cs); ball((x, y - .1, z + .02), (.21, .17, .3), P(c, .8), seg=12); ball((x, y - .12, z + .42), .15, P(R.choice(sk), .7), seg=12); ball((x, y - .07, z + .47), .15, P(R.choice(hr + (['#ffffff', '#2f8f5a'])), .8), seg=12)
            if R.random() < .2: tube([(x + .17, y - .1, z + .1), (x + .25, y - .15, z + .55)], .05, .04, P(c, .8), 6)
    box((0, 12.2, .55), (40, .2, 1.1), P('#fffaf0', .6)); [box((-12 + i * 4, 12.08, .55), (3.6, .04, .8), P(c, .6)) for i, c in enumerate(('#2f7f78', '#5b2a86', '#d08a2c', '#c2453d', '#3f6fb5', '#4c8f57', '#5b2a86'))]
    for d in (-1, 1): cyl((d * 6.9, 12.6, 0), .16, .1, 11, P('#a9b0b8', .3)); box((d * 6.9, 12.5, 11.4), (2.6, .2, 1.4), P('#5f6a78', .4)); [ball((d * 6.9 - 1 + i * .5, 12.35, 11 + j * .42), (.19, .08, .17), L('#fffbe8', 5), seg=12) for i in range(5) for j in range(3)]
    clouds()

ALL = 'park forest jungle farm village city street market school classroom room kitchen hospital mosque castle cave river mountain desert snow sea underwater sky night storm sunrise sunset space moon stadium'.split()
def shoot(out, name):
    t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; globals()[name](); W = int(os.environ.get('W', 420)); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; ind = name in ('room', 'classroom', 'kitchen', 'hospital'); cam.data.lens = 36; cam.location = (0, -9.4, 1.95 if not ind else 2.3); cam.rotation_euler = (V((0, 0, 2.6 if not ind else 2.45)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.clip_end = 300; print(name, 'built', round(time.time() - t), len(bpy.data.objects), flush=True)
    cam.data.dof.use_dof = not ind; cam.data.dof.focus_distance = 11; cam.data.dof.aperture_fstop = 2
    s.render.engine = 'CYCLES'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 4)); s.cycles.samples = int(os.environ.get('SAMPLES', 10)); s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 4; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = .8; s.render.resolution_x = s.render.resolution_y = W; s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
    if HAZE[0]: # air between us and the far trees
        m = bpy.data.materials.new('z'); m.use_nodes = True; N = m.node_tree.nodes; J = m.node_tree.links; N.clear(); cd = N.new('ShaderNodeCameraData'); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = 12; r.inputs[2].default_value = 60; e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); J.new(cd.outputs['View Z Depth'], r.inputs[0]); J.new(r.outputs[0], e.inputs[0]); J.new(e.outputs[0], o.inputs[0]); s.view_layers[0].material_override = m; [setattr(q, 'hide_render', True) for q in s.objects if q.type == 'MESH' and q.matrix_world.translation.y > 30 and q.name.split('.')[0] in ('sph', 'cloud', 'bolt', 'b')]; s.world.node_tree.nodes['Background'].inputs[1].default_value = 0; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.cycles.samples = 6; s.cycles.use_denoising = False; cam.data.dof.use_dof = False; z = out[:-4] + '-z.png'; s.render.filepath = os.path.abspath(z); bpy.ops.render.render(write_still=True)
        from PIL import Image
        a = np.asarray(Image.open(out).convert('RGB'), float); d = np.asarray(Image.open(z).convert('L'), float) / 255; os.remove(z); h = HAZE[0]; k = ((1 - np.exp(-d * (5.5 if name == 'underwater' else 1.5))) * (.8 if name == 'underwater' else .62))[..., None]; Image.fromarray((a * (1 - k) + np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) * k).astype('uint8')).save(out)
    print(name, 'OK', round(time.time() - t), flush=True)
if __name__ == '__main__': shoot(sys.argv[1], sys.argv[2])
