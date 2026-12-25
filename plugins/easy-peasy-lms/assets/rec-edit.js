/* Edit a class recording: choose the parts to cut. The original always stays. */
(function () {
	'use strict';
	var C = window.EPE_REC, box = document.getElementById('epe-re'); if (!C || !box) return;
	var len = +C.secs || 0, KIND = { s: 'Silence', n: 'Internet Break', m: 'Your Cut' }, from = null, dirty = false, url = '';
	// saved cuts first; marks that are not used yet are offered, not cut
	var list = C.cuts.map(function (c) { return { a: +c[0], b: +c[1], k: c[2], on: true }; });
	C.marks.forEach(function (c) { if (!list.some(function (x) { return +c[0] < x.b && +c[1] > x.a; })) list.push({ a: +c[0], b: +c[1], k: c[2], on: !C.saved }); });
	function $(s) { return box.querySelector(s); }
	function esc(s) { var d = document.createElement('i'); d.textContent = s; return d.innerHTML.replace(/"/g, '&quot;'); }
	function tm(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
	box.innerHTML = '<div class="epe-re-vid"><video controls playsinline preload="metadata" src="' + esc(C.src) + '"></video></div>' +
		'<div class="epe-re-line" title="Tap to go to this moment"><i class="epe-re-now"></i></div>' +
		'<p class="epe-re-key"><span class="is-s">Silence</span><span class="is-n">Internet Break</span><span class="is-m">Your Cut</span></p>' +
		'<div class="epe-re-btns"><button type="button" class="epe-btn epe-btn-small" data-a="from">Cut Starts Here</button><button type="button" class="epe-btn epe-btn-small" data-a="to" disabled>Cut Ends Here</button>' +
		'<button type="button" class="epe-btn epe-btn-small" data-a="before">Cut Everything Before</button><button type="button" class="epe-btn epe-btn-small" data-a="after">Cut Everything After</button>' +
		'<button type="button" class="epe-btn epe-btn-small" data-a="find">Find Silent Parts</button></div>' +
		'<p class="epe-re-msg" role="status"></p><label class="epe-re-check"><input type="checkbox" class="epe-re-skip" checked> Skip the cut parts while I watch</label>' +
		'<h3>Parts To Cut</h3><div class="epe-re-list"></div>' +
		'<label class="epe-re-f">Name (students see this)<input type="text" class="epe-re-name" maxlength="80" placeholder="For example: Unit 3, My Family" value="' + esc(C.title) + '"></label>' +
		'<label class="epe-re-check"><input type="checkbox" class="epe-re-hide"' + (C.hide === '1' ? ' checked' : '') + '> Hide this recording from students and parents</label>' +
		'<p class="epe-re-sum"></p><div class="epe-re-btns"><button type="button" class="epe-btn" data-a="save">Save Recording</button><button type="button" class="epe-btn epe-btn-small" data-a="reset">Bring Back The Full Recording</button></div><p class="epe-re-note">The full recording stays safe. You can change the cuts again at any time.</p>';
	var v = $('video'), line = $('.epe-re-line'), msg = $('.epe-re-msg');
	function say(t, bad) { msg.textContent = t; msg.classList.toggle('is-bad', !!bad); }
	function merged() { var o = []; list.filter(function (c) { return c.on; }).sort(function (x, y) { return x.a - y.a; }).forEach(function (c) { var l = o[o.length - 1]; if (l && c.a <= l.b) l.b = Math.max(l.b, c.b); else o.push({ a: c.a, b: c.b }); }); return o; }
	function draw() {
		list.sort(function (x, y) { return x.a - y.a; });
		line.querySelectorAll('b').forEach(function (e) { e.remove(); });
		list.forEach(function (c) { var e = document.createElement('b'); e.className = 'is-' + c.k + (c.on ? '' : ' is-no'); e.style.left = c.a / len * 100 + '%'; e.style.width = Math.max(.3, (Math.min(c.b, len) - c.a) / len * 100) + '%'; line.appendChild(e); });
		$('.epe-re-list').innerHTML = list.length ? list.map(function (c, i) { return '<div class="epe-re-row is-' + c.k + '"><label><input type="checkbox" data-i="' + i + '"' + (c.on ? ' checked' : '') + '> <b>' + tm(c.a) + ' - ' + tm(c.b) + '</b> <span>' + KIND[c.k] + ', ' + Math.round(c.b - c.a) + ' sec</span></label><button type="button" data-see="' + i + '">See It</button>' + (c.k === 'm' ? '<button type="button" data-del="' + i + '">Remove</button>' : '') + '</div>'; }).join('') : '<p>Nothing is cut yet.</p>';
		var cut = merged().reduce(function (n, c) { return n + Math.min(c.b, len) - c.a; }, 0); $('.epe-re-sum').textContent = 'Full length ' + tm(len) + '. After cutting about ' + tm(len - cut) + '.';
	}
	function add(a, b, k) { if (b - a < .5) { say('This part is too short.', true); return false; } list.push({ a: a, b: b, k: k || 'm', on: true }); dirty = true; draw(); return true; }
	v.addEventListener('loadedmetadata', function () { if (isFinite(v.duration) && v.duration > 1) { len = v.duration; draw(); } });
	v.addEventListener('error', function () { say('This browser cannot play the recording. Please use Google Chrome.', true); });
	function step() { $('.epe-re-now').style.left = Math.min(100, v.currentTime / len * 100) + '%'; if (v.paused || !$('.epe-re-skip').checked) return; merged().forEach(function (c) { if (v.currentTime >= c.a && v.currentTime < c.b - .15) { if (c.b >= len - .5) v.pause(); else v.currentTime = c.b; } }); }
	v.addEventListener('timeupdate', step); setInterval(function () { if (!v.paused) step(); }, 120);
	line.addEventListener('click', function (e) { var r = line.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(len - .1, (e.clientX - r.left) / r.width * len)); });
	box.addEventListener('change', function (e) { if (e.target.hasAttribute('data-i')) { list[+e.target.getAttribute('data-i')].on = e.target.checked; draw(); } dirty = true; });
	box.addEventListener('click', function (e) {
		var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), t = v.currentTime;
		if (b.hasAttribute('data-see')) { $('.epe-re-skip').checked = false; v.currentTime = Math.max(0, list[+b.getAttribute('data-see')].a - 2); v.play(); v.scrollIntoView({ block: 'center' }); }
		if (b.hasAttribute('data-del')) { list.splice(+b.getAttribute('data-del'), 1); dirty = true; draw(); }
		if (a === 'from') { from = t; $('[data-a="to"]').disabled = false; say('Cut starts at ' + tm(t) + '. Now go to the end of the part and tap "Cut Ends Here".'); }
		if (a === 'to') { if (from == null || t <= from) { say('Go forward in the video first, then tap "Cut Ends Here".', true); return; } if (add(from, t)) { say('This part will be cut.'); from = null; b.disabled = true; } }
		if (a === 'before' && add(0, t)) say('Everything before ' + tm(t) + ' will be cut.');
		if (a === 'after' && add(t, len)) say('Everything after ' + tm(t) + ' will be cut.');
		if (a === 'find') find(b);
		if (a === 'reset' && confirm('Bring back the full recording without any cuts?')) { list.forEach(function (c) { c.on = false; }); draw(); save([]); }
		if (a === 'save') save(list.filter(function (c) { return c.on; }).map(function (c) { return [c.a, c.b, c.k]; }));
	});
	function busy(on) { box.querySelectorAll('.epe-re-btns button').forEach(function (b) { b.disabled = on || (b.getAttribute('data-a') === 'to' && from == null); }); }
	function save(cuts) {
		busy(true); say('Saving. A long recording can take a minute. Please keep this page open.');
		fetch(C.rest, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify({ room: +C.room, cuts: cuts, title: $('.epe-re-name').value, hide: $('.epe-re-hide').checked ? 1 : 0 }) })
			.then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message); return j; }); })
			.then(function (j) { busy(false); dirty = false; say('Saved. ' + (j.cuts ? 'Students now see ' + tm(j.secs) + ' instead of ' + tm(len) + '.' : 'Students see the full recording.')); })
			.catch(function (e) { busy(false); say((e && e.message) || 'Could not save. Please try again.', true); });
	}
	/* older recordings: listen to the whole sound once and find where nobody speaks */
	function find(b) {
		if (+C.bytes > 350e6) { say('This recording is too long for the search. Please cut by hand.', true); return; }
		busy(true); say('Listening to the whole recording. This can take a few minutes...');
		fetch(C.src, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (d) { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 8000, 8000).decodeAudioData(d); }).then(function (au) {
			var x = au.getChannelData(0), w = 800, q = null, n = 0, i, k, m; // 0.1 second steps
			list = list.filter(function (c) { return c.k !== 's'; }); // the fresh search replaces the old silent parts
			for (i = 0; i <= x.length; i += w) { m = i >= x.length ? 1 : 0; for (k = i; k < i + w && k < x.length; k += 2) { var y = Math.abs(x[k]); if (y > m) m = y; } var t = i / 8000; if (m > .032) { if (q != null && t - q >= 8) { list.push({ a: q + 1, b: t - 1, k: 's', on: true }); n++; } q = null; } else if (q == null) q = t; }
			busy(false); dirty = true; draw(); say(n ? n + ' silent part(s) found. Check them below, then tap Save Recording.' : 'No long silent parts were found.');
		}).catch(function () { busy(false); say('The sound could not be read here. Please use Google Chrome on a computer, or cut by hand.', true); });
	}
	window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
	draw();
})();
