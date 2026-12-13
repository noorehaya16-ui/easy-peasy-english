/* Easy Peasy Games — word and sentence games. */
(function () {
	'use strict';
	var EPG = window.EPG, E = EPG.engines, el = EPG.el, btn = EPG.btn, side = EPG.side;
	function letters(w) { return String(w).toUpperCase().replace(/[^A-Z]/g, ''); }
	function clueBox(it, fallback) {
		var c = el('div', 'ezg-prompt');
		if (it.clue) c.appendChild(side(it.clue)); else c.textContent = fallback;
		return c;
	}

	/* ---------- Anagram ---------- */
	E.anagram = function (g, items) {
		var words = EPG.shuffle(items).slice(0, 20), i = 0, correct = 0;
		var wrap = el('div', 'ezg-anagram'); g.stage.appendChild(wrap);
		function next() {
			if (i >= words.length) return g.finish({ correct: correct, total: words.length });
			g.progress(i + 1, words.length); g.track(correct, words.length);
			var it = words[i], target = letters(it.w), n = target.length, slots = [], tiles = [], failed = false, done = false;
			wrap.innerHTML = '';
			wrap.appendChild(clueBox(it, 'Make a word with ' + n + ' letters'));
			var srow = el('div', 'ezg-slots'), trow = el('div', 'ezg-letters');
			for (var k = 0; k < n; k++) {
				(function () {
					var s = btn('ezg-lslot'); s._t = null;
					s.addEventListener('click', function () { if (done || !s._t) return; s._t.hidden = false; s._t = null; s.textContent = ''; srow.classList.remove('ezg-wrong'); });
					srow.appendChild(s); slots.push(s);
				})();
			}
			EPG.mix(target.split('')).forEach(function (ch) {
				var t = btn('ezg-ltile', ch);
				t.addEventListener('click', function () {
					if (done) return;
					var s = slots.filter(function (x) { return !x._t; })[0];
					if (!s) return;
					s._t = t; s.textContent = ch; t.hidden = true; EPG.sound.flip();
					if (slots.every(function (x) { return x._t; })) check();
				});
				trow.appendChild(t); tiles.push(t);
			});
			function check() {
				var got = slots.map(function (x) { return x.textContent; }).join('');
				if (got === target) {
					done = true; srow.classList.add('ezg-right'); EPG.sound.ok();
					if (!failed) { correct++; g.addScore(1); }
					i++; g.track(correct, words.length); g.later(next, 900);
				} else { failed = true; srow.classList.add('ezg-wrong'); EPG.shake(srow); EPG.sound.bad(); }
			}
			var row = el('div', 'ezg-row');
			row.appendChild(btn('ezg-btn-light', '@undo Clear', function () { if (done) return; slots.forEach(function (s) { if (s._t) { s._t.hidden = false; s._t = null; s.textContent = ''; } }); srow.classList.remove('ezg-wrong'); }));
			row.appendChild(btn('ezg-btn-light', '@bulb Hint', function () {
				if (done) return;
				failed = true;
				/* put the first wrong-or-empty letter right */
				for (var k = 0; k < n; k++) {
					if (slots[k].textContent === target[k]) continue;
					slots.forEach(function (s) { if (s._t && slots.indexOf(s) >= k) { s._t.hidden = false; s._t = null; s.textContent = ''; } });
					var t = tiles.filter(function (x) { return !x.hidden && x.textContent === target[k]; })[0];
					if (t) { slots[k]._t = t; slots[k].textContent = target[k]; t.hidden = true; }
					break;
				}
				srow.classList.remove('ezg-wrong');
				if (slots.every(function (x) { return x._t; })) check();
			}));
			row.appendChild(btn('ezg-btn-light', '@skip Skip', function () {
				if (done) return; done = true;
				slots.forEach(function (s, k) { s.textContent = target[k]; }); srow.classList.add('ezg-shown');
				i++; g.track(correct, words.length); g.later(next, 1400);
			}));
			wrap.appendChild(srow); wrap.appendChild(trow); wrap.appendChild(row);
		}
		next();
	};

	/* ---------- Save the Balloons (guess the letters) ---------- */
	E.hangman = function (g, items) {
		var words = EPG.shuffle(items).slice(0, 15), i = 0, correct = 0, onKey = null;
		var wrap = el('div', 'ezg-hang'); g.stage.appendChild(wrap);
		g.onStop = function () { if (onKey) document.removeEventListener('keydown', onKey); };
		function next() {
			if (onKey) document.removeEventListener('keydown', onKey);
			if (i >= words.length) return g.finish({ correct: correct, total: words.length });
			g.progress(i + 1, words.length); g.track(correct, words.length);
			var it = words[i], word = String(it.w).toUpperCase(), lives = 6, used = {}, over = false;
			wrap.innerHTML = '';
			var balloons = el('div', 'ezg-hang-balloons');
			for (var k = 0; k < lives; k++) balloons.appendChild(el('span', 'ezg-hb'));
			var shown = el('div', 'ezg-hang-word');
			var keys = el('div', 'ezg-keys');
			wrap.appendChild(balloons);
			wrap.appendChild(clueBox(it, 'Guess the word'));
			wrap.appendChild(shown); wrap.appendChild(keys);
			function draw() {
				shown.innerHTML = '';
				word.split('').forEach(function (ch) {
					var isL = /[A-Z]/.test(ch);
					var c = el('span', 'ezg-hang-l' + (isL ? '' : ' ezg-hang-sp'), isL ? (used[ch] || over ? ch : '') : ch);
					if (over && isL && !used[ch]) c.classList.add('ezg-missed');
					shown.appendChild(c);
				});
			}
			function guess(ch, b) {
				if (over || used[ch]) return;
				used[ch] = true; if (b) b.disabled = true;
				if (word.indexOf(ch) >= 0) { EPG.sound.ok(); if (b) b.classList.add('ezg-right'); }
				else {
					lives--; EPG.sound.pop(); if (b) b.classList.add('ezg-wrong');
					var hb = balloons.querySelectorAll('.ezg-hb:not(.ezg-popped)');
					if (hb.length) { var last = hb[hb.length - 1]; last.classList.add('ezg-popped');  }
				}
				var won = word.split('').every(function (c) { return !/[A-Z]/.test(c) || used[c]; });
				if (won || lives <= 0) {
					over = true;
					if (won) { correct++; g.addScore(1); EPG.sound.win(); shown.classList.add('ezg-right'); }
					else { EPG.sound.bad(); shown.classList.add('ezg-wrong'); }
					i++; g.track(correct, words.length);
					g.later(next, won ? 1100 : 1900);
				}
				draw();
			}
			'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (ch) {
				var b = btn('ezg-key', ch);
				b.addEventListener('click', function () { guess(ch, b); });
				keys.appendChild(b);
			});
			onKey = function (e) {
				if (e.ctrlKey || e.metaKey || e.altKey) return;
				var ch = (e.key || '').toUpperCase();
				if (!/^[A-Z]$/.test(ch)) return;
				var b = Array.prototype.filter.call(keys.children, function (x) { return x.textContent === ch; })[0];
				guess(ch, b);
			};
			document.addEventListener('keydown', onKey);
			draw();
		}
		next();
	};

	/* ---------- Type the Answer ---------- */
	E.typeanswer = function (g, items) {
		var words = EPG.shuffle(items).slice(0, 20), i = 0, correct = 0;
		var wrap = el('div', 'ezg-type'); g.stage.appendChild(wrap);
		function next() {
			if (i >= words.length) return g.finish({ correct: correct, total: words.length });
			g.progress(i + 1, words.length); g.track(correct, words.length);
			var it = words[i], tries = 0, done = false, n = letters(it.w).length;
			wrap.innerHTML = '';
			wrap.appendChild(clueBox(it, ''));
			var hint = el('div', 'ezg-tip', n + ' letters');
			var form = el('form', 'ezg-type-form');
			var inp = document.createElement('input');
			inp.type = 'text'; inp.autocomplete = 'off'; inp.setAttribute('autocapitalize', 'off'); inp.spellcheck = false; inp.className = 'ezg-input';
			inp.setAttribute('aria-label', 'Your answer');
			var go = btn('ezg-btn-main', 'Check'); go.type = 'submit';
			form.appendChild(inp); form.appendChild(go);
			var msg = el('div', 'ezg-type-msg');
			form.addEventListener('submit', function (e) {
				e.preventDefault();
				if (done || !inp.value.trim()) return;
				if (EPG.norm(inp.value) === EPG.norm(it.w)) {
					done = true; inp.classList.add('ezg-right'); EPG.sound.ok();
					if (tries === 0) { correct++; g.addScore(1); }
					EPG.label(msg, '@check Correct!');
					i++; g.track(correct, words.length); g.later(next, 900);
				} else {
					tries++; EPG.sound.bad(); EPG.shake(inp); inp.classList.add('ezg-wrong');
					if (tries === 1) { msg.textContent = 'Try again. It starts with "' + String(it.w).trim().charAt(0) + '".'; }
					else {
						done = true; msg.textContent = 'The answer is: ' + it.w;
						i++; g.track(correct, words.length); g.later(next, 1900);
					}
				}
			});
			inp.addEventListener('input', function () { inp.classList.remove('ezg-wrong'); });
			wrap.appendChild(hint); wrap.appendChild(form); wrap.appendChild(msg);
			setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }, 50);
		}
		next();
	};

	/* ---------- Word Search ---------- */
	E.wordsearch = function (g, items) {
		var seen = {}, words = [];
		EPG.shuffle(items).forEach(function (it) { var w = letters(it.w); if (w.length >= 2 && !seen[w] && words.length < 12) { seen[w] = 1; words.push(w); } });
		var longest = words.reduce(function (m, w) { return Math.max(m, w.length); }, 0);
		var total = words.reduce(function (m, w) { return m + w.length; }, 0);
		var size = Math.min(14, Math.max(8, longest, Math.ceil(Math.sqrt(total * 2.2))));
		var dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
		var grid = [], placed = [];
		for (var r = 0; r < size; r++) { grid.push([]); for (var c = 0; c < size; c++) grid[r].push(''); }
		words.sort(function (a, b) { return b.length - a.length; }).forEach(function (w) {
			for (var t = 0; t < 300; t++) {
				var d = dirs[Math.floor(Math.random() * (w.length > 6 && t < 150 ? 2 : dirs.length))];
				var r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
				var r1 = r0 + d[0] * (w.length - 1), c1 = c0 + d[1] * (w.length - 1);
				if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;
				var ok = true;
				for (var k = 0; k < w.length; k++) { var ch = grid[r0 + d[0] * k][c0 + d[1] * k]; if (ch && ch !== w[k]) { ok = false; break; } }
				if (!ok) continue;
				for (k = 0; k < w.length; k++) grid[r0 + d[0] * k][c0 + d[1] * k] = w[k];
				placed.push({ w: w, found: false });
				return;
			}
		});
		var AZ = 'ABCDEFGHIJKLMNOPRSTUWY';
		for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = AZ[Math.floor(Math.random() * AZ.length)];

		var found = 0, start = null, dragging = false, colorN = 0;
		var board = el('div', 'ezg-ws');
		board.style.setProperty('--n', size);
		var cells = [];
		for (r = 0; r < size; r++) {
			cells.push([]);
			for (c = 0; c < size; c++) {
				var cell = el('div', 'ezg-ws-c', grid[r][c]);
				cell.dataset.r = r; cell.dataset.c = c;
				board.appendChild(cell); cells[r].push(cell);
			}
		}
		var list = el('div', 'ezg-ws-list');
		var chips = {};
		placed.slice().sort(function (a, b) { return a.w < b.w ? -1 : 1; }).forEach(function (p) { var s = el('span', 'ezg-ws-w', p.w); chips[p.w] = s; list.appendChild(s); });
		function cellAt(x, y) { var t = document.elementFromPoint(x, y); return t && t.classList && t.classList.contains('ezg-ws-c') ? t : null; }
		function line(a, b) {
			var r0 = +a.dataset.r, c0 = +a.dataset.c, r1 = +b.dataset.r, c1 = +b.dataset.c;
			var dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0);
			var len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
			if (!(r0 === r1 || c0 === c1 || Math.abs(r1 - r0) === Math.abs(c1 - c0))) return null;
			var out = [];
			for (var k = 0; k <= len; k++) out.push(cells[r0 + dr * k][c0 + dc * k]);
			return out;
		}
		function paint(cs) {
			board.querySelectorAll('.ezg-ws-sel').forEach(function (x) { x.classList.remove('ezg-ws-sel'); });
			(cs || []).forEach(function (x) { x.classList.add('ezg-ws-sel'); });
		}
		function tryLine(a, b) {
			var cs = line(a, b);
			paint(null);
			if (!cs || cs.length < 2) return false;
			var s = cs.map(function (x) { return x.textContent; }).join(''), rev = s.split('').reverse().join('');
			var hit = placed.filter(function (p) { return !p.found && (p.w === s || p.w === rev); })[0];
			if (!hit) { EPG.sound.bad(); return true; }
			hit.found = true; found++; colorN++;
			cs.forEach(function (x) { x.classList.add('ezg-ws-found', 'ezg-ws-f' + (colorN % 6)); });
			chips[hit.w].classList.add('ezg-ws-done');
			EPG.sound.ok(); g.addScore(1); g.track(found, placed.length); g.progress(found, placed.length);
			if (found === placed.length) g.later(function () { g.finish({ correct: found, total: placed.length }); }, 700);
			return true;
		}
		board.addEventListener('pointerdown', function (e) {
			var t = cellAt(e.clientX, e.clientY); if (!t) return;
			e.preventDefault();
			if (start && start !== t) { tryLine(start, t); start.classList.remove('ezg-ws-start'); start = null; return; }
			if (start === t) { start.classList.remove('ezg-ws-start'); start = null; return; }
			start = t; dragging = true; t.classList.add('ezg-ws-start'); paint([t]);
		});
		board.addEventListener('pointermove', function (e) {
			if (!dragging || !start) return;
			var t = cellAt(e.clientX, e.clientY);
			if (t) paint(line(start, t) || [start]);
		});
		function up(e) {
			if (!dragging) return;
			dragging = false;
			var t = cellAt(e.clientX, e.clientY);
			if (t && start && t !== start) { tryLine(start, t); start.classList.remove('ezg-ws-start'); start = null; }
		}
		board.addEventListener('pointerup', up);
		board.addEventListener('pointercancel', function () { dragging = false; });
		g.progress(0, placed.length);
		g.track(0, placed.length);
		g.stage.appendChild(el('p', 'ezg-tip', 'Tap the first letter and then the last letter of a word, or drag across it.'));
		g.stage.appendChild(board); g.stage.appendChild(list);
		g.stage.appendChild(el('div', 'ezg-row')).appendChild(btn('ezg-btn-light', '@flag I give up', function () {
			placed.forEach(function (p) { if (!p.found) chips[p.w].classList.add('ezg-ws-missed'); });
			g.finish({ correct: found, total: placed.length });
		}));
	};

	/* ---------- Crossword ---------- */
	function buildCrossword(list) {
		var cells = {}, placed = [];
		function get(r, c) { return cells[r + ',' + c]; }
		function canPlace(w, r, c, dir) {
			var dr = dir === 'down' ? 1 : 0, dc = dir === 'down' ? 0 : 1, hits = 0;
			if (get(r - dr, c - dc) || get(r + dr * w.length, c + dc * w.length)) return -1;
			for (var k = 0; k < w.length; k++) {
				var rr = r + dr * k, cc = c + dc * k, ch = get(rr, cc);
				if (ch) { if (ch.l !== w[k] || ch[dir]) return -1; hits++; }
				else if (get(rr + dc, cc + dr) || get(rr - dc, cc - dr)) return -1;
			}
			return hits;
		}
		function put(it, r, c, dir) {
			var dr = dir === 'down' ? 1 : 0, dc = dir === 'down' ? 0 : 1;
			for (var k = 0; k < it.w.length; k++) {
				var key = (r + dr * k) + ',' + (c + dc * k);
				cells[key] = cells[key] || { l: it.w[k] };
				cells[key][dir] = true;
			}
			placed.push({ w: it.w, clue: it.clue, r: r, c: c, dir: dir });
		}
		list.forEach(function (it, idx) {
			if (idx === 0) { put(it, 0, 0, 'across'); return; }
			var best = null;
			placed.forEach(function (p) {
				var pdr = p.dir === 'down' ? 1 : 0, pdc = p.dir === 'down' ? 0 : 1, dir = p.dir === 'down' ? 'across' : 'down';
				for (var a = 0; a < p.w.length; a++) for (var b = 0; b < it.w.length; b++) {
					if (p.w[a] !== it.w[b]) continue;
					var r = p.r + pdr * a, c = p.c + pdc * a;
					var r0 = dir === 'down' ? r - b : r, c0 = dir === 'down' ? c : c - b;
					var h = canPlace(it.w, r0, c0, dir);
					if (h > 0 && (!best || h > best.h)) best = { r: r0, c: c0, dir: dir, h: h };
				}
			});
			if (best) put(it, best.r, best.c, best.dir);
		});
		return placed;
	}
	E.crossword = function (g, items) {
		var seen = {}, list = [];
		items.forEach(function (it) { var w = letters(it.w); if (w.length >= 2 && !seen[w] && it.clue) { seen[w] = 1; list.push({ w: w, clue: it.clue }); } });
		list = EPG.shuffle(list).slice(0, 14).sort(function (a, b) { return b.w.length - a.w.length; });
		var placed = [];
		for (var tries = 0; tries < 6; tries++) {
			var p = buildCrossword(tries ? [list[0]].concat(EPG.shuffle(list.slice(1))) : list);
			if (p.length > placed.length) placed = p;
			if (placed.length === list.length) break;
		}
		var minR = Infinity, minC = Infinity, maxR = -Infinity, maxC = -Infinity;
		placed.forEach(function (p) {
			var dr = p.dir === 'down' ? 1 : 0, dc = 1 - dr;
			minR = Math.min(minR, p.r); minC = Math.min(minC, p.c);
			maxR = Math.max(maxR, p.r + dr * (p.w.length - 1)); maxC = Math.max(maxC, p.c + dc * (p.w.length - 1));
		});
		var R = maxR - minR + 1, C = maxC - minC + 1;
		placed.forEach(function (p) { p.r -= minR; p.c -= minC; });
		var starts = {}, n = 0;
		placed.slice().sort(function (a, b) { return a.r - b.r || a.c - b.c; }).forEach(function (p) {
			var k = p.r + ',' + p.c;
			if (!starts[k]) starts[k] = ++n;
			p.n = starts[k];
		});
		var sol = {}, inputs = {}, dir = 'across', active = null;
		placed.forEach(function (p) {
			var dr = p.dir === 'down' ? 1 : 0, dc = 1 - dr;
			for (var k = 0; k < p.w.length; k++) sol[(p.r + dr * k) + ',' + (p.c + dc * k)] = p.w[k];
		});
		var board = el('div', 'ezg-cw');
		board.style.setProperty('--cols', C);
		for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
			var key = r + ',' + c;
			if (!sol[key]) { board.appendChild(el('div', 'ezg-cw-x')); continue; }
			var cell = el('div', 'ezg-cw-c');
			if (starts[key]) cell.appendChild(el('span', 'ezg-cw-n', String(starts[key])));
			var inp = document.createElement('input');
			inp.maxLength = 1; inp.autocomplete = 'off'; inp.setAttribute('autocapitalize', 'characters'); inp.spellcheck = false;
			inp.setAttribute('aria-label', 'Row ' + (r + 1) + ' column ' + (c + 1));
			inp.dataset.k = key;
			cell.appendChild(inp); board.appendChild(cell);
			inputs[key] = inp;
		}
		function step(key, back) {
			var a = key.split(',').map(Number), dr = dir === 'down' ? 1 : 0, dc = 1 - dr, s = back ? -1 : 1;
			return inputs[(a[0] + dr * s) + ',' + (a[1] + dc * s)];
		}
		function hasDir(key, d) {
			var a = key.split(',').map(Number), dr = d === 'down' ? 1 : 0, dc = 1 - dr;
			return !!(inputs[(a[0] + dr) + ',' + (a[1] + dc)] || inputs[(a[0] - dr) + ',' + (a[1] - dc)]);
		}
		Object.keys(inputs).forEach(function (key) {
			var inp = inputs[key];
			inp.addEventListener('focus', function () {
				if (active === inp) return;
				active = inp;
				if (!hasDir(key, dir)) dir = dir === 'down' ? 'across' : 'down';
			});
			inp.addEventListener('click', function () {
				if (active === inp && hasDir(key, dir === 'down' ? 'across' : 'down') && hasDir(key, dir)) dir = dir === 'down' ? 'across' : 'down';
			});
			inp.addEventListener('input', function () {
				inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
				inp.parentNode.classList.remove('ezg-wrong', 'ezg-right');
				if (inp.value) { var nx = step(key, false); if (nx) nx.focus(); }
			});
			inp.addEventListener('keydown', function (e) {
				if (e.key === 'Backspace' && !inp.value) { var pv = step(key, true); if (pv) { e.preventDefault(); pv.focus(); pv.value = ''; } }
				var arrows = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
				if (arrows[e.key]) {
					var a = key.split(',').map(Number), m = arrows[e.key], t = inputs[(a[0] + m[0]) + ',' + (a[1] + m[1])];
					if (t) { e.preventDefault(); dir = m[0] ? 'down' : 'across'; t.focus(); }
				}
			});
		});
		var clues = el('div', 'ezg-cw-clues');
		['across', 'down'].forEach(function (d) {
			var ps = placed.filter(function (p) { return p.dir === d; }).sort(function (a, b) { return a.n - b.n; });
			if (!ps.length) return;
			var box = el('div', 'ezg-cw-col');
			box.appendChild(el('h4', '', d === 'across' ? 'Across →' : 'Down ↓'));
			ps.forEach(function (p) {
				var b = btn('ezg-cw-clue');
				b.appendChild(el('b', '', p.n + '. '));
				b.appendChild(side(p.clue));
				b.appendChild(el('span', 'ezg-cw-len', ' (' + p.w.length + ')'));
				b.addEventListener('click', function () { dir = d; active = null; inputs[p.r + ',' + p.c].focus(); });
				box.appendChild(b);
			});
			clues.appendChild(box);
		});
		function words() {
			return placed.filter(function (p) {
				var dr = p.dir === 'down' ? 1 : 0, dc = 1 - dr;
				for (var k = 0; k < p.w.length; k++) if (inputs[(p.r + dr * k) + ',' + (p.c + dc * k)].value !== p.w[k]) return false;
				return true;
			}).length;
		}
		var row = el('div', 'ezg-row');
		row.appendChild(btn('ezg-btn-main', '@check Check', function () {
			var allOk = true;
			Object.keys(inputs).forEach(function (k) {
				var v = inputs[k].value, cl = inputs[k].parentNode;
				cl.classList.remove('ezg-wrong', 'ezg-right');
				if (!v) { allOk = false; return; }
				if (v === sol[k]) cl.classList.add('ezg-right'); else { cl.classList.add('ezg-wrong'); allOk = false; }
			});
			var w = words(); g.setScore(w); g.track(w, placed.length);
			if (allOk) { EPG.sound.win(); g.later(function () { g.finish({ correct: placed.length, total: placed.length }); }, 800); }
			else EPG.sound.bad();
		}));
		row.appendChild(btn('ezg-btn-light', '@flag Show answers', function () {
			var w = words();
			Object.keys(inputs).forEach(function (k) { if (inputs[k].value !== sol[k]) { inputs[k].value = sol[k]; inputs[k].parentNode.classList.add('ezg-shown'); } });
			g.later(function () { g.finish({ correct: w, total: placed.length }); }, 2200);
		}));
		g.track(0, placed.length);
		g.stage.appendChild(board); g.stage.appendChild(row); g.stage.appendChild(clues);
	};

	/* ---------- Make the Sentence ---------- */
	E.unjumble = function (g, items) {
		var list = EPG.shuffle(items).slice(0, 15), i = 0, correct = 0;
		var wrap = el('div', 'ezg-unj'); g.stage.appendChild(wrap);
		function next() {
			if (i >= list.length) return g.finish({ correct: correct, total: list.length });
			g.progress(i + 1, list.length); g.track(correct, list.length);
			var words = list[i].s.split(/\s+/), failed = false, done = false;
			wrap.innerHTML = '';
			var ans = el('div', 'ezg-unj-ans'), bank = el('div', 'ezg-bank');
			EPG.mix(words.map(function (w, k) { return { w: w, k: k }; })).forEach(function (o) {
				var ch = btn('ezg-chip', o.w); ch._w = o.w;
				ch.addEventListener('click', function () {
					if (done) return;
					ans.classList.remove('ezg-wrong');
					if (ch.parentNode === bank) ans.appendChild(ch); else bank.appendChild(ch);
					EPG.sound.flip();
					if (!bank.children.length) check();
				});
				bank.appendChild(ch);
			});
			function check() {
				var got = Array.prototype.map.call(ans.children, function (x) { return x._w; }).join(' ');
				if (EPG.norm(got) === EPG.norm(words.join(' '))) {
					done = true; ans.classList.add('ezg-right'); EPG.sound.ok();
					if (!failed) { correct++; g.addScore(1); }
					i++; g.track(correct, list.length); g.later(next, 1000);
				} else { failed = true; ans.classList.add('ezg-wrong'); EPG.shake(ans); EPG.sound.bad(); }
			}
			var row = el('div', 'ezg-row');
			row.appendChild(btn('ezg-btn-light', '@skip Show the answer', function () {
				if (done) return; done = true;
				ans.innerHTML = ''; bank.innerHTML = '';
				words.forEach(function (w) { ans.appendChild(el('span', 'ezg-chip ezg-shown', w)); });
				i++; g.track(correct, list.length); g.later(next, 2200);
			}));
			wrap.appendChild(el('p', 'ezg-tip', 'Tap the words in the right order. Tap a word again to take it back.'));
			wrap.appendChild(ans); wrap.appendChild(bank); wrap.appendChild(row);
		}
		next();
	};

	/* ---------- Missing Word ---------- */
	E.missingword = function (g, items) {
		var all = EPG.shuffle(items).slice(0, 25), pages = [], p = 0, correct = 0, total = 0;
		for (var k = 0; k < all.length; k += 5) pages.push(all.slice(k, k + 5));
		all.forEach(function (it) { total += (it.s.match(/\[[^\]]+\]/g) || []).length; });
		function page() {
			var set = pages[p], sel = null, checked = false, gaps = [];
			if (pages.length > 1) g.progress(p + 1, pages.length);
			g.track(correct, total);
			g.stage.innerHTML = '';
			var box = el('div', 'ezg-gaps'), bank = el('div', 'ezg-bank');
			set.forEach(function (it) {
				var line = el('div', 'ezg-gap-line');
				it.s.split(/(\[[^\]]+\])/).forEach(function (part) {
					var m = part.match(/^\[([^\]]+)\]$/);
					if (!m) { if (part) line.appendChild(document.createTextNode(part)); return; }
					var gap = el('span', 'ezg-gap'); gap.setAttribute('role', 'button'); gap.tabIndex = 0;
					var o = { ans: m[1].trim(), el: gap, chip: null };
					gap.addEventListener('click', function () {
						if (checked) return;
						if (!sel) { if (o.chip) back(o.chip); return; }
						if (o.chip) back(o.chip);
						gaps.forEach(function (x) { if (x.chip === sel) { x.chip = null; x.el.classList.remove('ezg-filled'); } });
						gap.appendChild(sel); o.chip = sel; gap.classList.add('ezg-filled'); sel.classList.remove('ezg-sel'); sel = null; EPG.sound.flip(); update();
					});
					gap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gap.click(); } });
					gaps.push(o); line.appendChild(gap);
				});
				box.appendChild(line);
			});
			function back(ch) { gaps.forEach(function (x) { if (x.chip === ch) { x.chip = null; x.el.classList.remove('ezg-filled'); } }); bank.appendChild(ch); ch.classList.remove('ezg-sel'); if (sel === ch) sel = null; update(); }
			EPG.shuffle(gaps.map(function (o) { return o.ans; })).forEach(function (w) {
				var ch = btn('ezg-chip', w); ch._w = w;
				ch.addEventListener('click', function (e) {
					e.stopPropagation();
					if (checked) return;
					if (sel && sel !== ch && ch.parentNode !== bank) { ch.parentNode.click(); return; }
					if (sel === ch) { ch.classList.remove('ezg-sel'); sel = null; return; }
					if (sel) sel.classList.remove('ezg-sel');
					sel = ch; ch.classList.add('ezg-sel');
				});
				bank.appendChild(ch);
			});
			bank.addEventListener('click', function (e) { if (e.target === bank && sel && sel.parentNode !== bank) back(sel); });
			var check = btn('ezg-btn-main ezg-btn-big', '@check Check'); check.disabled = true;
			function update() { check.disabled = !gaps.every(function (o) { return o.chip; }); }
			check.addEventListener('click', function () {
				if (!checked) {
					checked = true;
					var good = 0;
					gaps.forEach(function (o) {
						var ok = EPG.norm(o.chip._w) === EPG.norm(o.ans);
						o.el.classList.add(ok ? 'ezg-right' : 'ezg-wrong');
						if (ok) good++; else o.el.appendChild(el('span', 'ezg-gap-fix', ' → ' + o.ans));
					});
					correct += good; g.addScore(good); g.track(correct, total);
					good === gaps.length ? EPG.sound.ok() : EPG.sound.bad();
					check.textContent = p + 1 < pages.length ? 'Next →' : 'See my score';
					return;
				}
				p++;
				if (p < pages.length) page(); else g.finish({ correct: correct, total: total });
			});
			g.stage.appendChild(el('p', 'ezg-tip', 'Tap a word, then tap the gap where it goes.'));
			g.stage.appendChild(box); g.stage.appendChild(bank);
			var row = el('div', 'ezg-row'); row.appendChild(check); g.stage.appendChild(row);
		}
		page();
	};
})();
