/* Easy Peasy Story Book pictures.
   Backgrounds (scenes/, 600 x 600 units, made by tools/storybook/cartoon/places.py) and people3d.js are original 3D art by Easy Peasy English. Characters: cast.js. Stickers are Fluent Emoji 3D (MIT).
   "wide" shows the middle 600 x 450 of a background, "tall" the middle 450 x 600, so nothing important is cut. */
(function () {
'use strict';
var A = window.EPSB_ART = {};
var S = window.EPSB_STICKERS, CFG = document.getElementById('app'), BASE = CFG ? JSON.parse(CFG.getAttribute('data-cfg')).assets : '', KNOWN = {};
S.groups.forEach(function (g) { g[1].forEach(function (i) { KNOWN[i] = 1; }); });
var CAST = {}, WHO = {}; (window.EPSB_CAST || []).forEach(function (c) { WHO[c.id] = c; c.p.forEach(function (p) { CAST[c.id + '-' + p[0]] = p; }); });
var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>'; }
function c(x, y, q, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
function e(x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"/>'; }
function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
function l(d, s, w) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

var B = {
	park: 'Park',
	forest: 'Forest',
	jungle: 'Jungle',
	farm: 'Farm',
	village: 'Village',
	city: 'City',
	street: 'Street',
	market: 'Market',
	school: 'School',
	classroom: 'Classroom',
	room: 'Room',
	kitchen: 'Kitchen',
	hospital: 'Hospital',
	mosque: 'Mosque',
	castle: 'Castle',
	cave: 'Cave',
	river: 'River',
	mountain: 'Mountains',
	desert: 'Desert',
	snow: 'Snow',
	sea: 'Sea And Beach',
	underwater: 'Under The Sea',
	sky: 'In The Sky',
	night: 'Night',
	storm: 'Storm',
	sunrise: 'Sunrise',
	sunset: 'Sunset',
	space: 'Space',
	moon: 'On The Moon',
	stadium: 'Stadium',
	plain: 'Plain Colour'
};
A.bgs = Object.keys(B).map(function (k) { return { id: k, name: B[k] }; });
A.bgUrl = function (id) { return BASE + 'scenes/' + id + '.webp'; };
A.castUrl = function (id) { return BASE + 'cast/' + id + '.webp'; };
A.stUrl = function (id) { return BASE + 'stickers/' + id + '.webp'; };
function pic(u, x, y, w, h) { return '<image href="' + u + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
function sky(f) { return r(-10, -10, 620, 620, f); }

/* ---------- People. Every girl and woman wears a hijab or dupatta. ---------- */
A.kinds = [['boy', 'Boy'], ['girl', 'Girl'], ['man', 'Man'], ['woman', 'Woman'], ['grandpa', 'Grandfather'], ['grandma', 'Grandmother'], ['toddler', 'Little Child']];
A.moods = [['happy', 'Happy'], ['smile', 'Calm'], ['sad', 'Sad'], ['cry', 'Crying'], ['angry', 'Angry'], ['scared', 'Scared'], ['wow', 'Surprised'], ['sleepy', 'Sleepy']];
A.poses = [['stand', 'Standing'], ['wave', 'Waving'], ['up', 'Arms Up'], ['point', 'Pointing'], ['hips', 'Hands On Hips'], ['sit', 'Sitting']];
A.skins = ['#f6d3b3', '#e3b088', '#c68a5e', '#9a6340', '#6e4530'];
A.cloth = ['#5b2a86', '#bc3265', '#2f7f78', '#3f6fb5', '#d08a2c', '#c2453d', '#4c8f57', '#6b7280', '#f0ebe0', '#2b2f45', '#e9a7bd', '#8fc3dc'];
A.outfits = [['kurta', 'Shalwar Kameez'], ['shirt', 'Shirt And Trousers'], ['coat', 'Long Coat'], ['uniform', 'School Uniform'], ['cape', 'Hero Cape'], ['royal', 'Royal Clothes'], ['space', 'Space Suit'], ['doctor', 'Doctor']];
function shade(h) { var n = parseInt(h.slice(1), 16), f = function (v) { return Math.round(v * .8); }; return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f(n >> 8 & 255) << 8) + f(n & 255)).toString(16).slice(1); }
function face(m, y) {
	var ink = '#2b2130', o = '', eye = function (dx) { return c(60 + dx, y, 3.6, ink) + c(61 + dx, y - 1.3, 1.1, '#ffffff'); };
	if (m === 'sleepy') o += l('M47 ' + y + 'q5 4 10 0M63 ' + y + 'q5 4 10 0', ink, 2.4); else if (m === 'happy') o += l('M46 ' + (y + 1) + 'q5 -6 10 0M64 ' + (y + 1) + 'q5 -6 10 0', ink, 2.8); else if (m === 'scared' || m === 'wow') o += c(51, y, 6, '#ffffff') + c(69, y, 6, '#ffffff') + c(51, y, 3, ink) + c(69, y, 3, ink); else o += eye(-9) + eye(9);
	var b = { angry: 'M44 ' + (y - 11) + 'l11 5M76 ' + (y - 11) + 'l-11 5', sad: 'M45 ' + (y - 8) + 'l9 -3M75 ' + (y - 8) + 'l-9 -3', cry: 'M45 ' + (y - 8) + 'l9 -3M75 ' + (y - 8) + 'l-9 -3', scared: 'M44 ' + (y - 11) + 'q6 -5 11 -2M76 ' + (y - 11) + 'q-6 -5 -11 -2', wow: 'M45 ' + (y - 12) + 'q6 -5 11 0M75 ' + (y - 12) + 'q-6 -5 -11 0' }[m] || 'M46 ' + (y - 9) + 'q5 -3 9 0M74 ' + (y - 9) + 'q-5 -3 -9 0';
	o += l(b, ink, 2.2);
	var my = y + 14;
	if (m === 'happy') o += p('M51 ' + (my - 2) + 'h18a9 9 0 0 1 -18 0Z', '#8d2f3c') + r(53, my - 2, 14, 3.4, '#ffffff'); else if (m === 'smile') o += l('M53 ' + my + 'q7 6 14 0', ink, 2.4); else if (m === 'sad' || m === 'cry') o += l('M53 ' + (my + 4) + 'q7 -7 14 0', ink, 2.4); else if (m === 'angry') o += l('M53 ' + (my + 2) + 'h14', ink, 2.6); else if (m === 'scared') o += l('M52 ' + (my + 2) + 'q3 -4 5 0t5 0t5 0', ink, 2.2); else if (m === 'wow') o += e(60, my + 2, 5, 6.5, '#8d2f3c'); else o += l('M56 ' + my + 'q4 3 8 0', ink, 2.2);
	if (m === 'cry') o += p('M46 ' + (y + 6) + 'q-5 9 0 12q5 -3 0 -12Z', '#6fb8e0') + p('M74 ' + (y + 6) + 'q5 9 0 12q-5 -3 0 -12Z', '#6fb8e0');
	if (m === 'happy' || m === 'smile') o += c(43, y + 9, 4, '#e7807a', '.4') + c(77, y + 9, 4, '#e7807a', '.4');
	return o;
}
/* Flat drawing, only for browsers without 3D (WebGL). */
function flat(o) {
	var k = o.k || 'boy', sk = A.skins[o.s == null ? 1 : o.s], c1 = o.c || '#5b2a86', c2 = o.c2 || '#bc3265', d1 = shade(c1), fit = o.o || 'kurta', pose = o.p || 'stand', out = '', fem = k === 'girl' || k === 'woman' || k === 'grandma', sit = pose === 'sit';
	var small = k === 'toddler' ? .74 : (k === 'boy' || k === 'girl') ? .88 : 1, hair = k === 'grandpa' ? '#e9e9ee' : (o.h || '#2f2226');
	if (fit === 'space') { c1 = '#eef0f5'; d1 = '#c9cfdb'; } if (fit === 'doctor') { c1 = '#ffffff'; d1 = '#dfe5ea'; }
	var legs = fit === 'kurta' && c1 !== '#f0ebe0' ? '#f0ebe0' : fit === 'space' ? '#d9dee8' : fit === 'uniform' ? '#4b5566' : fit === 'kurta' ? '#d8d0c0' : '#46506b';
	// behind the body
	if (fit === 'cape') out += p('M42 96Q20 160 26 196H94Q100 160 78 96Z', c2);
	if (fem) out += p('M34 56Q28 116 34 146H86Q92 116 86 56Z', shade(c2));
	// legs
	if (sit) out += r(34, 164, 24, 15, legs, 7) + r(62, 164, 24, 15, legs, 7) + r(22, 166, 16, 14, '#5a3a2c', 6) + r(82, 166, 16, 14, '#5a3a2c', 6);
	else out += r(44, 156, 14, 48, legs, 5) + r(62, 156, 14, 48, legs, 5) + p('M38 210q0 -10 12 -10h8v10Z', '#5a3a2c') + p('M82 210q0 -10 -12 -10h-8v10Z', '#5a3a2c');
	// arms
	var arm = function (path, hx, hy) { return l(path, fit === 'uniform' ? '#ffffff' : c1, 13) + c(hx, hy, 6.5, sk); };
	if (pose === 'up') out += arm('M44 106L24 76', 21, 69) + arm('M76 106L96 76', 99, 69); else if (pose === 'wave') out += arm('M44 106L34 142', 33, 149) + arm('M76 106L98 80', 101, 72); else if (pose === 'point') out += arm('M44 106L34 142', 33, 149) + arm('M76 108L106 104', 114, 103); else if (pose === 'hips') out += arm('M44 106L28 124L42 138', 44, 140) + arm('M76 106L92 124L78 138', 76, 140); else out += arm('M44 106L34 142', 33, 149) + arm('M76 106L86 142', 87, 149);
	// body
	var long = fit === 'kurta' || fit === 'coat' || fit === 'royal' || fit === 'doctor' || fem, b = sit ? 168 : long ? 182 : 162;
	if (fit === 'uniform') out += p('M40 100Q60 90 80 100L' + (fem ? '86 ' + b + 'H34' : '80 ' + b + 'H40') + 'Z', fem ? c1 : '#ffffff') + (fem ? '' : p('M57 98h6l3 26l-6 8l-6 -8Z', c1)) + (fem ? p('M50 97L60 112L70 97Z', '#ffffff') : '');
	else out += p('M40 100Q60 90 80 100L' + (long ? '88 ' + b + 'H32' : '81 ' + b + 'H39') + 'Z', c1);
	if (fit === 'kurta') out += r(58.5, 98, 3, 34, d1) + c(60, 106, 1.6, '#ffffff') + c(60, 115, 1.6, '#ffffff') + c(60, 124, 1.6, '#ffffff');
	if (fit === 'shirt') out += r(39, 150, 42, 6, d1) + p('M52 96L60 106L68 96Z', '#ffffff');
	if (fit === 'coat') out += r(58.5, 98, 3, b - 98, d1) + r(42, 134, 36, 6, d1) + p('M50 95L60 116L70 95Z', '#f0ebe0');
	if (fit === 'cape') out += p('M60 110l6 12l13 1l-10 8l3 13l-12 -7l-12 7l3 -13l-10 -8l13 -1Z', '#ffd66b');
	if (fit === 'royal') out += r(54, 98, 12, b - 98, '#ffd66b') + r(36, 138, 48, 7, '#d9a441');
	if (fit === 'space') out += r(46, 112, 28, 20, '#8fa6c9', 4) + c(53, 122, 3, '#d8504d') + c(62, 122, 3, '#ffd66b') + r(39, 148, 42, 6, '#e08a4a');
	if (fit === 'doctor') out += p('M52 96L60 120L68 96Z', '#8fc3dc') + l('M50 98Q48 122 60 126Q72 122 70 98', '#4b515c', 2.6) + c(60, 128, 3.6, '#8c939c');
	// head
	out += r(54, 84, 12, 14, shade(sk), 5);
	if (fem) out += c(60, 58, 30, c2) + e(60, 62, 21, 22, sk) + p('M36 74Q44 104 60 108Q78 104 84 74Q78 92 60 92Q42 92 36 74Z', c2) + (k === 'grandma' ? p('M41 52Q60 36 79 52Q60 44 41 52Z', '#e9e9ee') : '');
	else {
		out += c(36, 62, 5, sk) + c(84, 62, 5, sk) + c(60, 60, 25, sk);
		if (k === 'grandpa') out += p('M37 60Q38 98 60 98Q82 98 83 60Q80 78 60 76Q40 78 37 60Z', hair) + p('M36 48Q38 28 60 28Q82 28 84 48Z', '#ffffff') + r(35, 44, 50, 6, '#d9dbe3', 3);
		else if (k === 'toddler') out += p('M40 46Q48 32 60 34Q56 26 64 26Q62 32 68 35Q80 40 80 48Q60 40 40 46Z', hair);
		else out += p('M34 60Q30 32 60 30Q90 32 86 60Q82 46 72 44Q56 48 44 44Q36 48 34 60Z', hair);
		if (k === 'man') out += p('M38 66Q40 88 60 88Q80 88 82 66Q78 80 70 74Q60 70 50 74Q42 80 38 66Z', hair);
	}
	out += face(o.m || 'happy', 60);
	if (fit === 'royal') out += p('M40 36L38 14L50 26L60 10L70 26L82 14L80 36Z', '#ffd66b') + c(60, 30, 3.4, '#d8504d');
	if (fit === 'space') out += '<circle cx="60" cy="58" r="37" fill="#bfe6f7" fill-opacity=".22" stroke="#dfe5ee" stroke-width="6"/>';
	return '<g transform="translate(' + (60 - 60 * small) + ' ' + (212 - 212 * small) + ') scale(' + small + ')">' + out + '</g>';
}
var urls = {};
function blobUrl(d) { // short address instead of a long data text, so big books stay light
	if (urls[d]) return urls[d];
	var b = atob(d.slice(d.indexOf(',') + 1)), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
	return (urls[d] = URL.createObjectURL(new Blob([a], { type: d.slice(5, d.indexOf(';')) })));
}
A.person = function (o) {
	var u = window.EPSB_PEOPLE3D ? window.EPSB_PEOPLE3D(o) : '';
	return u ? pic(blobUrl(u), 0, 0, 140, 214) : '<g transform="translate(10 0)">' + flat(o) + '</g>';
};

/* ---------- Scene: { ar, bg, items: [{ t: s|p|b, x, y, w, r, f, ... }] }  x, y = centre in 0..100 of the view ---------- */
A.view = function (ar) { return ar === 'tall' ? [75, 0, 450, 600] : ar === 'square' ? [0, 0, 600, 600] : [0, 75, 600, 450]; };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]; }); }
function wrap(t, n) { var o = [], q = ''; String(t).split(/\s+/).forEach(function (w) { if ((q + ' ' + w).trim().length > n && q) { o.push(q); q = w; } else q = (q + ' ' + w).trim(); }); if (q) o.push(q); return o.slice(0, 6); }
A.itemSize = function (it) { return it.t === 'p' ? [140, 214] : it.t === 'c' ? [CAST[it.id][1] / 3, CAST[it.id][2] / 3] : it.t === 'b' ? (function () { var L = wrap(it.text || '...', 18), m = Math.max.apply(null, L.map(function (x) { return x.length; }).concat([4])); return [m * 10.5 + 34, L.length * 23 + 40]; })() : [32, 32]; };
A.itemBody = function (it) {
	if (it.t === 'p') return A.person(it);
	if (it.t === 'c') { var q = A.itemSize(it); return pic(A.castUrl(it.id), 0, 0, q[0], q[1]); }
	if (it.t === 'b') { var L = wrap(it.text || '...', 18), z = A.itemSize(it), think = it.kind === 'think'; return '<rect x="2" y="2" width="' + (z[0] - 4) + '" height="' + (z[1] - 20) + '" rx="' + (think ? 26 : 16) + '" fill="#ffffff" stroke="#2b2130" stroke-width="2.5"/>' + (think ? c(z[0] * .3, z[1] - 13, 5.5, '#ffffff') + '<circle cx="' + z[0] * .3 + '" cy="' + (z[1] - 13) + '" r="5" fill="#fff" stroke="#2b2130" stroke-width="2"/><circle cx="' + z[0] * .22 + '" cy="' + (z[1] - 4) + '" r="3" fill="#fff" stroke="#2b2130" stroke-width="2"/>' : '<path d="M' + z[0] * .24 + ' ' + (z[1] - 19.5) + 'L' + z[0] * .18 + ' ' + (z[1] - 1) + 'L' + z[0] * .42 + ' ' + (z[1] - 19.5) + '" fill="#ffffff" stroke="#2b2130" stroke-width="2.5" stroke-linejoin="round"/>') + '<g ' + (it.f ? 'transform="translate(' + z[0] + ' 0) scale(-1 1)"' : '') + '>' + L.map(function (x, i) { return '<text x="' + z[0] / 2 + '" y="' + (28 + i * 23) + '" text-anchor="middle" font-family="Nunito, Verdana, sans-serif" font-weight="700" font-size="18" fill="#2b2130">' + esc(x) + '</text>'; }).join('') + '</g>'; }
	return pic(A.stUrl(it.id), 0, 0, 32, 32);
};
/* A character on the ground of a picture; one drawn to the waist stands on the lower edge. x = place from left to right, h = part of the picture height (or nothing). */
A.stand = function (id, x, h, ar) {
	if (!has(CAST, id)) return null; var c = WHO[id.split('-')[0]], z = CAST[id], v = A.view(ar); h = h || c.h;
	return { t: 'c', id: id, x: x, y: Math.round(((c.b ? 100.6 : 95) - h * 50) * 10) / 10, w: Math.round(h * v[3] / z[2] * z[1] / v[2] * 1000) / 10, r: 0, f: 0 };
};
/* The same picture in another shape: everybody keeps their size and stays on the ground. */
A.shape = function (sc, ar) {
	sc = A.clean(sc); if (sc.ar === ar) return sc; var a = A.view(sc.ar), b = A.view(ar); sc.ar = ar;
	sc.items.forEach(function (it) { it.w = Math.round(it.w * a[2] / b[2] * 10) / 10; it.y = Math.round((100 - (100 - it.y) * a[3] / b[3]) * 10) / 10; }); return sc;
};
A.dark = function (sc) { return /^(night|space|moon|storm|cave|underwater)$/.test(sc.bg) || sc.bg === 'plain' && parseInt((sc.col || '#ffffff').slice(1, 3), 16) + 2 * parseInt((sc.col || '#ffffff').slice(3, 5), 16) < 330; };
A.item = function (it, v, i) {
	var z = A.itemSize(it), w = it.w / 100 * v[2], s = w / z[0], x = v[0] + it.x / 100 * v[2], y = v[1] + it.y / 100 * v[3];
	return '<g class="it" data-i="' + i + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (it.r || 0) + ') scale(' + (it.f ? -s : s).toFixed(4) + ' ' + s.toFixed(4) + ') translate(' + (-z[0] / 2) + ' ' + (-z[1] / 2) + ')">' + r(0, 0, z[0], z[1], 'transparent') + A.itemBody(it) + '</g>';
};
/* Shared books come from other people: only known ids, plain numbers and #rrggbb colours reach the drawing. */
var HEX = /^#[0-9a-f]{6}$/i;
function one(list, v, d) { return list.some(function (x) { return x[0] === v; }) ? v : d; }
function num(v, a, b, d) { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }
A.cleanItem = function (i) {
	var o = { t: i.t === 'p' || i.t === 'b' || i.t === 'c' ? i.t : 's', x: num(i.x, -20, 120, 50), y: num(i.y, -20, 120, 50), w: num(i.w, 3, 160, 20), r: num(i.r, -360, 360, 0), f: i.f ? 1 : 0 };
	if (o.t === 'c') { if (!has(CAST, i.id)) return null; o.id = i.id; }
	if (o.t === 's') { if (!has(KNOWN, i.id)) return null; o.id = i.id; }
	if (o.t === 'b') { o.text = String(i.text == null ? '' : i.text).slice(0, 120); o.kind = i.kind === 'think' ? 'think' : 'say'; }
	if (o.t === 'p') { o.k = one(A.kinds, i.k, 'boy'); o.m = one(A.moods, i.m, 'happy'); o.p = one(A.poses, i.p, 'stand'); o.o = one(A.outfits, i.o, 'kurta'); o.s = Math.round(num(i.s, 0, 4, 1)); o.c = HEX.test(i.c) ? i.c : '#5b2a86'; o.c2 = HEX.test(i.c2) ? i.c2 : '#bc3265'; if (HEX.test(i.h)) o.h = i.h; }
	return o;
};
A.clean = function (sc) { sc = sc || {}; return { bg: has(B, sc.bg) ? sc.bg : 'plain', ar: sc.ar === 'tall' || sc.ar === 'square' ? sc.ar : 'wide', col: HEX.test(sc.col) ? sc.col : '', items: (sc.items || []).slice(0, 60).map(A.cleanItem).filter(Boolean) }; };
A.scene = function (sc, attr) {
	sc = A.clean(sc);
	var v = A.view(sc.ar);
	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + v.join(' ') + '" ' + (attr || '') + '>' + (sc.bg === 'plain' ? sky(sc.col || '#fdf0d9') : pic(A.bgUrl(sc.bg), 0, 0, 600, 600)) + (sc.items || []).map(function (it, i) { return A.item(it, v, i); }).join('') + '</svg>';
};
A.sticker = function (id, attr) { return '<img src="' + (has(KNOWN, id) ? A.stUrl(id) : '') + '" alt="" loading="lazy" decoding="async" draggable="false" ' + (attr || '') + '>'; };

