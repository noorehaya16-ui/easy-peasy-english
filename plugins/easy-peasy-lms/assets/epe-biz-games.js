/* Easy Peasy LMS: game types for adults (Meeting Role-Play, Email Builder, Find The Mistake, Word Race, Sort It, Fill The Email). */
(function () {
	'use strict';
	function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
	function btn(txt, cls) { var b = el('button', 'epe-btn epe-btn-small ' + (cls || ''), txt); b.type = 'button'; return b; }
	function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
	function shuffleNot(a) { if (a.length < 2) return a.slice(); var s; do { s = shuffle(a); } while (s.join('\u0001') === a.join('\u0001')); return s; }
	function norm(s) { return String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().replace(/[ .!?,;:]+$/, ''); }
	function say(text, rate) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = rate || 0.95; speechSynthesis.speak(u); } catch (e) {} }
	function listenRow(text) {
		var row = el('div', 'epe-bg-listen');
		if (!('speechSynthesis' in window)) return row;
		var a = btn('Listen', 'epe-btn-light'), b = btn('Listen Slowly', 'epe-btn-light');
		a.onclick = function () { say(text, 0.95); }; b.onclick = function () { say(text, 0.7); };
		row.appendChild(a); row.appendChild(b);
		return row;
	}

	var HELP = {
		roleplay: 'Read the situation. Choose the most professional reply.',
		order: 'Tap the parts in the right order to build it. Tap a placed part to send it back.',
		mistake: 'Each sentence has one mistake. Tap the wrong word or words.',
		race: 'Match each word with its meaning before the time runs out.',
		sort: 'Put each line in the right group.',
		gaps: 'Tap a word, then tap the gap where it goes. Tap a filled gap to empty it.'
	};

	/* ----- One item of each type. Each calls done(points, max, review) when the item is finished. ----- */
	var R = {};

	R.roleplay = function (x, box, done) {
		box.appendChild(el('div', 'epe-bg-situation', x.q));
		box.appendChild(listenRow(x.q));
		var list = el('div', 'epe-bg-options'); box.appendChild(list);
		var fb = el('div', 'epe-bg-feedback'); box.appendChild(fb);
		shuffle(x.options).forEach(function (o) {
			var b = el('button', 'epe-bg-option', o.t); b.type = 'button';
			b.onclick = function () {
				list.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
				var good = x.options.filter(function (k) { return k.ok; })[0];
				list.querySelectorAll('button').forEach(function (z) { if (z.textContent === good.t) z.classList.add('is-right'); });
				if (!o.ok) b.classList.add('is-wrong');
				fb.className = 'epe-bg-feedback ' + (o.ok ? 'is-good' : 'is-bad');
				fb.textContent = (o.ok ? 'Right. ' : 'Not the best choice. ') + (o.why || '') + (!o.ok && good.why ? ' Best reply: ' + good.why : '');
				done(o.ok ? 1 : 0, 1, good.t);
			};
			list.appendChild(b);
		});
	};

	R.sort = function (x, box, done, g) {
		box.appendChild(el('div', 'epe-bg-situation', x.t));
		var list = el('div', 'epe-bg-groups'); box.appendChild(list);
		var fb = el('div', 'epe-bg-feedback'); box.appendChild(fb);
		g.groups.forEach(function (name) {
			var b = el('button', 'epe-bg-option', name); b.type = 'button';
			b.onclick = function () {
				list.querySelectorAll('button').forEach(function (z) { z.disabled = true; if (z.textContent === x.g) z.classList.add('is-right'); });
				var ok = name === x.g;
				if (!ok) b.classList.add('is-wrong');
				fb.className = 'epe-bg-feedback ' + (ok ? 'is-good' : 'is-bad');
				fb.textContent = ok ? 'Right.' : 'This one belongs in: ' + x.g + '.';
				done(ok ? 1 : 0, 1, x.g + ': ' + x.t);
			};
			list.appendChild(b);
		});
	};

	R.mistake = function (x, box, done) {
		var line = el('div', 'epe-bg-sentence'); box.appendChild(line);
		var fb = el('div', 'epe-bg-feedback'); box.appendChild(fb);
		var misses = 0, over = false;
		function chunk(text, wrong) {
			var b = el('button', 'epe-bg-word', text); b.type = 'button';
			b.onclick = function () {
				if (over) return;
				if (wrong) { b.classList.add('is-right'); finish(misses === 0); }
				else { b.classList.add('is-wrong'); b.disabled = true; misses++; fb.className = 'epe-bg-feedback is-bad'; fb.textContent = 'That part is correct. Look again.'; if (misses >= 2) { wb.classList.add('is-right'); finish(false); } }
			};
			line.appendChild(b); line.appendChild(document.createTextNode(' '));
			return b;
		}
		function words(s) { s.split(/\s+/).filter(Boolean).forEach(function (w) { chunk(w, false); }); }
		words(x.before); var wb = chunk(x.wrong, true); words(x.after);
		function finish(ok) {
			over = true;
			line.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
			var better = [x.before, x.fix, x.after].join(' ').replace(/\s+([.,!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
			fb.className = 'epe-bg-feedback ' + (ok ? 'is-good' : 'is-bad');
			fb.textContent = (ok ? 'Right. ' : 'The mistake was "' + x.wrong + '". ') + 'Better: ' + better + (x.why ? ' (' + x.why + ')' : '');
			done(ok ? 1 : 0, 1, better);
		}
	};

	R.order = function (x, box, done) {
		box.appendChild(el('div', 'epe-bg-situation', x.q));
		var built = el('ol', 'epe-bg-built'); box.appendChild(built);
		var pool = el('div', 'epe-bg-pool'); box.appendChild(pool);
		var bar = el('div', 'epe-bg-bar'); box.appendChild(bar);
		var fb = el('div', 'epe-bg-feedback'); box.appendChild(fb);
		var check = btn('Check Answers'), show = btn('Show Correct Answers', 'epe-btn-light'), again = btn('Try Again', 'epe-btn-light'), next = btn('Next');
		show.hidden = again.hidden = next.hidden = true;
		[check, show, again, next].forEach(function (b) { bar.appendChild(b); });
		var first = null;
		function part(t) {
			var b = el('button', 'epe-bg-part', t); b.type = 'button';
			b.onclick = function () {
				if (b.classList.contains('is-locked')) return;
				if (b.parentNode === pool) { var li = el('li'); li.appendChild(b); built.appendChild(li); }
				else { var li2 = b.parentNode; pool.appendChild(b); li2.remove(); }
				fb.textContent = ''; fb.className = 'epe-bg-feedback';
			};
			return b;
		}
		shuffleNot(x.parts).forEach(function (t) { pool.appendChild(part(t)); });
		check.onclick = function () {
			if (pool.children.length) { fb.className = 'epe-bg-feedback is-warn'; fb.textContent = 'Place all the parts first (' + pool.children.length + ' left).'; return; }
			var wrong = 0;
			[].forEach.call(built.children, function (li, i) {
				var b = li.firstChild, ok = b.textContent === x.parts[i];
				li.className = ok ? 'is-right' : 'is-wrong'; if (ok) b.classList.add('is-locked'); else wrong++;
			});
			if (first === null) first = wrong ? 0 : 1;
			fb.className = 'epe-bg-feedback ' + (wrong ? 'is-bad' : 'is-good');
			fb.textContent = wrong ? wrong + ' part' + (wrong > 1 ? 's are' : ' is') + ' in the wrong place.' : 'Right. Well built!';
			check.hidden = true; show.hidden = again.hidden = !wrong; next.hidden = !!wrong;
			if (!wrong) finished();
		};
		again.onclick = function () {
			[].slice.call(built.children).forEach(function (li) { if (li.className === 'is-wrong') { pool.appendChild(li.firstChild); li.remove(); } });
			check.hidden = false; show.hidden = again.hidden = true; fb.textContent = ''; fb.className = 'epe-bg-feedback';
		};
		show.onclick = function () {
			built.innerHTML = ''; pool.innerHTML = '';
			x.parts.forEach(function (t) { var li = el('li', 'is-shown'); var b = part(t); b.classList.add('is-locked'); li.appendChild(b); built.appendChild(li); });
			show.hidden = again.hidden = true; next.hidden = false;
			fb.className = 'epe-bg-feedback'; fb.textContent = 'This is the right order.';
			finished();
		};
		var sent = false;
		function finished() { if (sent) return; sent = true; done(first || 0, 1, x.parts.join(' / '), next); }
	};

	R.gaps = function (x, box, done, g) {
		var text = el('div', 'epe-bg-gaptext'); box.appendChild(text);
		var bank = el('div', 'epe-bg-pool'); box.appendChild(bank);
		var bar = el('div', 'epe-bg-bar'); box.appendChild(bar);
		var fb = el('div', 'epe-bg-feedback'); box.appendChild(fb);
		var check = btn('Check Answers'), show = btn('Show Correct Answers', 'epe-btn-light'), again = btn('Try Again', 'epe-btn-light'), next = btn('Next');
		show.hidden = again.hidden = next.hidden = true;
		[check, show, again, next].forEach(function (b) { bar.appendChild(b); });
		var slots = [], sel = null, first = null, warned = false;
		x.text.split(/(\[\[[^\]]+\]\])/).forEach(function (part) {
			var m = part.match(/^\[\[([^\]]+)\]\]$/);
			if (!m) { part.split('\n').forEach(function (ln, i) { if (i) text.appendChild(el('br')); text.appendChild(document.createTextNode(ln)); }); return; }
			var s = el('button', 'epe-bg-slot', ' '); s.type = 'button'; s.dataset.a = m[1].trim(); s.dataset.v = '';
			s.onclick = function () {
				if (s.classList.contains('is-locked')) return;
				if (sel) { if (s.dataset.v) giveBack(s); s.dataset.v = sel.textContent; s.textContent = sel.textContent; sel.remove(); sel = null; s.classList.add('is-full'); }
				else if (s.dataset.v) giveBack(s);
			};
			slots.push(s); text.appendChild(s);
		});
		function word(t) {
			var b = el('button', 'epe-bg-part', t); b.type = 'button';
			b.onclick = function () { if (sel) sel.classList.remove('is-sel'); sel = (sel === b) ? null : b; if (sel) b.classList.add('is-sel'); };
			return b;
		}
		function giveBack(s) { bank.appendChild(word(s.dataset.v)); s.dataset.v = ''; s.textContent = ' '; s.classList.remove('is-full', 'is-wrong'); }
		var extra = (g.extra || []).filter(function (w) { return x.gaps.indexOf(w) < 0; }).slice(0, 3);
		shuffle(x.gaps.concat(extra)).forEach(function (t) { bank.appendChild(word(t)); });
		check.onclick = function () {
			var open = slots.filter(function (s) { return !s.classList.contains('is-locked'); });
			var empty = open.filter(function (s) { return !s.dataset.v; });
			if (empty.length && !warned) { warned = true; fb.className = 'epe-bg-feedback is-warn'; fb.textContent = empty.length + ' gap' + (empty.length > 1 ? 's are' : ' is') + ' empty. Fill them, or press Check Answers again.'; return; }
			warned = false;
			var right = 0;
			slots.forEach(function (s) {
				if (s.classList.contains('is-locked')) { right++; return; }
				var ok = norm(s.dataset.v) === norm(s.dataset.a);
				s.classList.toggle('is-right', ok); s.classList.toggle('is-wrong', !ok);
				if (ok) { s.classList.add('is-locked'); right++; }
			});
			if (first === null) first = right;
			var wrong = slots.length - right;
			fb.className = 'epe-bg-feedback ' + (wrong ? 'is-bad' : 'is-good');
			fb.textContent = right + ' / ' + slots.length + ' right.' + (wrong ? ' Try Again changes only the wrong gaps.' : ' Excellent!');
			check.hidden = true; show.hidden = again.hidden = !wrong; next.hidden = !!wrong;
			if (!wrong) finished();
		};
		again.onclick = function () {
			slots.forEach(function (s) { if (s.classList.contains('is-wrong')) giveBack(s); });
			check.hidden = false; show.hidden = again.hidden = true; fb.textContent = ''; fb.className = 'epe-bg-feedback';
		};
		show.onclick = function () {
			slots.forEach(function (s) { if (!s.classList.contains('is-locked')) { s.textContent = s.dataset.a; s.classList.remove('is-wrong'); s.classList.add('is-shown', 'is-locked'); } });
			bank.innerHTML = '';
			show.hidden = again.hidden = true; next.hidden = false;
			finished();
		};
		var sent = false;
		function finished() { if (sent) return; sent = true; done(first || 0, slots.length, x.gaps.join(', '), next); }
	};

	/* ----- Word Race: one timed round ----- */
	function race(root, g, stage, save) {
		var items = shuffle(g.items).slice(0, 10), left = items.length, score = 0, time = 60, sel = null, timer;
		stage.innerHTML = '';
		var head = el('div', 'epe-bg-head');
		var clock = el('div', 'epe-bg-clock', '60'); var sc = el('div', 'epe-bg-score', 'Matched: 0 / ' + items.length);
		head.appendChild(clock); head.appendChild(sc); stage.appendChild(head);
		var track = el('div', 'epe-bg-track'); var fill = el('div', 'epe-bg-fill'); fill.style.width = '100%'; track.appendChild(fill); stage.appendChild(track);
		stage.appendChild(el('p', 'epe-muted', HELP.race));
		var grid = el('div', 'epe-bg-race'), L = el('div'), Rr = el('div'); grid.appendChild(L); grid.appendChild(Rr); stage.appendChild(grid);
		var start = btn('Start'); stage.appendChild(start);
		grid.hidden = true;
		shuffle(items).forEach(function (x) { var b = el('button', 'epe-bg-part', x.w); b.type = 'button'; b.dataset.k = x.w; b.onclick = function () { if (sel) sel.classList.remove('is-sel'); sel = b; b.classList.add('is-sel'); say(x.w, 0.95); }; L.appendChild(b); });
		shuffle(items).forEach(function (x) {
			var b = el('button', 'epe-bg-part epe-bg-meaning', x.m); b.type = 'button'; b.dataset.k = x.w;
			b.onclick = function () {
				if (!sel) return;
				if (sel.dataset.k === b.dataset.k) { sel.classList.add('is-right'); b.classList.add('is-right'); sel.disabled = b.disabled = true; sel = null; score++; left--; sc.textContent = 'Matched: ' + score + ' / ' + items.length; if (!left) end(); }
				else { b.classList.add('is-wrong'); setTimeout(function () { b.classList.remove('is-wrong'); }, 450); }
			};
			Rr.appendChild(b);
		});
		start.onclick = function () {
			start.remove(); grid.hidden = false;
			timer = setInterval(function () { time--; clock.textContent = String(time); fill.style.width = (100 * time / 60) + '%'; if (time <= 10) clock.classList.add('is-low'); if (time <= 0) end(); }, 1000);
		};
		function end() {
			clearInterval(timer);
			grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
			var missed = items.filter(function (x) { return !L.querySelector('[data-k="' + CSS.escape(x.w) + '"].is-right'); });
			save(score, items.length);
			var box = el('div', 'epe-bg-result');
			box.appendChild(el('div', 'epe-bg-big', Math.round(100 * score / items.length) + '%'));
			box.appendChild(el('p', '', score + ' of ' + items.length + ' matched' + (left ? ' before the time ran out.' : ' with ' + time + ' seconds left.')));
			if (missed.length) { var ul = el('ul', 'epe-bg-review'); missed.forEach(function (x) { ul.appendChild(el('li', '', x.w + ': ' + x.m)); }); box.appendChild(el('strong', '', 'Learn these:')); box.appendChild(ul); }
			var again = btn('Play Again'); again.onclick = function () { race(root, g, stage, save); }; box.appendChild(again);
			stage.innerHTML = ''; stage.appendChild(box);
		}
	}

	/* ----- Rounds for the other types ----- */
	function play(root, g, stage, list, full, save) {
		var i = 0, score = 0, max = 0, wrong = [];
		stage.innerHTML = '';
		var head = el('div', 'epe-bg-head');
		var count = el('div', 'epe-bg-count'); var sc = el('div', 'epe-bg-score', 'Score: 0%');
		head.appendChild(count); head.appendChild(sc); stage.appendChild(head);
		var track = el('div', 'epe-bg-track'); var fill = el('div', 'epe-bg-fill'); track.appendChild(fill); stage.appendChild(track);
		if (!full) stage.appendChild(el('p', 'epe-bg-note', 'Practice round: only the ones you got wrong. This round is not saved.'));
		stage.appendChild(el('p', 'epe-muted', HELP[g.type]));
		var box = el('div', 'epe-bg-item'); stage.appendChild(box);
		function show() {
			count.textContent = (g.type === 'gaps' ? 'Text ' : 'Question ') + (i + 1) + ' of ' + list.length;
			fill.style.width = (100 * i / list.length) + '%';
			box.innerHTML = '';
			var x = list[i];
			R[g.type](x, box, function (p, m, review, nextBtn) {
				score += p; max += m; if (p < m) wrong.push({ x: x, review: review });
				sc.textContent = 'Score: ' + Math.round(100 * score / Math.max(1, max)) + '%';
				var go = nextBtn;
				if (!go) { go = btn(i + 1 < list.length ? 'Next' : 'See My Score'); var row = el('div', 'epe-bg-bar'); row.appendChild(go); box.appendChild(row); }
				else go.textContent = i + 1 < list.length ? 'Next' : 'See My Score';
				go.hidden = false; go.focus();
				go.onclick = function () { i++; if (i < list.length) show(); else end(); };
			}, g);
		}
		function end() {
			fill.style.width = '100%';
			if (full) save(score, max);
			var res = el('div', 'epe-bg-result');
			res.appendChild(el('div', 'epe-bg-big', Math.round(100 * score / Math.max(1, max)) + '%'));
			res.appendChild(el('p', '', score + ' / ' + max + ' right.' + (full ? '' : ' (practice round)')));
			if (wrong.length) {
				res.appendChild(el('strong', '', 'Correct answers to remember:'));
				var ul = el('ul', 'epe-bg-review'); wrong.forEach(function (w) { ul.appendChild(el('li', '', w.review)); }); res.appendChild(ul);
			}
			var row = el('div', 'epe-bg-bar');
			if (wrong.length) { var tw = btn('Try Again (Wrong Ones Only)'); tw.onclick = function () { play(root, g, stage, shuffle(wrong.map(function (w) { return w.x; })), false, save); }; row.appendChild(tw); }
			var pa = btn('Play Again', 'epe-btn-light'); pa.onclick = function () { play(root, g, stage, shuffle(g.items), true, save); }; row.appendChild(pa);
			res.appendChild(row);
			stage.innerHTML = ''; stage.appendChild(res);
		}
		show();
	}

	function init(root) {
		var g; try { g = JSON.parse(root.getAttribute('data-game')); } catch (e) { return; }
		var stage = root.querySelector('.epe-bg-stage');
		var form = root.querySelector('.epe-bg-save');
		function save(score, total) {
			if (!form) return;
			form.score.value = score; form.total.value = total;
			var fd = new FormData(form); fd.append('quiet', '1');
			try { fetch(form.getAttribute('action'), { method: 'POST', body: fd, credentials: 'same-origin' }); } catch (e) {}
		}
		if (g.type === 'race') race(root, g, stage, save);
		else if (R[g.type]) play(root, g, stage, shuffle(g.items), true, save);
	}
	function boot() { document.querySelectorAll('.epe-bg').forEach(init); }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
