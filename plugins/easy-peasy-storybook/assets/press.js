/* Easy Peasy Story Book: files for book stores.
   One tall cover for every e-book store, and two PDF files for a printed book: the inside pages, and one wide cover (back, spine, front).
   The PDF is made here, so its size is right on every phone and computer. The words stay real letters with the font inside the file. */
(function () {
'use strict';
var A = window.EPSB_ART, X = window.EPSB_STORE, B = window.EPSB_BOOK, MM = 72 / 25.4, IN = 72, DPI = 300;

/* ---------- sizes ---------- */
/* our shape -> the printed book in inches. The shape stays the same, so no word moves. */
var TRIM = { book: [5.83, 8.27], novel: [6, 9], square: [8.5, 8.5], wide: [8.5, 6.01] };
/* inches for one page of paper */
B.papers = [['color', 'Best Colour', .002347], ['std', 'Standard Colour', .002252], ['white', 'Black And White, White Paper', .002252], ['cream', 'Black And White, Cream Paper', .0025]];
var MINP = 24, SPINE = 79, BLEED = .125;
B.press = function (b, paper) {
	var t = TRIM[B.size(b.meta)[0]], n = B.sheets(b, 'inside').length, p = B.papers.filter(function (x) { return x[0] === paper; })[0] || B.papers[0];
	return { w: t[0], h: t[1], pages: n, min: MINP, spine: n * p[2], paper: p, spineText: n >= SPINE && n * p[2] >= .25, coverW: 2 * t[0] + n * p[2] + 2 * BLEED, coverH: t[1] + 2 * BLEED };
};

/* ---------- the tall cover for e-book stores: 1600 x 2560 ---------- */
B.storeBook = function (b) { return { uid: b.uid, order: b.order, pages: b.pages, meta: Object.assign({}, b.meta, { size: 'store' }) }; };
B.storeCover = function (b, token) {
	return B.coverCanvas(B.storeBook(b), 1600, token).then(function (c) {
		/* a white cover gets a thin grey line, so it does not melt into the white page of the store */
		var g = c.getContext('2d'), W = c.width, H = c.height, lite = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]].filter(function (p) { var d = g.getImageData(p[0], p[1], 1, 1).data; return d[0] > 243 && d[1] > 243 && d[2] > 235; }).length;
		if (lite > 1) { g.strokeStyle = '#8a8a8a'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); }
		return c;
	});
};

/* ---------- fonts ---------- */
var FILES = { Lora: { n: 'lora-400', i: 'lora-400-italic', b: 'lora-700' }, Nunito: { n: 'nunito-400', i: 'nunito-400-italic', b: 'nunito-700' }, 'Patrick Hand': { n: 'patrick-hand-400' }, 'Baloo 2': { b: 'baloo-2-700' }, 'Atkinson Hyperlegible': { n: 'atkinson-hyperlegible-400', i: 'atkinson-hyperlegible-400-italic', b: 'atkinson-hyperlegible-700' } };
var got = {};
function font(name) {
	return got[name] || (got[name] = fetch(X.cfg.assets + 'fonts/print/' + name + '.ttf?v=' + X.cfg.v).then(function (r) { if (!r.ok) throw new Error('The letters could not be opened. Please try again.'); return r.arrayBuffer(); }, function () { throw { net: 1 }; }).then(function (buf) {
		var v = new DataView(buf), t = {}, i, n = v.getUint16(4), f = { name: name, buf: new Uint8Array(buf), map: {}, used: {} };
		for (i = 0; i < n; i++) { var o = 12 + i * 16, tag = String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3)); t[tag] = v.getUint32(o + 8); }
		f.em = v.getUint16(t.head + 18); f.box = [0, 1, 2, 3].map(function (k) { return Math.round(v.getInt16(t.head + 36 + k * 2) * 1000 / f.em); }); f.asc = v.getInt16(t.hhea + 4) * 1000 / f.em; f.desc = v.getInt16(t.hhea + 6) * 1000 / f.em;
		var nh = v.getUint16(t.hhea + 34); f.adv = function (g) { return v.getUint16(t.hmtx + Math.min(g, nh - 1) * 4) * 1000 / f.em; };
		var cn = v.getUint16(t.cmap + 2), sub = 0; for (i = 0; i < cn; i++) { var so = t.cmap + v.getUint32(t.cmap + 4 + i * 8 + 4); if (v.getUint16(so) === 4) sub = so; }
		var sc = v.getUint16(sub + 6) / 2; for (i = 0; i < sc; i++) { var end = v.getUint16(sub + 14 + i * 2), st = v.getUint16(sub + 16 + sc * 2 + i * 2), del = v.getUint16(sub + 16 + sc * 4 + i * 2), rp = sub + 16 + sc * 6 + i * 2, ro = v.getUint16(rp), c; for (c = st; c <= end && c < 65535; c++) { var g = ro ? v.getUint16(rp + ro + (c - st) * 2) : c; if (ro && !g) continue; g = (g + del) & 65535; if (g) f.map[c] = g; } }
		return f;
	}).catch(function (e) { delete got[name]; throw e; }));
}

