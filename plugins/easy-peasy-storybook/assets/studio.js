/* Easy Peasy Story Book: the picture studio. 3D scenes, own photos and a drawing pad. */
(function () {
'use strict';
var A = window.EPSB_ART, X = window.EPSB_STORE, B = window.EPSB_BOOK, E = B.esc, ic = A.icon, O, el, sc, sel, tab, hist, copyOf = function (o) { return JSON.parse(JSON.stringify(o)); };
var GROWN = { toddler: .44, boy: .6, girl: .6 }, group = 'all';
function $(q) { return el.querySelector(q); }
function b(label, a, v, icon, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-s="' + a + '"' + (v != null ? ' data-v="' + E(v) + '"' : '') + '>' + (icon ? ic(icon) : '') + '<span>' + label + '</span></button>'; }
function i(label, a, v, icon, cls) { return '<button type="button" class="ib ' + (cls || '') + '" data-s="' + a + '"' + (v != null ? ' data-v="' + E(v) + '"' : '') + ' aria-label="' + label + '" title="' + label + '">' + ic(icon) + '</button>'; }

window.EPSB_STUDIO = function (o) {
	O = o; el = document.createElement('div'); el.className = 'studio'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Picture Studio'); document.body.appendChild(el); document.body.classList.add('lock');
	el.addEventListener('click', function (e) { var t = e.target.closest('[data-s]'); if (t && ACT[t.dataset.s]) ACT[t.dataset.s](t.dataset.v, t); });
	el.addEventListener('input', function (e) { var t = e.target; if (t.dataset.t && INP[t.dataset.t]) INP[t.dataset.t](t.value, t); });
	document.addEventListener('keydown', keys);
	if (o.pic && !o.pic.img) scene(o.pic); else choose();
};
function quit() { document.removeEventListener('keydown', keys); window.removeEventListener('resize', fit); el.remove(); if (!document.querySelector('.reader,.veil')) document.body.classList.remove('lock'); el = null; }
function finish(p) { var d = O.done; quit(); d(p); }
function top(t, right) { return '<header class="bar">' + '<button type="button" class="btn line goback" data-s="quit">' + ic('back') + '<span>Back</span></button>' + '<h1 class="bt">' + t + '</h1>' + (right || '') + '</header>'; }
var ACT = {}, INP = {};
ACT.quit = function () { if (hist && hist.length > (O.base || 1) && !el.dataset.sure) { el.dataset.sure = 1; O.toast('Your picture is not saved. Tap again to leave it.'); setTimeout(function () { if (el) delete el.dataset.sure; }, 4000); return; } if (hist && O.menu) { delete el.dataset.sure; choose(); return; } quit(); };

/* ---------- first question ---------- */
function choose() {
	hist = null; O.menu = 1; O.base = 1; var p = O.pic, rd = O.ready ? O.ready(O.ar || 'wide') : []; O.list = rd;
	el.innerHTML = top(p ? 'Change The Picture' : 'Add A Picture') + '<main class="wrap narrow">' + (p ? '<div class="now">' + B.pic(p) + '</div>' : '') + (rd.length ? '<h3>Ready Pictures For Your Story</h3><p class="hint">Tap one. Then you can move and change everything in it.</p><div class="rdy">' + rd.map(function (q, n) { return '<button type="button" data-s="ready" data-v="' + n + '" aria-label="Ready Picture ' + (n + 1) + '">' + B.pic(q) + '</button>'; }).join('') + '</div><h3>Or Make Your Own</h3>' : '') + '<div class="opts">' +
	big('new', 'Make A 3D Scene', 'Choose a place, add people, animals and things, and let them speak.', 'layers') + big('photo', 'Use My Own Picture', 'A photo or a picture from your phone or computer.', 'camera') + big('draw', p && p.img ? 'Draw On This Picture' : 'Draw It Myself', 'Draw with your finger, a pen or the mouse.', 'brush') + '</div>' + (p ? '<div class="acts">' + b('Remove The Picture', 'none', null, 'trash', 'text warn') + '</div>' : '') + '<input type="file" accept="image/*" hidden id="pf"><p class="hint">Use only pictures that are yours, or that you are allowed to use.</p></main>';
	B.hydrate(el); $('#pf').onchange = function () { if (this.files[0]) photo(this.files[0]); };
}
function big(a, n, l, icon) { return '<button type="button" class="opt" data-s="' + a + '">' + ic(icon) + '<span><strong>' + n + '</strong><small>' + l + '</small></span></button>'; }
ACT.choose = choose; ACT.ready = function (n) { scene(O.list[n]); hist.unshift(''); O.base = 2; }; ACT.none = function () { finish(null); }; ACT.photo = function () { $('#pf').click(); }; ACT.new = function () { scene({ bg: O.bg, ar: O.ar || 'wide', col: '', items: [] }); };
function store(cv) { return new Promise(function (ok, no) { cv.toBlob(function (z) { if (!z) { no(new Error('This picture could not be saved.')); return; } X.addImage(O.book.uid, z).then(function (id) { ok({ img: id }); }, no); }, 'image/jpeg', .88); }); }
/* A photo gets smaller and loses its hidden data (place, phone) before it is kept. */
function photo(f) {
	var u = URL.createObjectURL(f), im = new Image();
	im.onerror = function () { URL.revokeObjectURL(u); O.toast('This file is not a picture that we can open. Please try a JPG or PNG.', 1); };
	im.onload = function () { var k = Math.min(1, 1500 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); store(c).then(finish, function (e) { O.toast(e.message || 'This picture could not be saved.', 1); }); }; im.src = u;
}

/* ---------- 3D scene ---------- */
var TAB = [['people', 'People', 'users'], ['place', 'Places', 'map'], ['things', 'Things', 'star'], ['talk', 'Speech', 'talk'], ['shape', 'Shape', 'grid']];
function scene(p) {
	sc = A.clean(copyOf(p)); sel = -1; tab = 'people'; hist = [JSON.stringify(sc)];
	el.innerHTML = top('My Scene', i('Undo', 'undo', null, 'undo') + b('Save Picture', 'save', null, 'check', 'main')) + '<div class="sw"><div class="canvas"><div id="sv"></div></div><div class="side"><div id="opt"></div><div class="st5" role="tablist">' + TAB.map(function (t) { return '<button type="button" role="tab" data-s="tab" data-v="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span></button>'; }).join('') + '</div><div id="pan"></div></div></div>';
	window.addEventListener('resize', fit); drag(); draw(); panel();
}
function fit() { var c = el && $('.canvas'), v = $('#sv'); if (!c || !v || !sc) return; var q = A.view(sc.ar), r = q[2] / q[3], w = Math.min(c.clientWidth - 16, (c.clientHeight - 16) * r); v.style.width = w + 'px'; v.style.height = w / r + 'px'; }
function draw() { $('#sv').innerHTML = A.scene(sc); fit(); ring(); options(); }
function ring() {
	var s = $('#sv svg'), g = s.querySelector('.ring'); if (g) g.remove(); var it = sc.items[sel]; if (!it) return;
	var v = A.view(sc.ar), z = A.itemSize(it), k = it.w / 100 * v[2] / z[0], w = z[0] * k + 8, h = z[1] * k + 8, m = v[2] / Math.max(1, $('#sv').clientWidth);
	s.insertAdjacentHTML('beforeend', '<g class="ring" transform="translate(' + (v[0] + it.x / 100 * v[2]) + ' ' + (v[1] + it.y / 100 * v[3]) + ') rotate(' + (it.r || 0) + ')"><rect x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" fill="none" stroke="#5b2a86" stroke-width="' + 2 * m + '" stroke-dasharray="' + 6 * m + ' ' + 4 * m + '"/><circle class="hs" cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + 11 * m + '" fill="#5b2a86" stroke="#fff" stroke-width="' + 3 * m + '"/><circle class="hr" cx="' + w / 2 + '" cy="' + -h / 2 + '" r="' + 11 * m + '" fill="#fff" stroke="#5b2a86" stroke-width="' + 3 * m + '"/></g>');
}
function keep() { var j = JSON.stringify(sc); if (j !== hist[hist.length - 1]) { hist.push(j); if (hist.length > 60) hist.shift(); } }
ACT.undo = function () { if (hist.length < 2) return; hist.pop(); sc = JSON.parse(hist[hist.length - 1]); sel = -1; draw(); panel(); };
ACT.save = function () { finish(sc); };
function place(n) { var it = sc.items[n], g = $('#sv .it[data-i="' + n + '"]'), t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.innerHTML = A.item(it, A.view(sc.ar), n); if (g) g.setAttribute('transform', t.firstChild.getAttribute('transform')); ring(); }
function drag() {
	var s = $('#sv'), P = {}, st = null;
	function at(e) { var r = s.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, r]; }
	function begin(mode) { var k = Object.keys(P), it = sc.items[sel]; if (!it) { st = null; return; } st = { mode: mode, p: k.map(function (i) { return P[i].slice(); }), it: Object.assign({}, it), k: k }; }
	s.addEventListener('pointerdown', function (e) {
		e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); try { s.setPointerCapture(e.pointerId); } catch (x) {} P[e.pointerId] = at(e);
		if (Object.keys(P).length === 2) { begin('pinch'); return; }
		if (e.target.classList.contains('hs')) { begin('size'); return; } if (e.target.classList.contains('hr')) { begin('turn'); return; }
		var g = e.target.closest('.it'), n = g ? +g.dataset.i : -1; if (n !== sel) { sel = n; ring(); options(); } begin('move');
	});
	s.addEventListener('pointermove', function (e) {
		if (!P[e.pointerId] || !st) return; P[e.pointerId] = at(e); var it = sc.items[sel], a = st.it, r = P[e.pointerId][2], p = P[st.k[0]], q = st.p[0]; if (!it || !p) return;
		var ang = function (u, w) { return Math.atan2((w[1] - u[1]) * r.height, (w[0] - u[0]) * r.width) * 180 / Math.PI; }, dist = function (u, w) { return Math.hypot((w[0] - u[0]) * r.width, (w[1] - u[1]) * r.height) || 1; }, c = [a.x, a.y];
		if (st.mode === 'move') { it.x = Math.max(-10, Math.min(110, a.x + p[0] - q[0])); it.y = Math.max(-10, Math.min(110, a.y + p[1] - q[1])); }
		if (st.mode === 'size') it.w = Math.max(3, Math.min(150, a.w * dist(c, p) / dist(c, q)));
		if (st.mode === 'turn') { it.r = Math.round((a.r || 0) + ang(c, p) - ang(c, q)); it.r = ((it.r + 540) % 360) - 180; if (Math.abs(it.r) < 5) it.r = 0; }
		if (st.mode === 'pinch' && st.p[1] && P[st.k[1]]) { it.w = Math.max(3, Math.min(150, a.w * dist(p, P[st.k[1]]) / dist(q, st.p[1]))); it.r = Math.round((((a.r || 0) + ang(p, P[st.k[1]]) - ang(q, st.p[1]) + 540) % 360 + 360) % 360 - 180); }
		place(sel);
	});
	function up(e) { if (!P[e.pointerId]) return; delete P[e.pointerId]; st = null; if (Object.keys(P).length) begin('move'); else { round(sc.items[sel]); keep(); } }
	s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
}
function round(it) { if (it) ['x', 'y', 'w'].forEach(function (k) { it[k] = Math.round(it[k] * 10) / 10; }); }
function keys(e) {
	if (!el || !sc || !$('#sv')) { if (e.key === 'Escape' && el) ACT.quit(); return; }
	if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; var it = sc.items[sel], m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
	if (e.key === 'Escape') { if (it) { sel = -1; ring(); options(); } else ACT.quit(); } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); ACT.undo(); } else if (it && m) { e.preventDefault(); it.x += m[0]; it.y += m[1]; place(sel); keep(); } else if (it && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); ACT.del(); }
}
function me(id) { id = id.split('-')[0]; return window.EPSB_CAST.filter(function (q) { return q.id === id; })[0]; }
function add(it) {
	if (sc.items.length >= 60) { O.toast('This picture is full.'); return; }
	var v = A.view(sc.ar), z = A.itemSize(it), who = function (q) { return q.t === 'c' ? 'p' : q.t; }, n = sc.items.filter(function (q) { return who(q) === who(it); }).length, h;
	if (it.t === 'c' || it.t === 'p') { it.x = [50, 27, 73, 40, 62][n % 5]; if (it.t === 'c') { h = me(it.id).h * (sc.ar === 'wide' ? 1 : .78); Object.assign(it, A.stand(it.id, it.x, h, sc.ar)); } else { h = (GROWN[it.k] || .78) * (sc.ar === 'wide' ? 1 : .78); it.w = h * v[3] / z[1] * z[0] / v[2] * 100; it.y = 94 - h * 50; } }
	else if (it.t === 'b') { it.w = Math.min(60, z[0] / v[2] * 100 * 1.1); it.x = 35 + n % 2 * 30; it.y = 16; }
	else { it.w = sc.ar === 'tall' ? 22 : 16; it.x = 25 + n * 23 % 60; it.y = 70 - n % 3 * 12; }
	it.r = 0; it.f = 0; round(it); sc.items.push(it); sel = sc.items.length - 1; keep(); draw();
}
var OUT = [['flip', 'Turn Around', 'flip'], ['less', 'Smaller', 'down'], ['more', 'Bigger', 'up'], ['copy', 'Make A Copy', 'copy'], ['front', 'To The Front', 'layers'], ['behind', 'To The Back', 'left'], ['del', 'Delete', 'trash']];
function options() {
	var it = sc.items[sel], o = $('#opt'); if (!it) { o.innerHTML = sc.items.length ? '<p class="hint">Tap a person or a thing in the picture to change it.</p>' : '<p class="hint">Tap a character below to put it in your scene.</p>'; return; }
	var h = '<div class="tools">' + OUT.map(function (t) { return i(t[1], t[0], null, t[2]); }).join('') + '</div>';
	if (it.t === 'c') { var c = it.id.split('-'), my = me(it.id); if (my.p.length > 1) h += '<div class="poses">' + my.p.map(function (p) { return '<button type="button" class="' + (p[0] === c[1] ? 'on' : '') + '" data-s="cpose" data-v="' + p[0] + '" aria-label="' + (MOOD[p[0]] || p[0]) + '"><img src="' + A.castUrl(c[0] + '-' + p[0]) + '" alt="" loading="lazy" draggable="false"><small>' + (MOOD[p[0]] || p[0]) + '</small></button>'; }).join('') + '</div>'; }
	if (it.t === 'p') h += maker(it);
	if (it.t === 'b') h += '<label class="fld">What Do They Say?<input data-t="say" maxlength="120" value="' + E(it.text) + '" placeholder="Write the words"></label><div class="chips">' + (it.kind === 'think' ? window.EPSB_HELP.thinks : window.EPSB_HELP.says).map(function (t) { return '<button type="button" class="chip" data-s="saythis" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div><div class="chips">' + [['say', 'Speaking'], ['think', 'Thinking']].map(function (k) { return '<button type="button" class="chip' + (it.kind === k[0] ? ' on' : '') + '" data-s="kind" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
	o.innerHTML = h;
}
var MOOD = { happy: 'Happy', shrug: 'Unsure', puzzled: 'Puzzled', smile: 'Smiling', grin: 'Big Smile', shock: 'Shocked', panic: 'In Panic', scared: 'Scared', cry: 'Crying', worry: 'Worried', upset: 'Upset', tired: 'Tired', cross: 'Cross', proud: 'Proud', kind: 'Kind', calm: 'Calm', think: 'Thinking', look: 'Looking Back', plain: 'Quiet', like: 'Thumbs Up', point: 'Pointing', doubt: 'In Doubt', joy: 'Full Of Joy', laugh: 'Laughing', win: 'Winning', go: 'Ready To Go', draw: 'Drawing', bored: 'Bored', listen: 'Listening', cake: 'With Cake', smell: 'With A Rose', iron: 'Ironing', cook: 'Cooking', plan: 'Choosing', rope: 'With A Rope', poor: 'Poor', magic: 'Doing Magic' };
var GROUP = [['all', 'All'], ['boy', 'Boys'], ['girl', 'Girls'], ['grown', 'Grown Ups'], ['both', 'Families']];
function maker(it) {
	var row = function (k, l, v) { return '<div class="chips">' + l.map(function (x) { return '<button type="button" class="chip' + (v === x[0] ? ' on' : '') + '" data-s="pp" data-v="' + k + ':' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }, col = function (k, n, l, v) { return '<p class="lab2">' + n + '</p><div class="cols">' + l.map(function (c, j) { return '<button type="button" class="col' + (v === (k === 's' ? j : c) ? ' on' : '') + '" style="background:' + c + '" data-s="pp" data-v="' + k + ':' + (k === 's' ? j : c) + '" aria-label="' + n + ' ' + (j + 1) + '"></button>'; }).join('') + '</div>'; };
	return '<div class="maker">' + '<p class="lab2">Who</p>' + row('k', A.kinds, it.k) + '<p class="lab2">Feeling</p>' + row('m', A.moods, it.m) + '<p class="lab2">Doing</p>' + row('p', A.poses, it.p) + '<p class="lab2">Clothes</p>' + row('o', A.outfits, it.o) + col('c', 'Clothes Colour', A.cloth, it.c) + col('c2', /girl|woman|grandma/.test(it.k) ? 'Hijab Colour' : 'Second Colour', A.cloth, it.c2) + col('s', 'Skin', A.skins, it.s) + '</div>';
}
function change(f) { var it = sc.items[sel]; if (!it) return; f(it); keep(); draw(); }
ACT.cpose = function (v) { change(function (it) { var v0 = A.itemSize(it), k = it.w / v0[0], bottom = it.y + v0[1] * k / 2 * A.view(sc.ar)[2] / A.view(sc.ar)[3]; it.id = it.id.split('-')[0] + '-' + v; var z = A.itemSize(it); it.w = z[0] * k; it.y = bottom - z[1] * k / 2 * A.view(sc.ar)[2] / A.view(sc.ar)[3]; round(it); }); };
ACT.pp = function (v) { var k = v.split(':')[0], x = v.slice(k.length + 1), y = $('.side').scrollTop; change(function (it) { it[k] = k === 's' ? +x : x; }); $('.side').scrollTop = y; };
ACT.kind = function (v) { change(function (it) { it.kind = v; }); };
ACT.flip = function () { change(function (it) { it.f = it.f ? 0 : 1; }); }; ACT.less = function () { change(function (it) { it.w = Math.max(3, it.w * .88); round(it); }); }; ACT.more = function () { change(function (it) { it.w = Math.min(150, it.w * 1.14); round(it); }); };
ACT.copy = function () { var it = sc.items[sel]; if (!it || sc.items.length >= 60) return; it = copyOf(it); it.x += 9; it.y += 3; sc.items.push(it); sel = sc.items.length - 1; keep(); draw(); };
ACT.front = function () { var it = sc.items.splice(sel, 1)[0]; sc.items.push(it); sel = sc.items.length - 1; keep(); draw(); }; ACT.behind = function () { var it = sc.items.splice(sel, 1)[0]; sc.items.unshift(it); sel = 0; keep(); draw(); };
ACT.del = function () { if (sel < 0) return; sc.items.splice(sel, 1); sel = -1; keep(); draw(); };
INP.say = function (v) { var it = sc.items[sel]; if (!it) return; var z = A.itemSize(it), k = it.w / z[0]; it.text = v; it.w = A.itemSize(it)[0] * k; $('#sv').innerHTML = A.scene(sc); ring(); keep(); };

ACT.saythis = function (v) { var x = $('[data-t=say]'); if (x) x.value = v; INP.say(v); };
ACT.grp = function (v) { group = v; panel(); };
ACT.tab = function (v) { tab = v; panel(); };
function panel() {
	[].forEach.call(el.querySelectorAll('.st5 button'), function (t) { t.classList.toggle('on', t.dataset.v === tab); t.setAttribute('aria-selected', t.dataset.v === tab); });
	var p = $('#pan'), h = '';
	if (tab === 'people') {
		var c = window.EPSB_CAST.slice().sort(function (a, q) { return O.cast.indexOf(q.id) - O.cast.indexOf(a.id); }); if (O.cast.length) c = window.EPSB_CAST.filter(function (q) { return O.cast.indexOf(q.id) >= 0; }).concat(window.EPSB_CAST.filter(function (q) { return O.cast.indexOf(q.id) < 0; }));
		c = c.filter(function (q) { return group === 'all' || q.g === group; }); h = '<div class="chips gs">' + GROUP.map(function (g) { return '<button type="button" class="chip' + (g[0] === group ? ' on' : '') + '" data-s="grp" data-v="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div><div class="cast3 who">' + c.map(function (q) { return '<button type="button" data-s="addc" data-v="' + q.id + '-' + q.p[0][0] + '"><img src="' + A.castUrl(q.id + '-' + q.p[0][0]) + '" alt="" loading="lazy" draggable="false"><small>' + q.name + '</small></button>'; }).join('') + '</div>' + b('Make My Own Person', 'addp', null, 'user', 'soft');
	}
	if (tab === 'place') h = '<div class="places">' + A.bgs.map(function (g) { return '<button type="button" class="' + (sc.bg === g.id ? 'on' : '') + '" data-s="bg" data-v="' + g.id + '">' + (g.id === 'plain' ? '<i style="background:' + (sc.col || '#fdf0d9') + '"></i>' : '<img src="' + A.bgUrl(g.id) + '" alt="" loading="lazy" draggable="false">') + '<small>' + g.name + '</small></button>'; }).join('') + '</div>' + (sc.bg === 'plain' ? '<div class="cols">' + B.colors.map(function (k) { return '<button type="button" class="col' + (sc.col === k ? ' on' : '') + '" style="background:' + k + '" data-s="bcol" data-v="' + k + '" aria-label="Colour ' + k + '"></button>'; }).join('') + '</div>' : '');
	if (tab === 'things') h = '<div class="find">' + ic('search') + '<input data-t="find" placeholder="Search, For Example: Cat" aria-label="Search Things"></div><div id="stk">' + things('') + '</div>';
	if (tab === 'talk') h = '<p class="hint">Let your characters speak or think.</p><div class="acts">' + b('Add A Speech Bubble', 'addb', 'say', 'talk', 'soft') + b('Add A Thinking Bubble', 'addb', 'think', 'cloud', 'soft') + '</div>';
	if (tab === 'shape') h = '<div class="opts three sh">' + [['wide', 'Wide'], ['square', 'Square'], ['tall', 'Tall']].map(function (s) { return '<button type="button" class="opt' + (sc.ar === s[0] ? ' on' : '') + '" data-s="ar" data-v="' + s[0] + '"><i class="ar ' + s[0] + '"></i><span><strong>' + s[1] + '</strong></span></button>'; }).join('') + '</div><div class="acts">' + b('Take Everything Out', 'clear', null, 'trash', 'text warn') + b('Use A Photo Or Draw Instead', 'choose', null, 'image', 'text') + '</div>';
	p.innerHTML = h;
}
function things(q) { q = q.trim().toLowerCase().replace(/[^a-z ]/g, ''); return window.EPSB_STICKERS.groups.map(function (g) { var l = q && g[0].toLowerCase().indexOf(q) < 0 ? g[1].filter(function (s) { return s.indexOf(q.replace(/ /g, '-')) >= 0 || s.indexOf(q.replace(/s$/, '').replace(/ /g, '-')) >= 0; }) : g[1]; return l.length ? '<p class="lab2">' + E(g[0]) + '</p><div class="stk">' + l.map(function (s) { return '<button type="button" data-s="adds" data-v="' + s + '" aria-label="' + s.replace(/-/g, ' ') + '" title="' + s.replace(/-/g, ' ') + '">' + A.sticker(s) + '</button>'; }).join('') + '</div>' : ''; }).join('') || '<p class="hint">Nothing found. Try another word.</p>'; }
INP.find = function (v) { $('#stk').innerHTML = things(v); };
ACT.addc = function (v) { add({ t: 'c', id: v }); }; ACT.adds = function (v) { add({ t: 's', id: v }); }; ACT.addb = function (v) { add({ t: 'b', kind: v, text: v === 'think' ? 'Hmm...' : 'Hello!' }); var f = $('[data-t=say]'); if (f) f.select(); };
ACT.addp = function () { add(A.cleanItem({ t: 'p', k: 'girl', m: 'happy', p: 'stand', o: 'kurta', s: 1, c: '#2f7f78', c2: '#e9a7bd' })); };
ACT.bg = function (v) { sc.bg = v; keep(); draw(); panel(); }; ACT.bcol = function (v) { sc.col = v; keep(); draw(); panel(); }; ACT.ar = function (v) { sc = A.shape(sc, v); keep(); draw(); panel(); }; ACT.clear = function () { sc.items = []; sel = -1; keep(); draw(); };

/* ---------- drawing pad ---------- */
var INK = ['#1f1534', '#6b7280', '#c2453d', '#e8833a', '#f2c33a', '#4c8f57', '#2f7f78', '#3f6fb5', '#5b2a86', '#e06a96', '#7a4a2b', '#e3b088', '#ffffff'], D = null;
ACT.draw = function () {
	sc = null; hist = [0]; D = { c: INK[0], w: 10, s: [], base: null };
	el.innerHTML = top('My Drawing', i('Undo', 'dundo', null, 'undo') + b('Save Picture', 'dsave', null, 'check', 'main')) + '<div class="sw dr"><div class="canvas"><canvas id="cv" width="1200" height="900"></canvas></div><div class="side"><p class="lab2">Colour</p><div class="cols">' + INK.map(function (c) { return '<button type="button" class="col" style="background:' + c + '" data-s="ink" data-v="' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') + '</div><p class="lab2">Pen</p><div class="pens">' + [4, 10, 22, 48, 90].map(function (w) { return '<button type="button" data-s="pen" data-v="' + w + '" aria-label="Pen Size ' + w + '"><i style="width:' + Math.max(5, w * .4) + 'px;height:' + Math.max(5, w * .4) + 'px"></i></button>'; }).join('') + '</div><div class="acts">' + b('Start Again', 'dclear', null, 'trash', 'text warn') + b('Back', 'choose', null, 'back', 'text') + '</div><p class="hint">White works like an eraser.</p></div></div>';
	var cv = $('#cv'), g = cv.getContext('2d'), now = null; marks(); paint();
	if (O.pic && O.pic.img) B.canvas(O.pic, 1200).then(function (c) { if (c && el && D) { D.base = c; cv.width = c.width; cv.height = c.height; paint(); } });
	function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; }
	cv.addEventListener('pointerdown', function (e) { if (now) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} now = { c: D.c, w: D.w, p: [pt(e)], id: e.pointerId }; line(g, now); });
	cv.addEventListener('pointermove', function (e) { if (!now || now.id !== e.pointerId) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat().forEach(function (q) { now.p.push(pt(q)); }); line(g, { c: now.c, w: now.w, p: now.p.slice(-12) }); });
	function up(e) { if (now && now.id === e.pointerId) { D.s.push(now); hist.push(1); now = null; paint(); } } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
};
function line(g, s) { var p = s.p, k; g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (p.length < 2) { g.arc(p[0][0], p[0][1], s.w / 2, 0, 7); g.fill(); return; } g.moveTo(p[0][0], p[0][1]); for (k = 1; k < p.length - 1; k++) g.quadraticCurveTo(p[k][0], p[k][1], (p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2); g.lineTo(p[k][0], p[k][1]); g.stroke(); }
function paint() { var cv = $('#cv'), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); if (D.base) g.drawImage(D.base, 0, 0); D.s.forEach(function (s) { line(g, s); }); }
function marks() { [].forEach.call(el.querySelectorAll('[data-s=ink]'), function (x) { x.classList.toggle('on', x.dataset.v === D.c); }); [].forEach.call(el.querySelectorAll('[data-s=pen]'), function (x) { x.classList.toggle('on', +x.dataset.v === D.w); }); }
ACT.ink = function (v) { D.c = v; marks(); }; ACT.pen = function (v) { D.w = +v; marks(); }; ACT.dundo = function () { D.s.pop(); paint(); }; ACT.dclear = function () { D.s = []; paint(); };
ACT.dsave = function () { if (!D.s.length && !D.base) { O.toast('Draw something first.'); return; } store($('#cv')).then(finish, function (e) { O.toast(e.message || 'This picture could not be saved.', 1); }); };
})();
