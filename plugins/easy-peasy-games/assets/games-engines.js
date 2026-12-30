/* Easy Peasy Games — quiz, pairs, sorting and random-pick games. */
(function () {
	'use strict';
	var EPG = window.EPG, E = EPG.engines, el = EPG.el, btn = EPG.btn, side = EPG.side;

	/* ---------- Quiz & Quiz Show ---------- */
	function quizRun(g, items, d, show) {
		var qs = EPG.shuffle(items), i = 0, correct = 0, points = 0, lives = 3, fifty = true;
		var wrap = el('div', 'ezg-quiz');
		g.stage.appendChild(wrap);
		if (show) g.lives(lives);
		function res() { return { correct: correct, total: qs.length, points: show ? points : undefined }; }
		function next() {
			if (i >= qs.length || (show && lives <= 0)) return g.finish(res(), show && lives <= 0 ? 'No more lives' : '');
			ask(qs[i]);
		}
		function ask(q) {
			g.progress(i + 1, qs.length);
			g.track(correct, qs.length, show ? points : undefined);
			wrap.innerHTML = '';
			var locked = false, iv = null, limit = 20, t0 = Date.now(), bar = null;
			if (show) {
				bar = el('div', 'ezg-qbar'); var fill = el('span'); bar.appendChild(fill); wrap.appendChild(bar);
				iv = g.every(function () {
					var left = limit - (Date.now() - t0) / 1000;
					fill.style.width = Math.max(0, left / limit * 100) + '%';
					if (left <= 0) answer(null, null);
				}, 100);
			}
			if (q.img) { var im = el('img', 'ezg-q-img'); im.onload = function () { if (im.naturalHeight > im.naturalWidth * 1.1) im.classList.add('ezg-q-poster'); }; im.src = q.img; im.alt = ''; wrap.appendChild(im); }
			if (q.snd) {
				var lb = btn('ezg-listen', '', function () { EPG.play(q.snd); lb.classList.remove('ezg-playing'); void lb.offsetWidth; lb.classList.add('ezg-playing'); });
				lb.appendChild(EPG.svg('sound', 34)); lb.appendChild(el('span', 'ezg-listen-t', 'Listen'));
				lb.setAttribute('aria-label', 'Listen to the sound');
				wrap.appendChild(lb);
				setTimeout(function () { if (wrap.contains(lb)) lb.click(); }, 350);
			}
			if (q.q) wrap.appendChild(el('div', 'ezg-q', q.q));
			var opts = el('div', 'ezg-opts');
			var list = EPG.shuffle(q.opts);
			var buttons = list.map(function (o, k) {
				var b = btn('ezg-opt ezg-c' + (k % 6));
				b.appendChild(side(o.t));
				b.addEventListener('click', function () { answer(b, o); });
				opts.appendChild(b);
				return b;
			});
			wrap.appendChild(opts);
			if (show && fifty && list.length > 2) {
				var ff = btn('ezg-btn-light ezg-fifty', '50:50', function () {
					if (locked) return;
					fifty = false; ff.remove();
					var wrongs = []; list.forEach(function (o, k) { if (!o.ok) wrongs.push(k); });
					EPG.shuffle(wrongs).slice(0, Math.min(wrongs.length - 1, Math.ceil(wrongs.length / 2))).forEach(function (k) {
						buttons[k].disabled = true; buttons[k].classList.add('ezg-gone');
					});
				});
				wrap.appendChild(ff);
			}
			function answer(b, o) {
				if (locked) return;
				locked = true;
				if (iv) clearInterval(iv);
				buttons.forEach(function (x) { x.disabled = true; });
				if (o && o.ok) {
					b.classList.add('ezg-right'); EPG.sound.ok(); correct++;
					if (show) { var left = Math.max(0, limit - (Date.now() - t0) / 1000); var p = 100 + Math.round(left * 10); points += p; g.addScore(p); } else g.addScore(1);
				} else {
					if (b) b.classList.add('ezg-wrong');
					EPG.sound.bad();
					list.forEach(function (x, k) { if (x.ok) buttons[k].classList.add('ezg-right'); });
					if (show) { lives--; g.lives(lives); }
				}
				i++;
				g.track(correct, qs.length, show ? points : undefined);
				g.later(next, o && o.ok ? 800 : 1700);
			}
		}
		next();
	}
	E.quiz = function (g, items, d) { quizRun(g, items, d, false); };
	E.gameshow = function (g, items, d) { quizRun(g, items, d, true); };

	/* ---------- True or False ---------- */
	E.truefalse = function (g, items, d) {
		var qs = EPG.shuffle(items), i = 0, correct = 0;
		var wrap = el('div', 'ezg-tf'); g.stage.appendChild(wrap);
		g.countdown(d.timer > 0 ? d.timer : Math.max(30, qs.length * 6), function () { g.timeUp(); });
		function next() {
			if (i >= qs.length) return g.finish({ correct: correct, total: qs.length });
			g.progress(i + 1, qs.length);
			g.track(correct, qs.length);
			var q = qs[i], locked = false;
			wrap.innerHTML = '';
			var card = el('div', 'ezg-tf-card', q.s);
			var row = el('div', 'ezg-tf-row');
			var t = btn('ezg-tf-btn ezg-tf-true', '@check True'), f = btn('ezg-tf-btn ezg-tf-false', '@x False');
			function pick(v, b) {
				if (locked) return; locked = true;
				t.disabled = f.disabled = true;
				var ok = v === q.v;
				if (ok) { b.classList.add('ezg-right'); card.classList.add('ezg-right'); EPG.sound.ok(); correct++; g.addScore(1); }
				else { b.classList.add('ezg-wrong'); card.classList.add('ezg-wrong'); EPG.sound.bad(); }
				i++; g.track(correct, qs.length);
				if (q.why || q.why_ur) {
					/* Show why it is true or false (English and Urdu), then wait for Next. */
					g.pause();
					var ex = el('div', 'ezg-tf-why ' + (ok ? 'is-ok' : 'is-bad'));
					ex.appendChild(el('div', 'ezg-tf-verdict', (ok ? 'Correct! ' : 'Not quite. ') + 'It is ' + (q.v ? 'TRUE' : 'FALSE') + '.'));
					if (q.why) ex.appendChild(el('p', 'ezg-tf-en', q.why));
					if (q.why_ur) { var ur = el('p', 'ezg-tf-ur', q.why_ur); ur.setAttribute('dir', 'rtl'); ur.setAttribute('lang', 'ur'); ex.appendChild(ur); }
					var nx = btn('ezg-btn-main ezg-tf-next', i >= qs.length ? 'See My Score' : 'Next', function () { g.resume(); next(); });
					ex.appendChild(nx);
					wrap.appendChild(ex);
					try { nx.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
					if (ex.scrollIntoView) ex.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
					return;
				}
				if (!ok) card.appendChild(el('div', 'ezg-tf-ans', 'It is ' + (q.v ? 'TRUE' : 'FALSE')));
				g.later(next, ok ? 600 : 1500);
			}
			t.addEventListener('click', function () { pick(true, t); });
			f.addEventListener('click', function () { pick(false, f); });
			row.appendChild(t); row.appendChild(f);
			wrap.appendChild(card); wrap.appendChild(row);
		}
		next();
	};

	/* ---------- Match Up (tap an answer, then tap its place) ---------- */
	E.match = function (g, items) {
		var all = EPG.shuffle(items), pages = [], per = 6, p = 0, correct = 0;
		for (var k = 0; k < all.length; k += per) pages.push(all.slice(k, k + per));
		if (pages.length > 1 && pages[pages.length - 1].length < 2) { var last = pages.pop(); pages[pages.length - 1] = pages[pages.length - 1].concat(last); }
		function page() {
			var set = pages[p], sel = null, checked = false;
			if (pages.length > 1) g.progress(p + 1, pages.length);
			g.track(correct, all.length);
			g.stage.innerHTML = '';
			var board = el('div', 'ezg-match');
			var bank = el('div', 'ezg-bank');
			var rows = set.map(function (it) {
				var row = el('div', 'ezg-mrow');
				var term = el('div', 'ezg-mterm'); term.appendChild(side(it.a));
				var slot = el('div', 'ezg-slot'); slot.setAttribute('role', 'button'); slot.tabIndex = 0;
				slot.appendChild(el('span', 'ezg-slot-hint', 'tap here'));
				row.appendChild(term); row.appendChild(slot); board.appendChild(row);
				var r = { it: it, slot: slot, placed: null, row: row };
				function hit() {
					if (checked) return;
					if (!sel) { if (r.placed) back(r.placed); return; }
					if (r.placed) back(r.placed);
					var from = rows.filter(function (x) { return x.placed === sel; })[0];
					if (from) { from.placed = null; from.slot.classList.remove('ezg-filled'); }
					slot.appendChild(sel); r.placed = sel; slot.classList.add('ezg-filled');
					sel.classList.remove('ezg-sel'); sel = null; EPG.sound.flip(); update();
				}
				slot.addEventListener('click', hit);
				slot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
				return r;
			});
			function back(ch) {
				rows.forEach(function (r) { if (r.placed === ch) { r.placed = null; r.slot.classList.remove('ezg-filled'); } });
				bank.appendChild(ch); ch.classList.remove('ezg-sel'); if (sel === ch) sel = null; update();
			}
			EPG.mix(set).forEach(function (it) {
				var ch = btn('ezg-chip'); ch.appendChild(side(it.b)); ch._b = it.b;
				ch.addEventListener('click', function (e) {
					e.stopPropagation();
					if (checked) return;
					if (sel && sel !== ch && ch.parentNode !== bank) {
						/* swap: put the selected chip where this one is */
						var r = rows.filter(function (x) { return x.placed === ch; })[0];
						if (r) { r.slot.click(); return; }
					}
					if (sel === ch) { ch.classList.remove('ezg-sel'); sel = null; return; }
					if (sel) sel.classList.remove('ezg-sel');
					sel = ch; ch.classList.add('ezg-sel');
				});
				bank.appendChild(ch);
			});
			bank.addEventListener('click', function (e) { if (e.target === bank && sel && sel.parentNode !== bank) back(sel); });
			var check = btn('ezg-btn-main ezg-btn-big', '@check Check');
			check.disabled = true;
			function update() { check.disabled = !rows.every(function (r) { return r.placed; }); bank.classList.toggle('ezg-bank-empty', !bank.children.length); }
			check.addEventListener('click', function () {
				if (!checked) {
					checked = true;
					var good = 0;
					rows.forEach(function (r) {
						var ok = EPG.key(r.placed._b) === EPG.key(r.it.b);
						r.row.classList.add(ok ? 'ezg-right' : 'ezg-wrong');
						if (ok) good++;
						else { var fix = el('div', 'ezg-fix', 'Answer: '); fix.appendChild(side(r.it.b)); r.row.appendChild(fix); }
					});
					correct += good; g.addScore(good);
					good === rows.length ? EPG.sound.ok() : EPG.sound.bad();
					g.track(correct, all.length);
					check.disabled = false;
					check.textContent = p + 1 < pages.length ? 'Next →' : 'See My Score';
					return;
				}
				p++;
				if (p < pages.length) page(); else g.finish({ correct: correct, total: all.length });
			});
			g.stage.appendChild(el('p', 'ezg-tip', 'Tap an answer below, then tap the box next to its word.'));
			g.stage.appendChild(board); g.stage.appendChild(bank);
			var row2 = el('div', 'ezg-row'); row2.appendChild(check); g.stage.appendChild(row2);
		}
		page();
	};

	/* ---------- Memory Cards ---------- */
	E.memory = function (g, items) {
		var set = EPG.pick(items, Math.min(items.length, 8)), cards = [], open = [], found = 0, tries = 0, lock = false;
		set.forEach(function (it, i) { cards.push({ pair: i, s: it.a }); cards.push({ pair: i, s: it.b }); });
		cards = EPG.shuffle(cards);
		var grid = el('div', 'ezg-mem-grid' + (cards.length > 12 ? ' ezg-mem-4' : ''));
		cards.forEach(function (c) {
			var b = btn('ezg-mem');
			var inner = el('span', 'ezg-mem-inner');
			var front = el('span', 'ezg-mem-front', '?');
			var back = el('span', 'ezg-mem-back'); back.appendChild(side(c.s));
			inner.appendChild(front); inner.appendChild(back); b.appendChild(inner);
			b.setAttribute('aria-label', 'Card');
			c.b = b;
			b.addEventListener('click', function () {
				if (lock || c.open || c.done) return;
				c.open = true; b.classList.add('ezg-open'); EPG.sound.flip();
				open.push(c);
				if (open.length < 2) return;
				tries++;
				var x = open[0], y = open[1]; open = [];
				if (x.pair === y.pair) {
					x.done = y.done = true;
					g.later(function () { x.b.classList.add('ezg-done'); y.b.classList.add('ezg-done'); }, 250);
					EPG.sound.ok(); found++; g.addScore(1);
					g.track(found, set.length);
					if (found === set.length) {
						var n = set.length;
						g.later(function () {
							g.finish({ correct: n, total: n, main: n + ' pairs', note: 'You used ' + tries + ' tries', stars: tries <= n * 1.5 ? 3 : tries <= n * 2.2 ? 2 : 1, best: -tries });
						}, 700);
					}
				} else {
					lock = true;
					g.later(function () { x.open = y.open = false; x.b.classList.remove('ezg-open'); y.b.classList.remove('ezg-open'); lock = false; }, 950);
				}
			});
			grid.appendChild(b);
		});
		g.stage.appendChild(grid);
	};

	/* ---------- Find the Match ---------- */
	E.findmatch = function (g, items) {
		var pool = EPG.pick(items, Math.min(items.length, 12)), order = EPG.shuffle(pool), i = 0, correct = 0, first = true;
		var prompt = el('div', 'ezg-prompt');
		var grid = el('div', 'ezg-tiles');
		var tiles = EPG.shuffle(pool).map(function (it) {
			var b = btn('ezg-tile'); b.appendChild(side(it.a)); b._it = it;
			b.addEventListener('click', function () {
				var cur = order[i];
				if (!cur || b.disabled) return;
				if (EPG.key(it.a) === EPG.key(cur.a)) {
					b.disabled = true; b.classList.add('ezg-right'); EPG.sound.ok();
					if (first) { correct++; g.addScore(1); }
					g.later(function () { b.classList.add('ezg-gone'); }, 300);
					i++; first = true; g.track(correct, pool.length);
					if (i >= order.length) g.later(function () { g.finish({ correct: correct, total: pool.length }); }, 600);
					else show();
				} else { first = false; EPG.shake(b); EPG.sound.bad(); }
			});
			grid.appendChild(b); return b;
		});
		function show() { g.progress(i + 1, order.length); prompt.innerHTML = ''; prompt.appendChild(EPG.sideAuto(order[i].b)); }
		g.stage.appendChild(prompt); g.stage.appendChild(grid);
		show();
	};

	/* ---------- Flash Cards ---------- */
	E.flashcards = function (g, items) {
		var deck = EPG.shuffle(items), i = 0, known = 0;
		var wrap = el('div', 'ezg-flash');
		g.stage.appendChild(wrap);
		function next() {
			if (i >= deck.length) return g.finish({ correct: known, total: deck.length });
			g.progress(i + 1, deck.length); g.track(known, deck.length);
			var it = deck[i];
			wrap.innerHTML = '';
			var card = btn('ezg-fcard');
			var inner = el('span', 'ezg-fcard-inner');
			var f = el('span', 'ezg-fcard-face ezg-fcard-front'); f.appendChild(side(it.a));
			var b = el('span', 'ezg-fcard-face ezg-fcard-back'); b.appendChild(side(it.b));
			inner.appendChild(f); inner.appendChild(b); card.appendChild(inner);
			var row = el('div', 'ezg-row');
			var say = btn('ezg-btn-light', '@sound Listen', function () { EPG.speak(card.classList.contains('ezg-open') && !EPG.isImg(it.b) ? it.b : (EPG.isImg(it.a) ? '' : it.a)); });
			var no = btn('ezg-btn-light ezg-no', '@x Not Yet'), yes = btn('ezg-btn-main ezg-yes', '@check I Knew It');
			no.hidden = yes.hidden = true;
			card.addEventListener('click', function () {
				card.classList.toggle('ezg-open'); EPG.sound.flip();
				no.hidden = yes.hidden = false;
			});
			no.addEventListener('click', function () { i++; next(); });
			yes.addEventListener('click', function () { known++; g.addScore(1); EPG.sound.ok(); i++; next(); });
			if (!EPG.isImg(it.a) || !EPG.isImg(it.b)) row.appendChild(say);
			row.appendChild(no); row.appendChild(yes);
			wrap.appendChild(el('p', 'ezg-tip', 'Say the answer, then tap the card to check.'));
			wrap.appendChild(card); wrap.appendChild(row);
		}
		next();
	};

	/* ---------- Balloon Pop ---------- */
	E.balloon = function (g, items) {
		var rounds = EPG.shuffle(items).slice(0, 20), i = 0, correct = 0;
		var prompt = el('div', 'ezg-prompt');
		var sky = el('div', 'ezg-sky');
		g.stage.appendChild(prompt); g.stage.appendChild(sky);
		var colors = ['#5b2a86', '#0f766e', '#a86b12', '#3d5a80', '#9b3b32', '#b8355f'];
		function next() {
			sky.innerHTML = '';
			if (i >= rounds.length) return g.finish({ correct: correct, total: rounds.length });
			g.progress(i + 1, rounds.length); g.track(correct, rounds.length);
			var cur = rounds[i], first = true, over = false;
			prompt.innerHTML = ''; prompt.appendChild(EPG.sideAuto(cur.b));
			var others = EPG.shuffle(items.filter(function (x) { return EPG.key(x.a) !== EPG.key(cur.a); })).slice(0, 3);
			var opts = EPG.shuffle([cur].concat(others));
			var lanes = EPG.shuffle([0, 1, 2, 3]);
			var rise = sky.clientHeight + 160;
			opts.forEach(function (it, k) {
				var b = btn('ezg-balloon');
				b.style.left = (4 + lanes[k] * 24) + '%';
				b.style.setProperty('--rise', rise + 'px');
				b.style.setProperty('--bc', colors[(i + k) % colors.length]);
				b.style.animationDuration = (7 + Math.random() * 2.5) + 's';
				b.style.animationDelay = (k * 0.45) + 's';
				b.appendChild(side(it.a));
				b.addEventListener('click', function () {
					if (over || b.classList.contains('ezg-popped')) return;
					b.classList.add('ezg-popped'); EPG.sound.pop();
					if (EPG.key(it.a) === EPG.key(cur.a)) {
						over = true; b.classList.add('ezg-right');
						if (first) { correct++; g.addScore(1); }
						EPG.sound.ok(); i++; g.track(correct, rounds.length);
						g.later(next, 600);
					} else { first = false; b.classList.add('ezg-wrong'); EPG.sound.bad(); }
				});
				b.addEventListener('animationend', function (e) {
					if (e.animationName.indexOf('ezg-rise') !== 0 || over) return;
					b.classList.add('ezg-gone');
					if (EPG.key(it.a) === EPG.key(cur.a)) {
						over = true; EPG.sound.bad();
						var miss = el('div', 'ezg-miss', 'It was: '); miss.appendChild(side(cur.a)); sky.appendChild(miss);
						i++; g.track(correct, rounds.length); g.later(next, 1500);
					}
				});
				sky.appendChild(b);
			});
		}
		next();
	};

	/* ---------- Pop-Up Moles ---------- */
	E.whack = function (g, items, d) {
		var hits = 0, wrong = 0, cur = null;
		var prompt = el('div', 'ezg-prompt');
		var field = el('div', 'ezg-holes');
		var holes = [];
		for (var k = 0; k < 9; k++) {
			var h = el('div', 'ezg-hole');
			var m = btn('ezg-mole');
			h.appendChild(m); field.appendChild(h);
			holes.push({ h: h, m: m, it: null, t: null });
		}
		g.stage.appendChild(prompt); g.stage.appendChild(field);
		function newTarget() { cur = items[Math.floor(Math.random() * items.length)]; prompt.innerHTML = ''; prompt.appendChild(EPG.sideAuto(cur.b)); }
		function res() { return { correct: hits, total: hits + wrong, points: Math.max(0, hits * 10 - wrong * 5) }; }
		holes.forEach(function (o) {
			o.m.addEventListener('click', function () {
				if (!o.it || o.m.disabled) return;
				var ok = EPG.key(o.it.a) === EPG.key(cur.a);
				o.m.disabled = true;
				o.h.classList.add(ok ? 'ezg-right' : 'ezg-wrong');
				if (ok) { hits++; g.addScore(10); EPG.sound.ok(); newTarget(); } else { wrong++; g.addScore(-5); EPG.sound.bad(); }
				g.track(hits, hits + wrong, Math.max(0, hits * 10 - wrong * 5));
				g.later(function () { hide(o); }, 250);
			});
		});
		function hide(o) { o.h.classList.remove('ezg-up', 'ezg-right', 'ezg-wrong'); o.it = null; }
		function popOne() {
			var free = holes.filter(function (o) { return !o.it; });
			if (!free.length) return;
			var o = free[Math.floor(Math.random() * free.length)];
			var showing = holes.some(function (x) { return x.it && EPG.key(x.it.a) === EPG.key(cur.a); });
			var it = !showing && Math.random() < 0.5 ? cur : items[Math.floor(Math.random() * items.length)];
			o.it = it; o.m.disabled = false; o.m.innerHTML = ''; o.m.appendChild(side(it.a));
			o.h.classList.add('ezg-up');
			g.later(function () { if (o.it === it) hide(o); }, 1700 + Math.random() * 900);
		}
		newTarget();
		g.track(0, 0, 0);
		g.countdown(d.timer > 0 ? d.timer : 60, function () { g.finish(res(), 'Time is up!'); });
		g.every(popOne, 750);
		popOne();
	};

	/* ---------- Group Sort & Speed Sort ---------- */
	function sortRun(g, groups, d, speed) {
		var queue = [];
		groups.forEach(function (gr, gi) { gr.items.forEach(function (t) { queue.push({ t: t, gi: gi }); }); });
		queue = EPG.shuffle(queue);
		var i = 0, correct = 0, wrong = 0, first = true;
		var card = el('div', 'ezg-sort-card');
		var boxes = el('div', 'ezg-groups ezg-groups-' + groups.length);
		var counts = groups.map(function (gr, gi) {
			var b = btn('ezg-group ezg-c' + gi);
			var hd = el('strong', 'ezg-group-h'); hd.appendChild(side(gr.g)); b.appendChild(hd);
			var list = el('span', 'ezg-group-list');
			b.appendChild(list);
			b.addEventListener('click', function () { drop(gi, b, list); });
			boxes.appendChild(b);
			return list;
		});
		function res() { return speed ? { correct: correct, total: correct + wrong, points: Math.max(0, correct * 10 - wrong * 5) } : { correct: correct, total: queue.length }; }
		function show() {
			if (i >= queue.length) return g.finish(res(), speed ? 'All sorted!' : '');
			if (!speed) g.progress(i + 1, queue.length);
			card.innerHTML = ''; card.appendChild(side(queue[i].t));
			card.classList.remove('ezg-in'); void card.offsetWidth; card.classList.add('ezg-in');
		}
		function drop(gi, b, list) {
			var it = queue[i];
			if (!it || g.done) return;
			if (it.gi === gi) {
				EPG.sound.ok();
				if (first || speed) { correct++; g.addScore(speed ? 10 : 1); }
				var gi2 = el('span', 'ezg-group-item'); gi2.appendChild(side(it.t)); list.appendChild(gi2);
				EPG.flash(b, 'ezg-right');
				i++; first = true;
			} else {
				EPG.sound.bad(); EPG.shake(card); EPG.flash(b, 'ezg-wrong');
				if (speed) { wrong++; g.addScore(-5); var lst = counts[it.gi]; var gl = el('span', 'ezg-group-item ezg-late'); gl.appendChild(side(it.t)); lst.appendChild(gl); i++; }
				else first = false;
			}
			g.track(res().correct, res().total, res().points);
			show();
		}
		g.stage.appendChild(card); g.stage.appendChild(boxes);
		g.track(0, speed ? 0 : queue.length, speed ? 0 : undefined);
		if (speed) g.countdown(d.timer > 0 ? d.timer : Math.max(30, Math.round(queue.length * 3)), function () { g.finish(res(), 'Time is up!'); });
		show();
	}
	E.groupsort = function (g, items, d) { sortRun(g, items, d, false); };
	E.speedsort = function (g, items, d) { sortRun(g, items, d, true); };

	/* ---------- Put in Order ---------- */
	E.rankorder = function (g, items) {
		var order = EPG.mix(items.map(function (s, k) { return { s: s, k: k }; })), checked = false;
		var list = el('ol', 'ezg-rank');
		g.stage.appendChild(el('p', 'ezg-tip', 'Use ▲ and ▼ to move the items. Then press Check.'));
		function draw() {
			list.innerHTML = '';
			order.forEach(function (o, idx) {
				var li = el('li', 'ezg-rank-item');
				li.appendChild(el('span', 'ezg-rank-n', String(idx + 1)));
				li.appendChild(side(o.s, 'ezg-rank-t'));
				var up = btn('ezg-icon-btn', '▲'), dn = btn('ezg-icon-btn', '▼');
				up.setAttribute('aria-label', 'Move up'); dn.setAttribute('aria-label', 'Move down');
				up.disabled = checked || idx === 0; dn.disabled = checked || idx === order.length - 1;
				up.addEventListener('click', function () { var t = order[idx - 1]; order[idx - 1] = o; order[idx] = t; EPG.sound.flip(); draw(); });
				dn.addEventListener('click', function () { var t = order[idx + 1]; order[idx + 1] = o; order[idx] = t; EPG.sound.flip(); draw(); });
				li.appendChild(up); li.appendChild(dn);
				if (checked) li.classList.add(o.k === idx ? 'ezg-right' : 'ezg-wrong');
				list.appendChild(li);
			});
		}
		draw();
		var check = btn('ezg-btn-main ezg-btn-big', '@check Check', function () {
			if (checked) {
				var good = order.filter(function (o, idx) { return o.k === idx; }).length;
				return g.finish({ correct: good, total: order.length });
			}
			checked = true; draw();
			var good2 = order.filter(function (o, idx) { return o.k === idx; }).length;
			g.addScore(good2); good2 === order.length ? EPG.sound.ok() : EPG.sound.bad();
			var ans = el('div', 'ezg-fix', 'Right order: ' + items.map(function (s) { return EPG.isImg(s) ? '[picture]' : s; }).join(' → '));
			if (good2 < order.length) g.stage.insertBefore(ans, check.parentNode);
			check.textContent = 'See My Score';
		});
		g.stage.appendChild(list);
		var row = el('div', 'ezg-row'); row.appendChild(check); g.stage.appendChild(row);
	};

	/* ---------- Spin the Wheel ---------- */
	E.wheel = function (g, items) {
		g.timeEl.hidden = true;
		var list = items.slice(0, 24), rot = 0, spinning = false;
		var colors = ['#5b2a86', '#c9a24a', '#0f766e', '#3d5a80', '#a86b12', '#9b3b32', '#55606e', '#b8355f'];
		var wrap = el('div', 'ezg-wheel-wrap');
		var pointer = el('div', 'ezg-wheel-pointer', '▼');
		var holder = el('div', 'ezg-wheel');
		var out = el('div', 'ezg-wheel-out');
		var removeBox = el('label', 'ezg-check');
		var rm = document.createElement('input'); rm.type = 'checkbox';
		removeBox.appendChild(rm); removeBox.appendChild(document.createTextNode(' Remove the item after it is picked'));
		var spin = btn('ezg-btn-main ezg-btn-big', '@spin Spin');
		var reset = btn('ezg-btn-light', '@undo Put All Items Back');
		function draw() {
			var n = list.length, seg = 360 / n, NS = 'http://www.w3.org/2000/svg';
			var svg = document.createElementNS(NS, 'svg');
			svg.setAttribute('viewBox', '-100 -100 200 200');
			list.forEach(function (s, k) {
				var a0 = (k * seg - 90) * Math.PI / 180, a1 = ((k + 1) * seg - 90) * Math.PI / 180;
				var path = document.createElementNS(NS, 'path');
				var large = seg > 180 ? 1 : 0;
				var dd = n === 1 ? 'M -98 0 A 98 98 0 1 1 98 0 A 98 98 0 1 1 -98 0 Z'
					: 'M0 0 L ' + (98 * Math.cos(a0)).toFixed(2) + ' ' + (98 * Math.sin(a0)).toFixed(2) + ' A 98 98 0 ' + large + ' 1 ' + (98 * Math.cos(a1)).toFixed(2) + ' ' + (98 * Math.sin(a1)).toFixed(2) + ' Z';
				path.setAttribute('d', dd);
				path.setAttribute('fill', colors[(n % colors.length === 1 && k === n - 1) ? 2 : k % colors.length]);
				path.setAttribute('stroke', '#fff'); path.setAttribute('stroke-width', '1');
				svg.appendChild(path);
				var mid = (k + 0.5) * seg - 90;
				var t = document.createElementNS(NS, 'text');
				var s0 = EPG.lq(s), label = EPG.isImg(s0) ? '[picture]' : String(s0);
				if (label.length > 16) label = label.slice(0, 15) + '…';
				t.textContent = label;
				t.setAttribute('x', '56'); t.setAttribute('y', '0');
				t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'middle');
				t.setAttribute('fill', '#fff');
				t.setAttribute('font-size', n > 16 ? '6' : n > 10 ? '7.5' : '9');
				t.setAttribute('font-weight', '700');
				t.setAttribute('transform', 'rotate(' + mid + ')');
				svg.appendChild(t);
			});
			var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '10'); c.setAttribute('fill', '#fff'); svg.appendChild(c);
			holder.innerHTML = ''; holder.appendChild(svg);
			spin.disabled = !list.length;
		}
		spin.addEventListener('click', function () {
			if (spinning || !list.length) return;
			spinning = true; out.innerHTML = ''; out.classList.remove('ezg-show'); talk.hidden = true; talk.stop();
			var n = list.length, seg = 360 / n, k = Math.floor(Math.random() * n);
			var target = 360 - (k * seg + seg / 2) + (Math.random() - 0.5) * seg * 0.6;
			var cur = ((rot % 360) + 360) % 360;
			rot += 360 * 5 + ((target - cur) + 360) % 360;
			holder.style.transform = 'rotate(' + rot + 'deg)';
			var tick = g.every(EPG.sound.flip, 180);
			g.later(function () {
				clearInterval(tick);
				spinning = false; EPG.sound.win();
				out.innerHTML = ''; out.appendChild(side(EPG.lq(list[k]))); out.classList.add('ezg-show');
				if (!EPG.isImg(EPG.lq(list[k]))) EPG.speak(EPG.lq(list[k]));
				talk.ask(list[k]);
				if (rm.checked) { list.splice(k, 1); g.later(function () { rot = 0; holder.style.transition = 'none'; holder.style.transform = 'rotate(0deg)'; void holder.offsetWidth; holder.style.transition = ''; draw(); }, 1200); }
			}, 4200);
		});
		reset.addEventListener('click', function () { if (spinning) return; list = items.slice(0, 24); draw(); });
		wrap.appendChild(pointer); wrap.appendChild(holder);
		g.stage.appendChild(wrap); g.stage.appendChild(out);
		var row = el('div', 'ezg-row'); row.appendChild(spin); row.appendChild(reset); g.stage.appendChild(row);
		g.stage.appendChild(removeBox);
		var talk = EPG.speakPanel(g); g.stage.appendChild(talk);
		draw();
	};

	/* ---------- Open the Box ---------- */
	E.openbox = function (g, items) {
		g.timeEl.hidden = true;
		var list = EPG.shuffle(items).slice(0, 30), opened = 0;
		var grid = el('div', 'ezg-boxes');
		var pop = el('div', 'ezg-pop'); pop.hidden = true;
		var popIn = el('div', 'ezg-pop-in'), popBody = el('div', 'ezg-pop-body');
		var talk = EPG.speakPanel(g);
		var close = btn('ezg-btn-main', 'Done', function () { talk.stop(); pop.hidden = true; });
		var say = btn('ezg-btn-light', '@sound Listen');
		popIn.appendChild(popBody);
		popIn.appendChild(talk);
		var pr = el('div', 'ezg-row'); pr.appendChild(say); pr.appendChild(close); popIn.appendChild(pr);
		pop.appendChild(popIn);
		list.forEach(function (s, k) {
			var b = btn('ezg-box ezg-c' + (k % 6), String(k + 1));
			b.addEventListener('click', function () {
				if (b.classList.contains('ezg-opened')) return;
				b.classList.add('ezg-opened'); b.textContent = ''; b.appendChild(EPG.svg('check', 22)); opened++; EPG.sound.pop();
				popBody.innerHTML = ''; popBody.appendChild(side(EPG.lq(s)));
				say.hidden = EPG.isImg(EPG.lq(s));
				say.onclick = function () { EPG.speak(EPG.lq(s)); };
				talk.ask(s);
				pop.hidden = false; close.focus();
				g.progress(opened, list.length);
			});
			grid.appendChild(b);
		});
		g.stage.appendChild(grid); g.stage.appendChild(pop);
		var row = el('div', 'ezg-row'); row.appendChild(btn('ezg-btn-light', '@shuffle Mix The Boxes Again', function () { g.start(); })); g.stage.appendChild(row);
	};

	/* ---------- Speaking Cards ---------- */
	E.randomcards = function (g, items) {
		g.timeEl.hidden = true;
		var deck = EPG.shuffle(items), i = 0;
		var card = btn('ezg-scard');
		var face = el('span', 'ezg-scard-face', 'Tap to take a card');
		card.appendChild(face);
		var info = el('p', 'ezg-tip', deck.length + ' cards');
		card.addEventListener('click', function () {
			if (i >= deck.length) { deck = EPG.shuffle(items); i = 0; }
			var s = deck[i++];
			card.classList.remove('ezg-deal'); void card.offsetWidth; card.classList.add('ezg-deal');
			EPG.sound.flip();
			face.innerHTML = ''; face.appendChild(side(EPG.lq(s)));
			talk.ask(s);
			info.textContent = i >= deck.length ? 'That was the last card. Tap to shuffle and start again.' : (deck.length - i) + ' cards left · tap for the next card';
			g.progress(i, deck.length);
		});
		var talk = EPG.speakPanel(g);
		g.stage.appendChild(card); g.stage.appendChild(info); g.stage.appendChild(talk);
	};
})();
