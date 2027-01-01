/* Easy Peasy Story Book: the app. The writer does the writing; the app only asks questions and offers words, sentences and pictures. */
(function () {
'use strict';
var A = window.EPSB_ART, X = window.EPSB_STORE, B = window.EPSB_BOOK, G = window.EPSB_GUIDE, T = window.EPSB_TOOLS, HP = window.EPSB_HELP, W = window.EPSB_WORDS;
var app = document.getElementById('app'), ACT = {}, INP = {}, E = B.esc, ic = A.icon, S = { tab: 'idea' }, LV = G.levels.map(function (l) { return l.id; });
var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
function $(q, r) { return (r || document).querySelector(q); }
function $$(q, r) { return [].slice.call((r || document).querySelectorAll(q)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* Urdu under the English words, when the writer switched it on. */
var UR = window.EPSB_URDU || { l: {}, w: {} };
function urOn() { try { var v = localStorage.getItem('epsb-ur'); return v ? v === '1' : /^ur\b/i.test(navigator.language || ''); } catch (e) { return false; } }
function uu(t) { var x = urOn() && UR.l[t]; return x ? '<small class="uu" lang="ur" dir="rtl">' + x + '</small>' : ''; }
function why(t, show) { var x = (show || urOn()) && UR.w[t]; return x ? '<p class="ur" lang="ur" dir="rtl">' + x + '</p>' : ''; }
ACT.urdu = function () { var on = !urOn(); try { localStorage.setItem('epsb-ur', on ? '1' : '0'); } catch (e) {} close(1); route(); toast(on ? 'Urdu help is on. اردو مدد کھل گئی۔' : 'Urdu help is off.'); };
function urBtn() { return btn(urOn() ? 'اردو مدد بند کریں' : 'اردو میں مدد', 'urdu', null, 'line urb' + (urOn() ? ' on' : ''), '', 'lang="ur" aria-pressed="' + urOn() + '"'); }
function btn(label, act, v, cls, icon, attr) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="' + act + '"' + (v != null ? ' data-v="' + E(v) + '"' : '') + ' ' + (attr || '') + '>' + (icon ? ic(icon) : '') + (label ? '<span>' + label + uu(label) + '</span>' : '') + '</button>'; }
function ibtn(label, act, v, icon, cls) { return '<button type="button" class="ib ' + (cls || '') + '" data-a="' + act + '"' + (v != null ? ' data-v="' + E(v) + '"' : '') + ' aria-label="' + E(label) + '" title="' + E(label) + '">' + ic(icon) + '</button>'; }
function ur(t) { return t ? '<p class="ur" lang="ur" dir="rtl">' + E(t) + '</p>' : ''; }
function lvl(id) { return Math.max(0, LV.indexOf(id)); }
function genre(id) { return G.genres.filter(function (g) { return g.id === id; })[0] || G.genres.filter(function (g) { return g.id === 'own'; })[0]; }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

/* ---------- small windows ---------- */
var last = null;
function sheet(title, body, cls) {
	var old = $('.veil'), pre = old && !old._end ? (old._t === title ? old._prev : old._prev && old._prev._t === title ? old._prev._prev : old) : null, from = old ? last : document.activeElement;
	close(1); last = from; var d = document.createElement('div'); d._t = title; d._prev = pre; d.className = 'veil ' + (cls || ''); d.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + E(title) + '"><div class="shh' + (pre ? ' nest' : '') + '">' + (pre ? btn('Back', 'sback', null, 'line goback', 'back') : '') + '<h2>' + E(title) + uu(title) + '</h2>' + ibtn('Close', 'close', null, 'x') + '</div><div class="shb">' + body + '</div></div>';
	document.body.appendChild(d); document.body.classList.add('lock'); guard();
	d.addEventListener('mousedown', function (e) { if (e.target === d && !/hard/.test(cls || '')) close(); });
	var f = !touch && $('input,textarea', d) || $('.ib', d); if (f) f.focus();
	return d;
}
function close(quiet) { var v = $('.veil'); if (v) { if (v._end) v._end(); v.remove(); } document.body.classList.remove('lock'); if (!quiet && last && last.isConnected) last.focus(); }
ACT.close = function () { S.after = null; close(); };
/* Back inside the small windows: to the window before, or out of the window */
ACT.sback = function () {
	var v = $('.veil'), p = v && v._prev; if (!p) { ACT.close(); return; }
	S.after = null; if (v._end) v._end(); v.remove(); document.body.appendChild(p); document.body.classList.add('lock');
	if (p._t === 'Finish My Book' && S.fin) ACT.finish(S.fin.uid); else { var f = $('.ib', p); if (f) f.focus(); }
};
var tt = null;
function toast(m, bad, act, label) { var t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; if (act) t.insertAdjacentHTML('beforeend', ' ' + btn(label, act, null, 'text')); t.classList.toggle('can', !!act); t.classList.toggle('bad', !!bad); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, act ? 8000 : Math.max(3600, m.length * 75)); }
function ask(title, msg, yes, danger) {
	return new Promise(function (ok) { var d = sheet(title, '<p>' + msg + '</p><div class="acts">' + btn('Cancel', 'sback', null, 'line') + btn(yes, 'yes', null, danger ? 'red' : 'main') + '</div>', 'small'), done = 0; d._end = function () { if (!done) ok(false); }; ACT.yes = function () { done = 1; close(); ok(true); }; });
}

/* ---------- the Back key of the phone closes the open window first, and never throws the writer out of the book ---------- */
var inGuard = false, hrefNow = location.href;
function overlay() { return $('.veil') || $('.studio') || (R && !R.token ? R.el : null) || (N && N.step > 1 && location.hash === '#/new' ? 'step' : null); }
function guard() { if (!(history.state && history.state.ov)) history.pushState({ ov: 1 }, ''); inGuard = true; hrefNow = location.href; }
window.addEventListener('popstate', function () {
	var was = inGuard, same = location.href === hrefNow, o; inGuard = !!(history.state && history.state.ov); hrefNow = location.href; if (!was || inGuard || !same) return;
	o = overlay(); if (!o) { history.back(); return; }
	if (o === 'step') ACT.nstep(-1); else if (o.classList.contains('veil')) ACT.sback(); else if (o.classList.contains('studio')) { var q = $('[data-s=quit],[data-s=choose]', o); if (q) q.click(); } else ACT.rclose();
	if (overlay()) guard();
});

/* ---------- voice of the phone ---------- */
var voice = null;
function findVoice() { if (!window.speechSynthesis) return; var v = speechSynthesis.getVoices().filter(function (x) { return /^en[-_]/i.test(x.lang); }); voice = v.filter(function (x) { return /en[-_](GB|US)/i.test(x.lang) && /female|samantha|google|natural/i.test(x.name); })[0] || v[0] || null; }
if (window.speechSynthesis) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
function say(t, end, rate) { if (!window.speechSynthesis) { toast('This device cannot read aloud.'); return; } speechSynthesis.cancel(); if (!t) { if (end) end(); return; } var u = new SpeechSynthesisUtterance(t); u.lang = voice ? voice.lang : 'en-GB'; if (voice) u.voice = voice; u.rate = rate || .9; u.onend = function () { if (end) end(); }; speechSynthesis.speak(u); }
ACT.say = function (v) { say(v); };

/* ---------- the story helper: fills names into questions and sentence beginnings ---------- */
var PRO = { he: ['he', 'him', 'his', 'himself'], she: ['she', 'her', 'her', 'herself'], it: ['it', 'it', 'its', 'itself'], they: ['they', 'them', 'their', 'themselves'], I: ['I', 'me', 'my', 'myself'], we: ['we', 'us', 'our', 'ourselves'] };
var BASE = ' like play eat go get want think say cry feel meet ask run jump try push pull fall sit remember take shout learn find ';
function third(v) { return v === 'go' ? 'goes' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : /(s|sh|ch|x|o)$/.test(v) ? v + 'es' : v + 's'; }
function conj(v, p) {
	var many = p === 'they' || p === 'we', I = p === 'I';
	if (v === 'is') return I ? 'am' : many ? 'are' : 'is'; if (v === 'was') return many ? 'were' : 'was'; if (v === 'has') return I || many ? 'have' : 'has'; if (v === 'do') return I || many ? 'do' : 'does';
	return BASE.indexOf(' ' + v + ' ') >= 0 && !I && !many ? third(v) : v;
}
function article(t) { return t && !/^(a|an|the|my|our|his|her|their|two|three|some|many)\b/i.test(t) && !/^[A-Z]/.test(t) ? (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t : t; }
var PREP = /^(in|on|at|under|inside|near|behind|between|over|by|beside|above|below|outside|around|deep|high|far)\b/i;
function fill(t, b) {
	var m = b.meta, p = m.plan || {}, pro = PRO[p.pro] ? p.pro : 'he', P = PRO[pro], me = pro === 'I' || pro === 'we', gap = '____';
	var name = me ? pro : p.hero || gap, place = (p.place || '').trim(), many = /[^su]s$/i.test((p.topic || '').trim());
	var one = { him: P[1], his: P[2], himself: P[3], kind: article(p.kind) || gap, 'in place': place ? (PREP.test(place) ? place : 'in ' + place) : 'in ' + gap, place: place.replace(/^(in|on|at|under|inside|near|behind|by|beside)\s+/i, '') || gap, object: article(p.object) || gap, want: p.want || gap, problem: p.problem || gap, lesson: p.lesson || gap, topic: p.topic || m.topic || gap, reader: p.reader || gap, goal: p.goal || gap };
	if (me) t = t.replace(/((?:want|about|This is) )\{hero\}/g, '$1' + P[1]).replace(/, \{hero\}(?=[,!])/g, ', ' + (p.hero || 'my friend'));
	if (me) t = t.replace(/(["”]\s*)(said|asked|shouted|cried|whispered|answered|replied) \{hero\}/g, '$1' + pro + ' $2');
	if (pro === 'they') t = t.replace(/\{(his)\} name was/gi, '{$1} names were').replace(/\{(his)\} name is/gi, '{$1} names are').replace(/\{(his)\} names (were|are) ____/i, function (a, h, v) { return p.hero ? '{' + h + '} names ' + v + ' {hero}' : a; });
	if (/^(two|three|four|five|many|some)\b/i.test(p.kind || '')) t = t.replace(/\b(there) was \{kind\}/gi, '$1 were {kind}').replace(/\b(there) is \{kind\}/gi, '$1 are {kind}');
	if (!me && p.hero) t = t.replace(/\{(his)\} name (was|is) ____/i, '{$1} name $2 {hero}');
	return t.replace(/\{([A-Za-z]+)(?: ([a-z]+|_+))?\}/g, function (a, k, v) {
		var c = /^[A-Z]/.test(k) && k !== 'I', q = k.toLowerCase(), r;
		if (q === 'in' && v === 'place') r = one['in place']; else if (one[q] != null) r = one[q] + (v ? ' ' + (q === 'topic' && v === 'is' && many ? 'are' : v) : '');
		else if (q === 'he') r = P[0] + (v ? ' ' + conj(v, pro) : ''); else if (q === 'hero') r = name + (v ? ' ' + conj(v, pro) : ''); else if (q === 'friend') r = (article(p.friend) || gap) + (v ? ' ' + v : ''); else r = a;
		return c ? r.charAt(0).toUpperCase() + r.slice(1) : r;
	}).replace(/(^["“]?|[.!?] )([a-z])/g, function (a, x, y) { return x + y.toUpperCase(); });
}
var BEAT = {}; Object.keys(G.shapes).forEach(function (k) { G.shapes[k].beats.concat(G.shapes[k].inner || []).forEach(function (b) { BEAT[b.id] = b; }); });
function beatOf(d) { var k = String(d.beat || '').split('/'); return { big: BEAT[k[0]], b: BEAT[k[1]] || BEAT[k[0]], inner: !!BEAT[k[1]] }; }
var FLOW = 'open hero place day want trouble feel friend plan journey try secret worse past enemy think big win after end'.split(' ');
function best(list, n) { return list.slice().sort(function (a, b) { return a.rank - b.rank; }).slice(0, n).sort(function (a, b) { return list.indexOf(a) - list.indexOf(b); }); }
/* A task for every page. Short books get the main moments, long books get chapters. */
function planPages(g, n) {
	var sh = G.shapes[g.shape] || G.shapes.story, bs = sh.beats, o = [], i;
	if (g.shape === 'story') bs = FLOW.map(function (k) { return BEAT[k]; });
	if (sh.loop) { var r = bs.slice().sort(function (a, b) { return a.rank - b.rank; }), rest = g.shape === 'cook' ? r.slice(1) : r; for (i = 0; i < n; i++) o.push({ beat: (i < r.length ? r[i] : rest[(i - r.length) % rest.length]).id }); return o; }
	if (n <= Math.min(16, bs.length)) return best(bs, n).map(function (b) { return { beat: b.id }; });
	var info = g.shape === 'info', c = Math.max(3, Math.min(20, Math.round(n / 9))), heads, inner = info ? ['iIdea', 'iStep', 'iExample', 'iMistake', 'iTip', 'iTry', 'iSum'].map(function (k) { return BEAT[k]; }) : G.shapes.story.inner, more = info ? ['iExample', 'iFacts', 'iStep'] : ['cScene', 'cAct', 'cTalk', 'cDetail', 'cFeel'];
	if (info) { heads = []; for (i = 0; i < c; i++) heads.push(i ? i === c - 1 ? 'iEnd' : 'iIdea' : 'iHook'); }
	else { heads = best(bs, Math.min(c, bs.length)).map(function (b) { return b.id; }); while (heads.length < c) heads.splice(Math.floor(heads.length / 2), 0, 'try'); }
	for (i = 0; i < c; i++) {
		var size = Math.floor(n * (i + 1) / c) - Math.floor(n * i / c), list = best(inner, size).map(function (b) { return b.id; }), k = 0;
		while (list.length < size) list.splice(list.length - 1, 0, more[k++ % more.length]);
		list.forEach(function (id, j) { o.push({ beat: heads[i] + '/' + id, lay: j ? '' : 'chapter' }); });
	}
	return o;
}
function newPage(b, q) { var kid = b.who === 'child' || b.level === 'PreA1' || b.level === 'A1'; return { lay: q.lay || (genre(b.genre).shape === 'poem' ? 'poem' : kid ? 'story' : 'text'), head: '', text: '', cap: '', beat: q.beat || '', pic: null, pic2: null }; }

/* ---------- top bar ---------- */
function bar(title, back, right) {
	return '<header class="bar">' + (back != null ? '<a class="btn line goback" href="' + back + '"' + (back === '#/new' ? ' data-a="nstep" data-v="-1"' : '') + '>' + ic('back') + '<span>Back</span></a>' : '<img src="' + X.cfg.assets + 'icons/icon-192.png" alt="" width="38" height="38">') + '<h1 class="bt">' + title + '</h1>' + (right || '') + '</header>';
}
function stateText() { return X.state === 'saving' ? 'Saving' : X.state === 'saved' ? 'Saved' : X.state === 'error' ? 'Not Saved Online' : X.user ? 'Saved On This Device' : 'Saved On This Device'; }
function stateHtml() { return '<span class="st s-' + X.state + '" title="' + E(X.state === 'error' ? X.error || '' : stateText()) + '">' + ic(X.state === 'saved' ? 'check' : X.state === 'error' ? 'off' : X.state === 'saving' ? 'cloud' : 'phone') + '<span>' + stateText() + '</span></span>'; }

/* ---------- my books ---------- */
function shelf() {
	stop(); S.book = null; X.setCurrent(null);
	return X.books().then(function (l) {
		var on = l.filter(function (b) { return !b.deleted; }), del = l.length - on.length, words = 0, pages = 0, fin = 0;
		on.forEach(function (b) { var n = b.stub ? b.wordsWeb || 0 : X.words(b); words += n; pages += b.stub ? b.count || 0 : b.order.filter(function (i) { return b.pages[i] && b.pages[i].d.text; }).length; if (b.meta.done) fin++; });
		app.innerHTML = bar('Story Book Maker', standalone() ? null : E(X.cfg.site), (S.install && !standalone() ? btn('Install App', 'install', null, 'line hide-s', 'download') : '') + (X.user ? btn(E(X.user.name.split(' ')[0]), 'me', null, 'line', 'user') : btn('Log In', 'login', null, 'line', 'user'))) +
		'<main class="wrap"><section class="hello card' + (on.length ? ' has' : '') + '"><div><h2>' + (X.user ? 'Welcome, ' + E(X.user.name.split(' ')[0]) : 'Write Your Own Story Book') + '</h2><p>Choose your level, plan your story and write it in your own words. Questions, words and sentences are beside you on every page.</p><div class="acts">' + btn('New Book', 'go', '#/new', 'main big', 'plus') + (on.length ? '' : btn('How It Works', 'how', null, 'line big', 'help')) + urBtn() + '</div></div><div class="hero">' + A.scene(heroScene()) + '</div></section>' +
		(on.length ? '<section class="stats"><div class="card"><b>' + words + '</b><span>Words Written</span></div><div class="card"><b>' + pages + '</b><span>Pages Written</span></div><div class="card"><b>' + fin + '</b><span>Books Finished</span></div></section><h2 class="sec">My Books</h2><section class="shelf">' + on.map(card).join('') + '<button type="button" class="nb" data-a="go" data-v="#/new">' + ic('plus') + '<span>New Book</span></button></section>' : '') +
		(!X.user && on.length ? '<section class="card note">' + ic('cloud') + '<div><h3>Keep Your Books Safe</h3><p>Your books are only on this device now. Make an account and they stay safe on the website too.</p></div>' + btn('Make My Account', 'signup', null, 'main') + '</section>' : '') +
		(X.user && !X.full() ? passCard() : '') +
		(del ? '<p class="mid">' + btn('Deleted Books (' + del + ')', 'go', '#/deleted', 'text', 'trash') + '</p>' : '') + '<p class="foot">' + (standalone() ? '' : btn('Put This App On My Phone Or Computer', 'install', null, 'text', 'phone')) + '<a class="btn text" href="' + E(X.cfg.site) + '">' + ic('home') + '<span>Easy Peasy English</span></a></p></main>';
		B.hydrate(app);
	});
}
function heroScene() { return { bg: 'park', ar: 'wide', items: [A.stand('bag-walk', 16, .6), A.stand('snack-eat', 77, .46), A.stand('reader-read', 46, .54)].filter(Boolean) }; }
function card(b) { var n = b.stub ? b.count || 0 : b.order.length, w = b.stub ? b.wordsWeb || 0 : X.words(b); return '<article class="bk"><a href="#/b/' + b.uid + '" aria-label="' + E(b.meta.title || 'My Story Book') + '">' + B.cover(b) + '</a><h3 dir="auto">' + E(b.meta.title || 'My Story Book') + '</h3><p>' + E((G.levels[lvl(b.meta.level)] || {}).name) + ' &middot; ' + plural(n, 'Page') + ' &middot; ' + plural(w, 'Word') + '</p><div class="ba">' + (b.meta.done ? '<span class="tag">Finished</span>' : '') + ibtn('Read This Book', 'read', b.uid, 'eye') + ibtn('More', 'more', b.uid, 'gear') + '</div></article>'; }
function num(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function rule() { return 'You can write ' + num(X.freeBooks, 'book') + ' with ' + num(X.free, 'page') + '.'; }
function needBook() {
	if (X.full()) { toast('Your shelf is full (' + X.maxBooks + ' books). Please delete a book first.', 1); return; }
	sheet('Your Shelf Is Full', '<p>' + rule() + ' With the Full Writer Pass you can write more books, with up to ' + X.max + ' pages in every book.</p><p>You can still change the words and pictures of your book at any time.</p><div class="acts">' + btn('Not Now', 'close', null, 'line') + btn('See The Full Writer Pass', 'go', '#/pass', 'main', 'book') + '</div>', 'small');
}
function passCard() { return '<section class="card note">' + ic('book') + '<div><h3>Write Bigger Books</h3><p>' + rule() + ' The Full Writer Pass opens more books and up to ' + X.max + ' pages in every book.</p></div>' + btn('See The Full Writer Pass', 'go', '#/pass', 'main') + '</section>'; }
ACT.go = function (v) { close(1); if (location.hash === v) route(); else location.hash = v; };
ACT.how = function () { sheet('How It Works', '<ol class="steps"><li><b>Choose Your Level.</b> From Pre A1 to C2. The help changes with your level.</li><li><b>Pick An Idea.</b> Choose a hero, a place and a problem, or bring your own idea.</li><li><b>Write Page By Page.</b> Each page has one question. You answer it in your own words.</li><li><b>Add Pictures.</b> Make a 3D scene, draw, or use your own photo.</li><li><b>Read And Share.</b> Read it like a real book, print it, or save it as an e-book.</li></ol><p>There is no robot writer here. Every sentence is yours.</p><div class="acts">' + btn('Start My Book', 'go', '#/new', 'main', 'pencil') + '</div>'); };
ACT.more = function (uid) { X.open(uid).then(function (b) { if (!b) return; sheet(b.meta.title || 'My Story Book', '<div class="list">' + btn('Write', 'go', '#/b/' + uid, '', 'pencil') + btn('Read', 'read', uid, '', 'eye') + btn('Cover And Book Details', 'go', '#/b/' + uid + '/cover', '', 'book') + btn('Print, Download Or Share', 'finish', uid, '', 'share') + btn('Make A Copy', 'copybook', uid, '', 'copy') + btn('Delete This Book', 'delbook', uid, 'warn', 'trash') + '</div>', 'small'); }, netErr); };
ACT.copybook = function (uid) { X.room().then(function (n) { if (!n) { needBook(); return null; } return X.open(uid); }).then(function (b) { if (!b) return; var m = JSON.parse(JSON.stringify(b.meta)), lim = X.limit(); m.title = ((m.title || 'My Story Book') + ' (Copy)').slice(0, 160); m.done = false; if (b.order.length > lim) { needPass(); return; } return X.create(m, b.order.map(function (i) { return JSON.parse(JSON.stringify(b.pages[i].d)); })).then(function () { close(); toast('Copy made.'); route(); }); }, netErr); };
ACT.delbook = function (uid) { ask('Delete This Book?', X.user ? 'It goes to Deleted Books and stays there for 30 days.' : 'This book is only on this device. You cannot get it back.', 'Delete', 1).then(function (y) { if (!y) return; X.open(uid).then(function (b) { return X.remove(b); }).then(function () { toast('Book deleted.'); location.hash = '#/'; route(); }, netErr); }); };
function deleted() { return X.books().then(function (l) { l = l.filter(function (b) { return b.deleted; }); app.innerHTML = bar('Deleted Books', '#/') + '<main class="wrap"><p>Deleted books stay here for 30 days.</p><section class="shelf">' + (l.map(function (b) { return '<article class="bk"><div>' + B.cover(b) + '</div><h3>' + E(b.meta.title || 'My Story Book') + '</h3>' + btn('Bring It Back', 'restore', b.uid, 'main', 'undo') + '</article>'; }).join('') || '<p>Nothing here.</p>') + '</section></main>'; B.hydrate(app); }); }
ACT.restore = function (uid) { X.room().then(function (n) { if (!n) { needBook(); throw { stop: 1 }; } return X.books(); }).then(function (l) { return X.restore(l.filter(function (b) { return b.uid === uid; })[0]); }).then(function () { toast('Your book is back.'); location.hash = '#/'; }, function (e) { if (!e.stop) netErr(e); }); };
function netErr(e) { toast(e && e.net ? 'Please connect to the internet and try again.' : (e && e.message) || 'Something went wrong. Please try again.', 1); }

/* ---------- account ---------- */
function authForm(up) { return '<form data-f="' + (up ? 'signup' : 'login') + '">' + (up ? '<label>Your Name<input name="name" autocomplete="name" required minlength="2" maxlength="60"></label>' : '') + '<label>Email' + (up ? '' : ' Or Username') + '<input name="email" type="' + (up ? 'email' : 'text') + '" autocomplete="username" required></label><label>Password' + (up ? ' (8 Letters Or More)' : '') + '<input name="password" type="password" autocomplete="' + (up ? 'new' : 'current') + '-password" required' + (up ? ' minlength="8"' : '') + '></label><label class="ck"><input type="checkbox" data-i="seepw"> Show Password</label>' + (up ? '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p class="hint">Children: please ask a parent to help you.</p>' : '') + '<p class="err" role="alert"></p><button class="btn main wide">' + (up ? 'Make My Account' : 'Log In') + '</button></form><p class="mid">' + (up ? 'Already have an account? ' + btn('Log In', 'login', null, 'text') : 'New here? ' + btn('Make An Account', 'signup', null, 'text') + ' <a class="btn text" href="' + E(X.cfg.lost) + '">Forgot Password</a>') + '</p>'; }
ACT.login = function () { sheet('Log In', authForm(0), 'small'); }; ACT.signup = function () { sheet('Make My Account', authForm(1), 'small'); };
INP.seepw = function (v, el) { $('[name=password]', el.form).type = el.checked ? 'text' : 'password'; };
function auth(kind, f) {
	var o = {}, b = $('button.main', f), er = $('.err', f); $$('input[name]', f).forEach(function (i) { o[i.name] = i.value; }); b.disabled = true; er.textContent = '';
	X.api(kind, 'POST', o).then(function () { return X.session(); }).then(function () { return X.adopt(); }).then(function (n) { close(); toast(n ? 'Welcome! Your ' + (n === 1 ? 'book is' : 'books are') + ' safe in your account now.' : X.left ? 'Welcome! Your account already has a book, so the book you wrote here stays on this device.' : 'Welcome!'); if (S.after) { var a = S.after; S.after = null; a(); } else route(); return X.pull().then(function () { if (!S.book) route(); }); }).catch(function (e) { b.disabled = false; er.textContent = e.net ? 'Please connect to the internet.' : e.message; });
}
ACT.me = function () { sheet(X.user.name, '<p>Writer ID: <b>' + X.user.id + '</b></p><p>' + (X.full() ? 'Full Writer Pass: up to ' + X.max + ' pages in every book' + (X.user.until ? ', until ' + E(X.user.until) : '') + '.' : rule()) + '</p><div class="list">' + (X.full() ? '' : btn('Full Writer Pass', 'go', '#/pass', '', 'book')) + btn('Log Out', 'logout', null, 'warn', 'off') + '</div>', 'small'); };
ACT.logout = function () { X.logout().then(function () { return X.session(); }).then(function () { close(); toast('You are logged out.'); location.hash = '#/'; route(); }, netErr); };
function pass() {
	var u = X.user, wa = 'https://wa.me/' + String(X.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent('Assalam o Alaikum! I want the Full Writer Pass for Story Book Maker.' + (u ? ' My Writer ID is ' + u.id + '.' : ''));
	app.innerHTML = bar('Full Writer Pass', S.from || '#/') + '<main class="wrap narrow"><section class="card"><h2>Write Up To ' + X.max + ' Pages</h2><ul class="ticks"><li>Up to ' + X.maxBooks + ' books on your shelf</li><li>Up to ' + X.max + ' pages in every book</li><li>Chapters and a plan for long stories and e-books</li><li>More room for your own photos and drawings</li></ul>' + (X.price ? '<p class="price">' + E(X.price) + '</p>' : '') +
	(X.full() ? '<p class="ok">' + ic('check') + ' Your Full Writer Pass is open.</p>' : (u ? '<p>Your Writer ID: <b>' + u.id + '</b></p>' : '<p>Please log in first, so the pass goes to your account.</p>') + '<div class="acts">' + (u ? '' : btn('Log In', 'login', null, 'main', 'user')) + '<a class="btn ' + (u ? 'main' : 'line') + '" target="_blank" rel="noopener" href="' + E(wa) + '">' + ic('wa') + '<span>Ask On WhatsApp</span></a></div>' + (u ? '<form data-f="redeem"><label>I Have A Code<input name="code" autocomplete="off" autocapitalize="characters" required></label><p class="err" role="alert"></p><button class="btn main">Open My Pass</button></form>' : '')) + '</section></main>';
	return Promise.resolve();
}
function redeem(f) { X.api('redeem', 'POST', { code: $('input', f).value }).then(function () { return X.session(); }).then(function () { return X.adopt(); }).then(function () { toast('Your Full Writer Pass is open. Happy writing!'); route(); X.pull().catch(function () {}); }, function (e) { $('.err', f).textContent = e.net ? 'Please connect to the internet.' : e.message; }); }
function needPass() { if (X.full()) { toast('This book has ' + X.max + ' pages. That is the most a book can have.'); return; } sheet('This Book Has ' + X.free + ' Pages', '<p>' + rule() + ' With the Full Writer Pass you can write more books, with up to ' + X.max + ' pages in every book.</p><p>Everything you wrote is safe.</p><div class="acts">' + btn('Not Now', 'close', null, 'line') + btn('See The Full Writer Pass', 'go', '#/pass', 'main', 'book') + '</div>', 'small'); }

/* ---------- a new book, step by step ---------- */
var N = null, NAMES = { he: ['Ali', 'Bilal', 'Hamza', 'Omar', 'Zain', 'Adam', 'Leo', 'Yusuf'], she: ['Sara', 'Ayesha', 'Hania', 'Zara', 'Maryam', 'Lina', 'Noor', 'Emily'], it: ['Momo', 'Chunni', 'Tara', 'Buddy', 'Pepper', 'Moti'], they: ['Ali and Sara', 'The twins', 'Zara and her brother'] };
var FIELDS = { story: [['kind', 'Who Is Your Hero?', 'k', 'کہانی کا مرکزی کردار کون ہے؟'], ['hero', 'What Is The Name?', 0, 'نام کیا ہے؟'], ['place', 'Where Does It Happen?', 'p', 'کہانی کہاں ہوتی ہے؟'], ['want', 'What Does The Hero Want?', 'w', 'وہ کیا چاہتا ہے؟'], ['problem', 'What Goes Wrong?', 'x', 'کیا مسئلہ پیش آتا ہے؟'], ['friend', 'Who Helps?', 'f', 'کون مدد کرتا ہے؟'], ['object', 'An Important Thing', 'o', 'کوئی اہم چیز'], ['lesson', 'What Do We Learn?', 'l', 'ہم کیا سیکھتے ہیں؟']], info: [['topic', 'What Is Your Book About?', 'topic', 'کتاب کس بارے میں ہے؟'], ['reader', 'Who Is It For?', 'reader', 'یہ کس کے لیے ہے؟'], ['goal', 'What Does The Reader Want?', 'goal', 'پڑھنے والا کیا چاہتا ہے؟']], life: [['place', 'Where Does It Begin?', 0, 'آغاز کہاں سے ہوتا ہے؟'], ['lesson', 'What Did Life Teach You?', 0, 'زندگی نے کیا سکھایا؟']] };
var SPARE = { place: ['in a small village', 'in a busy city', 'in my grandmother\'s house', 'near the sea'], lesson: ['patience wins in the end', 'family comes first', 'it is never too late to begin'], k: ['a brave girl', 'a kind boy', 'a clever cat', 'an old teacher', 'a young doctor'], p: ['in a small village', 'in a big city', 'in a dark forest', 'by the sea'], w: ['to go home', 'to help a friend', 'to win the prize', 'to learn the truth'], x: ['everything goes wrong', 'somebody tells a lie', 'the road is closed', 'an important thing is lost'], f: ['a funny neighbour', 'a wise grandmother', 'a small bird', 'an old friend'], o: ['an old key', 'a letter', 'a red umbrella', 'a broken watch'], l: ['kindness is strong', 'the truth is always better', 'friends make hard things easy'] };
/* the answers stay when the phone closes the page for a moment */
function keepN() { try { sessionStorage.setItem('epsb-new', JSON.stringify(N)); } catch (e) {} }
function wizard() {
	stop(); S.book = null; X.setCurrent(null); if (!N) { try { N = JSON.parse(sessionStorage.getItem('epsb-new')); } catch (e) {} } if (!N) N = { step: 1, who: '', level: '', genre: '', plan: { pro: 'he' }, n: X.full() ? 12 : X.free, title: '', author: X.user ? X.user.name : (localStorage.getItem('epsb-author') || ''), c1: '', cover: '' };
	var g = N.genre && genre(N.genre), i = lvl(N.level), body = '', names = ['Who Is Writing?', 'Choose Your Level', 'What Kind Of Book?', 'Your Idea', 'How Many Pages?', 'Title And Cover'], ok = true;
	if (N.step === 1) body = '<div class="opts three">' + [['child', 'A Child', 'Big letters and simple steps.', 'smile'], ['teen', 'A Teenager', 'Stories, poems and more.', 'users'], ['adult', 'An Adult', 'Novels, guides and e-books.', 'feather']].map(function (w) { return opt('who', w[0], w[1], w[2], w[3]); }).join('') + '</div><div class="acts">' + urBtn() + '</div>';
	if (N.step === 2) body = '<div class="opts lv">' + G.levels.map(function (l) { return '<button type="button" class="opt' + (N.level === l.id ? ' on' : '') + '" data-a="nset" data-v="level:' + l.id + '"><b class="lb">' + E(l.name) + '</b><span><strong>' + E(l.title) + '</strong><small>' + E(l.can) + '</small><small>' + l.words[0] + ' to ' + l.words[1] + ' words on a page</small></span></button>'; }).join('') + '</div><p class="hint">Not sure? Choose the level that feels a little easy. You can change it later.</p><div class="acts">' + btn('Find My Level', 'whichlevel', null, 'line', 'help') + '</div>';
	if (N.step === 3) { var gs = G.genres.filter(function (q) { return !(q.adult && N.who !== 'adult') && (q.min || 0) <= i; }); if (N.who === 'adult') gs = gs.filter(function (q) { return q.adult || q.shape !== 'story'; }).concat(gs.filter(function (q) { return !q.adult && q.shape === 'story'; })); body = '<div class="opts gen">' + gs.map(function (q) { return opt('genre', q.id, q.name, q.line, q.icon); }).join('') + '</div>'; }
	if (N.step === 4) {
		var fs = FIELDS[g.shape] || [];
		body = fs.length ? '<div class="acts">' + btn('Surprise Me', 'surprise', null, 'main', 'dice') + '<span class="hint">Choose an idea, change it, or write your own. You can leave boxes empty.</span></div>' + fs.map(function (f) { return field(f, g); }).join('') : '<p>Good choice! This book needs no plan. Every page gives you a new idea.</p>' + fw('What Is It About?', '<input data-i="np" data-v="topic" value="' + E(N.plan.topic || '') + '" maxlength="120" placeholder="my days, my city, my family...">', 'plan:topic');
	}
	if (N.step === 5) {
		var lim = X.limit(), ch = [3, 5, 8, 12, 16, 24, 48, 100, 200].filter(function (n) { return n <= X.max; }); if (ch.indexOf(X.free) < 0) ch.unshift(X.free);
		N.n = Math.max(1, Math.min(lim, N.n || 1));
		body = '<div class="opts num">' + ch.map(function (n) { var no = n > lim; return '<button type="button" class="opt' + (N.n === n ? ' on' : '') + (no ? ' lock' : '') + '" data-a="' + (no ? 'nlock' : 'nset') + '" data-v="n:' + n + '"' + (no ? ' aria-label="' + n + ' Pages, Opens With The Full Writer Pass"' : '') + '>' + (no ? ic('lock') : '') + '<b>' + n + '</b><small>' + (n <= 5 ? 'Short Story' : n <= 16 ? 'Story Book' : n <= 48 ? 'Chapter Book' : 'Long Book') + '</small></button>'; }).join('') + '</div><label class="fld small">Another Number<input type="number" min="1" max="' + lim + '" data-i="nn" value="' + N.n + '"></label>' + (lim < X.max ? '<p class="hint box">' + ic('lock') + ' You can write ' + plural(lim, 'page') + '. Bigger books, up to ' + X.max + ' pages, open with the <a href="#/pass">Full Writer Pass</a>.</p>' : '') + '<p class="hint">You can add or delete pages at any time.</p>';
	}
	if (N.step === 6) body = '<div class="two s6"><div class="s6a"><label class="fld">Book Title<input data-i="nt" data-v="title" maxlength="160" value="' + E(N.title) + '" placeholder="The name of your book"></label>' + titleChips('ntitle', '') + '<label class="fld">Your Name (The Writer)<input data-i="nt" data-v="author" maxlength="80" value="' + E(N.author) + '" placeholder="Your name on the cover"></label><p class="lab2">Cover Colour</p><div class="cols">' + B.colors.map(function (c) { return '<button type="button" class="col' + (N.c1 === c ? ' on' : '') + '" style="background:' + c + '" data-a="nset" data-v="c1:' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') + '</div></div><div class="cvp"><div class="cvlive"></div></div>' + cvTools() + '</div>';
	if (N.step === 1) ok = N.who; if (N.step === 2) ok = N.level; if (N.step === 3) ok = N.genre;
	keepN(); app.innerHTML = bar('New Book', N.step > 1 ? '#/new' : '#/') + '<main class="wrap wiz s-' + N.step + '"><div class="prog" role="img" aria-label="Step ' + N.step + ' of 6">' + names.map(function (x, k) { return '<i class="' + (k < N.step ? 'on' : '') + '"></i>'; }).join('') + '</div><p class="stepn">Step ' + N.step + ' Of 6</p><h2>' + names[N.step - 1] + uu(names[N.step - 1]) + '</h2>' + body + '<div class="nav">' + (N.step > 1 ? btn('Back', 'nstep', -1, 'line', 'back') : '<span></span>') + (N.step < 6 ? btn('Next', 'nstep', 1, 'main', 'next', ok ? '' : 'disabled') : btn('Start Writing', 'ncreate', null, 'main big', 'pencil')) + '</div></main>'; if (N.step === 6) cvFill();
	return Promise.resolve();
}
function opt(k, v, name, line, icon) { return '<button type="button" class="opt' + (N[k] === v ? ' on' : '') + '" data-a="nset" data-v="' + k + ':' + v + '">' + ic(icon) + '<span><strong>' + E(name) + uu(name) + '</strong><small>' + E(line) + '</small></span></button>'; }
function ideas(f, g) { return f[0] === 'hero' ? NAMES[N.plan.pro] || NAMES.he : (f[2] && g[f[2]]) || SPARE[f[2] || f[0]] || []; }
function field(f, g) {
	var l = ideas(f, g), sh = (N.show = N.show || {})[f[0]] || (N.show[f[0]] = shuffle(l).slice(0, 5));
	if (f[0] === 'hero') sh = NAMES[N.plan.pro] ? NAMES[N.plan.pro].slice(0, 6) : [];
	return '<div class="fld idea"><label>' + f[1] + (f[0] === 'hero' && N.plan.pro === 'I' ? ' (You)' : '') + '<input data-i="np" data-v="' + f[0] + '" maxlength="120" value="' + E(N.plan[f[0]] || '') + '" placeholder="Write your own idea"></label>' + (N.level && lvl(N.level) < 4 ? ur(f[3]) : '') + (f[0] === 'kind' ? '<div class="chips pro" role="group" aria-label="He, she or I">' + [['he', 'He'], ['she', 'She'], ['it', 'It (An Animal Or A Thing)'], ['they', 'They (More Than One)'], ['I', 'I (My Own Voice)']].map(function (p) { return '<button type="button" class="chip' + (N.plan.pro === p[0] ? ' on' : '') + '" data-a="npro" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' : '') + '<div class="chips">' + sh.map(function (t) { return '<button type="button" class="chip' + (N.plan[f[0]] === t ? ' on' : '') + '" data-a="nidea" data-v="' + f[0] + ':' + E(t) + '">' + E(t) + '</button>'; }).join('') + (l.length > sh.length ? '<button type="button" class="chip more" data-a="nmore" data-v="' + f[0] + '">' + ic('dice') + 'More Ideas</button>' : '') + '</div></div>';
}
function keepScroll(f) { var y = window.scrollY; f(); window.scrollTo(0, y); }
ACT.nset = function (v) { if ($('.veil')) close(1); var k = v.split(':')[0], x = v.slice(k.length + 1); N[k] = k === 'n' ? +x : x; if (k === 'genre') { N.show = {}; N.pic = null; N.plan = { pro: G.genres && genre(x).shape === 'life' ? 'I' : N.plan.pro }; } if (k === 'who' || k === 'level' || k === 'genre') { N.step++; wizard(); window.scrollTo(0, 0); guard(); } else keepScroll(wizard); };
ACT.nstep = function (v) { CV.turn = 0; CV.old = []; CV.find = ''; N.step = Math.max(1, Math.min(6, N.step + +v)); wizard(); window.scrollTo(0, 0); if (+v > 0) guard(); };
ACT.npro = function (v) { if ((NAMES[N.plan.pro] || []).indexOf(N.plan.hero) >= 0) N.plan.hero = ''; N.plan.pro = v; keepScroll(wizard); };
/* he, she, it or they? The words the writer chose for the hero decide (the writer can change it) */
function proOf(k, now) {
	var t = ' ' + String(k || '').toLowerCase().replace(/ (who|with|from|by|that|in|on|of) .*$/, '') + ' ', h = function (r) { return new RegExp('[^a-z](?:' + r + ')(?! rider)[^a-z]').test(t); }; if (now === 'I' || now === 'we') return now;
	return h('two|three|four|five|twins|friends|children|brothers|sisters|cousins|couple|family|team|boys|girls') ? 'they' : h('girl|woman|princess|queen|mother|aunt|grandmother|sister|lady|daughter|widow|witch|wife|actress') ? 'she' : h('boy|man|prince|king|father|uncle|grandfather|brother|son|husband|wizard|policeman|fisherman|woodcutter') ? 'he' : h('cat|kitten|dog|puppy|bird|crow|owl|goat|rabbit|lion|tiger|elephant|mouse|fox|bear|horse|parrot|robot|tree|cloud|star|moon|river|dragon|monkey|turtle|duck|fish|camel|cow|ant|bee|deer|wolf|penguin|dolphin|sheep') ? 'it' : now;
}
function setKind(x) { var p = N.plan, q = proOf(x, p.pro); p.kind = x; if (q !== p.pro) { if ((NAMES[p.pro] || []).indexOf(p.hero) >= 0) p.hero = ''; p.pro = q; } }
ACT.nidea = function (v) { var k = v.split(':')[0], x = v.slice(k.length + 1); if (k === 'kind') setKind(x); else N.plan[k] = x; keepScroll(wizard); };
ACT.nmore = function (k) { var g = genre(N.genre), f = FIELDS[g.shape].filter(function (q) { return q[0] === k; })[0], l = ideas(f, g), old = N.show[k]; N.show[k] = shuffle(l.filter(function (t) { return old.indexOf(t) < 0; })).concat(shuffle(old)).slice(0, 5); keepScroll(wizard); };
ACT.surprise = function () { var g = genre(N.genre); FIELDS[g.shape].forEach(function (f) { if (f[0] === 'hero') return; var l = ideas(f, g); if (l.length) { if (f[0] === 'kind') { var keep = N.step; ACT.nidea('kind:' + pick(l)); N.step = keep; } else N.plan[f[0]] = pick(l); } }); if (g.shape === 'story' && N.plan.pro !== 'I') N.plan.hero = pick(NAMES[N.plan.pro]); keepScroll(wizard); };
ACT.ntitle = function (v) { N.title = v; keepScroll(wizard); };
INP.np = function (v, el) { if (el.dataset.v !== 'kind') { N.plan[el.dataset.v] = v; return; } setKind(v); $$('.pro .chip').forEach(function (c) { c.classList.toggle('on', c.dataset.v === N.plan.pro); }); }; INP.nt = function (v, el) { N[el.dataset.v] = v; cvShow(); clearTimeout(CV.t); CV.t = setTimeout(function () { if (N && N.step === 6) cvFill(); }, 700); };
INP.nn = function (v) { N.n = Math.max(1, Math.min(X.max, parseInt(v, 10) || 1)); };
function draftMeta() {
	var l = G.levels[lvl(N.level)] || G.levels[0], g = genre(N.genre), kid = N.who === 'child', p = N.plan, shape = kid ? 'square' : 'tall', m;
	m = { title: N.title, author: N.author, level: N.level, genre: N.genre, who: N.who, size: kid ? 'square' : N.who === 'adult' ? 'novel' : 'book', para: N.who === 'adult' ? 'book' : 'gap', rights: true, font: kid ? 'nunito' : 'lora', text: l.text, cover: N.cover, c1: N.c1, c2: N.c2 || '#fdf3dc', target: String(N.n), created: String(Date.now()), pic: null, toc: N.n > 16, nums: true, done: false, plan: Object.assign({}, p), topic: p.topic || '', cast: p.hero && p.pro !== 'I' ? [{ name: p.hero, who: p.kind || '', look: '', want: p.want || '' }] : [], words: [], notes: '' };
	if (!m.cover) { var lk = B.looks(m)[0]; m.cover = lk[0]; m.c2 = lk[2]; if (!m.c1) m.c1 = lk[1]; } else if (!m.c1) m.c1 = B.looks(m)[0][1];
	m.pic = N.pic || HP.cover(m, shape, g.bg); return m; // the picture follows the title and the plan until the writer chooses one
}
ACT.nlock = function (v) { sheet('This Size Is Locked', '<p>A book with ' + v.slice(2) + ' pages opens with the Full Writer Pass. ' + rule() + '</p><div class="acts">' + btn('Not Now', 'close', null, 'line') + btn('See The Full Writer Pass', 'go', '#/pass', 'main', 'book') + '</div>', 'small'); };
ACT.ncreate = function () {
	var m = draftMeta(), pl = planPages(genre(N.genre), N.n).slice(0, X.limit()); m.title = m.title.trim() || 'My Story Book'; m.author = m.author.trim();
	try { localStorage.setItem('epsb-author', m.author); } catch (e) {}
	X.create(m, pl.map(function (q) { return newPage(m, q); })).then(function (b) { N = null; keepN(); location.hash = '#/b/' + b.uid; }, netErr);
};

/* ---------- the writing desk ---------- */
function P() { return S.book.pages[S.pid]; }
function touchPage() { X.changed(S.book, S.pid); lazyThumb(); }
function touchBook() { S.book.dirty = 1; X.changed(S.book); }
function desk(uid, pid) {
	stop();
	return (S.book && S.book.uid === uid ? Promise.resolve(S.book) : X.open(uid)).then(function (b) {
		if (!b) { toast('This book was not found.', 1); location.hash = '#/'; return; }
		S.book = b; X.setCurrent(b); if (pid === 'cover') { CV.turn = 0; CV.old = []; CV.find = ''; return details(); }
		if (!b.order.length) { addPage(0, 1); }
		S.pid = b.pages[pid] ? pid : b.pages[b.last] && b.order.indexOf(b.last) >= 0 ? b.last : b.order.filter(function (i) { return b.pages[i] && !b.pages[i].d.text; })[0] || b.order[0]; b.last = S.pid; S.see = 0;
		drawDesk();
	}, function (e) { netErr(e); location.hash = '#/'; });
}
function drawDesk() {
	if (!X.user && X.state === 'saved') X.state = 'device';
	var b = S.book;
	app.innerHTML = bar('<button type="button" class="tb" data-a="go" data-v="#/b/' + b.uid + '/cover" title="Cover And Book Details"><span class="tbt" dir="auto">' + E(b.meta.title || 'My Story Book') + '</span><span class="tbs">Cover</span>' + ic('pencil') + '</button>', '#/', '<span id="st">' + stateHtml() + '</span>' + btn('Read', 'read', b.uid, 'line', 'eye') + btn('Finish', 'finish', b.uid, 'main', 'check')) +
	'<div class="desk"><nav class="strip" aria-label="Pages"></nav><main class="work" id="work"></main><aside class="help" id="help"></aside></div><nav class="tabs" aria-label="Writing Help">' + TABS.map(function (t) { return '<button type="button" data-a="tab" data-v="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + uu(t[1]) + '</span></button>'; }).join('') + '</nav>';
	drawStrip(); drawWork(); if (!small()) drawHelp();
}
function small() { return window.innerWidth < 980; }
function drawStrip() {
	var b = S.book, s = $('.strip'); if (!s) return;
	s.innerHTML = b.order.map(function (id, n) { return '<a class="th' + (id === S.pid ? ' on' : '') + (b.pages[id].wait ? ' wait' : '') + '" href="#/b/' + b.uid + '/' + id + '" data-p="' + id + '" aria-label="Page ' + (n + 1) + '"' + (id === S.pid ? ' aria-current="page"' : '') + '><div class="tp" style="aspect-ratio:' + B.size(b.meta)[2] + '/' + B.size(b.meta)[3] + '"></div><b>' + (n + 1) + '</b></a>'; }).join('') + '<button type="button" class="th add" data-a="addpage" aria-label="Add A Page">' + ic('plus') + '<b>Add</b></button>';
	if (S.io) S.io.disconnect();
	S.io = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { thumb(x.target.dataset.p); S.io.unobserve(x.target); } }); }, { root: s, rootMargin: '300px' });
	$$('.th[data-p]', s).forEach(function (t) { S.io.observe(t); }); var on = $('.on', s); if (on) { if (small()) s.scrollLeft = on.offsetLeft - s.clientWidth / 2 + 30; else s.scrollTop = on.offsetTop - s.clientHeight / 2 + 50; }
}
function thumb(id) { var t = $('.th[data-p="' + id + '"] .tp'), p = S.book && S.book.pages[id]; if (!t || !p) return; t.innerHTML = B.page(S.book, p.d, S.book.order.indexOf(id) + 1); B.hydrate(t); }
var lt = null; function lazyThumb() { clearTimeout(lt); var id = S.pid; lt = setTimeout(function () { thumb(id); if (S.see) see(); }, 450); }
function drawWork() {
	var b = S.book, p = P(), d = p.d, q = beatOf(d), n = b.order.indexOf(S.pid), i = lvl(b.meta.level), l = G.levels[i], band = i < 2 ? 0 : i < 4 ? 1 : 2, w = $('#work'), urdu = i < 4;
	var title = q.b ? (q.inner && q.big ? E(q.big.name) + ': ' : '') + E(q.b.name) : 'Your Own Page', askT = q.b ? fill(q.b.ask[band], b) : 'Write the next part of your book. What does the reader want to know now?';
	w.innerHTML = '<div class="wk">' +
	(p.wait ? '<div class="alert">' + ic('lock') + '<span>This page is safe on this device. It goes to your account when your Full Writer Pass is open.</span>' + btn('See The Pass', 'go', '#/pass', 'line') + '</div>' : '') +
	(d.other ? '<div class="alert">' + ic('merge') + '<span>This page was also changed on another device. Choose the text you want.</span>' + btn('Look At Both', 'both', null, 'line') + '</div>' : '') +
	'<section class="task"><div class="tk"><span class="pgn">Page ' + (n + 1) + ' Of ' + b.order.length + '</span><h2>' + title + '</h2></div><p>' + E(askT) + '</p>' + (urdu && q.b ? ur(q.b.ur) : '') + '<div class="acts">' + ibtn('Hear The Question', 'say', askT, 'speak') + btn('Write It Step By Step', 'steps', null, 'line', 'pencil') + btn('More Ideas', 'tab', 'idea', 'line', 'bulb') + btn('See An Example', 'example', null, 'line', 'eye') + '</div></section>' +
	'<div class="seg" role="tablist"><button type="button" role="tab" class="' + (S.see ? '' : 'on') + '" data-a="see" data-v="0">' + ic('pencil') + '<span>Write' + uu('Write') + '</span></button><button type="button" role="tab" class="' + (S.see ? 'on' : '') + '" data-a="see" data-v="1">' + ic('book') + '<span>See The Page' + uu('See The Page') + '</span></button></div>' +
	'<section class="paper" id="write"' + (S.see ? ' hidden' : '') + '><div class="picrow" id="picrow">' + picRow(d) + '</div><div class="fw"><div class="fl"><input class="ph" data-i="head" maxlength="120" value="' + E(d.head) + '" placeholder="' + (d.lay === 'chapter' ? 'Name Of The Chapter' : 'Heading') + '" aria-label="Page Heading" dir="auto">' + btn('Ideas', 'ideas', 'head', 'idb', 'bulb', 'aria-expanded="false"') + '</div><div class="idx" hidden></div></div><div class="fmt">' + ibtn('Bold', 'fmt', '**', 'bold') + ibtn('Italic', 'fmt', '*', 'italic') + ibtn('Small Heading', 'line', '# ', 'head') + ibtn('List', 'line', '- ', 'list') + '<span class="grow"></span>' + ibtn('Hear My Page', 'hear', null, 'speak') + ibtn('Delete This Page', 'delpage', null, 'trash') + '</div><textarea id="tx" class="f-' + E(b.meta.font || 'lora') + '" data-i="text" maxlength="6000" dir="auto" spellcheck="true" autocapitalize="sentences" placeholder="Write here in your own words..." aria-label="Page Text">' + E(d.text) + '</textarea><div id="gap"></div><div class="meter" id="meter"></div></section>' +
	'<section class="look" id="look"' + (S.see ? '' : ' hidden') + '></section>' +
	'<div class="nav">' + (n ? btn('Page ' + n, 'turn', -1, 'line', 'back') : '<span></span>') + btn('More', 'pagetools', null, 'text', 'gear', 'aria-label="Page Tools"') + (n < b.order.length - 1 ? btn('Page ' + (n + 2), 'turn', 1, 'main', 'next') : btn('Add A Page', 'addpage', null, 'main', 'plus')) + '</div></div>';
	B.hydrate(w); grow(); meter(); if (S.see) see();
	w.scrollTop = 0; if (small()) window.scrollTo(0, 0);
	void l;
}
function picRow(d) {
	var L = B.layouts.filter(function (x) { return x[0] === d.lay; })[0] || B.layouts[6], p = d.lay !== 'text' && d.pic, two = d.lay === 'two' && d.pic2;
	return (p ? '<button type="button" class="tpic" data-a="pic" data-v="pic" aria-label="Change The Picture">' + B.pic(d.pic) + '</button>' : '') + (two ? '<button type="button" class="tpic" data-a="pic" data-v="pic2" aria-label="Change The Second Picture">' + B.pic(d.pic2) + '</button>' : '') + '<div class="pr">' + btn(p ? 'Change Picture' : 'Add A Picture', 'pic', 'pic', p ? 'line' : 'soft', 'image') + (d.lay === 'two' && !two ? btn('Add The Second Picture', 'pic', 'pic2', 'soft', 'image') : '') + btn(L[1], 'layout', null, 'line', 'grid') + '</div>' + (p ? '<div class="fw pcw"><div class="fl"><input class="pcap" data-i="cap" maxlength="200" value="' + E(d.cap) + '" placeholder="Words Under The Picture (If You Want)" aria-label="Words Under The Picture" dir="auto">' + btn('Ideas', 'ideas', 'cap', 'idb', 'bulb', 'aria-expanded="false"') + '</div><div class="idx" hidden></div></div>' : '');
}
function grow() { var t = $('#tx'); if (!t) return; var y = window.scrollY, w = $('#work'), z = w && w.scrollTop; t.style.height = 'auto'; t.style.height = Math.max(small() ? 170 : 230, t.scrollHeight + 4) + 'px'; window.scrollTo(0, y); if (w) w.scrollTop = z; }
function nextFlows() { var b = S.book, i = b.order[b.order.indexOf(S.pid) + 1]; return !!(i && B.follows(b.pages[i].d)); }
var mt = null;
function meter() {
	clearTimeout(mt); mt = setTimeout(function () {
		var el = $('#meter'), d = S.book && P() && P().d; if (!el || !d) return;
		var n = X.count(d.text), l = G.levels[lvl(S.book.meta.level)], f = B.fill(S.book, d), full = f > 1, gaps = d.text.split('____').length - 1;
		el.innerHTML = '<div class="mb"><i style="width:' + Math.min(100, f * 100) + '%" class="' + (full ? 'full' : '') + '"></i></div><p><b>' + plural(n, 'Word') + '</b> <span>' + (n < l.words[0] ? 'Your level: ' + l.words[0] + ' to ' + l.words[1] + ' words' : n > l.words[1] ? 'More than enough for this level' : 'Great length for ' + l.name) + '</span></p>' + (full ? '<div class="alert">' + ic('book') + '<span>' + (d.lay === 'pic' ? 'This page shows only a picture. Choose another page style to show your words.' : 'This page is full.') + '</span>' + (d.lay === 'pic' ? btn('Page Style', 'layout', null, 'line') : btn(nextFlows() ? 'Move The Rest To The Next Page' : 'Move The Rest To A New Page', 'overflow', null, 'main')) + '</div>' : '');
		$('#gap').innerHTML = gaps ? btn(gaps === 1 ? 'Fill The Gap' : 'Fill The Next Gap (' + gaps + ')', 'gap', null, 'soft', 'pencil') : d.text.trim() ? '' : '<div class="stuckbox">' + ur('سمجھ نہیں آ رہا کہ کیا لکھیں؟ یہ بٹن دبائیں، ہم ایک ایک جملہ مل کر بنائیں گے۔') + btn('Not Sure What To Write? Tap Here', 'steps', null, 'main', 'bulb') + '</div>';
	}, 260);
}
function see() { var l = $('#look'), d = P().d; if (!l) return; l.innerHTML = B.page(S.book, d, S.book.order.indexOf(S.pid) + 1); B.hydrate(l); }
ACT.see = function (v) { S.see = +v; $('#write').hidden = !!S.see; $('#look').hidden = !S.see; $$('.seg button').forEach(function (b, i) { b.classList.toggle('on', i === S.see); }); if (S.see) see(); else grow(); };
INP.text = function (v) { P().d.text = v; grow(); meter(); touchPage(); if (S.tab === 'check' || S.tab === 'better') lazyHelp(); };
INP.head = function (v) { P().d.head = v; meter(); touchPage(); }; INP.cap = function (v) { P().d.cap = v; meter(); touchPage(); };
ACT.turn = function (v) { var b = S.book, i = b.order[b.order.indexOf(S.pid) + +v]; if (i) location.hash = '#/b/' + b.uid + '/' + i; };
function addPage(at, quiet, data) {
	var b = S.book, id = X.id(10);
	if (b.order.length >= X.limit()) { needPass(); return null; }
	b.order.splice(at, 0, id); b.pages[id] = { rev: 0, dirty: 1, d: data || newPage(b.meta, { beat: '' }) }; b.dirty = 1;
	if (!quiet) X.changed(b, id); return id;
}
ACT.addpage = function () {
	var b = S.book, plan = planPages(genre(b.meta.genre), Math.max(b.order.length + 1, parseInt(b.meta.target, 10) || 0)), have = b.order.map(function (i) { return b.pages[i].d.beat; }), next = plan.filter(function (q) { return have.indexOf(q.beat) < 0; })[0];
	var id = addPage(b.order.indexOf(S.pid) + 1, 0, newPage(b.meta, next && b.order.indexOf(S.pid) === b.order.length - 1 ? next : { beat: '' })); if (id) { location.hash = '#/b/' + b.uid + '/' + id; }
};
ACT.delpage = function () { var b = S.book; if (b.order.length < 2) { toast('A book needs one page.'); return; } ask('Delete This Page?', 'The words and the picture place on this page go away.', 'Delete', 1).then(function (y) { if (!y) return; var n = b.order.indexOf(S.pid), id = S.pid; S.undo = { id: id, n: n, d: b.pages[id].d }; b.order.splice(n, 1); delete b.pages[id]; b.gone.push(id); b.dirty = 1; X.changed(b); location.hash = '#/b/' + b.uid + '/' + b.order[Math.max(0, n - 1)]; toast('Page deleted.', 0, 'undel', 'Undo'); }); };
ACT.pagetools = function () {
	var b = S.book, n = b.order.indexOf(S.pid), miss = (parseInt(b.meta.target, 10) || 0) - b.order.length;
	sheet('Page Tools', '<div class="list">' + btn('Page Style', 'layout', null, '', 'grid') + (n ? btn('Move This Page Up', 'move', -1, '', 'up') : '') + (n < b.order.length - 1 ? btn('Move This Page Down', 'move', 1, '', 'down') : '') + btn('Copy This Page', 'duppage', null, '', 'copy') + (nextFlows() ? btn('Close The Empty Space', 'overflow', null, '', 'book') : '') + btn('Bring My Own Text', 'bring', '', '', 'download') + btn('Change The Task', 'chtask', null, '', 'compass') + (S.undo ? btn('Bring Back The Deleted Page', 'undel', null, '', 'undo') : '') + (miss > 0 ? btn('Add The Other ' + miss + ' Pages Of My Plan', 'restplan', null, '', 'plus') : '') + btn('Delete This Page', 'delpage', null, 'warn', 'trash') + '</div>', 'small');
};
ACT.move = function (v) { var o = S.book.order, n = o.indexOf(S.pid); o.splice(n, 1); o.splice(n + +v, 0, S.pid); touchBook(); close(); drawStrip(); drawWork(); };
ACT.duppage = function () { var cp = JSON.parse(JSON.stringify(P().d)); delete cp.cont; var id = addPage(S.book.order.indexOf(S.pid) + 1, 0, cp); if (id) { close(); location.hash = '#/b/' + S.book.uid + '/' + id; } };
ACT.undel = function () { var tq = $('.toast'); if (tq) tq.classList.remove('on'); if (!S.undo || !S.book) return; var u = S.undo, id = addPage(Math.min(u.n, S.book.order.length), 0, u.d); if (id) { S.undo = null; close(); location.hash = '#/b/' + S.book.uid + '/' + id; } };
ACT.restplan = function () {
	var b = S.book, t = Math.min(X.max, parseInt(b.meta.target, 10) || 0), plan = planPages(genre(b.meta.genre), t), room = X.limit() - b.order.length; if (room < 1) { needPass(); return; }
	var have = {}; b.order.forEach(function (i) { var k = b.pages[i].d.beat; have[k] = (have[k] || 0) + 1; });
	plan.filter(function (q) { if (have[q.beat]) { have[q.beat]--; return false; } return true; }).slice(0, Math.min(room, t - b.order.length)).forEach(function (q) { addPage(b.order.length, 1, newPage(b.meta, q)); }); X.changed(b); close(); drawStrip(); drawWork(); toast('Your plan is ready.');
};
ACT.chtask = function () { var g = genre(S.book.meta.genre), sh = G.shapes[g.shape] || G.shapes.story; sheet('Change The Task', '<div class="list">' + btn('My Own Page (No Task)', 'settask', '', '', 'feather') + sh.beats.concat(sh.inner || []).map(function (b) { return btn(E(b.name), 'settask', b.id, ''); }).join('') + '</div>'); };
ACT.settask = function (v) { P().d.beat = v; touchPage(); close(); drawWork(); if (!small()) drawHelp(); };
ACT.layout = function () { var b = S.book, d = P().d, demo = d.pic || { bg: (genre(b.meta.genre).bg || ['park'])[0], ar: 'wide', items: [A.stand('bag-walk', 30), A.stand('pony-sit', 68)].filter(Boolean) }; sheet('Page Style', '<div class="lays">' + B.layouts.map(function (l) { return '<button type="button" class="lay' + (d.lay === l[0] ? ' on' : '') + '" data-a="setlay" data-v="' + l[0] + '">' + B.page(b, { lay: l[0], head: d.head || 'A Heading', text: d.text || 'Your words go here.\nThey look like this on the page.', pic: demo, pic2: d.pic2 || demo, cap: '' }, 1) + '<span>' + l[1] + '</span></button>'; }).join('') + '</div>'); B.hydrate($('.veil')); };
ACT.setlay = function (v) { var d = P().d; if (v === 'story' && d.pic && !d.pic.img) d.pic = A.shape(d.pic, B.ar(S.book.meta)); d.lay = v; touchPage(); close(); drawWork(); };
/* Long text flows on to new pages. */
ACT.overflow = function () {
	var b = S.book, r = B.reflow(b, S.pid, X.limit());
	if (r.tight) { toast('The picture takes all the space. Please choose another page style.'); return; } if (r.need) { roomFor(r.need); return; }
	X.changed(b, S.pid); toast(r.made ? plural(r.made, 'new page') + ' made.' : 'Your words moved on to the next page.'); if (r.first) location.hash = '#/b/' + b.uid + '/' + r.first; else { drawStrip(); drawWork(); }
};
/* More pages are needed than this book may have. Nothing was changed. */
function roomFor(n) { if (X.full()) { toast('This needs ' + n + ' pages. A book can have ' + X.max + '. Smaller letters may help.'); return; } sheet('This Text Needs ' + n + ' Pages', '<p>' + rule() + ' Nothing was changed and nothing was lost.</p><div class="acts">' + btn('Not Now', 'close', null, 'line') + btn('See The Full Writer Pass', 'go', '#/pass', 'main', 'book') + '</div>', 'small'); }
/* Every page with too many words flows on. */
ACT.fitall = function (v) {
	var b = v === 'fin' ? S.fin : S.book, made = 0, bad = 0, need = 0, i, id;
	for (i = 0; i < b.order.length; i++) { id = b.order[i]; if (B.over({ order: [id], pages: b.pages, meta: b.meta }).length) { var r = B.reflow(b, id, X.limit()); if (r.need) { need = r.need; break; } if (r.tight) bad++; else { made += r.made; b.pages[id].dirty = (b.pages[id].dirty || 0) + 1; } } }
	X.changed(b); close(); if (S.book === b && $('#tx')) { if (b.pages[S.pid]) { drawStrip(); drawWork(); } else location.hash = '#/b/' + b.uid + '/' + b.order[0]; } if ($('#fitn')) fitNote();
	if (need) roomFor(need); else toast(bad ? 'On ' + plural(bad, 'page') + ' the picture takes all the space. Choose another page style there.' : 'All words fit now.' + (made ? ' ' + plural(made, 'new page') + ' made.' : ''));
};

/* the writer already has a text */
ACT.bring = function (text) {
	sheet('Bring My Own Text', '<p>You already wrote something? Open a Word file (.docx) or a text file (.txt), or paste your text here. A line like "Chapter 1: The Letter" starts a new chapter.</p><label class="btn line filebtn">' + ic('download') + '<span>Open A File</span><input type="file" accept=".docx,.txt,.md,text/plain" data-f="bring" hidden></label><textarea id="brt" class="brt" dir="auto" aria-label="My Text" placeholder="Paste your text here...">' + E(text || '') + '</textarea><div id="brn"></div><div class="acts">' + btn('Not Now', 'close', null, 'line') + btn('Put It In My Book', 'bringin', null, 'main', 'check') + '</div>'); S.src = null;
};
function bringFile(f) {
	if (f.size > 20e6) { toast('This file is too big.', 1); return; }
	B.readFile(f).then(function (r) { if (!r) { toast('This file cannot be opened here. Please save it as .docx or .txt, or paste the text.', 1); return; } S.src = typeof r === 'string' ? null : r; var x = $('#brt'); if (!x) return; x.value = typeof r === 'string' ? r : r.map(function (l) { return l[0]; }).join('\n'); x.dataset.was = x.value; $('#brn').innerHTML = '<p class="hint">' + E(f.name) + ': ' + plural(X.count(x.value), 'word') + '. Look at it, then put it in your book.</p>'; }, function () { toast('This file cannot be opened here. Please paste the text.', 1); });
}
document.addEventListener('change', function (e) { var x = e.target; if (x.dataset && x.dataset.f === 'bring' && x.files[0]) { bringFile(x.files[0]); x.value = ''; } });
document.addEventListener('paste', function (e) { var x = e.target; if (!x || x.id !== 'tx') return; var p = (e.clipboardData && e.clipboardData.getData('text/plain')) || ''; if (x.value.length - (x.selectionEnd - x.selectionStart) + p.length > 5900) { e.preventDefault(); ACT.bring(p); } });
ACT.bringin = function (v, el) {
	var b = S.book, x = $('#brt'), src = S.src && x.value === x.dataset.was ? S.src : x.value; if (!x.value.trim()) { toast('There is no text yet.'); return; }
	el.disabled = true; $('span', el).textContent = 'Making The Pages';
	setTimeout(function () {
		var l = B.partPages(b, B.parts(src)), empty = b.order.every(function (i) { var d = b.pages[i].d; return !d.text.trim() && !d.pic && !d.head; }), here = P() && P().d, blank = here && !here.text.trim() && !here.pic && !here.head, at = b.order.indexOf(S.pid), total;
		if (!l || !l.length) { el.disabled = false; $('span', el).textContent = 'Put It In My Book'; toast('Please try smaller letters or another book shape.', 1); return; }
		total = empty ? l.length : b.order.length + l.length - (blank ? 1 : 0); if (total > X.limit()) { roomFor(total); return; }
		if (empty) { b.gone = b.gone.concat(b.order); b.order.forEach(function (i) { delete b.pages[i]; }); b.order = []; at = -1; } else if (blank) { b.gone.push(S.pid); b.order.splice(at, 1); delete b.pages[S.pid]; at--; }
		var ids = l.map(function (d, n) { return addPage(at + 1 + n, 1, d); }); if (l.length > 16 && l.some(function (d) { return d.lay === 'chapter'; })) b.meta.toc = true;
		X.changed(b); close(); S.pid = ids[0]; toast(plural(l.length, 'page') + ' made from your text.'); if (location.hash === '#/b/' + b.uid + '/' + ids[0]) { drawStrip(); drawWork(); } else location.hash = '#/b/' + b.uid + '/' + ids[0];
	}, 60);
};

/* the whole book, read by a careful friend */
var UKUS = 'colour color|favourite favorite|neighbour neighbor|honour honor|grey gray|centre center|theatre theater|travelled traveled|realise realize|recognise recognize|apologise apologize|organise organize|towards toward|mum mom|pyjamas pajamas|jewellery jewelry|cheque check|humour humor|harbour harbor|rumour rumor|traveller traveler|defence defense|programme program|mould mold|storey story'.split('|').map(function (p) { return p.split(' '); }).filter(function (p) { return !/^(cheque|storey|programme|towards|mum)$/.test(p[0]); });
function wholeBook(b) {
	var old = S.book; S.book = b;
	var all = b.order.map(function (i) { return b.pages[i].d.text; }).join('\n'), low = all.toLowerCase(), o = { over: B.over(b), miss: [], notes: [] }, c = {}, uk = [], us = [];
	b.order.forEach(function (id, n) { var k = check(b.pages[id].d.text, runs(b, id)).length; if (k) o.miss.push([id, n + 1, k]); });
	UKUS.forEach(function (p) { var f = function (w) { return new RegExp('\\b' + w.replace(/e$/, '(?:e|es|ed|ing)?') + 's?\\b').test(low); }; if (f(p[0])) uk.push(p[0]); if (f(p[1])) us.push(p[1]); });
	if (uk.length && us.length) o.notes.push('You use British spelling (' + uk.slice(0, 3).join(', ') + ') and American spelling (' + us.slice(0, 3).join(', ') + '). Choose one for the whole book.');
	var caps = {}; (all.match(/[a-z,;] ([A-Z][a-z]{3,})\b/g) || []).forEach(function (w) { w = w.slice(2).trim(); caps[w] = (caps[w] || 0) + 1; });
	var ks = Object.keys(caps); ks.forEach(function (a, i) { ks.slice(i + 1).forEach(function (z) { if (a.charAt(0) === z.charAt(0) && near(a, z)) o.notes.push('Is "' + a + '" the same as "' + z + '"? A name needs one spelling in the whole book.'); }); });
	var n = X.count(all), L = lvl(b.meta.level); (low.match(/[a-z]{4,}/g) || []).forEach(function (w) { c[w] = (c[w] || 0) + 1; });
	['very', 'really', 'just', 'suddenly', 'then', 'nice', 'thing', 'things', 'started', 'began', 'looked', 'felt', 'seemed'].forEach(function (w) { if (c[w] > 5 && c[w] / n > .006) o.notes.push('"' + w + '" is there ' + c[w] + ' times. Can you take some away?'); });
	if (L > 2) { var adv = (low.match(/["”],? (?:he|she|they|i|[a-z]+) (?:said|asked|replied) [a-z]+ly\b/g) || []).length; if (adv > 4) o.notes.push('You write "said ...ly" ' + adv + ' times. Let the words that people say show the feeling.'); }
	var st = {}; all.split('\n').forEach(function (p) { var w = (p.trim().match(/^[A-Za-z']+/) || [''])[0]; if (w && X.count(p) > 5) st[w] = (st[w] || 0) + 1; }); var tot = Object.keys(st).reduce(function (q, k) { return q + st[k]; }, 0); Object.keys(st).forEach(function (k) { if (tot > 9 && st[k] / tot > .4) o.notes.push(st[k] + ' of ' + tot + ' paragraphs start with "' + k + '". Try another first word.'); });
	S.book = old; o.words = n; o.notes = o.notes.slice(0, 8); return o;
}
function near(a, b) { if (a === b || Math.abs(a.length - b.length) > 1 || a + 's' === b || b + 's' === a) return false; var i = 0; while (a.charAt(i) === b.charAt(i) && i < a.length) i++; if (i < 2) return false; return a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i + 1) === b.slice(i + 1); }
ACT.whole = function () {
	var b = S.fin, o = wholeBook(b), min = Math.max(1, Math.round(o.words / 200));
	sheet('Check The Whole Book', '<p class="big">' + plural(o.words, 'Word') + ' &middot; About ' + plural(min, 'Minute') + ' To Read</p>' + (o.over.length ? '<div class="alert">' + ic('book') + '<span>On ' + plural(o.over.length, 'page') + ' the last words do not fit. They would be missing on paper.</span>' + btn('Make All Words Fit', 'fitall', 'fin', 'main') + '</div>' : '') +
	'<h3>Pages To Look At Again</h3>' + (o.miss.length ? '<div class="chips">' + o.miss.slice(0, 60).map(function (m) { return '<button type="button" class="chip" data-a="gocheck" data-v="' + E(m[0]) + '">Page ' + m[1] + ' (' + m[2] + ')</button>'; }).join('') + '</div>' : '<p>No common mistakes found.</p>') + (o.notes.length ? '<h3>For The Whole Book</h3><ul class="ticks notesl">' + o.notes.map(function (n) { return '<li>' + E(n) + '</li>'; }).join('') + '</ul>' : '') +
	'<p class="hint">This check knows common mistakes only. Before you sell or print a book, let a good reader or an editor read all of it.</p><div class="acts">' + btn('Back', 'finish', b.uid, 'line', 'back') + '</div>');
};
ACT.gocheck = function (id) { close(1); S.tab = 'check'; S.drawn = ''; var h = '#/b/' + S.fin.uid + '/' + id; if (location.hash === h) { drawHelp(); if (small()) ACT.tab('check'); } else location.hash = h; };
ACT.both = function () { var d = P().d; sheet('Choose Your Text', '<div class="two"><div><h3>This Device</h3><div class="txb" dir="auto">' + E(d.text).replace(/\n/g, '<br>') + '</div>' + btn('Keep This One', 'keep', 1, 'main') + '</div><div><h3>The Other Device</h3><div class="txb" dir="auto">' + E(d.other).replace(/\n/g, '<br>') + '</div>' + btn('Keep This One', 'keep', 2, 'main') + '</div></div><p class="mid">' + btn('Keep Both On This Page', 'keep', 3, 'line') + '</p>'); };
ACT.keep = function (v) { var d = P().d; if (v === '2') d.text = d.other; if (v === '3') d.text = (d.text + '\n\n' + d.other).slice(0, 6000); delete d.other; touchPage(); close(); drawWork(); };

/* text tools */
function insert(t, sel) {
	var x = $('#tx'); if (!x) return; if (S.see) ACT.see(0);
	var a = S.caret == null ? x.value.length : S.caret[0], z = S.caret == null ? a : S.caret[1], before = x.value.slice(0, a), v = t;
	if (!sel) { if (before && !/\s$/.test(before) && !/^[.,!?;:]/.test(v)) v = ' ' + v; if (/^\s*$/.test(before) || /[.!?…]["'”]?\s*$|\n\s*$/.test(before)) v = v.replace(/^(\s*["“]?)([a-z])/, function (m, s, c) { return s + c.toUpperCase(); }); if (x.value.slice(z) && !/^[\s.,!?;:]/.test(x.value.slice(z))) v += ' '; }
	if (x.value.length - (z - a) + v.length > 6000) { toast('This page has no more room.'); return; }
	x.setSelectionRange(a, z); var done = false;
	if (!touch) { x.focus(); try { done = document.execCommand('insertText', false, v); } catch (e) {} }
	if (!done) { x.setRangeText(v, a, z, 'end'); INP.text(x.value); }
	S.caret = [a + v.length, a + v.length]; var g = v.indexOf('____'); if (g >= 0) gapAt(a + g);
}
function gapAt(i) { var x = $('#tx'); S.caret = [i, i + 4]; if (small() && $('.veil')) close(1); x.focus(); x.setSelectionRange(i, i + 4); }
ACT.gap = function () { var x = $('#tx'), i = x.value.indexOf('____', S.caret ? S.caret[1] : 0); if (i < 0) i = x.value.indexOf('____'); if (i >= 0) gapAt(i); };
ACT.ins = function (v) { insert(v); if (small()) toast('Added to your page.'); };
ACT.fmt = function (m) { var x = $('#tx'), c = S.caret || [x.value.length, x.value.length], s = x.value.slice(c[0], c[1]); if (!s) { toast('First choose some words, then tap this button.'); return; } insert(m + s.trim() + m + (/\s$/.test(s) ? ' ' : ''), 1); };
ACT.line = function (m) { var x = $('#tx'), c = S.caret || [x.value.length, x.value.length], a = x.value.lastIndexOf('\n', c[0] - 1) + 1; x.setRangeText(x.value.substr(a, m.length) === m ? '' : m, a, x.value.substr(a, m.length) === m ? a + m.length : a, 'preserve'); INP.text(x.value); S.caret = [x.selectionStart, x.selectionEnd]; };
ACT.hear = function () { say(B.plain(P().d.text)); };
document.addEventListener('selectionchange', function () { var x = document.activeElement; if (x && x.id === 'tx') S.caret = [x.selectionStart, x.selectionEnd]; });

/* ---------- help beside the page ---------- */
var TABS = [['idea', 'Ideas', 'bulb'], ['words', 'Words', 'words'], ['sent', 'Sentences', 'text'], ['better', 'Better', 'star'], ['check', 'Check', 'check'], ['plan', 'My Plan', 'map']];
ACT.tab = function (v) { S.tab = v; if (small()) { sheet(TABS.filter(function (t) { return t[0] === v; })[0][1], '<div id="help2"></div>', 'low'); } drawHelp(); };
var lh = null; function lazyHelp() { clearTimeout(lh); lh = setTimeout(drawHelp, 700); }
function drawHelp() {
	var h = $('#help2') || (!small() && $('#help')); if (!h || !S.book) return;
	var act = document.activeElement; if (act && h.contains(act) && /INPUT|SELECT/.test(act.tagName) && act.id !== 'x') { if (S.tab === S.drawn) return; }
	S.drawn = S.tab;
	h.innerHTML = (h.id === 'help' ? '<div class="ht" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === S.tab) + '" class="' + (t[0] === S.tab ? 'on' : '') + '" data-a="tab" data-v="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span></button>'; }).join('') + '</div>' : '') + '<div class="hb">' + HELP[S.tab]() + '</div>';
}
var HELP = {};
HELP.idea = function () {
	var b = S.book, i = lvl(b.meta.level), q = beatOf(P().d), s = q.b ? q.b.s[i] : [], easy = i && q.b ? q.b.s[i - 1] : [], g = genre(b.meta.genre);
	return (s.length ? '<h3>Ways To Start</h3><p class="hint">Tap one, then finish it in your own words.</p>' + s.map(starter).join('') + (easy.length && easy[0] !== s[0] ? '<details><summary>Easier Sentences</summary>' + easy.map(starter).join('') + '</details>' : '') : '') +
	'<h3>I Am Stuck</h3><div class="chips">' + [['next', 'What Happens Next?'], ['twist', 'A Surprise'], ['look', 'Look Closer'], ['feel', 'Feelings'], ['fix', 'Get Moving Again']].map(function (k) { return '<button type="button" class="chip" data-a="stuck" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><div id="stuck"></div>' + (g.x && g.x.length ? '<details><summary>More Ideas For This Kind Of Story</summary>' + [['Problems', g.x], ['Helpers', g.f], ['Things', g.o]].map(function (r) { return r[1] ? '<p class="lab2">' + r[0] + '</p><div class="chips">' + r[1].map(function (t) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div>' : ''; }).join('') + '</details>' : '');
};
function starter(t) { t = fill(t, S.book); return '<div class="row2"><button type="button" class="ins" data-a="ins" data-v="' + E(t) + '">' + E(t).replace(/____/g, '<u></u>').replace(/\n/g, '<br>') + '</button>' + ibtn('Hear', 'say', t.replace(/_+/g, '...'), 'speak') + '</div>'; }
ACT.stuck = function (k) { var l = T.stuck[k], t; do t = pick(l); while (l.length > 1 && t === S.lastStuck); S.lastStuck = t; $('#stuck').innerHTML = '<div class="idea-card"><p>' + E(t) + '</p>' + btn('Another One', 'stuck', k, 'line', 'dice') + '</div>'; };
ACT.example = function () { var i = S.book.meta.level, l = T.models[i] || []; sheet('Example Pages: ' + G.levels[lvl(i)].name, '<p class="hint">Read them for ideas. Then write your own page.</p>' + l.map(function (m) { return '<div class="ex"><h3>' + E(m[0]) + '</h3><p>' + E(m[1]).replace(/\n/g, '<br>') + '</p>' + btn('Hear', 'say', m[1], 'text', 'speak') + '</div>'; }).join('')); };

/* words */
var WG = W.map(function (g) { return { id: g.id, n: g.n, ur: g.ur, use: g.use || [], w: g.w.split('\n').map(function (l) { return l.split('|'); }) }; });
HELP.words = function () {
	var b = S.book, q = beatOf(P().d), rec = ((q.b && q.b.w) || []).concat(genre(b.meta.genre).g || []).filter(function (x, i, a) { return a.indexOf(x) === i; }), cur = S.wg || rec[0] || 'feelings';
	return '<div class="find">' + ic('search') + '<input data-i="find" type="search" placeholder="English, اردو Or Roman" aria-label="Search Words" value="' + E(S.find || '') + '"></div><div id="wl">' + (S.find ? found(S.find) : wordList(cur, rec)) + '</div>';
};
function wordList(cur, rec) {
	var g = WG.filter(function (x) { return x.id === cur; })[0] || WG[0], i = lvl(S.book.meta.level), top = S.hard ? 9 : i + 1, l = g.w.filter(function (w) { return lvl(w[1]) <= top; }), my = S.book.meta.words || [];
	return '<label class="fld">Word Group<select data-i="wg">' + '<optgroup label="Good For This Page">' + WG.filter(function (x) { return rec.indexOf(x.id) >= 0; }).map(op).join('') + '</optgroup><optgroup label="All Groups">' + WG.filter(function (x) { return rec.indexOf(x.id) < 0; }).map(op).join('') + '</optgroup></select></label>' + (g.use.length ? '<p class="hint">Use it like this: ' + E(g.use[0]).replace('~', '<b>...</b>') + '</p>' : '') + l.map(wordRow).join('') + (l.length < g.w.length ? '<p class="mid">' + btn('Show Harder Words Too', 'hard', null, 'text') + '</p>' : '') + (my.length ? '<h3>My Words</h3><div class="chips">' + my.map(function (w) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(w) + '">' + E(w) + '</button>'; }).join('') + '</div>' : '');
	function op(x) { return '<option value="' + x.id + '"' + (x.id === g.id ? ' selected' : '') + '>' + E(x.n) + '</option>'; }
}
function wordRow(w) { var on = (S.book.meta.words || []).indexOf(w[0]) >= 0; return '<div class="wr"><button type="button" class="wi" data-a="ins" data-v="' + E(w[0]) + '"><b>' + E(w[0]) + '</b><i class="lv">' + E(G.levels[lvl(w[1])].name) + '</i><em lang="ur" dir="rtl">' + E(w[3]) + '</em><span>' + E(w[2]) + '</span></button>' + ibtn('Hear ' + w[0], 'say', w[0], 'speak') + ibtn(on ? 'Remove From My Words' : 'Keep In My Words', 'keepword', w[0], 'star', on ? 'on' : '') + '</div>'; }
INP.wg = function (v) { S.wg = v; $('#wl').innerHTML = wordList(v, recNow()); };
function recNow() { var q = beatOf(P().d); return ((q.b && q.b.w) || []).concat(genre(S.book.meta.genre).g || []); }
ACT.hard = function () { S.hard = 1; $('#wl').innerHTML = wordList(S.wg || recNow()[0] || 'feelings', recNow()); };
ACT.keepword = function (w, el) { var l = S.book.meta.words = S.book.meta.words || [], i = l.indexOf(w); if (i < 0) l.push(w); else l.splice(i, 1); el.classList.toggle('on', i < 0); touchBook(); toast(i < 0 ? 'Kept in My Words.' : 'Removed.'); };
var dict = null, ALLW = null;
function loadDict() { if (dict) return dict; return (dict = new Promise(function (ok) { var s = document.createElement('script'); s.src = X.cfg.assets + 'dictionary.js?v=' + X.cfg.v; s.onload = s.onerror = function () { ALLW = []; var seen = {}; WG.forEach(function (g) { g.w.forEach(function (w) { if (!seen[w[0]]) { seen[w[0]] = 1; ALLW.push(w); } }); }); String(window.EPSB_DICT || '').split('\n').forEach(function (l) { var w = l.split('|'); if (w.length > 3 && !seen[w[0]]) { seen[w[0]] = 1; ALLW.push([w[0], w[1], w[2], w[3], '']); } }); ok(); }; document.head.appendChild(s); })); }
function rom(s) { return s.toLowerCase().replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/[^a-z ]/g, ''); }
function found(v) {
	if (!ALLW) { loadDict().then(function () { var w = $('#wl'); if (w && S.find) w.innerHTML = found(S.find); }); return '<p>Looking...</p>'; }
	var q = v.trim().toLowerCase(), r = rom(q), sc = ALLW.map(function (w) { var a = w[0].toLowerCase(), s = a === q ? 0 : a.indexOf(q) === 0 ? 1 : (w[4] && rom(w[4]).split(/[ ,]+/).some(function (x) { return x && r && x === r; })) || w[3].split(/[،,]\s*/).indexOf(q) >= 0 ? 1 : w[3].indexOf(q) >= 0 ? 2 : (w[4] && r.length > 2 && rom(w[4]).indexOf(r) >= 0) ? 3 : a.indexOf(q) > 0 ? 4 : q.length > 2 && new RegExp('\\b' + q.replace(/[^a-z ]/g, '')).test(w[2].toLowerCase()) ? 5 : 9; return [s, w]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1][0].length - b[1][0].length; }).slice(0, 24);
	return sc.length ? sc.map(function (x) { return wordRow(x[1]); }).join('') : '<p>No word found. Try a shorter word, or another spelling.</p>';
}
INP.find = function (v) { S.find = v.trim(); $('#wl').innerHTML = S.find ? found(S.find) : wordList(S.wg || recNow()[0] || 'feelings', recNow()); };

/* sentences */
HELP.sent = function () {
	var i = lvl(S.book.meta.level), at = S.sl == null ? i : S.sl, l = T.patterns.filter(function (p) { return lvl(p.l) === at; });
	return '<h3>Build A Sentence</h3><p class="hint">Choose the words, or type your own.</p><div class="chips">' + G.levels.map(function (x, k) { return '<button type="button" class="chip' + (k === at ? ' on' : '') + '" data-a="slv" data-v="' + k + '">' + x.name + '</button>'; }).join('') + '</div>' + l.map(function (p) { return '<div class="pat" data-t="' + E(p.t) + '"><b>' + E(p.n) + '</b><small>' + E(p.h) + '</small><p>' + patHtml(p.t) + '</p>' + btn('Add To My Page', 'addpat', null, 'soft', 'plus') + '</div>'; }).join('') +
	'<h3>Joining Words</h3>' + T.links.map(function (g) { var w = []; LV.forEach(function (k, n) { if (n <= i + 1 && g.w[k]) w = w.concat(g.w[k]); }); return w.length ? '<details><summary>' + E(g.n) + '</summary>' + (i < 4 ? ur(g.ur) : '') + '<div class="chips">' + w.map(function (t) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div></details>' : ''; }).join('') +
	'<h3>Punctuation</h3>' + T.marks.map(function (m) { return '<details><summary><b class="mk">' + E(m[0]) + '</b> ' + E(m[1]) + '</summary><p>' + E(m[2]) + '</p><p class="ex1">' + E(m[3]) + '</p></details>'; }).join('');
};
function patHtml(t) { return E(t).replace(/\[\[a\]\]/g, '<span class="an">a</span>').replace(/\{([^}]*)\}/g, function (a, c) { return c ? '<select data-i="slot" aria-label="Choose A Word">' + c.split('|').map(function (o) { return '<option>' + o + '</option>'; }).join('') + '<option value="~">My Own Word...</option></select>' : '<input class="sl" size="12" placeholder="your words" aria-label="Your Words">'; }); }
INP.slot = function (v, el) { if (v !== '~') return; var i = document.createElement('input'); i.className = 'sl'; i.size = 12; i.placeholder = 'your word'; i.setAttribute('aria-label', 'Your Word'); el.replaceWith(i); i.focus(); };
ACT.slv = function (v) { S.sl = +v; S.drawn = ''; drawHelp(); };
ACT.addpat = function (v, el) { var o = ''; [].forEach.call($('p', el.closest('.pat')).childNodes, function (n) { o += n.nodeType === 3 ? n.textContent : n.className === 'an' ? '[[a]]' : n.value || '____'; }); insert(o.replace(/\[\[a\]\] (\S)/g, function (a, c) { return (/[aeiou]/i.test(c) ? 'an ' : 'a ') + c; }).replace(/ \b(He|She|They|We|It|His|Her|Their)\b/g, function (a, w, at, all) { return /[.!?"]$/.test(all.slice(0, at)) ? a : ' ' + w.toLowerCase(); })); if (small()) toast('Added to your page.'); };

/* better words */
HELP.better = function () {
	var i = lvl(S.book.meta.level), t = P().d.text, seen = {}, m, re = /[A-Za-z']+/g, hits = [];
	while ((m = re.exec(t))) { var w = m[0].toLowerCase(); if (!seen[w] && Object.prototype.hasOwnProperty.call(T.better, w)) { seen[w] = 1; hits.push(w); } }
	return '<h3>Stronger Words For Your Page</h3>' + (hits.length ? hits.slice(0, 14).map(function (w) { var l = T.better[w].filter(function (x) { return lvl(x.l) <= i + 1; }); if (!l.length) l = T.better[w].slice(0, 3); return '<div class="bw"><b>' + E(w) + '</b><div class="chips">' + l.map(function (x) { return '<button type="button" class="chip" data-a="swap" data-v="' + E(w + '|' + x.w) + '">' + E(x.w) + '</button>'; }).join('') + '</div></div>'; }).join('') + '<p class="hint">Tap a word to change it on your page. Read the sentence again: does it still sound right?</p>' : '<p class="hint">Write some sentences. When you use simple words like good, big or said, stronger words appear here.</p>') +
	'<h3>Words For Speaking</h3>' + T.say.map(function (g) { var w = []; LV.forEach(function (k, n) { if (n <= i + 1 && g.w[k]) w = w.concat(g.w[k]); }); return w.length ? '<p class="lab2">' + E(g.n) + '</p><div class="chips">' + w.map(function (x) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(x) + '">' + E(x) + '</button>'; }).join('') + '</div>' : ''; }).join('') + '<p class="lab2">How They Said It</p><div class="chips">' + T.how.map(function (x) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(x) + '">' + E(x) + '</button>'; }).join('') + '</div><button type="button" class="ins" data-a="ins" data-v="&quot;____,&quot; said ____.">"<u></u>," said <u></u>.</button>' +
	'<h3>Rhymes</h3><div class="find">' + ic('search') + '<input data-i="rhy" placeholder="A Word, For Example: Day" aria-label="Find A Rhyme"></div><div id="rh"></div>';
};
ACT.swap = function (v) { var w = v.split('|'), x = $('#tx'), m = new RegExp('\\b' + w[0] + '\\b', 'i').exec(x.value); if (!m) return; var r = /^[A-Z]/.test(m[0]) ? w[1].charAt(0).toUpperCase() + w[1].slice(1) : w[1], a = m.index, pre = x.value.slice(Math.max(0, a - 3), a), an = /(^|\s)(an?) $/i.exec(x.value.slice(Math.max(0, a - 4), a)); void pre; if (an) { var want = /^[aeiou]/i.test(r) ? 'an' : 'a'; if (an[2].toLowerCase() !== want) { a -= an[2].length + 1; r = (an[2].charAt(0) === 'A' ? want.charAt(0).toUpperCase() + want.slice(1) : want) + ' ' + r; } } S.caret = [a, m.index + m[0].length]; insert(r, 1); S.drawn = ''; drawHelp(); };
INP.rhy = function (v) { v = v.trim().toLowerCase(); var l = v.length > 1 ? T.rhymes.filter(function (r) { return r.indexOf(v) >= 0; }) : [], end = v.slice(-3); if (!l.length && v.length > 2) l = T.rhymes.filter(function (r) { return r.some(function (w) { return w.slice(-3) === end; }); }).slice(0, 2); $('#rh').innerHTML = l.map(function (r) { return '<div class="chips">' + r.filter(function (w) { return w !== v; }).map(function (w) { return '<button type="button" class="chip" data-a="ins" data-v="' + E(w) + '">' + E(w) + '</button>'; }).join('') + '</div>'; }).join('') || (v.length > 2 ? '<p class="hint">No rhyme found. Try another word.</p>' : ''); };

/* check: rules only, no robot */
function sentences(t) { return (B.plain(t).replace(/\n+/g, '\n').match(/[^.!?…\n]+[.!?…]*["'”’]*/g) || []).map(function (s) { return s.trim(); }).filter(function (s) { return /[A-Za-z\u0600-\u06ff]/.test(s); }); }
var ADJ = null;
var GOAL = {
	cap: function (t, s) { return s.length && s.every(function (x) { return !/^["'“]?[a-z]/.test(x); }); }, stop: function (t, s) { return s.length && t.split('\n').every(function (l) { l = l.trim(); return !l || /^[#-]/.test(l) || /[.!?…:]["'”’*)]*$/.test(l); }); },
	s1: function (t, s) { return s.length >= 1; }, s3: function (t, s) { return s.length >= 3; }, s4: function (t, s) { return s.length >= 4; }, s5: function (t, s) { return s.length >= 5; },
	join: function (t) { return /\b(and|but|because|so)\b/i.test(t); }, past: function (t) { return (t.match(/\b([a-z]{3,}ed|went|saw|was|were|had|said|came|took|gave|found|knew|ate|ran|got|made|told|felt|thought|left|heard|began|stood|sat|flew|fell|brought|kept|held|met|lost|won|sang|wrote|read|slept|spoke|woke)\b/gi) || []).length >= 2; },
	time: function (t) { return /\b(first|then|next|after|before|later|soon|suddenly|meanwhile|finally|when|while|once|one (day|morning|night|evening)|the next|at last|in the end|eventually|yesterday|that (day|night|morning))\b/i.test(t); },
	adj: function (t) { if (!ADJ) { ADJ = {}; WG.forEach(function (g) { if (/^(feelings|character|looks|size|light|weather)$/.test(g.id)) g.w.forEach(function (w) { ADJ[w[0].toLowerCase()] = 1; }); }); 'big small old new good bad nice long short tall little red blue green black white yellow brown pink dark bright hot cold warm beautiful loud quiet fast slow hard soft clean dirty rich poor empty full'.split(' ').forEach(function (w) { ADJ[w] = 1; }); } return (t.toLowerCase().match(/[a-z]+/g) || []).filter(function (w) { return ADJ[w]; }).length >= 2; },
	rel: function (t) { return /[a-z] (who|which|where|that|whose) [a-z]/i.test(t); }, talk: function (t) { return /["“”]/.test(t) || /\?/.test(t); }, feel: function (t) { var l = t.toLowerCase(); return WG[0].w.some(function (w) { return new RegExp('\\b' + w[0].toLowerCase() + '\\b').test(l); }) || /\b(cried|smiled|laughed|afraid|fear|joy|tears|heart|love|hated|hoped|felt)\b/.test(l); },
	vary: function (t, s) { var f = s.map(function (x) { return (x.toLowerCase().match(/[a-z']+/) || [''])[0]; }); return s.length > 2 && f.every(function (w, i) { return !i || w !== f[i - 1]; }); }, link: function (t) { return /\b(although|though|however|despite|in spite of|therefore|whereas|nevertheless|unless|as a result|even though|instead|meanwhile|yet)\b/i.test(t); },
	sense: function (t) { return /\b(smell\w*|scent|taste\w*|touch\w*|sound\w*|heard|hear|whisper\w*|loud|silence|silent|cold|warm|rough|smooth|soft|sticky|bitter|sweet|sour|salty|echo\w*|crack\w*|hum\w*|rustl\w*|scratch\w*)\b/i.test(t); }, perf: function (t) { return /\bhad (?:(?:never|already|just|always|not|once|finally|ever)\s+)?([a-z]+ed|been|gone|seen|taken|given|known|come|made|left|lost|found|told|said|heard|done|written|spoken|broken|forgotten|chosen|begun|felt|thought|brought|kept|fallen|grown|become|met|won|read)\b/i.test(t); },
	rhythm: function (t, s) { var n = s.map(X.count); return n.some(function (x) { return x <= 5; }) && n.some(function (x) { return x >= 15; }); }, part: function (t, s) { return s.some(function (x) { return /^["“]?[A-Z][a-z]+(ing|ed)\b[^.!?]{3,},/.test(x); }); }, very: function (t) { return t && !/\b(very|really)\b/i.test(t); }, image: function (t) { return /\b(like (a|an|the|some)|as if|as though|as [a-z]+ as)\b/i.test(t); },
	inv: function (t) { return /\b(never|rarely|seldom|hardly|scarcely|no sooner|not only|only (then|when|after|later)|little|not until [a-z ]+|under no circumstances) (had|did|was|were|have|has|do|does|could|would|can|will|should) /i.test(t); }, rep: function (t) { var c = {}, l = t.toLowerCase().match(/[a-z]{6,}/g) || []; l.forEach(function (w) { c[w] = (c[w] || 0) + 1; }); return l.length && !Object.keys(c).some(function (w) { return c[w] > 2; }); }
};
function runs(b, id) { var q = b.pages[b.order[b.order.indexOf(id) + 1]]; return [b.pages[id].d.cont === 's', !!(q && q.d.cont === 's')]; }
function check(t, run) {
	t = t.replace(/[’‘]/g, '\''); // same length, so every place stays right
	var o = [], names = T.capNames.concat((S.book.meta.cast || []).map(function (c) { return String(c.name || '').toLowerCase(); })).filter(function (n) { return /^[a-z]{3,}$/.test(n) && !/^(may|march|rose|hope|grace|joy|faith|sky|star|lily|daisy|sunny|lucky|king|queen|will|mark|ray|summer|autumn|ruby|pearl|violet|olive|robin|bill|rich|dawn|melody|harmony|tiger|bear|cat|dog|moon|sun)$/.test(n); }), m, L = lvl(S.book.meta.level);
	T.fixes.forEach(function (f) { var re = new RegExp(f[0].source, f[3] === 'case' ? 'g' : f[0].flags), n = 0; while ((m = re.exec(t)) && n++ < 4) { if (!m[0]) { re.lastIndex++; continue; } if (f[4] && f[4](t.slice(Math.max(0, m.index - 90), m.index), m, t.slice(m.index + m[0].length))) { n--; continue; } var was = m[0], to = f[1] == null ? null : typeof f[1] === 'function' ? f[1](m) : f[1].replace(/\$(\d)/g, function (a, d) { return m[d] || ''; }), nx = /[a-z] $/i.test(was) && t.slice(m.index + was.length).match(/^[A-Za-z'’]+/); if (nx) { was += nx[0]; if (to != null) to += nx[0]; } if (to != null && /^[A-Z]/.test(was)) to = to.charAt(0).toUpperCase() + to.slice(1); if (to !== was) o.push({ at: m.index, was: was, to: to, why: f[2] }); } });
	names.forEach(function (n) { var re = new RegExp('\\b' + n + '\\b', 'g'); m = re.exec(t); if (m) o.push({ at: m.index, was: m[0], to: n.charAt(0).toUpperCase() + n.slice(1), why: 'Names, days, months and languages start with a capital letter.' }); });
	var re = /(^|[.!?]["”']?\s+|\n\s*["“]?)([a-z])([a-z']*)/g; while ((m = re.exec(t))) { var at = m.index + m[1].length; if (/\.\.\.\s*$/.test(t.slice(0, at)) || /[!?]["”]\s+$/.test(t.slice(0, at)) || /\b(?:a\.m|p\.m|e\.g|i\.e|etc|vs|No|Mr|Mrs|Dr|St)\.\s+$/.test(t.slice(0, at)) || /["”]\s+$/.test(t.slice(0, at)) && T.speech.test(t.slice(at))) continue; o.push({ at: at, was: m[2] + m[3], to: m[2].toUpperCase() + m[3], why: 'A sentence starts with a capital letter.' }); }
	var end = t.trim(); if (end && !/[.!?…:]["'”’*)]*$/.test(end)) o.push({ at: end.length - (end.match(/\S+$/) || [''])[0].length, was: (end.match(/\S+$/) || [''])[0], to: (end.match(/\S+$/) || [''])[0] + '.', why: 'End your sentence with a full stop, a question mark or an exclamation mark.' });
	sentences(t).forEach(function (s) { var n = X.count(s); if (n > (L < 2 ? 18 : L < 4 ? 32 : 55)) o.push({ at: t.indexOf(s), was: s.slice(0, 40) + '...', to: null, why: 'This sentence has ' + n + ' words. Can you make two sentences?' }); });
	/* The page starts or stops in the middle of a sentence that runs over two pages. */
	if (run && run[0]) o = o.filter(function (x) { return x.at > 0 || !/capital letter/.test(x.why); }); if (run && run[1]) o = o.filter(function (x) { return !/^End your sentence/.test(x.why); });
	var seen = {}; return o.filter(function (x) { var k = x.at + '|' + x.was; if (seen[k] || x.at < 0) return false; seen[k] = 1; return true; }).sort(function (a, b) { return a.at - b.at; }).slice(0, 12);
}
HELP.check = function () {
	var t = P().d.text, l = G.levels[lvl(S.book.meta.level)], s = sentences(t); if (!t.trim()) return '<p class="hint">Write something first. Then this list checks your page.</p>' + goals(); var c = check(t, runs(S.book, S.pid)); S.fix = c;
	return goals() + '<h3>' + (c.length ? 'Look At These Again' : 'No Mistakes Found') + '</h3>' + (c.length ? c.map(function (x, i) { return '<div class="fx"><p><s>' + E(x.was) + '</s>' + (x.to != null ? ' ' + ic('next') + ' <b>' + E(x.to) + '</b>' : '') + '</p><small>' + E(x.why) + '</small>' + why(x.why, lvl(S.book.meta.level) < 4) + '<div class="acts">' + (x.to != null ? btn('Change It', 'fixit', i, 'main', 'check') : '') + btn('Show Me', 'showit', i, 'text', 'eye') + '</div></div>'; }).join('') : '<p class="hint">Now read your page aloud. Your ears find things that a list cannot find.</p>' + btn('Hear My Page', 'hear', null, 'line', 'speak')) + '<p class="hint">This check knows common mistakes only. A teacher or a friend can tell you more.</p>';
	function goals() { return '<h3>Goals For ' + E(l.name) + '</h3><ul class="goals">' + l.goals.map(function (g) { var ok = t.trim() && GOAL[g[0]] && GOAL[g[0]](t, s); return '<li class="' + (ok ? 'ok' : '') + '">' + ic(ok ? 'check' : 'pencil') + '<span>' + E(g[1]) + why(g[1]) + '</span></li>'; }).join('') + '</ul><p class="tip">' + E(l.tip) + '</p>'; }
};
ACT.fixit = function (i) { var f = S.fix[i], x = $('#tx'); if (x.value.substr(f.at, f.was.length).replace(/[’‘]/g, '\'') !== f.was) { S.drawn = ''; drawHelp(); return; } S.caret = [f.at, f.at + f.was.length]; insert(f.to, 1); S.drawn = ''; drawHelp(); };
ACT.showit = function (i) { var f = S.fix[i], x = $('#tx'), n = f.was.replace(/\.\.\.$/, '').length; if (small()) close(1); x.focus(); x.setSelectionRange(f.at, f.at + n); };

/* plan */
var PF = [['hero', 'Hero'], ['kind', 'Who Is It?'], ['place', 'Place'], ['want', 'The Hero Wants'], ['problem', 'The Problem'], ['friend', 'Helper'], ['object', 'Important Thing'], ['lesson', 'The Lesson'], ['topic', 'Topic'], ['reader', 'Reader'], ['goal', 'The Reader Wants']];
HELP.plan = function () {
	var m = S.book.meta, sh = genre(m.genre).shape, pf = PF.filter(function (f, i) { return sh === 'info' ? i > 7 : sh === 'story' ? i < 8 : f[0] === 'topic' || (sh === 'life' && (f[0] === 'place' || f[0] === 'lesson')); });
	return '<h3>My Plan</h3>' + pf.map(function (f) { return fw(f[1], '<input data-i="plan" data-v="' + f[0] + '" maxlength="200" value="' + E(m.plan[f[0]] || '') + '">', 'plan:' + f[0]); }).join('') + '<h3>My Characters</h3>' + (m.cast || []).map(function (c, i) { return '<details class="cast"><summary>' + E(c.name || 'New Character') + '</summary>' + [['name', 'Name'], ['who', 'Who Is It?'], ['look', 'What Do We See?'], ['want', 'What Does This Person Want?']].map(function (k) { return fw(k[1], '<input data-i="cast" data-v="' + i + ':' + k[0] + '" value="' + E(c[k[0]] || '') + '" maxlength="' + (k[0] === 'name' ? 60 : 200) + '">', 'cast:' + k[0]); }).join('') + btn('Remove', 'delcast', i, 'text warn', 'trash') + '</details>'; }).join('') + btn('Add A Character', 'addcast', null, 'soft', 'plus') + '<h3>My Notes</h3><textarea class="notes" data-i="notes" maxlength="6000" placeholder="Ideas for later. Only you can see them.">' + E(m.notes || '') + '</textarea><h3>My Level</h3><select data-i="level">' + G.levels.map(function (l) { return '<option value="' + l.id + '"' + (l.id === m.level ? ' selected' : '') + '>' + l.name + ': ' + E(l.title) + '</option>'; }).join('') + '</select>';
};
INP.plan = function (v, el) { S.book.meta.plan[el.dataset.v] = v; touchBook(); }; INP.notes = function (v) { S.book.meta.notes = v; touchBook(); };
INP.cast = function (v, el) { var k = el.dataset.v.split(':'); S.book.meta.cast[k[0]][k[1]] = v; if (k[1] === 'name') $('summary', el.closest('details')).textContent = v || 'New Character'; touchBook(); };
INP.level = function (v) { S.book.meta.level = v; S.sl = null; touchBook(); drawWork(); };
ACT.addcast = function () { if (S.book.meta.cast.length >= 30) return; S.book.meta.cast.push({ name: '', who: '', look: '', want: '' }); touchBook(); S.drawn = ''; drawHelp(); var d = $$('.cast').pop(); d.open = true; $('input', d).focus(); };
ACT.delcast = function (i) { S.book.meta.cast.splice(+i, 1); touchBook(); S.drawn = ''; drawHelp(); };


/* ---------- help for one box: ready ideas open under it ---------- */
function fw(label, input, key, note) { return '<div class="fw"><div class="fl"><label class="fld">' + label + input + '</label>' + btn('Ideas', 'ideas', key, 'idb', 'bulb', 'aria-expanded="false"') + '</div><div class="idx" hidden></div>' + (note || '') + '</div>'; }
function useMeta() { return S.book ? S.book.meta : draftMeta(); }
function planIdeas(k, m) {
	var g = genre(m.genre), f = null, pl = m.plan || {}; Object.keys(FIELDS).forEach(function (s) { FIELDS[s].forEach(function (q) { if (q[0] === k && (!f || s === g.shape)) f = q; }); });
	if (k === 'hero') return [NAMES[pl.pro] || NAMES.he.concat(NAMES.she), f && f[3]];
	if (k === 'topic' && !(g.topic || []).length) return [HP.topics[g.shape] || HP.topics.diary, f && f[3]];
	return [(f && f[2] && g[f[2]]) || SPARE[(f && f[2]) || k] || SPARE[k] || [], f && f[3]];
}
/* [ideas, short Urdu explanation] */
function ideasFor(key) {
	var m = useMeta(), k = key.split(':'), d, q, g = genre(m.genre), l;
	if (k[0] === 'plan') return planIdeas(k[1], m);
	if (k[0] === 'cast') return { name: [shuffle(NAMES.he.concat(NAMES.she)).slice(0, 12), 'کردار کا نام کیا ہے؟'], who: [(g.k || SPARE.k).concat(g.f || SPARE.f), 'یہ کون ہے؟'], look: [HP.look, 'یہ دیکھنے میں کیسا ہے؟'], want: [g.w || SPARE.w, 'یہ کیا چاہتا ہے؟'] }[k[1]];
	if (k[0] === 'head') { d = P().d; q = beatOf(d); l = [q.b && q.b.name].concat(m.plan && m.plan.hero && m.plan.pro !== 'I' ? ['Meet ' + m.plan.hero] : [], HP.titles(m).slice(0, 3), HP.heads); return [l.filter(function (x, i) { return x && l.indexOf(x) === i; }), 'صفحے کا چھوٹا سا عنوان۔ نہ لکھنا چاہیں تو خالی چھوڑ دیں۔']; }
	if (k[0] === 'cap') return [HP.caps.map(function (t) { return fill(t, S.book); }).filter(function (t) { return t.indexOf('____') < 0; }), 'تصویر میں کیا ہو رہا ہے؟ ایک چھوٹا جملہ لکھیں۔'];
	if (k[0] === 'subtitle') return [HP.subs, 'بڑے عنوان کے نیچے ایک چھوٹی سطر۔ ضروری نہیں ہے۔'];
	return [[], ''];
}
ACT.ideas = function (key, el) {
	var box = $('.idx', el.closest('.fw')), on = box.hidden, r; el.setAttribute('aria-expanded', on); box.hidden = !on; if (!on) return;
	r = ideasFor(key); box.innerHTML = ur(r[1]) + '<div class="chips">' + r[0].map(function (t) { return '<button type="button" class="chip" data-a="useidea" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div>';
};
ACT.useidea = function (v, el) { var x = $('input,textarea', el.closest('.fw')); x.value = v.slice(0, x.maxLength > 0 ? x.maxLength : 9999); x.dispatchEvent(new Event('input', { bubbles: true })); $$('.chip', el.parentNode).forEach(function (c) { c.classList.toggle('on', c === el); }); };

/* title ideas made from the writer's own plan */
function titleChips(act, pre) { var m = useMeta(), mine = HP.titles(m), g = genre(m.genre); function row(l) { return '<div class="chips">' + l.map(function (t) { return '<button type="button" class="chip" data-a="' + act + '" data-v="' + E(pre + t) + '">' + E(t) + '</button>'; }).join('') + '</div>'; } return ur('عنوان چھوٹا رکھیں اور اس میں ہیرو، جگہ یا کوئی خاص چیز لائیں۔') + (mine.length ? '<p class="lab2">From Your Own Plan</p>' + row(mine) : '') + (g.t ? '<p class="lab2">More Title Ideas</p>' + row(g.t) : ''); }

/* guided writing for the extra pages: choose answers, get sentences, change them */
var GF = null;
ACT.guided = function (k) {
	var m = S.book.meta, f = k === 'blurb' ? HP.blurb(genre(m.genre).shape) : HP.forms[k], a = {}; GF = { k: k, f: f, a: a };
	f.ask.forEach(function (q) { if (typeof q[3] === 'string' && m.plan[q[3]]) a[q[0]] = m.plan[q[3]]; }); if (k === 'about' && m.author) a.name = m.author;
	sheet(f.name, ur(f.ur) + f.ask.map(function (q, n) { var l = typeof q[3] === 'string' ? planIdeas(q[3], m)[0] : q[3]; return '<div class="fw gq"><label class="fld">' + (n + 1) + '. ' + q[1] + '<input data-i="gf" data-v="' + q[0] + '" maxlength="120" value="' + E(a[q[0]] || '') + '" placeholder="Choose below, or write your own"></label>' + ur(q[2]) + '<div class="chips">' + l.map(function (t) { return '<button type="button" class="chip' + (a[q[0]] === t ? ' on' : '') + '" data-a="useidea" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div></div>'; }).join('') + '<div class="gp"><p class="lab2">Your Words</p><p id="gp"></p><div class="acts">' + btn('Use These Words', 'gfuse', null, 'main', 'check') + '<span class="hint">You can change every word later.</span></div></div>', 'guide');
	gfDraw();
};
function gfText() {
	var f = GF.f, a = GF.a, m = S.book.meta, p, t; Object.keys(a).forEach(function (k) { a[k] = String(a[k]).trim().replace(/[.!]+$/, ''); });
	if (!f.story) return f.make(a, lvl(m.level) > 3);
	p = Object.assign({}, m.plan, { kind: a.kind || '', place: a.place || '', want: a.want || '', problem: a.problem || '' }); t = f.line(a, p.pro === 'I'); if (!p.hero && p.pro !== 'I') t = t.replace('{Hero is} {kind}.', 'This is the story of {kind}.');
	return fill(t, { meta: Object.assign({}, m, { plan: p }) });
}
function gfDraw() { var t = gfText(); $('#gp').textContent = t || 'Answer one question to begin.'; $('[data-a=gfuse]').disabled = !t; }
INP.gf = function (v, el) { GF.a[el.dataset.v] = v; gfDraw(); };
ACT.gfuse = function () { var m = S.book.meta, t = gfText(), old = (m[GF.k] || '').trim(), x; m[GF.k] = (old && old !== t ? old + '\n' + t : t).slice(0, GF.k === 'dedication' ? 300 : 800); touchBook(); close(1); x = $('[data-i=meta][data-v=' + GF.k + ']'); if (x) { x.value = m[GF.k]; x.focus(); } toast('Added. Now read it and make it yours.'); };

/* step by step: one sentence at a time, with words to tap for every gap */
var WZ = null;
ACT.steps = function () {
	var b = S.book, d = P().d, i = lvl(b.meta.level), q = beatOf(d), sh = G.shapes[genre(b.meta.genre).shape] || G.shapes.story, bt = q.b || (genre(b.meta.genre).shape === 'story' ? BEAT.cAct : sh.beats[0]), l = bt.s[i].concat(i ? bt.s[i - 1] : [], bt.s[i + 1] && i < 2 ? bt.s[i + 1] : []);
	WZ = { b: bt, l: l.filter(function (t, n) { return l.indexOf(t) === n; }), n: 0, add: 0, rec: (bt.w || []).concat(genre(b.meta.genre).g || []).filter(function (x, n, a) { return a.indexOf(x) === n; }), own: !q.b }; stepDraw();
};
function stepDraw() {
	var t = fill(WZ.l[WZ.n], S.book), band = lvl(S.book.meta.level), parts = t.split(/_{3,}/); band = band < 2 ? 0 : band < 4 ? 1 : 2; WZ.t = t; WZ.g = null;
	var html = parts.map(function (x, n) { return E(x).replace(/\n/g, '<br>') + (n < parts.length - 1 ? '<input class="sl" data-i="stepgap" data-v="' + n + '" maxlength="80" placeholder="..." aria-label="Gap ' + (n + 1) + '" autocomplete="off">' : ''); }).join('');
	var body = '<p class="bigq">' + E(WZ.own ? 'What happens on this page?' : fill(WZ.b.ask[band], S.book)) + '</p>' + (WZ.own ? '' : ur(WZ.b.ur)) + '<div class="stp"><span class="pgn">Sentence ' + (WZ.n + 1) + ' Of ' + WZ.l.length + (WZ.add ? ' · ' + plural(WZ.add, 'Sentence') + ' On Your Page' : '') + '</span><p class="ln" id="ln">' + html + '</p><div class="acts">' + btn('Add To My Page', 'stepadd', null, 'main', 'plus') + btn('Another Sentence', 'stepnext', null, 'line', 'dice') + ibtn('Hear', 'say', t.replace(/_+/g, '...'), 'speak') + '</div></div><div id="sw"></div><div class="acts">' + btn(WZ.add ? 'I Am Done' : 'Close', 'close', null, 'soft', 'check') + '</div>';
	var v = $('.veil.steps'); if (v) { $('.shb', v).innerHTML = body; $('.shb', v).scrollTop = 0; } else sheet('Write It Step By Step', body, 'steps');
	if (parts.length > 1) stepFocus(0);
}
function stepFocus(n) {
	var x = $$('#ln .sl'), i = x[n]; if (!i) return; WZ.at = n; x.forEach(function (y) { y.classList.toggle('now', y === i); }); if (!touch) i.focus();
	stepWords();
}
/* the sentence before gap n, with the answers so far */
function stepBefore(n) { var x = $$('#ln .sl'), t = WZ.t.split(/_{3,}/), o = t[0], k; for (k = 0; k < n; k++) o += (x[k].value.trim() || '____') + t[k + 1]; return o; }
function wordChips(l, act) { return '<div class="wg">' + l.map(function (w) { return '<button type="button" data-a="' + act + '" data-v="' + E(w[0]) + '"><b>' + E(w[0]) + '</b><em lang="ur" dir="rtl">' + E(w[3]) + '</em></button>'; }).join('') + '</div>'; }
function stepWords(id) {
	var i = lvl(S.book.meta.level), n = WZ.at, sl = HP.slot(stepBefore(n), WZ.t.split(/_{3,}/)[n + 1] || '', S.book.meta), pick = function (k) { var g = WG.filter(function (x) { return x.id === k; })[0]; return g ? g.w.filter(function (w) { return lvl(w[1]) <= i + 1; }).slice(0, 24) : []; };
	if (sl && !sl.l.length && !sl.g) sl = null;
	var cur = WZ.rec.indexOf(id) >= 0 ? id : WZ.rec[0] || 'feelings', tabs = (WZ.rec.length ? WZ.rec : ['feelings']).slice(0, 6);
	var more = '<div class="chips gs">' + tabs.map(function (t) { var q = WG.filter(function (x) { return x.id === t; })[0]; return q ? '<button type="button" class="chip' + (t === cur ? ' on' : '') + '" data-a="stepgroup" data-v="' + t + '">' + E(q.n) + '</button>' : ''; }).join('') + '</div>' + wordChips(pick(cur), 'stepmore');
	$('#sw').innerHTML = sl ? '<p class="lab2">' + E(sl.k) + '</p>' + (sl.l.length ? '<div class="chips rd">' + sl.l.map(function (t) { return '<button type="button" class="chip" data-a="stepword" data-v="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div>' : '') + (sl.g ? wordChips(pick(sl.g), 'stepword') : '') + '<details' + (id ? ' open' : '') + '><summary>Words For Your Own Answer</summary>' + more + '</details>'
		: '<p class="lab2">Write This Part In Your Own Words</p>' + ur('یہاں اپنے الفاظ میں لکھیں۔ نیچے دیے گئے الفاظ سے مدد لیں، یا دوسرا جملہ چنیں۔ شامل کرنے سے پہلے پورا جملہ ایک بار پڑھ لیں۔') + more;
}
ACT.stepgroup = stepWords;
ACT.stepword = function (v) { var x = $$('#ln .sl'), i = x[WZ.at]; if (!i) return; i.value = v; gapSize(i); var e = x.filter(function (y) { return !y.value.trim(); })[0]; if (e) stepFocus(x.indexOf(e)); else $$('#sw [data-a=stepword]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); };
ACT.stepmore = function (v) { var i = $$('#ln .sl')[WZ.at]; if (!i) return; i.value = (i.value.trim() + ' ' + v).trim().slice(0, 80); gapSize(i); if (!touch) i.focus(); };
INP.stepgap = function (v, el) { gapSize(el); };
function gapSize(i) { i.style.width = Math.max(9, i.value.length + 3) + 'ch'; }
document.addEventListener('focusin', function (e) { if (e.target.dataset && e.target.dataset.i === 'stepgap' && WZ && WZ.at !== +e.target.dataset.v) stepFocus(+e.target.dataset.v); });
ACT.stepnext = function () { WZ.n = (WZ.n + 1) % WZ.l.length; stepDraw(); };
ACT.stepadd = function () {
	var x = $$('#ln .sl'), e = x.filter(function (y) { return !y.value.trim(); })[0], n = 0; if (e) { stepFocus(x.indexOf(e)); toast('Fill the pink box first.'); return; }
	var t = WZ.t.replace(/_{3,}/g, function () { return x[n++].value.trim(); }).replace(/([.!?])\1+/g, function (a, c) { return a === '...' ? a : c; }), y = $('#tx').value; S.caret = [y.length, y.length]; insert(t); WZ.add++; WZ.n = (WZ.n + 1) % WZ.l.length; toast('Added to your page.'); stepDraw();
};

/* ---------- the cover: ready covers for this story, and simple tools to change them ---------- */
var CV = { turn: 0, old: [], find: '' };
function cvMeta() { return S.book ? S.book.meta : draftMeta(); }
function cvAr() { return B.ar(cvMeta()); }
function cvCast() { var l = []; if (S.book) S.book.order.forEach(function (i) { var q = S.book.pages[i].d; [q.pic, q.pic2].forEach(function (p) { ((p && p.items) || []).forEach(function (t) { if (t.t === 'c' && l.indexOf(t.id) < 0) l.push(t.id); }); }); }); return l; }
function cvScenes() { var m = cvMeta(); return HP.scenes(m, cvAr(), { usual: genre(m.genre).bg, turn: CV.turn, keep: cvCast().slice(0, 3) }); }
function cvSet(pic, style) {
	var m = cvMeta(); CV.old.push([m.pic, m.cover, m.c1, m.c2]); if (CV.old.length > 30) CV.old.shift();
	if (S.book) { m.pic = pic; touchBook(); } else N.pic = pic;
	var lk = style || (m.cover === 'plain' ? B.looks(m)[0] : null); if (lk) { var to = S.book ? m : N; to.cover = lk[0]; to.c1 = lk[1]; to.c2 = lk[2]; }
	cvShow(); cvMarks();
}
function cvShow() { var b = S.book || { meta: draftMeta() }; $$('.cvlive').forEach(function (c) { c.innerHTML = B.cover(b); B.hydrate(c); }); var u = $('[data-a=cvundo]'); if (u) u.disabled = !CV.old.length; }
function cvNow() { var p = cvMeta().pic; return p && !p.img ? A.shape(p, cvAr()) : null; }
function cvTools() {
	return '<section class="cvt"><h3>Make The Cover Match Your Story</h3>' + ur('سرورق کی تصویر کہانی سے ملتی جلتی ہونی چاہیے۔ نیچے سے تیار سرورق چنیں، یا جگہ، لوگ اور چیزیں خود بدلیں۔') + '<div class="cvm"><div class="cvlive"></div>' + btn('Undo', 'cvundo', null, 'line', 'undo', CV.old.length ? '' : 'disabled') + '</div><p class="lab2">1. Ready Covers For Your Story</p><div id="cvg"></div><div class="acts">' + btn('Show Me More', 'cvmore', null, 'soft', 'dice') + '</div><p class="lab2">2. Change The Place</p><div class="hs" id="cvb"></div><p class="lab2">3. Change The People <small>(Up To 3)</small></p><div class="hs" id="cvp2"></div><p class="lab2">4. Add Things <small>(Up To 4)</small></p><div class="find">' + ic('search') + '<input data-i="cvfind" type="search" placeholder="Search, For Example: Cake" aria-label="Search Things"></div><div class="hs st" id="cvs"></div>' + (S.book ? '<div class="acts">' + btn('Move And Change Everything', 'pic', 'cover', 'line', 'layers') + '</div>' : '<p class="hint">Later you can also move things, draw, or use your own photo: open Cover And Book Details.</p>') + '</section>';
}
/* every ready cover has another picture, another design and its own colours */
function cvLook(m, i) { var l = B.looks(m)[(+i + CV.turn) % 6]; return { cover: l[0], c1: l[1], c2: l[2] }; }
function cvFill() {
	if (!$('#cvg')) return; var m = cvMeta(), b = S.book || { meta: m }, sc = CV.list = cvScenes(), bg = HP.bgs(m, '', genre(m.genre).bg).all, now = cvNow();
	$('#cvg').innerHTML = sc.map(function (p, i) { return '<button type="button" data-a="cvpick" data-v="' + i + '" aria-label="Cover ' + (i + 1) + '">' + B.cover({ meta: Object.assign({}, m, { pic: p }, cvLook(m, i)), order: [], pages: {} }) + '</button>'; }).join('');
	$('#cvb').innerHTML = A.bgs.filter(function (g) { return g.id !== 'plain'; }).sort(function (x, y) { var a = bg.indexOf(x.id), c = bg.indexOf(y.id); return (a < 0 ? 99 : a) - (c < 0 ? 99 : c); }).map(function (g) { return '<button type="button" data-a="cvbg" data-v="' + g.id + '"><img src="' + A.bgUrl(g.id) + '" alt="" loading="lazy"><small>' + g.name + '</small></button>'; }).join('');
	var ppl = HP.people(m, now ? now.bg : bg[0]), all = window.EPSB_CAST.map(function (c) { return c.id + '-' + c.p[0][0]; }); (now ? now.items : []).forEach(function (i) { if (i.t === 'c') ppl.unshift(i.id); });
	ppl = ppl.concat(all.filter(function (i) { return ppl.indexOf(i) < 0; })).filter(function (x, i, a) { return a.indexOf(x) === i; });
	$('#cvp2').innerHTML = ppl.map(function (i) { var c = window.EPSB_CAST.filter(function (q) { return q.id === i.split('-')[0]; })[0]; return '<button type="button" data-a="cvwho" data-v="' + i + '"><img src="' + A.castUrl(i) + '" alt="" loading="lazy"><small>' + E(c.name) + '</small></button>'; }).join('');
	cvThings(); cvShow(); cvMarks(); void b;
}
function cvThings() {
	var m = cvMeta(), now = cvNow(), l, q = CV.find.trim().toLowerCase().replace(/[^a-z ]/g, '').replace(/s$/, ''), all = [], on = now ? now.items.filter(function (i) { return i.t === 's'; }).map(function (i) { return i.id; }) : [];
	window.EPSB_STICKERS.groups.forEach(function (g) { all = all.concat(g[1]); });
	l = q ? HP.things(q).concat(all.filter(function (s) { return s.replace(/-/g, ' ').indexOf(q) >= 0; })) : on.concat(HP.suggestThings(m, now ? now.bg : 'plain')); l = l.filter(function (x, i) { return l.indexOf(x) === i; }).slice(0, 40);
	$('#cvs').innerHTML = l.map(function (s) { return '<button type="button" data-a="cvthing" data-v="' + s + '">' + A.sticker(s) + '<small>' + E(s.replace(/-/g, ' ').replace(/(^| )[a-z]/g, function (c) { return c.toUpperCase(); })) + '</small></button>'; }).join('') || '<p class="hint">Nothing found. Try another word.</p>'; cvMarks();
}
function cvMarks() {
	var now = cvNow(), on = {}; if (now) now.items.forEach(function (i) { if (i.id) on[i.id] = 1; }); function mark(q, f) { $$(q).forEach(function (x) { var y = !!f(x.dataset.v); x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); }
	mark('#cvb button', function (v) { return now && now.bg === v; }); mark('#cvp2 button', function (v) { return on[v]; }); mark('#cvs button', function (v) { return on[v]; });
	var js = JSON.stringify(now); mark('#cvg button', function (v) { return CV.list && JSON.stringify(A.clean(CV.list[v])) === js; });
}
/* Tools change a scene. A photo or drawing is only replaced after a question. */
function cvEdit(f, style) {
	var m = cvMeta(), go = function (p) { f(p); cvSet(A.clean(p), style); };
	if (m.pic && m.pic.img) { ask('Change Your Own Picture?', 'A new cover picture takes the place of your photo or drawing. You can tap Undo to bring it back.', 'Change It').then(function (y) { if (y) go(HP.cover(m, cvAr(), genre(m.genre).bg)); }); return; }
	go(cvNow() || HP.cover(m, cvAr(), genre(m.genre).bg));
}
ACT.cvpick = function (i) { var p = CV.list[i], l = cvLook(cvMeta(), i); cvEdit(function (o) { o.bg = p.bg; o.items = JSON.parse(JSON.stringify(p.items)); o.col = ''; }, [l.cover, l.c1, l.c2]); };
ACT.cvmore = function () { CV.turn++; if (CV.turn > 4) CV.turn = 0; cvFill(); };
ACT.cvbg = function (v) { cvEdit(function (o) { o.bg = v; }); };
ACT.cvwho = function (v) { var c = cvNow(), l = c ? c.items.filter(function (i) { return i.t === 'c'; }) : [], on = l.some(function (i) { return i.id === v; }); if (!on && l.length > 2) { toast('A cover can have 3 people. Tap one of them to take it away first.'); return; } cvEdit(function (o) { if (on) o.items = o.items.filter(function (i) { return i.id !== v; }); else o.items.push({ t: 'c', id: v }); keepBig(o); HP.put(o, 1); }); };
ACT.cvthing = function (v) { var c = cvNow(), l = c ? c.items.filter(function (i) { return i.t === 's' && i.w < 30; }) : [], on = c && c.items.some(function (i) { return i.id === v; }); if (!on && l.length > 3) { toast('That is enough for one cover. Tap a thing to take it away first.'); return; } cvEdit(function (o) { if (on) o.items = o.items.filter(function (i) { return i.id !== v; }); else o.items.push({ t: 's', id: v, w: 20 }); keepBig(o); HP.put(o, 1); }); };
function keepBig(o) { o.items.forEach(function (i) { if (i.t === 's' && i.w >= 28) i.hero = 1; }); }
ACT.cvundo = function () { var o = CV.old.pop(); if (!o) return; if (S.book) { S.book.meta.pic = o[0]; S.book.meta.cover = o[1]; S.book.meta.c1 = o[2]; S.book.meta.c2 = o[3]; touchBook(); } else { N.pic = o[0]; N.cover = o[1]; N.c1 = o[2]; N.c2 = o[3]; } cvShow(); cvMarks(); };
INP.cvfind = function (v) { CV.find = v; cvThings(); };

/* which level? the writer reads one example of every level and chooses */
ACT.whichlevel = function () { sheet('Find My Level', ur('ہر لیول کی مثال پڑھیں۔ جو آپ آسانی سے خود لکھ سکتے ہیں، وہی آپ کا لیول ہے۔') + G.levels.map(function (l) { var m = (T.models[l.id] || [])[0]; return m ? '<div class="ex"><h3>' + E(l.name) + ': ' + E(l.title) + '</h3><p>' + E(m[1]).replace(/\n/g, '<br>') + '</p>' + btn('I Can Write Like This', 'nset', 'level:' + l.id, 'soft', 'check') + '</div>' : ''; }).join('')); };

/* ---------- cover and details ---------- */
function details() {
	var b = S.book, m = b.meta, g = genre(m.genre), sel = function (k, l) { return '<div class="chips">' + l.map(function (x) { return '<button type="button" class="chip' + (m[k] === x[0] ? ' on' : '') + '" data-a="mset" data-v="' + k + ':' + x[0] + '">' + E(x[1]) + '</button>'; }).join('') + '</div>'; }, col = function (k, n) { return '<p class="lab2">' + n + '</p><div class="cols">' + B.colors.map(function (c) { return '<button type="button" class="col' + (m[k] === c ? ' on' : '') + '" style="background:' + c + '" data-a="mset" data-v="' + k + ':' + c + '" aria-label="' + n + ' ' + c + '"></button>'; }).join('') + '</div>'; }, inp = function (k, n, max, area, ph) { return '<label class="fld">' + n + (area ? '<textarea data-i="meta" data-v="' + k + '" maxlength="' + max + '" placeholder="' + (ph || '') + '" dir="auto">' + E(m[k] || '') + '</textarea>' : '<input data-i="meta" data-v="' + k + '" maxlength="' + max + '" value="' + E(m[k] || '') + '" placeholder="' + (ph || '') + '" dir="auto">') + '</label>'; };
	app.innerHTML = bar('Cover And Book Details', '#/b/' + b.uid, '<span id="st">' + stateHtml() + '</span>') + '<main class="wrap two dt"><div class="cvp" id="cvp"><div class="cvlive"></div><div class="acts">' + btn(m.pic ? 'Change The Picture' : 'Add A Picture', 'pic', 'cover', 'main', 'image') + (m.pic ? btn('No Picture', 'nopic', 'cover', 'text') : '') + '</div></div><div class="card">' +
	inp('title', 'Book Title', 160) + '<details><summary>Help Me With The Title</summary>' + titleChips('mset', 'title:') + '</details>' + fw('Smaller Title', '<input data-i="meta" data-v="subtitle" maxlength="160" value="' + E(m.subtitle || '') + '" placeholder="If you want one" dir="auto">', 'subtitle') + inp('author', 'Written By', 80) + cvTools() +
	'<h3>Cover Design</h3><div id="cvd">' + B.pro.map(function (x) { return '<button type="button" class="' + (m.cover === x[0] ? 'on' : '') + '" data-a="mset" data-v="cover:' + x[0] + '">' + B.cover({ meta: Object.assign({}, m, { cover: x[0] }), order: [], pages: {} }) + '<small>' + x[1] + '</small></button>'; }).join('') + '</div><p class="lab2">Simple Designs</p>' + sel('cover', B.old) + (B.isPro(m) ? '<p class="lab2">Title Letters</p><div class="chips">' + B.tfonts.map(function (x) { return '<button type="button" class="chip' + (B.tfont(m)[0] === x[0] ? ' on' : '') + '" style="font-family:' + E(x[2]) + ';font-weight:' + x[3] + '" data-a="mset" data-v="tf:' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + col('c1', 'Main Colour') + col('c2', 'Second Colour') + '<h3>Inside The Book</h3><p class="lab2">Shape</p>' + sel('size', B.sizes) + '<p class="lab2">Letters</p>' + sel('font', B.fonts) + '<p class="lab2">Letter Size</p>' + sel('text', [['n', 'Like A Printed Novel'], ['s', 'Small'], ['m', 'Medium'], ['l', 'Big']]) + '<p class="lab2">Paragraphs</p><div class="chips">' + [['gap', 'Space Between'], ['book', 'Like A Printed Novel']].map(function (x) { return '<button type="button" class="chip' + ((m.para === 'book' ? 'book' : 'gap') === x[0] ? ' on' : '') + '" data-a="mset" data-v="para:' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="fitn"></div>' +
	'<label class="ck"><input type="checkbox" data-i="flag" data-v="toc"' + (m.toc ? ' checked' : '') + '> Show A Contents Page</label><label class="ck"><input type="checkbox" data-i="flag" data-v="nums"' + (m.nums !== false ? ' checked' : '') + '> Show Page Numbers</label><label class="ck"><input type="checkbox" data-i="flag" data-v="rights"' + (m.rights !== false ? ' checked' : '') + '> Show A Copyright Page</label><details><summary>More For The Copyright Page</summary>' + inp('holder', 'Your Real Name, If You Write Under Another Name', 80) + inp('edition', 'Edition', 60, 0, 'First Edition, ' + B.year(b)) + inp('isbn', 'ISBN Number, If You Have One', 24) + '<p class="hint">An ISBN is a number for books that are sold in shops. The ISBN agency of your country gives it. You do not need one to print a book at home.</p></details>' + '<h3>Extra Pages</h3>' + inp('dedication', 'This Book Is For', 300, 1, 'For my mother, who tells the best stories.') + btn('Help Me Write This', 'guided', 'dedication', 'soft', 'bulb') + inp('about', 'About The Writer', 800, 1, 'My name is ... I live in ... I like ...') + btn('Help Me Write This', 'guided', 'about', 'soft', 'bulb') + inp('blurb', 'Words On The Back Cover', 800, 1, 'Tell the reader a little about the story. Do not tell the ending.') + btn('Help Me Write This', 'guided', 'blurb', 'soft', 'bulb') + '</div></main>';
	B.hydrate(app); cvFill(); fitNote(); return Promise.resolve();
}
/* A new shape or letter size can push words off a page. */
function fitNote() { var b = S.book, el = $('#fitn'); if (!el) return; setTimeout(function () { if (S.book !== b || !el.isConnected) return; var n = B.over(b).length; el.innerHTML = n ? '<div class="alert">' + ic('book') + '<span>On ' + plural(n, 'page') + ' the words do not fit now.</span>' + btn('Make All Words Fit', 'fitall', null, 'main') + '</div>' : ''; }, 80); }
function redrawCover() { cvShow(); clearTimeout(CV.t); CV.t = setTimeout(function () { if (S.book && $('#cvg')) cvFill(); }, 700); }
INP.meta = function (v, el) { S.book.meta[el.dataset.v] = v; touchBook(); redrawCover(); }; INP.flag = function (v, el) { S.book.meta[el.dataset.v] = el.checked; touchBook(); };
ACT.mset = function (v) { var k = v.split(':')[0]; S.book.meta[k] = v.slice(k.length + 1); touchBook(); keepScroll(details); };
ACT.nopic = function () { S.book.meta.pic = null; touchBook(); details(); };

/* ---------- finish: read, print, download, share ---------- */
function withBook(uid, f) { return (S.book && S.book.uid === uid ? Promise.resolve(S.book) : X.open(uid)).then(function (b) { if (b) f(b); }, netErr); }
ACT.finish = function (uid) {
	withBook(uid, function (b) {
		var m = b.meta, find = function (f) { return b.order.filter(function (i) { return f(b.pages[i].d); }); }, empty = find(function (d) { return !d.text && !d.pic; }), gaps = find(function (d) { return /____/.test(d.text); }), w = X.words(b), over = B.over(b), cov = '#/b/' + b.uid + '/cover', to = function (id) { return '#/b/' + b.uid + '/' + id; };
		var todo = [[m.title && m.title !== 'My Story Book', 'Your book has a title', 'Give your book a title', cov], [m.author, 'Your name is on the cover', 'Write your name for the cover', cov], [!empty.length, 'Every page is ready', plural(empty.length, 'page') + (empty.length === 1 ? ' is' : ' are') + ' still empty', to(empty[0])], [!gaps.length, 'No gaps left', 'Fill the gaps on ' + plural(gaps.length, 'page'), to(gaps[0])]];
		if (m.isbn && !B.isbnOk(m.isbn)) todo.push([0, '', 'The ISBN number is not correct', cov]);
		var left = todo.filter(function (x) { return !x[0]; }).length + (over.length ? 1 : 0);
		S.fin = b; sheet('Finish My Book', '<p class="big">' + plural(b.order.length, 'Page') + ' &middot; ' + plural(w, 'Word') + '</p><ul class="goals todo">' + todo.map(function (x) { return '<li class="' + (x[0] ? 'ok' : '') + '">' + ic(x[0] ? 'check' : 'pencil') + '<span>' + (x[0] ? x[1] : x[2]) + '</span>' + (x[0] ? '' : btn('Go There', 'go', x[3], 'soft')) + '</li>'; }).join('') + (over.length ? '<li>' + ic('pencil') + '<span>The last words do not fit on ' + plural(over.length, 'page') + '</span>' + btn('Make All Words Fit', 'fitall', 'fin', 'soft') + '</li>' : '') + '</ul><div class="list">' +
		btn('Read My Book', 'read', uid, left ? '' : 'main', 'eye') + btn('Check The Whole Book', 'whole', null, '', 'check') + btn('Print Or Save As PDF', 'printing', null, '', 'print') + btn(b.share ? 'Reading Link Is On' : 'Share With A Reading Link', 'share', null, '', 'link') + btn('Sell My Book', 'sell', null, '', 'cart') + btn(m.done ? 'Finished! Open It Again' : 'Mark As Finished', 'done', null, m.done || left ? '' : 'main', 'check') + '</div>' +
		'<details class="moref"><summary>Other Files' + uu('Other Files') + '</summary><div class="list">' + btn('Download As E-Book (EPUB)', 'epub', null, '', 'download') + btn('Download For An Editor (Word)', 'docx', null, '', 'download') + btn('Download The Cover', 'coverpng', null, '', 'image') + '</div></details>' +
		(X.user ? '' : '<div class="alert">' + ic('phone') + '<span>This book is only on this device. If the browser is cleared, it is gone. An account keeps it safe.</span>' + btn('Make My Account', 'signup', null, 'line') + '</div>'));
	});
};
ACT.done = function () { var b = S.fin; b.meta.done = !b.meta.done; b.dirty = 1; X.flush(b); close(); if (b.meta.done) sheet('Well Done, ' + E((b.meta.author || 'Writer').split(' ')[0]) + '!', '<div class="fincv">' + B.cover(b) + '</div><p class="mid">You wrote a book with ' + plural(X.words(b), 'word') + '. Every one of them is yours.</p><div class="acts">' + btn('Read My Book', 'read', b.uid, 'main', 'eye') + '</div>', 'small'); B.hydrate(document.body); };
ACT.printing = function () { sheet('Print Or Save As PDF', '<div class="list">' + btn('The Whole Book, For Home', 'print', 'all', '', 'print') + btn('Inside Pages, For A Printing House', 'print', 'inside', '', 'book') + btn('Cover, For A Printing House', 'print', 'cover', '', 'image') + '</div><p class="hint">In the print window choose Save As PDF, Margins: None, and switch on Background Graphics. For Amazon use Sell My Book. The files for a printing house have 3 mm more on every side for cutting, and room in the middle where the pages are joined.</p><p class="hint">Print one test copy before you print many.</p><div class="acts">' + btn('Back', 'finish', S.fin.uid, 'line', 'back') + '</div>', 'small'); };
ACT.print = function (v) { toast('Making the pages ready...'); B.print(S.fin, null, v).catch(netErr); };
/* ---------- files for book stores ---------- */
function paperOf(b) { try { return localStorage.getItem('epsb-paper-' + b.uid) || 'color'; } catch (e) { return 'color'; } }
function lack(b) {
	var m = b.meta, o = [], one = function (f) { return b.order.filter(function (i) { return f(b.pages[i].d); }); }, cov = '#/b/' + b.uid + '/cover', to = function (i) { return '#/b/' + b.uid + '/' + i; }, e = one(function (d) { return !d.text && !d.pic; }), g = one(function (d) { return /____/.test(d.text); });
	if (!m.title || m.title === 'My Story Book') o.push(['Give your book a title', cov]); if (!m.author) o.push(['Write your name for the cover', cov]); if (!m.blurb) o.push(['Write the back cover words', cov]);
	if (e.length) o.push([plural(e.length, 'page') + (e.length === 1 ? ' is' : ' are') + ' still empty', to(e[0])]); if (g.length) o.push(['Fill the gaps on ' + plural(g.length, 'page'), to(g[0])]); if (m.isbn && !B.isbnOk(m.isbn)) o.push(['The ISBN number is not correct', cov]);
	B.storeCheck(b).forEach(function (x) { o.push([x[0], x[1] === 'cover' ? cov : x[1] ? to(x[1]) : '']); });
	return o;
}
function inch(n) { return (Math.round(n * 1000) / 1000) + ''; }
ACT.sell = function () {
	var b = S.fin, m = b.meta, o = lack(b), over = B.over(b), p = B.press(b, paperOf(b)), ours = 0, has = function (q) { return q && q.items && q.items.some(function (t) { return t.t === 'c'; }); };
	if (has(m.pic)) ours++; b.order.forEach(function (i) { var d = b.pages[i].d; if (has(d.pic) || has(d.pic2)) ours++; });
	var kw = [genre(m.genre).name, m.topic, (m.plan || {}).topic, (m.plan || {}).kind, (m.plan || {}).place, (m.plan || {}).object, (m.plan || {}).lesson].filter(function (x, i, a) { return x && a.indexOf(x) === i; }).slice(0, 7).join(', ');
	var rows = [['Title', m.title], ['Smaller Title', m.subtitle], ['Writer', m.author], ['Description', m.blurb], ['Search Words, To Begin With', kw]].filter(function (r) { return r[1]; });
	sheet('Sell My Book', '<p>These files are made for book stores. Download them here, then upload them to the store.</p>' +
	(o.length || over.length ? '<h3>Do This First</h3><ul class="goals todo">' + o.map(function (x) { return '<li>' + ic('pencil') + '<span>' + x[0] + '</span>' + (x[1] ? btn('Go There', 'go', x[1], 'soft') : '') + '</li>'; }).join('') + (over.length ? '<li>' + ic('pencil') + '<span>The last words do not fit on ' + plural(over.length, 'page') + '</span>' + btn('Make All Words Fit', 'fitall', 'fin', 'soft') + '</li>' : '') + '</ul>' : '') +
	'<h3>Store Check</h3><ul class="chkl">' + ['The cover has the right size, and the title on it is the same as in the book', 'The spine fits the number of pages, and the place for the barcode is empty', 'The words stay away from the edge, and the letters are inside the file'].concat(o.length || over.length ? [] : ['No empty pages, no gaps, no page two times']).map(function (x) { return '<li class="ok">' + ic('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul><div id="smp"></div>' +
	'<h3>E-Book</h3><p class="hint">For Kindle, Google Play Books, Apple Books, Kobo and other stores.</p><div class="list">' + btn('1. The Book (EPUB)', 'epub', null, '', 'download') + btn('2. The Cover (JPG)', 'storecover', null, '', 'image') + '</div>' +
	'<h3>Printed Book</h3>' + (p.pages < p.min ? '<p class="hint">Amazon prints books with ' + p.min + ' pages or more. Your printed book has ' + p.pages + ' pages now. You can sell it as an e-book, or write more pages.</p>' :
	'<p class="hint">For Amazon paperback. First choose the paper, because the cover is made for it.</p><div class="chips">' + B.papers.map(function (x) { return '<button type="button" class="chip' + (p.paper[0] === x[0] ? ' on' : '') + '" data-a="paper" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="list">' + btn('1. Inside Pages (PDF)', 'pressin', null, '', 'download', over.length ? 'disabled' : '') + btn('2. Back, Spine And Front Cover (PDF)', 'presscov', null, '', 'image') + '</div>' +
	'<div class="hint box"><b>Choose The Same In The Store</b><br>Trim size: ' + inch(p.w) + ' x ' + inch(p.h) + ' inch' + (/^(book|wide)$/.test(B.size(m)[0]) ? ' (your own size)' : '') + '<br>Bleed: Bleed (PDF only)<br>Paper: ' + E(p.paper[1]) + '<br>Pages: ' + p.pages + '</div>') +
	'<h3>Words For The Store Page</h3>' + rows.map(function (r, i) { return '<div class="cprow"><div><b>' + r[0] + '</b><p dir="auto">' + E(r[1]) + '</p></div>' + btn('Copy', 'copytext', r[1], 'soft', 'copy') + '</div>'; }).join('') +
	'<details class="moref"><summary>How To Put It On Kindle' + uu('How To Put It On Kindle') + '</summary><ol class="steps"><li>Open <a href="https://kdp.amazon.com" target="_blank" rel="noopener">kdp.amazon.com</a> and log in with an Amazon account. A child needs a parent for this.</li><li>Fill in your name, bank and tax details. First look if the store can pay in your country.</li><li>Choose Create, then Kindle eBook or Paperback.</li><li>Copy the title, the writer and the description from here.</li><li>Upload the book, then the cover. For the cover choose the button to upload a cover you already have.</li><li>Open the previewer and look at every page.</li><li>Choose the price and publish. The store looks at the book first.</li></ol></details>' +
	'<details class="moref"><summary>Before You Sell</summary><ul class="ticks"><li>The store asks if every word and picture is yours, or if you may sell it. Tell the truth, or the store can close your account.</li>' + (ours ? '<li><b>' + plural(ours, 'picture') + ' in this book ' + (ours === 1 ? 'has' : 'have') + ' characters of this app.</b> Ask Easy Peasy English before you sell them, or use your own photos and drawings.</li>' : '') + '<li>The store also asks if AI made any words or pictures. This app does not write for you, so your words are yours.</li><li>Look if the store takes books in your language.</li><li>A very short book can be refused.</li><li>Let a good reader check the whole book first.</li><li>Order one printed copy for yourself before you sell the paperback.</li><li>If Amazon gives you an ISBN for the paperback, leave the ISBN in Cover And Book Details empty.</li><li>In the store write the title and the writer exactly as they are on the cover.</li></ul></details>');
	B.smallPhotos(b).then(function (l) { var el = $('#smp'); if (el && l.length && S.fin === b) el.innerHTML = '<div class="alert">' + ic('image') + '<span>' + plural(l.length, 'photo') + (l.length === 1 ? ' is' : ' are') + ' too small for paper and can look soft. Use a bigger photo, or a smaller place for it.</span>' + btn('Go There', 'go', '#/b/' + b.uid + '/' + l[0], 'soft') + '</div>'; });
};
ACT.paper = function (v) { try { localStorage.setItem('epsb-paper-' + S.fin.uid, v); } catch (e) {} var y = $('.veil .shb').scrollTop; ACT.sell(); $('.veil .shb').scrollTop = y; };
ACT.copytext = function (t, el) { var ok = function () { toast('Copied.'); }; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok, function () { var a = document.createElement('textarea'); a.value = t; el.parentNode.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); ok(); }); };
function making(el, job, ext, note) { var b = S.fin, s = $('span', el), t = s.innerHTML; el.disabled = true; s.textContent = 'Making The File...'; return job(b, function (n, all) { s.textContent = 'Making Page ' + n + ' Of ' + all; }).then(function (z) { save(z, B.fileName(b, ext)); toast(note); }, netErr).then(function () { el.disabled = false; s.innerHTML = t; }); }
ACT.storecover = function (v, el) { making(el, function (b) { return B.storeCover(b).then(function (c) { return B.jpeg(c); }).then(function (a) { return new Blob([a], { type: 'image/jpeg' }); }); }, 'jpg', 'Your cover is ready for the store.'); };
ACT.pressin = function (v, el) { making(el, function (b, step) { return B.pressInside(b, null, step); }, 'inside-pages.pdf', 'The inside pages are ready.'); };
ACT.presscov = function (v, el) { making(el, function (b) { return B.pressCover(b, paperOf(b)); }, 'cover.pdf', 'The cover is ready. If you change the number of pages, make it again.'); };
ACT.docx = function () { save(B.docx(S.fin), B.fileName(S.fin, 'docx')); toast('Your words are in a Word file now. The pictures stay here.'); };
function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
ACT.epub = function (v, el) { var b = S.fin, s = $('span', el), t0 = s.innerHTML; el.disabled = true; B.epub(b, null, function (n, all) { s.textContent = 'Making Page ' + n + ' Of ' + all; }).then(function (z) { save(z, B.fileName(b, 'epub')); toast('Your e-book is ready. Open it in any e-book reader.'); }, netErr).then(function () { el.disabled = false; s.innerHTML = t0; }); };
ACT.coverpng = function () { var b = S.fin; B.coverCanvas(b, 1600).then(function (c) { c.toBlob(function (z) { save(z, B.fileName(b, 'png')); }); }); };
ACT.share = function () {
	var b = S.fin; if (!X.user) { S.after = function () { ACT.finish(b.uid); }; ACT.signup(); $('.veil .shb').insertAdjacentHTML('afterbegin', '<p class="hint box">Please make an account first. Then your book gets a link.</p>'); return; }
	if (!b.share) { ask('Make A Reading Link?', 'Everybody who has the link can read this book, your name and your pictures. You can stop it at any time. Children: please ask a parent first.', 'Make The Link').then(function (y) { if (y) setShare(b, true); }); return; } linkSheet(b);
};
function setShare(b, on) { return X.sync(b).then(function () { return X.api('book/' + b.uid + '/share', 'POST', { on: on }); }).then(function (r) { b.share = r.share; X.saveLocal(b); if (on) linkSheet(b); else { close(); toast('The link does not work any more.'); } }, netErr); }
function linkSheet(b) { var u = X.cfg.home + '?read=' + b.share; sheet('Reading Link', '<p>Send this link to your family, friends or teacher.</p><input readonly value="' + E(u) + '" id="lk" aria-label="Reading Link"><div class="acts">' + btn('Copy The Link', 'copylink', u, 'main', 'copy') + '<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Read my story book "' + (b.meta.title || '') + '": ' + u) + '">' + ic('wa') + '<span>WhatsApp</span></a>' + btn('Stop Sharing', 'unshare', null, 'text warn') + '</div>', 'small'); }
ACT.copylink = function (u) { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).catch(function () { var l = $('#lk'); l.select(); document.execCommand('copy'); }).then(function () { toast('Link copied.'); }); };
ACT.unshare = function () { setShare(S.fin, false); };

/* ---------- reader ---------- */
var R = null;
ACT.read = function (uid) { withBook(uid, function (b) { close(1); var n = S.book && location.hash.indexOf('#/b/') === 0 && S.pid ? B.all(b).map(function (p) { return p.id; }).indexOf(S.pid) : 0; reader(b, null, Math.max(0, n)); }); };
function reader(b, token, at) {
	var d = document.createElement('div'); d.className = 'reader'; d.tabIndex = -1; d.innerHTML = '<div class="rt">' + (token ? '<a class="ib" href="' + E(X.cfg.home) + '" aria-label="Story Book Maker">' + ic('home') + '</a>' : btn('Back', 'rclose', null, 'line goback', 'back', 'aria-label="Close The Book"')) + '<b dir="auto">' + E(b.meta.title || 'My Story Book') + '</b>' + '<button type="button" class="ib aa" data-a="rbig" aria-label="Bigger Letters" title="Bigger Letters" aria-pressed="false">Aa</button>' + ibtn('Read Aloud', 'raloud', null, 'speak', 'ral') + '</div><div class="stage"></div><div class="rb">' + ibtn('Page Back', 'rturn', -1, 'back') + '<input type="range" min="0" value="0" data-i="rgo" aria-label="Go To Page"><span class="rn"></span>' + ibtn('Next Page', 'rturn', 1, 'next') + '</div>';
	document.body.appendChild(d); document.body.classList.add('lock'); if (!token) guard(); R = { el: d, b: b, token: token, all: B.all(b), at: at || 0, busy: 0 }; rlay(); d.focus(); if (window.innerWidth < 560 && !S.aa) { S.aa = 1; toast('Tap Aa for bigger letters. Swipe to turn the page.'); }
	var x0 = null; d.querySelector('.stage').addEventListener('pointerdown', function (e) { x0 = [e.clientX, e.clientY]; });
	d.querySelector('.stage').addEventListener('pointerup', function (e) { if (!x0) return; var dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) rturn(dx < 0 ? 1 : -1); else if (!R.big && Math.abs(dx) < 8 && Math.abs(dy) < 8) rturn(e.clientX > window.innerWidth / 2 ? 1 : -1); });
}
function rlay() {
	if (!R) return; var st = $('.stage', R.el), z = B.size(R.b.meta), H = st.clientHeight - 24, Wd = st.clientWidth - 24, r = z[2] / z[3];
	R.two = Wd / 2 > Math.min(H * r, 300) && window.innerWidth >= 860 && r < 1.3 && !R.big; if (R.two && Math.min(Wd / 2, H * r) < Math.min(Wd, H * r) * .62) R.two = false;
	R.w = Math.floor(Math.min(R.two ? Wd / 2 : Wd, H * r)); if (R.two && R.at) R.at = R.at % 2 ? R.at : R.at - 1; rdraw();
}
function rp(i, cls) { var p = R.all[i]; return '<div class="lf ' + (cls || '') + '">' + (p ? p.html() : '') + '</div>'; }
/* Big letters for a small phone: the words of one page in one column. */
ACT.rbig = function () { R.big = R.big ? 0 : 1; var a = $('.aa', R.el); a.classList.toggle('on', !!R.big); a.setAttribute('aria-pressed', !!R.big); rlay(); };
function rflow(st, i) { var p = R.all[i], d = p.k === 'page' && R.b.pages[p.id].d; st.innerHTML = '<div class="flow f-' + E(R.b.meta.font || 'lora') + '">' + (d ? (d.lay === 'chapter' && B.chapterNo(R.b, d) ? '<p class="mid">Chapter ' + B.chapterNo(R.b, d) + '</p>' : '') + (d.head ? '<h2 dir="auto">' + B.typo(d.head) + '</h2>' : '') + (d.lay === 'text' ? '' : B.pic(d.pic) + (d.lay === 'two' ? B.pic(d.pic2) : '')) + (d.cap ? '<p class="cap">' + B.typo(d.cap) + '</p>' : '') + (d.lay === 'pic' ? '' : '<div class="ti' + (d.lay === 'poem' ? ' poem' : '') + '">' + B.html(d.text, d.lay === 'poem') + '</div>') : '<div class="flp">' + p.html() + '</div>') + '</div>'; st.scrollTop = 0; }
function rdraw() {
	var st = $('.stage', R.el), i = R.at, a = R.all.length; R.el.classList.toggle('bigl', !!R.big);
	if (R.big) { rflow(st, i); B.hydrate(st, R.token); $('input', R.el).max = a - 1; $('input', R.el).value = i; $('.rn', R.el).textContent = R.all[i].name; return; }
	st.innerHTML = '<div class="open ' + (R.two ? 'spread' : 'one') + '" style="--w:' + R.w + 'px">' + (R.two ? (i ? rp(i, 'l') + rp(i + 1, 'r') : rp(-1, 'l') + rp(0, 'r')) : rp(i, 'r')) + '</div>'; B.hydrate(st, R.token);
	var g = $('input', R.el); g.max = a - 1; g.value = i; $('.rn', R.el).textContent = R.all[i].name;
}
function rturn(v) {
	if (!R || R.busy) return false; var step = R.two && !(R.at === 0) ? 2 : 1, to = v > 0 ? R.at + step : R.two && R.at === 1 ? 0 : R.at - step; if (to < 0 || to >= R.all.length) return false; if (R.big) { R.at = to; rdraw(); return true; }
	var o = $('.open', R.el), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm || !o.animate) { R.at = to; rdraw(); return true; }
	R.busy = 1; var leaf = document.createElement('div'), two = R.two, old = R.at; leaf.className = 'leaf ' + (two ? (v > 0 ? 'fr' : 'fl') : 'fo');
	var L = function (k) { return k ? k : -1; }, Rr = function (k) { return k ? k + 1 : 0; };
	if (two) leaf.innerHTML = '<div class="fa">' + rp(v > 0 ? Rr(old) : L(old)) + '</div><div class="bk2">' + rp(v > 0 ? L(to) : Rr(to)) + '</div>'; else leaf.innerHTML = '<div class="fa">' + rp(v > 0 ? old : to) + '</div>';
	B.hydrate(leaf, R.token);
	if (two) { var side = $(v > 0 ? '.r' : '.l', o); side.outerHTML = v > 0 ? rp(Rr(to), 'r') : rp(L(to), 'l'); } else $('.r', o).outerHTML = rp(v > 0 ? to : old, 'r');
	B.hydrate(o, R.token); o.appendChild(leaf); if (window.speechSynthesis && !R.aloud) speechSynthesis.cancel();
	var end = two ? (v > 0 ? -180 : 180) : -100, kf = two || v > 0 ? [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + end + 'deg)' }] : [{ transform: 'rotateY(' + end + 'deg)' }, { transform: 'rotateY(0deg)' }];
	leaf.animate(kf, { duration: two ? 720 : 460, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }).onfinish = function () { if (!R) return; R.busy = 0; R.at = to; rdraw(); }; return true;
}
ACT.rturn = function (v) { if (R) { R.aloud = 0; mark(); if (window.speechSynthesis) speechSynthesis.cancel(); } rturn(+v); };
ACT.rclose = function () { stop(); }; INP.rgo = function (v) { if (R.busy) return; R.at = +v; if (R.two && R.at) R.at = R.at % 2 ? R.at : R.at - 1; rdraw(); };
function mark() { var a = R && $('.ral', R.el); if (a) { a.innerHTML = ic(R.aloud ? 'stop' : 'speak'); a.setAttribute('aria-label', R.aloud ? 'Stop Reading' : 'Read Aloud'); } }
function pageText(p) { var m = R.b.meta; if (!p) return ''; if (p.k === 'cover') return (m.title || '') + '. ' + (m.author ? 'Written by ' + m.author + '.' : ''); if (p.k === 'page') { var d = R.b.pages[p.id].d; return (d.head ? d.head + '. ' : '') + B.plain(d.text); } if (p.k === 'ded') return m.dedication; if (p.k === 'about') return m.about; return ''; }
ACT.raloud = function () { if (!window.speechSynthesis) { toast('This device cannot read aloud.'); return; } R.aloud = R.aloud ? 0 : 1; mark(); if (!R.aloud) { speechSynthesis.cancel(); return; } go(); function go() { if (!R || !R.aloud) return; var t = [R.all[R.at], R.two && R.at ? R.all[R.at + 1] : null].map(pageText).join(' ').trim(), parts = t.match(/[^.!?\n]+[.!?\n]*/g) || [], i = 0; (function next() { if (!R || !R.aloud) return; if (i < parts.length) { say(parts[i++], next); return; } setTimeout(function () { if (R && R.aloud) { if (rturn(1)) setTimeout(go, 900); else { R.aloud = 0; mark(); } } }, t ? 500 : 1100); })(); } };
function stop() { if (R && !R.token) { R.el.remove(); R = null; document.body.classList.remove('lock'); } if (window.speechSynthesis) speechSynthesis.cancel(); }
function shared(token) { app.innerHTML = '<div class="boot"><p>Opening The Book</p></div>'; return X.api('shared/' + encodeURIComponent(token)).then(function (s) { var b = { uid: s.uid, meta: s.meta, order: s.order, pages: {} }; s.list.forEach(function (p) { b.pages[p.id] = { d: p.data }; }); b.order = b.order.filter(function (i) { return b.pages[i]; }); document.title = (b.meta.title || 'Story Book') + ' | Easy Peasy Story Book'; app.innerHTML = ''; reader(b, token, 0); }, function (e) { app.innerHTML = '<main class="wrap narrow"><section class="card"><h2>We Cannot Open This Book</h2><p>' + E(e.net ? 'Please connect to the internet and try again.' : e.message) + '</p><a class="btn main" href="' + E(X.cfg.home) + '"><span>Write Your Own Book</span></a></section></main>'; }); }

/* ---------- install ---------- */
function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; }
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.install = e; if (!S.book && app.querySelector('.hello')) shelf(); });
ACT.install = function () { if (S.install) { S.install.prompt(); S.install = null; return; } var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1); sheet('Put The App On Your Device', ios ? '<ol class="steps"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button.</li><li>Tap <b>Add To Home Screen</b>, then <b>Add</b>.</li></ol>' : '<ol class="steps"><li>Open this page in <b>Chrome</b>.</li><li>Phone: tap the three dots, then <b>Install App</b> or <b>Add To Home Screen</b>.</li><li>Computer: click the install icon at the end of the address bar.</li></ol>', 'small'); };

/* ---------- picture studio (studio.js) ---------- */
ACT.pic = function (v) {
	var b = S.book, cover = v === 'cover', d = cover ? null : P().d, now = cover ? b.meta.pic : d[v], pid = S.pid, people = {}, list = [];
	b.order.forEach(function (i) { var q = b.pages[i].d; [q.pic, q.pic2].forEach(function (p) { if (p && p.items) p.items.forEach(function (t) { if (t.t === 'c') { var k = String(t.id).split('-')[0]; if (!people[k]) { people[k] = 1; list.push(k); } } }); }); });
	close(1); guard(); window.EPSB_STUDIO({ ar: cover ? (B.full(b.meta) ? B.ar(b.meta) : '') : d.lay === 'story' ? B.ar(b.meta) : '', pic: now, bg: HP.bgs(b.meta, cover ? '' : (d.head || '') + ' ' + (d.text || ''), genre(b.meta.genre).bg).all[0], ready: function (ar) { return HP.scenes(b.meta, ar, { n: 4, text: cover ? '' : (d.head || '') + ' ' + (d.text || ' '), usual: genre(b.meta.genre).bg, keep: cvCast().concat(b.meta.pic && b.meta.pic.items ? b.meta.pic.items.filter(function (i) { return i.t === 'c'; }).map(function (i) { return i.id; }) : []).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 2) }); }, book: b, cast: list, toast: toast, done: function (p) { if (cover) { b.meta.pic = p; touchBook(); details(); return; } var t = b.pages[pid]; if (!t) return; t.d[v] = p; if (p && t.d.lay === 'text') t.d.lay = b.meta.who === 'child' ? 'story' : 'top'; X.changed(b, pid); drawWork(); thumb(pid); } });
};

/* ---------- start ---------- */
var FORMS = { login: function (f) { auth('login', f); }, signup: function (f) { auth('signup', f); }, redeem: redeem };
document.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t || t.disabled || t.closest('.studio')) return; var f = ACT[t.dataset.a]; if (f) { e.preventDefault(); f(t.dataset.v, t, e); } });
document.addEventListener('input', function (e) { var t = e.target; if (t.closest('.studio')) return; if (t.dataset && INP[t.dataset.i]) INP[t.dataset.i](t.value, t); });
document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && t.dataset.i === 'nn') wizard(); });
document.addEventListener('visibilitychange', function () { if (N && document.visibilityState === 'hidden') keepN(); });
window.addEventListener('pagehide', function () { if (N) keepN(); });
document.addEventListener('submit', function (e) { var f = FORMS[e.target.dataset.f]; e.preventDefault(); if (f) f(e.target); });
document.addEventListener('keydown', function (e) {
	if ($('.studio')) return;
	if (e.key === 'Escape') { if ($('.veil')) ACT.sback(); else if (R && !R.token) stop(); return; }
	if (R && !$('.veil') && e.target.tagName !== 'INPUT') { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); rturn(1); } if (e.key === 'ArrowLeft') rturn(-1); }
	var v = $('.veil'); if (e.key === 'Tab' && v) { var f = $$('button,input,select,textarea,a[href],summary', v).filter(function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
});
var rz = null; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (R) rlay(); if ($('.desk')) { if (small()) $('#help').innerHTML = ''; else { S.drawn = ''; drawHelp(); } if (!(document.activeElement && document.activeElement.id === 'tx')) grow(); } }, 160); });
X.on(function (k) {
	if (k === 'state') { var s = $('#st'); if (s) s.innerHTML = stateHtml(); }
	if (k === 'full') toast('This device has no more space. Please make some room.', 1);
	if (k === 'books' && !$('.veil')) needBook(); if (k === 'refused' && !$('.veil')) needPass(); if (k === 'imgerror') toast(X.error, 1);
	if (k === 'merged' && $('.desk')) { drawStrip(); if (!(document.activeElement && document.activeElement.id === 'tx')) drawWork(); }
});
function route() {
	if (location.hash.indexOf('#/pass') < 0) S.from = location.hash || '#/';
	close(1); var h = location.hash.replace(/^#\/?/, '').split('/'), p; S.caret = null;
	if (h[0] === 'b' && h[1]) { var same = S.book && S.book.uid === h[1] && $('.desk') && h[2] && S.book.pages[h[2]]; if (same) { stop(); if (S.pid !== h[2]) S.see = 0; S.pid = h[2]; S.book.last = S.pid; $$('.strip .on').forEach(function (x) { x.classList.remove('on'); }); if (!$('.th[data-p="' + S.pid + '"]') || $$('.th[data-p]').length !== S.book.order.length) drawStrip(); else { var t = $('.th[data-p="' + S.pid + '"]'); t.classList.add('on'); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } S.wg = null; S.find = ''; drawWork(); S.drawn = ''; if (!small()) drawHelp(); return; } p = desk(h[1], h[2]); }
	else if (h[0] === 'new') p = X.room().then(function (n) { if (n) return wizard(); history.replaceState(null, '', location.pathname + location.search + '#/'); return shelf().then(needBook); }); else if (h[0] === 'pass') p = pass(); else if (h[0] === 'deleted') p = deleted(); else p = shelf();
	p.then(function () { if (h[0] !== 'b') window.scrollTo(0, 0); });
}
if (!window.CSS || !CSS.supports('width', '1cqw')) { document.documentElement.classList.add('nocq'); if (window.ResizeObserver) { var ro = new ResizeObserver(function (l) { l.forEach(function (x) { x.target.style.setProperty('--u', x.contentRect.width / 100 + 'px'); }); }); new MutationObserver(function () { $$('.pg:not([data-ro])').forEach(function (p) { p.setAttribute('data-ro', 1); ro.observe(p); p.style.setProperty('--u', p.clientWidth / 100 + 'px'); }); }).observe(document.body, { childList: true, subtree: true }); } }
X.start().then(function () {
	var tk = new URLSearchParams(location.search).get('read'); if (tk) return shared(tk);
	window.addEventListener('hashchange', route); route();
	if (X.user) return X.adopt().then(X.pull).then(function () { if (!S.book && $('.hello')) shelf(); }, function () {});
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register(X.cfg.home + '?epsb=sw', { scope: new URL(X.cfg.home).pathname }).catch(function () {});
window.EPSB_APP = { planPages: planPages, fill: fill, check: check, S: S };
})();
