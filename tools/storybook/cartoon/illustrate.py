"""Whole story book illustrations: our characters inside a modelled world, one light, then a painted finish.
   python illustrate.py OUT.png scene      env: W (width px), SAMPLES"""
import sys, os, math, random, time
import numpy as np
import bpy, mathutils
import cartoon as K
from cartoon import lin, plain, ball, wire, mesh, ell, smin, build
V = mathutils.Vector; F = np.float32; R = random.Random(7)

def H(x, y): # the ground
    r = np.clip((y - 1.5) / 6, 0, 1); return .1 * np.sin(x * .9 + .6) * np.cos(y * .7) * np.clip(np.abs(y) / 2, .15, 1) + r * r * (3 - 2 * r) * (.75 + .5 * np.sin(x * .35 + 2.2)) + np.clip((y - 9) / 12, 0, 1) * (1.4 + 1.1 * np.sin(x * .22 + .5))
def grain(col, col2, scale, rough=.8, obj=True, trans=0, spread=None):
    m, N, L, b = K.nodes('g'); tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 4
    L.new(tc.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = lin(col); e[1].position = .68; e[1].color = lin(col2); src = n.outputs[0]
    if spread:
        oi = N.new('ShaderNodeObjectInfo'); src = oi.outputs['Random']; e[0].position = 0; e[1].position = 1
    L.new(src, r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if trans: b.inputs['Subsurface Weight'].default_value = trans; b.inputs['Subsurface Radius'].default_value = (.5, .6, .15); b.inputs['Subsurface Scale'].default_value = .08
    return m
def glow(c, p):
    m = bpy.data.materials.new('e'); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = lin(c); e.inputs[1].default_value = p; m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m
def raw(name, v, f, mat, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(mat)
    if smooth: me.shade_smooth()
    return me
def put(me, loc, rot=(0, 0, 0), sc=1, parent=None):
    o = bpy.data.objects.new(me.name, me); o.location = loc; o.rotation_euler = rot; o.scale = sc if isinstance(sc, tuple) else (sc,) * 3; bpy.context.collection.objects.link(o); o.parent = parent; return o
def leaves(name, n, rad, size, mat, flat=.8, seed=1):
    q = random.Random(seed); v = []; f = []
    for _ in range(n):
        d = V((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized(); r = rad * (.72 + .34 * q.random()); c = V((d.x * r, d.y * r, d.z * r * flat)); s = size * (.7 + .6 * q.random())
        nrm = (d + V((q.gauss(0, .5), q.gauss(0, .5), q.gauss(0, .5) + .3))).normalized(); a = nrm.orthogonal().normalized(); a.rotate(mathutils.Quaternion(nrm, q.random() * 6.3)); b = nrm.cross(a); i = len(v)
        for x, y, z in ((-1, 0, 0), (-.35, .42, .1), (.45, .38, .1), (1.1, 0, -.08), (.45, -.38, .1), (-.35, -.42, .1)): v.append(tuple(c + a * x * s + b * y * s + nrm * z * s))
        f.append((i, i + 1, i + 2, i + 3)); f.append((i, i + 3, i + 4, i + 5))
    return raw(name, v, f, mat)
def tuft(mat, n, h, seed):
    q = random.Random(seed); v = []; f = []
    for _ in range(n):
        a = q.random() * 6.3; x = q.gauss(0, .05); y = q.gauss(0, .05); hh = h * (.6 + .6 * q.random()); w = .008 + .006 * q.random(); b = hh * (.25 + .5 * q.random()); i = len(v); c, s = math.cos(a), math.sin(a)
        for t, k in ((0, 1), (.4, .9), (.75, .55), (1, .05)):
            for z in (-1, 1): v.append((x + c * b * t * t - s * w * k * z, y + s * b * t * t + c * w * k * z, hh * t * (1 - .15 * t)))
        for j in range(3): f.append((i + 2 * j, i + 2 * j + 1, i + 2 * j + 3, i + 2 * j + 2))
    return raw('tuft', v, f, mat)
def person(who, pose, x, y, turn=0, sc=1, lift=0):
    old = set(bpy.data.objects); build(who, pose); new = [o for o in bpy.data.objects if o not in old]
    root = [o for o in new if o.name.startswith('root')][0]; root.location.x = x; root.location.y = y; root.location.z = root.location.z * sc + float(H(x, y)) + lift; root.rotation_euler.z += turn; root.scale = (sc,) * 3
    for o in new: o.pass_index = 1
    return root
CARDS = [] # drawn characters (PNG with alpha): they throw real shadows here, compose.py paints them in
def card(png, x, y, h, turn=0):
    im = bpy.data.images.load(png); w = h * im.size[0] / im.size[1]; z = float(H(x, y)) - .02; m, N, L, b = K.nodes('card'); t = N.new('ShaderNodeTexImage'); t.image = im; L.new(t.outputs[1], b.inputs['Alpha'])
    me = raw('card', [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [(0, 1, 2, 3)], m, False); u = me.uv_layers.new(name='u')
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = q
    o = put(me, (x, y, z)); o.pass_index = 1; o.visible_camera = False; CARDS.append((o, png, x, y, z, w, h))
def path(y): return -.75 - 1.5 * math.sin((y + .5) * .42) * min(1, max(0, (y + 2) / 6)) - .06 * max(0, y)

def world(top, low, sun, power):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); L.new(s.outputs[2], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = lin(low[0]); e[1].position = .5; e[1].color = lin(top)
    for p, c in low[1:]: q = e.new(p); q.color = lin(c)
    L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = power

def meadow():
    """Late afternoon. A girl reads to her little brother under the old tree, and the story flies out of the book."""
    world('#5fb4dd', ['#ffc56e', (.06, '#ffd68c'), (.15, '#ffe6b8'), (.27, '#a9dbe6')], None, 1.0)
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 7.5; sun.angle = .06; sun.color = (1, .72, .38); o = bpy.data.objects.new('sun', sun); bpy.context.collection.objects.link(o); o.rotation_euler = V((4.6, -4.2, -3.3)).to_track_quat('-Z', 'Y').to_euler()
    d = bpy.data.lights.new('f', 'AREA'); d.energy = 330; d.size = 4; d.color = (1, .86, .72); o = bpy.data.objects.new('f', d); bpy.context.collection.objects.link(o); o.location = (-1.4, -5, 3); o.rotation_euler = (V((1.3, 0, .7)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    # people first: Blender's own tools get slow when thousands of leaves are there
    C = os.environ.get('CARDS')
    if C:
        for q in C.split(';'): f, x, y, h = q.split(','); card(f, float(x), float(y), float(h))
    else: person('girl', 'read', 1.12, -.5, -.3, 1.3, .03); person('toddler', 'wow', 2.22, -.2, -.45, 1.3, .03)
    # ground with a path
    g = grain('#5c8f3a', '#9dbb4c', .9); N = g.node_tree.nodes; L = g.node_tree.links; b = N['Principled BSDF']; ramp = [n for n in N if n.type == 'VALTORGB'][0]
    at = N.new('ShaderNodeVertexColor'); at.layer_name = 'p'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin('#d9b27c'); L.new(at.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6]); L.new(mx.outputs[2], b.inputs['Base Color'])
    xs = np.linspace(-16, 16, 260); ys = np.concatenate([np.linspace(-6, 6, 200), np.linspace(6.1, 34, 110)]); X, Y = np.meshgrid(xs, ys); Z = H(X, Y); n = len(xs)
    me = raw('ground', np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(len(ys) - 1) for i in range(n - 1)], g)
    ca = me.color_attributes.new('p', 'FLOAT_COLOR', 'POINT'); pc = np.array([path(y) for y in ys])[:, None]; wd = .34 + .05 * np.sin(Y * 3); k = np.clip(1 - (np.abs(X - pc) - wd) / .12, 0, 1) * (Y < 10); ca.data.foreach_set('color', np.repeat(k.reshape(-1, 1), 4, 1).astype(F).ravel()); put(me, (0, 0, 0))
    # grass and flowers
    gm = [grain('#6f9f3c', '#b9cc5a', 1, trans=.2, spread=1), grain('#4d8437', '#8fb548', 1, trans=.2, spread=1)]; tf = [tuft(gm[i % 2], 16, .17, i) for i in range(5)]
    cx, cy = path(7.4) - .95, 8.1; cz = float(H(cx, cy)) - .05; wall = grain('#f3dfc0', '#fff1d8', 4); roof = grain('#b5533c', '#d57850', 6); wood = plain('#6b4630', .8); win = glow('#ffc65c', 3.2)
    def box(l, s, m, r=(0, 0, 0), bev=.03): bpy.ops.mesh.primitive_cube_add(size=1, location=l); o = bpy.context.object; o.scale = s; o.rotation_euler = r; o.data.materials.append(m); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; return o
    box((cx, cy, cz + .5), (1.5, 1.2, 1.05), wall)
    raw_ = raw('gable', [(-.75, -.6, 0), (.75, -.6, 0), (0, -.6, .85), (-.75, .6, 0), (.75, .6, 0), (0, .6, .85)], [(0, 1, 2), (3, 5, 4)], wall, False); put(raw_, (cx, cy, cz + 1.0))
    for s in (-1, 1):
        for i in range(6):
            t = i / 5; box((cx + s * (.98 - t * .9), cy, cz + .86 + t * 1.0), (.34, 1.5, .07), roof, (0, s * .84, 0), .02)
    box((cx + .42, cy + .1, cz + 1.75), (.24, .24, .7), grain('#a9907c', '#cdb59c', 6)); box((cx, cy - .61, cz + .33), (.34, .06, .68), wood); ball((cx, cy - .62, cz + .67), (.17, .035, .13), wood)
    for s in (-1, 1): box((cx + s * .48, cy - .61, cz + .6), (.3, .04, .32), win); box((cx + s * .48, cy - .635, cz + .6), (.03, .03, .34), wood); box((cx + s * .48, cy - .635, cz + .6), (.32, .03, .03), wood); box((cx + s * .48, cy - .64, cz + .42), (.38, .08, .05), wood)
    ball((cx, cy - .6, cz + 1.3), (.13, .02, .13), win)
    stem = plain('#5f8f3c', .7); cols = ['#fff6e6', '#f7a6b8', '#f6c445', '#c79be0', '#f08a6b']; fl = []
    for q in cols:
        v = []; f = []; m = plain(q, .6, sheen=.3)
        for k in range(6):
            a = k * math.pi / 3; i = len(v); ca_, sa = math.cos(a), math.sin(a)
            for r, w, z in ((.0, .004, 0), (.02, .013, .006), (.038, .011, .004), (.046, 0, -.002)):
                for t in (-1, 1): v.append((ca_ * r - sa * w * t, sa * r + ca_ * w * t, z))
            for j in range(3): f.append((i + 2 * j, i + 2 * j + 1, i + 2 * j + 3, i + 2 * j + 2))
        fl.append(raw('petal', v, f, m))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, location=(0, 0, -50)); eye = bpy.context.object.data; eye.shade_smooth(); eye.materials.append(plain('#e8a020', .7))
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.004, depth=1, location=(0, 0, -50)); sm = bpy.context.object.data; sm.materials.append(stem)
    for _ in range(46):
        cx = R.uniform(-3.6, 3.6); cy = R.uniform(-2.7, 5); q = R.randrange(5)
        for _ in range(R.randint(3, 7)):
            x = cx + R.gauss(0, .2); y = cy + R.gauss(0, .2)
            if abs(x - path(y)) < .4 or (.3 < x < 2.9 and -1.7 < y < .3): continue
            h = R.uniform(.14, .27); z = float(H(x, y)); s = R.uniform(1.1, 1.9); put(sm, (x, y, z + h / 2), sc=(1, 1, h)); t = (R.uniform(.2, .8), R.uniform(-.3, .3), R.random() * 6); put(fl[q], (x, y, z + h), t, s); put(eye, (x, y - .004, z + h + .004), sc=.012 * s)
    # the old tree
    bark = grain('#5b3d2b', '#8a6244', 9, .9); tx, ty = 2.55, 1.15; z0 = float(H(tx, ty))
    def trunk(p):
        q = p.copy(); d = K.tube(q, [(tx, ty, z0 - .2), (tx - .08, ty, z0 + 1), (tx - .22, ty + .05, z0 + 2), (tx - .1, ty, z0 + 3.2)], .4, .24)
        for a, l in ((2.6, .9), (3.5, 1.05), (4.4, .8), (5.4, .9), (.2, .8), (1.4, .7)): d = smin(d, K.tube(q, [(tx, ty, z0 + .55), (tx + math.cos(a) * l * .5, ty + math.sin(a) * l * .5, z0 + .14), (tx + math.cos(a) * l, ty + math.sin(a) * l, z0 - .1)], .2, .06), .16)
        for e in ((tx - 1.7, ty - .2, z0 + 3.35), (tx + 1.2, ty - .1, z0 + 3.4), (tx - .5, ty - .7, z0 + 3.9)): d = smin(d, K.tube(q, [(tx - .18, ty + .03, z0 + 1.9), (tx * .55 + e[0] * .45 - .1, ty * .5 + e[1] * .5, z0 + 2.75), e], .19, .07), .14)
        a = np.arctan2(p[..., 1] - ty, p[..., 0] - tx); return d + .016 * np.sin(a * 13 + p[..., 2] * 2.2) + .008 * np.sin(a * 29 - p[..., 2] * 5)
    mesh('trunk', trunk, (tx - 1.9, ty - 1.25, z0 - .25), (tx + 1.4, ty + 1.2, z0 + 4), .03, bark)
    lm = [grain('#6f9a34', '#c4c94e', 2.2, .6, trans=.35), grain('#4f8238', '#9db445', 2.2, .6, trans=.35), grain('#c98f35', '#e9c65a', 2.2, .6, trans=.35)]; cl = [leaves('clump', 900, .62, .075, lm[i % 3 if i < 5 else 0], seed=i) for i in range(5)]; core = grain('#3d6630', '#5b8437', 2); bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=(0, 0, -50)); cb = bpy.context.object.data; cb.shade_smooth(); cb.materials.append(core)
    for _ in range(62):
        a = R.random() * 6.3; r = R.random() ** .6; x = tx - .5 + math.cos(a) * r * 2.75; y = ty - .1 + math.sin(a) * r * 1.5; z = z0 + 3.45 + 1.5 * R.random() * (1 - r * r * .7) - .35 * r; s = R.uniform(.75, 1.15); k = R.choice([0, 1, 3, 4, 0, 1, 2]); put(cl[k], (x, y, z), (R.random(), R.random(), R.random() * 6), s); put(cb, (x, y, z), sc=(.42 * s, .42 * s, .33 * s))
    # far trees and the cottage
    far = [leaves('far', 1500, 1, .1, lm[i], 1.05, 20 + i) for i in (0, 1, 2)]
    for x, y, s in [(-5.9, 9.5, .6), (-4.9, 10.4, .72), (1.6, 9.5, 1.1), (3.2, 8, 1), (-7.6, 12, .8), (.2, 13, 1.3), (-9, 16, .9), (4.8, 12, 1.5), (-4.6, 17, .85), (-1, 18, 1.2), (-12, 19, 1.1), (6.5, 16, 1.7), (2.4, 19, 1.6)]:
        z = float(H(x, y)); wire([(x, y, z - .1), (x + .05, y, z + s * .8), (x, y, z + s * 1.6)], .1 * s, bark); k = R.randrange(3)
        for dx, dz, t in ((0, 1.9, .8), (-.55, 1.45, .55), (.55, 1.5, .58), (.1, 2.5, .5)): put(far[(k + (dx > 0)) % 3], (x + dx * s, y, z + dz * s), (0, 0, R.random() * 6), s * t); put(cb, (x + dx * s, y, z + dz * s), sc=s * t * .76)
    # clouds
    cm = plain('#fff3e2', 1); cm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = lin('#ffe6cc'); cm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .38
    for x, y, z, s in ((-14.5, 34, 8.2, 1.0), (-5.6, 36, 7.6, .8), (4, 33, 9.8, 1.2)):
        q = random.Random(int(x * 9)); P = [(q.uniform(-2, 2) * s, 0, abs(q.gauss(0, .3)) * s, q.uniform(.45, .85) * s) for _ in range(9)] + [(0, 0, .3 * s, 1.0 * s)]
        def cloud(p, P=P):
            d = None
            for a, b, c, r in P: e = np.linalg.norm(p - np.array((a, b, c), F), axis=-1) - r * (1 - .25 * min(1, abs(a) / 2.6 / s)); d = e if d is None else smin(d, e, .22 * s)
            return K.smax(d, -.3 * s - p[..., 2], .2 * s)
        co = mesh('cloud', cloud, (-3.2 * s, -1.1 * s, -.4 * s), (3.2 * s, 1.1 * s, 1.7 * s), .09 * s, cm); co.location = (x, y, z)
    # the children, a rug, and the story flying out of the book
    if not os.environ.get('NORUG'): rug = grain('#c9486a', '#d96b84', 5); mesh('rug', lambda p: ell(p, (1.6, -.42, .03), (1.22, .74, .045)), (.2, -1.3, -.06), (3, .5, .12), .02, rug); mesh('rim', lambda p: ell(p, (1.6, -.42, .022), (1.3, .8, .04)), (.2, -1.3, -.06), (3, .5, .12), .02, plain('#f7dfa8', .9))
    st = [glow('#ffb81f', 2.6), glow('#ffd65a', 2.6), glow('#ff8fb0', 1.7)]
    sv = [((.5 if k % 2 else 1) * math.cos(k * math.pi / 5 + math.pi / 2), 0, (.5 if k % 2 else 1) * math.sin(k * math.pi / 5 + math.pi / 2)) for k in range(10)] + [(0, -.22, 0), (0, .22, 0)]; sf = [(k, (k + 1) % 10, 10) for k in range(10)] + [((k + 1) % 10, k, 11) for k in range(10)]; sms = [raw('star', sv, sf, m, False) for m in st]
    bx, by, bz = .72 if CARDS else .95, -1.0, .72
    for i in range(120):
        t = R.random() ** .8; a = 2.2 * math.pi * t; x = bx - 1.75 * t + .3 * math.sin(a) * t ** .5 + R.gauss(0, .05 + .1 * t); x = min(x, bx + .08) if CARDS else x; z = bz + 2.0 * t ** .85 + .25 * math.cos(a) * t + R.gauss(0, .04 + .08 * t); s = R.choice([.008, .01, .014, .02, .03 if t > .15 else .015, .045 if t > .4 else .012])
        put(R.choice(sms), (x, by + R.gauss(0, .08), z), (R.uniform(-.3, .3), R.uniform(-.6, .6), R.uniform(-.4, .4)), s)
    p = bpy.data.lights.new('book', 'POINT'); p.energy = 9; p.color = (1, .8, .42); p.shadow_soft_size = .12; o = bpy.data.objects.new('book', p); o.location = (bx - .05, by + .1, .8); bpy.context.collection.objects.link(o)
    def bird(x, y, z, s, c): # paper birds made of story pages
        m = plain(c, .8); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = lin(c); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .25
        put(raw('bird', [(1.1, 0, .15), (.35, 0, .28), (-.5, 0, .05), (-1.2, .0, .38), (.1, 0, -.2), (-.25, -.95, .75), (-.25, .95, .75), (1.4, 0, .02)], [(1, 2, 5), (2, 1, 6), (1, 4, 2), (0, 7, 4), (0, 4, 1), (2, 4, 3)], m, False), (x, y, z), (.45, -.25, math.pi - .5), s)
    bird(.18, -.7, 1.72, .17, '#fffaf0'); bird(-.55, -.4, 2.15, .15, '#ffe9ee'); bird(-.02, -.2, 2.62, .13, '#fff3cf')
    c = 0
    while c < 5200:
        y = -3.2 + 12 * R.random() ** 1.5; x = R.uniform(-1, 1) * (3.2 + max(0, y + 3) * .62) + .2
        if abs(x - path(y)) < .4 or (.45 < x < 2.8 and -1.15 < y < .3 and R.random() < .93): continue
        put(R.choice(tf), (x, y, float(H(x, y)) - .01), (0, 0, R.random() * 6.3), R.uniform(.55, 1.15)); c += 1
    return (-.1, -7.3, 1.75), (-.1, 0, 1.92), 40, (1.5, -.6, .9)

SCENES = {'meadow': meadow}
T0 = time.time()
def shoot(out, scene):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; loc, at, lens, focus = SCENES[scene](); W = int(os.environ.get('W', 700))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.lens = lens; cam.location = loc; cam.rotation_euler = (V(at) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.data.clip_end = 200; print('built', round(time.time() - T0), flush=True)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (V(focus) - V(loc)).length; cam.data.dof.aperture_fstop = 1.1
    s.render.engine = 'CYCLES'; s.cycles.samples = int(os.environ.get('SAMPLES', 40)); s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 4; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = .85
    s.render.resolution_x = W; s.render.resolution_y = int(W * 210 / 297); s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
    if CARDS: # where each drawn character stands in the picture
        import json; from bpy_extras.object_utils import world_to_camera_view as wc
        def px(*q): v = wc(s, cam, V(q)); return v.x, 1 - v.y
        json.dump([(png, px(x - w / 2, y, z + h), px(x + w / 2, y, z)) for _, png, x, y, z, w, h in CARDS], open(os.path.abspath(out)[:-4] + '.json', 'w'))
        for q in CARDS: q[0].visible_camera = True
    # depth in red, people in green
    m = bpy.data.materials.new('z'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); cd = N.new('ShaderNodeCameraData'); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = 5; r.inputs[2].default_value = 40; oi = N.new('ShaderNodeObjectInfo'); c = N.new('ShaderNodeCombineXYZ'); e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial')
    L.new(cd.outputs['View Z Depth'], r.inputs[0]); L.new(r.outputs[0], c.inputs[0]); L.new(oi.outputs['Object Index'], c.inputs[1]); L.new(c.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0]); s.view_layers[0].material_override = m
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.cycles.samples = 4; s.cycles.use_denoising = False; cam.data.dof.use_dof = False; s.render.filepath = os.path.abspath(out)[:-4] + '-z.png'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__': t = time.time(); shoot(sys.argv[1], sys.argv[2]); print('OK', round(time.time() - t))
