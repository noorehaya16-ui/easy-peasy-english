/* Easy Peasy WordPower - one-page app. No words are in the page; everything comes from /wp-json/epw/v1/. */
(function () {
	'use strict';
	var C = window.EPW_CFG || {}, root = document.getElementById('epw-app');
	if (!root) return;

	/* ---------- helpers ---------- */
	var ICON = {
		sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>',
		back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" fill="currentColor"/></svg>',
		fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" fill="currentColor"/></svg>',
		bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
		check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
	};
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
	function pick(a, n) { return shuffle(a).slice(0, n); }
	function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
	function ur(s) { return '<span class="epw-ur" lang="ur" dir="rtl">' + esc(s) + '</span>'; }
	function api(path, body) {
		var o = { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: {} };
		if (C.nonce) o.headers['X-WP-Nonce'] = C.nonce;
		if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
		return fetch(C.rest + path, o).then(function (r) {
			return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || 'Please try again.'); e.code = j.code; throw e; } return j; });
		});
	}
	var voice = null;
	function speak(t, slow) {
		if (!('speechSynthesis' in window)) return;
		var u = new SpeechSynthesisUtterance(t);
		if (!voice) { var vs = speechSynthesis.getVoices(); voice = vs.filter(function (v) { return /^en(-|_)(GB|US)/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null; }
		if (voice) u.voice = voice; u.lang = voice ? voice.lang : 'en-GB'; u.rate = slow ? 0.7 : 0.95;
		speechSynthesis.cancel(); speechSynthesis.speak(u);
	}
	if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = function () { voice = null; };
	function soundBtn(word, cls) { return '<button type="button" class="epw-sound ' + (cls || '') + '" data-say="' + esc(word) + '" aria-label="Listen to ' + esc(word) + '">' + ICON.sound + '</button>'; }
	root.addEventListener('click', function (e) { var b = e.target.closest('[data-say]'); if (b) { e.preventDefault(); speak(b.getAttribute('data-say'), b.classList.contains('is-slow')); } });

	/* ---------- state ---------- */
	var S = { st: null, sets: {} };
	function load() { return api('state').then(function (j) { S.st = j; return j; }); }
	function stats() { return S.st && S.st.stats; }
	function setStats(s) { if (S.st && S.st.stats && s) for (var k in s) S.st.stats[k] = s[k]; }
	function mark(w, act) {
		return api('mark', { id: w.id, act: act }).then(function (j) { w.status = j.status; w.box = j.box; setStats(j.stats); return j; }).catch(function () {});
	}
	function show(html) { root.innerHTML = ''; var n = el('<div class="epw-screen">' + html + '</div>'); root.appendChild(n); window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + window.pageYOffset - 90), behavior: 'smooth' }); return n; }

	function topbar(title, back) {
		var s = stats();
		return '<div class="epw-top">' + (back ? '<button type="button" class="epw-back" data-go="' + esc(back) + '">' + ICON.back + '<span>Back</span></button>' : '<span class="epw-brand">WordPower</span>') +
			'<h2 class="epw-title">' + title + '</h2>' +
			(s ? '<div class="epw-chips"><span class="epw-chip is-fire" title="Days in a row">' + ICON.fire + s.streak + '</span><span class="epw-chip is-xp" title="XP">' + ICON.bolt + s.xp + '</span></div>' : '') + '</div>';
	}
	root.addEventListener('click', function (e) {
		var g = e.target.closest('[data-go]'); if (!g) return;
		e.preventDefault(); route(g.getAttribute('data-go'));
	});
	function route(r) {
		if (r === 'home') return home();
		if (r === 'adults' || r === 'packs' || r === 'report') return adults(r);
		if (r === 'kids') return kids();
		if (r === 'review') return review();
		if (r.indexOf('set:') === 0) return openSet(r.slice(4));
	}

	/* ---------- premium and sign-up ---------- */
	function premiumBox() {
		return '<div class="epw-premium">' + ICON.lock + '<div><strong>For course students</strong><p>All batches, all topic packs and every station on the map open when you join an Easy Peasy English course.</p>' +
			'<p>' + ur('تمام الفاظ، تمام موضوعات اور بچوں کا پورا نقشہ ہمارے کورس کے طلبہ کے لیے کھلتا ہے۔') + '</p>' +
			'<a class="epw-btn is-gold" href="' + esc(C.premium) + '">Join a course</a></div></div>';
	}
	function lockedTap() { modal(premiumBox()); }
	function signupBox() {
		return '<div class="epw-signup" id="epw-signup"><h3>Start free</h3><p>Make a free account to save your words, streak and marks. ' + ur('مفت اکاؤنٹ بنائیں تاکہ آپ کے الفاظ اور نمبر محفوظ رہیں۔') + '</p>' +
			'<div class="epw-tabs" role="tablist"><button type="button" class="is-on" data-form="signup">Sign up free</button><button type="button" data-form="login">Log in</button></div>' +
			'<form class="epw-form" data-kind="signup"><label>Your name<input name="name" autocomplete="name" required minlength="2"></label>' +
			'<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
			'<label>Password<input name="password" type="password" autocomplete="new-password" required minlength="6"></label>' +
			'<input class="epw-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
			'<button class="epw-btn" type="submit">Sign up free</button><p class="epw-msg" role="alert"></p></form>' +
			'<form class="epw-form" data-kind="login" hidden><label>Email<input name="email" type="email" autocomplete="email" required></label>' +
			'<label>Password<input name="password" type="password" autocomplete="current-password" required></label>' +
			'<button class="epw-btn" type="submit">Log in</button><a class="epw-link" href="' + esc(C.lost) + '">Forgot password?</a><p class="epw-msg" role="alert"></p></form></div>';
	}
	root.addEventListener('click', function (e) {
		var t = e.target.closest('[data-form]'); if (!t) return;
		var box = t.closest('.epw-signup');
		box.querySelectorAll('[data-form]').forEach(function (b) { b.classList.toggle('is-on', b === t); });
		box.querySelectorAll('form').forEach(function (f) { f.hidden = f.getAttribute('data-kind') !== t.getAttribute('data-form'); });
	});
	root.addEventListener('submit', function (e) {
		var f = e.target.closest('.epw-form'); if (!f) return;
		e.preventDefault();
		var data = {}; new FormData(f).forEach(function (v, k) { data[k] = v; });
		var msg = f.querySelector('.epw-msg'), btn = f.querySelector('button[type=submit]');
		btn.disabled = true; msg.textContent = 'Please wait...';
		fetch(C.rest + f.getAttribute('data-kind'), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
			.then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'Please try again.'); }); })
			.then(function () { msg.textContent = 'Done. Opening WordPower...'; location.reload(); })
			.catch(function (err) { msg.textContent = err.message; btn.disabled = false; });
	});
	function modal(html) {
		var m = el('<div class="epw-modal" role="dialog" aria-modal="true"><div class="epw-modal-in"><button type="button" class="epw-x" aria-label="Close">&times;</button>' + html + '</div></div>');
		root.appendChild(m);
		m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.epw-x')) m.remove(); });
	}

	/* ---------- home ---------- */
	function home() {
		var st = S.st, s = st.stats, guest = st.tier === 'guest';
		var html = topbar('Learn English words', '');
		if (guest) {
			html += '<div class="epw-hero"><h3>Learn the words people really use</h3><p>Adults: ' + st.total.adult + '+ words in batches of 100, most common first. Kids: a word map with games, stars and coins. New words every day.</p>' +
				'<p>' + ur('بڑوں کے لیے روزمرہ کے سب سے زیادہ استعمال ہونے والے الفاظ، اور بچوں کے لیے کھیل کھیل میں الفاظ۔') + '</p></div>' + signupBox();
		} else {
			var pc = Math.min(100, Math.round(s.today * 100 / Math.max(1, s.goal)));
			html += '<div class="epw-goal"><div><strong>Hi ' + esc(st.name) + '</strong><span>Today: ' + s.today + ' of ' + s.goal + ' new words</span></div><div class="epw-bar"><i style="width:' + pc + '%"></i></div>' +
				(s.due ? '<button type="button" class="epw-btn is-small" data-go="review">Review ' + s.due + ' words</button>' : '<span class="epw-ok">' + ICON.check + 'No reviews due</span>') + '</div>';
		}
		html += '<div class="epw-doors">' +
			'<button type="button" class="epw-door is-kids" data-go="kids"><span class="epw-door-k">Kids</span><strong>Play and Learn</strong><span>Word map, games, stars</span>' + ur('بچوں کے لیے کھیل') + '</button>' +
			'<button type="button" class="epw-door is-adults" data-go="adults"><span class="epw-door-k">Adults</span><strong>Word Batches</strong><span>100 words at a time, A1 to C1</span>' + ur('بڑوں کے لیے الفاظ') + '</button></div>';
		if (!guest) html += '<div class="epw-mini"><span><b>' + s.known + '</b> known</span><span><b>' + s.learning + '</b> learning</span><span><b>' + s.mastered + '</b> mastered</span><button type="button" class="epw-link" data-go="report">My report</button></div>';
		show(html);
	}

	/* ---------- adults ---------- */
	function setTile(x, title, sub) {
		var done = x.known, n = x.count, guest = S.st.tier === 'guest';
		if (!n) return '<div class="epw-tile is-soon"><strong>' + title + '</strong><span>' + sub + '</span><em>Coming soon</em></div>';
		if (!x.open) return '<button type="button" class="epw-tile is-locked" data-locked="' + (guest ? 'guest' : 'paid') + '"><span class="epw-blur"><strong>' + title + '</strong><span>' + sub + '</span></span><span class="epw-lock">' + ICON.lock + (guest ? 'Sign up free' : 'Course students') + '</span></button>';
		var pc = Math.round(done * 100 / n);
		return '<button type="button" class="epw-tile' + (pc >= 100 ? ' is-done' : '') + '" data-go="set:' + esc(x.key) + '"><strong>' + title + '</strong><span>' + sub + '</span>' +
			'<div class="epw-bar"><i style="width:' + pc + '%"></i></div><small>' + done + ' / ' + n + ' known' + (x.best != null ? ' &middot; test ' + x.best + '%' : '') + '</small></button>';
	}
	root.addEventListener('click', function (e) {
		var t = e.target.closest('[data-locked]'); if (!t) return;
		if (t.getAttribute('data-locked') === 'guest') { var f = root.querySelector('#epw-signup'); if (f) f.scrollIntoView({ behavior: 'smooth' }); else modal(signupBox()); }
		else lockedTap();
	});
	function adults(tab) {
		var st = S.st;
		var html = topbar('Adults', 'home') + '<div class="epw-tabs is-main"><button type="button" data-go="adults" class="' + (tab === 'adults' ? 'is-on' : '') + '">Word Batches</button><button type="button" data-go="packs" class="' + (tab === 'packs' ? 'is-on' : '') + '">Topic Packs</button><button type="button" data-go="report" class="' + (tab === 'report' ? 'is-on' : '') + '">My Report</button></div>';
		if (st.tier === 'guest') html += signupBox();
		if (tab === 'adults') {
			var lv = '';
			st.batches.forEach(function (b) {
				if (b.level !== lv) { if (lv) html += '</div>'; lv = b.level; html += '<h3 class="epw-h">Level ' + lv + '</h3><div class="epw-grid">'; }
				html += setTile(b, 'Batch ' + b.n, 'Words ' + ((b.n - 1) * 100 + 1) + ' to ' + b.n * 100);
			});
			html += '</div>';
			if (st.tier === 'free') html += premiumBox();
		} else if (tab === 'packs') {
			html += '<p class="epw-tip">Words for real life, by topic. ' + ur('موضوع کے حساب سے الفاظ') + '</p><div class="epw-grid">';
			st.packs.forEach(function (p) { html += setTile(p, esc(p.name), ur(p.ur)); });
			html += '</div>';
			if (st.tier === 'free') html += premiumBox();
		} else return report();
		show(html);
	}

	function openSet(key) {
		var info = findSet(key);
		show(topbar(info ? info.title : 'Words', info && info.kids ? 'kids' : 'adults') + '<div class="epw-loading">Loading words...</div>');
		api('set?key=' + encodeURIComponent(key)).then(function (j) {
			S.sets[key] = j.words;
			if (info && info.kids) return station(key, j.words, info);
			setHome(key, j.words, info);
		}).catch(function (e) { if (e.code === 'epw_locked') { adults('adults'); lockedTap(); } else show(topbar('Words', 'home') + '<p class="epw-err">' + esc(e.message) + '</p>'); });
	}
	function findSet(key) {
		var st = S.st, r = null;
		st.batches.forEach(function (b) { if (b.key === key) r = { title: 'Batch ' + b.n + ' &middot; ' + b.level, x: b }; });
		st.packs.forEach(function (p) { if (p.key === key) r = { title: esc(p.name), x: p }; });
		st.worlds.forEach(function (w) { w.stations.forEach(function (s, i) { if (s.key === key) r = { title: esc(s.name), x: s, kids: true, world: w }; }); });
		return r;
	}
	function counts(words) {
		var c = { n: words.length, fresh: 0, learning: 0, known: 0, mastered: 0 };
		words.forEach(function (w) { if (!w.status) c.fresh++; else if (w.status === 1) c.learning++; else { c.known++; if (w.status === 3) c.mastered++; } });
		return c;
	}
	function setHome(key, words, info) {
		var c = counts(words);
		var html = topbar(info ? info.title : 'Words', key.indexOf('pack-') === 0 ? 'packs' : 'adults') +
			'<div class="epw-stats3"><div><b>' + c.fresh + '</b>new</div><div class="is-l"><b>' + c.learning + '</b>learning</div><div class="is-k"><b>' + c.known + '</b>known</div><div class="is-m"><b>' + c.mastered + '</b>mastered</div></div>' +
			'<div class="epw-actions">' +
			'<button type="button" class="epw-act" data-a="learn"><strong>Learn new words</strong><span>"I know it" or "Teach me" on every word</span>' + ur('ہر لفظ پر: مجھے آتا ہے یا مجھے سکھائیں') + '</button>' +
			'<button type="button" class="epw-act" data-a="practice"' + (c.learning ? '' : ' disabled') + '><strong>Practice (' + c.learning + ')</strong><span>Games with the words you are learning</span>' + ur('جو الفاظ سیکھ رہے ہیں ان کی مشق') + '</button>' +
			'<button type="button" class="epw-act" data-a="test"><strong>Test: ' + Math.min(20, c.n) + ' questions</strong><span>Get marks for this set</span>' + ur('ٹیسٹ دیں اور نمبر حاصل کریں') + '</button>' +
			'<button type="button" class="epw-act" data-a="list"><strong>Word list</strong><span>All ' + c.n + ' words with meanings</span>' + ur('تمام الفاظ اور معنی') + '</button></div>';
		var n = show(html);
		n.querySelector('.epw-actions').addEventListener('click', function (e) {
			var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
			var a = b.getAttribute('data-a');
			if (a === 'learn') learn(key, words, info);
			if (a === 'practice') practice(key, words.filter(function (w) { return w.status === 1; }), words, function () { setHome(key, words, info); });
			if (a === 'test') test(key, words, info);
			if (a === 'list') wordList(key, words, info);
		});
	}
	function wordList(key, words, info) {
		var html = topbar(info ? info.title : 'Words', 'set:' + key) + '<div class="epw-list">';
		words.forEach(function (w) {
			var s = ['new', 'learning', 'known', 'mastered'][w.status || 0];
			html += '<div class="epw-row is-' + s + '">' + soundBtn(w.word) + '<div><strong>' + esc(w.word) + '</strong> <em>' + esc(w.pos) + '</em><span>' + esc(w.meaning) + '</span>' + ur(w.urdu) + '</div><small>' + s + '</small></div>';
		});
		show(html + '</div>');
	}

	/* "I know it" / "Teach me" cards. Swipe right = I know it, left = Teach me. */
	function learn(key, words, info) {
		var queue = words.filter(function (w) { return !w.status; });
		if (!queue.length) queue = words.filter(function (w) { return w.status === 1; });
		if (!queue.length) queue = words.slice();
		queue = queue.slice(0, 10);
		var i = 0, knew = 0, taught = 0;
		function next() {
			if (i >= queue.length) return doneLearn();
			var w = queue[i];
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-count">Word ' + (i + 1) + ' of ' + queue.length + '</div>' +
				'<div class="epw-card" tabindex="0"><div class="epw-card-word">' + esc(w.word) + '</div><div class="epw-card-pos">' + esc(w.pos) + '</div>' + soundBtn(w.word, 'is-big') + '</div>' +
				'<div class="epw-choice"><button type="button" class="epw-btn is-know" data-k="know">I know it<span lang="ur" dir="rtl" class="epw-ur">مجھے آتا ہے</span></button>' +
				'<button type="button" class="epw-btn is-teach" data-k="teach">Teach me<span lang="ur" dir="rtl" class="epw-ur">مجھے سکھائیں</span></button></div>' +
				'<p class="epw-tip">On a phone you can swipe: right for "I know it", left for "Teach me".</p>');
			speak(w.word);
			var card = n.querySelector('.epw-card'), x0 = null;
			card.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
			card.addEventListener('touchmove', function (e) { if (x0 != null) card.style.transform = 'translateX(' + (e.touches[0].clientX - x0) + 'px) rotate(' + (e.touches[0].clientX - x0) / 20 + 'deg)'; }, { passive: true });
			card.addEventListener('touchend', function (e) {
				var dx = e.changedTouches[0].clientX - x0; x0 = null; card.style.transform = '';
				if (dx > 70) know(); else if (dx < -70) teach();
			});
			n.querySelector('.epw-choice').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) (b.getAttribute('data-k') === 'know' ? know : teach)(); });
			function know() {
				// one quick check: pick the meaning
				var q = makeQ(w, words, 'meaning');
				ask(q, n, function (ok) {
					if (ok) { knew++; mark(w, 'know_ok'); } else { mark(w, 'know_wrong'); }
					reveal(w, ok ? 'Well done. You know this word.' : 'Not quite. This word goes to your learning list.', ok);
				}, 'Quick check: what does it mean?');
			}
			function teach() { taught++; mark(w, 'teach'); reveal(w, 'New word for you', null); }
		}
		function reveal(w, head, ok) {
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-teach' + (ok === true ? ' is-ok' : ok === false ? ' is-bad' : '') + '"><div class="epw-teach-h">' + esc(head) + '</div>' +
				'<div class="epw-card-word">' + esc(w.word) + ' ' + soundBtn(w.word) + soundBtn(w.word, 'is-slow') + '</div><div class="epw-card-pos">' + esc(w.pos) + '</div>' +
				'<p class="epw-mean">' + esc(w.meaning) + '</p><p class="epw-urdu">' + ur(w.urdu) + '</p>' +
				(w.example ? '<p class="epw-ex">' + highlight(w.example, w.word) + ' ' + soundBtn(w.example) + '</p>' : '') + '</div>' +
				'<button type="button" class="epw-btn is-wide" data-n>Next word</button>');
			n.querySelector('[data-n]').addEventListener('click', function () { i++; next(); });
		}
		function doneLearn() {
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-result"><div class="epw-big">' + ICON.check + '</div><h3>' + queue.length + ' words done</h3>' +
				'<p>You knew ' + knew + '. You are learning ' + (queue.length - knew) + '.</p><p>' + ur('شاباش! سیکھنے والے الفاظ کل دوبارہ آئیں گے۔') + '</p>' +
				'<div class="epw-row-btns"><button type="button" class="epw-btn" data-r="more">10 more words</button>' +
				((queue.length - knew) ? '<button type="button" class="epw-btn is-ghost" data-r="practice">Practice now</button>' : '') +
				'<button type="button" class="epw-btn is-ghost" data-go="set:' + esc(key) + '">Back to the set</button></div></div>');
			n.addEventListener('click', function (e) {
				var b = e.target.closest('[data-r]'); if (!b) return;
				if (b.getAttribute('data-r') === 'more') learn(key, words, info);
				else practice(key, words.filter(function (w) { return w.status === 1; }), words, function () { setHome(key, words, info); });
			});
		}
		next();
	}
	function highlight(text, word) {
		var re = new RegExp('\\b(' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w{0,3})\\b', 'i');
		return esc(text).replace(re, '<mark>$1</mark>');
	}

	/* ---------- questions ---------- */
	function others(w, pool, n, field) {
		var seen = {}; seen[String(w[field]).toLowerCase()] = 1;
		return shuffle(pool).filter(function (o) { var k = String(o[field]).toLowerCase(); if (o.id === w.id || seen[k] || !o[field]) return false; seen[k] = 1; return true; }).slice(0, n);
	}
	function inExample(w) { return w.example && new RegExp('\\b' + w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(w.example); }
	function makeQ(w, pool, type) {
		if (type === 'fill' && !inExample(w)) type = 'meaning';
		var opts;
		if (type === 'meaning') {
			opts = shuffle([w].concat(others(w, pool, 3, 'meaning')));
			return { w: w, type: type, prompt: '<div class="epw-q-word">' + esc(w.word) + soundBtn(w.word) + '</div>', opts: opts.map(function (o) { return { ok: o === w, html: esc(o.meaning) + '<br>' + ur(o.urdu) }; }) };
		}
		if (type === 'urdu') {
			opts = shuffle([w].concat(others(w, pool, 3, 'word')));
			return { w: w, type: type, prompt: '<div class="epw-q-ur">' + ur(w.urdu) + '</div><div class="epw-q-sub">' + esc(w.meaning) + '</div>', opts: opts.map(function (o) { return { ok: o === w, html: esc(o.word) }; }) };
		}
		if (type === 'listen') {
			opts = shuffle([w].concat(others(w, pool, 3, 'word')));
			return { w: w, type: type, say: w.word, prompt: '<div class="epw-q-listen">' + soundBtn(w.word, 'is-big') + '<span>Listen and choose</span></div>', opts: opts.map(function (o) { return { ok: o === w, html: esc(o.word) }; }) };
		}
		if (type === 'fill') {
			opts = shuffle([w].concat(others(w, pool, 3, 'word')));
			var blank = esc(w.example).replace(new RegExp('\\b' + w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '<span class="epw-blank">_____</span>');
			return { w: w, type: type, prompt: '<div class="epw-q-fill">' + blank + '</div>', opts: opts.map(function (o) { return { ok: o === w, html: esc(o.word) }; }) };
		}
		if (type === 'tf') {
			var right = Math.random() < 0.5, o = right ? w : (others(w, pool, 1, 'urdu')[0] || w);
			right = o === w;
			return { w: w, type: type, prompt: '<div class="epw-q-word">' + esc(w.word) + soundBtn(w.word) + '</div><div class="epw-q-ur">= ' + ur(o.urdu) + ' ?</div>', opts: [{ ok: right, html: 'Yes ' + ur('ہاں'), cls: 'is-yes' }, { ok: !right, html: 'No ' + ur('نہیں'), cls: 'is-no' }] };
		}
		if (type === 'spell') return { w: w, type: type, prompt: '<div class="epw-q-ur">' + ur(w.urdu) + '</div><div class="epw-q-sub">' + esc(w.meaning) + ' ' + soundBtn(w.word) + '</div>' };
		return makeQ(w, pool, 'meaning');
	}
	/* Shows one question inside node n (replacing its body). done(ok) after the answer. */
	function ask(q, n, done, title) {
		var box = el('<div class="epw-q"><div class="epw-q-title">' + esc(title || '') + '</div>' + q.prompt + '<div class="epw-opts"></div><div class="epw-fb" role="status"></div></div>');
		var keep = n.querySelector('.epw-top');
		n.innerHTML = ''; if (keep) n.appendChild(keep); n.appendChild(box);
		if (q.say) setTimeout(function () { speak(q.say); }, 250);
		var opts = box.querySelector('.epw-opts'), fb = box.querySelector('.epw-fb'), answered = false;
		function finish(ok) {
			if (answered) return; answered = true;
			fb.className = 'epw-fb ' + (ok ? 'is-ok' : 'is-bad');
			fb.innerHTML = ok ? ICON.check + ' Right!' : 'The answer: <strong>' + esc(q.w.word) + '</strong> = ' + ur(q.w.urdu);
			setTimeout(function () { done(ok); }, ok ? 650 : 1700);
		}
		if (q.type === 'spell') {
			if (q.tiles) {
				var target = q.w.word.toLowerCase(), got = '';
				opts.innerHTML = '<div class="epw-slots">' + target.split('').map(function () { return '<span class="epw-slot"></span>'; }).join('') + '</div><div class="epw-tiles">' + shuffle(target.split('')).map(function (ch, i) { return '<button type="button" class="epw-tile-l" data-ch="' + esc(ch) + '">' + esc(ch) + '</button>'; }).join('') + '</div>';
				opts.addEventListener('click', function (e) {
					var b = e.target.closest('[data-ch]'); if (!b || b.disabled || answered) return;
					b.disabled = true; got += b.getAttribute('data-ch');
					opts.querySelectorAll('.epw-slot')[got.length - 1].textContent = b.getAttribute('data-ch');
					if (target.indexOf(got) !== 0) finish(false); else if (got === target) finish(true);
				});
			} else {
				opts.innerHTML = '<form class="epw-spell"><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Write the word" placeholder="Write the word"><button class="epw-btn" type="submit">Check</button></form>';
				var f = opts.querySelector('form'); f.querySelector('input').focus();
				f.addEventListener('submit', function (e) { e.preventDefault(); finish(f.querySelector('input').value.trim().toLowerCase() === q.w.word.toLowerCase()); });
			}
			return;
		}
		q.opts.forEach(function (o, i) {
			var b = el('<button type="button" class="epw-opt ' + (o.cls || '') + '">' + o.html + '</button>');
			b.addEventListener('click', function () {
				if (answered) return;
				b.classList.add(o.ok ? 'is-ok' : 'is-bad');
				if (!o.ok) opts.querySelectorAll('.epw-opt')[q.opts.indexOf(q.opts.filter(function (x) { return x.ok; })[0])].classList.add('is-ok');
				finish(o.ok);
			});
			opts.appendChild(b);
		});
	}

	/* Practice: each word until it is right once. Every answer moves the word's review day. */
	function practice(key, list, pool, back, title) {
		var queue = shuffle(list).slice(0, 15), types = ['meaning', 'urdu', 'listen', 'fill', 'spell'], right = 0, total = 0;
		var n = show(topbar(title || 'Practice', 'home'));
		function next() {
			if (!queue.length) {
				var r = show(topbar(title || 'Practice', 'home') + '<div class="epw-result"><div class="epw-big">' + ICON.star + '</div><h3>Practice done</h3><p>' + right + ' right out of ' + total + ' answers.</p><p>' + ur('شاباش! ہر لفظ اپنے وقت پر دوبارہ آئے گا: 1، 3 اور 7 دن بعد۔') + '</p><button type="button" class="epw-btn" data-b>Continue</button></div>');
				r.querySelector('[data-b]').addEventListener('click', back);
				return;
			}
			var w = queue.shift(), q = makeQ(w, pool.length >= 4 ? pool : pool.concat(S.pool || []), types[Math.floor(Math.random() * types.length)]);
			n.querySelector('.epw-top .epw-title').textContent = (title || 'Practice') + ' (' + (queue.length + 1) + ' left)';
			ask(q, n, function (ok) {
				total++; if (ok) right++;
				mark(w, ok ? 'right' : 'wrong');
				if (!ok) queue.push(w);
				next();
			});
		}
		next();
	}

	function review() {
		show(topbar('Review', 'home') + '<div class="epw-loading">Loading...</div>');
		api('review').then(function (j) {
			S.pool = j.pool || [];
			if (!j.words.length) return show(topbar('Review', 'home') + '<div class="epw-result"><div class="epw-big">' + ICON.check + '</div><h3>Nothing to review today</h3><p>' + ur('آج دہرانے کے لیے کچھ نہیں۔ نئے الفاظ سیکھیں!') + '</p><button type="button" class="epw-btn" data-go="home">Home</button></div>');
			practice('review', j.words, j.words.concat(S.pool), function () { load().then(home); }, 'Review');
		});
	}

	/* Test: up to 20 questions, marks saved. Wrong words go back to learning. */
	function test(key, words, info, kids, onDone) {
		var list = pick(words, Math.min(20, words.length)), i = 0, score = 0, wrong = [];
		var types = kids ? ['listen', 'urdu', 'tf', 'spell'] : ['meaning', 'urdu', 'listen', 'fill', 'spell'];
		var n = show(topbar(info.title + ': Test', kids ? 'kids' : 'set:' + key));
		function next() {
			if (i >= list.length) return end();
			var w = list[i], q = makeQ(w, words, types[i % types.length]);
			if (kids && q.type === 'spell') q.tiles = true;
			ask(q, n, function (ok) { if (ok) score++; else { wrong.push(w); mark(w, 'wrong'); } i++; next(); }, 'Question ' + (i + 1) + ' of ' + list.length);
		}
		function end() {
			var pc = Math.round(score * 100 / list.length);
			api('test', { key: key, score: score, total: list.length }).then(function (j) { setStats(j.stats); return load(); }).catch(function () {}).then(function () {
				if (onDone) return onDone(score, list.length, wrong);
				var stars = pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 50 ? 1 : 0;
				var html = topbar(info.title + ': Result', 'set:' + key) + '<div class="epw-result"><div class="epw-stars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < stars ? 'is-on' : '') + '">' + ICON.star + '</span>'; }).join('') + '</div>' +
					'<h3>' + score + ' / ' + list.length + ' &middot; ' + pc + '%</h3><p>' + (pc >= 70 ? 'Great work!' : 'Practise the words below and try again.') + '</p>';
				if (wrong.length) {
					html += '<div class="epw-list is-small"><h4>Words to practise ' + ur('ان الفاظ کی مشق کریں') + '</h4>';
					wrong.forEach(function (w) { html += '<div class="epw-row">' + soundBtn(w.word) + '<div><strong>' + esc(w.word) + '</strong><span>' + esc(w.meaning) + '</span>' + ur(w.urdu) + '</div></div>'; });
					html += '</div>';
				}
				html += '<div class="epw-row-btns"><button type="button" class="epw-btn" data-go="set:' + esc(key) + '">Back to the set</button><button type="button" class="epw-btn is-ghost" data-go="report">My report</button></div></div>';
				show(html);
			});
		}
		next();
	}

	/* ---------- kids ---------- */
	function kids() {
		var st = S.st, html = topbar('Word Map', 'home'), idx = 0;
		if (st.tier === 'guest') html += signupBox();
		st.worlds.forEach(function (w, wi) {
			html += '<section class="epw-world is-w' + wi + '"><h3><span>' + esc(w.name) + '</span><em>' + esc(w.level) + '</em></h3><div class="epw-path">';
			if (!w.stations.length) html += '<div class="epw-soon">Coming soon</div>';
			w.stations.forEach(function (s) {
				var cls = 'epw-stop' + (idx % 2 ? ' is-r' : ''), stars = [0, 1, 2].map(function (k) { return '<i class="' + (k < s.stars ? 'is-on' : '') + '">' + ICON.star + '</i>'; }).join('');
				if (!s.count) html += '<div class="' + cls + ' is-soon"><span class="epw-dot">' + (idx + 1) + '</span><strong>' + esc(s.name) + '</strong><small>Coming soon</small></div>';
				else if (!s.open) html += '<button type="button" class="' + cls + ' is-locked" data-locked="' + (st.tier === 'guest' ? 'guest' : 'paid') + '"><span class="epw-dot">' + ICON.lock + '</span><strong class="epw-blur">' + esc(s.name) + '</strong><small>' + (st.tier === 'guest' ? 'Sign up free' : 'Course students') + '</small></button>';
				else html += '<button type="button" class="' + cls + (s.stars ? ' is-done' : '') + '" data-go="set:' + esc(s.key) + '"><span class="epw-dot">' + (idx + 1) + '</span><strong>' + esc(s.name) + '</strong><span class="epw-sstars">' + stars + '</span></button>';
				idx++;
			});
			html += '</div></section>';
		});
		show(html);
	}
	/* A station: meet the words, then a game of 10 questions, then stars. */
	function station(key, words, info) {
		var i = 0;
		function meet() {
			if (i >= words.length) return play();
			var w = words[i];
			var n = show(topbar(info.title, 'kids') + '<div class="epw-count">Meet the words: ' + (i + 1) + ' / ' + words.length + '</div>' +
				'<div class="epw-kcard"><div class="epw-card-word">' + esc(w.word) + '</div>' + soundBtn(w.word, 'is-big') + '<p class="epw-urdu">' + ur(w.urdu) + '</p><p class="epw-ex">' + highlight(w.example, w.word) + ' ' + soundBtn(w.example) + '</p></div>' +
				'<div class="epw-row-btns"><button type="button" class="epw-btn is-wide" data-n>Next</button>' + (i === 0 && words.every(function (x) { return x.status; }) ? '<button type="button" class="epw-btn is-ghost" data-p>Skip to the game</button>' : '') + '</div>');
			speak(w.word);
			if (!w.status) mark(w, 'teach');
			n.querySelector('[data-n]').addEventListener('click', function () { i++; meet(); });
			var p = n.querySelector('[data-p]'); if (p) p.addEventListener('click', play);
		}
		function play() {
			test(key, words, info, true, function (score, total, wrong) {
				words.forEach(function (w) { if (wrong.indexOf(w) < 0) mark(w, 'right'); });
				var pc = Math.round(score * 100 / total), stars = pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 50 ? 1 : 0;
				show(topbar(info.title, 'kids') + '<div class="epw-result is-kids"><div class="epw-stars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < stars ? 'is-on' : '') + '">' + ICON.star + '</span>'; }).join('') + '</div>' +
					'<h3>' + (stars === 3 ? 'Super star!' : stars ? 'Well done!' : 'Good try!') + '</h3><p>' + score + ' / ' + total + ' right. +' + score * 2 + ' XP</p><p>' + ur(stars ? 'زبردست! اگلا اسٹیشن کھیلیں۔' : 'دوبارہ کوشش کریں!') + '</p>' +
					'<div class="epw-row-btns"><button type="button" class="epw-btn" data-go="kids">Back to the map</button><button type="button" class="epw-btn is-ghost" data-go="set:' + esc(key) + '">Play again</button></div></div>');
			});
		}
		meet();
	}

	/* ---------- report ---------- */
	function report() {
		if (S.st.tier === 'guest') return adults('adults');
		show(topbar('My Report', 'home') + '<div class="epw-loading">Loading...</div>');
		api('report').then(function (j) {
			var s = S.st.stats, names = {};
			S.st.batches.forEach(function (b) { names[b.key] = 'Batch ' + b.n; });
			S.st.packs.forEach(function (p) { names[p.key] = p.name; });
			S.st.worlds.forEach(function (w) { w.stations.forEach(function (x) { names[x.key] = x.name + ' (kids)'; }); });
			var html = topbar('My Report', 'home') +
				'<div class="epw-stats3"><div class="is-k"><b>' + s.known + '</b>known</div><div class="is-l"><b>' + s.learning + '</b>learning</div><div class="is-m"><b>' + s.mastered + '</b>mastered</div><div><b>' + s.streak + '</b>day streak</div></div>' +
				'<p class="epw-tip">Known = you knew it or learned it. Mastered = right in review after 1, 3 and 7 days. ' + ur('مہارت: 1، 3 اور 7 دن بعد بھی صحیح جواب') + '</p>';
			html += '<h3 class="epw-h">Test marks</h3>';
			if (!j.tests.length) html += '<p class="epw-tip">No tests yet. Open a batch and take its test.</p>';
			else {
				html += '<table class="epw-table"><thead><tr><th>Set</th><th>Marks</th><th>Date</th></tr></thead><tbody>';
				j.tests.forEach(function (t) { var pc = Math.round(t.score * 100 / t.total); html += '<tr><td>' + esc(names[t.set_key] || t.set_key) + '</td><td class="' + (pc >= 70 ? 'is-ok' : 'is-bad') + '">' + t.score + ' / ' + t.total + ' (' + pc + '%)</td><td>' + esc(String(t.created).slice(0, 10)) + '</td></tr>'; });
				html += '</tbody></table>';
			}
			if (j.hard.length) {
				html += '<h3 class="epw-h">Hard words for you</h3><div class="epw-list is-small">';
				j.hard.forEach(function (h) { html += '<div class="epw-row">' + soundBtn(h.word) + '<div><strong>' + esc(h.word) + '</strong>' + ur(h.urdu) + '</div><small>' + h.wrongs + ' wrong</small></div>'; });
				html += '</div>';
			}
			show(html);
		});
	}

	/* ---------- start ---------- */
	window.addEventListener('hashchange', function () { var h = location.hash.replace('#', ''); if (S.st && (h === 'kids' || h === 'adults' || h === 'home')) route(h); });
	load().then(function () {
		var start = C.start || (location.hash || '').replace('#', '');
		if (start === 'kids') return kids();
		if (start === 'adults') return adults('adults');
		home();
	}).catch(function () { root.innerHTML = '<p class="epw-err">WordPower could not load. Please refresh the page.</p>'; });
})();
