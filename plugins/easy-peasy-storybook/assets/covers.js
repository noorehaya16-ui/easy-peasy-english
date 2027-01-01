/* Easy Peasy Story Book: covers that look like the books in a shop.
   Six designs with their own title letters. The size of the title is counted from the width of every letter, so a long title never runs out of the cover. */
(function () {
'use strict';
var A = window.EPSB_ART, B = window.EPSB_BOOK;
/* width of every letter from space to ~, in 1/200 of the letter size */
var W = { lilita: '26395ca76aa0853c56546f783d692e738051696a786973647271373761745a75ad8377707b635e7c81565c7c57b5828b728d766a647e84bf897b714d754d897f4667685571614b676437366a369e6e676f664f5a4a6d68966f6b5b487e485c', cinzel: '32384c757598ac2a5a5a4e60314c2f5786527f757e7382707c822f316360605fc7908d9da7827baaaf50519e7fc0afb288b39a7a88a791c2968f85595759706472807b8795726c919648468a6fac9c9c7799866a798d7eac847f794f344f63', cinzel6: '323345706a9097264f4f4e602b4c2a547f4b776d796b796a75792a2b62606059c58f819ba47b73a5a94a499178bdabad7ead916d82a292c38d8a844e544e6d646582778a96706a93964542836dae9c9b739a8263768d81b0807f7949334963', bebas: '202a435250765326373754502636264e505050505050505050502626505050498b50514d5149454e54263553456c55504d50514a49504c6f514f48374e37503c6450514d5149454e54263553456c55504d50514a49504c6f514f4837643750', playfair: '2f3a4a7c7392b42a404060733660364a814d69626a5c705b706f3a3b787f7866b185868d9b7f7693a04b498f7ab9909f809f8a75868a86c28a7d78404a406a763b6875637865466f7a3f3b753eb57b7178755d5c4679669d6b685f43334386', dmserif: '2c43556f6aae902d4a4a576c3c423c4464466a6a6c6a6a62646a3c3c6c6c6c65af827879826f6c838a3c55836c9e838671867e687d827eb87b76704443446c6a506874637365456a7438387439ae746d7471585748716a9c726b5d4435446c', mont: '3c3f629483b79b334c4c5f7c3d4e3d588a547a7b8e7c848188843d3d7c7c7c79cfa19b93a587819aa14673997bbfa1aa95aa9583839d9df1988e895258527c6478808c7b8d83558e8c41438c41d08c888c8c5b715c8c81c38181725840587c', mont6: '3738538e7eac8d2c45465376314d314a874c747488757d7a827d313176767674cf969890a5867f9aa240699278bfa2a891a8927e789e92e58b8485464a46766478798974897c4a8b893a3b7f3ad3898189895467558874b873746a4a3d4a76' };
/* id, name, font, weight, capitals, room between letters, height of a line */
B.tfonts = [['lilita', 'Picture Book', '"Lilita One"', 400, 0, .01, 1.02], ['cinzel', 'Old Legend', 'Cinzel', 800, 1, .02, 1.1], ['bebas', 'Tall And Strong', '"Bebas Neue"', 400, 1, .01, .92], ['playfair', 'Novel', '"Playfair Display"', 700, 0, 0, 1.08], ['dmserif', 'Elegant', '"DM Serif Display"', 400, 0, 0, 1.05], ['mont', 'Modern', 'Montserrat', 900, 0, -.015, 1.02]];
/* id, name, title letters, full picture? */
B.pro = [['kids', 'Picture Book', 'lilita', 1], ['epic', 'Big Adventure', 'cinzel', 1], ['bold', 'Thriller', 'bebas', 1], ['lit', 'Novel', 'playfair', 0], ['mod', 'Modern', 'dmserif', 0], ['type', 'Handbook', 'mont', 0]];
B.old = B.covers; B.covers = B.pro.concat(B.old);
function by(l, id) { return l.filter(function (x) { return x[0] === id; })[0]; }
B.isPro = function (m) { return !!by(B.pro, m.cover); };
/* Does the picture fill the whole cover? */
B.full = function (m) { return m.cover === 'scene' || !!(by(B.pro, m.cover) || [])[3]; };
B.tfont = function (m) { return by(B.tfonts, m.tf) || by(B.tfonts, (by(B.pro, m.cover) || B.pro[0])[2]); };

/* ---------- colours ---------- */
function rgb(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function hx(a) { return '#' + a.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
function mix(a, b, k) { a = rgb(a); b = rgb(b); return hx(a.map(function (v, i) { return v * (1 - k) + b[i] * k; })); }
function lum(c) { var q = rgb(c).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }
B.contrast = function (a, b) { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
/* the wished colour if it can be read on this ground, else black or white */
function on(c, ground, n) { return B.contrast(c, ground) >= (n || 4.5) ? c : B.contrast('#ffffff', ground) > B.contrast('#17122a', ground) ? '#ffffff' : '#17122a'; }
function a(c, k) { return 'rgba(' + rgb(c).join(',') + ',' + k + ')'; }

/* A ready look for every kind of book: design, main colour, second colour. The first one is used for a new book. */
var L = {
	kids: [['kids', '#4a2aa0', '#ffd75e'], ['mod', '#12355b', '#fff4dc'], ['epic', '#1b2a5c', '#ffd98a'], ['type', '#0f6b6b', '#ffcf56'], ['lit', '#7a1f4d', '#ffe3b8'], ['bold', '#2b1a5e', '#ffd84d']],
	quest: [['epic', '#16324f', '#f3cf7f'], ['kids', '#b3362b', '#ffe08a'], ['bold', '#0e2f38', '#ffb938'], ['lit', '#173d33', '#f0d9a2'], ['mod', '#20364f', '#f8ecd4'], ['type', '#8c3b1b', '#ffd27a']],
	dark: [['bold', '#141c33', '#ffc53d'], ['epic', '#1c1430', '#e8c987'], ['lit', '#1d2433', '#e6c27a'], ['mod', '#3a1320', '#f3e6d3'], ['type', '#1b2230', '#f2b632'], ['kids', '#35206b', '#ffd75e']],
	heart: [['lit', '#5a1f3a', '#f6d9c3'], ['mod', '#7c2d3e', '#fbeee2'], ['epic', '#2a2348', '#f4d4a4'], ['kids', '#a22f63', '#ffe2a6'], ['bold', '#33203a', '#ffc9a0'], ['type', '#24505a', '#f9d7b0']],
	mind: [['type', '#12355b', '#ffc94d'], ['mod', '#1f4d45', '#f7efdf'], ['lit', '#1f2f4a', '#ecd6a5'], ['bold', '#10263f', '#ffcb3c'], ['epic', '#24303f', '#eccb8b'], ['kids', '#1a6a72', '#ffdf7a']]
};
var MOOD = { adventure: 'quest', fairy: 'kids', animal: 'kids', fantasy: 'quest', mystery: 'dark', scifi: 'dark', funny: 'kids', friend: 'kids', family: 'heart', school: 'kids', moral: 'kids', hero: 'quest', sport: 'quest', spooky: 'dark', history: 'quest', nature: 'kids', everyday: 'heart', bedtime: 'kids', drama: 'heart', thriller: 'dark', own: 'heart', lifestory: 'heart', diary: 'heart', poems: 'heart', howto: 'mind', selfhelp: 'mind', business: 'mind', facts: 'mind', travel: 'quest', essays: 'mind', cookbook: 'mind' };
B.looks = function (m) { var l = L[MOOD[m.genre]] || L.quest; return m.who === 'child' ? l.slice().sort(function (x, y) { return (y[0] === 'kids') - (x[0] === 'kids'); }) : l; };

/* ---------- the title ---------- */
var UR = /[\u0590-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
function wide(t, k, sp) { var n = 0, i, c; for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); n += (c > 31 && c < 127 ? parseInt(W[k].substr((c - 32) * 2, 2), 16) / 200 : c > 0x2000 && c < 0x2030 ? .5 : .75) + sp; } return n; }
/* the biggest size (in u) that fits into w x h with at most n lines */
function size(t, f, w, h, n, max, min) {
	var ur = UR.test(t), lh = ur ? 1.9 : f[6], words = String(t).split(/\s+/).filter(Boolean).map(function (x) { return ur ? x.length * .44 : wide(f[4] ? x.toUpperCase() : x, f[0], f[5]); }), sp = ur ? .3 : wide(' ', f[0], f[5]), s, k, line, lines;
	for (s = ur ? Math.min(max, 13) : max; s > min; s *= .97) {
		line = 0; lines = 1; for (k = 0; k < words.length; k++) { if (words[k] * s > w * .97) { lines = 99; break; } if (line && (line + sp + words[k]) * s > w * .97) { lines++; line = words[k]; } else line += (line ? sp : 0) + words[k]; }
		if (lines <= n && lines * lh * s <= h) break;
	}
	return s;
}
function one(t, k, sp, w, max) { return Math.min(max, UR.test(t) ? max : w / (wide(t, k, sp) || 1)); }
function css(o) { return Object.keys(o).map(function (k) { return k + ':' + o[k]; }).join(';'); }
function u(n) { return 'calc(' + n.toFixed(2) + '*var(--u))'; }
function title(m, w, h, n, max, col, more) {
	var f = B.tfont(m), t = m.title || 'My Story Book', ur = UR.test(t), s = size(t, f, w, h, n, max, 2.5);
	return '<h1 dir="auto" class="pt" style="' + B.esc(css({ 'font-family': (ur ? '"Noto Nastaliq Urdu",' : '') + f[2] + ',"Noto Nastaliq Urdu",serif', 'font-weight': ur ? 400 : f[3], 'text-transform': f[4] && !ur ? 'uppercase' : 'none', 'letter-spacing': ur || !f[5] ? 'normal' : f[5] + 'em', 'line-height': ur ? 1.9 : f[6], 'font-size': u(s), color: col }) + ';' + (more ? more(s) : '')) + '">' + B.typo(t) + '</h1>';
}
/* a small line: the smaller title or the writer */
function small(cls, t, k, w, max, col, more, lines) {
	if (!t) return ''; var ur = UR.test(t), caps = cls === 'pa', sp = caps ? .12 : k === 'cinzel6' ? .06 : .01, F = { cinzel6: ['Cinzel', 600], mont6: ['Montserrat', 600], lilita: ['"Lilita One"', 400], playfair: ['"Playfair Display"', 700] }[k], s = caps ? one(t.toUpperCase(), k, sp, w * .97, max) : size(t, [k, '', '', 0, 0, sp, 1.3], w, 1e3, lines || 2, max, 1.9);
	var two = caps && !ur && s < max * .66; if (two) s = Math.min(max * .8, size(t, [k, '', '', 0, 1, sp, 1.3], w, 1e3, 2, max, 1.2));
	return '<p dir="auto" class="' + cls + (two ? ' pa2' : '') + '" style="' + B.esc(css({ 'font-family': F[0] + ',"Noto Nastaliq Urdu",sans-serif', 'font-weight': F[1], 'font-size': u(Math.max(s, 1.2)), 'letter-spacing': ur ? 'normal' : sp + 'em', 'text-transform': caps && !ur ? 'uppercase' : 'none', 'line-height': ur ? 1.9 : 1.3, color: col }) + ';' + (more ? more(s) : '')) + '">' + (caps ? B.esc(t) : B.typo(t)) + '</p>';
}
function grad(dir, c, stops) { return '<i class="gr g-' + dir + '" style="background-image:linear-gradient(to ' + (dir === 't' ? 'bottom' : 'top') + ',' + stops.map(function (s) { return a(c, s[0]) + ' ' + s[1] + '%'; }).join(',') + ')"></i>'; }
function tint(c, k) { return '<i class="gr" style="background-color:' + a(c, k) + '"></i>'; }
/* a picture in a window of its own shape */
function win(m, ar, st, k) { var p = m.pic; if (!p) return ''; return '<div class="win" style="' + st + '">' + B.whole(m, p, ar, k) + '</div>'; }
var HI = { square: 100, wide: 70.7 };
function high(m) { var z = B.size(m); return z[3] / z[2] * 100; }

/* On a wide cover the people stand on the right, so the title has its own place. */
B.coverPic = function (m) { var p = m.pic; if (!p || p.img || !B.isPro(m) || !B.full(m) || high(m) > 110) return p; if (high(m) > 80) return m.cover === 'bold' ? p : B.sized(p, 'square', .86); p = A.clean(p); p.items.forEach(function (i) { if (i.w < 90) { i.x = 52 + i.x * .42; i.w *= .92; } }); return p; };
function parts(m) {
	var c = m.cover, c1 = B.hex(m.c1, '#16324f'), c2 = B.hex(m.c2, '#fdf3dc'), H = high(m), w = H < 80, sq = H >= 80 && H < 110, pic = m.pic ? B.whole(m, B.coverPic(m)) : '', dark = mix(c1, '#05060f', .55), ti, su = m.subtitle || '', au = m.author || '', r = { c1: c1, c2: c2, under: '', inner: '', bg: c1 };
	if (c === 'kids') {
		var edge = mix(c1, '#05060f', .15), st = function (k) { return function (s) { return '-webkit-text-stroke:' + u(s * k) + ' ' + edge + ';text-shadow:0 ' + u(s * .07) + ' 0 ' + a(dark, .55); }; }, tw = w ? 48 : 88;
		ti = title(m, tw, w ? 40 : sq ? 32 : H * .27, 3, w ? 15 : sq ? 19 : 22, '#ffffff', st(.17));
		r.under = pic + grad('b', dark, [[pic ? .82 : .3, 0], [pic ? .45 : .2, 12], [0, 30]]);
		r.inner = '<div class="bd" style="width:' + u(tw) + '">' + ti + small('ps', su, 'lilita', tw * .9, w ? 3.4 : 5, on(c2, edge), st(.2)) + '</div>' + small('pa', au, 'mont6', 84, w ? 3.4 : 5.4, '#ffffff');
	} else if (c === 'epic') {
		var gold = on(c2, dark, 5); ti = title(m, w ? 46 : 86, w ? 34 : H * (sq ? .3 : .28), w ? 4 : 3, w ? 10 : 16, gold, function (s) { return 'text-shadow:0 ' + u(s * .05) + ' ' + u(s * .22) + ' rgba(0,0,0,.65)'; });
		r.under = pic + grad('t', dark, sq ? [[.94, 0], [.82, 22], [.3, 36], [0, 46]] : [[.94, 0], [.8, 22], [.35, 38], [0, 50]]) + grad('b', dark, [[.96, 0], [.7, 11], [0, 34]]);
		r.inner = '<div class="bd">' + ti + '<i class="ru" style="background:' + gold + '"></i>' + small('ps', su, 'cinzel6', w ? 44 : 80, w ? 2.5 : 3.6, '#ffffff') + '</div>' + small('pa', au, 'cinzel6', 82, w ? 3.6 : 6, gold);
	} else if (c === 'bold') {
		var hot = on(c2, dark, 5); ti = title(m, w ? 52 : 88, H * (w ? .46 : sq ? .3 : .33), w ? 3 : 3, w ? 14 : 29, '#ffffff', function (s) { return 'text-shadow:0 ' + u(s * .03) + ' ' + u(s * .12) + ' rgba(0,0,0,.6)'; });
		r.under = (w ? pic : win(m, sq ? 'wide' : 'square', 'position:absolute;left:0;right:0;top:0;height:' + (sq ? 70 : 72) + '%', sq ? .8 : 1)) + tint(dark, pic ? .12 : 0) + grad('t', dark, [[.85, 0], [.45, 9], [0, 22]]) + grad('b', dark, w ? [[.98, 0], [.85, 22], [.4, 40], [0, 55]] : [[1, 0], [1, 29], [.72, 40], [0, 60]]);
		r.inner = small('pa', au, 'mont6', 86, w ? 3 : 4.8, '#ffffff') + '<div class="bd"><i class="ru" style="background:' + hot + '"></i>' + ti + small('ps', su, 'mont6', 84, w ? 2.4 : 3.3, hot) + '</div>';
	} else if (c === 'lit') {
		var ink = on(c2, c1), aw = w ? 36 : sq ? 44 : 60, ah = w ? 55 : sq ? 47 : H * .47; ti = title(m, w ? 44 : 82, w ? 34 : sq ? 24 : H * .22, w ? 4 : 3, w ? 9 : 13, ink);
		r.under = '<i class="fr" style="border-color:' + a(ink, .55) + '"></i>';
		r.inner = (w ? win(m, 'tall', 'width:' + u(aw) + ';height:' + u(ah) + ';border-radius:' + u(aw / 2) + ' ' + u(aw / 2) + ' 0 0') : '') + '<div class="bd">' + ti + small('ps', su, 'playfair', w ? 42 : 74, w ? 2.6 : 3.6, ink) + (w ? small('pa', au, 'mont6', 42, 2.6, ink) : '') + '</div>' + (w ? '' : win(m, sq ? 'square' : 'tall', 'width:' + u(aw) + ';height:' + u(ah) + ';border-radius:' + u(aw / 2) + ' ' + u(aw / 2) + ' 0 0') + small('pa', au, 'mont6', 74, 4.4, ink));
	} else if (c === 'mod') {
		var deep = on(c1, c2); r.bg = c2; ti = title(m, w ? 38 : 84, w ? 40 : H * (sq ? .2 : .22), w ? 5 : 3, w ? 9.5 : 15, deep);
		r.under = m.pic ? (w ? win(m, 'square', 'position:absolute;left:0;top:0;bottom:0;width:54%') : win(m, sq ? 'wide' : 'square', 'position:absolute;left:0;right:0;top:0;height:' + (sq ? 59 : 64) + '%', sq ? .8 : 1) + '<i class="hill" style="top:' + (sq ? 54 : 59) + '%;background:' + c2 + '"></i>') : '<i class="gr" style="background-color:' + c2 + '"></i>';
		r.inner = '<div class="bd" style="' + (w && m.pic ? 'width:' + u(38) + ';margin-left:auto' : '') + '">' + ti + small('ps', su, 'mont6', w ? 36 : 78, w ? 2.2 : 3.1, deep) + '<i class="ru" style="background:' + deep + '"></i>' + small('pa', au, 'mont6', w ? 36 : 74, w ? 2.6 : 4, deep) + '</div>';
	} else {
		var iw = on(c2, c1), d = w ? 62 : sq ? 66 : 92; ti = title(m, w ? 38 : 84, w ? 36 : H * (sq ? .36 : .33), 4, w ? 9 : 14, on('#ffffff', c1));
		r.under = m.pic ? win(m, 'square', 'position:absolute;right:' + u(w ? -5 : -14) + ';bottom:' + u(w ? -6 : sq ? -14 : -12) + ';width:' + u(d) + ';height:' + u(d) + ';border-radius:' + u(d / 2) + ';border:' + u(1.6) + ' solid ' + iw) : '<i class="dot" style="background:' + iw + ';right:' + u(-20) + ';bottom:' + u(-20) + ';width:' + u(d * .8) + ';height:' + u(d * .8) + ';border-radius:' + u(d * .4) + '"></i>';
		r.inner = '<div class="bd"' + (w ? ' style="width:' + u(40) + '"' : '') + '><i class="ru" style="background:' + iw + '"></i>' + ti + small('ps', su, 'mont6', w ? 38 : 80, w ? 2.4 : 3.4, iw) + small('pa', au, 'mont6', w ? 38 : 78, w ? 2.6 : 4, on('#ffffff', c1)) + '</div>';
	}
	return r;
}
B.proCover = function (b) { var m = b.meta, r = parts(m); return B.shell(b, 'cv pro p-' + m.cover + ' ' + (HI[B.size(m)[0]] ? '' : 'p-hi'), r.inner, 'background:' + r.bg + ';', r.under); };
/* The back belongs to the front: the same colours and letters, and the same place without people. */
B.backPic = function (m) { return B.full(m) && m.pic && !m.pic.img && m.pic.bg !== 'plain' ? { bg: m.pic.bg, ar: m.pic.ar, items: [] } : null; };
B.proBack = function (b, shop) {
	var m = b.meta, c1 = B.hex(m.c1, '#16324f'), c2 = B.hex(m.c2, '#fdf3dc'), H = high(m), bg = m.cover === 'mod' ? c2 : c1, p = B.backPic(m), dark = mix(c1, '#05060f', m.cover === 'kids' ? .3 : .55), ground = p ? dark : bg, ink = on('#ffffff', ground), hot = on(m.cover === 'mod' ? c1 : c2, ground), blurb = String(m.blurb || ''), ur = UR.test(blurb), n = blurb.length, s = (H < 80 ? 2.7 : 3.9) * (H < 80 ? (n > 600 ? .66 : n > 400 ? .76 : n > 200 ? .88 : 1) : H < 110 ? (n > 600 ? .64 : n > 400 ? .74 : n > 250 ? .9 : 1) : (n > 600 ? .8 : n > 400 ? .88 : 1));
	return B.shell(b, 'cv pro back p-back', '<div class="bd">' + title(m, 80, H * (n > 400 ? .11 : .17), n > 400 ? 2 : 3, H < 80 ? 5 : 8.5, hot) + '<i class="ru" style="background:' + hot + '"></i>' + (blurb ? '<div class="blurb" style="color:' + ink + ';font-size:' + (s / 4.4).toFixed(3) + 'em;line-height:' + (ur ? 2.1 : 1.5) + '">' + B.html(blurb) + '</div>' : '') + '</div>' + small('pa', m.author || '', 'mont6', 76, H < 80 ? 2.2 : 3.2, hot) + (m.isbn && !shop ? '<p class="isbn" style="color:' + ink + '">ISBN ' + B.esc(m.isbn) + '</p>' : '') + (shop ? '' : '<p class="made" style="color:' + ink + '">Made With Easy Peasy Story Book</p>'), 'background:' + bg + ';', p ? B.whole(m, p) + tint(dark, .86) : '');
};
/* The title letters are small files. They are opened before a cover becomes a picture. */
B.coverFonts = function (m) { var f = B.tfont(m), t = (m.title || 'A') + (m.author || ''); return Promise.all([f[3] + ' 40px ' + f[2], '600 40px Montserrat', '600 40px Cinzel', '400 40px "Lilita One"', '700 40px "Playfair Display"'].map(function (q) { return document.fonts.load(q, t).catch(function () {}); })); };
})();
