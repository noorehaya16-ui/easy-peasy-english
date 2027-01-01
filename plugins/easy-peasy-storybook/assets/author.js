/* Easy Peasy Story Book: the publishing side. Text that flows from page to page, the writer's own files,
   the cover as a picture, the e-book (EPUB 3), the manuscript (Word) and pages for a printing house. */
(function () {
'use strict';
var A = window.EPSB_ART, X = window.EPSB_STORE, B = window.EPSB_BOOK, t = B.typo;

/* ---------- text that flows on ---------- */
var SEP = { s: ' ', p: '\n', g: '\n\n' };
function follows(d) { return d && d.cont && !d.pic && !d.head && !d.other && (d.lay === 'text' || d.lay === 'poem'); }
B.follows = follows;
function join(a, b, c) { return !a ? b : !b ? a : a + (SEP[c] || '\n') + b; }
/* Puts the words of a page, and of the pages that continue it, back on pages that are exactly full.
   Nothing changes when there is no room. Gives { made, gone, first } or { need } or { tight }. */
B.reflow = function (b, id, limit) {
	var at = b.order.indexOf(id), d = b.pages[id].d, rest = d.text, own = [], out = [], lay = d.lay === 'poem' ? 'poem' : 'text', i, q, s;
	for (i = at + 1; i < b.order.length && follows(q = b.pages[b.order[i]].d); i++) { rest = join(rest, q.text, q.cont); own.push(b.order[i]); }
	var pages = B.pour(b, d, rest, lay); if (!pages) return { tight: 1 };
	if (b.order.length - own.length + pages.length - 1 > limit) return { need: b.order.length - own.length + pages.length - 1 };
	function put(p, text, cont) { if (p.d.text !== text || (p.d.cont || '') !== (cont || '')) { p.d.text = text; if (cont) p.d.cont = cont; p.dirty = (p.dirty || 0) + 1; } }
	put(b.pages[id], pages[0].t, d.cont);
	pages.slice(1).forEach(function (p, n) {
		var k = own[n]; if (!k) { k = X.id(10); b.order.splice(at + 1 + n, 0, k); b.pages[k] = { rev: 0, dirty: 1, d: { lay: lay, head: '', text: '', cap: '', beat: '', pic: null, pic2: null } }; }
		put(b.pages[k], p.t, p.c); out.push(k);
	});
	var gone = own.slice(pages.length - 1); gone.forEach(function (k) { b.order.splice(b.order.indexOf(k), 1); delete b.pages[k]; b.gone.push(k); });
	b.dirty = 1; return { made: Math.max(0, pages.length - 1 - own.length), gone: gone.length, first: out[0] || null };
};
/* Cuts a long text into pages. d = how the first page looks. */
B.pour = function (b, d, rest, lay) {
	var o = [], page = d, c = '', guard = 0, s;
	while (guard++ < 1200) {
		var piece = rest.slice(0, 7000);
		if (piece.length === rest.length && (!rest || B.fill(b, Object.assign({}, page, { text: rest })) <= 1) && rest.length <= 6000) { o.push({ t: rest, c: c }); return o; }
		s = B.split(b, Object.assign({}, page, { text: piece }));
		if (!s || !s[1]) { if (!o.length || piece.length < rest.length) return null; o.push({ t: rest, c: c }); return o; }
		o.push({ t: s[0], c: c }); c = s[2]; rest = s[1] + rest.slice(7000); page = { lay: lay, head: '', text: '', cont: c };
	}
	return null;
};
/* Pages where words fall off the end. */
B.over = function (b) { return b.order.filter(function (i) { var d = b.pages[i] && b.pages[i].d; return d && d.text && d.lay !== 'pic' && B.fill(b, d) > 1.001; }); };

/* ---------- the writer's own text ---------- */
var CH = /^(?:chapter|باب)\s+(?:\d{1,3}|[ivxlc]{1,7}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?(?:\s*[:.\-\u2013\u2014]\s*|\s+|$)(.*)$/i;
/* Lines -> parts of a book. Input: a text, or [[text, isHeading]]. */
B.parts = function (src) {
	var l = typeof src === 'string' ? src.replace(/\r\n?/g, '\n').split('\n').map(function (x) { return [x, 0]; }) : src, o = [], cur = null, txt = 0, blank = 0, open;
	l.forEach(function (x, i) { if (x[0].trim() && i) { if (!l[i - 1][0].trim()) blank++; txt++; } }); open = txt && blank / txt > .6;
	function start(h, c) { cur = { head: h.slice(0, 120), chapter: c, lines: [] }; o.push(cur); }
	l.forEach(function (x) {
		var s = x[0].replace(/[\t\u00a0]/g, ' ').trim(), m = s.length < 120 && CH.exec(s), front = s.length < 60 && B.FRONT.test(s) && !/[,;.!?]$|["”]/.test(s) && s.split(/\s+/).length < 4;
		if (m) return start(m[1].trim(), 1); if (s && (x[1] || front)) { if (cur && cur.chapter && !cur.head && !cur.lines.join('')) { cur.head = s.slice(0, 120); return; } return start(s, 1); }
		if (!cur) start('', 0); if (!s && open) return; cur.lines.push(s);
	});
	o.forEach(function (p) { p.text = p.lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(); delete p.lines; });
	return o.filter(function (p) { return p.text || p.chapter; });
};
/* Makes pages from the parts. Gives a list of page data, or null. */
B.partPages = function (b, parts) {
	var o = [], bad = false;
	parts.forEach(function (p) {
		var d = { lay: p.chapter ? 'chapter' : 'text', head: p.head, text: '', cap: '', beat: '', pic: null, pic2: null }, l = B.pour(b, d, p.text, 'text'); if (!l) { bad = true; return; }
		l.forEach(function (q, n) { o.push(n ? { lay: 'text', head: '', text: q.t, cap: '', beat: '', pic: null, pic2: null, cont: q.c } : Object.assign(d, { text: q.t })); });
	});
	return bad ? null : o;
};
function unzip(buf, want) {
	var v = new DataView(buf), e = buf.byteLength - 22, n, at, i, dec = new TextDecoder();
	while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) return Promise.resolve(null);
	n = v.getUint16(e + 10, true); at = v.getUint32(e + 16, true);
	for (i = 0; i < n; i++) {
		var nl = v.getUint16(at + 28, true), name = dec.decode(new Uint8Array(buf, at + 46, nl));
		if (name === want) {
			var how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), lo = v.getUint32(at + 42, true), from = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), data = new Uint8Array(buf, from, size);
			if (!how) return Promise.resolve(dec.decode(data)); if (!window.DecompressionStream) return Promise.resolve(null);
			return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
		}
		at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
	}
	return Promise.resolve(null);
}
/* A text file or a Word file. Gives something for B.parts, or null when the file cannot be read. */
B.readFile = function (f) {
	if (/\.docx$/i.test(f.name)) return f.arrayBuffer().then(function (a) { return unzip(a, 'word/document.xml'); }).then(function (x) {
		if (!x) return null; var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', o = [], d = new DOMParser().parseFromString(x, 'application/xml');
		[].forEach.call(d.getElementsByTagNameNS(W, 'p'), function (p) {
			var st = p.getElementsByTagNameNS(W, 'pStyle')[0], s = st ? st.getAttributeNS(W, 'val') || '' : '', q = '';
			[].forEach.call(p.getElementsByTagNameNS(W, 'r'), function (r) {
				var y = ''; [].forEach.call(r.childNodes, function (c) { if (c.localName === 't') y += c.textContent; else if (c.localName === 'tab') y += ' '; else if (c.localName === 'br' && c.getAttributeNS(W, 'type') !== 'page') y += '\n'; });
				var on = function (k) { var g = [].filter.call(r.childNodes, function (c) { return c.localName === 'rPr'; })[0], z = g && [].filter.call(g.childNodes, function (c) { return c.localName === k; })[0]; return z && !/^(0|false)$/.test(z.getAttributeNS(W, 'val') || ''); };
				if (y.trim() && !/^Heading/i.test(s)) { var mk = on('b') ? '**' : on('i') ? '*' : ''; if (mk) y = y.replace(/^(\s*)([\s\S]*?)(\s*)$/, function (a, b1, c1, d1) { return b1 + mk + c1 + mk + d1; }); }
				q += y;
			});
			q = q.replace(/\*\*(\s*)\*\*/g, '$1'); if (/^Title$|^Subtitle$/i.test(s)) return;
			q.split('\n').forEach(function (l) { o.push([l, /^(Heading ?1|berschrift1|Titre1)$/i.test(s) ? 1 : 0]); });
		});
		return o.some(function (l) { return l[0].trim(); }) ? o : null;
	}, function () { return null; });
	if (/\.(txt|md|text)$/i.test(f.name) || /^text\//.test(f.type)) return f.text().then(function (s) { return s.trim() ? s.replace(/^\ufeff/, '') : null; });
	return Promise.resolve(null);
};

/* ---------- the cover as a picture: exactly the cover the writer sees ---------- */
/* o: k = more on every side for cutting, h = height, html = another page than the front, back = keep the barcode corner empty */
B.coverCanvas = function (b, w, token, o) {
	o = o || {}; var z = B.size(b.meta), k0 = o.k || 0, u0 = w, h = (o.h || Math.round(w * z[3] / z[2])) + 2 * k0, box = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), m = b.meta, pro = B.isPro(m);
	if (pro) m = Object.assign({}, m, { pic: o.back ? B.backPic(m) : B.coverPic(m) });
	w = Math.round(w + 2 * k0); h = Math.round(h); cv.width = w; cv.height = h; box.className = 'lab'; box.style.width = w + 'px'; box.innerHTML = o.html || B.cover(b); document.body.appendChild(box);
	var pg = box.firstChild, pi0 = pg.querySelector('.pi'); pg.style.setProperty('--u', u0 / 100 + 'px', 'important'); pg.style.width = w + 'px'; pg.style.height = h + 'px'; pg.style.borderRadius = 0;
	if (k0 && !pg.classList.contains('cv-band')) { var ps = getComputedStyle(pi0); pi0.style.inset = ['top', 'right', 'bottom', 'left'].map(function (s) { return (parseFloat(ps[s]) || 0) + k0 + 'px'; }).join(' '); }
	if (o.back) { pi0.style.paddingBottom = 1.6 * 300 + 'px'; var fz = parseFloat(getComputedStyle(pi0).fontSize); while (pi0.scrollHeight > pi0.clientHeight + 2 && fz > 30) { fz *= .95; pi0.style.setProperty('font-size', fz + 'px', 'important'); } }
	var face = getComputedStyle(pg).fontFamily.split(',')[0];
	function rect(e) { var r = e.getBoundingClientRect(), o = pg.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; }
	function round(r, k) { k = Math.min(k, r.w / 2, r.h / 2); g.beginPath(); g.moveTo(r.x + k, r.y); g.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, k); g.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, k); g.arcTo(r.x, r.y + r.h, r.x, r.y, k); g.arcTo(r.x, r.y, r.x + r.w, r.y, k); g.closePath(); }
	function each(s, x, y, ls, line) { var f = line ? 'strokeText' : 'fillText'; if (!ls) { g[f](s, x, y); return; } if ('letterSpacing' in g) { g.letterSpacing = ls + 'px'; g[f](s, x, y); g.letterSpacing = '0px'; return; } for (var i = 0; i < s.length; i++) g[f](s[i], x + g.measureText(s.slice(0, i)).width + ls * i, y); }
	/* a box with its own corners: k = the two at the top, j = the two below */
	function corners(r, k, j) { var q = Math.min(r.w / 2, r.h / 2); k = Math.min(k, q); j = Math.min(j, q); g.beginPath(); g.moveTo(r.x + k, r.y); g.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, k); g.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, j); g.arcTo(r.x, r.y + r.h, r.x, r.y, j); g.arcTo(r.x, r.y, r.x + r.w, r.y, k); g.closePath(); }
	function words(n, cs) {
		var re = /\S+/g, q, up = cs.textTransform === 'uppercase', dy;
		g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; g.fillStyle = cs.color; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.direction = 'ltr';
		var glow = cs.textShadow !== 'none' ? cs.textShadow.match(/rgba?\([^)]*\)[^,]*/g) || [] : [];
		while ((q = re.exec(n.textContent))) {
			var r = document.createRange(); r.setStart(n, q.index); r.setEnd(n, q.index + q[0].length); var rs = [].slice.call(r.getClientRects()), o = pg.getBoundingClientRect(); if (!rs.length) continue;
			var bits = [[q[0], rs[0]]];
			if (rs.length > 1 && rs[1].top > rs[0].top + 2) { bits = []; var k0 = 0, k, ch = document.createRange(), top = null, first = null; for (k = 0; k < q[0].length; k++) { ch.setStart(n, q.index + k); ch.setEnd(n, q.index + k + 1); var c = ch.getClientRects()[0]; if (!c) continue; if (top != null && c.top > top + 2) { bits.push([q[0].slice(k0, k), first]); k0 = k; first = null; } first = first || c; top = c.top; } bits.push([q[0].slice(k0), first]); }
			bits.forEach(function (x) {
				var s = up ? x[0].toUpperCase() : x[0], tm = g.measureText(s), a = tm.fontBoundingBoxAscent || parseFloat(cs.fontSize) * .95, de = tm.fontBoundingBoxDescent || parseFloat(cs.fontSize) * .25; dy = x[1].top - o.top + (x[1].height - a - de) / 2 + a;
				var ls = parseFloat(cs.letterSpacing) || 0, sw = parseFloat(cs.webkitTextStrokeWidth) || 0, X0 = x[1].left - o.left, put = function () { if (sw) { g.lineWidth = sw; g.lineJoin = 'round'; g.strokeStyle = cs.webkitTextStrokeColor; each(s, X0, dy, ls, 1); } each(s, X0, dy, ls); };
				glow.forEach(function (sh) { var px = sh.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) || []; g.save(); g.shadowColor = sh.match(/rgba?\([^)]*\)/)[0]; g.shadowOffsetX = parseFloat(px[0]) || 0; g.shadowOffsetY = parseFloat(px[1]) || 0; g.shadowBlur = parseFloat(px[2]) || 0; if (sw) { g.lineWidth = sw; g.lineJoin = 'round'; g.strokeStyle = cs.webkitTextStrokeColor; each(s, X0, dy, ls, 1); } else each(s, X0, dy, ls); g.restore(); });
				put();
			});
		}
	}
	function fit(im, iw, ih, r, how, rad) { var k = how === 'cover' ? Math.max(r.w / iw, r.h / ih) : Math.min(r.w / iw, r.h / ih), y = how === 'cover' ? (r.h - ih * k) / 2 : (r.h - ih * k) / 2; g.save(); if (rad) round(r, rad); else { g.beginPath(); g.rect(r.x, r.y, r.w, r.h); } g.clip(); g.drawImage(im, r.x + (r.w - iw * k) / 2, r.y + y, iw * k, ih * k); g.restore(); }
	function rr(e) { return parseFloat(getComputedStyle(e).borderTopLeftRadius) || parseFloat(getComputedStyle(e.parentNode).borderTopLeftRadius) || 0; }
	function draw(e) {
		var cs = getComputedStyle(e), r = rect(e), c = cs.backgroundColor, bw = parseFloat(cs.borderTopWidth) || 0, k = parseFloat(cs.borderTopLeftRadius) || 0, tag = e.tagName.toLowerCase();
		if (tag === 'img') { if (e.naturalWidth) fit(e, e.naturalWidth, e.naturalHeight, r, cs.objectFit === 'cover' ? 'cover' : 'contain', e.closest('.whole') ? 0 : rr(e)); return Promise.resolve(); }
		if (tag === 'svg') {
			var whole = e.closest('.whole'), p = whole ? B.sized(m.pic, whole.getAttribute('data-ar') || B.ar(m), +whole.getAttribute('data-k') || 1) : m.pic;
			return A.draw(p, Math.round(w * (whole ? 1.15 : 1))).then(function (im) { if (!im) return; if (!whole) return fit(im, im.width, im.height, r, 'contain', rr(e)); var q = Math.max(r.w / im.width, r.h / im.height); g.drawImage(im, r.x + (r.w - im.width * q) / 2, r.y + r.h - im.height * q, im.width * q, im.height * q); });
		}
		if (cs.backgroundImage.indexOf('linear-gradient') === 0) {
			var down = !/to top/.test(cs.backgroundImage), gr = g.createLinearGradient(0, down ? r.y : r.y + r.h, 0, down ? r.y + r.h : r.y); (cs.backgroundImage.match(/rgba?\([^)]*\) [\d.]+%/g) || []).forEach(function (q) { gr.addColorStop(Math.min(1, parseFloat(q.split(') ')[1]) / 100), q.split(') ')[0] + ')'); }); g.fillStyle = gr; g.fillRect(r.x, r.y, r.w, r.h);
		}
		if (e.classList.contains('win')) {
			var kb = parseFloat(cs.borderBottomLeftRadius) || 0; g.save(); corners(r, k, kb); g.clip(); return draw(e.firstChild).then(function () { g.restore(); if (bw) { g.strokeStyle = cs.borderTopColor; g.lineWidth = bw; corners({ x: r.x + bw / 2, y: r.y + bw / 2, w: r.w - bw, h: r.h - bw }, k - bw / 2, kb - bw / 2); g.stroke(); } });
		}
		if (c !== 'transparent' && !/, 0\)$/.test(c) && r.w) { g.fillStyle = c; round(r, k); g.fill(); }
		if (bw && cs.borderTopStyle !== 'none') { g.strokeStyle = cs.borderTopColor; g.lineWidth = bw; round({ x: r.x + bw / 2, y: r.y + bw / 2, w: r.w - bw, h: r.h - bw }, Math.max(0, k - bw / 2)); g.stroke(); }
		var kids = [].slice.call(e.childNodes); if (cs.display === 'flex') kids.sort(function (x, y) { return (x.nodeType === 1 ? +getComputedStyle(x).order : 0) - (y.nodeType === 1 ? +getComputedStyle(y).order : 0); });
		return kids.reduce(function (pr, n) { return pr.then(function () { if (n.nodeType === 3) return words(n, cs); if (n.nodeType === 1) return draw(n); }); }, Promise.resolve());
	}
	return (pro ? B.coverFonts(m) : Promise.resolve()).then(function () { return Promise.all([B.hydrate(box, token)].concat([400, 700].map(function (q) { return document.fonts.load(q + ' 40px ' + face, m.title || 'A').catch(function () {}); }), [document.fonts.ready])); }).then(function () { return draw(pg); }).then(function () { box.remove(); return cv; }, function (e) { box.remove(); throw e; });
};

