"""Easy Peasy 3D Cartoon Maker: original story book characters, modelled in code and rendered with Blender (bpy, Cycles).
   python cartoon.py OUT_DIR character[:pose,pose] ...      SIZE=0.5 SAMPLES=24 for a quick look
   Every girl and woman wears a hijab, long sleeves and a long dress. Needs: pip install bpy scikit-image numpy"""
import sys, os, math, time
import numpy as np
import bpy
from skimage.measure import marching_cubes

F = np.float32
# ---------- shapes as distance fields ----------
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = p - np.array(c, F); r = np.array(r, F)
    a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (r * r), axis=-1)
    return a * (a - 1) / np.maximum(b, 1e-6)
def cone(p, a, b, ra, rb, wr=0, wf=60):
    a = np.array(a, F); b = np.array(b, F); d = b - a; L = max(float(np.dot(d, d)), 1e-9)
    t = np.clip(((p - a) @ d) / L, 0, 1)
    r = ra + (rb - ra) * t
    if wr:
        q = (p[..., 0] - p[..., 1] * .6) / max(ra, .01); r = r + wr * (.55 * np.sin(t * wf * .55 + 1.7 * q) + .45 * np.sin(t * wf * .93 - 1.1 * q + 2)) * (.35 + .65 * np.abs(2 * t - 1) ** 1.5)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - r
def curve(pts, n=14):
    P = [np.array(q, F) for q in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(P) - 2):
        for j in range(n):
            t = j / n; a, b, c, d = P[i - 1:i + 3]
            o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-2]], F)
def tube(p, pts, r0, r1=None, mid=None, n=5):
    c = curve(pts, n); m = len(c) - 1; r1 = r0 if r1 is None else r1; out = None
    R = lambda t: (r0 + (r1 - r0) * t) if mid is None else (r0 * (1 - t) ** 2 + 2 * mid * t * (1 - t) * 1.35 + r1 * t * t)
    for i in range(m):
        d = cone(p, c[i], c[i + 1], R(i / m), R((i + 1) / m)); out = d if out is None else np.minimum(out, d)
    return out

# ---------- Blender helpers ----------
def mesh(name, fn, lo, hi, vox, mat, parent=None):
    lo = np.array(lo, F); hi = np.array(hi, F); ax = [np.arange(lo[i], hi[i] + vox, vox, dtype=F) for i in range(3)]
    out = np.empty([len(a) for a in ax], F)
    for i in range(0, len(ax[0]), 24):
        g = np.stack(np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'), -1); out[i:i + 24] = fn(g)
    if out.min() >= 0 or out.max() <= 0: return None
    v, f, _, _ = marching_cubes(out, 0, spacing=(vox,) * 3); v += lo
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f[:, ::-1].tolist()); me.shade_smooth(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = parent
    m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 3; m.factor = .5
    return o
def wire(pts, r, mat, parent=None, taper=None, n=14):
    c = curve(pts, n); cu = bpy.data.curves.new('w', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(c) - 1)
    for i, q in enumerate(c): s.points[i].co = (*map(float, q), 1); s.points[i].radius = 1 if taper is None else taper(i / (len(c) - 1))
    cu.materials.append(mat); o = bpy.data.objects.new('w', cu); bpy.context.collection.objects.link(o); o.parent = parent; return o
def ball(c, r, mat, parent=None, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, location=c); o = bpy.context.object; o.scale = r if isinstance(r, (tuple, list)) else (r, r, r)
    if rot: o.rotation_euler = rot
    o.data.shade_smooth(); o.data.materials.append(mat); o.parent = parent; return o
def lin(h): h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 3294.6 for i in (0, 2, 4)) + (1,)

def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def plain(c, rough=.5, coat=0, metal=0, sheen=0):
    m, N, L, b = nodes('m'); b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Metallic'].default_value = metal; b.inputs['Sheen Weight'].default_value = sheen; return m