/* The same scene as a real picture (for the e-book file). Gives a canvas. */
function load(u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
A.draw = function (sc, width) {
	sc = A.clean(sc);
	var v = A.view(sc.ar), k = width / v[2], cv = document.createElement('canvas'), g = cv.getContext('2d');
	cv.width = width; cv.height = Math.round(v[3] * k);
	return (sc.bg === 'plain' ? Promise.resolve(null) : load(A.bgUrl(sc.bg))).then(function (bg) {
		g.fillStyle = sc.col || '#fdf0d9'; g.fillRect(0, 0, cv.width, cv.height);
		if (bg) g.drawImage(bg, -v[0] * k, -v[1] * k, 600 * k, 600 * k);
		return sc.items.reduce(function (p, it) {
			return p.then(function () {
				var z = A.itemSize(it), m = it.t === 's' ? A.stUrl(it.id) : it.t === 'c' ? A.castUrl(it.id) : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + z[0] * 3 + '" height="' + z[1] * 3 + '" viewBox="0 0 ' + z[0] + ' ' + z[1] + '">' + A.itemBody(it) + '</svg>');
				if (it.t === 'p' && window.EPSB_PEOPLE3D) m = window.EPSB_PEOPLE3D(it) || m;
				return load(m).then(function (im) {
					if (!im) return;
					var s = it.w / 100 * v[2] / z[0] * k;
					g.save(); g.translate(it.x / 100 * cv.width, it.y / 100 * cv.height); g.rotate((it.r || 0) * Math.PI / 180); g.scale(it.f ? -s : s, s);
					g.drawImage(im, -z[0] / 2, -z[1] / 2, z[0], z[1]); g.restore();
				});
			});
		}, Promise.resolve());
	}).then(function () { return cv; });
};

