/* Easy Peasy LMS: practice inside lessons (Check, Show Correct Answers, Try Again, Reset, score, progress). */
(function () {
	'use strict';
	function norm(s) {
		return String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/[ .!?,;:]+$/, '');
	}
	function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
	function btn(txt, cls) { var b = el('button', 'epe-btn epe-btn-small ' + (cls || ''), txt); b.type = 'button'; return b; }
	function say(text, rate) {
		try {
			speechSynthesis.cancel();
			var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = rate; speechSynthesis.speak(u);
		} catch (e) {}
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
	function isRight(q) { var v = norm(value(q)); return v !== '' && answers(q).some(function (a) { return norm(a) === v; }); }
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
			var a = norm(answers(q)[0]);
			q.querySelectorAll('.epe-pq-opt').forEach(function (x) { if (norm(x.textContent) === a) x.classList.add('is-answer'); });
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
		var body = sec.querySelector('.epe-sec-body');
		if (!body || !('speechSynthesis' in window)) return;
		var text = body.textContent.replace(/\s+/g, ' ').trim();
		if (!text) return;
		var row = el('div', 'epe-pq-listen');
		var a = btn('Listen', 'epe-btn-light'), b = btn('Listen Slowly', 'epe-btn-light'), s = btn('Stop', 'epe-btn-light');
		a.addEventListener('click', function () { say(text, 0.95); });
		b.addEventListener('click', function () { say(text, 0.7); });
		s.addEventListener('click', function () { try { speechSynthesis.cancel(); } catch (e) {} });
		row.appendChild(a); row.appendChild(b); row.appendChild(s);
		body.insertBefore(row, body.firstChild);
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
		root.querySelectorAll('.epe-sec-dialogue, .epe-sec-listen').forEach(addListen);
		lesson.update();
	}

	function init() { document.querySelectorAll('.epe-practice-lesson').forEach(setupLesson); }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
