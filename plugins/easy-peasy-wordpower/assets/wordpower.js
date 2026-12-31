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
		snd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="16.5" cy="16" r="3" fill="currentColor"/></svg>',
		play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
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

	/* ---------- pictures ---------- */
	function pic(w, cls) { return w && w.img ? '<div class="epw-pic ' + (cls || '') + '"><img src="' + esc(w.img) + '" alt="" loading="lazy" decoding="async"></div>' : ''; }
	var STEP = ['New', 'Learning', 'Known', 'Mastered'];
	/* Where one word is on its way to Mastered: 4 dots (learned, day 1, day 3, day 7). */
	function wordStep(w) {
		var st = w.status || 0, box = w.box || 0, dots = '';
		for (var k = 1; k <= 4; k++) dots += '<i class="' + (st && box >= k ? 'is-on' : '') + '"></i>';
		var tip = !st ? 'New word' : st === 3 ? 'Mastered' : st === 1 ? 'Learning: answer it right to make it Known' : (4 - box) + ' more review day' + (4 - box === 1 ? '' : 's') + ' to Mastered';
		return '<div class="epw-step is-s' + st + '"><b>' + STEP[st] + '</b><span class="epw-dots" aria-hidden="true">' + dots + '</span><small>' + tip + '</small></div>';
	}

	/* ---------- sounds, answers in a row, confetti ---------- */
	var MUTE = false; try { MUTE = localStorage.getItem('epwMute') === '1'; } catch (e) {}
	var AC = null;
	/* Soft notes made in the browser: [pitch, start, length]. */
	function tune(notes) {
		if (MUTE) return;
		try {
			AC = AC || new (window.AudioContext || window.webkitAudioContext)();
			if (AC.state === 'suspended') AC.resume();
			notes.forEach(function (x) {
				var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + x[1];
				o.type = 'triangle'; o.frequency.value = x[0];
				g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + x[2]);
				o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + x[2] + 0.02);
			});
		} catch (e) {}
	}
	var SND = {
		right: function (n) { var p = 523 * Math.pow(2, Math.min(n || 0, 8) / 12); tune([[p, 0, 0.12], [p * 1.26, 0.08, 0.18]]); },
		wrong: function () { tune([[220, 0, 0.16], [185, 0.12, 0.22]]); },
		win: function () { tune([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.4]]); }
	};
	var ROW = 0;
	/* Counts right answers in a row, across every game and test. The first 5 of a day finishes a mission. */
	function answered(ok) {
		if (!ok) { ROW = 0; SND.wrong(); return ''; }
		ROW++; SND.right(ROW);
		var s = stats();
		if (s && ROW === 5 && (s.combo || 0) < 5) { s.combo = 5; api('play', { game: 'combo', score: 0, combo: 5 }).catch(function () {}); }
		return ROW >= 3 ? '<span class="epw-inrow">' + ROW + ' in a Row</span>' : '';
	}
	function confetti() {
		SND.win();
		if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		var h = '', c = ['#682872', '#c9a24a', '#f08fb2', '#3aa676', '#5b8def'];
		for (var i = 0; i < 36; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + c[i % 5] + ';animation-delay:' + (Math.random() * 0.7).toFixed(2) + 's;animation-duration:' + (1.8 + Math.random() * 1.4).toFixed(2) + 's"></i>';
		var d = el('<div class="epw-confetti" aria-hidden="true">' + h + '</div>');
		document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4200);
	}
	function toast(html) {
		var d = el('<div class="epw-toast" role="status">' + html + '</div>');
		document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3600);
	}
	root.addEventListener('click', function (e) {
		var b = e.target.closest('[data-mute]'); if (!b) return;
		MUTE = !MUTE; try { localStorage.setItem('epwMute', MUTE ? '1' : '0'); } catch (x) {}
		b.classList.toggle('is-off', MUTE); b.setAttribute('aria-pressed', MUTE ? 'false' : 'true'); if (!MUTE) SND.right(0);
	});

	/* ---------- levels, missions, badges ---------- */
	function levelFrom(n) { return 25 * n * (n - 1); } /* XP where level n starts: 0, 50, 150, 300, 500... */
	function levelOf(xp) { var n = 1; while (xp >= levelFrom(n + 1)) n++; return n; }
	function levelName(n) { return n < 3 ? 'Word Starter' : n < 5 ? 'Word Explorer' : n < 8 ? 'Word Builder' : n < 12 ? 'Word Hunter' : n < 17 ? 'Word Champion' : 'Word Master'; }
	function levelBox() {
		var xp = stats().xp, n = levelOf(xp), a = levelFrom(n), b = levelFrom(n + 1);
		return '<div class="epw-level"><span class="epw-level-n">' + n + '</span><div><strong>Level ' + n + ': ' + levelName(n) + '</strong><div class="epw-bar"><i style="width:' + Math.round((xp - a) * 100 / (b - a)) + '%"></i></div><small>' + (b - xp) + ' XP to Level ' + (n + 1) + '</small></div></div>';
	}
	function missions() {
		var s = stats(), goal = Math.max(1, s.goal);
		var list = [['Learn ' + goal + ' New Words', 'نئے الفاظ سیکھیں', s.today, goal], ['Play 2 Games', 'دو گیم کھیلیں', s.plays || 0, 2], ['Get 5 Right in a Row', 'لگاتار 5 صحیح جواب', s.combo || 0, 5]];
		var done = list.filter(function (m) { return m[2] >= m[3]; }).length;
		return '<div class="epw-missions"><div class="epw-live-h"><strong>Daily Missions</strong><span>' + (done === 3 ? 'All Done Today' : done + ' of 3 done') + '</span></div>' + list.map(function (m) {
			var ok = m[2] >= m[3];
			return '<div class="epw-mission' + (ok ? ' is-done' : '') + '"><i>' + (ok ? ICON.check : '') + '</i><div><b>' + m[0] + '</b>' + ur(m[1]) + '</div><small>' + Math.min(m[2], m[3]) + ' / ' + m[3] + '</small></div>';
		}).join('') + '</div>';
	}
	function badges(j) {
		var s = stats(), three = 0, full = j.tests.some(function (t) { return +t.score === +t.total && +t.total >= 10; });
		S.st.worlds.forEach(function (w) { w.stations.forEach(function (x) { if (x.stars === 3) three++; }); });
		var list = [['First Word', 'Know 1 word', s.known >= 1], ['50 Words', 'Know 50 words', s.known >= 50], ['100 Words', 'Know 100 words', s.known >= 100], ['500 Words', 'Know 500 words', s.known >= 500],
			['Word Keeper', 'Master 10 words', s.mastered >= 10], ['One Week', '7 days in a row', s.streak >= 7], ['One Month', '30 days in a row', s.streak >= 30],
			['Full Marks', 'Get every answer right in a test', full], ['Three Stars', '3 stars at a kids station', three >= 1]];
		return '<h3 class="epw-h">My Badges</h3><div class="epw-badges">' + list.map(function (b) { return '<div class="epw-badge' + (b[2] ? ' is-on' : '') + '"><span>' + (b[2] ? ICON.star : ICON.lock) + '</span><b>' + b[0] + '</b><small>' + b[1] + '</small></div>'; }).join('') + '</div>';
	}

	/* ---------- live box under every game: totals that change while you play ---------- */
	var ROUND = { start: null };
	function roundStart() { var s = stats(); ROUND.start = s ? { learning: s.learning, known: s.known, mastered: s.mastered } : null; }
	function live() {
		var s = stats(); if (!s) return '';
		function box(k, label, urdu) {
			var d = ROUND.start ? s[k] - ROUND.start[k] : 0;
			return '<div class="epw-live-b is-' + k + '" data-live="' + k + '"><b>' + s[k] + '</b><span>' + label + '</span>' + ur(urdu) + '<em>' + (d > 0 ? '+' + d + ' now' : d < 0 ? d + ' now' : '') + '</em></div>';
		}
		return '<div class="epw-live" aria-live="polite"><div class="epw-live-h"><strong>My Words</strong><button type="button" class="epw-link" data-how>How Words Become Mastered</button></div><div class="epw-live-row">' +
			box('learning', 'Learning', 'سیکھ رہے ہیں') + box('known', 'Known', 'آ گئے') + box('mastered', 'Mastered', 'پکے ہو گئے') + '</div></div>';
	}
	function updateLive() {
		var bar = root.querySelector('.epw-live'); if (!bar) return;
		var old = {}; bar.querySelectorAll('[data-live]').forEach(function (b) { old[b.getAttribute('data-live')] = +b.querySelector('b').textContent; });
		var fresh = el(live());
		fresh.querySelectorAll('[data-live]').forEach(function (b) {
			var k = b.getAttribute('data-live');
			if (+b.querySelector('b').textContent !== old[k]) { b.classList.add('is-pop'); }
		});
		bar.parentNode.replaceChild(fresh, bar);
		setTimeout(function () { fresh.querySelectorAll('.is-pop').forEach(function (b) { b.classList.remove('is-pop'); }); }, 1200);
	}
	function howBox() {
		return '<div class="epw-how"><h3>How Words Become Mastered</h3><ol>' +
			'<li><b class="is-s0">New</b><span>A word you have not seen yet.</span>' + ur('نیا لفظ جو آپ نے ابھی نہیں دیکھا۔') + '</li>' +
			'<li><b class="is-s1">Learning</b><span>You tapped "Teach Me" or gave a wrong answer. It comes back tomorrow.</span>' + ur('آپ نے "مجھے سکھائیں" دبایا یا غلط جواب دیا۔ یہ لفظ کل دوبارہ آئے گا۔') + '</li>' +
			'<li><b class="is-s2">Known</b><span>You answered it right in Practice or in the game, or tapped "I Know It" and passed the quick check.</span>' + ur('آپ نے پریکٹس یا گیم میں صحیح جواب دیا، یا "مجھے آتا ہے" دبا کر چھوٹا ٹیسٹ پاس کیا۔') + '</li>' +
			'<li><b class="is-s3">Mastered</b><span>A Known word comes back in Review after 1 day, then 3 days, then 7 days. Answer it right each time and it is Mastered. A wrong answer sends it back to Learning.</span>' + ur('جاننے والا لفظ 1 دن، پھر 3 دن، پھر 7 دن بعد ریویو میں آتا ہے۔ ہر بار صحیح جواب دیں تو لفظ پکا ہو جاتا ہے۔ غلط جواب پر لفظ دوبارہ سیکھنے میں چلا جاتا ہے۔') + '</li></ol>' +
			'<p class="epw-tip">Playing the same word many times on one day does not make it Mastered. Come back on review days: the Home page shows "Review" when words are waiting.</p></div>';
	}
	root.addEventListener('click', function (e) { if (e.target.closest('[data-how]')) { e.preventDefault(); modal(howBox()); } });

	/* ---------- state ---------- */
	var S = { st: null, sets: {} };
	function load() { return api('state').then(function (j) { S.st = j; return j; }); }
	function stats() { return S.st && S.st.stats; }
	function setStats(s) {
		if (!(S.st && S.st.stats && s)) return;
		var was = levelOf(S.st.stats.xp), k;
		for (k in s) S.st.stats[k] = k === 'combo' ? Math.max(s[k], S.st.stats.combo || 0) : s[k];
		var now = levelOf(S.st.stats.xp);
		if (now > was) { SND.win(); toast('<b>Level ' + now + '</b><span>' + levelName(now) + '</span>'); }
	}
	function mark(w, act) {
		return api('mark', { id: w.id, act: act }).then(function (j) { w.status = j.status; w.box = j.box; setStats(j.stats); updateLive(); return j; }).catch(function () {});
	}
	function show(html) { root.innerHTML = ''; var n = el('<div class="epw-screen">' + html + '</div>'); root.appendChild(n); window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + window.pageYOffset - 90), behavior: 'smooth' }); return n; }

	function topbar(title, back) {
		var s = stats();
		return '<div class="epw-top">' + (back ? '<button type="button" class="epw-back" data-go="' + esc(back) + '">' + ICON.back + '<span>Back</span></button>' : '<span class="epw-brand">WordPower</span>') +
			'<h2 class="epw-title">' + title + '</h2>' +
			(s ? '<div class="epw-chips"><span class="epw-chip is-fire" title="Days in a row">' + ICON.fire + s.streak + '</span><span class="epw-chip is-xp" title="XP">' + ICON.bolt + s.xp + '</span><button type="button" class="epw-chip epw-mute' + (MUTE ? ' is-off' : '') + '" data-mute aria-pressed="' + (MUTE ? 'false' : 'true') + '" aria-label="Game sounds">' + ICON.snd + '</button></div>' : '') + '</div>';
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
		if (r === 'play') return quickPlay();
		if (r.indexOf('set:') === 0) return openSet(r.slice(4));
	}

	/* ---------- premium and sign-up ---------- */
	function premiumBox() {
		return '<div class="epw-premium">' + ICON.lock + '<div><strong>For Course Students</strong><p>All batches, all topic packs and every station on the map open when you join an Easy Peasy English course.</p>' +
			'<p>' + ur('تمام الفاظ، تمام موضوعات اور بچوں کا پورا نقشہ ہمارے کورس کے طلبہ کے لیے کھلتا ہے۔') + '</p>' +
			'<a class="epw-btn is-gold" href="' + esc(C.premium) + '">Join a Course</a></div></div>';
	}
	function lockedTap() { modal(premiumBox()); }
	/* the link in the email comes back to this page with ?epw_mail=done|old|bad */
	var MAIL = (/[?&]epw_mail=(done|old|bad)/.exec(location.search) || [])[1] || '';
	function mailNote() {
		if (MAIL === 'done') return '<p class="epw-note is-ok">Your email is confirmed. Please log in now. ' + ur('آپ کی ای میل کی تصدیق ہو گئی ہے۔ اب لاگ اِن کریں۔') + '</p>';
		if (MAIL) return '<p class="epw-note is-bad">' + (MAIL === 'old' ? 'This link is too old.' : 'This link does not work.') + ' Log in with your email and password, then press Send the Link Again. ' + ur('یہ لنک کام نہیں کر رہا۔ لاگ اِن کریں اور نیا لنک منگوائیں۔') + '</p>';
		return '';
	}
	function mailBox(email) {
		return '<h3>Check Your Email</h3><p>We sent a link to <strong>' + esc(email) + '</strong>. Open the email and press <strong>Confirm My Email</strong>. Then log in here. If you do not see it, look in Spam.</p>' +
			'<p>' + ur('ہم نے آپ کو ای میل بھیجی ہے۔ اسے کھول کر Confirm My Email دبائیں، پھر یہاں لاگ اِن کریں۔ ای میل نظر نہ آئے تو Spam میں دیکھیں۔') + '</p>' +
			'<p class="epw-mailacts"><button type="button" class="epw-btn is-ghost" data-resend="' + esc(email) + '">Send the Link Again</button><button type="button" class="epw-btn" data-tologin>Log In</button></p><p class="epw-msg is-info" role="status"></p>';
	}
	root.addEventListener('click', function (e) {
		var l = e.target.closest('[data-tologin]');
		if (l) { l.closest('.epw-signup').outerHTML = signupBox(true); return; }
		var b = e.target.closest('[data-resend]'); if (!b) return;
		var box = b.closest('.epw-signup'), msg = b.closest('.epw-msg') || box.querySelector('.epw-msg');
		b.disabled = true;
		fetch(C.rest + 'resend', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: b.getAttribute('data-resend') }) })
			.then(function (r) { return r.json(); })
			.then(function (j) { msg.classList.add('is-info'); msg.textContent = j.message || 'Please try again.'; setTimeout(function () { b.disabled = false; }, 60000); })
			.catch(function () { b.disabled = false; msg.textContent = 'Please try again.'; });
	});
	function signupBox(login) {
		login = login === true || !!MAIL;
		var h = signupHtml();
		if (login) h = h.replace('class="is-on" data-form="signup"', 'data-form="signup"').replace('type="button" data-form="login"', 'type="button" class="is-on" data-form="login"').replace('data-kind="signup"', 'data-kind="signup" hidden').replace('data-kind="login" hidden', 'data-kind="login"');
		return h;
	}
	function signupHtml() {
		return '<div class="epw-signup" id="epw-signup">' + mailNote() + '<h3>Start Free</h3><p>Make a free account to save your words, streak and marks. ' + ur('مفت اکاؤنٹ بنائیں تاکہ آپ کے الفاظ اور نمبر محفوظ رہیں۔') + '</p>' +
			'<div class="epw-tabs" role="tablist"><button type="button" class="is-on" data-form="signup">Sign Up Free</button><button type="button" data-form="login">Log In</button></div>' +
			'<form class="epw-form" data-kind="signup"><label>Your Name<input name="name" placeholder="Write your name" autocomplete="name" required minlength="2"></label>' +
			'<label>Email<input name="email" type="email" placeholder="name@gmail.com" autocomplete="email" required></label>' +
			'<label>Password<input name="password" type="password" placeholder="At least 6 letters or numbers" autocomplete="new-password" required minlength="6"></label>' +
			'<input class="epw-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
			'<button class="epw-btn" type="submit">Sign Up Free</button><p class="epw-msg" role="alert"></p></form>' +
			'<form class="epw-form" data-kind="login" hidden><label>Email<input name="email" type="email" placeholder="name@gmail.com" autocomplete="email" required></label>' +
			'<label>Password<input name="password" type="password" placeholder="Write your password" autocomplete="current-password" required></label>' +
			'<button class="epw-btn" type="submit">Log In</button><a class="epw-link" href="' + esc(C.lost) + '">Forgot Password?</a><p class="epw-msg" role="alert"></p></form></div>';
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
			.then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.message || 'Please try again.'); e.code = j.code; throw e; } return j; }); })
			.then(function (j) {
				if (j.confirm) { f.closest('.epw-signup').innerHTML = mailBox(data.email); return; }
				msg.textContent = 'Done. Opening WordPower...';
				if (/[?&]epw_mail=/.test(location.search)) location.href = location.pathname; else location.reload();
			})
			.catch(function (err) {
				msg.textContent = err.message; btn.disabled = false;
				if (err.code === 'epw_unconfirmed') msg.insertAdjacentHTML('beforeend', '<br><button type="button" class="epw-link" data-resend="' + esc(data.email) + '">Send the Link Again</button>');
			});
	});
	function modal(html) {
		var m = el('<div class="epw-modal" role="dialog" aria-modal="true"><div class="epw-modal-in"><button type="button" class="epw-x" aria-label="Close">&times;</button>' + html + '</div></div>');
		root.appendChild(m);
		m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.epw-x')) m.remove(); });
	}

	/* ---------- home ---------- */
	function home() {
		var st = S.st, s = st.stats, guest = st.tier === 'guest';
		var html = topbar('Learn English Words', '');
		if (guest) {
			html += '<div class="epw-hero"><h3>Learn the Words People Really Use</h3><p>Adults: ' + st.total.adult + '+ words in batches of 100, most common first. Kids: a word map with games, stars and coins. New words every day.</p>' +
				'<p>' + ur('بڑوں کے لیے روزمرہ کے سب سے زیادہ استعمال ہونے والے الفاظ، اور بچوں کے لیے کھیل کھیل میں الفاظ۔') + '</p></div>' + signupBox();
		} else {
			var pc = Math.min(100, Math.round(s.today * 100 / Math.max(1, s.goal)));
			html += '<div class="epw-goal"><div><strong>Hi ' + esc(st.name) + '</strong><span>Today: ' + s.today + ' of ' + s.goal + ' new words</span></div><div class="epw-bar"><i style="width:' + pc + '%"></i></div>' +
				(s.due ? '<button type="button" class="epw-btn is-small" data-go="review">Review ' + s.due + ' Words</button>' : '<span class="epw-ok">' + ICON.check + 'No Reviews Due</span>') + '</div>' + levelBox() + missions() +
				'<button type="button" class="epw-btn is-wide is-gold epw-playbtn" data-go="play">' + ICON.play + 'Play a Quick Game</button>';
		}
		html += '<div class="epw-doors">' +
			'<button type="button" class="epw-door is-kids" data-go="kids"><span class="epw-door-k">Kids</span><strong>Play and Learn</strong><span>Word map, games and stars</span>' + ur('بچوں کے لیے کھیل') + '</button>' +
			'<button type="button" class="epw-door is-adults" data-go="adults"><span class="epw-door-k">Adults</span><strong>Word Batches</strong><span>100 words at a time, A1 to C1</span>' + ur('بڑوں کے لیے الفاظ') + '</button></div>';
		if (!guest) html += '<div class="epw-mini"><span><b>' + s.learning + '</b> Learning</span><span><b>' + s.known + '</b> Known</span><span><b>' + s.mastered + '</b> Mastered</span><button type="button" class="epw-link" data-go="report">My Report</button></div>';
		html += howBox();
		show(html);
	}

	/* ---------- adults ---------- */
	function setTile(x, title, sub) {
		var done = x.known, n = x.count, guest = S.st.tier === 'guest';
		if (!n) return '<div class="epw-tile is-soon">' + (x.img ? '<img class="epw-cover" src="' + esc(x.img) + '" alt="" loading="lazy">' : '') + '<strong>' + title + '</strong><span>' + sub + '</span><em>Coming Soon</em></div>';
		if (!x.open) return '<button type="button" class="epw-tile is-locked" data-locked="' + (guest ? 'guest' : 'paid') + '">' + (x.img ? '<img class="epw-cover" src="' + esc(x.img) + '" alt="" loading="lazy">' : '') + '<span class="epw-blur"><strong>' + title + '</strong><span>' + sub + '</span></span><span class="epw-lock">' + ICON.lock + (guest ? 'Sign Up Free' : 'Course Students') + '</span></button>';
		var pc = Math.round(done * 100 / n);
		return '<button type="button" class="epw-tile' + (pc >= 100 ? ' is-done' : '') + '" data-go="set:' + esc(x.key) + '">' + (x.img ? '<img class="epw-cover" src="' + esc(x.img) + '" alt="" loading="lazy">' : '') + '<strong>' + title + '</strong><span>' + sub + '</span>' +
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
			html += '<p class="epw-tip">Choose your situation and learn the words you need for it. ' + ur('اپنی صورتِ حال چنیں اور اس کے الفاظ سیکھیں') + '</p>';
			(st.groups || [{ name: 'Topic Packs', ur: '', packs: st.packs.map(function (p) { return p.slug; }) }]).forEach(function (g) {
				html += '<h3 class="epw-h">' + esc(g.name) + '</h3><div class="epw-grid is-packs">';
				g.packs.forEach(function (k) { var p = st.packs.filter(function (x) { return x.slug === k; })[0]; if (p) html += setTile(p, esc(p.name), ur(p.ur) + (p.say ? '<small class="epw-say">' + esc(p.say) + '</small>' : '')); });
				html += '</div>';
			});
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
			(info && info.x && info.x.say ? '<div class="epw-situ">' + (info.x.img ? '<img src="' + esc(info.x.img) + '" alt="">' : '') + '<div><strong>Your Situation</strong><p>' + esc(info.x.say) + '</p>' + ur(info.x.say_ur) + '</div></div>' : '') +
			'<p class="epw-tip"><button type="button" class="epw-link" data-how>How Words Become Mastered</button></p>' +
			'<div class="epw-stats3"><div><b>' + c.fresh + '</b>New</div><div class="is-l"><b>' + c.learning + '</b>Learning</div><div class="is-k"><b>' + c.known + '</b>Known</div><div class="is-m"><b>' + c.mastered + '</b>Mastered</div></div>' +
			'<div class="epw-actions">' +
			'<button type="button" class="epw-act" data-a="learn"><strong>Learn New Words</strong><span>"I Know It" or "Teach Me" on every word</span>' + ur('ہر لفظ پر: مجھے آتا ہے یا مجھے سکھائیں') + '</button>' +
			'<button type="button" class="epw-act" data-a="practice"' + (c.learning ? '' : ' disabled') + '><strong>Practice (' + c.learning + ')</strong><span>Games with the words you are learning</span>' + ur('جو الفاظ سیکھ رہے ہیں ان کی مشق') + '</button>' +
				'<button type="button" class="epw-act" data-a="play"><strong>Play Games</strong><span>Match Up, Quick Fire and Word Builder</span>' + ur('ان الفاظ سے گیم کھیلیں') + '</button>' +
				'<button type="button" class="epw-act" data-a="test"><strong>Test: ' + Math.min(20, c.n) + ' Questions</strong><span>Get marks for this set</span>' + ur('ٹیسٹ دیں اور نمبر حاصل کریں') + '</button>' +
			'<button type="button" class="epw-act" data-a="list"><strong>Word List</strong><span>All ' + c.n + ' words with meanings</span>' + ur('تمام الفاظ اور معنی') + '</button></div>';
		var n = show(html);
		n.querySelector('.epw-actions').addEventListener('click', function (e) {
			var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
			var a = b.getAttribute('data-a');
			if (a === 'learn') learn(key, words, info);
			if (a === 'practice') practice(key, words.filter(function (w) { return w.status === 1; }), words, function () { setHome(key, words, info); });
				if (a === 'play') games(words, info.title, 'set:' + key);
				if (a === 'test') test(key, words, info);
			if (a === 'list') wordList(key, words, info);
		});
	}
	function wordList(key, words, info) {
		var html = topbar(info ? info.title : 'Words', 'set:' + key) + '<div class="epw-list">';
		words.forEach(function (w) {
			var s = ['new', 'learning', 'known', 'mastered'][w.status || 0];
			html += '<div class="epw-row is-' + s + '">' + (w.img ? '<img class="epw-thumb" src="' + esc(w.img) + '" alt="" loading="lazy">' : '') + soundBtn(w.word) + '<div><strong>' + esc(w.word) + '</strong> <em>' + esc(w.pos) + '</em><span>' + esc(w.meaning) + '</span>' + ur(w.urdu) + '</div><small>' + s + '</small></div>';
		});
		show(html + '</div>');
	}

	/* "I Know It" / "Teach Me" cards. Swipe right = I Know It, left = Teach Me. */
	function learn(key, words, info) {
		var queue = words.filter(function (w) { return !w.status; });
		if (!queue.length) queue = words.filter(function (w) { return w.status === 1; });
		if (!queue.length) queue = words.slice();
		queue = queue.slice(0, 10);
		var i = 0, knew = 0, taught = 0; roundStart();
		function next() {
			if (i >= queue.length) return doneLearn();
			var w = queue[i];
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-count">Word ' + (i + 1) + ' of ' + queue.length + '</div>' +
				'<div class="epw-card" tabindex="0">' + pic(w) + '<div class="epw-card-word">' + esc(w.word) + '</div><div class="epw-card-pos">' + esc(w.pos) + '</div>' + soundBtn(w.word, 'is-big') + wordStep(w) + '</div>' +
				'<div class="epw-choice"><button type="button" class="epw-btn is-know" data-k="know">I Know It<span lang="ur" dir="rtl" class="epw-ur">مجھے آتا ہے</span></button>' +
				'<button type="button" class="epw-btn is-teach" data-k="teach">Teach Me<span lang="ur" dir="rtl" class="epw-ur">مجھے سکھائیں</span></button></div>' +
				'<p class="epw-tip">On a phone you can swipe: right for "I Know It", left for "Teach Me".</p>' + live());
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
					if (ok) { knew++; mark(w, 'know_ok').then(stepNow); } else { mark(w, 'know_wrong').then(stepNow); }
					reveal(w, ok ? 'Well done. You know this word.' : 'Not quite. This word goes to your learning list.', ok);
				}, 'Quick check: what does it mean?');
			}
			function teach() { taught++; mark(w, 'teach').then(stepNow); reveal(w, 'New Word for You', null); }
			function stepNow() { var d = root.querySelector('[data-step]'); if (d) d.innerHTML = wordStep(w); }
		}
		function reveal(w, head, ok) {
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-teach' + (ok === true ? ' is-ok' : ok === false ? ' is-bad' : '') + '"><div class="epw-teach-h">' + esc(head) + '</div>' + pic(w, 'is-big') +
				'<div class="epw-card-word">' + esc(w.word) + ' ' + soundBtn(w.word) + soundBtn(w.word, 'is-slow') + '</div><div class="epw-card-pos">' + esc(w.pos) + '</div>' +
				'<p class="epw-mean">' + esc(w.meaning) + '</p><p class="epw-urdu">' + ur(w.urdu) + '</p>' + '<div data-step>' + wordStep(w) + '</div>' +
				(w.example ? '<p class="epw-ex">' + highlight(w.example, w.word) + ' ' + soundBtn(w.example) + '</p>' : '') + '</div>' +
				'<button type="button" class="epw-btn is-wide" data-n>Next Word</button>' + live());
			n.querySelector('[data-n]').addEventListener('click', function () { i++; next(); });
		}
		function doneLearn() {
			var n = show(topbar(info.title, 'set:' + key) + '<div class="epw-result"><div class="epw-big">' + ICON.check + '</div><h3>' + queue.length + ' Words Done</h3>' +
				'<p>You knew ' + knew + '. You are learning ' + (queue.length - knew) + '.</p><p>' + ur('شاباش! سیکھنے والے الفاظ کل دوبارہ آئیں گے۔') + '</p>' + live() +
				'<div class="epw-row-btns"><button type="button" class="epw-btn" data-r="more">10 More Words</button>' +
				((queue.length - knew) ? '<button type="button" class="epw-btn is-ghost" data-r="practice">Practise Now</button>' : '') +
				'<button type="button" class="epw-btn is-ghost" data-go="set:' + esc(key) + '">Back to the Set</button></div></div>');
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
			return { w: w, type: type, say: w.word, prompt: '<div class="epw-q-listen">' + soundBtn(w.word, 'is-big') + '<span>Listen and Choose</span></div>', opts: opts.map(function (o) { return { ok: o === w, html: esc(o.word) }; }) };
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
			if (type === 'pic') {
				if (!w.img) return makeQ(w, pool, 'listen');
				opts = shuffle([w].concat(others(w, pool.filter(function (o) { return o.img; }), 3, 'word')));
				if (opts.length < 3) return makeQ(w, pool, 'listen');
				return { w: w, type: type, noPic: true, say: w.word, prompt: '<div class="epw-q-word">' + esc(w.word) + soundBtn(w.word) + '</div>', opts: opts.map(function (o) { return { ok: o === w, cls: 'is-pic', label: 'Picture', html: '<img src="' + esc(o.img) + '" alt="">' }; }) };
			}
			if (type === 'spell') return { w: w, type: type, prompt: '<div class="epw-q-ur">' + ur(w.urdu) + '</div><div class="epw-q-sub">' + esc(w.meaning) + ' ' + soundBtn(w.word) + '</div>' };
		return makeQ(w, pool, 'meaning');
	}
	/* Shows one question inside node n (replacing its body). done(ok) after the answer. */
	function ask(q, n, done, title) {
		var box = el('<div class="epw-q"><div class="epw-q-title">' + esc(title || '') + '</div>' + (q.noPic ? '' : pic(q.w, 'is-q')) + q.prompt + '<div class="epw-opts"></div><div class="epw-fb" role="status"></div></div>');
		var keep = n.querySelector('.epw-top');
		n.innerHTML = ''; if (keep) n.appendChild(keep); n.appendChild(box);
		if (stats()) n.appendChild(el(live()));
		if (q.say) setTimeout(function () { speak(q.say); }, 250);
		var opts = box.querySelector('.epw-opts'), fb = box.querySelector('.epw-fb'), over = false;
		function finish(ok) {
			if (over) return; over = true;
			var row = answered(ok);
			fb.className = 'epw-fb ' + (ok ? 'is-ok' : 'is-bad');
			fb.innerHTML = ok ? ICON.check + ' Right! ' + row : 'The answer: <strong>' + esc(q.w.word) + '</strong> = ' + ur(q.w.urdu) + '' + (q.noMark ? '' : '<br><small>This word goes back to Learning.</small>');
			setTimeout(function () { done(ok); }, ok ? 650 : 1700);
		}
		if (q.type === 'spell') {
			if (q.tiles) {
				var target = q.w.word.toLowerCase(), got = '';
				opts.innerHTML = '<div class="epw-slots">' + target.split('').map(function () { return '<span class="epw-slot"></span>'; }).join('') + '</div><div class="epw-tiles">' + shuffle(target.split('')).map(function (ch, i) { return '<button type="button" class="epw-tile-l" data-ch="' + esc(ch) + '">' + esc(ch) + '</button>'; }).join('') + '</div>';
				opts.addEventListener('click', function (e) {
					var b = e.target.closest('[data-ch]'); if (!b || b.disabled || over) return;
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
			var b = el('<button type="button"' + (o.label ? ' aria-label="' + o.label + ' ' + (i + 1) + '"' : '') + ' class="epw-opt ' + (o.cls || '') + '">' + o.html + '</button>');
			b.addEventListener('click', function () {
				if (over) return;
				b.classList.add(o.ok ? 'is-ok' : 'is-bad');
				if (!o.ok) opts.querySelectorAll('.epw-opt')[q.opts.indexOf(q.opts.filter(function (x) { return x.ok; })[0])].classList.add('is-ok');
				finish(o.ok);
			});
			opts.appendChild(b);
		});
	}

	/* Practice: each word until it is right once. Every answer moves the word's review day. */
	function practice(key, list, pool, back, title) {
		var queue = shuffle(list).slice(0, 15), types = ['meaning', 'urdu', 'listen', 'fill', 'spell'], right = 0, total = 0; roundStart();
		var n = show(topbar(title || 'Practice', 'home'));
		function next() {
			if (!queue.length) {
				var r = show(topbar(title || 'Practice', 'home') + '<div class="epw-result"><div class="epw-big">' + ICON.star + '</div><h3>Practice Done</h3><p>You got ' + right + ' of ' + total + ' answers right.</p><p>The words you got right are now Known. They come back in Review after 1, 3 and 7 days. If you answer them right every time, they become Mastered.</p><p>' + ur('شاباش! ہر لفظ اپنے وقت پر دوبارہ آئے گا: 1، 3 اور 7 دن بعد۔ ہر بار صحیح جواب = لفظ پکا۔') + '</p><button type="button" class="epw-btn" data-b>Continue</button></div>' + live());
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
			if (!j.words.length) return show(topbar('Review', 'home') + '<div class="epw-result"><div class="epw-big">' + ICON.check + '</div><h3>Nothing to Review Today</h3><p>' + ur('آج دہرانے کے لیے کچھ نہیں۔ نئے الفاظ سیکھیں!') + '</p><button type="button" class="epw-btn" data-go="home">Home</button></div>');
			practice('review', j.words, j.words.concat(S.pool), function () { load().then(home); }, 'Review');
		});
	}

	/* Test: up to 20 questions, marks saved. Wrong words go back to learning. */
	function test(key, words, info, kids, onDone) {
		var list = pick(words, Math.min(20, words.length)), i = 0, score = 0, wrong = []; if (!onDone) roundStart();
		var types = kids ? ['listen', 'pic', 'urdu', 'tf', 'spell'] : ['meaning', 'urdu', 'listen', 'fill', 'spell'];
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
					html += '<div class="epw-list is-small"><h4>Words to Practise ' + ur('ان الفاظ کی مشق کریں') + '</h4>';
					wrong.forEach(function (w) { html += '<div class="epw-row">' + soundBtn(w.word) + '<div><strong>' + esc(w.word) + '</strong><span>' + esc(w.meaning) + '</span>' + ur(w.urdu) + '</div></div>'; });
					html += '</div>';
				}
				html += '<div class="epw-row-btns"><button type="button" class="epw-btn" data-go="set:' + esc(key) + '">Back to the Set</button><button type="button" class="epw-btn is-ghost" data-go="report">My Report</button></div></div>';
				show(html); if (pc >= 70) confetti();
			});
		}
		next();
	}

	/* ---------- arcade games: quick play with the words of a set ---------- */
	var GAMES = {
		match: ['Match Up', 'Tap a word, then its Urdu meaning', 'لفظ اور اس کا اردو معنی ملائیں'],
		fire: ['Quick Fire', 'You have 45 seconds. How many can you get right?', '45 سیکنڈ میں زیادہ سے زیادہ جواب دیں'],
		build: ['Word Builder', 'Tap the letters in the right order', 'حروف کو صحیح ترتیب سے دبائیں'],
		picture: ['Picture Pick', 'Listen and tap the right picture', 'سنیں اور صحیح تصویر دبائیں']
	};
	function canPlay(g, words) {
		if (g === 'picture') return words.filter(function (w) { return w.img; }).length >= 4;
		if (g === 'build') return words.filter(buildable).length >= 4;
		return words.length >= 5;
	}
	function buildable(w) { return /^[a-z]{3,9}$/.test(w.word); }
	/* A quick game from the home page: random words from the sets this player can open. */
	function quickPlay() {
		show(topbar('Quick Game', 'home') + '<div class="epw-loading">Loading words...</div>');
		api('review').then(function (j) { games(j.pool || [], 'Quick Game', 'home', true); }).catch(function (e) { show(topbar('Quick Game', 'home') + '<p class="epw-err">' + esc(e.message) + '</p>'); });
	}
	/* Words the player has met come first, so games practise them. */
	function gameWords(words, n) {
		var met = shuffle(words.filter(function (w) { return w.status; })), rest = shuffle(words.filter(function (w) { return !w.status; }));
		return met.concat(rest).slice(0, n);
	}
	function games(words, title, back, loose) {
		var b = (stats() || {}).bests || {};
		var html = topbar(title, back) + '<p class="epw-tip">Choose a game. ' + ur('گیم چنیں') + '</p><div class="epw-actions">';
		Object.keys(GAMES).forEach(function (g) {
			if (!canPlay(g, words)) return;
			html += '<button type="button" class="epw-act" data-game="' + g + '"><strong>' + GAMES[g][0] + '</strong><span>' + GAMES[g][1] + '</span>' + ur(GAMES[g][2]) + (b[g] ? '<em class="epw-best">Best: ' + b[g] + '</em>' : '') + '</button>';
		});
		var n = show(html + '</div>');
		n.querySelector('.epw-actions').addEventListener('click', function (e) {
			var x = e.target.closest('[data-game]'); if (x) start(x.getAttribute('data-game'));
		});
		function start(g) { roundStart(); ROW = 0; ({ match: match, fire: fire, build: build, picture: picture })[g](); }
		function good(w) { if (!loose && w.status) mark(w, 'right'); } /* only words the player has already met move up */
		function end(g, score, total, line) {
			var pc = total ? Math.round(score * 100 / total) : (score >= 8 ? 100 : 0);
			var r = show(topbar(GAMES[g][0], back) + '<div class="epw-result"><div class="epw-big">' + ICON.star + '</div><h3>' + (total ? score + ' / ' + total : score + ' Points') + '</h3><p>' + line + '</p><p class="epw-newbest" hidden>New Best Score!</p>' +
				'<div class="epw-row-btns"><button type="button" class="epw-btn" data-e="again">Play Again</button><button type="button" class="epw-btn is-gold" data-e="other">Other Games</button><button type="button" class="epw-btn is-ghost" data-go="' + esc(back) + '">Back</button></div></div>' + (loose ? '' : live()));
			if (pc >= 70) confetti();
			api('play', { game: g, score: score, combo: ROW }).then(function (j) { setStats(j.stats); if (j.new_best && score) r.querySelector('.epw-newbest').hidden = false; }).catch(function () {});
			r.addEventListener('click', function (e) {
				var x = e.target.closest('[data-e]'); if (!x) return;
				if (x.getAttribute('data-e') === 'again') start(g); else games(words, title, back, loose);
			});
		}
		function praise(score, total) { return score === total ? 'Perfect! Every answer is right.' : score * 100 / total >= 70 ? 'Great work!' : 'Good try. Play again to do better.'; }

		/* Match Up: 2 rounds of 5 words. A point for every pair found on the first try. */
		function match() {
			var seen = {}, list = gameWords(words, words.length).filter(function (w) { if (!w.urdu || seen[w.urdu]) return false; seen[w.urdu] = 1; return true; }).slice(0, 10);
			if (list.length < 10) list = list.slice(0, 5);
			var total = list.length, score = 0, round = 0;
			(function deal() {
				var five = list.slice(round * 5, round * 5 + 5); if (!five.length) return end('match', score, total, praise(score, total));
				var left = five.length, missed = {}, sel = null, busy = false;
				var n = show(topbar('Match Up', back) + '<div class="epw-count">Round ' + (round + 1) + ' of ' + total / 5 + '</div><div class="epw-match"><div>' +
					five.map(function (w) { return '<button type="button" class="epw-opt" data-s="w" data-id="' + w.id + '">' + esc(w.word) + '</button>'; }).join('') + '</div><div>' +
					shuffle(five).map(function (w) { return '<button type="button" class="epw-opt" data-s="u" data-id="' + w.id + '">' + ur(w.urdu) + '</button>'; }).join('') + '</div></div><div class="epw-fb" role="status"></div>');
				n.querySelector('.epw-match').addEventListener('click', function (e) {
					var b = e.target.closest('.epw-opt'); if (!b || b.disabled || busy) return;
					if (b.getAttribute('data-s') === 'w') speak(b.textContent);
					if (!sel || sel.getAttribute('data-s') === b.getAttribute('data-s')) { if (sel) sel.classList.remove('is-sel'); sel = b; b.classList.add('is-sel'); return; }
					var a = sel, id = a.getAttribute('data-id'), ok = id === b.getAttribute('data-id'); sel = null; a.classList.remove('is-sel');
					var row = answered(ok), cls = ok ? 'is-ok' : 'is-bad'; a.classList.add(cls); b.classList.add(cls);
					n.querySelector('.epw-fb').innerHTML = row;
					if (ok) {
						a.disabled = b.disabled = true;
						var w = five.filter(function (x) { return String(x.id) === id; })[0];
						if (!missed[id]) { score++; good(w); }
						if (!--left) { round++; setTimeout(deal, 700); }
					} else {
						missed[(a.getAttribute('data-s') === 'w' ? a : b).getAttribute('data-id')] = 1; busy = true;
						setTimeout(function () { a.classList.remove(cls); b.classList.remove(cls); busy = false; }, 600);
					}
				});
			})();
		}

		/* Quick Fire: 45 seconds, 3 choices. Guesses are fast here, so it never moves a word up or down. */
		function fire() {
			var score = 0, right = 0, tried = 0, list = [], t0 = Date.now(), LEN = 45000, over = false;
			var n = show(topbar('Quick Fire', back) + '<div class="epw-fire"><div class="epw-bar"><i style="width:100%"></i></div><div class="epw-fire-h"><b data-t>45</b><span data-row></span><b data-p>0 Points</b></div><div class="epw-q"><div data-q></div><div class="epw-opts"></div></div></div>');
			var bar = n.querySelector('.epw-bar i'), clock = setInterval(function () {
				if (!document.body.contains(n)) { clearInterval(clock); return; }
				var ms = LEN - (Date.now() - t0); bar.style.width = Math.max(0, ms / LEN * 100) + '%'; n.querySelector('[data-t]').textContent = Math.max(0, Math.ceil(ms / 1000));
				if (ms <= 0) { clearInterval(clock); over = true; end('fire', score, 0, 'You got ' + right + ' of ' + tried + ' answers right. After 3 right answers in a row, each answer gives 2 points.'); }
			}, 200);
			(function q() {
				if (over || !document.body.contains(n)) return;
				if (!list.length) list = shuffle(gameWords(words, 40));
				var w = list.pop(), opts = shuffle([w].concat(others(w, words, 2, 'urdu'))), box = n.querySelector('.epw-opts'), done = false;
				n.querySelector('[data-q]').innerHTML = '<div class="epw-q-word">' + esc(w.word) + '</div>'; box.innerHTML = '';
				opts.forEach(function (o) {
					var b = el('<button type="button" class="epw-opt">' + ur(o.urdu) + '</button>'); box.appendChild(b);
					b.addEventListener('click', function () {
						if (done || over) return; done = true; tried++;
						var ok = o === w, row = answered(ok); if (ok) { right++; score += ROW >= 3 ? 2 : 1; }
						b.classList.add(ok ? 'is-ok' : 'is-bad'); if (!ok) box.children[opts.indexOf(w)].classList.add('is-ok');
						n.querySelector('[data-p]').textContent = score + ' Points'; n.querySelector('[data-row]').innerHTML = row;
						setTimeout(q, ok ? 260 : 900);
					});
				});
			})();
		}
		function run(g, list, type) {
			var i = 0, score = 0, n = show(topbar(GAMES[g][0], back));
			(function next() {
				if (i >= list.length) return end(g, score, list.length, praise(score, list.length));
				var w = list[i], q = makeQ(w, words, type); q.tiles = true; q.noMark = true;
				ask(q, n, function (ok) { if (ok) { score++; good(w); } i++; next(); }, (i + 1) + ' of ' + list.length);
			})();
		}
		function build() { run('build', gameWords(words.filter(buildable), 8), 'spell'); }
		function picture() { run('picture', gameWords(words.filter(function (w) { return w.img; }), 8), 'pic'); }
	}

	/* ---------- kids ---------- */
	/* ---------- kids word map: a garden that grows, a town that gets built ---------- */
	function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
	var PETALS = ['#f472b6', '#facc15', '#fb923c', '#a78bfa', '#f87171', '#60a5fa', '#f9a8d4', '#fde047', '#c084fc', '#fb7185'];
	function plant(stars, color) {
		var soil = '<ellipse cx="40" cy="70" rx="30" ry="9" fill="#7c4a24"/><ellipse cx="40" cy="67" rx="27" ry="7" fill="#9a5b2c"/><ellipse cx="34" cy="65" rx="8" ry="2" fill="#b4743e" opacity=".7"/>';
		var leaf = function (x, y, r, s) { var f = function (v) { return (+v).toFixed(1); }, tx = f(x + 22 * s), ty = f(y - 4 * r);
			return '<path d="M' + x + ' ' + y + 'Q' + f(x + 12 * s) + ' ' + f(y - 10 * r) + ' ' + tx + ' ' + ty + 'Q' + f(x + 12 * s) + ' ' + f(y + 5 * r) + ' ' + x + ' ' + y + 'z" fill="#22a447"/><path d="M' + x + ' ' + y + 'Q' + f(x + 11 * s) + ' ' + f(y - 4 * r) + ' ' + tx + ' ' + ty + '" stroke="#15803d" stroke-width="1" fill="none"/>'; };
		var g = '';
		if (stars <= 0) g = '<path d="M40 66v-9" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>' + leaf(40, 58, .7, -.6) + leaf(40, 58, .7, .6);
		else if (stars === 1) g = '<path d="M40 66V40" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/>' + leaf(40, 58, 1, -1) + leaf(40, 50, 1, 1) + leaf(40, 43, .8, -.8);
		else if (stars === 2) g = '<path d="M40 66V30" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/>' + leaf(40, 60, 1, -1) + leaf(40, 52, 1, 1) + leaf(40, 44, .9, -.9) +
			'<ellipse cx="40" cy="24" rx="7" ry="10" fill="' + color + '"/><path d="M33 28q7 6 14 0l-2 6h-10z" fill="#22a447"/>';
		else {
			var p = '';
			for (var k = 0; k < 8; k++) p += '<ellipse cx="40" cy="12" rx="6.5" ry="11" fill="' + color + '" transform="rotate(' + (k * 45) + ' 40 23)"/>';
			g = '<path d="M40 66V30" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/>' + leaf(40, 60, 1, -1) + leaf(40, 52, 1, 1) + leaf(40, 44, .9, -.9) +
				'<g class="epw-bloom">' + p + '<circle cx="40" cy="23" r="7.5" fill="#fbbf24"/><circle cx="37.5" cy="20.5" r="2.2" fill="#fde68a"/></g>';
		}
		return '<svg class="epw-plant" viewBox="0 0 80 80" aria-hidden="true">' + soil + g + '</svg>';
	}
	function house(stars, color) {
		var base = '<ellipse cx="40" cy="72" rx="32" ry="6" fill="rgba(0,0,0,.18)"/><rect x="10" y="64" width="60" height="8" rx="2" fill="#9ca3af"/><rect x="10" y="64" width="60" height="3" fill="#d1d5db"/>';
		var g = '';
		if (stars <= 0) g = '<path d="M18 64V40M62 64V40M18 42h44" stroke="#d97706" stroke-width="3" stroke-dasharray="4 3"/><rect x="34" y="50" width="12" height="14" fill="#fbbf24"/>';
		else {
			g = '<rect x="16" y="36" width="48" height="28" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/><rect x="16" y="36" width="10" height="28" fill="#fde68a"/>' +
				'<rect x="35" y="46" width="11" height="18" rx="1" fill="#92400e"/><rect x="21" y="43" width="9" height="8" fill="' + (stars === 3 ? '#fde047' : '#bae6fd') + '" stroke="#b45309"/><rect x="51" y="43" width="9" height="8" fill="' + (stars === 3 ? '#fde047' : '#bae6fd') + '" stroke="#b45309"/>';
			if (stars >= 2) g += '<path d="M10 38L40 14l30 24z" fill="' + color + '"/><path d="M10 38L40 14l6 5-28 21z" fill="rgba(255,255,255,.25)"/>';
			if (stars === 3) g += '<path d="M54 24V6" stroke="#6b7280" stroke-width="2"/><path d="M54 6h13l-4 4 4 4H54z" fill="#ef4444" class="epw-flag"/>';
		}
		return '<svg class="epw-plant" viewBox="0 0 80 80" aria-hidden="true">' + base + g + '</svg>';
	}
	function gate() {
		return '<svg class="epw-plant" viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="70" rx="30" ry="8" fill="#a16207" opacity=".55"/>' +
			'<g fill="#c08a4a" stroke="#7c4a24" stroke-width="1.2"><rect x="14" y="36" width="8" height="34" rx="1"/><rect x="58" y="36" width="8" height="34" rx="1"/><rect x="26" y="40" width="6" height="30"/><rect x="37" y="40" width="6" height="30"/><rect x="48" y="40" width="6" height="30"/><rect x="14" y="46" width="52" height="5"/><rect x="14" y="60" width="52" height="5"/></g>' +
			'<g transform="translate(29 18)"><rect x="3" y="10" width="16" height="13" rx="3" fill="#5b2a86"/><path d="M6 10V7a5 5 0 0 1 10 0v3" stroke="#5b2a86" stroke-width="2.6" fill="none"/></g></svg>';
	}
	function tree(x, y, s, town) {
		var t = '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 18 * s + '" ry="' + 5 * s + '" fill="rgba(0,0,0,.15)"/><rect x="' + (x - 3 * s) + '" y="' + (y - 20 * s) + '" width="' + 6 * s + '" height="' + 22 * s + '" rx="2" fill="#8b5a2b"/>';
		return t + '<circle cx="' + (x - 8 * s) + '" cy="' + (y - 24 * s) + '" r="' + 12 * s + '" fill="' + (town ? '#15803d' : '#16a34a') + '"/><circle cx="' + (x + 8 * s) + '" cy="' + (y - 24 * s) + '" r="' + 12 * s + '" fill="#15803d"/>' +
			'<circle cx="' + x + '" cy="' + (y - 36 * s) + '" r="' + 14 * s + '" fill="#22c55e"/><circle cx="' + (x - 5 * s) + '" cy="' + (y - 40 * s) + '" r="' + 5 * s + '" fill="#4ade80" opacity=".8"/>';
	}
	function flowerDot(x, y, c) {
		var p = '';
		for (var k = 0; k < 5; k++) { var a = k * 1.2566; p += '<circle cx="' + (x + Math.cos(a) * 3.2).toFixed(1) + '" cy="' + (y + Math.sin(a) * 3.2).toFixed(1) + '" r="2.6" fill="' + c + '"/>'; }
		return p + '<circle cx="' + x + '" cy="' + y + '" r="1.8" fill="#fef08a"/>';
	}
	function curve(pts) {
		var d = 'M' + pts[0][0] + ' ' + pts[0][1];
		for (var i = 0; i < pts.length - 1; i++) {
			var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
			d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ',' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ',' + p2[0] + ' ' + p2[1];
		}
		return d;
	}
	function scene(w, wi, start, tier, nextKey) {
		var town = wi > 0, W = 400, GAP = 140, TOP = 210, n = w.stations.length, H = TOP + (n - 1) * GAP + 150, R = rng(wi * 97 + 7);
		var pts = [[200, 120]], i, x, y, bg = '', deco = '';
		var pos = w.stations.map(function (s, i) { var r = (i >> 1) % 2 ? 18 : 0; return [i % 2 ? 292 - r : 108 + r, TOP + i * GAP]; });
		pts = pts.concat(pos); pts.push([200, H + 10]);
		var path = curve(pts);
		/* sky and far land */
		bg += '<defs><linearGradient id="epw-sky' + wi + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (town ? '#bfdbfe' : '#bae6fd') + '"/><stop offset="1" stop-color="#f0f9ff"/></linearGradient>' +
			'<linearGradient id="epw-gr' + wi + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (town ? '#bef264' : '#a3e635') + '"/><stop offset=".25" stop-color="' + (town ? '#86c95a' : '#84cc16') + '"/><stop offset="1" stop-color="' + (town ? '#5fa64a' : '#4d9a2a') + '"/></linearGradient>' +
			'<radialGradient id="epw-sun' + wi + '"><stop offset=".55" stop-color="#fde047"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient></defs>';
		bg += '<rect width="' + W + '" height="140" fill="url(#epw-sky' + wi + ')"/><circle cx="335" cy="46" r="40" fill="url(#epw-sun' + wi + ')"/><circle cx="335" cy="46" r="20" fill="#facc15"/>';
		bg += '<g class="epw-cloud" fill="#fff"><ellipse cx="80" cy="44" rx="30" ry="12"/><ellipse cx="98" cy="36" rx="20" ry="14"/><ellipse cx="64" cy="38" rx="14" ry="10"/></g>' +
			'<g class="epw-cloud is-2" fill="#fff" opacity=".9"><ellipse cx="220" cy="28" rx="24" ry="9"/><ellipse cx="234" cy="22" rx="14" ry="10"/></g>';
		if (town) {
			var bx = 0, hues = ['#c4b5fd', '#fca5a5', '#93c5fd', '#fdba74', '#a5b4fc', '#f9a8d4', '#86efac'];
			while (bx < W) { var bw = 34 + R() * 26, bh = 40 + R() * 55, c = hues[Math.floor(R() * hues.length)]; bg += '<rect x="' + bx.toFixed(0) + '" y="' + (128 - bh).toFixed(0) + '" width="' + bw.toFixed(0) + '" height="' + (bh + 12).toFixed(0) + '" fill="' + c + '" opacity=".85"/>';
				for (var wy = 128 - bh + 8; wy < 118; wy += 14) for (var wx = bx + 6; wx < bx + bw - 10; wx += 12) bg += '<rect x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="6" height="7" fill="#fff" opacity=".7"/>';
				bx += bw + 4; }
		} else {
			bg += '<path d="M0 118Q60 80 130 104T260 96T400 100V140H0z" fill="#86efac"/><path d="M0 128Q90 100 190 120T400 114V150H0z" fill="#4ade80"/>';
		}
		bg += '<rect y="126" width="' + W + '" height="' + (H - 126) + '" fill="url(#epw-gr' + wi + ')"/>';
		for (y = 150; y < H; y += 46) bg += '<path d="M0 ' + y + 'L' + W + ' ' + (y - 30) + 'v16L0 ' + (y + 16) + 'z" fill="#fff" opacity=".05"/>';
		if (!town) { bg += '<g fill="#a16207">'; for (x = 6; x < W; x += 22) bg += '<rect x="' + x + '" y="124" width="6" height="18" rx="2"/>'; bg += '<rect x="0" y="128" width="' + W + '" height="3"/><rect x="0" y="136" width="' + W + '" height="3"/></g>'; }
		/* the path */
		if (town) bg += '<path d="' + path + '" stroke="#4b5563" stroke-width="46" fill="none" stroke-linecap="round"/><path d="' + path + '" stroke="#6b7280" stroke-width="38" fill="none" stroke-linecap="round"/><path d="' + path + '" stroke="#fff" stroke-width="3" stroke-dasharray="14 12" fill="none" opacity=".9"/>';
		else bg += '<path d="' + path + '" stroke="#c99a5b" stroke-width="44" fill="none" stroke-linecap="round" transform="translate(0 4)" opacity=".5"/><path d="' + path + '" stroke="#e8c48a" stroke-width="40" fill="none" stroke-linecap="round"/><path d="' + path + '" stroke="#f6dcae" stroke-width="16" stroke-dasharray="2 26" stroke-linecap="round" fill="none"/>';
		/* side decoration, away from the path and the stops */
		pos.forEach(function (p, i) {
			var side = i % 2 ? 46 + R() * 22 : 340 + R() * 22;
			deco += tree(side, p[1] + 10 + R() * 20, .9 + R() * .3, town);
			for (var k = 0; k < 4; k++) {
				var fx = (i % 2 ? 20 + R() * 90 : 300 + R() * 90), fy = p[1] + 40 + R() * 70;
				if (town) deco += k ? '' : '<g><rect x="' + (fx - 1.5).toFixed(0) + '" y="' + (fy - 30).toFixed(0) + '" width="3" height="32" fill="#374151"/><circle cx="' + fx.toFixed(0) + '" cy="' + (fy - 32).toFixed(0) + '" r="5" fill="#fde68a"/></g>';
				else deco += flowerDot(+fx.toFixed(0), +fy.toFixed(0), PETALS[Math.floor(R() * PETALS.length)]);
			}
			if (!town && i % 3 === 1) deco += '<ellipse cx="' + (i % 2 ? 62 : 338) + '" cy="' + (p[1] + 92) + '" rx="22" ry="12" fill="#16a34a"/><ellipse cx="' + (i % 2 ? 54 : 330) + '" cy="' + (p[1] + 88) + '" rx="10" ry="6" fill="#22c55e"/>';
		});
		var html = '<div class="epw-scene' + (town ? ' is-town' : ' is-garden') + '" style="aspect-ratio:' + W + '/' + H + '">' +
			'<svg class="epw-scene-bg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + bg + deco + '</svg>';
		if (!town) html += '<span class="epw-fly" style="left:20%;top:' + ((TOP + GAP * .5) / H * 100).toFixed(1) + '%"></span><span class="epw-fly is-2" style="left:72%;top:' + ((TOP + GAP * 3.5) / H * 100).toFixed(1) + '%"></span>';
		html += '<div class="epw-gatesign">' + esc(w.name) + '<em>' + esc(w.level) + '</em></div>';
		w.stations.forEach(function (s, i) {
			var p = pos[i], st = 'left:' + (p[0] / W * 100).toFixed(2) + '%;top:' + (p[1] / H * 100).toFixed(2) + '%', num = start + i + 1, color = PETALS[(start + i) % PETALS.length];
			var stars = '<span class="epw-sstars">' + [0, 1, 2].map(function (k) { return '<i class="' + (k < s.stars ? 'is-on' : '') + '">' + ICON.star + '</i>'; }).join('') + '</span>';
			if (!s.count) html += '<div class="epw-spot is-soon" style="' + st + '">' + (town ? house(0, color) : plant(-1, color)) + '<span class="epw-sign"><b>' + num + '</b><strong>' + esc(s.name) + '</strong><small>Coming Soon</small></span></div>';
			else if (!s.open) html += '<button type="button" class="epw-spot is-locked" style="' + st + '" data-locked="' + (tier === 'guest' ? 'guest' : 'paid') + '" aria-label="' + esc(s.name) + ': locked">' + gate() + '<span class="epw-sign"><b>' + num + '</b><strong>' + esc(s.name) + '</strong><small>' + (tier === 'guest' ? 'Sign Up Free' : 'Course Students') + '</small></span></button>';
			else html += '<button type="button" class="epw-spot' + (s.stars === 3 ? ' is-done' : '') + (s.key === nextKey ? ' is-next' : '') + '" style="' + st + '" data-go="set:' + esc(s.key) + '">' + (s.key === nextKey ? '<span class="epw-here">Start Here</span>' : '') +
				(town ? house(s.stars, color) : plant(s.stars, color)) + '<span class="epw-sign"><b>' + num + '</b><strong>' + esc(s.name) + '</strong>' + stars + '</span></button>';
		});
		return html + '</div>';
	}
	var SOON = {
		city: '<rect x="20" y="30" width="22" height="40" fill="#93c5fd"/><rect x="46" y="16" width="18" height="54" fill="#60a5fa"/><rect x="68" y="36" width="24" height="34" fill="#93c5fd"/><rect x="96" y="24" width="16" height="46" fill="#3b82f6"/>',
		hills: '<path d="M0 70Q30 20 60 50T120 40V70z" fill="#4ade80"/><path d="M0 70Q50 40 90 60T120 56V70z" fill="#16a34a"/>',
		island: '<ellipse cx="60" cy="62" rx="44" ry="10" fill="#fcd34d"/><path d="M60 58V30" stroke="#92400e" stroke-width="4"/><path d="M60 30q-18-6-26 6M60 30q18-6 26 6M60 30q-8-14-20-14M60 30q8-14 20-14" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/>',
		mountain: '<path d="M0 70L40 18l22 26 14-14 44 40z" fill="#a78bfa"/><path d="M40 18l10 12-6 4-6-4-6 6z M76 30l7 7-5 3z" fill="#fff"/>'
	};
	function kids() {
		var st = S.st, html = topbar('Word Map', 'home'), idx = 0, nextKey = null, total = 0, got = 0;
		st.worlds.forEach(function (w) { w.stations.forEach(function (s) { if (s.count && s.open) { total += 3; got += s.stars; if (!nextKey && s.stars < 3) nextKey = s.key; } }); });
		if (st.tier === 'guest') html += signupBox();
		else if (total) html += '<div class="epw-garden-sum">' + ICON.star + '<span><b>' + got + ' / ' + total + '</b> stars. Every game makes your garden grow!</span></div>';
		html += '<div class="epw-worlds">';
		st.worlds.forEach(function (w, wi) {
			if (w.stations.length) { html += scene(w, wi, idx, st.tier, nextKey); idx += w.stations.length; }
			else html += '<div class="epw-soonworld is-' + esc(w.slug || '') + '"><svg viewBox="0 0 120 70" aria-hidden="true">' + (SOON[w.slug] || SOON.hills) + '</svg><div><strong>' + esc(w.name) + '</strong><em>' + esc(w.level) + '</em><span>' + ICON.lock + 'Coming Soon</span></div></div>';
		});
		show(html + '</div>');
	}
	/* A station: meet the words, then a game of 10 questions, then stars. */
	function station(key, words, info) {
		var i = 0; roundStart();
		function meet() {
			if (i >= words.length) return play();
			var w = words[i];
			var n = show(topbar(info.title, 'kids') + '<div class="epw-count">Meet the Words: ' + (i + 1) + ' / ' + words.length + '</div>' +
				'<div class="epw-kcard">' + pic(w, 'is-big') + '<div class="epw-card-word">' + esc(w.word) + '</div>' + soundBtn(w.word, 'is-big') + '<p class="epw-urdu">' + ur(w.urdu) + '</p><p class="epw-ex">' + highlight(w.example, w.word) + ' ' + soundBtn(w.example) + '</p></div>' +
				'<div class="epw-row-btns"><button type="button" class="epw-btn is-wide" data-n>Next</button>' + (i === 0 && words.every(function (x) { return x.status; }) ? '<button type="button" class="epw-btn is-ghost" data-p>Skip to the Game</button><button type="button" class="epw-btn is-gold" data-g>More Games</button>' : '') + '</div>' + live());
			speak(w.word);
			if (!w.status) mark(w, 'teach');
			n.querySelector('[data-n]').addEventListener('click', function () { i++; meet(); });
			var p = n.querySelector('[data-p]'); if (p) { p.addEventListener('click', play); n.querySelector('[data-g]').addEventListener('click', function () { games(words, info.title, 'kids'); }); }
		}
		function play() {
			test(key, words, info, true, function (score, total, wrong) {
				words.forEach(function (w) { if (wrong.indexOf(w) < 0) mark(w, 'right'); });
				var pc = Math.round(score * 100 / total), stars = pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 50 ? 1 : 0;
				api('play', { game: 'kids', score: score, combo: ROW }).then(function (j) { setStats(j.stats); }).catch(function () {});
				if (stars) confetti();
				var n = show(topbar(info.title, 'kids') + '<div class="epw-result is-kids"><div class="epw-stars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < stars ? 'is-on' : '') + '">' + ICON.star + '</span>'; }).join('') + '</div>' +
					'<h3>' + (stars === 3 ? 'Super Star!' : stars ? 'Well Done!' : 'Good Try!') + '</h3><p>' + score + ' / ' + total + ' right. +' + score * 2 + ' XP</p><p>' + ur(stars ? 'زبردست! اگلا اسٹیشن کھیلیں۔' : 'دوبارہ کوشش کریں!') + '</p>' +
					'<div class="epw-row-btns"><button type="button" class="epw-btn" data-go="kids">Back to the Map</button><button type="button" class="epw-btn is-ghost" data-go="set:' + esc(key) + '">Play Again</button><button type="button" class="epw-btn is-gold" data-g>More Games</button></div></div>' + live());
				n.querySelector('[data-g]').addEventListener('click', function () { games(words, info.title, 'kids'); });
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
			var html = topbar('My Report', 'home') + levelBox() +
				'<div class="epw-stats3"><div class="is-l"><b>' + s.learning + '</b>Learning</div><div class="is-k"><b>' + s.known + '</b>Known</div><div class="is-m"><b>' + s.mastered + '</b>Mastered</div><div><b>' + s.streak + '</b>Day Streak</div></div>' +
				'<p class="epw-tip"><button type="button" class="epw-link" data-how>How Words Become Mastered</button></p>';
			html += badges(j) + '<h3 class="epw-h">Test Marks</h3>';
			if (!j.tests.length) html += '<p class="epw-tip">No tests yet. Open a batch and take its test.</p>';
			else {
				html += '<table class="epw-table"><thead><tr><th>Set</th><th>Marks</th><th>Date</th></tr></thead><tbody>';
				j.tests.forEach(function (t) { var pc = Math.round(t.score * 100 / t.total); html += '<tr><td>' + esc(names[t.set_key] || t.set_key) + '</td><td class="' + (pc >= 70 ? 'is-ok' : 'is-bad') + '">' + t.score + ' / ' + t.total + ' (' + pc + '%)</td><td>' + esc(String(t.created).slice(0, 10)) + '</td></tr>'; });
				html += '</tbody></table>';
			}
			if (j.hard.length) {
				html += '<h3 class="epw-h">Hard Words for You</h3><div class="epw-list is-small">';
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
		if (MAIL && S.st.tier === 'guest') { home(); var mb = root.querySelector('#epw-signup'); if (mb) mb.scrollIntoView({ block: 'center' }); return; }
		if (start === 'kids') return kids();
		if (start === 'adults') return adults('adults');
		home();
	}).catch(function () { root.innerHTML = '<p class="epw-err">WordPower could not load. Please refresh the page.</p>'; });
})();
