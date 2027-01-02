/* Easy Peasy LMS: practice inside lessons (Check, Show Correct Answers, Try Again, Reset, score, progress). */
(function () {
	'use strict';
	function norm(s) {
		return String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/[ .!?,;:]+$/, '');
	}
	function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
	function btn(txt, cls) { var b = el('button', 'epe-btn epe-btn-small ' + (cls || ''), txt); b.type = 'button'; return b; }
	/* ----- Listening: a recording when there is one, else the best voice of this browser, line by line. ----- */
	var ACC = 'uk', RUN = 0, AUDIO = null, OFF = null;
	try { ACC = localStorage.getItem('epeAccent') === 'us' ? 'us' : 'uk'; } catch (e) {}
	function stop() {
		RUN++;
		if (AUDIO) { AUDIO.pause(); AUDIO = null; }
		try { speechSynthesis.cancel(); } catch (e) {}
		if (OFF) { OFF(); OFF = null; }
	}
	var WOMEN = /female|aria|jenny|ava|emma|michelle|ana\b|zira|samantha|sonia|libby|maisie|hazel|susan|kate|serena|martha|google us english/i;
	var MEN = /\bmale|guy|davis|andrew|brian|christopher|eric|roger|steffan|david|mark\b|alex|ryan|thomas|george|daniel|arthur|oliver/i;
	function voiceFor(slot, acc) {
		var vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
		var re = acc === 'us' ? /^en[-_]US/i : /^en[-_]GB/i;
		var own = vs.filter(function (v) { return re.test(v.lang); });
		var good = own.filter(function (v) { return /natural|online|premium|enhanced|google/i.test(v.name); });
		var want = slot.charAt(0) === 'f' ? WOMEN : MEN;
		var fit = function (l) { return l.filter(function (v) { return want.test(v.name) && !(want === MEN && /female/i.test(v.name)); }); };
		var list = fit(good); if (!list.length) list = fit(own); if (!list.length) list = good.length ? good : own;
		return { v: list[(parseInt(slot.charAt(1), 10) - 1) % (list.length || 1)] || null, sure: fit(own).length > 0 };
	}
	function speakLines(lines, slow, done, acc) {
		var me = RUN, i = 0;
		(function next() {
			if (me !== RUN) return;
			if (i >= lines.length) { done(); return; }
			var x = lines[i++], p = voiceFor(x[0], acc), u = new SpeechSynthesisUtterance(x[1]);
			if (p.v) u.voice = p.v;
			u.lang = p.v ? p.v.lang : (acc === 'us' ? 'en-US' : 'en-GB');
			u.rate = slow ? 0.7 : 0.95;
			if (!p.sure) u.pitch = x[0].charAt(0) === 'f' ? 1.15 : 0.8;
			u.onend = function () { setTimeout(next, 300); };
			u.onerror = function () { if (me === RUN) done(); };
			speechSynthesis.speak(u);
		})();
	}
	function play(data, slow, done, acc) {
		acc = acc || ACC; stop(); OFF = done;
		var fin = function () { if (OFF === done) OFF = null; done(); };
		var synth = function () { if ('speechSynthesis' in window) speakLines(data.lines, slow, fin, acc); else fin(); };
		var url = data.files && data.files[acc];
		if (!url) { synth(); return; }
		var me = RUN, a = AUDIO = new Audio(url), fell = false;
		var fall = function () { if (fell || me !== RUN) return; fell = true; AUDIO = null; synth(); };
		a.preservesPitch = a.webkitPreservesPitch = true;
		a.defaultPlaybackRate = a.playbackRate = slow ? 0.75 : 1;
		a.onended = function () { if (me === RUN) { AUDIO = null; fin(); } };
		a.onerror = fall;
		var p = a.play(); if (p && p.catch) p.catch(fall);
	}

	function setupItem(q) {
		if (q.classList.contains('epe-pq-choice')) {
			q.querySelectorAll('.epe-pq-opt').forEach(function (o) {
				o.addEventListener('click', function () {
					if (q.classList.contains('is-locked')) return;
					q.querySelectorAll('.epe-pq-opt').forEach(function (x) { x.classList.remove('is-sel'); });
					o.classList.add('is-sel');
					q.classList.remove('is-empty');
				});
			});
		} else {
			var f = q.querySelector('input,textarea');
			f.addEventListener('input', function () { q.classList.remove('is-empty'); });
		}
	}
	function value(q) {
		if (q.classList.contains('epe-pq-choice')) { var s = q.querySelector('.epe-pq-opt.is-sel'); return s ? s.textContent : ''; }
		return q.querySelector('input,textarea').value;
	}
	function answers(q) { try { return JSON.parse(q.getAttribute('data-a') || '[]'); } catch (e) { return []; } }
	// 1.30.0: in a choice the capital letters and the end mark count ("Monday" / "monday"); a typed answer stays flexible
	function same(q, x, a) { return q.classList.contains('epe-pq-choice') ? String(x).trim() === String(a).trim() : norm(x) === norm(a); }
	function isRight(q) { var v = value(q); return v.trim() !== '' && answers(q).some(function (a) { return same(q, v, a); }); }
	function lock(q, on) {
		q.classList.toggle('is-locked', on);
		var f = q.querySelector('input,textarea'); if (f) f.readOnly = on;
	}
	function clear(q) {
		q.classList.remove('is-right', 'is-wrong', 'is-shown', 'is-empty', 'is-locked', 'is-done');
		if (q.classList.contains('epe-pq-choice')) q.querySelectorAll('.epe-pq-opt').forEach(function (x) { x.classList.remove('is-sel', 'is-answer'); });
		else { var f = q.querySelector('input,textarea'); f.value = ''; f.readOnly = false; }
		var fix = q.querySelector('.epe-pq-fix'); if (fix) fix.remove();
	}
	function showFix(q) {
		if (q.querySelector('.epe-pq-fix')) return;
		if (q.classList.contains('epe-pq-choice')) {
			var a = answers(q)[0];
			q.querySelectorAll('.epe-pq-opt').forEach(function (x) { if (same(q, x.textContent, a)) x.classList.add('is-answer'); });
		} else if (q.classList.contains('epe-pq-gap')) {
			q.appendChild(el('span', 'epe-pq-fix', answers(q).join(' / ')));
		}
	}

	function setupSection(sec, lesson) {
		var items = [].slice.call(sec.querySelectorAll('.epe-pq'));
		var scored = items.filter(function (q) { return !q.classList.contains('epe-pq-write'); });
		items.forEach(setupItem);
		var bar = el('div', 'epe-pq-bar');
		var msg = el('div', 'epe-pq-msg');
		var check = btn('Check Answers'), show = btn('Show Correct Answers', 'epe-btn-light'), again = btn('Try Again', 'epe-btn-light'), reset = btn('Reset', 'epe-btn-light');
		show.hidden = again.hidden = true;
		bar.appendChild(check); bar.appendChild(show); bar.appendChild(again); bar.appendChild(reset);
		var body = sec.querySelector('.epe-sec-body') || sec;
		body.appendChild(bar); body.appendChild(msg);
		var warned = false;
		sec.epeState = { total: scored.length, score: 0, checked: false };

		check.addEventListener('click', function () {
			var open = items.filter(function (q) { return !q.classList.contains('is-locked'); });
			var empty = open.filter(function (q) { return norm(value(q)) === ''; });
			if (empty.length && !warned) {
				empty.forEach(function (q) { q.classList.add('is-empty'); });
				msg.className = 'epe-pq-msg is-warn';
				msg.textContent = empty.length + (empty.length > 1 ? ' answers are' : ' answer is') + ' empty. Fill them in, or press Check Answers again to check anyway.';
				warned = true;
				return;
			}
			warned = false;
			open.forEach(function (q) {
				q.classList.remove('is-empty');
				if (q.classList.contains('epe-pq-write')) {
					lock(q, true); q.classList.add('is-done');
					var m = q.getAttribute('data-model');
					if (m && !q.querySelector('.epe-pq-model')) { var box = el('div', 'epe-pq-model'); box.appendChild(el('strong', '', 'Model answer: ')); box.appendChild(document.createTextNode(m)); q.appendChild(box); }
					return;
				}
				var ok = isRight(q);
				q.classList.toggle('is-right', ok); q.classList.toggle('is-wrong', !ok);
				lock(q, true);
			});
			var right = scored.filter(function (q) { return q.classList.contains('is-right'); }).length;
			var wrong = scored.length - right;
			if (!sec.epeState.checked) { sec.epeState.score = right; sec.epeState.checked = true; }
			msg.className = 'epe-pq-msg ' + (wrong ? 'is-some' : 'is-good');
			msg.textContent = scored.length
				? right + ' / ' + scored.length + ' right (' + Math.round(100 * right / scored.length) + '%).' + (wrong ? ' Try Again changes only the wrong answers.' : ' Excellent work!')
				: 'Compare your answer with the model answer.';
			show.hidden = again.hidden = !wrong;
			check.hidden = items.every(function (q) { return q.classList.contains('is-locked'); });
			lesson.update();
		});
		show.addEventListener('click', function () {
			scored.forEach(function (q) { if (q.classList.contains('is-wrong')) { showFix(q); q.classList.add('is-shown'); } });
			show.hidden = true;
		});
		again.addEventListener('click', function () {
			scored.forEach(function (q) { if (q.classList.contains('is-wrong')) clear(q); });
			show.hidden = again.hidden = true; check.hidden = false;
			msg.textContent = ''; msg.className = 'epe-pq-msg';
			var first = sec.querySelector('.epe-pq:not(.is-locked) input, .epe-pq:not(.is-locked) .epe-pq-opt');
			if (first) first.focus();
		});
		reset.addEventListener('click', function () {
			items.forEach(clear);
			var models = sec.querySelectorAll('.epe-pq-model'); models.forEach(function (m) { m.remove(); });
			sec.epeState.checked = false; sec.epeState.score = 0;
			show.hidden = again.hidden = true; check.hidden = false;
			msg.textContent = ''; msg.className = 'epe-pq-msg';
			lesson.update();
		});
	}

	function addListen(sec) {
		var body = sec.querySelector('.epe-sec-body'), data;
		try { data = JSON.parse(sec.getAttribute('data-listen')); } catch (e) { return; }
		if (!body || !data || !data.lines || !data.lines.length) return;
		if (!('speechSynthesis' in window) && !(data.files && (data.files.us || data.files.uk))) return;
		var row = el('div', 'epe-pq-listen');
		var a = btn('Listen', 'epe-btn-light'), b = btn('Listen Slowly', 'epe-btn-light'), s = btn('Stop', 'epe-btn-light');
		var start = function (x, slow) { play(data, slow, function () { x.classList.remove('is-playing'); }); x.classList.add('is-playing'); };
		a.addEventListener('click', function () { start(a, false); });
		b.addEventListener('click', function () { start(b, true); });
		s.addEventListener('click', stop);
		var acc = el('div', 'epe-accent'); acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Accent');
		acc.appendChild(el('span', '', 'Accent'));
		[['us', 'American'], ['uk', 'British']].forEach(function (x) {
			var c = btn(x[1], 'epe-btn-light epe-accent-btn'); c.setAttribute('data-acc', x[0]);
			c.addEventListener('click', function () {
				stop(); ACC = x[0]; try { localStorage.setItem('epeAccent', ACC); } catch (e) {}
				markAccent();
			});
			acc.appendChild(c);
		});
		row.appendChild(a); row.appendChild(b); row.appendChild(s); row.appendChild(acc);
		body.insertBefore(row, body.firstChild);
	}
	function markAccent() {
		document.querySelectorAll('.epe-accent-btn').forEach(function (c) { var on = c.getAttribute('data-acc') === ACC; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
	}

	function setupLesson(root) {
		var secs = [].slice.call(root.querySelectorAll('.epe-has-practice'));
		if (!secs.length) return;
		var top = el('div', 'epe-pq-progress');
		var label = el('div', 'epe-pq-progress-label');
		var track = el('div', 'epe-pq-track'); var fill = el('div', 'epe-pq-fill'); track.appendChild(fill);
		top.appendChild(label); top.appendChild(track);
		root.insertBefore(top, root.firstChild);
		var total = el('div', 'epe-pq-total');
		root.appendChild(total);
		var lesson = {
			update: function () {
				var done = secs.filter(function (s) { return s.epeState && s.epeState.checked; });
				var sc = 0, tt = 0;
				secs.forEach(function (s) { if (s.epeState) { tt += s.epeState.total; sc += s.epeState.checked ? s.epeState.score : 0; } });
				fill.style.width = Math.round(100 * done.length / secs.length) + '%';
				label.textContent = 'Practice: ' + done.length + ' of ' + secs.length + ' parts checked';
				if (done.length === secs.length && tt) {
					total.className = 'epe-pq-total is-on';
					total.textContent = 'Lesson score: ' + sc + ' / ' + tt + ' (' + Math.round(100 * sc / tt) + '%). This counts your first check of each part.';
				} else {
					total.className = 'epe-pq-total';
					total.textContent = '';
				}
			}
		};
		secs.forEach(function (s) { setupSection(s, lesson); });
		root.querySelectorAll('[data-listen]').forEach(addListen);
		markAccent();
		lesson.update();
	}

	/* ----- American And British English: two recordings for every word, and a small ear test. ----- */
	function setupAccents(card) {
		var plays = [].slice.call(card.querySelectorAll('.epe-ab-play')), ask = card.querySelector('.epe-ab-ask'), res = card.querySelector('.epe-ab-res');
		var picks = [].slice.call(card.querySelectorAll('.epe-ab-pick')), now = null, right = 0, all = 0;
		var clip = function (b, mark) {
			var side = b.parentNode, acc = b.getAttribute('data-acc'), d = { lines: [['f1', side.querySelector('.epe-ab-word').textContent + '. ' + side.querySelector('.epe-ab-ex').textContent]], files: {} };
			d.files[acc] = b.getAttribute('data-src');
			play(d, false, function () { mark.classList.remove('is-playing'); }, acc); mark.classList.add('is-playing');
		};
		plays.forEach(function (b) { b.addEventListener('click', function () { clip(b, b); }); });
		ask.addEventListener('click', function () {
			if (!now) now = plays[Math.floor(Math.random() * plays.length)];
			res.textContent = ''; picks.forEach(function (p) { p.disabled = false; }); clip(now, ask); ask.textContent = 'Play Again';
		});
		picks.forEach(function (p) { p.addEventListener('click', function () {
			if (!now) return;
			var ok = p.getAttribute('data-acc') === now.getAttribute('data-acc'), side = now.parentNode; all++; if (ok) right++;
			stop(); res.textContent = (ok ? 'Right! ' : 'Not this time. ') + 'It was ' + side.querySelector('.epe-ab-name').textContent + ': ' + side.querySelector('.epe-ab-word').textContent + '. (' + right + ' of ' + all + ')';
			now = null; picks.forEach(function (x) { x.disabled = true; }); ask.textContent = 'Play Another';
		}); });
	}

	function init() { document.querySelectorAll('.epe-practice-lesson').forEach(setupLesson); document.querySelectorAll('.epe-ab').forEach(setupAccents); }
	window.addEventListener('pagehide', stop);
	try { speechSynthesis.getVoices(); } catch (e) {} // some browsers load the voices late
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
