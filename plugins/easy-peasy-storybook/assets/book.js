/* Easy Peasy Story Book: how a page of the book looks. The same drawing is used in the small pictures, the reader, on paper and in the e-book.
   Everything on a page is measured in --u (1% of the page width), so nothing moves when the page gets bigger or smaller. */
(function () {
'use strict';
var A = window.EPSB_ART, X = window.EPSB_STORE, B = window.EPSB_BOOK = {};
B.sizes = [['book', 'Tall Book', 148, 210], ['square', 'Square Book', 210, 210], ['wide', 'Wide Book', 297, 210]];
B.fonts = [['lora', 'Classic Story'], ['nunito', 'Friendly'], ['patrick', 'Handwriting'], ['baloo', 'Round And Big'], ['atkinson', 'Easy To Read']];
B.layouts = [['story', 'Words In The Picture'], ['top', 'Picture On Top'], ['bottom', 'Picture Below'], ['side', 'Picture At The Side'], ['full', 'Big Picture'], ['pic', 'Only A Picture'], ['two', 'Two Pictures'], ['text', 'Only Words'], ['chapter', 'New Chapter'], ['poem', 'Poem']];
B.covers = [['scene', 'Whole Picture'], ['poster', 'Poster'], ['frame', 'Frame'], ['band', 'Band'], ['panel', 'Big Picture'], ['plain', 'Classic']];
B.colors = ['#5b2a86', '#bc3265', '#2f7f78', '#2c5f9e', '#c2453d', '#c77a1b', '#3f7d4c', '#2b2f45', '#7a4a2b', '#8a3f7a', '#e9a7bd', '#f4dfae', '#cfe6f5', '#d7ecd2', '#ffffff', '#fdf3dc'];
B.size = function (m) { return B.sizes.filter(function (s) { return s[0] === m.size; })[0] || B.sizes[0]; };
var esc = B.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]; }); };
function known(list, v, d) { return list.some(function (x) { return x[0] === v; }) ? v : d; }
function hex(v, d) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : d; }
B.ink = function (c) { var n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#1f1534' : '#ffffff'; };

/* ---------- text: # heading, - list, * * * line, **bold**, *italic* ---------- */
function inline(s) { return esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*\n]*)\*/g, '$1<i>$2</i>'); }
B.html = function (t, poem) {
	var o = '', list = 0, gap = 0;
	String(t || '').split('\n').forEach(function (l) {
		var s = l.trim();
		if (list && !/^[-•] /.test(s)) { o += '</ul>'; list = 0; }
		if (!s) { gap = 1; return; }
		if (/^(\* ?){3,}$/.test(s)) o += '<p class="orn">* * *</p>';
		else if (/^#{1,3} /.test(s)) o += '<h4 dir="auto">' + inline(s.replace(/^#+ /, '')) + '</h4>';
		else if (/^[-•] /.test(s)) { if (!list) { o += '<ul>'; list = 1; } o += '<li dir="auto">' + inline(s.slice(2)) + '</li>'; }
		else o += '<p dir="auto"' + (gap && o ? ' class="gap"' : '') + '>' + inline(poem ? l.replace(/\s+$/, '') : s) + '</p>';
		gap = 0;
	});
	return o + (list ? '</ul>' : '');
};
B.plain = function (t) { return String(t || '').replace(/^#+ /gm, '').replace(/^[-•] /gm, '').replace(/\*+/g, ''); };

/* ---------- pictures ---------- */
B.ratio = function (p) { return p && p.ar === 'tall' ? '3/4' : p && p.ar === 'square' ? '1/1' : '4/3'; };
B.pic = function (p, cls) {
	if (!p) return '';
	if (p.img) return '<div class="pc ' + (cls || '') + '"><img data-img="' + esc(p.img) + '" alt=""></div>';
	return '<div class="pc sc ' + (cls || '') + '" style="aspect-ratio:' + B.ratio(p) + '">' + A.scene(p, 'preserveAspectRatio="xMidYMid meet"') + '</div>';
};
/* A picture that fills the whole page or cover. */
B.whole = function (m, p) {
	if (p.img) return '<div class="whole"><img data-img="' + esc(p.img) + '" alt=""></div>';
	return '<div class="whole">' + A.scene(A.shape(p, B.ar(m)), 'preserveAspectRatio="xMidYMax slice"') + '</div>';
};
B.ar = function (m) { return { square: 'square', wide: 'wide' }[B.size(m)[0]] || 'tall'; };
/* Fills in photos and drawings after the page is on the screen. Gives a promise when all are there. */
B.hydrate = function (el, token) {
	return Promise.all([].map.call(el.querySelectorAll('img[data-img]'), function (i) {
		return X.imageUrl(i.getAttribute('data-img'), token).then(function (u) {
			i.removeAttribute('data-img'); if (!u) { i.parentNode.classList.add('lost'); return; }
			return new Promise(function (ok) { i.onload = i.onerror = ok; i.src = u; });
		});
	}));
};

/* ---------- pages ---------- */
function shell(b, cls, inner, style, under) {
	var m = b.meta, z = B.size(m);
	return '<div class="pg z-' + z[0] + ' f-' + known(B.fonts, m.font, 'lora') + ' t-' + (/^[sml]$/.test(m.text) ? m.text : 'm') + ' ' + cls + '" style="--c1:' + hex(m.c1, '#5b2a86') + ';--c2:' + hex(m.c2, '#fdf3dc') + ';--i1:' + B.ink(hex(m.c1, '#5b2a86')) + ';--i2:' + B.ink(hex(m.c2, '#fdf3dc')) + ';' + (style || '') + '">' + (under || '') + '<div class="pi">' + inner + '</div></div>';
}
B.page = function (b, d, n) {
	var lay = known(B.layouts, d.lay, 'text'), poem = lay === 'poem', head = d.head ? '<h3 dir="auto">' + esc(d.head) + '</h3>' : '', text = '<div class="tx"><div class="ti">' + B.html(d.text, poem) + '</div></div>', p = B.pic(d.pic), cap = d.cap ? '<p class="cap" dir="auto">' + esc(d.cap) + '</p>' : '', o;
	var fig = p ? '<figure>' + p + cap + '</figure>' : '';
	if (lay === 'story' && d.pic) return shell(b, 'l-story haspic' + (!d.pic.img && A.dark(d.pic) ? ' dk' : '') + (d.pic.img ? ' ph' : ''), (d.text || d.head ? '<div class="box"><div class="tx"><div class="ti">' + head + B.html(d.text) + '</div></div></div>' : '') + (n && b.meta.nums !== false ? '<div class="no">' + n + '</div>' : ''), '', B.whole(b.meta, d.pic));
	if (lay === 'text' || lay === 'story') o = head + text;
	else if (lay === 'top') o = head + fig + text;
	else if (lay === 'bottom') o = head + text + fig;
	else if (lay === 'side') o = head + '<div class="row">' + fig + text + '</div>';
	else if (lay === 'full') o = fig + (d.text || d.head ? '<div class="box">' + head + text + '</div>' : '');
	else if (lay === 'pic') o = head + fig;
	else if (lay === 'two') o = head + '<div class="duo">' + fig + (d.pic2 ? '<figure>' + B.pic(d.pic2) + '</figure>' : '') + '</div>' + text;
	else if (lay === 'chapter') o = '<div class="chh">' + (B.chapterNo(b, d) ? '<span>Chapter ' + B.chapterNo(b, d) + '</span>' : '') + (head || '<h3>New Chapter</h3>') + '<i></i></div>' + fig + text;
	else o = head + text + fig;
	return shell(b, 'l-' + lay + (p ? ' haspic' : ''), o + (n && b.meta.nums !== false ? '<div class="no">' + n + '</div>' : ''));
};
B.chapterNo = function (b, d) { var n = 0, r = 0; b.order.some(function (i) { var q = b.pages[i] && b.pages[i].d; if (q && q.lay === 'chapter') { n++; if (q === d) { r = n; return true; } } return false; }); return r; };
function tsize(t, a) { var n = String(t || '').length; return n > 60 ? a * .55 : n > 38 ? a * .68 : n > 22 ? a * .82 : a; }
B.cover = function (b) {
	var m = b.meta, c = known(B.covers, m.cover, 'poster'), t = m.title || 'My Story Book', p = B.pic(m.pic, 'cp');
	var ti = '<h1 dir="auto" style="font-size:calc(' + tsize(t, c === 'plain' ? 12 : 11).toFixed(2) + ' * var(--u))">' + esc(t) + '</h1>' + (m.subtitle ? '<p class="sub" dir="auto">' + esc(m.subtitle) + '</p>' : ''), au = '<p class="au" dir="auto"><small>Written By</small>' + esc(m.author || 'Me') + '</p>';
	if (c === 'scene' && m.pic) return shell(b, 'cv cv-scene haspic' + (!m.pic.img && A.dark(m.pic) ? ' dk' : ''), '<div class="bd">' + ti + '</div>' + au, '', B.whole(m, m.pic));
	return shell(b, 'cv cv-' + c + (p ? ' haspic' : ''), c === 'band' ? (p || '<div class="pc cp none"></div>') + '<div class="bd">' + ti + au + '</div>' : c === 'panel' ? p + '<div class="bd">' + ti + '</div>' + au : '<div class="bd">' + ti + '</div>' + p + au);
};
B.back = function (b) { var m = b.meta; return shell(b, 'cv back', (m.blurb ? '<div class="blurb">' + B.html(m.blurb) + '</div>' : '<h2 dir="auto">' + esc(m.title || '') + '</h2>') + '<p class="au" dir="auto">' + esc(m.author || '') + '</p><p class="made">Made With Easy Peasy Story Book</p>'); };

/* The whole book in reading order: cover, title page, words for somebody, contents, the writer's pages, about the writer, back cover. */
B.all = function (b) {
	var m = b.meta, o = [{ k: 'cover', name: 'Cover', html: function () { return B.cover(b); } }], n = 0;
	o.push({ k: 'title', name: 'Title Page', html: function () { return shell(b, 'ttl', '<h2 dir="auto">' + esc(m.title || 'My Story Book') + '</h2>' + (m.subtitle ? '<p class="sub" dir="auto">' + esc(m.subtitle) + '</p>' : '') + '<i></i><p class="au" dir="auto"><small>Written By</small>' + esc(m.author || '') + '</p>'); } });
	if (m.dedication) o.push({ k: 'ded', name: 'For Somebody', html: function () { return shell(b, 'ded', '<div>' + B.html(m.dedication, 1) + '</div>'); } });
	var toc = m.toc ? B.toc(b) : [], per = B.size(m)[0] === 'book' ? 16 : 11, i;
	for (i = 0; i < toc.length; i += per) (function (part, first) { o.push({ k: 'toc', name: 'Contents', html: function () { return shell(b, 'toc', (first ? '<h2>Contents</h2>' : '') + part.map(function (t) { return '<p><span dir="auto">' + esc(t[0]) + '</span><b>' + t[1] + '</b></p>'; }).join('')); } }); })(toc.slice(i, i + per), !i);
	b.order.forEach(function (id) { var p = b.pages[id]; if (!p) return; var k = ++n; o.push({ k: 'page', id: id, n: k, name: 'Page ' + k, html: function () { return B.page(b, p.d, k); } }); });
	if (m.about) o.push({ k: 'about', name: 'About The Writer', html: function () { return shell(b, 'about', '<h2>About The Writer</h2><div class="tx"><div class="ti">' + B.html(m.about) + '</div></div>'); } });
	o.push({ k: 'back', name: 'Back Cover', html: function () { return B.back(b); } });
	return o;
};
B.toc = function (b) { var o = [], ch = b.order.some(function (i) { return b.pages[i] && b.pages[i].d.lay === 'chapter'; }); b.order.forEach(function (i, n) { var d = b.pages[i] && b.pages[i].d; if (d && (ch ? d.lay === 'chapter' : d.head)) o.push([d.head || 'New Chapter', n + 1]); }); return o; };

/* ---------- does the text fit? ---------- */
var lab = null;
function measure(b, d, text) {
	if (!lab) { lab = document.createElement('div'); lab.className = 'lab'; lab.setAttribute('aria-hidden', 'true'); document.body.appendChild(lab); }
	lab.innerHTML = B.page(b, Object.assign({}, d, { text: text }), 1);
	var t = lab.querySelector('.tx'), i = lab.querySelector('.ti');
	if (!t) return text ? 2 : 0;
	return i.offsetHeight / Math.max(1, t.clientHeight);
}
/* 0 = empty, 1 = the page is full, more than 1 = too much text */
B.fill = function (b, d) { return d.text ? measure(b, d, d.text) : 0; };
/* Finds where the text stops fitting: after a paragraph or a sentence if possible, else after a word. */
B.split = function (b, d) {
	var t = d.text, cuts = [], re = /\n+|[.!?…]["'”’)]*\s+|\s+/g, m, lo = 0, hi, mid;
	while ((m = re.exec(t))) cuts.push([m.index + m[0].length, m[0].indexOf('\n') >= 0 ? 3 : /[.!?…]/.test(m[0]) ? 2 : 1]);
	hi = cuts.length;
	while (lo < hi) { mid = (lo + hi) >> 1; if (measure(b, d, t.slice(0, cuts[mid][0])) <= 1) lo = mid + 1; else hi = mid; }
	if (!lo) return null;
	var best = lo - 1, i, last = cuts[best][0];
	for (i = lo - 1; i >= 0 && cuts[i][0] > last * .7; i--) if (cuts[i][1] >= 2) { best = i; break; }
	return [t.slice(0, cuts[best][0]).replace(/\s+$/, ''), t.slice(cuts[best][0]).replace(/^\s+/, '')];
};

/* ---------- on paper, or Save As PDF ---------- */
B.print = function (b, token) {
	var z = B.size(b.meta), box = document.createElement('div'), css = document.createElement('style');
	box.id = 'paper'; box.innerHTML = B.all(b).map(function (p) { return p.html(); }).join('');
	css.textContent = '@page{size:' + z[2] + 'mm ' + z[3] + 'mm;margin:0}#paper .pg{width:' + z[2] + 'mm;height:' + z[3] + 'mm;--u:' + z[2] / 100 + 'mm}';
	document.head.appendChild(css); document.body.appendChild(box);
	var pics = [].map.call(box.querySelectorAll('image'), function (i) { return new Promise(function (ok) { var m = new Image(); m.onload = m.onerror = ok; m.src = i.getAttribute('href'); }); });
	return Promise.all([B.hydrate(box, token), document.fonts.ready].concat(pics)).then(function () { return new Promise(function (ok) { setTimeout(ok, 120); }); }).then(function () {
		var t = document.title, done = function () { window.removeEventListener('afterprint', done); document.title = t; box.remove(); css.remove(); };
		document.title = b.meta.title || 'My Story Book'; window.addEventListener('afterprint', done);
		window.print();
	});
};

/* ---------- e-book file (EPUB 3) ---------- */
var CRC = null;
function crc(a) { var c, n, k; if (!CRC) { CRC = []; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } } c = 0xffffffff; for (n = 0; n < a.length; n++) c = CRC[(c ^ a[n]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(files) {
	var parts = [], dir = [], at = 0, enc = new TextEncoder(), now = new Date(), tm = now.getHours() << 11 | now.getMinutes() << 5, dt = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate();
	files.forEach(function (f) {
		var nm = enc.encode(f[0]), data = typeof f[1] === 'string' ? enc.encode(f[1]) : f[1], c = crc(data), h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
		h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
		e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true); e.setUint32(16, c, true); e.setUint32(20, data.length, true); e.setUint32(24, data.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, at, true);
		parts.push(h.buffer, nm, data); dir.push(e.buffer, nm); at += 30 + nm.length + data.length;
	});
	var size = dir.reduce(function (n, d) { return n + d.byteLength; }, 0), z = new DataView(new ArrayBuffer(22));
	z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true);
	return new Blob(parts.concat(dir, z.buffer), { type: 'application/epub+zip' });
}
function jpeg(cv) { return new Promise(function (ok) { cv.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, 'image/jpeg', .88); }); }
function toImage(blob) { return new Promise(function (ok) { var u = URL.createObjectURL(blob), i = new Image(); i.onload = function () { ok(i); URL.revokeObjectURL(u); }; i.onerror = function () { ok(null); }; i.src = u; }); }
/* A scene, photo or drawing as a canvas. */
B.canvas = function (p, w, token) {
	if (!p) return Promise.resolve(null);
	if (!p.img) return A.draw(p, w);
	return X.imageBlob(p.img, token).then(function (b) { return b && toImage(b); }).then(function (i) {
		if (!i) return null;
		var k = Math.min(1, w / i.naturalWidth), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
		g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return c;
	});
};
B.coverCanvas = function (b, w, token) {
	var m = b.meta, h = Math.round(w * 1.42), c = document.createElement('canvas'), g = c.getContext('2d'), c1 = hex(m.c1, '#5b2a86'), ink = B.ink(c1), F = { lora: 'Lora', nunito: 'Nunito', patrick: 'Patrick Hand', baloo: 'Baloo 2', atkinson: 'Atkinson Hyperlegible' }[known(B.fonts, m.font, 'lora')];
	c.width = w; c.height = h;
	return Promise.all([document.fonts.load('700 40px "' + F + '"').catch(function () {}), B.canvas(m.pic, Math.round(w * .84), token)]).then(function (r) {
		var p = r[1], y = h * .11, lines = [], size = w * .115, max = w * .84;
		g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center';
		function lay() { g.font = '700 ' + size + 'px "' + F + '", "Noto Nastaliq Urdu", serif'; lines = []; var q = ''; (m.title || 'My Story Book').split(/\s+/).forEach(function (x) { if (q && g.measureText(q + ' ' + x).width > max) { lines.push(q); q = x; } else q = (q + ' ' + x).trim(); }); lines.push(q); }
		lay(); while ((lines.length > 3 || lines.some(function (l) { return g.measureText(l).width > max; })) && size > w * .035) { size *= .92; lay(); }
		lines.forEach(function (l) { y += size * 1.05; g.fillText(l, w / 2, y); });
		if (m.subtitle) { g.font = '400 ' + w * .042 + 'px "' + F + '", serif'; y += w * .07; g.fillText(m.subtitle, w / 2, y, max); }
		if (p) { var top = y + w * .07, room = h * .86 - top, k = Math.min(max / p.width, room / p.height); if (k > 0) g.drawImage(p, (w - p.width * k) / 2, top + (room - p.height * k) / 2, p.width * k, p.height * k); }
		g.font = '700 ' + w * .055 + 'px "' + F + '", "Noto Nastaliq Urdu", serif'; g.fillText(m.author || '', w / 2, h * .945, max);
		return c;
	});
};
B.epub = function (b, token, step) {
	var m = b.meta, x = esc, id = 'urn:easypeasy:' + b.uid, files = [['mimetype', 'application/epub+zip'], ['META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>']], man = [], spine = [], nav = [], pics = 0;
	var title = m.title || 'My Story Book', author = m.author || 'Unknown Writer';
	function doc(name, t, body, cls) {
		files.push(['OEBPS/' + name + '.xhtml', '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en" xml:lang="en"><head><title>' + x(t) + '</title><link rel="stylesheet" type="text/css" href="book.css"/></head><body class="' + cls + '">' + body + '</body></html>']);
		man.push('<item id="' + name + '" href="' + name + '.xhtml" media-type="application/xhtml+xml"/>'); spine.push('<itemref idref="' + name + '"/>');
	}
	function image(p, alt) { return B.canvas(p, 1100, token).then(function (c) { if (!c) return ''; return jpeg(c).then(function (a) { var n = 'pic' + (++pics); files.push(['OEBPS/' + n + '.jpg', a]); man.push('<item id="' + n + '" href="' + n + '.jpg" media-type="image/jpeg"/>'); return '<div class="pic"><img src="' + n + '.jpg" alt="' + x(alt || '') + '"/></div>'; }); }); }
	return B.coverCanvas(b, 1000, token).then(jpeg).then(function (a) {
		files.push(['OEBPS/cover.jpg', a]); man.push('<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>');
		doc('cover', 'Cover', '<div class="pic"><img src="cover.jpg" alt="' + x(title) + '"/></div>', 'cover');
		doc('title', title, '<h1 dir="auto">' + x(title) + '</h1>' + (m.subtitle ? '<p class="sub">' + x(m.subtitle) + '</p>' : '') + '<p class="au">' + x(author) + '</p>', 'ttl');
		if (m.dedication) doc('dedication', 'For Somebody', B.html(m.dedication, 1), 'ded');
		var chap = b.order.some(function (i) { return b.pages[i] && b.pages[i].d.lay === 'chapter'; });
		return b.order.reduce(function (pr, pid, n) {
			return pr.then(function () {
				var d = b.pages[pid] && b.pages[pid].d; if (!d) return;
				if (step) step(n + 1, b.order.length);
				var lay = d.lay, name = 'p' + (n + 1);
				return image(lay === 'text' ? null : d.pic, d.cap).then(function (i1) { return image(lay === 'two' ? d.pic2 : null, '').then(function (i2) {
					var no = lay === 'chapter' ? B.chapterNo(b, d) : 0, h = d.head || (no ? 'New Chapter' : ''), head = h ? '<h2 dir="auto">' + (no ? '<span class="cn">Chapter ' + no + '</span> ' : '') + x(h) + '</h2>' : '', cap = d.cap && i1 ? '<p class="cap">' + x(d.cap) + '</p>' : '', t = '<div class="tx">' + B.html(d.text, lay === 'poem') + '</div>';
					doc(name, h || 'Page ' + (n + 1), lay === 'bottom' || lay === 'poem' ? head + t + i1 + cap : head + i1 + cap + i2 + t, 'page ' + (lay === 'poem' ? 'poem' : ''));
					if (chap ? no : d.head || !n) nav.push([h || 'Page ' + (n + 1), name]);
				}); });
			});
		}, Promise.resolve());
	}).then(function () {
		if (m.about) { doc('about', 'About The Writer', '<h2>About The Writer</h2>' + B.html(m.about), 'page'); nav.push(['About The Writer', 'about']); }
		if (!nav.length) nav.push([title, 'title']);
		files.push(['OEBPS/nav.xhtml', '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en" xml:lang="en"><head><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1><ol>' + nav.map(function (n) { return '<li><a href="' + n[1] + '.xhtml">' + x(n[0]) + '</a></li>'; }).join('') + '</ol></nav></body></html>']);
		files.push(['OEBPS/toc.ncx', '<?xml version="1.0" encoding="utf-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="' + id + '"/></head><docTitle><text>' + x(title) + '</text></docTitle><navMap>' + nav.map(function (n, i) { return '<navPoint id="n' + (i + 1) + '" playOrder="' + (i + 1) + '"><navLabel><text>' + x(n[0]) + '</text></navLabel><content src="' + n[1] + '.xhtml"/></navPoint>'; }).join('') + '</navMap></ncx>']);
		files.push(['OEBPS/book.css', 'body{margin:5%;line-height:1.55;font-family:serif}h1,h2,h4{line-height:1.2}h1,.ttl,.ded,.cap,.orn{text-align:center}.ttl,.ded{margin-top:28%}.cn{display:block;font-size:.6em;font-weight:normal}.pic{text-align:center;margin:0 0 1em}.pic img{max-width:100%;max-height:85vh}.cover{margin:0}.tx p{margin:0 0 .7em}.poem .tx p{margin:0}.poem .tx p.gap{margin-top:1em}.cap{font-style:italic;font-size:.9em}.sub{font-size:1.2em}.au{font-size:1.1em;font-weight:bold}']);
		files.push(['OEBPS/content.opf', '<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bid" xml:lang="en"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bid">' + id + '</dc:identifier><dc:title>' + x(title) + '</dc:title><dc:creator>' + x(author) + '</dc:creator><dc:language>en</dc:language>' + (m.blurb ? '<dc:description>' + x(m.blurb) + '</dc:description>' : '') + '<meta property="dcterms:modified">' + new Date().toISOString().replace(/\.\d+/, '') + '</meta><meta name="cover" content="cover-image"/></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/><item id="css" href="book.css" media-type="text/css"/>' + man.join('') + '</manifest><spine toc="ncx">' + spine.join('') + '</spine></package>']);
		return zip(files);
	});
};
B.fileName = function (b, ext) { return ((b.meta.title || 'my-story-book').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-|-$/g, '') || 'my-story-book') + '.' + ext; };
})();
