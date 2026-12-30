/* Easy Peasy Social: draws a branded picture on a canvas. EPSOCard.draw(canvas, card, site) */
(function () {
	'use strict';
	var SIZES = { square: [1080, 1080], portrait: [1080, 1350], landscape: [1200, 630], story: [1080, 1920], wide: [1200, 675] };
	var LOOKS = {
		purple: { bg: '#682872', shape: '#7d3a88', ink: '#ffffff', soft: '#f6dcea', tag: '#bc3265', tagInk: '#ffffff', panel: '#ffffff', panelInk: '#4a1a52' },
		pink: { bg: '#bc3265', shape: '#cb4c7b', ink: '#ffffff', soft: '#ffe6ef', tag: '#682872', tagInk: '#ffffff', panel: '#ffffff', panelInk: '#4a1a52' },
		blush: { bg: '#fbe3ec', shape: '#f6d0de', ink: '#5a2063', soft: '#7a4a80', tag: '#bc3265', tagInk: '#ffffff', panel: '#ffffff', panelInk: '#4a1a52' },
		cream: { bg: '#fff6ea', shape: '#fde6cf', ink: '#5a2063', soft: '#7a4a80', tag: '#682872', tagInk: '#ffffff', panel: '#ffffff', panelInk: '#4a1a52' }
	};
	var HEAD = 'EPSO Head, sans-serif', BODY = 'EPSO Body, sans-serif';

	function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

	function wrap(c, text, width) {
		var lines = [], line = '';
		String(text).split(/\s+/).forEach(function (w) {
			var t = line ? line + ' ' + w : w;
			if (line && c.measureText(t).width > width) { lines.push(line); line = w; } else line = t;
		});
		if (line) lines.push(line);
		return lines;
	}

	/* Biggest size (max down to min) at which the text fits the box. */
	function fit(c, text, weight, font, max, min, width, height, lead) {
		for (var s = max; ; s -= 2) {
			c.font = weight + ' ' + s + 'px ' + font;
			var l = wrap(c, text, width);
			var wide = l.some(function (x) { return c.measureText(x).width > width; });
			if ((l.length * s * lead <= height && !wide) || s <= min) return { size: s, lines: l, h: l.length * s * lead, font: c.font, lead: s * lead };
		}
	}
	function put(c, f, x, y, color, off) {
		if (off) return y + f.h;
		c.font = f.font; c.fillStyle = color; c.textBaseline = 'middle';
		f.lines.forEach(function (l, i) { c.fillText(l, x, y + f.lead * (i + 0.5)); });
		return y + f.h;
	}

	/* Tick and cross are drawn, so they look the same on every phone. */
	function mark(c, x, y, r, good) {
		c.fillStyle = good ? '#2e8b57' : '#c62f4b';
		c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
		c.strokeStyle = '#fff'; c.lineWidth = r * 0.26; c.lineCap = c.lineJoin = 'round'; c.beginPath();
		if (good) { c.moveTo(x - r * 0.42, y + r * 0.02); c.lineTo(x - r * 0.1, y + r * 0.36); c.lineTo(x + r * 0.46, y - r * 0.34); }
		else { c.moveTo(x - r * 0.34, y - r * 0.34); c.lineTo(x + r * 0.34, y + r * 0.34); c.moveTo(x + r * 0.34, y - r * 0.34); c.lineTo(x - r * 0.34, y + r * 0.34); }
		c.stroke();
	}

	/*
	 * o (only for videos): part = 'bg', 'head' or a row number draws just that layer; size = story or wide.
	 * Returns how many rows the card has.
	 */
	function draw(cv, card, site, o) {
		if (o) card = Object.assign({}, card, { size: o.size });
		function show(x) { return !o || o.part === x; }
		var wh = SIZES[card.size] || SIZES.portrait, W = wh[0], H = wh[1], k = LOOKS[card.color] || LOOKS.purple;
		var film = card.size === 'wide', zoom = film ? 1.6 : 1, story = card.size === 'story';
		cv.width = W * zoom; cv.height = H * zoom;
		var c = cv.getContext('2d'), wideCard = W > H, m = wideCard ? 64 : 84, iw = W - m * 2;
		c.scale(zoom, zoom);
		c.textAlign = 'left'; c.textBaseline = 'middle';
		if (show('bg')) {
		c.fillStyle = k.bg; c.fillRect(0, 0, W, H);
		c.fillStyle = k.shape;
		c.beginPath(); c.arc(W * 0.98, H * 0.03, W * 0.27, 0, 7); c.fill();
		c.beginPath(); c.arc(W * 0.03, H * 1.0, W * 0.2, 0, 7); c.fill();

		/* Brand line at the bottom */
		}
		var fy = story ? H - 400 : H - m * 0.82; // the apps put their own buttons over the bottom of a reel
		if (show('bg')) {
		c.textBaseline = 'middle';
		c.font = '600 ' + (wideCard ? 28 : 34) + 'px ' + HEAD; c.fillStyle = k.ink; c.fillText('Easy Peasy English', m, fy);
		c.font = '700 ' + (wideCard ? 24 : 28) + 'px ' + BODY; c.fillStyle = k.soft; c.textAlign = 'right'; c.fillText(site, W - m, fy); c.textAlign = 'left';
		}

		var top = story ? 230 : m, bottom = fy - (story ? 230 : zoom > 1 ? 125 : wideCard ? 40 : 62), room, gap = wideCard ? 20 : 36;
		if (card.tag) {
			var ts = film ? 30 : wideCard ? 26 : 32;
			c.font = '800 ' + ts + 'px ' + BODY;
			var tw = c.measureText(card.tag).width;
			if (show('head')) {
				c.textBaseline = 'middle'; c.fillStyle = k.tag; rr(c, m, top, tw + ts * 1.7, ts * 2, ts); c.fill();
				c.fillStyle = k.tagInk; c.fillText(card.tag, m + ts * 0.85, top + ts * 1.04);
			}
			top += ts * 2 + gap;
		}
		room = bottom - top;
		var pts = (card.points || []).filter(Boolean), boxed = pts.length && card.style !== 'bold' && card.style !== 'quote';
		if (!boxed) pts = [];
		/* A wide card with a longer list: words on the left, list on the right. */
		var side = wideCard && pts.length > 2, hw = side ? iw * 0.42 : iw, lx = side ? m + iw * 0.47 : m, lw = side ? iw * 0.53 : iw, fullTop = story ? top : m;

		var big = card.style === 'word' ? 170 : (boxed ? 104 : 140);
		if (wideCard) big = Math.round(big * (film ? 0.84 : 0.62));
		if (story) big = Math.round(big * 1.25);
		var h = fit(c, card.headline || '', '600', HEAD, big, 34, hw, room * (side ? 0.66 : boxed ? 0.32 : 0.7), 1.12);
		var s = card.sub ? fit(c, card.sub, '700', BODY, film ? 46 : wideCard ? 34 : story ? 62 : 48, 22, hw, room * (boxed && !side ? 0.13 : 0.22), 1.3) : null;
		var used = h.h + (s ? s.h + gap * 0.5 : 0);

		var rows = [], pad = film ? 25 : wideCard ? 18 : story ? 42 : 30, rg = wideCard ? 12 : story ? 30 : 20, r = film ? 25 : wideCard ? 17 : story ? 34 : 27, boxH = 0;
		if (boxed) {
			var left = side ? bottom - fullTop : room - used - gap, size = film ? 48 : wideCard ? 32 : story ? 64 : 46;
			for (; size >= 18; size -= 2) {
				rows = pts.map(function (p) { return fit(c, p, '700', BODY, size, size, lw - pad * 3 - r * 2, 1e4, 1.28); });
				boxH = rows.reduce(function (a, f) { return a + f.h + pad * 2; }, rg * (rows.length - 1));
				if (boxH <= left) break;
			}
		}
		/* Without a list the message sits in the middle; with a list everything starts under the tag and shares the spare room. */
		var spare = room - used - (boxed && !side ? boxH + gap : 0), y = top + Math.max(0, boxed && !side ? spare * 0.3 : spare * 0.45);
		if (card.style === 'quote') {
			if (show('head')) { c.fillStyle = k.tag; rr(c, m, y - gap, wideCard ? 80 : 130, wideCard ? 10 : 14, 7); c.fill(); }
			y += gap * 0.4;
		}
		y = put(c, h, m, y, k.ink, !show('head'));
		if (s) y = put(c, s, m, y + gap * 0.5, k.soft, !show('head'));
		y = side ? fullTop + Math.max(0, (bottom - fullTop - boxH) / 2) : y + gap + (boxed ? Math.max(0, spare * 0.2) : 0);
		rows.forEach(function (f, i) {
			var bh = f.h + pad * 2;
			if (!show(i)) { y += bh + rg; return; }
			c.fillStyle = k.panel; rr(c, lx, y, lw, bh, wideCard ? 20 : 32); c.fill();
			var cx = lx + pad + r, cy = y + bh / 2;
			if (card.style === 'compare') mark(c, cx, cy, r, i > 0);
			else {
				c.fillStyle = '#bc3265'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
				if (card.style === 'list') {
					c.fillStyle = '#fff'; c.font = '600 ' + r * 1.15 + 'px ' + HEAD; c.textAlign = 'center'; c.fillText(i + 1, cx, cy + 1); c.textAlign = 'left';
				} else { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, r * 0.32, 0, 7); c.fill(); }
			}
			put(c, f, lx + pad * 2 + r * 2, y + pad, k.panelInk);
			y += bh + rg;
		});
		return rows.length;
	}

	var ready;
	function fonts() {
		return ready || (ready = Promise.all([document.fonts.load('600 40px "EPSO Head"'), document.fonts.load('700 40px "EPSO Body"'), document.fonts.load('800 40px "EPSO Body"')]));
	}
	window.EPSOCard = {
		/* The layers of one video slide, all as big as the video: [background, words, row 1, row 2...]. Call after fonts(). */
		fonts: fonts,
		layers: function (card, site, size) {
			var out = [], n = 0;
			function add(part) { var cv = document.createElement('canvas'); n = draw(cv, card, site, { part: part, size: size }); out.push(cv); }
			add('bg'); add('head');
			for (var i = 0; i < n; i++) add(i);
			return out;
		},
		looks: LOOKS,
		draw: function (cv, card, site) { return fonts().then(function () { draw(cv, card, site); }); },
		file: function (card, site) {
			var cv = document.createElement('canvas');
			return this.draw(cv, card, site).then(function () {
				return new Promise(function (ok, no) {
					cv.toBlob(function (b) { b ? ok(new File([b], 'social-' + Date.now() + '.jpg', { type: 'image/jpeg' })) : no(new Error('The picture could not be made.')); }, 'image/jpeg', 0.93);
				});
			});
		}
	};
})();