/* ---------- Line icons for buttons ---------- */
var I = {
	cart: 'M3 4h2.5l2.4 11h10l2-7.5H6.6M9.5 20a1 1 0 1 1-2 0a1 1 0 0 1 2 0M18 20a1 1 0 1 1-2 0a1 1 0 0 1 2 0', home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6', book: 'M2 5c3-1.5 6-1.5 10 1 4-2.5 7-2.5 10-1v14c-3-1.5-6-1.5-10 1-4-2.5-7-2.5-10-1zM12 6v14', plus: 'M12 5v14M5 12h14', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18',
	pencil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', image: 'M3 4h18v16H3zM21 16l-5-5-9 9M9 9.5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0', camera: 'M3 8h4l2-3h6l2 3h4v12H3zM16 13a4 4 0 1 1-8 0a4 4 0 0 1 8 0', brush: 'M20 3c-5 2-9 6-11 10l3 3c4-2 7-6 8-13zM9 13c-3 0-4 2-4 4s-1 3-3 3c5 2 10 0 10-4', speak: 'M4 9v6h4l6 5V4L8 9zM17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12', stop: 'M6 6h12v12H6z',
	lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', download: 'M12 3v12M7 10l5 5 5-5M4 21h16', share: 'M12 15V3M8 7l4-4 4 4M5 12v9h14v-9', print: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', copy: 'M8 8h12v12H8zM16 8V4H4v12h4', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', left: 'M19 12H5M11 6l-6 6 6 6', right: 'M5 12h14M13 6l6 6-6 6', flip: 'M12 3v18M9 7L3 18h6zM15 7l6 11h-6z', turn: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
	list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', help: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.5h.01M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0', bulb: 'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4', user: 'M16 8a4 4 0 1 1-8 0a4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0', users: 'M12.500 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0M2.500 20a6.500 6.500 0 0 1 13 0M19.500 9a2.500 2.500 0 1 1-5 0M16 14a5 5 0 0 1 6 5', star: 'M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z', compass: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M15.500 8.500l-2 5-5 2 2-5z', crown: 'M4 18L3 7l5 4 4-6 4 6 5-4-1 11z', paw: 'M12 12c3 0 5 3 5 5s-2 3-5 3-5-1-5-3 2-5 5-5M6 11.500a1.500 2 0 1 1 0-.1M10 7a1.500 2 0 1 1 0-.1M15 7a1.500 2 0 1 1 0-.1M19 11.500a1.500 2 0 1 1 0-.1', search: 'M17 10.500a6.500 6.500 0 1 1-13 0a6.500 6.500 0 0 1 13 0M15.500 15.500L21 21', rocket: 'M12 3c4 2 5 7 4 12H8c-1-5 0-10 4-12zM8 12l-3 4v3l4-3M16 12l3 4v3l-4-3M12 18v3M13.500 9a1.500 1.500 0 1 1-3 0a1.500 1.500 0 0 1 3 0', smile: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M8 14c1 2 2.500 3 4 3s3-1 4-3M9 9.500h.01M15 9.500h.01', heart: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z', bolt: 'M13 2L5 14h6l-1 8 9-13h-6z', ball: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M12 7l4.500 3.300-1.700 5.200H9.200l-1.700-5.200zM12 3v4M16.500 10.300L21 9M14.800 15.500l2.700 4M9.200 15.500l-2.700 4M7.500 10.300L3 9', moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', scroll: 'M6 4h12v13a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 0-2-2h3M9 9h6M9 13h6', leaf: 'M20 4C9 4 4 9 4 15c0 3 2 5 5 5 7 0 11-6 11-16zM4 21c2-6 6-9 10-11', cup: 'M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2.500 2.500 0 0 1 0 5h-2M8 4v1.500M12 4v1.500', calendar: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5', feather: 'M20 4c-7 0-12 4-13 11l-3 5M7 15c6 1 11-2 13-11M9 12h6', bag: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16', globe: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', talk: 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5', school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6', phone: 'M7 2h10v20H7zM11 18.500h2', cloud: 'M7 18a4 4 0 0 1 0-8a6 6 0 0 1 11.500 1.500A3.500 3.500 0 0 1 18 18z', off: 'M3 3l18 18M7 18a4 4 0 0 1-.5-7.900M10 6.300A6 6 0 0 1 18.500 11.500 3.500 3.500 0 0 1 20 17', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', text: 'M4 6h16M4 11h16M4 16h10', words: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7M8 11h5', dice: 'M4 4h16v16H4zM9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01', gear: 'M15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', bold: 'M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z', italic: 'M10 4h8M6 20h8M14 4l-4 16', head: 'M6 4v16M18 4v16M6 12h12', chapter: 'M6 3h12v18l-6-4-6 4z', link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1', wa: 'M4 20l1.500-4.500A8 8 0 1 1 9 19zM9 9c0 3 3 6 6 6l1.500-1.500-2.500-1.500-1 1c-1-.5-2-1.500-2.500-2.500l1-1L10 7z', merge: 'M6 4v6a4 4 0 0 0 4 4h8M14 10l4 4-4 4'
};
A.icon = function (n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (I[n] || I.star) + '"/></svg>'; };
})();
