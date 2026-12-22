/* 3D story people. Original models by Easy Peasy English, drawn with three.js (MIT). Every girl and woman wears a hijab.
   window.EPSB_PEOPLE3D(options) returns a transparent picture (data URL) or '' when the phone has no 3D support. */
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, Group, SphereGeometry, CapsuleGeometry, LatheGeometry, TorusGeometry, CylinderGeometry, ConeGeometry, TubeGeometry, ExtrudeGeometry, Shape, CatmullRomCurve3, Vector2, Vector3, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, SRGBColorSpace, ACESFilmicToneMapping, NoToneMapping, DoubleSide, Color } from 'three';

const V = (x, y, z) => new Vector3(x, y, z);
const mat = (c, r = .55, o = {}) => new MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...o });
const dark = (c, k = .78) => '#' + new Color(c).multiplyScalar(k).getHexString();

export function buildPerson(o) {
	const g = new Group(), k = o.k, fem = k === 'girl' || k === 'woman' || k === 'grandma', kid = k === 'boy' || k === 'girl', tiny = k === 'toddler', sit = o.p === 'sit';
	const skins = ['#f7cfae', '#e5ad84', '#c78a5f', '#9b6544', '#6f4732'], skC = skins[o.s == null ? 1 : o.s], skin = new MeshPhysicalMaterial({ color: skC, roughness: .48, sheen: .6, sheenRoughness: .5, sheenColor: '#ff9c7a', emissive: skC, emissiveIntensity: .07 });
	let c1 = o.c, fit = o.o; if (fit === 'space') c1 = '#f1f3f8'; if (fit === 'doctor') c1 = '#ffffff';
	const cloth = new MeshPhysicalMaterial({ color: c1, roughness: .82, sheen: .5, sheenRoughness: .6, sheenColor: '#ffffff', side: DoubleSide }), trim = mat(dark(c1), .7), scarf = mat(o.c2, .65, { side: DoubleSide }), gold = mat('#f6c244', .28), white = mat('#ffffff', .6), ink = mat('#2a1d26', .18);
	const hairM = mat(k === 'grandpa' || k === 'grandma' ? '#eeeef2' : (o.h || '#33231f'), .5), shoe = mat('#5b3a2b', .45);
	const legM = mat(fit === 'kurta' ? (c1 === '#f0ebe0' ? '#d8cdb8' : '#f3ede0') : fit === 'space' ? '#dfe3ec' : fit === 'uniform' ? '#4b5566' : '#465275', .7);
	const add = (geo, m, x = 0, y = 0, z = 0, s, r, to = g) => { const a = new Mesh(geo, m); a.position.set(x, y, z); if (s) Array.isArray(s) ? a.scale.set(...s) : a.scale.setScalar(s); if (r) a.rotation.set(...r); a.castShadow = a.receiveShadow = true; to.add(a); return a; };
	const S = new SphereGeometry(1, 40, 28), tube = (pts, r, m, to = g) => add(new TubeGeometry(new CatmullRomCurve3(pts.map(p => V(...p))), 24, r, 10), m, 0, 0, 0, 0, 0, to);

	// legs
	const hip = .62, drop = sit ? -.42 : 0; g.userData.drop = drop;
	for (const d of [-1, 1]) {
		if (sit) { tube([[d * .17, hip, .05], [d * .3, hip - .06, .5], [d * .1, hip - .1, .68]], .135, legM); add(S, shoe, d * -.02 + d * .26, hip - .1, .78, [.13, .11, .17]); }
		else { add(new CapsuleGeometry(.125, .42, 8, 18), legM, d * .17, .34, 0); add(S, shoe, d * .18, .07, .07, [.145, .1, .22]); }
	}
	// body
	const long = ['kurta', 'coat', 'royal', 'doctor'].includes(fit) || fem, hem = sit ? .5 : long ? .4 : .62, wide = sit ? .5 : long ? .44 : .36;
	const pts = [[0, hem], [wide - .02, hem], [wide, hem + .04], [.345, .95], [.3, 1.2], [.2, 1.34], [.1, 1.39], [0, 1.4]].map(p => new Vector2(...p));
	add(new LatheGeometry(new CatmullRomCurve3(pts.map(p => V(p.x, p.y, 0)), false, 'catmullrom', .2).getPoints(40).map(p => new Vector2(Math.max(0, p.x), p.y)), 48), fit === 'uniform' && !fem ? white : cloth, 0, 0, 0, [1, 1, .82]);
	const front = (y) => (.345 - (y - .95) * .16) * .82 + .012; // front surface of the body at height y
	const btn = (y, m, r = .022) => add(S, m, 0, y, front(y), r);
	const belt = (y, r, m, t = .035) => add(new TorusGeometry(r, t, 12, 48), m, 0, y, 0, [1, .82, 1], [Math.PI / 2, 0, 0]);
	if (fit === 'kurta') { add(new CapsuleGeometry(.032, .32, 6, 12), trim, 0, 1.1, front(1.1) - .018, [1, 1, .5], [-.12, 0, 0]); [1.22, 1.12, 1.02].forEach(y => btn(y, white, .02)); }
	if (fit === 'shirt') { belt(.7, .345, mat('#3b2b28', .4), .03); add(new TorusGeometry(.14, .035, 10, 30), white, 0, 1.36, 0, 0, [Math.PI / 2, 0, 0]); }
	if (fit === 'coat') { tube([[0, 1.3, .24], [0, 1, .3], [0, hem + .03, wide * .82]], .018, trim); belt(.86, .365, trim, .035); add(new TorusGeometry(.17, .06, 12, 30), trim, 0, 1.35, 0, 0, [Math.PI / 2, 0, 0]); btn(1.12, gold, .028); btn(1, gold, .028); }
	if (fit === 'uniform') { if (fem) { add(new TorusGeometry(.18, .05, 12, 30), white, 0, 1.35, 0, 0, [Math.PI / 2, 0, 0]); belt(.86, .365, white, .025); } else { const t = add(new ConeGeometry(.07, .4, 4), mat(c1, .6), 0, 1.05, front(1.05) + .01, [1, -1, .4], [-.12, 0, 0]); t.rotation.x = -.14; add(S, mat(c1, .6), 0, 1.27, .245, .05); add(new TorusGeometry(.15, .04, 10, 30), white, 0, 1.36, 0, 0, [Math.PI / 2, 0, 0]); } }
	if (fit === 'cape' || fit === 'royal') { const cp = [[.2, 1.33], [.36, 1.05], [.47, .6], [.52, .28]].map(p => new Vector2(...p)); add(new LatheGeometry(cp, 40, Math.PI * .56, Math.PI * .88), fit === 'cape' ? scarf : mat('#a8283f', .7, { side: DoubleSide }), 0, 0, -.02); }
	if (fit === 'cape') { const st = new Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .058 : .13; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } add(new ExtrudeGeometry(st, { depth: .03, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }), gold, 0, fem ? .97 : 1.07, front(fem ? .97 : 1.07) - .01, 0, [-.12, 0, 0]); belt(.72, .35, gold, .03); }
	if (fit === 'royal') { belt(.86, .365, gold, .045); belt(hem + .04, wide, gold, .035); [1.2, 1.1, 1].forEach(y => btn(y, gold, .03)); add(new TorusGeometry(.2, .07, 12, 30), white, 0, 1.33, 0, 0, [Math.PI / 2, 0, 0]); }
	if (fit === 'space') { add(new CapsuleGeometry(.09, .16, 8, 16), mat('#8fa9d6', .35), 0, 1.05, front(1.05) - .01, [1, 1, .5], [0, 0, Math.PI / 2]); add(S, mat('#e2504c', .3), -.07, 1.05, front(1.05) + .04, .025); add(S, gold, .02, 1.05, front(1.05) + .045, .025); belt(.72, .36, mat('#ee8a3c', .5), .035); add(new CapsuleGeometry(.2, .3, 8, 18), mat('#c9d0de', .5), 0, 1.02, -.32, [1, 1, .6]); }
	if (fit === 'doctor') { tube([[-.13, 1.36, .12], [-.12, 1.15, .27], [0, 1.04, .32], [.12, 1.15, .27], [.13, 1.36, .12]], .017, mat('#3d4654', .3)); add(new CylinderGeometry(.045, .045, .03, 24), mat('#9aa6b5', .25), 0, 1.02, .335, 0, [Math.PI / 2, 0, 0]); add(new TorusGeometry(.13, .03, 10, 30), mat('#7fb9d8', .6), 0, 1.36, 0, 0, [Math.PI / 2, 0, 0]); }
	// arms
	const sleeve = fit === 'uniform' && !fem ? white : cloth;
	const arm = (d, elbow, hand) => { tube([[d * .2, 1.27, 0], elbow, hand], .08, sleeve); add(S, sleeve, d * .22, 1.24, 0, [.105, .1, .1]); const h = V(...hand), e = V(...elbow), n = h.clone().sub(e).normalize().multiplyScalar(.07); hand3(h, n.normalize(), d); };
	const Y = V(0, 1, 0), hand3 = (h, n, d) => { const G = new Group(); G.position.copy(h); G.quaternion.setFromUnitVectors(Y, n); g.add(G); add(new TorusGeometry(.082, .022, 10, 28), trim, 0, .0, 0, 0, [Math.PI / 2, 0, 0], G); add(S, skin, 0, .09, 0, [.075, .085, .05], 0, G); const open = o.p === 'wave' || o.p === 'up' || o.p === 'point'; [-1.5, -.5, .5, 1.5].forEach(i => { if (o.p === 'point' && d > 0 && i !== -d * 1.5 * 1 && i !== 1.5) return; add(new CapsuleGeometry(.019, open ? .07 : .045, 6, 10), skin, i * .034, .175, open ? 0 : .02, 0, [open ? 0 : .5, 0, i * -.09], G); }); add(new CapsuleGeometry(.021, .05, 6, 10), skin, -d * .078, .1, .02, 0, [0, 0, d * .75], G); };
	const down = d => arm(d, [d * .4, 1, .04], [d * .47, .74, .1]);
	if (o.p === 'up') [-1, 1].forEach(d => arm(d, [d * .5, 1.3, .06], [d * .66, 1.62, .1]));
	else if (o.p === 'wave') { down(-1); arm(1, [.5, 1.2, .08], [.7, 1.58, .14]); }
	else if (o.p === 'point') { down(-1); arm(1, [.4, 1.18, .12], [.6, 1.24, .24]); }
	else if (o.p === 'hips') [-1, 1].forEach(d => arm(d, [d * .56, .98, .03], [d * .36, .8, .16]));
	else if (sit) [-1, 1].forEach(d => arm(d, [d * .4, .95, .14], [d * .26, .72, .42])); else { down(-1); down(1); }

	// head
	const H = new Group(); H.position.y = 1.82; g.add(H);
	const h = (geo, m, x, y, z, s, r) => add(geo, m, x, y, z, s, r, H);
	add(new CylinderGeometry(.1, .11, .2, 20), skin, 0, 1.4, 0);
	h(S, skin, 0, 0, 0, [.46, .46, .45]);
	const zf = (x, y) => .45 * Math.sqrt(Math.max(.05, 1 - (x / .46) ** 2 - (y / .46) ** 2)); // face surface
	if (fem) {
		h(S, scarf, 0, .05, -.085, [.545, .535, .5]);
		// soft edge of the scarf around the face
		const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const x = Math.cos(a) * .405, y = Math.sin(a) * .4 - .015; ring.push([x, y, zf(x, y) - .005]); }
		tube(ring, .058, scarf, H);
		add(new LatheGeometry([[.06, 1.5], [.3, 1.48], [.4, 1.36], [.43, 1.2], [.42, 1.12], [.39, 1.11]].map(p => new Vector2(...p)), 48), scarf, 0, 0, 0, [1, 1, .92]);
		tube([[-.3, 1.46, .26], [0, 1.33, .4], [.3, 1.4, .27]], .035, mat(dark(o.c2, .86), .65));
		if (k === 'grandma') { [-1, 1].forEach(d => h(new TorusGeometry(.128, .013, 10, 36), gold, d * .172, .035, .49, 0, [0, d * .3, 0])); tube([[-.055, .05, .5], [0, .06, .505], [.055, .05, .5]], .012, gold, H); }
	} else {
		[-1, 1].forEach(d => h(S, skin, d * .475, -.03, 0, [.075, .1, .065]));
		if (k === 'grandpa') {
			h(new CylinderGeometry(.4, .455, .22, 48), white, 0, .34, -.02); h(S, white, 0, .43, -.02, [.4, .1, .4]);
			h(S, hairM, 0, -.36, .13, [.38, .3, .33]); h(S, hairM, 0, -.58, .2, [.23, .28, .2]); for (let i = -3; i < 4; i++) h(S, hairM, i * .1, -.48 - (3 - Math.abs(i)) * .05, .3 - Math.abs(i) * .03, [.07, .2, .08], [.15, 0, i * .12]); [-1, 1].forEach(d => { h(S, hairM, d * .4, -.12, .1, [.06, .2, .14], [0, 0, d * -.1]); h(S, hairM, d * .24, -.25, .27, [.16, .09, .12], [0, 0, d * .5]); }); [-1, 1].forEach(d => h(S, hairM, d * .085, -.135, .425, [.1, .042, .05], [0, 0, d * -.25]));
		} else if (tiny) { h(S, hairM, 0, .13, -.06, [.475, .385, .44]); h(S, hairM, 0, .5, .02, [.07, .12, .07], [0, 0, .3]); h(S, hairM, .07, .49, .03, [.05, .09, .05], [0, 0, -.5]); }
		else {
			h(S, hairM, 0, .1, -.08, [.52, .47, .48]);
			[[-.33, .27, .25, .16, .13, -.95], [-.17, .36, .31, .2, .12, -1.05], [.04, .4, .32, .22, .125, -1.25], [.25, .34, .27, .19, .12, -1.75], [-.2, .47, .08, .24, .12, -1.1], [.12, .5, .08, .26, .12, -1.5]].forEach(q => h(S, hairM, q[0], q[1], q[2], [q[4], q[3], .15], [.3, 0, q[5]])); [-1, 1].forEach(d => { h(S, hairM, d * .44, .1, .08, [.05, .17, .12], [0, 0, d * .08]); h(S, hairM, d * .43, .22, .16, [.07, .14, .1], [.3, 0, d * .3]); });
			if (k === 'man') { h(S, hairM, 0, -.3, .06, [.415, .24, .385]); [-1, 1].forEach(d => { h(S, hairM, d * .4, -.12, .1, [.055, .2, .14], [0, 0, d * -.1]); h(S, hairM, d * .24, -.24, .25, [.15, .1, .13], [0, 0, d * .5]); }); [-1, 1].forEach(d => h(S, hairM, d * .08, -.125, .43, [.095, .034, .04], [0, 0, d * -.2])); }
		}
	}
	// face
	const m = o.m, ey = .04, ex = .168, line = (p, r) => tube(p.map(q => [q[0], q[1], zf(q[0], q[1]) + .012]), r, ink, H);
	[-1, 1].forEach(d => {
		if (m === 'sleepy') { line([[d * ex - .085, ey + .02], [d * ex, ey - .04], [d * ex + .085, ey + .02]], .017); }
		else {
			const big = m === 'wow' || m === 'scared', E = new Group(), sy = big ? .135 : m === 'happy' ? .108 : .118; E.position.set(d * ex, ey, zf(ex, ey) - .045); E.rotation.y = d * .2; H.add(E);
			const e = (geo, mm, x, y, z, sc, r) => add(geo, mm, x, y, z, sc, r, E);
			e(S, mat('#ffffff', .15), 0, 0, 0, [.098, sy, .06]); // white, iris, pupil and two lights
			const lx = -d * .012, ly = m === 'sad' || m === 'cry' ? -.02 : 0, q = big ? .8 : 1;
			e(S, mat('#5a3219', .12), lx, ly, .032, [.068 * q, .08 * q, .036]); e(S, mat('#8a5426', .2), lx, ly - .028 * q, .045, [.044 * q, .036 * q, .026]); e(S, mat('#130a08', .08), lx, ly + .004, .05, [.036 * q, .045 * q, .023]);
			e(S, new MeshBasicMaterial({ color: '#ffffff' }), lx + .024, ly + .034, .07, .0165); e(S, new MeshBasicMaterial({ color: '#ffffff' }), lx - .024, ly - .026, .069, .008);
			const lid = []; for (let i = 0; i <= 12; i++) { const a = .12 + i / 12 * (Math.PI - .24), droop = m === 'sad' || m === 'cry' ? -.03 : 0; lid.push([Math.cos(a) * .1, Math.sin(a) * (sy + .004) + droop * Math.max(0, d * Math.cos(a)), .02 + Math.sin(a) * .018]); }
			tube(lid, .0125, ink, E); if (fem) tube([[d * .094, .03, .02], [d * .125, .062, .012]], .009, ink, E);
			if (m === 'angry') e(S, skin, 0, sy * .98, .012, [.11, .045, .065], [0, 0, d * .28]);
		}
		const by = ey + (m === 'wow' || m === 'scared' ? (fem ? .185 : .215) : .185), t = { angry: [-.055, .035], sad: [.045, -.03], cry: [.05, -.035], scared: [.06, .0], wow: [.045, .04] }[m] || [.012, 0]; // inner, outer end
		tube([[d * (ex - .085), by + t[0]], [d * ex, by + .025 + (t[0] + t[1]) / 2], [d * (ex + .09), by + t[1]]].map(q => [q[0], q[1], zf(q[0], q[1]) + .008]), .021, k === 'grandpa' ? hairM : mat('#33211c', .5), H);
		if (m === 'happy' || m === 'smile' || m === 'wow') h(S, mat('#ee8478', .7, { transparent: true, opacity: .55 }), d * .27, -.1, zf(.27, -.1) - .012, [.065, .045, .02], [0, d * .6, 0]);
		if (m === 'cry') { h(S, mat('#7cc6f0', .1), d * (ex + .03), -.09, zf(ex + .03, -.09) + .015, [.032, .055, .025]); h(S, mat('#7cc6f0', .1), d * (ex + .05), -.21, zf(ex + .05, -.21) + .015, [.026, .042, .02]); }
	});
	h(S, skin, 0, -.075, zf(0, -.075) + .012, [.05, .042, .05]); [-1, 1].forEach(d => h(S, skin, d * .036, -.088, zf(0, -.088) + .0, [.026, .022, .03]));
	const my = -.225;
	if (m === 'happy') { const sh = new Shape(); sh.moveTo(-.12, .02); sh.quadraticCurveTo(0, -.035, .12, .02); sh.quadraticCurveTo(.09, -.12, 0, -.12); sh.quadraticCurveTo(-.09, -.12, -.12, .02); h(new ExtrudeGeometry(sh, { depth: .012, bevelSize: .01, bevelThickness: .008, bevelSegments: 2 }), mat('#8c2b3d', .4), 0, my + .035, zf(0, my) + .0, 0, [.42, 0, 0]); add(new CapsuleGeometry(.013, .13, 6, 12), mat('#ffffff', .25), 0, my + .012, zf(0, my) + .017, [1, 1, .5], [0, 0, Math.PI / 2], H); h(S, mat('#f07f86', .4), 0, my - .06, zf(0, my - .06) + .012, [.05, .022, .016]); }
	else if (m === 'smile') line([[-.1, my + .02], [0, my - .035], [.1, my + .02]], .017); else if (m === 'sad' || m === 'cry') line([[-.09, my - .05], [0, my], [.09, my - .05]], .017);
	else if (m === 'angry') line([[-.09, my - .035], [0, my - .01], [.09, my - .035]], .019); else if (m === 'scared') line([[-.11, my - .02], [-.055, my + .015], [0, my - .02], [.055, my + .015], [.11, my - .02]], .015);
	else if (m === 'wow') h(S, mat('#8c2b3d', .4), 0, my - .03, zf(0, my - .03) - .005, [.055, .075, .03]); else line([[-.05, my], [0, my - .02], [.05, my]], .015);
	if (fit === 'royal') { h(new CylinderGeometry(.33, .3, .13, 40, 1, true), mat('#f6c244', .25, { side: DoubleSide }), 0, .53, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + Math.PI / 2; h(new ConeGeometry(.095, .2, 20), gold, Math.cos(a) * .315, .66, Math.sin(a) * .315); h(S, i % 2 ? mat('#e2504c', .2) : mat('#ffffff', .2), Math.cos(a) * .315, .77, Math.sin(a) * .315, .034); } h(S, mat('#e2504c', .15), 0, .53, .325, [.05, .05, .03]); }
	if (fit === 'space') { h(S, new MeshPhysicalMaterial({ color: '#cfeaff', transparent: true, opacity: .2, roughness: .05, clearcoat: 1 }), 0, .03, 0, .68); add(new TorusGeometry(.33, .07, 14, 40), mat('#dfe3ec', .4), 0, 1.36, 0, 0, [Math.PI / 2, 0, 0]); }
	if (kid || tiny) { H.scale.setScalar(tiny ? 1.05 : .97); H.position.y = tiny ? 1.84 : 1.81; } else { H.scale.setScalar(.86); H.position.y = 1.77; }
	g.position.y = drop;
	const all = new Group(); all.add(g); all.scale.setScalar(tiny ? .7 : kid ? .87 : 1);
	return all;
}
export function lights(s) { s.add(new HemisphereLight('#ffffff', '#d9b8c6', 1.75)); const a = new DirectionalLight('#fff4e4', 2.3); a.position.set(-2.4, 4, 4.5); s.add(a); const b = new DirectionalLight('#dfe4ff', .9); b.position.set(3.5, 2, 2); s.add(b); const c = new DirectionalLight('#ffffff', .9); c.position.set(0, 3, -4); s.add(c); }

let R = null, dead = false, cam, W = 490, Hh = 749; const memo = new Map();
if (typeof window !== 'undefined') window.EPSB_PEOPLE3D = function (o) {
	const key = [o.k, o.m, o.p, o.o, o.s, o.c, o.c2, o.h].join();
	if (memo.has(key)) return memo.get(key);
	if (dead) return '';
	try {
		if (!R) {
			R = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, Hh, false); R.outputColorSpace = SRGBColorSpace; R.toneMapping = NoToneMapping;
			R.domElement.addEventListener('webglcontextlost', () => { R = null; });
			cam = new PerspectiveCamera(17, W / Hh, .1, 50); cam.position.set(0, 1.75, 9.6); cam.lookAt(0, 1.27, 0);
		}
		const s = new Scene(); lights(s); const g = buildPerson(o); g.rotation.y = -.1; s.add(g);
		R.setClearColor(0, 0); R.render(s, cam);
		let u = R.domElement.toDataURL('image/webp', .92); if (u.indexOf('image/webp') < 0) u = R.domElement.toDataURL('image/png');
		s.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); });
		memo.set(key, u); return u;
	} catch (e) { dead = true; return ''; }
};