def cloth(c, scale=260, bump=.12, print_c=None):
    m, N, L, b = nodes('cloth'); tc = N.new('ShaderNodeTexCoord'); col = lin(c)
    big = N.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 7; L.new(tc.outputs['Object'], big.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = tuple(x * .84 for x in col[:3]) + (1,); mx.inputs[7].default_value = tuple(min(1, x * 1.1) for x in col[:3]) + (1,); L.new(big.outputs[0], mx.inputs[0]); out = mx.outputs[2]
    if print_c:
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 17; vo.inputs['Randomness'].default_value = .35; L.new(tc.outputs['Object'], vo.inputs['Vector'])
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .17; r.inputs[2].default_value = .2; r.inputs[3].default_value = 1; r.inputs[4].default_value = 0; L.new(vo.outputs['Distance'], r.inputs[0])
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.inputs[7].default_value = lin(print_c); L.new(r.outputs[0], m2.inputs[0]); L.new(out, m2.inputs[6]); out = m2.outputs[2]
    L.new(out, b.inputs['Base Color'])
    fine = N.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = scale; L.new(tc.outputs['Object'], fine.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004; L.new(fine.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .85; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .4; return m
def skin_mat(c, blush=1., spots=()):
    m, N, L, b = nodes('skin'); tc = N.new('ShaderNodeTexCoord'); prev = None; base = lin(c)
    for pos, rad, tint, amt in spots:
        d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; L.new(tc.outputs['Object'], d.inputs[0]); d.inputs[1].default_value = pos
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = rad * .15; r.inputs[2].default_value = rad; r.inputs[3].default_value = amt * blush; r.inputs[4].default_value = 0; L.new(d.outputs['Value'], r.inputs[0])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[7].default_value = tuple(base[i] * tint[i] for i in range(3)) + (1,)
        if prev is None: x.inputs[6].default_value = base
        else: L.new(prev, x.inputs[6])
        L.new(r.outputs[0], x.inputs[0]); prev = x.outputs[2]
    if prev is None: b.inputs['Base Color'].default_value = base
    else: L.new(prev, b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = .35; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .025
    b.inputs['Roughness'].default_value = .46; b.inputs['Coat Weight'].default_value = .06; return m
def hair_mat(c):
    m, N, L, b = nodes('hair'); tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexNoise'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (110, 14, 40); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], w.inputs['Vector']); w.inputs['Scale'].default_value = 1
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .006; L.new(w.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = .5; b.inputs['Specular IOR Level'].default_value = .35; return m
def eye_mat(iris):
    m, N, L, b = nodes('eye'); tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], s.inputs[0])
    c = N.new('ShaderNodeCombineXYZ'); L.new(s.outputs[0], c.inputs[0]); L.new(s.outputs[2], c.inputs[2]); d = N.new('ShaderNodeVectorMath'); d.operation = 'LENGTH'; L.new(c.outputs[0], d.inputs[0])
    r = N.new('ShaderNodeValToRGB'); L.new(d.outputs['Value'], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.004, .003, .003, 1); e[1].position = 1; e[1].color = (.93, .92, .9, 1)
    k = lin(iris)
    for p, col in [(.3, (.002, .001, .001)), (.325, tuple(x * .55 for x in k[:3])), (.5, tuple(min(1, x * 1.9) for x in k[:3])), (.6, tuple(x * .9 for x in k[:3])), (.655, tuple(x * .14 for x in k[:3])), (.69, (.93, .92, .9))]: q = e.new(p); q.color = tuple(col) + (1,)
    L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .12; b.inputs['Coat Weight'].default_value = .35; b.inputs['Coat Roughness'].default_value = .03; b.inputs['Specular IOR Level'].default_value = .25; return m

# ---------- characters ----------
SK = {'fair': '#f3bf9c', 'wheat': '#dc9c70', 'tan': '#b9764c', 'brown': '#8a5233'}
C = {
 'girl':    dict(fem=1, skin='wheat', scarf='#ee8fae', dress='#6a35a0', legs='#f6f1ea', shoe='#7a4a30', age='kid', gold='#f1c860'),
 'girl2':   dict(fem=1, skin='fair', scarf='#2f9a92', dress='#f0a63c', legs='#f6f1ea', shoe='#8a3f5a', age='kid', gold='#fff3d6'),
 'student': dict(fem=1, skin='tan', scarf='#f7f5f2', dress='#3566a8', legs='#f6f1ea', shoe='#2c2a33', age='kid', gold='#ffffff'),
 'boy':     dict(skin='wheat', dress='#2563b8', legs='#f6f1ea', shoe='#7a4a30', age='kid', hair='#2e1c14', gold='#f1c860'),
 'boy2':    dict(skin='tan', dress='#d8483f', legs='#3a4668', shoe='#f1efe9', age='kid', hair='#2b1a12', style='shirt', gold='#ffffff'),
 'hero':    dict(skin='wheat', dress='#2456b0', legs='#2456b0', shoe='#c9322f', age='kid', hair='#2e1c14', style='hero', gold='#f8c93c'),
 'mother':  dict(fem=1, skin='wheat', scarf='#2f8f88', dress='#8d2f4c', legs='#f3ece2', shoe='#6b4430', age='adult', gold='#f1c860'),
 'teacher': dict(fem=1, skin='fair', scarf='#5b2a86', dress='#efe3cf', legs='#6b5a4c', shoe='#5b2a86', age='adult', gold='#5b2a86', print='#b98bd0'),
 'grandma': dict(fem=1, skin='wheat', scarf='#c3a9dd', dress='#f3e8d6', legs='#ffffff', shoe='#8a6a55', age='adult', gold='#c3a9dd', glasses=1, old=1, print='#d98aa5'),
 'father':  dict(skin='wheat', dress='#7fb2da', legs='#8fbde0', shoe='#5a3524', age='adult', hair='#241610', beard=1, vest='#4d3222', gold='#ffffff'),
 'grandpa': dict(skin='tan', dress='#f4ead6', legs='#f4ead6', shoe='#6b4430', age='adult', hair='#f2f1ef', beard=2, cap='#ffffff', glasses=1, old=1, gold='#d8c49a'),
 'doctor':  dict(skin='tan', dress='#ffffff', legs='#48658f', shoe='#33302f', age='adult', hair='#241610', style='doctor', gold='#9db7cc'),
 'princess': dict(fem=1, skin='fair', scarf='#f6e3ea', dress='#d9578c', legs='#ffffff', shoe='#d9a441', age='kid', gold='#f1c860', crown=1, print='#f6c9da'),
 'king':    dict(skin='wheat', dress='#8f2338', legs='#4a2a55', shoe='#4a2f22', age='adult', hair='#3a2618', beard=1, gold='#f1c860', crown=1),
 'astronaut': dict(skin='tan', dress='#f1f3f7', legs='#e6e9f0', shoe='#e8833a', age='kid', hair='#2b1a12', style='space', gold='#e8833a', helmet=1),
 'toddler': dict(skin='fair', dress='#f2b63d', legs='#4d7fb8', shoe='#ffffff', age='tiny', hair='#2b1a12', style='shirt', gold='#ffffff'),
}
POSES = ['happy', 'wave', 'sad', 'wow', 'angry', 'read', 'run', 'think']
# upper lid cover, lid tilt, brow lift, brow tilt, mouth
MOOD = {'happy': (.13, 0, .004, 0, 'smile'), 'wave': (.1, 0, .012, 0, 'laugh'), 'sad': (.3, -.35, .002, -.42, 'sad'), 'wow': (-.05, 0, .034, -.05, 'o'), 'angry': (.27, .42, -.012, .42, 'mad'), 'read': (.17, 0, .022, -.14, 'smile'), 'run': (.06, 0, .014, 0, 'laugh'), 'think': (.16, .08, .012, .12, 'calm')}

def head_field(p):
    d = smin(ell(p, (0, .012, .035), (.208, .21, .212)), ell(p, (0, -.035, -.085), (.158, .155, .138)), .09)
    for s in (-1, 1):
        d = smin(d, ell(p, (s * .098, -.105, -.07), (.075, .072, .066)), .06)
        d = smax(d, -ell(p, (s * .083, -.226, .022), (.062, .05, .066)), .035)
    d = smin(d, ell(p, (0, -.2, -.026), (.018, .024, .045)), .035)
    d = smin(d, ell(p, (0, -.218, -.047), (.026, .026, .021)), .022)
    for s in (-1, 1): d = smin(d, ell(p, (s * .02, -.206, -.052), (.014, .017, .013)), .013)
    return d

def build(name, pose):
    c = C[name]; fem = c.get('fem'); adult = c['age'] == 'adult'; tiny = c['age'] == 'tiny'; style = c.get('style', 'kurta')
    cover, tilt, blift, btilt, mouth = MOOD[pose]
    root = bpy.data.objects.new('root', None); bpy.context.collection.objects.link(root)
    H = bpy.data.objects.new('head', None); bpy.context.collection.objects.link(H); H.parent = root
    Bd = bpy.data.objects.new('body', None); bpy.context.collection.objects.link(Bd); Bd.parent = root
    bs = 1.36 if adult else .8 if tiny else 1; hs = 1.06 if adult else .94 if tiny else 1
    Bd.scale = (bs * (1.06 if adult and not fem else 1), bs, bs); H.scale = (hs,) * 3
    sit = pose == 'read'; drop = -.3 if sit else 0
    skinc = SK[c['skin']]
    red = (1.12, .5, .42)
    spots = [((s * .118, -.185, -.062), .075, red, .55) for s in (-1, 1)] + [((0, -.245, -.045), .04, red, .4)] + [((s * .21, .0, -.03), .06, red, .4) for s in (-1, 1)]
    sk = skin_mat(skinc, 1, spots); sk2 = skin_mat(skinc); dark = plain('#1d120f', .5)
    # ---- face
    top = .07
    ey = [(s * .083, -.142, .02) for s in (-1, 1)]; er = (.0615, .053, .07)
    lidr = tuple(x + .0085 for x in er)
    def lid_plane(p, s): # height of the upper lid edge, higher outside = tilt
        t = (p[..., 0] - s * .083) / er[0]; return .02 + er[2] * (1 - 2 * cover) * (1 - .3 * t * t) - .012 * t * t + tilt * (p[..., 0] - s * .083) * s
    def face(p):
        d = head_field(p)
        for i, s in enumerate((-1, 1)):
            e = ell(p, ey[i], lidr); inner = ell(p, ey[i], tuple(x + .0005 for x in er))
            up = np.maximum(np.maximum(e, -inner), lid_plane(p, s) - p[..., 2])
            lowz = .02 - er[2] * (.8 if pose not in ('happy', 'wave', 'run') else .66)
            lo = np.maximum(np.maximum(e, -inner), p[..., 2] - lowz - .022 * ((p[..., 0] - s * .083) / er[0]) ** 2)
            d = smax(d, -inner, .004); d = smin(d, smin(up, lo, .004), .009)
        x, y, z = p[..., 0], p[..., 1], p[..., 2]
        if mouth in ('smile', 'laugh'):
            w, hh = (.07, .05) if mouth == 'smile' else (.075, .066); z0 = -.112 + 2.6 * x * x
            m2 = np.maximum((np.sqrt((x / w) ** 2 + ((z + .108) / hh) ** 2) - 1) * hh, z - z0); d = smax(d, -np.maximum(m2, y + .1), .008)
        elif mouth == 'o': d = smax(d, -np.maximum((np.sqrt((x / .03) ** 2 + ((z + .135) / .04) ** 2) - 1) * .03, y + .1), .01)
        if not fem:
            for s in (-1, 1): d = smin(d, smax(ell(p, (s * .208, .02, -.025), (.026, .042, .058)), -ell(p, (s * .232, .0, -.022), (.016, .026, .038)), .012), .014)
        return smin(d, cone(p, (0, .025, -.12), (0, .02, -.32), .058, .062), .03)
    o = mesh('face', face, (-.27, -.29, -.33), (.27, .26, .28), .0042, sk, H)
    ys = np.arange(-.32, .02, .002, F)
    def front(x, z, f=None): # how far in front the face is at (x, z)
        p = np.stack([np.full_like(ys, x), ys, np.full_like(ys, z)], -1); i = np.argmax((f or head_field)(p) < 0); return float(ys[i])
    em = eye_mat('#5d3216')
    look = {'sad': (0, -.25), 'read': (0, -.2), 'think': (.3, .3), 'wow': (0, .05)}.get(pose, (0, 0))
    for i, s in enumerate((-1, 1)):
        ball(ey[i], er, em, H, rot=(look[1] * -.8 if look[1] else 0, 0, -s * .1 + look[0]))
        wh = plain('#ffffff', .3); wn = wh.node_tree.nodes['Principled BSDF']; wn.inputs['Emission Color'].default_value = (1, 1, 1, 1); wn.inputs['Emission Strength'].default_value = .9
        lx = s * .083 - .014 + look[0] * .03; lz = .044 + look[1] * .05
        for dx, dz, q in ((0, 0, .0105), (.032, -.042, .0052)):
            u, v = (lx + dx - ey[i][0]) / er[0], (lz + dz - ey[i][2]) / er[2]; ball((lx + dx, ey[i][1] - er[1] * math.sqrt(max(0, 1 - u * u - v * v)) - .0006, lz + dz), (q, .0022, q * 1.15), wh, H, rot=(0, 0, u * .9))
        ln = []
        for t in np.linspace(-.92, .92, 12):
            x = s * .083 + t * er[0] * 1.02; z = float(lid_plane(np.array([x, 0, 0], F), s)); q = 1 - ((x - s * .083) / lidr[0]) ** 2 - ((z - .02) / lidr[2]) ** 2
            if q < .02: z = .02 + math.copysign(lidr[2] * math.sqrt(max(0, .98 - ((x - s * .083) / lidr[0]) ** 2)), z - .02); q = .02
            ln.append((x, -.142 - lidr[1] * math.sqrt(q) - .001, z))
        wire(ln, .0042 if fem else .003, dark, H, taper=lambda t: .55 + .9 * math.sin(math.pi * t) ** .5 * .5)
        if fem:
            out = ln[-1] if s > 0 else ln[0]; ox = s
            for k, (dx, dz) in enumerate([(.02, .012), (.016, .02)]): wire([(out[0] - ox * k * .012, out[1], out[2] + k * .006), (out[0] - ox * k * .012 + ox * dx * .6, out[1] - .008, out[2] + dz * .55 + k * .006), (out[0] - ox * k * .012 + ox * dx, out[1] - .008, out[2] + dz + k * .006)], .003, dark, H, taper=lambda t: 1 - .85 * t, n=5)
        bm = hair_mat(c['hair'] if c.get('hair') and not c.get('beard') == 2 else '#f0eeec' if c.get('old') else '#241612')
        bz = .115 + (min(blift, .016) if fem or c.get('cap') else blift); pts = []
        for t in np.linspace(-1, 1, 7):
            x = s * (.083 + t * .052); z = bz + .012 * (1 - t * t) + btilt * t * .045; pts.append((x, front(x, min(z, .15)) - .003, z))
        wire(pts, .0118 if not fem else .0068, bm, H, taper=lambda t, s=s: .45 + .75 * math.sin(math.pi * min(1, max(0, (1 - t if s < 0 else t) * .85 + .12))))
    lip = plain('#8a3a35', .5)
    if mouth in ('smile', 'laugh', 'o'):
        ball((0, -.092, -.13), (.088, .062, .07), plain('#4a0f14', .6), H)
        ball((0, -.115, -.158 if mouth == 'smile' else -.17), (.042, .058, .016), plain('#d9606a', .35, .3), H)
        if mouth != 'o':
            tw = .056; mesh('teeth', lambda p: smax(smax(np.abs(np.sqrt(p[..., 0] ** 2 + (p[..., 1] + .06) ** 2 * 1.0) - .098) - .006, np.abs(p[..., 2] + .117 - 2.4 * p[..., 0] ** 2) - .011, .006), np.maximum(np.abs(p[..., 0]) - tw, p[..., 1] + .1), .006), (-.09, -.2, -.15), (.09, -.08, -.08), .0025, plain('#fbf8f2', .2, .5), H)
    else:
        f = {'sad': lambda t: -.148 - .018 * t * t, 'mad': lambda t: -.14 - .014 * t * t, 'calm': lambda t: -.142 + .016 * t * t}[mouth]; w = .05 if mouth != 'calm' else .046
        pts = [(t * w, front(t * w, f(t)) + .0005, f(t)) for t in np.linspace(-1, 1, 9)]; wire(pts, .0042, lip, H, taper=lambda t: .35 + .75 * math.sin(math.pi * t))
    if pose == 'sad':
        tear = plain('#bfe6ff', .03, 1); tear.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .5
        for s in (-1, 1): x, z = s * .1, -.082; mesh('tear', lambda p, x=x, z=z: smin(ell(p, (x, front(x, z) - .002, z), (.0115, .008, .014)), cone(p, (x, front(x, z), z), (x - s * .002, front(x, z + .03), z + .03), .008, .002), .008), (x - .03, front(x, z) - .04, z - .03), (x + .03, front(x, z) + .04, z + .05), .0016, tear, H)
    if c.get('glasses'):
        g = plain('#c79a3a', .25, 0, 1); gy = -.236
        for s in (-1, 1):
            wire([(s * .086 + math.cos(a) * .072, gy + abs(math.cos(a)) * (.012 if math.cos(a) * s > 0 else 0), .012 + math.sin(a) * .066) for a in np.linspace(0, 2 * math.pi, 25)], .0042, g, H, n=3)
            if not fem: wire([(s * .158, gy + .012, .02), (s * .2, -.12, .025), (s * .215, .0, .02)], .004, g, H)
        wire([(-.016, gy, .022), (0, gy - .004, .03), (.016, gy, .022)], .004, g, H)
    # ---- hair, scarf, beard, caps
    if fem:
        sc = cloth(c['scarf'], 300, .1)
        def scarf(p):
            x, y, z = p[..., 0], p[..., 1], p[..., 2]
            d = smin(ell(p, (0, .03, .045), (.246, .242, .246)), ell(p, (0, -.012, -.09), (.212, .215, .165)), .08)
            hole = np.maximum((np.sqrt((x / (.148 - .02 * np.clip(-z / .2, 0, 1))) ** 2 + ((z + .018) / .178) ** 2) - 1) * .15, y + .02)
            d = smax(d, -hole, .02);
            rim = np.sqrt((x / .158) ** 2 + ((z + .018) / .19) ** 2)
            for k, (a, w) in enumerate([(1.09, .05), (1.26, .06), (1.46, .07)]): d = d - .0065 * np.exp(-((rim - a - .03 * np.sin(3 * np.arctan2(z, x) + k * 2)) / w) ** 2) * (y < .1)
            neck = smax(ell(p, (0, .015, -.27), (.19, .165, .105)), -(z + .4), .02); d = smin(d, neck, .05)
            for k in range(6):
                q = k * .026
                d = smin(d, tube(p, [(-.19 + k * .006, -.05 - k * .004, -.09 - q), (-.1, -.165 - k * .004, -.2 - q * .75), (.03, -.185 - k * .003, -.235 - q * .75), (.15, -.12, -.2 - q * .85), (.2, .0, -.13 - q)], .013, .012), .022)
            if pose in ('think', 'read', 'run'): return d
            tail = smax(tube(p, [(.1, -.13, -.27), (.12, -.17, -.36), (.125, -.165, -.47), (.13, -.16, -.56)], .035, .05) + .006 * np.sin(x * 190), z * -1 - .575, .01); d = smin(d, tail, .03)
            return d
        mesh('scarf', scarf, (-.28, -.27, -.62), (.28, .3, .32), .0045, sc, H)
    else:
        hm = hair_mat(c['hair'])
        if c.get('cap'):
            cm = cloth(c['cap'], 200, .25)
            mesh('cap', lambda p: smax(smax(ell(p, (0, .02, .03), (.225, .225, .3)), .148 + .02 * (-p[..., 1]) - p[..., 2], .012), p[..., 2] - .285, .03), (-.26, -.26, .08), (.26, .28, .33), .005, cm, H)
            mesh('hair', lambda p: smax(smax(ell(p, (0, .025, .03), (.217, .214, .22)), np.maximum(-.1 - p[..., 2], p[..., 2] - .13), .02), .012 - p[..., 1] - .25 * (p[..., 2] - .03), .02), (-.26, -.1, -.15), (.26, .28, .2), .005, hm, H)
        else:
            rng = np.random.RandomState(4); L = []
            if tiny:
                for k in range(16): a = k / 16 * 2 * math.pi; L.append(([(.0, .04, .255), (math.cos(a) * .11, .03 + math.sin(a) * .11, .225), (math.cos(a) * .19, .02 + math.sin(a) * .185, .14)], .03, .012))
                L.append(([(0, .02, .25), (.02, -.02, .3), (.05, -.05, .3)], .022, .004)); L.append(([(0, .03, .25), (-.02, .02, .3), (-.045, 0, .315)], .018, .004))
            else:
                for k in range(26): # sides and back
                    a = math.pi * (-.12 + 1.24 * k / 25); e = -.02 if math.sin(a) < .5 else -.1; ca, sa = math.cos(a), math.sin(a)
                    L.append(([(.02 + ca * .03, .06 + sa * .02, .262), (ca * .15, .03 + sa * .15, .225), (ca * .207, .02 + sa * .2, .1), (ca * .2, .015 + sa * .2, e + rng.rand() * .02)], .035, .014))
                for k in range(11): # front, swept to one side
                    t = k / 10; x = -.17 + t * .31
                    L.append(([(.07 - t * .05, .05, .262), (x * .75 + .02, -.09, .272 - abs(x) * .3), (x + .015, -.172 + abs(x) * .32, .215 - abs(x) * .32), (x - .05, -.198 + abs(x - .05) * .5, .15 - abs(x) * .22 + rng.rand() * .012)], .034, .008))
                for k in range(6): t = k / 5; L.append(([(.09, .06, .25), (.04 - t * .1, -.02 - .02 * t, .272), (-.06 - t * .06, -.09 + t * .07, .25 - t * .04), (-.13 - t * .035, -.1 + t * .1, .18)], .034, .006))
            def hair(p):
                d = smax(ell(p, (0, .022, .04), (.219, .217, .221)), np.where(p[..., 1] < -.1, .155, np.where(p[..., 1] < .0, .03, -.09)) - p[..., 2], .02)
                for pts, r0, r1 in L: d = smin(d, tube(p, pts, r0, r1, n=4), .009)
                return d
            mesh('hair', hair, (-.29, -.29, -.15), (.29, .3, .36), .0048, hm, H)
        if c.get('beard'):
            long = c['beard'] == 2
            def beard(p):
                x, y, z = p[..., 0], p[..., 1], p[..., 2]
                shell = head_field(p) - (.017 if not long else .02) * np.clip((.03 - z) / .1, .25, 1); line = -.112 + 1.7 * np.sqrt(np.maximum(0, np.abs(x) - .115) ** 2 + .0003)
                d = smax(shell, z - line, .02); d = smax(d, y + .015, .02)
                if long:
                    for k in range(9): t = (k - 4) / 4; d = smin(d, tube(p, [(t * .13, -.13 - .05 * (1 - t * t), -.14), (t * .11, -.18 - .03 * (1 - t * t), -.24), (t * .05, -.17, -.36 + abs(t) * .08)], .042, .012), .014)
                    d = smin(d, ell(p, (0, -.14, -.22), (.12, .07, .1)), .03)
                d = smax(d, -np.maximum((np.sqrt((x / .062) ** 2 + ((z + .135) / .042) ** 2) - 1) * .042, y + .1), .012)
                for s in (-1, 1): d = smin(d, tube(p, [(s * .006, -.225, -.083), (s * .035, -.226, -.088), (s * .072, -.2, -.108)], .013 if not long else .017, .005), .006)
                return d
            mesh('beard', beard, (-.24, -.29, -.42), (.24, .05, .1), .0045, hm, H)
    if c.get('crown'):
        gd = plain('#f2bd3a', .22, .4, .85); cz = .235 if fem else .25; R0 = .15
        mesh('crown', lambda p: smax(np.abs(np.sqrt(p[..., 0] ** 2 + (p[..., 1] - .02) ** 2) - R0 - (p[..., 2] - cz) * .12) - .008, np.maximum(cz - .03 - p[..., 2], p[..., 2] - cz - .035 - .06 * np.abs(np.cos(np.arctan2(p[..., 1] - .02, p[..., 0]) * 3.5 + .0 + math.pi / 4)) ** 1.0), .006), (-.2, -.18, cz - .05), (.2, .22, cz + .12), .0036, gd, H)
        for k in range(7):
            a = (k * math.pi - math.pi / 4) / 3.5; r = R0 + .012; ball((r * math.cos(a), .02 + r * math.sin(a), cz + .098), .0125, plain('#fff6e0', .15, 1), H)
        for k in range(9): a = k / 9 * 2 * math.pi - math.pi / 2; ball(((R0 + .006) * math.cos(a), .02 + (R0 + .006) * math.sin(a), cz), (.013, .013, .015), plain(['#c9322f', '#3d7fd0'][k % 2], .1, 1), H)
    if c.get('helmet'):
        gl = plain('#eaf6ff', .02); gb = gl.node_tree.nodes['Principled BSDF']; gb.inputs['Alpha'].default_value = .05; gb.inputs['Specular IOR Level'].default_value = 1; gb.inputs['Coat Weight'].default_value = 1
        ball((0, .02, .03), .335, gl, H); rg = plain('#dfe3ec', .35, .3)
        wire([(math.cos(a) * .2, .02 + math.sin(a) * .2, -.25) for a in np.linspace(0, 2 * math.pi, 25)], .034, rg, H, n=3)
    # ---- body
    dm = cloth(c['dress'], print_c=c.get('print')); lm = cloth(c['legs']); sm = plain(c['shoe'], .35, .4); gm = plain(c['gold'], .35, 0, .6 if c['gold'] in ('#f1c860', '#f8c93c') else 0)
    lng = style in ('kurta', 'doctor') and name != 'x'; hem = (.21 if fem else .33) if lng else .43
    if sit: hem = .36
    prof = np.array([[.2, .205 if fem else .185], [.33, .19 if fem else .172], [.45, .163], [.58, .138], [.7, .137], [.79, .128], [.835, .095], [.87, .062], [.9, .05]] if lng else [[.2, .15], [.42, .15], [.5, .146], [.6, .138], [.7, .137], [.79, .128], [.835, .095], [.87, .062], [.9, .05]], F)
    down = lambda s: ([s * .118, .0, .79], [s * .185, .015, .6], [s * .205, -.045, .43], (0, 0, -1), .5)
    A = {
        'happy': [down(-1), down(1)], 'sad': [([-.118, 0, .79], [-.17, -.02, .6], [-.13, -.1, .43], (.2, -.1, -1), .5), ([.118, 0, .79], [.17, -.02, .6], [.13, -.1, .43], (-.2, -.1, -1), .5)],
        'wave': [down(-1), ([.118, 0, .79], [.26, -.03, .72], [.33, -.07, .93], (.15, -.05, 1), .08)],
        'wow': [([s * .118, 0, .79], [s * .24, -.05, .7], [s * .27, -.1, .9], (s * .25, -.05, 1), .08) for s in (-1, 1)],
        'angry': [([s * .118, 0, .79], [s * .285, .04, .65], [s * .165, -.075, .53], (-s * .7, -.35, -.5), .75) for s in (-1, 1)],
        'read': [([s * .118, 0, .79], [s * .2, -.05, .62], [s * .115, -.2, .6], (-s * .35, -.5, .4), .6) for s in (-1, 1)],
        'run': [([-.118, 0, .79], [-.2, .12, .66], [-.22, .02, .54], (-.1, -.8, .3), .9), ([.118, 0, .79], [.2, -.1, .68], [.16, -.2, .8], (-.2, -.3, 1), .9)],
        'think': [([-.118, 0, .79], [-.19, -.06, .6], [.02, -.15, .59], (1, -.1, .1), .7), ([.118, 0, .79], [.19, -.1, .62], [.085, -.185, .8], (-.35, -.12, 1), .82)],
    }[pose]
    LG = {'run': [((-.07, 0, .42), (-.075, -.16, .33), (-.075, -.12, .12), -.35), ((.07, 0, .42), (.075, .05, .24), (.08, .24, .22), 1.15)],
          'read': [((-.08, 0, .42), (-.24, -.17, .4), (.04, -.25, .37), 0), ((.08, 0, .42), (.24, -.19, .4), (-.04, -.29, .39), 0)]}.get(pose, [((s * .075, 0, .42), (s * .078, -.012, .24), (s * .08, 0, .075), 0) for s in (-1, 1)])
    def torso(p, off=0.):
        x, y, z = p[..., 0], p[..., 1] / .8, p[..., 2]; r = np.interp(z, prof[:, 0], prof[:, 1]); th = np.arctan2(y, x); f = np.clip((.66 - z) / .4, 0, 1) ** 1.3
        if sit: r = r + np.clip((.47 - z) / .12, 0, 1) * .05
        r = r * (1 + f * ((.05 if lng else .022) * np.sin(6 * th + 1.1 + z * 3) + .03 * f * np.sin(11 * th + 2 + z * 5))) + .004 * np.sin(z * 55 + 3 * th) * np.exp(-((z - .6) / .07) ** 2)
        return (np.sqrt(x * x + y * y) - r - off) * .8
    def sleeves(p):
        d = None
        for sh, el, wr, _, _ in A:
            a = cone(p, sh, el, .057, .047, .0032, 26); b = cone(p, el, wr, .047, .047 if fem or lng else .04, .0036, 30); a = smin(a, b, .02); a = smax(a, np.maximum(0, 0) + ((p - np.array(wr, F)) @ (lambda v: v / np.linalg.norm(v))(np.array(wr, F) - np.array(el, F))) - .002, .008)
            d = a if d is None else np.minimum(d, a)
        return d
    def dress(p):
        d = smax(torso(p), hem - p[..., 2], .008); d = smax(d, -np.maximum(torso(p, -.012), p[..., 2] - .46), .004) if not sit else d
        return smin(d, sleeves(p), .028)
    ext = .42
    mesh('dress', dress, (-ext, -.3, .16), (ext, .28, .96), .0052, dm, Bd)
    def legs(p):
        d = None
        for hp, kn, an, _ in LG:
            a = smin(cone(p, hp, kn, .078, .064, .002, 14), cone(p, kn, an, .064, .046 if lng else .05, .0035, 32), .02); d = a if d is None else smin(d, a, .012)
        return d
    mesh('legs', legs, (-.4, -.4, .03), (.4, .36, .5), .0055, lm, Bd)
    for hp, kn, an, bend in LG:
        s = 1 if an[0] > 0 else -1; a = np.array(an, F)
        fd = np.array((s * .12, -1, 0) if not sit else (-.75 * (1 if hp[0] > 0 else -1), -.6, .05), F); fd /= np.linalg.norm(fd)
        if bend: fd = np.array((0, -math.cos(bend), -math.sin(bend) if bend > 0 else .35), F)
        base = a + np.array((0, 0, -.035), F)
        mesh('shoe', lambda p: smin(smin(ell(p, base + fd * .015, (.047, .055, .042)), ell(p, base + fd * .075 + np.array((0, 0, -.004), F), (.05, .06, .036)), .03), cone(p, base, a + np.array((0, 0, .0), F), .044, .045), .02) if bend or sit else smax(smin(ell(p, base + fd * .02, (.05, .066, .05)), ell(p, base + fd * .08 + np.array((0, 0, -.008), F), (.053, .062, .038)), .03), .004 - p[..., 2], .008), a - .16, a + np.array((.16, .16, .1), F), .0045, sm, Bd)
    # hands
    for i, (sh, el, wr, hd, curl) in enumerate(A):
        s = -1 if i == 0 else 1; w = np.array(wr, F); d = np.array(hd, F); d /= np.linalg.norm(d)
        pn = np.array((0, -1, 0), F) if abs(d[1]) < .7 else np.array((0, 0, 1), F)   # the palm looks this way
        if pose in ('happy', 'wave', 'run', 'sad') and d[2] < -.3: pn = np.array((-s, -.25, 0), F)
        if pose == 'read': pn = np.array((0, .3, 1), F)
        pn = pn - d * (pn @ d); pn /= np.linalg.norm(pn); sd = np.cross(d, pn); th = -1 if (sd @ np.array((-s, 0, 0), F)) < 0 else 1
        if pose in ('happy', 'sad', 'run') : th = 1 if (sd @ np.array((0, -1, 0), F)) > 0 else -1
        def hand(p, w=w, d=d, pn=pn, sd=sd, th=th, curl=curl):
            q = p - w; l = np.stack([q @ sd, q @ d, q @ pn], -1)
            o = smin(ell(l, (0, .043, 0), (.034, .036, .019)), cone(l, (0, -.02, 0), (0, .03, 0), .025, .024), .015)
            for k in range(4):
                u = (k - 1.5); cu = curl; ln = [.032, .036, .034, .027][k if th < 0 else 3 - k]
                if pose == 'think' and i == 1 and ((k == 3) if th > 0 else (k == 0)): cu = .05
                b = (u * .0175, .068 - abs(u) * .004, 0); m = (u * .0195, b[1] + ln * math.cos(cu * 1.2), ln * math.sin(cu * 1.2)); e = (u * .02, m[1] + ln * .8 * math.cos(cu * 2.6), m[2] + ln * .8 * math.sin(cu * 2.6))
                o = smin(o, np.minimum(cone(l, b, m, .0115, .0105), cone(l, m, e, .0105, .0088)), .006)
            t0 = (th * .026, .022, .004); t1 = (th * (.052 - .015 * curl), .046, .012 + .012 * curl); t2 = (th * (.058 - .028 * curl), .073, .014 + .02 * curl)
            return smin(o, np.minimum(cone(l, t0, t1, .0125, .0115), cone(l, t1, t2, .0115, .0095)), .009)
        mesh('hand', hand, w - .15, w + .15, .0036, sk2, Bd)
        cu = w - (lambda v: v / np.linalg.norm(v))(np.array(wr, F) - np.array(el, F)) * .006; v = (np.array(wr, F) - np.array(el, F)); v /= np.linalg.norm(v); a1 = np.cross(v, (0, 0, 1) if abs(v[2]) < .9 else (1, 0, 0)); a1 /= np.linalg.norm(a1); a2 = np.cross(v, a1)
        wire([cu + (a1 * math.cos(t) + a2 * math.sin(t)) * (.049 if fem or lng else .042) for t in np.linspace(0, 2 * math.pi, 17)], .0058, gm, Bd, n=3)
    yb = np.arange(-.3, 0, .002, F)
    def chest(x, z): p = np.stack([np.full_like(yb, x), yb, np.full_like(yb, z)], -1); i = np.argmax(torso(p) < 0); return float(yb[i])
    if style == 'kurta':
        if not fem:
            tr = cloth(c['gold'] if c['gold'] != '#ffffff' else '#5f93bd', 200, .3)
            wire([(0, chest(0, z) - .001, z) for z in np.linspace(.85, .66, 9)], .011, tr, Bd, n=2)
            wire([(math.cos(a) * .07, math.sin(a) * .064 + .008, .878) for a in np.linspace(0, 2 * math.pi, 17)], .0135, tr, Bd, n=3)
            for z in (.82, .77, .72): ball((0, chest(0, z) - .012, z), .0085, plain('#fffaf0', .2, 1), Bd)
        n = 46
        if not sit:
            rr = []
            for k in range(n):
                a = k / n * 2 * math.pi; u = np.linspace(.1, .3, 90, dtype=F); p = np.stack([u * math.cos(a), u * math.sin(a) * .8, np.full_like(u, hem + .022)], -1); r = u[np.argmax(torso(p) > 0)]; rr.append((r * math.cos(a), r * math.sin(a) * .8, hem + .022))
                if k % 1 == 0 and c['gold'] == '#f1c860': ball((r * math.cos(a) * 1.005, r * math.sin(a) * .8 * 1.005, hem + .045), .0055, gm, Bd)
            wire(rr + [rr[0]], .006, gm, Bd, n=2)
    if c.get('vest'):
        vm = cloth(c['vest'], 220, .2)
        def vest(p):
            z = p[..., 2]; d = np.maximum(torso(p, .014), -torso(p, .001)); d = smax(d, .47 - z, .008); d = smax(d, z - .85, .01); d = smax(d, .03 + np.maximum(0, z - .7) * .28 - np.abs(p[..., 0]) - (p[..., 1] > 0) * 1., .008)
            for q in A: d = smax(d, -cone(p, q[0], q[1], .068, .056), .008)
            return d
        mesh('vest', vest, (-.26, -.24, .42), (.26, .24, .9), .0045, vm, Bd)
    if style in ('shirt', 'hero', 'doctor'):
        wire([(math.cos(a) * .06, math.sin(a) * .05, .872) for a in np.linspace(0, 2 * math.pi, 17)], .013, cloth('#ffffff' if style != 'doctor' else '#8fc0de'), Bd, n=3)
    if style == 'hero':
        cm = cloth('#c9322f')
        def cape(p):
            z = p[..., 2]; t = np.clip((.86 - z) / .7, 0, 1); w = .1 + t * .17; yy = .075 + t * .13 + .016 * t * np.sin(p[..., 0] * 42) + t * t * (.12 if pose == 'run' else 0)
            d = smax(smax(np.abs(p[..., 1] - yy) - .007, np.abs(p[..., 0]) - w, .01), np.maximum(z - .865, .14 - z), .01); return smax(d, .4 - z, .01) if sit else d
        mesh('cape', cape, (-.34, 0, .1), (.34, .4, .92), .005, cm, Bd)
        wire([(-.1, .07, .86), (-.085, -.04, .865), (0, -.075, .84), (.085, -.04, .865), (.1, .07, .86)], .014, cm, Bd)
        def star(p):
            a = np.arctan2(p[..., 0], p[..., 2] - .7); r = np.sqrt(p[..., 0] ** 2 + (p[..., 2] - .7) ** 2); u = np.abs((a / (2 * np.pi / 5) + .5) % 1 - .5) * 2; rad = .058 * (1 - u) + .027 * u; return np.maximum((r - rad) * .8, np.maximum(torso(p, .01), -torso(p, -.005)))
        mesh('star', star, (-.08, -.2, .62), (.08, 0, .78), .0028, plain('#f8c93c', .4, .2), Bd)
        wire([(math.cos(a) * .152, math.sin(a) * .122, .47) for a in np.linspace(0, 2 * math.pi, 25)], .014, plain('#f8c93c', .4), Bd, n=3)
    if style == 'space':
        wire([(math.cos(a) * .152, math.sin(a) * .122, .47) for a in np.linspace(0, 2 * math.pi, 25)], .013, gm, Bd, n=3)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, chest(0, .67) - .012, .67)); o = bpy.context.object; o.scale = (.12, .04, .085); o.data.materials.append(plain('#8fa9d6', .35, .3)); o.parent = Bd; m = o.modifiers.new('b', 'BEVEL'); m.width = .18; m.segments = 5
        for k, q in enumerate(('#e2504c', '#f8c93c', '#4caf6d')): ball((-.034 + k * .034, chest(0, .67) - .034, .685), .0105, plain(q, .2, 1), Bd)
    if style == 'doctor':
        st = plain('#333c48', .3, .3); wire([(-.06, .0, .885), (-.075, chest(-.075, .8) - .006, .8), (-.03, chest(-.03, .68) - .008, .68), (0, chest(0, .64) - .008, .64)], .007, st, Bd); wire([(.06, .0, .885), (.075, chest(.075, .8) - .006, .8), (.03, chest(.03, .68) - .008, .68), (0, chest(0, .64) - .008, .64)], .007, st, Bd)
        ball((0, chest(0, .62) - .008, .615), (.022, .009, .022), plain('#c3ccd6', .2, 0, 1), Bd); wire([(0, chest(0, z) - .003, z) for z in np.linspace(.6, hem + .02, 8)], .0035, plain('#cfd8e0'), Bd)
    if style == 'shirt' and c['age'] == 'kid':
        for z in (.63, .58): pass
    if sit: # an open book
        bz, by = .66, -.3; cov = plain('#b8323f', .5); pg = plain('#fdf8ec', .7)
        for s in (-1, 1):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .075, by, bz)); o = bpy.context.object; o.scale = (.155, .012, .2); o.rotation_euler = (-.45, 0, s * .32); o.data.materials.append(cov); o.parent = Bd; m = o.modifiers.new('b', 'BEVEL'); m.width = .004
            bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .073, by + .014, bz + .006)); o = bpy.context.object; o.scale = (.142, .016, .185); o.rotation_euler = (-.45, 0, s * .32); o.data.materials.append(pg); o.parent = Bd
    # ---- put together
    H.location = (0, -.012 * bs, (.9 * bs) + .235 * hs)
    H.rotation_euler = {'sad': (.2, 0, 0), 'read': (.17, 0, 0), 'think': (0, .1, .12), 'wave': (0, -.08, 0), 'run': (0, .04, 0), 'angry': (.08, 0, 0)}.get(pose, (0, 0, 0))
    root.rotation_euler = (.12 if pose == 'run' else 0, 0, {'run': -.55, 'think': .18, 'read': .12}.get(pose, .14 if name not in ('boy', 'father', 'grandpa') else -.14))
    root.location.z = drop * bs
    return .9 * bs + .5 * hs + drop * bs, sit