/* ---------- e-book file (EPUB 3) ---------- */
/* Pages of one chapter become one part, so the text runs on without holes, as in every e-book. */
B.sections = function (b) {
	var o = [], cur = null, chap = b.order.some(function (i) { return b.pages[i] && b.pages[i].d.lay === 'chapter'; });
	b.order.forEach(function (id, n) {
		var d = b.pages[id] && b.pages[id].d; if (!d) return;
		var run = cur && !d.head && d.lay !== 'chapter' && (d.lay !== 'poem' || d.cont) && (follows(d) || chap), pics = d.lay === 'text' ? [] : [d.pic, d.lay === 'two' ? d.pic2 : null].filter(Boolean), last;
		if (!run) { cur = { n: n + 1, d: d, no: d.lay === 'chapter' ? B.chapterNo(b, d) : 0, head: d.head, poem: d.lay === 'poem', bits: [] }; o.push(cur); }
		var words = d.lay === 'pic' ? '' : d.text, img = pics.map(function (p, k) { return { pic: p, cap: k ? '' : d.cap || '' }; });
		last = cur.bits[cur.bits.length - 1];
		if (!img.length && last && last.text != null) { last.text = join(last.text, words, d.cont || 'p'); return; }
		var late = d.lay === 'bottom' || d.lay === 'poem'; if (!late) cur.bits = cur.bits.concat(img); if (words) cur.bits.push({ text: words, poem: d.lay === 'poem' }); if (late) cur.bits = cur.bits.concat(img);
	});
	return o;
};
B.epub = function (b, token, step) {
	var m = b.meta, x = t, id = 'urn:easypeasy:' + b.uid, files = [['mimetype', 'application/epub+zip'], ['META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>']], man = [], spine = [], nav = [], pics = 0, secs = B.sections(b);
	var title = m.title || 'My Story Book', author = m.author || 'Unknown Writer', isbn = String(m.isbn || '').replace(/[^0-9Xx]/g, '').toUpperCase(), seen = {};
	function doc(name, ti, body, cls, type) {
		files.push(['OEBPS/' + name + '.xhtml', '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="' + B.lang(b) + '" xml:lang="' + B.lang(b) + '"><head><title>' + x(ti) + '</title><link rel="stylesheet" type="text/css" href="book.css"/></head><body class="' + cls + '"><section' + (type ? ' epub:type="' + type + '"' : '') + '>' + body + '</section></body></html>']);
		man.push('<item id="' + name + '" href="' + name + '.xhtml" media-type="application/xhtml+xml"/>'); spine.push('<itemref idref="' + name + '"' + (name === 'cover' ? ' linear="no"' : '') + '/>');
	}
	function image(p, alt) {
		var key = JSON.stringify(p), tag = function (n) { return '<div class="pic"><img src="' + n + '.jpg" alt="' + x(alt || '') + '"/></div>'; }; if (seen[key]) return Promise.resolve(tag(seen[key]));
		return B.canvas(p, 1400, token).then(function (c) { if (!c) return ''; return B.jpeg(c).then(function (a) { var n = 'pic' + (++pics); seen[key] = n; files.push(['OEBPS/' + n + '.jpg', a]); man.push('<item id="' + n + '" href="' + n + '.jpg" media-type="image/jpeg"/>'); return tag(n); }); });
	}
	return B.storeCover(b, token).then(B.jpeg).then(function (a) {
		files.push(['OEBPS/cover.jpg', a]); man.push('<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>');
		doc('cover', 'Cover', '<div class="pic"><img src="cover.jpg" alt="' + x('Cover of ' + title) + '"/></div>', 'cover', 'cover');
		doc('title', title, '<h1 dir="auto">' + x(title) + '</h1>' + (m.subtitle ? '<p class="sub">' + x(m.subtitle) + '</p>' : '') + '<p class="au">' + x(author) + '</p>', 'ttl', 'titlepage');
		if (m.rights !== false) doc('copyright', 'Copyright', B.rights(b), 'copy', 'copyright-page');
		if (m.dedication) doc('dedication', 'For Somebody', B.html(m.dedication, 1), 'ded', 'dedication');
		var chap = secs.some(function (s) { return s.d.lay === 'chapter'; });
		return secs.reduce(function (pr, s, n) {
			return pr.then(function () {
				if (step) step(n + 1, secs.length);
				var h = s.d.lay === 'chapter' ? s.head || (s.no ? '' : 'New Chapter') : s.head, name = 'p' + s.n, head = h || s.no ? '<h2 dir="auto">' + (s.no ? '<span class="cn">Chapter ' + s.no + '</span>' + (h ? ' ' : '') : '') + x(h || '') + '</h2>' : '';
				return s.bits.reduce(function (q, k) { return q.then(function (o) { return k.pic ? image(k.pic, k.cap || s.head).then(function (i) { return o + i + (k.cap && i ? '<p class="cap">' + x(k.cap) + '</p>' : ''); }) : o + '<div class="tx' + (k.poem ? ' poem' : '') + '">' + B.html(k.text, k.poem) + '</div>'; }); }, Promise.resolve(head)).then(function (body) {
					var label = B.label(s.no, h) || 'Page ' + s.n; doc(name, label, body || '<p></p>', 'page', s.d.lay === 'chapter' ? 'chapter' : '');
					if (chap ? s.d.lay === 'chapter' : s.head || !n) nav.push([label, name]);
				});
			});
		}, Promise.resolve());
	}).then(function () {
		if (m.about) { doc('about', 'About The Writer', '<h2>About The Writer</h2>' + B.html(m.about), 'page', 'appendix'); nav.push(['About The Writer', 'about']); }
		if (!nav.length) nav.push([title, 'title']);
		var first = secs.length ? 'p' + secs[0].n : 'title', book = m.para === 'book';
		files.push(['OEBPS/nav.xhtml', '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="' + B.lang(b) + '" xml:lang="' + B.lang(b) + '"><head><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1><ol>' + nav.map(function (n) { return '<li><a href="' + n[1] + '.xhtml">' + x(n[0]) + '</a></li>'; }).join('') + '</ol></nav><nav epub:type="landmarks" id="landmarks" hidden="hidden"><ol><li><a epub:type="cover" href="cover.xhtml">Cover</a></li><li><a epub:type="bodymatter" href="' + first + '.xhtml">Start</a></li></ol></nav></body></html>']);
		files.push(['OEBPS/toc.ncx', '<?xml version="1.0" encoding="utf-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="' + id + '"/></head><docTitle><text>' + x(title) + '</text></docTitle><navMap>' + nav.map(function (n, i) { return '<navPoint id="n' + (i + 1) + '" playOrder="' + (i + 1) + '"><navLabel><text>' + x(n[0]) + '</text></navLabel><content src="' + n[1] + '.xhtml"/></navPoint>'; }).join('') + '</navMap></ncx>']);
		files.push(['OEBPS/book.css', 'body{margin:5%;line-height:1.55;font-family:serif}h1,h2,h4{line-height:1.2}h1,.ttl,.ded,.cap,.orn{text-align:center}h2{text-align:center;margin:1.5em 0 1.2em}.ttl,.ded{margin-top:28%}.copy{font-size:.9em}.cn{display:block;font-size:.6em;font-weight:normal}.pic{text-align:center;margin:0 0 1em}.pic img{max-width:100%;max-height:85vh}.cover{margin:0}' + (book ? '.tx p{margin:0;text-indent:1.4em;text-align:justify}.tx p:first-child,.tx p.gap,.tx h4+p,.tx .orn,.tx .orn+p{text-indent:0}.tx p.gap{margin-top:1.4em}' : '.tx p{margin:0 0 .7em}') + '.tx .orn{margin:1em 0;text-align:center}.poem p{margin:0;text-indent:0;text-align:center}.poem p.gap{margin-top:1em}.cap{font-style:italic;font-size:.9em}.sub{font-size:1.2em}.au{font-size:1.1em;font-weight:bold}']);
		files.push(['OEBPS/content.opf', '<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bid" xml:lang="en"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bid">' + id + '</dc:identifier>' + (B.isbnOk(isbn) ? '<dc:identifier>urn:isbn:' + isbn + '</dc:identifier>' : '') + '<dc:title>' + x(title) + '</dc:title><dc:creator>' + x(author) + '</dc:creator><dc:language>' + B.lang(b) + '</dc:language><dc:date>' + B.year(b) + '</dc:date>' + (m.rights !== false ? '<dc:rights>' + x('Copyright © ' + B.year(b) + ' ' + (m.holder || author)) + '</dc:rights>' : '') + (m.blurb ? '<dc:description>' + x(m.blurb) + '</dc:description>' : '') + '<meta property="dcterms:modified">' + new Date().toISOString().replace(/\.\d+/, '') + '</meta><meta property="schema:accessMode">textual</meta>' + (pics ? '<meta property="schema:accessMode">visual</meta>' : '') + '<meta property="schema:accessibilityFeature">tableOfContents</meta><meta property="schema:accessibilityFeature">readingOrder</meta><meta property="schema:accessibilityFeature">displayTransformability</meta><meta property="schema:accessibilityHazard">none</meta><meta name="cover" content="cover-image"/></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/><item id="css" href="book.css" media-type="text/css"/>' + man.join('') + '</manifest><spine toc="ncx">' + spine.join('') + '</spine></package>']);
		return B.zip(files, 'application/epub+zip');
	});
};