/* ---------- a small PDF writer ---------- */
function Pdf() { this.parts = ['%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n'.replace(/[\u0080-\u00ff]/g, '~')]; this.len = this.parts[0].length; this.at = [0]; this.kids = []; this.cat = this.id(); this.tree = this.id(); this.fonts = {}; }
Pdf.prototype.id = function () { this.at.push(0); return this.at.length - 1; };
Pdf.prototype.put = function (x) { this.parts.push(x); this.len += typeof x === 'string' ? x.length : x.size != null ? x.size : x.length; };
Pdf.prototype.obj = function (id, head, data) { this.at[id] = this.len; this.put(id + ' 0 obj\n' + head + (data ? '\nstream\n' : '\nendobj\n')); if (data) { this.put(data); this.put('\nendstream\nendobj\n'); } return id; };
Pdf.prototype.jpg = function (cv) { var me = this; return new Promise(function (ok, no) { cv.toBlob(function (z) { if (!z) { no(new Error('This picture is too big for this device.')); return; } ok(me.obj(me.id(), '<</Type/XObject/Subtype/Image/Width ' + cv.width + '/Height ' + cv.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + z.size + '>>', z)); }, 'image/jpeg', .92); }); };
/* letters that are not in our fonts (Urdu for example) go in as a very sharp picture */
Pdf.prototype.stamp = function (cv, rgb) {
	var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, a = new Uint8Array(cv.width * cv.height), i; for (i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
	var me = this, zip = window.CompressionStream ? new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'))).blob() : Promise.resolve(null);
	return zip.catch(function () { return null; }).then(function (z) {
		var m = me.obj(me.id(), '<</Type/XObject/Subtype/Image/Width ' + cv.width + '/Height ' + cv.height + '/ColorSpace/DeviceGray/BitsPerComponent 8' + (z ? '/Filter/FlateDecode' : '') + '/Length ' + (z ? z.size : a.length) + '>>', z || a);
		return me.obj(me.id(), '<</Type/XObject/Subtype/Image/Width 1/Height 1/ColorSpace/DeviceRGB/BitsPerComponent 8/SMask ' + m + ' 0 R/Length 3>>', new Uint8Array(rgb));
	});
};
Pdf.prototype.page = function (w, h, trim, body, xo) {
	var c = this.obj(this.id(), '<</Length ' + body.length + '>>', body), p = this.id(), me = this;
	this.kids.push(p); this.obj(p, '<</Type/Page/Parent ' + this.tree + ' 0 R/MediaBox[0 0 ' + f3(w) + ' ' + f3(h) + ']/TrimBox[' + trim.map(f3).join(' ') + ']/BleedBox[0 0 ' + f3(w) + ' ' + f3(h) + ']/Contents ' + c + ' 0 R/Resources<</XObject<<' + xo.map(function (n) { return '/I' + n + ' ' + n + ' 0 R'; }).join('') + '>>/Font<<' + Object.keys(this.fonts).map(function (k) { return '/' + k + ' ' + me.fonts[k].id + ' 0 R'; }).join('') + '>>>>>>');
};
Pdf.prototype.font = function (f) { for (var k in this.fonts) if (this.fonts[k].f === f) return k; k = 'F' + (Object.keys(this.fonts).length + 1); this.fonts[k] = { f: f, id: this.id(), used: {} }; return k; };
Pdf.prototype.end = function () {
	var me = this;
	Object.keys(this.fonts).forEach(function (k) {
		var q = me.fonts[k], f = q.f, nm = f.name.replace(/[^a-z0-9]/gi, ''), file = me.obj(me.id(), '<</Length ' + f.buf.length + '/Length1 ' + f.buf.length + '>>', f.buf);
		var ds = me.obj(me.id(), '<</Type/FontDescriptor/FontName/' + nm + '/Flags 4/FontBBox[' + f.box.join(' ') + ']/ItalicAngle ' + (/italic/.test(nm) ? -12 : 0) + '/Ascent ' + Math.round(f.asc) + '/Descent ' + Math.round(f.desc) + '/CapHeight 700/StemV 80/FontFile2 ' + file + ' 0 R>>');
		var gs = Object.keys(q.used).map(Number).sort(function (a, b) { return a - b; }), i, o = [];
		var de = me.obj(me.id(), '<</Type/Font/Subtype/CIDFontType2/BaseFont/' + nm + '/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ' + ds + ' 0 R/CIDToGIDMap/Identity/DW 500/W[' + gs.map(function (g) { return g + '[' + f3(f.adv(g)) + ']'; }).join('') + ']>>');
		for (i = 0; i < gs.length; i += 100) { var pt = gs.slice(i, i + 100); o.push(pt.length + ' beginbfchar\n' + pt.map(function (g) { return '<' + h4(g) + '><' + h4(q.used[g]) + '>'; }).join('\n') + '\nendbfchar\n'); }
		var cm = '/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def /CMapName/Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange<0000><FFFF>endcodespacerange\n' + o.join('') + 'endcmap CMapName currentdict/CMap defineresource pop end end', un = me.obj(me.id(), '<</Length ' + cm.length + '>>', cm);
		me.obj(q.id, '<</Type/Font/Subtype/Type0/BaseFont/' + nm + '/Encoding/Identity-H/DescendantFonts[' + de + ' 0 R]/ToUnicode ' + un + ' 0 R>>');
	});
	this.obj(this.tree, '<</Type/Pages/Count ' + this.kids.length + '/Kids[' + this.kids.map(function (k) { return k + ' 0 R'; }).join(' ') + ']>>');
	this.obj(this.cat, '<</Type/Catalog/Pages ' + this.tree + ' 0 R>>');
	var x = this.len, n = this.at.length; this.put('xref\n0 ' + n + '\n0000000000 65535 f \n' + this.at.slice(1).map(function (a) { return ('0000000000' + a).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<</Size ' + n + '/Root ' + this.cat + ' 0 R>>\nstartxref\n' + x + '\n%%EOF');
	return new Blob(this.parts, { type: 'application/pdf' });
};
function f3(n) { return String(Math.round(n * 1000) / 1000); }
function h4(n) { return ('000' + n.toString(16)).slice(-4); }
function rgba(c) { var m = String(c).match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1]; }
function col(c) { return c.slice(0, 3).map(function (x) { return f3(x / 255); }).join(' '); }

/* ---------- one page: the browser sets it, then every part is written into the PDF at the same place ---------- */
function makeLab(html, w, h, u, k) {
	var box = document.createElement('div'); box.className = 'lab press'; box.style.width = w + 'px'; box.innerHTML = html; document.body.appendChild(box);
	var pg = box.querySelector('.pg'), pi = pg.querySelector('.pi'), cs, at;
	pg.style.cssText += ';width:' + w + 'px;height:' + h + 'px;border-radius:0;box-shadow:none;container-type:normal';
	pg.style.setProperty('--u', u + 'px', 'important');
	cs = getComputedStyle(pi); at = ['top', 'right', 'bottom', 'left'].map(function (s) { return (parseFloat(cs[s]) || 0) + k + 'px'; }); pi.style.inset = at.join(' ');
	return { box: box, pg: pg, pi: pi };
}
B.pressLab = makeLab;

function drawPage(pdf, b, html, odd, tw, th, token) {
	var k0 = BLEED * IN, U = 12, W0 = 1200, s = tw * IN / W0, k = k0 / s, L = makeLab(html, W0 + 2 * k, th * IN / s + 2 * k, U, k), pg = L.pg, pi = L.pi, H = th * IN + 2 * k0, W = tw * IN + k0, ox = odd ? k0 : 0, out = [], xo = [], blankPi = !pi.textContent.trim() && !pi.children.length;
	/* the page number has to stay 10 mm away from the edge, and the pages need room where they are joined */
	var no = pi.querySelector('.no'), Hp = th * IN / MM, nb = no ? parseFloat(getComputedStyle(no).bottom) * s / MM : 20, sc = Math.min(1, 1 - (11.4 - nb) / (Hp / 2 - nb)); if (sc < .85 || !(sc > 0)) sc = .85; sc = Math.min(sc, .97);
	pi.style.transform = 'translateX(' + (odd ? 1 : -1) * 2.4 * MM / s + 'px) scale(' + sc + ')';
	var O = pg.getBoundingClientRect(), dk = pg.classList.contains('dk');
	function R(e) { var r = e.getBoundingClientRect(); return { x: r.left - O.left, y: r.top - O.top, w: r.width, h: r.height }; }
	function X1(x) { return x * s - ox; } function Y1(y) { return H - y * s; }
	function box(r, c, rad) { rad = Math.min(rad || 0, r.w / 2, r.h / 2) * s; var x = X1(r.x), y = Y1(r.y + r.h), w = r.w * s, h = r.h * s, q = rad * .5523; out.push(col(c) + ' rg ' + (rad < .3 ? [x, y, w, h].map(f3).join(' ') + ' re f' : [f3(x + rad), f3(y), 'm', f3(x + w - rad), f3(y), 'l', f3(x + w - rad + q), f3(y), f3(x + w), f3(y + rad - q), f3(x + w), f3(y + rad), 'c', f3(x + w), f3(y + h - rad), 'l', f3(x + w), f3(y + h - rad + q), f3(x + w - rad + q), f3(y + h), f3(x + w - rad), f3(y + h), 'c', f3(x + rad), f3(y + h), 'l', f3(x + rad - q), f3(y + h), f3(x), f3(y + h - rad + q), f3(x), f3(y + h - rad), 'c', f3(x), f3(y + rad), 'l', f3(x), f3(y + rad - q), f3(x + rad - q), f3(y), f3(x + rad), f3(y), 'c f'].join(' '))); }
	function place(cv, r) { return pdf.jpg(cv).then(function (id) { xo.push(id); out.push('q ' + [r.w * s, 0, 0, r.h * s, X1(r.x), Y1(r.y + r.h)].map(f3).join(' ') + ' cm /I' + id + ' Do Q'); }); }
	function canvas(r) { var c = document.createElement('canvas'), q = DPI / 72 * s; c.width = Math.max(1, Math.round(r.w * q)); c.height = Math.max(1, Math.round(r.h * q)); var g = c.getContext('2d'); g.scale(c.width / r.w, c.height / r.h); return { c: c, g: g, q: q }; }
	function fit(g, im, iw, ih, r, how, low) { var q = how === 'cover' ? Math.max(r.w / iw, r.h / ih) : Math.min(r.w / iw, r.h / ih); g.drawImage(im, (r.w - iw * q) / 2, low ? r.h - ih * q : (r.h - ih * q) / 2, iw * q, ih * q); }
	/* the big picture of a story page, with the soft light behind the words */
	function whole(e) {
		var r = { x: odd ? k : 0, y: 0, w: O.width - k, h: O.height }, full = { x: 0, y: 0, w: O.width, h: O.height }, c = canvas(r), im = e.querySelector('img'), g = c.g; g.translate(-r.x, 0);
		return (im ? Promise.resolve(im.naturalWidth ? [im, im.naturalWidth, im.naturalHeight, 0] : null) : A.draw(A.shape(e._pic, B.ar(b.meta)), Math.round(O.width * c.q)).then(function (v) { return v && [v, v.width, v.height, 1]; })).then(function (v) {
			g.fillStyle = '#fff'; g.fillRect(0, 0, O.width, O.height); if (v) fit(g, v[0], v[1], v[2], full, 'cover', v[3]);
			var ti = pg.querySelector('.box .ti'); if (ti && ti.textContent.trim()) { var t = R(ti), a = 3 * U * sc, z = 3.6 * U * sc, far = 9000; g.save(); g.shadowColor = dk ? 'rgba(14,16,48,.74)' : 'rgba(255,250,236,.78)'; g.shadowBlur = 2.6 * U * c.q; g.shadowOffsetX = far * c.q; g.fillStyle = '#000'; var x = t.x - z - far, y = t.y - a, w = t.w + 2 * z, h = t.h + 2 * a, rr = 4 * U * sc; g.beginPath(); g.moveTo(x + rr, y); g.arcTo(x + w, y, x + w, y + h, rr); g.arcTo(x + w, y + h, x, y + h, rr); g.arcTo(x, y + h, x, y, rr); g.arcTo(x, y, x + w, y, rr); g.fill(); g.restore(); }
			return place(c.c, r);
		});
	}
	var cut = pi.querySelector('.tx'), lowT = cut && !pg.classList.contains('l-story') ? R(cut).y + cut.getBoundingClientRect().height + U * 2 : 1e9;
	function words(n, cs) {
		var low = cut && cut.contains(n) ? lowT : 1e9;
		var size = parseFloat(cs.fontSize) * sc, fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), F = FILES[fam] || FILES.Lora, bold = +cs.fontWeight >= 600, it = cs.fontStyle === 'italic', nm = bold && F.b || it && F.i || F.n || F.b, fat = bold && !F.b, lean = it && nm !== F.i, c = rgba(cs.color), up = cs.textTransform === 'uppercase', rg = document.createRange(), re = /\S+/g, q, jobs = [];
		var mg = document.createElement('canvas').getContext('2d'); mg.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily; var tm = mg.measureText('Ag'), a = tm.fontBoundingBoxAscent || size * .95, de = tm.fontBoundingBoxDescent || size * .25;
		return font(nm).then(function (f) {
			var key = pdf.font(f), use = pdf.fonts[key].used;
			while ((q = re.exec(n.textContent))) {
				var w = q[0], ok = true, i, ch = []; for (i = 0; i < w.length; i++) if (!f.map[w.charCodeAt(i)]) ok = false;
				if (!ok) { rg.setStart(n, q.index); rg.setEnd(n, q.index + w.length); var r0 = rg.getClientRects()[0]; if (r0 && r0.top - O.top < low) jobs.push([w, { x: r0.left - O.left, y: r0.top - O.top, w: r0.width, h: r0.height }]); continue; }
				for (i = 0; i < w.length; i++) { rg.setStart(n, q.index + i); rg.setEnd(n, q.index + i + 1); var r = rg.getClientRects(); r = r.length > 1 && (r[0].width < .5 || r[r.length - 1].top > r[0].top + 2) ? r[r.length - 1] : r[0]; if (r) ch.push([up ? w[i].toUpperCase() : w[i], r.left - O.left, r.top - O.top, r.height]); }
				while (ch.length) {
					var run = [ch.shift()]; while (ch.length && Math.abs(ch[0][2] - run[0][2]) < size * .4) run.push(ch.shift());
					/* the browser cut a long word at the end of the line: the little line has to be in the file too */
					if (ch.length && cs.hyphens === 'auto' && /[A-Za-z]/.test(run[run.length - 1][0]) && /[a-z]/i.test(ch[0][0]) && f.map[45]) { var la = run[run.length - 1]; run.push(['-', la[1] + f.adv(f.map[la[0].charCodeAt(0)]) * size / 1000, la[2], la[3]]); }
					var y = run[0][2] + (run[0][3] - a - de) / 2 + a; if (y > low) continue;
					var tj = '', pt = size * s; run.forEach(function (x, j) { var cd = x[0].charCodeAt(0), g = f.map[cd] || f.map[63]; use[g] = cd; tj += '<' + h4(g) + '>'; if (j < run.length - 1) { var ad = f.adv(g) - (run[j + 1][1] - x[1]) * s * 1000 / pt; if (Math.abs(ad) > .5) tj += Math.round(ad * 10) / 10; } });
					var sp = f.map[32]; if (sp) { use[sp] = 32; tj += '<' + h4(sp) + '>'; }
					out.push('BT ' + col(c) + ' rg ' + (fat ? col(c) + ' RG ' + f3(pt * .03) + ' w 2 Tr ' : '0 Tr ') + '/' + key + ' ' + f3(pt) + ' Tf 1 0 ' + (lean ? '.21' : '0') + ' 1 ' + f3(X1(run[0][1])) + ' ' + f3(Y1(y)) + ' Tm [' + tj + '] TJ ET');
				}
			}
			return jobs.reduce(function (pr, j) { return pr.then(function () {
				var q4 = 600 / 72 * s, pad = size * 1.1, cv = document.createElement('canvas'), g; cv.width = Math.ceil((j[1].w + 2 * pad) * q4); cv.height = Math.ceil((j[1].h + 2 * pad) * q4); g = cv.getContext('2d'); g.scale(q4, q4); g.font = mg.font; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.textAlign = 'left'; g.direction = /[\u0590-\u08ff]/.test(j[0]) ? 'rtl' : 'ltr'; g.fillText(j[0], pad, pad + (j[1].h - a - de) / 2 + a);
				return pdf.stamp(cv, c.slice(0, 3)).then(function (id) { xo.push(id); out.push('q ' + [cv.width / q4 * s, 0, 0, cv.height / q4 * s, X1(j[1].x - pad), Y1(j[1].y - pad + cv.height / q4)].map(f3).join(' ') + ' cm /I' + id + ' Do Q'); });
			}); }, Promise.resolve());
		});
	}
	function walk(e) {
		if (e.nodeType === 3) return e.textContent.trim() ? words(e, getComputedStyle(e.parentNode)) : Promise.resolve(); if (e.nodeType !== 1) return Promise.resolve();
		var cs = getComputedStyle(e), r = R(e), tag = e.tagName.toLowerCase(), c = rgba(cs.backgroundColor), rad = parseFloat(cs.borderTopLeftRadius) || 0; if (cs.display === 'none') return Promise.resolve();
		if (e.classList.contains('whole')) return whole(e);
		if (tag === 'img' || tag === 'svg') {
			if (r.w < 2 || r.h < 2) return Promise.resolve(); var hold = e.closest('.pc'), cn = canvas(r), rr = hold ? (parseFloat(getComputedStyle(e).borderTopLeftRadius) || parseFloat(getComputedStyle(hold).borderTopLeftRadius) || 0) * sc : 0;
			cn.g.fillStyle = '#fff'; cn.g.fillRect(0, 0, r.w, r.h); if (rr) { var m = Math.min(rr, r.w / 2, r.h / 2); cn.g.beginPath(); cn.g.moveTo(m, 0); cn.g.arcTo(r.w, 0, r.w, r.h, m); cn.g.arcTo(r.w, r.h, 0, r.h, m); cn.g.arcTo(0, r.h, 0, 0, m); cn.g.arcTo(0, 0, r.w, 0, m); cn.g.clip(); }
			return (tag === 'img' ? Promise.resolve(e.naturalWidth ? [e, e.naturalWidth, e.naturalHeight] : null) : A.draw(e._pic, Math.round(r.w * cn.q)).then(function (v) { return v && [v, v.width, v.height]; })).then(function (v) { if (!v) return; fit(cn.g, v[0], v[1], v[2], r, tag === 'img' && cs.objectFit === 'cover' ? 'cover' : 'contain'); return place(cn.c, r); });
		}
		if (e !== pg && c[3] > .05 && r.w) box(r, c, rad * sc);
		if (tag === 'p' && parseFloat(cs.borderBottomWidth) && cs.borderBottomStyle !== 'none') out.push(col(rgba(cs.borderBottomColor)) + ' RG .7 w [.7 2] 0 d ' + f3(X1(r.x)) + ' ' + f3(Y1(r.y + r.h)) + ' m ' + f3(X1(r.x + r.w)) + ' ' + f3(Y1(r.y + r.h)) + ' l S [] 0 d');
		if (tag === 'li' && r.y < lowT) { var z = parseFloat(cs.fontSize) * sc, lh = parseFloat(cs.lineHeight) * sc || z * 1.5; box({ x: r.x - z * .75, y: r.y + lh / 2 - z * .16, w: z * .32, h: z * .32 }, rgba(cs.color), z); }
		return [].slice.call(e.childNodes).reduce(function (p, n) { return p.then(function () { return walk(n); }); }, Promise.resolve());
	}
	/* which scene belongs to which drawing */
	var sv = [].slice.call(pg.querySelectorAll('svg')), list = (b._pics || []).slice(); sv.forEach(function (v, i) { var w = v.closest('.whole'); (w || v)._pic = list[i]; });
	return Promise.all([B.hydrate(L.box, token), document.fonts.ready]).then(function () { return blankPi ? null : walk(pg); }).then(function () {
		L.box.remove(); pdf.page(W, H, odd ? [0, k0, tw * IN, k0 + th * IN] : [k0, k0, k0 + tw * IN, k0 + th * IN], out.join('\n'), xo);
	}, function (e) { L.box.remove(); throw e; });
}
function wait() { return new Promise(function (ok) { setTimeout(ok, 0); }); }

/* The inside pages, at the size of the printed book with the extra paper for cutting. */
B.pressInside = function (b, token, step) {
	var pr = B.press(b), pdf = new Pdf(), all = [], l = B.all(b).filter(function (p) { return p.k !== 'cover' && p.k !== 'back'; });
	l.forEach(function (p) { if (p.n === 1 && all.length % 2) all.push(null); all.push(p); }); if (all.length % 2) all.push(null);
	var face = (b.meta.font && { nunito: 'Nunito', patrick: '"Patrick Hand"', baloo: '"Baloo 2"', atkinson: '"Atkinson Hyperlegible"' }[b.meta.font]) || 'Lora';
	return Promise.all(['400 ', '700 ', 'italic 400 '].map(function (q) { return document.fonts.load(q + '40px ' + face).catch(function () {}); })).then(function () {
		return all.reduce(function (q, p, i) {
			return q.then(function () {
				if (step) step(i + 1, all.length); var d = p && p.k === 'page' && b.pages[p.id].d, bk = { uid: b.uid, meta: b.meta, order: b.order, pages: b.pages, _pics: d ? [d.pic, d.lay === 'two' ? d.pic2 : null].filter(function (x) { return x && !x.img; }) : [] };
				return drawPage(pdf, bk, p ? p.html() : '<div class="pg"><div class="pi"></div></div>', i % 2 === 0, pr.w, pr.h, token);
			}).then(wait);
		}, Promise.resolve());
	}).then(function () { return pdf.end(); });
};

/* One wide cover: back, spine and front, with the extra paper for cutting. The corner for the barcode stays empty. */
B.pressCover = function (b, paper, token) {
	var pr = B.press(b, paper), pdf = new Pdf(), z = B.size(b.meta), w = Math.round(pr.w * DPI), k = BLEED * DPI, h = Math.round(pr.h * DPI), W = pr.coverW * IN, H = pr.coverH * IN, pw = (pr.w + 2 * BLEED) * IN, bl = BLEED * IN, sx = bl + pr.w * IN, sw = pr.spine * IN, c1 = /^#[0-9a-f]{6}$/i.test(b.meta.c1 || '') ? b.meta.c1 : '#5b2a86', out = [], xo = [];
	var ink = B.ink(c1), rgb = [1, 3, 5].map(function (i) { return parseInt(c1.slice(i, i + 2), 16); });
	return B.coverCanvas(b, w, token, { html: B.back(b, 1), k: k, h: h, back: 1 }).then(function (c) { return pdf.jpg(c); }).then(function (id) {
		xo.push(id); out.push(col(rgb) + ' rg 0 0 ' + f3(W) + ' ' + f3(H) + ' re f'); out.push('q 0 0 ' + f3(sx + .5) + ' ' + f3(H) + ' re W n ' + f3(pw) + ' 0 0 ' + f3(H) + ' 0 0 cm /I' + id + ' Do Q');
		return B.coverCanvas(b, w, token, { k: k, h: h });
	}).then(function (c) { return pdf.jpg(c); }).then(function (id) {
		xo.push(id); out.push('q ' + f3(sx + sw) + ' 0 ' + f3(W - sx - sw) + ' ' + f3(H) + ' re W n ' + f3(pw) + ' 0 0 ' + f3(H) + ' ' + f3(sx + sw - bl) + ' 0 cm /I' + id + ' Do Q');
		out.push(col(rgb) + ' rg ' + [sx, 0, sw, H].map(f3).join(' ') + ' re f');
		if (!pr.spineText) return;
		/* the words on the spine, from the top down, with room on both sides */
		var ph = Math.round(pr.spine * DPI), cv = document.createElement('canvas'), g = cv.getContext('2d'), L = Math.round((pr.h - .8) * DPI), max = (pr.spine - .13) * DPI, fam = { nunito: 'Nunito', patrick: '"Patrick Hand"', baloo: '"Baloo 2"', atkinson: '"Atkinson Hyperlegible"' }[b.meta.font] || 'Lora', t = B.typoRaw(b.meta.title || 'My Story Book'), au = b.meta.author || '';
		cv.width = L; cv.height = ph; g.fillStyle = c1; g.fillRect(0, 0, L, ph); g.fillStyle = ink; g.textBaseline = 'middle';
		var s = Math.min(max / 1.25, 75), f = function (n, wt) { g.font = wt + ' ' + n + 'px ' + fam + ', "Noto Nastaliq Urdu"'; };
		while (s > 14) { f(s, 700); var a = g.measureText(t).width; f(s * .8, 400); if (a + g.measureText(au).width + s * 2 < L) break; s -= 1; }
		f(s, 700); g.textAlign = 'left'; g.fillText(t, 0, ph / 2); f(s * .8, 400); g.textAlign = 'right'; g.fillText(au, L, ph / 2);
		return pdf.jpg(cv).then(function (n) { xo.push(n); out.push('q 0 ' + f3(-L / DPI * IN) + ' ' + f3(sw) + ' 0 ' + f3(sx) + ' ' + f3(H / 2 + L / DPI * IN / 2) + ' cm /I' + n + ' Do Q'); });
	}).then(function () { pdf.page(W, H, [bl, bl, W - bl, H - bl], out.join('\n'), xo); return pdf.end(); });
};
})();