def light(kind, loc, energy, size, col):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = energy; d.size = size; d.color = col; o = bpy.data.objects.new('l', d); o.location = loc; bpy.context.collection.objects.link(o)
    v = np.array((0, 0, .8)) - np.array(loc); import mathutils; o.rotation_euler = mathutils.Vector(v).to_track_quat('-Z', 'Y').to_euler()

def render(name, pose, out):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; k = float(os.environ.get('SIZE', 1))
    top, sit = build(name, pose); c0 = C[name]
    s.render.engine = 'CYCLES'; s.cycles.samples = int(os.environ.get('SAMPLES', 72)); s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.93, .95, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .46
    light('key', (-1.9, -2.7, 3.0), 92, 1.5, (1, .95, .88)); light('fill', (2.4, -2.2, 1.5), 30, 2.2, (.9, .93, 1)); light('rim', (1.4, 2.4, 2.8), 120, 1.1, (1, .97, .95)); light('rim2', (-2.0, 2.0, 2.0), 60, 1.0, (.95, .95, 1))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'PERSP'; cam.data.lens = 85
    hgt = top + (.12 if not c0.get('crown') and not c0.get('helmet') else .24) + (.1 if sit else 0); wid = 1.15 if not sit else 1.15; wid *= 1.3 if C[name]['age'] == 'adult' else 1; dist = 6; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 85 * hgt / dist
    mid = (hgt - .1) / 2 - (.05 if sit else 0); cam.location = (0, -dist, mid + .25); import mathutils; cam.rotation_euler = (mathutils.Vector((0, 0, mid + .01)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.resolution_y = int(1000 * k * (hgt / 1.5 if not sit else hgt / 1.5)); s.render.resolution_x = int(s.render.resolution_y * wid / hgt)
    s.render.filepath = os.path.join(out, name + '-' + pose + '.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True)
    for a in sys.argv[2:]:
        n, _, ps = a.partition(':')
        for p in (ps.split(',') if ps else POSES): t = time.time(); render(n, p, out); print('OK', n, p, round(time.time() - t, 1), flush=True)