/* ---------- the manuscript for an editor: Word file, words only, double lines ---------- */
B.docx = function (b) {
	var m = b.meta, x = function (s) { return t(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }, W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', o = '';
	function run(s, pr) { return '<w:r>' + (pr ? '<w:rPr>' + pr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + x(s) + '</w:t></w:r>'; }
	function rich(s) { return B.typoRaw(s).split(/(\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*)/).map(function (q) { return !q ? '' : /^\*\*.+\*\*$/.test(q) ? run(q.slice(2, -2), '<w:b/>') : /^\*.+\*$/.test(q) ? run(q.slice(1, -1), '<w:i/>') : run(q); }).join(''); }
	function para(style, inner, extra) { o += '<w:p><w:pPr>' + (style ? '<w:pStyle w:val="' + style + '"/>' : '') + (extra || '') + '</w:pPr>' + inner + '</w:p>'; }
	para('Title', run(m.title || 'My Story Book')); if (m.subtitle) para('Subtitle', run(m.subtitle)); para('Subtitle', run('by ' + (m.author || ''))); para('Subtitle', run('About ' + X.words(b) + ' words'));
	B.sections(b).forEach(function (s, n) {
		if (s.d.lay === 'chapter') para('Heading1', run(B.label(s.no, s.head) || 'New Chapter')); else if (s.head) para('Heading2', run(s.head), n ? '' : '<w:pageBreakBefore/>'); else if (!n) para('', '', '<w:pageBreakBefore/>');
		s.bits.forEach(function (k) {
			if (k.pic) { para('Note', run('[Picture' + (k.cap ? ': ' + k.cap : '') + ']')); return; }
			String(k.text).split('\n').forEach(function (l) { var q = l.trim(); if (!q) return para('Note', ''); if (/^(\* ?){3,}$/.test(q)) return para('Note', run('* * *')); if (/^#{1,3} /.test(q)) return para('Heading2', rich(q.replace(/^#+ /, ''))); if (/^[-•] /.test(q)) return para('ListParagraph', rich('\u2022 ' + q.slice(2))); para(k.poem ? 'Poem' : '', rich(q)); });
		});
	});
	function st(id, name, ppr, rpr, base) { return '<w:style w:type="paragraph" w:styleId="' + id + '"' + (id === 'Normal' ? ' w:default="1"' : '') + '><w:name w:val="' + name + '"/>' + (base === 0 ? '' : '<w:basedOn w:val="Normal"/>') + '<w:pPr>' + ppr + '</w:pPr><w:rPr>' + rpr + '</w:rPr></w:style>'; }
	var F = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>', head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
	return B.zip([
		['[Content_Types].xml', head + '<Types xmlns="' + P + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
		['_rels/.rels', head + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="r1" Type="' + R + '/officeDocument" Target="word/document.xml"/><Relationship Id="r2" Type="' + P + 'relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
		['docProps/core.xml', head + '<cp:coreProperties xmlns:cp="' + P + 'metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + x(m.title || '') + '</dc:title><dc:creator>' + x(m.author || '') + '</dc:creator></cp:coreProperties>'],
		['word/_rels/document.xml.rels', head + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="s1" Type="' + R + '/styles" Target="styles.xml"/><Relationship Id="h1" Type="' + R + '/header" Target="header1.xml"/></Relationships>'],
		['word/header1.xml', head + '<w:hdr ' + W + '><w:p><w:pPr><w:jc w:val="right"/></w:pPr>' + run((m.author || '').split(' ').pop() + ' / ' + (m.title || '') + ' / ') + '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:hdr>'],
		['word/styles.xml', head + '<w:styles ' + W + '>' + st('Normal', 'Normal', '<w:spacing w:after="0" w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/>', F + '<w:sz w:val="24"/><w:szCs w:val="24"/>', 0) + st('Title', 'Title', '<w:spacing w:before="4800"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="36"/>') + st('Subtitle', 'Subtitle', '<w:ind w:firstLine="0"/><w:jc w:val="center"/>', '') + st('Heading1', 'heading 1', '<w:pageBreakBefore/><w:spacing w:before="1440" w:after="480"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="28"/>') + st('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="240"/><w:ind w:firstLine="0"/><w:outlineLvl w:val="1"/>', '<w:b/>') + st('ListParagraph', 'List Paragraph', '<w:ind w:left="720" w:firstLine="0"/>', '') + st('Poem', 'Poem', '<w:ind w:firstLine="0"/><w:jc w:val="center"/>', '') + st('Note', 'Note', '<w:ind w:firstLine="0"/><w:jc w:val="center"/>', '') + '</w:styles>'],
		['word/document.xml', head + '<w:document ' + W + ' xmlns:r="' + R + '"><w:body>' + o + '<w:sectPr><w:headerReference w:type="default" r:id="h1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>']
	], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
};
})();
