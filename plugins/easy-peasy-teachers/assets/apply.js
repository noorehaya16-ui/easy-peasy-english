/* Become A Teacher: form, files, video, status page. No libraries. */
(function () {
'use strict';
var C = window.EPTA, D = document, SAVE = 'epta_form_v1';
var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
var NET = 'The internet connection is weak. Please check it and try again.';

function post(path, body) {
	var fd = body instanceof FormData;
	var ctl = 'AbortController' in window ? new AbortController() : null;
	var t = setTimeout(function () { if (ctl) ctl.abort(); }, 90000);
	return fetch(C.api.replace(/\/$/, '') + path, { method: 'POST', body: fd ? body : JSON.stringify(body), headers: fd ? {} : { 'Content-Type': 'application/json' }, credentials: 'omit', signal: ctl ? ctl.signal : undefined })
		.then(function (r) {
			return r.json().catch(function () { return null; }).then(function (j) {
				clearTimeout(t);
				if (r.ok && j) return j;
				var e = new Error((j && j.message && j.code !== 'rest_no_route') ? j.message : 'Something went wrong. Please try again in a minute.');
				e.code = j && j.code; e.status = r.status; e.fields = j && j.data && j.data.fields;
				throw e;
			});
		}, function () { clearTimeout(t); var e = new Error(NET); e.net = true; throw e; });
}
function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function rnd() { var a = new Uint8Array(24), s = '', c = 'abcdefghijkmnpqrstuvwxyz23456789'; crypto.getRandomValues(a); a.forEach(function (x) { s += c[x % 32]; }); return s; }
function mb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function show(el, msg) { if (!el) return; el.textContent = msg || ''; el.hidden = !msg; }
function el(tag, txt, cls) { var x = D.createElement(tag); if (txt) x.textContent = txt; if (cls) x.className = cls; return x; }

/* ---------- Sending a file in small pieces, so a weak connection does not start from zero ---------- */
var busy = 0;
function upload(file, name, kind, auth, path, chunk, onp, state) {
	var uid = rnd(), at = 0, fails = 0;
	busy++;
	function step() {
		if (state.stop) return Promise.reject(new Error('stopped'));
		var fd = new FormData();
		Object.keys(auth).forEach(function (k) { fd.append(k, auth[k]); });
		fd.append('kind', kind); fd.append('uid', uid); fd.append('name', name); fd.append('total', file.size); fd.append('at', at);
		fd.append('chunk', file.slice(at, Math.min(file.size, at + chunk)), 'part.bin');
		return post(path, fd).then(function (j) {
			if (j.file) return j.file;
			fails = j.at > at ? 0 : fails + 1;
			if (fails > 6) throw new Error(NET);
			at = j.at; onp(at / file.size);
			return step();
		}, function (e) {
			if (e.net) chunk = Math.max(131072, Math.floor(chunk / 2)); // slow internet: smaller pieces
			if ((e.net || e.code === 'again' || e.status >= 502) && ++fails <= 6) return wait(Math.min(15000, 1000 * Math.pow(2, fails - 1))).then(step);
			throw e;
		});
	}
	return step().then(function (f) { busy--; return f; }, function (e) { busy--; throw e; });
}
window.addEventListener('beforeunload', function (e) { if (busy || rec.live || (rec.blob && !rec.sent)) { e.preventDefault(); e.returnValue = ''; } });

/** One line in a file list, with progress. */
function sendFile(o) { // o: file, name, kind, list, err, auth, path, chunk, done, removed
	var li = el('li'), sp = el('span', o.name), em = el('em', 'Sending'), pr = el('progress'), st = {};
	pr.max = 1; pr.value = 0; pr.setAttribute('aria-label', 'Sending ' + o.name);
	li.append(sp, em, pr); o.list.append(li);
	return upload(o.file, o.name, o.kind, o.auth, o.path, o.chunk, function (p) { pr.value = p; em.textContent = Math.round(p * 100) + '%'; }, st)
		.then(function (f) { li.remove(); o.done(f); return f; }, function (e) {
			pr.remove(); em.textContent = 'Not Sent'; show(o.err, e.message);
			var b = el('button', 'Try Again'); b.type = 'button';
			b.onclick = function () { li.remove(); show(o.err, ''); sendFile(o); };
			var x = el('button', 'Remove'); x.type = 'button'; x.onclick = function () { li.remove(); show(o.err, ''); };
			li.append(b, x);
		});
}
function checkFile(f, input, box) {
	var max = +box.dataset.mb, ext = (f.name.match(/\.[^.]+$/) || [''])[0].toLowerCase();
	if (!f.size) return 'This file is empty. Please choose another one.';
	if (f.size > max * 1048576) return 'This file is too big (' + mb(f.size) + '). The limit is ' + max + ' MB.';
	if (input.accept.indexOf('.') > -1 && input.accept.split(',').indexOf(ext) < 0) return 'This type of file is not allowed here. Allowed: ' + input.accept.split(',').filter(function (x) { return x[0] === '.'; }).join(', ') + '.';
	return '';
}

/* ---------- "Get my link" ---------- */
var ff = $('#findform');
if (ff) ff.addEventListener('submit', function (e) {
	e.preventDefault();
	var n = $('#find .note'), b = $('button', ff);
	b.disabled = true;
	post('/find', { email: $('#find-email').value }).then(function (j) { show(n, j.msg); }, function (x) { show(n, x.message); }).then(function () { b.disabled = false; });
});

/* ---------- The form ---------- */
var rec = { live: false };
if (C.page === 'apply') applyPage();
if (C.page === 'status') statusPage();

function applyPage() {
	var form = $('#form'), box = $('#apply'), land = $('#landing'), steps = $$('.step'), cur = 0, key = '', chunk = 1000000, files = [], ready = null, sending = false, tm;
	var S = {}; try { S = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}

	/* Numbers at the top: finished steps can be opened again with one tap. */
	var far = 0, dots = steps.map(function (s, n) {
		var li = el('li'), d = el('button'); d.type = 'button'; d.append(el('i', String(n + 1)), el('span', s.dataset.name));
		d.setAttribute('aria-label', 'Step ' + (n + 1) + ': ' + s.dataset.name); d.onclick = function () { if (n !== cur) go(n, true); };
		li.append(d); $('#dots').append(li); return d;
	});
	function save(quiet) {
		var v = {};
		$$('input,select,textarea', form).forEach(function (i) {
			if (!i.name || i.name === 'website' || i.type === 'file') return;
			if (i.type === 'radio') { if (i.checked) v[i.name] = i.value; }
			else if (i.type === 'checkbox') { if (i.name === 'courses' || i.name === 'grid') { v[i.name] = v[i.name] || []; if (i.checked) v[i.name].push(i.value); } else v[i.name] = i.checked ? 1 : 0; }
			else v[i.name] = i.value;
		});
		S = { key: key || S.key, step: cur, far: far, v: v, link: $('#vlink').value.trim() };
		try { localStorage.setItem(SAVE, JSON.stringify(S)); if (!quiet) { $('#saved').textContent = 'Saved On This Device'; } } catch (e) {}
		return v;
	}
	function fill() {
		var v = S.v || {};
		$$('input,select,textarea', form).forEach(function (i) {
			if (!i.name || !(i.name in v) || i.type === 'file') return;
			if (i.type === 'radio') i.checked = String(v[i.name]) === i.value;
			else if (i.type === 'checkbox') i.checked = Array.isArray(v[i.name]) ? v[i.name].indexOf(i.value) > -1 : !!v[i.name];
			else i.value = v[i.name];
		});
		if (S.link) { $('#vlink').value = S.link; tab('link'); }
		$$('textarea', form).forEach(count);
	}
	function start(fresh) {
		ready = post('/start', { key: fresh ? '' : (S.key || '') }).then(function (j) {
			key = j.key; chunk = j.chunk || chunk; files = j.files || [];
			save(true); drawFiles(); return j;
		});
		ready.catch(function () { ready = null; });
		return ready;
	}
	function needKey() { return ready || start(); }

	/* open and close */
	function open(focus) {
		land.hidden = true; box.hidden = false; D.body.classList.add('form');
		if (!key) needKey().catch(function () {});
		go(Math.min(S.step || 0, steps.length - 1), focus !== false);
	}
	function close() { stopCam(); box.hidden = true; land.hidden = false; D.body.classList.remove('form'); label(); scrollTo(0, 0); }
	function label() { if (S.v && S.v.name) $$('[data-apply]').forEach(function (a) { a.textContent = 'Continue My Application'; }); }
	window.addEventListener('hashchange', route);
	function route() { if (location.hash === '#apply') { if (box.hidden) open(); } else if (!$('#done').hidden) location.reload(); else if (!box.hidden) { save(true); close(); var t = location.hash.length > 1 && D.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); } }
	$$('[data-apply]').forEach(function (a) { a.addEventListener('click', function () { if (location.hash === '#apply') open(); }); });
	$('#leave').onclick = function () { save(); location.hash = '#top'; };
	$('#startover').onclick = function () {
		if (busy) { show($('#formerr'), 'A file is still being sent. Please wait until it is finished.'); return; }
		if (!confirm('Clear everything you wrote and start again?')) return;
		files.forEach(function (f) { post('/file-remove', { key: key, id: f.id }).catch(function () {}); });
		try { localStorage.removeItem(SAVE); } catch (e) {}
		clearTimeout(tm); form.reset(); S = {}; far = 0; files = []; key = ''; $('#saved').textContent = ''; $$('.bad').forEach(function (x) { x.classList.remove('bad'); }); $$('.err', form).forEach(function (x) { show(x, ''); });
		tab('rec'); resetCam(); start(true).catch(function () {}); go(0, true);
	};

	/* steps */
	function go(n, focus) {
		cur = Math.max(0, Math.min(steps.length - 1, n));
		if (steps[cur].dataset.step !== 'video') stopCam();
		steps.forEach(function (s, i) { s.hidden = i !== cur; });
		$('#pname').textContent = steps[cur].dataset.name; $('#pnum').textContent = 'Step ' + (cur + 1) + ' Of ' + steps.length;
		far = Math.max(far, cur, S.far || 0);
		dots.forEach(function (d, i) { d.disabled = i > far; d.className = i === cur ? 'on' : i < far ? 'was' : ''; if (i === cur) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
		$('#back').hidden = cur === 0; $('#next').textContent = cur === steps.length - 1 ? 'Send My Application' : 'Next';
		show($('#formerr'), '');
		if (steps[cur].dataset.step === 'send') review();
		save(true); scrollTo(0, 0);
		if (focus) $('h2', steps[cur]).focus({ preventScroll: true });
	}
	$('#back').onclick = function () { go(cur - 1, true); };
	form.addEventListener('input', function (e) { clearTimeout(tm); tm = setTimeout(save, 400); var f = e.target.closest('.f'); if (f && f.classList.contains('bad')) mark(f, valid(f)); if (e.target.tagName === 'TEXTAREA') count(e.target); });
	/* The page is closed, refreshed or put away: keep the last answers too. */
	function keep() { if (!box.hidden && !form.hidden) { clearTimeout(tm); save(true); } }
	window.addEventListener('pagehide', keep);
	D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') keep(); });
	form.addEventListener('change', function (e) { var f = e.target.closest('.f'); if (f && e.target.type !== 'file' && ['text', 'email', 'phone', 'area'].indexOf(f.dataset.t) > -1 && f.dataset.k) mark(f, valid(f)); if (e.target.name === 'tefl') needTefl(); });
	form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); });
	function count(t) { var f = t.closest('.f'), c = $('[data-count]', f), n = t.value.trim().length, m = +f.dataset.min || 0; if (c) c.textContent = n >= m ? n + ' letters' : (m - n) + ' more letters needed'; }

	/* checks (the server checks everything again) */
	function mobile(v) { var d = v.replace(/\D/g, ''); if (d.indexOf('00') === 0) d = d.slice(2); if (d.indexOf('920') === 0) d = '92' + d.slice(3); if (d.length === 11 && d.indexOf('03') === 0) d = '92' + d.slice(1); if (d.length === 10 && d[0] === '3') d = '92' + d; return /^923\d{9}$/.test(d); }
	function valid(f) {
		var t = f.dataset.t, r = 'r' in f.dataset;
		if (f.dataset.file) return r && !of(f.dataset.file).length ? (f.dataset.file === 'tefl' ? 'You wrote that you have a certificate. Please add it.' : 'Please add this document.') : '';
		if (f.id === 'vid') return of('video').length ? '' : $('#vlink').value.trim() ? (/^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/|\?|$)/i.test($('#vlink').value.trim()) ? '' : 'This video link does not look right. Please copy the full link.') : rec.blob ? 'Please press "Use This Video" first.' : 'Please record a video, choose one, or paste a link.';
		if (!t) return '';
		var i = $('input,select,textarea', f), v = i.value.trim(), any = $$('input:checked', f).length;
		if (t === 'checks') return r && !any ? 'Please choose at least one.' : '';
		if (t === 'grid') return r && !any ? 'Please tap at least one time.' : '';
		if (t === 'radio') return r && !any ? 'Please choose one.' : '';
		if (t === 'quiz') return any ? '' : 'Please choose an answer.';
		if (t === 'check') return r && !any ? 'Please tick this box.' : '';
		if (t === 'select') return r && !v ? 'Please choose one.' : '';
		if (r && !v) return 'Please fill this in.';
		if (t === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'This email address does not look right.';
		if (t === 'phone' && v && !mobile(v)) return 'Please write a Pakistani mobile number, for example 0300 1234567.';
		var m = +f.dataset.min || 0;
		if (v && v.length < m) return m > 10 ? 'Please write a little more (at least ' + m + ' letters).' : 'Please write the full answer.';
		return '';
	}
	function mark(f, msg) {
		f.classList.toggle('bad', !!msg); show($('.err', f), msg);
		if (['text', 'email', 'phone', 'area', 'select', 'check'].indexOf(f.dataset.t) > -1) $('input,select,textarea', f).setAttribute('aria-invalid', msg ? 'true' : 'false');
	}
	function checkStep(s) {
		var first = null;
		$$('.f', s).forEach(function (f) { if (f.id === 'review' || f.id === 'ready') return; var m = valid(f); mark(f, m); if (m && !first) first = f; });
		if (first) { first.scrollIntoView({ block: 'center' }); var i = $('input:not(.hid),select,textarea,button', first); if (i) i.focus({ preventScroll: true }); }
		return !first;
	}
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		if (sending) return;
		if (busy && (steps[cur].dataset.step === 'docs' || steps[cur].dataset.step === 'video' || cur === steps.length - 1)) { show($('#formerr'), 'A file is still being sent. Please wait until it is finished.'); return; }
		if (steps[cur].dataset.step === 'video' && rec.blob && !of('video').length && !$('#vlink').value.trim()) { $('#cuse').hidden = false; show($('#formerr'), 'Please press "Use This Video" first.'); return; }
		if (!checkStep(steps[cur])) return;
		if (cur < steps.length - 1) { go(cur + 1, true); return; }
		for (var i = 0; i < steps.length - 1; i++) if ($$('.f', steps[i]).some(function (f) { return f.id !== 'review' && valid(f); })) { go(i); checkStep(steps[i]); return; }
		send();
	});
	function send() {
		var v = save(true), q = {}, b = $('#next');
		$$('.q input:checked').forEach(function (i) { q[i.name] = +i.value; });
		sending = true; b.disabled = true; b.textContent = 'Sending'; show($('#formerr'), '');
		needKey().then(function () { return post('/send', { key: key, data: v, quiz: q, video_link: of('video').length ? '' : $('#vlink').value.trim(), website: form.website.value }); }).then(function (j) {
			try { localStorage.removeItem(SAVE); } catch (e) {}
			clearTimeout(tm); S = {}; rec.sent = true; form.hidden = true; $('.prog').hidden = true;
			$('#dref').textContent = j.ref; $('#durl').value = j.url; $('#dgo').href = j.url; if (j.test) { $('#dgo').textContent = 'Take My Speaking Test'; $('#dnext').hidden = false; }
			$('#dmail').textContent = j.mailed === false ? 'We could not send you an email, so please copy the link below.' : 'We have also sent an email to ' + v.email.trim() + '. Please check your spam folder if you do not see it.';
			$('#done').hidden = false; scrollTo(0, 0); $('#done h2').focus();
		}).catch(function (e) {
			b.textContent = 'Send My Application';
			if (e.fields) {
				var at = -1;
				Object.keys(e.fields).forEach(function (k) {
					var f = k === 'video' ? $('#vid') : k.indexOf('file_') === 0 ? $('[data-file="' + k.slice(5) + '"]') : $('.f[data-k="' + k + '"]');
					if (!f) return; mark(f, e.fields[k]);
					var i = steps.indexOf(f.closest('.step')); if (at < 0 || i < at) at = i;
				});
				if (Object.keys(e.fields).some(function (k) { return k.indexOf('file_') === 0; })) start().catch(function () {});
				if (at > -1) { go(at, true); var x = $('.bad', steps[at]); if (x) x.scrollIntoView({ block: 'center' }); }
			}
			if (e.code === 'old_key') { start(true).catch(function () {}); e.message = 'This form was open for a long time, so your documents and video must be added again. Your answers are still here.'; }
			show($('#formerr'), e.message);
		}).then(function () { sending = false; b.disabled = false; });
	}
	$('#dcopy').onclick = function () {
		var i = $('#durl'), b = this, ok = function () { b.textContent = 'Copied'; };
		i.select();
		if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(ok, function () { D.execCommand('copy'); ok(); }); else { D.execCommand('copy'); ok(); }
	};

	/* files */
	function of(k) { return files.filter(function (f) { return f.kind === k; }); }
	function row(f) {
		var li = el('li'), b = el('button', 'Remove'); b.type = 'button'; b.setAttribute('aria-label', 'Remove ' + f.name);
		b.onclick = function () { b.disabled = true; post('/file-remove', { key: key, id: f.id }).then(function () { files = files.filter(function (x) { return x.id !== f.id; }); if (f.kind === 'video') resetCam(); drawFiles(); }, function () { b.disabled = false; }); };
		var d = el('div'); d.append(el('span', f.name), el('em', '  Added, ' + mb(f.size))); li.append(d, b); li.dataset.id = f.id; return li;
	}
	function drawFiles() {
		$$('.list li[data-id]', form).forEach(function (x) { x.remove(); });
		files.forEach(function (f) { var l = f.kind === 'video' ? $('#vlist') : $('[data-file="' + f.kind + '"] .list'); if (l) l.prepend(row(f)); });
	}
	function added(f) {
		var box = f.kind === 'video' ? $('#vid') : $('[data-file="' + f.kind + '"]');
		if (f.kind === 'video' || box.dataset.n === '1') files = files.filter(function (x) { return x.kind !== f.kind; });
		if (f.kind === 'video') rec.sent = true;
		files.push(f); drawFiles(); mark(box, ''); show($('#formerr'), '');
	}
	function push(file, name, kind, list, err) {
		return needKey().then(function () { return sendFile({ file: file, name: name, kind: kind, list: list, err: err, auth: { key: key }, path: '/file', chunk: chunk, done: added }); }, function (e) { show(err, e.message); });
	}
	$$('.file[data-file]', form).forEach(function (b) {
		var i = $('input', b), err = $('.err', b);
		i.addEventListener('change', function () {
			var l = Array.prototype.slice.call(i.files); i.value = ''; show(err, '');
			if (+b.dataset.n > 1 && of(b.dataset.file).length + l.length > +b.dataset.n) { show(err, 'You can add up to ' + b.dataset.n + ' files here.'); return; }
			l.reduce(function (p, f) { return p.then(function () { var m = checkFile(f, i, b); if (m) { show(err, f.name + ': ' + m); return; } return push(f, f.name, b.dataset.file, $('.list', b), err); }); }, Promise.resolve());
		});
	});
	function needTefl() { var c = $('input[name=tefl]:checked'), b = $('[data-file=tefl]'), y = c && c.value === 'yes'; if (y) b.dataset.r = ''; else { delete b.dataset.r; mark(b, ''); } $('.opt', b).hidden = !!y; }

	/* video */
	var vid = $('#vid'), cam = $('#cam'), verr = $('.err', vid);
	function tab(n) { $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === n); }); $$('[data-pane]').forEach(function (p) { p.hidden = p.dataset.pane !== n; }); if (n !== 'rec') stopCam(); }
	$$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.dataset.tab); show(verr, ''); }; });
	$('#vfile').addEventListener('change', function () {
		var f = this.files[0]; this.value = ''; show(verr, ''); if (!f) return;
		if (f.size > +vid.dataset.mb * 1048576) return show(verr, 'This video is too big (' + mb(f.size) + '). Record it here, make it shorter, or paste a link.');
		if (!/\.(mp4|m4v|mov|webm|3gp)$/i.test(f.name)) return show(verr, 'Please choose an MP4, MOV or WebM video, or record it here.');
		push(f, f.name, 'video', $('#vlist'), verr);
	});
	function btn(o) { ['copen', 'crec', 'cstop', 'cagain', 'cuse'].forEach(function (i) { $('#' + i).hidden = o.indexOf(i) < 0; }); }
	function stopCam() {
		if (rec.live && rec.mr && rec.mr.state !== 'inactive') { rec.drop = true; rec.mr.stop(); }
		clearInterval(rec.t); rec.live = false; rec.run = (rec.run || 0) + 1;
		if (rec.st) rec.st.getTracks().forEach(function (t) { t.stop(); });
		rec.st = null; cam.srcObject = null; $('#clock').hidden = $('#count').hidden = true;
		if (!rec.blob) { btn(['copen']); $('#camhint').hidden = false; cam.parentNode.classList.remove('live'); }
	}
	function resetCam() { rec.blob = null; if (rec.url) URL.revokeObjectURL(rec.url); rec.url = ''; cam.removeAttribute('src'); cam.controls = false; cam.load(); stopCam(); }
	function openCam() {
		show(verr, '');
		if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { show(verr, 'This browser cannot record video. Please open this page in Chrome or Safari, or use "Choose A Video".'); return; }
		resetCam(); var run = rec.run; $('#copen').disabled = true;
		navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 25, max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
			$('#copen').disabled = false;
			if (run !== rec.run || steps[cur].dataset.step !== 'video') { s.getTracks().forEach(function (t) { t.stop(); }); return; }
			rec.st = s; cam.srcObject = s; cam.muted = true; cam.classList.add('mir'); cam.parentNode.classList.add('live'); cam.play().catch(function () {});
			$('#camhint').hidden = true; btn(['crec']); $('#crec').focus();
		}, function (e) {
			$('#copen').disabled = false;
			show(verr, e.name === 'NotAllowedError' ? 'The camera or mic is blocked. Please allow both for this website in your browser settings, or use "Choose A Video".' : e.name === 'NotFoundError' ? 'We could not find a camera and a mic on this device. Please use your phone, or use "Choose A Video".' : 'The camera could not open. Please close other apps that use it, or use "Choose A Video".');
		});
	}
	$('#copen').onclick = openCam;
	$('#cagain').onclick = openCam;
	$('#crec').onclick = function () {
		var c = $('#count'), n = 3, run = rec.run; btn([]); c.hidden = false; c.textContent = n;
		rec.t = setInterval(function () { if (run !== rec.run) return; if (--n) { c.textContent = n; return; } clearInterval(rec.t); c.hidden = true; record(); }, 1000);
	};
	function record() {
		var types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], ty = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0], parts = [], mr;
		try { mr = new MediaRecorder(rec.st, ty ? { mimeType: ty, videoBitsPerSecond: 1200000, audioBitsPerSecond: 96000 } : {}); } catch (e) { try { mr = new MediaRecorder(rec.st); } catch (x) { show(verr, 'This browser cannot record video. Please use "Choose A Video".'); stopCam(); return; } }
		rec.mr = mr; rec.drop = false; rec.live = true;
		mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
		mr.onstop = function () {
			if (rec.drop) return;
			var sec = (Date.now() - t0) / 1000, type = (mr.mimeType || ty || 'video/webm').split(';')[0], b = new Blob(parts, { type: type });
			clearInterval(rec.t); rec.live = false; stopCam();
			if (sec < 15 || b.size < 2000) { show(verr, 'This video is very short. Please speak for 1 to 2 minutes.'); btn(['cagain']); return; }
			rec.blob = b; rec.sent = false; rec.name = 'intro-video.' + (type.indexOf('mp4') > -1 ? 'mp4' : 'webm'); rec.url = URL.createObjectURL(b);
			cam.classList.remove('mir'); cam.muted = false; cam.src = rec.url; cam.controls = true; $('#camhint').hidden = true; btn(['cagain', 'cuse']);
			show(verr, sec < 45 ? 'Your video is ' + Math.round(sec) + ' seconds. 1 to 2 minutes is better, but you can still use it.' : '');
		};
		mr.start(1000);
		var t0 = Date.now(), k = $('#clock'); k.hidden = false; k.textContent = '0:00'; btn(['cstop']);
		rec.t = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); k.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 120 && mr.state !== 'inactive') mr.stop(); }, 250);
	}
	$('#cstop').onclick = function () { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); };
	$('#cuse').onclick = function () { var b = rec.blob; if (!b) return; $('#cuse').hidden = true; show(verr, ''); push(b, rec.name, 'video', $('#vlist'), verr); };

	/* check and send */
	function review() {
		var r = $('#review'); r.textContent = '';
		steps.slice(0, -1).forEach(function (s, n) {
			var h = el('div', '', 'rh'), dl = el('dl'), b = el('button', 'Change', 'txt'); b.type = 'button'; b.onclick = function () { go(n, true); }; b.setAttribute('aria-label', 'Change ' + s.dataset.name);
			h.append(el('h3', s.dataset.name), b); r.append(h, dl);
			var add = function (a, c) { var d = el('div'); if (!c) return; d.append(el('dt', a), el('dd', c)); dl.append(d); };
			var quiz = $$('.q', s); if (quiz.length) add('English Questions', quiz.filter(function (q) { return $('input:checked', q); }).length + ' of ' + quiz.length + ' answered');
			$$('.f', s).forEach(function (f) {
				var t = f.dataset.t, l;
				if (f.id === 'ready') return;
				if (f.dataset.file) return add($('b', f).firstChild.textContent.trim(), of(f.dataset.file).map(function (x) { return x.name; }).join('\n'));
				if (f.id === 'vid') return add('Video', of('video').length ? of('video')[0].name : $('#vlink').value.trim());
				if (!t || t === 'quiz') return;
				l = $('legend,label', f).firstChild.textContent.trim();
				if (t === 'check') return add('18 Or Older, Lives In Pakistan', $('input', f).checked ? 'Yes' : 'No');
				if (t === 'radio' || t === 'checks') return add(l, $$('input:checked', f).map(function (i) { return i.nextElementSibling.textContent; }).join('\n'));
				if (t === 'grid') return add(l, $$('input:checked', f).map(function (i) { return i.getAttribute('aria-label'); }).join(', '));
				var i = $('input,select,textarea', f);
				add(l, t === 'select' ? (i.value ? i.selectedOptions[0].textContent : '') : i.value.trim());
			});
		});
	}

	fill(); needTefl(); label(); route();
}

/* ---------- Speaking test: three random questions, one at a time ---------- */
function speakingTest(auth) {
	var cam = $('#cam'), box = $('#tcam'), err = $('#terr'), at = +$('#test').dataset.at, st = null, blob = null, q = null, timer;
	function only(id) { ['topen', 'tgo', 'tend', 'tagain'].forEach(function (i) { $('#' + i).hidden = i !== id; }); }
	function stop() { if (st) st.getTracks().forEach(function (t) { t.stop(); }); st = null; cam.srcObject = null; }
	function openCam() {
		show(err, '');
		if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return show(err, 'This browser cannot record video. Please open this page in Chrome or Safari.');
		$('#topen').disabled = true;
		navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 25, max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
			$('#topen').disabled = false; st = s; cam.srcObject = s; cam.muted = true; cam.classList.add('mir'); box.hidden = false; cam.play().catch(function () {});
			$('#tgo').textContent = 'Show Question ' + (at + 1); only('tgo'); $('#tgo').focus();
		}, function (e) {
			$('#topen').disabled = false;
			show(err, e.name === 'NotAllowedError' ? 'The camera or mic is blocked. Please allow both for this website in your browser settings.' : e.name === 'NotFoundError' ? 'We could not find a camera and a mic on this device.' : 'The camera could not open. Please close other apps that use it and try again.');
		});
	}
	$('#topen').onclick = openCam;
	$('#tgo').onclick = function () {
		var b = this;
		show(err, '');
		if (!st || st.getTracks().some(function (t) { return t.readyState === 'ended'; })) { stop(); only('topen'); return show(err, 'The camera stopped. Please open it again.'); }
		b.disabled = true;
		post('/test-next', { token: auth.token }).then(function (j) { b.disabled = false; q = j; at = j.i - 1; record(); }, function (e) { b.disabled = false; show(err, e.message); });
	};
	function record() {
		var types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], ty = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0], parts = [], mr, t0 = Date.now(), k = $('#clock');
		try { mr = new MediaRecorder(st, ty ? { mimeType: ty, videoBitsPerSecond: 900000, audioBitsPerSecond: 96000 } : {}); } catch (e) { try { mr = new MediaRecorder(st); } catch (x) { return show(err, 'This browser cannot record video. Please open this page in Chrome or Safari.'); } }
		rec.live = true;
		$('#tintro').hidden = true; $('#tnum').hidden = $('#tq').hidden = false; $('#tnum').textContent = 'Question ' + q.i + ' Of 3'; $('#tq').textContent = q.text; only(''); $('#tq').focus(); $('#test').scrollIntoView();
		mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
		mr.onstop = function () {
			clearInterval(timer); rec.live = false; k.hidden = true;
			var type = (mr.mimeType || ty || 'video/webm').split(';')[0], sec = (Date.now() - t0) / 1000;
			blob = new Blob(parts, { type: type }); blob.ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
			if (sec < 8 || blob.size < 2000) { blob = null; stop(); only('topen'); box.hidden = true; $('#tq').hidden = $('#tnum').hidden = true; return show(err, 'The recording stopped too early. Please open the camera again. You will get a new question.'); }
			send();
		};
		mr.start(1000);
		function tick() { var s = Math.floor((Date.now() - t0) / 1000), l = Math.max(0, q.secs - s); k.textContent = Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2); if (s >= 10) $('#tend').hidden = false; if (s >= q.secs && mr.state !== 'inactive') mr.stop(); }
		k.hidden = false; tick(); timer = setInterval(tick, 250);
		$('#tend').onclick = function () { if (mr.state !== 'inactive') mr.stop(); };
	}
	function send() {
		var p = $('#tp');
		show(err, ''); only(''); p.hidden = false; p.value = 0; $('#tnum').textContent = 'Sending Your Answer. Please Keep This Page Open.'; $('#tq').hidden = true;
		rec.live = true; // ask before leaving while an answer is not sent
		upload(blob, 'answer-' + q.i + '.' + blob.ext, 'speak', { token: auth.token, q: q.q }, '/test-file', C.chunk, function (v) { p.value = v; }, {}).then(function () {
			rec.live = false; blob = null; p.hidden = true; at++;
			if (at > 2) { stop(); location.reload(); return; }
			$('#tnum').textContent = 'Answer ' + at + ' Of 3 Is Saved'; $('#tgo').textContent = 'Show Question ' + (at + 1); only('tgo'); $('#tgo').focus();
		}, function (e) { p.hidden = true; $('#tnum').textContent = 'Your Answer Is Not Sent Yet'; show(err, e.message); only('tagain'); });
	}
	$('#tagain').onclick = send;
}

/* ---------- Status page ---------- */
function statusPage() {
	var auth = { token: C.token };
	function act(name, body, err, b) {
		body.token = C.token; b.disabled = true; show(err, '');
		return post('/' + name, body).then(function (j) { if (j.msg) { show(err, j.msg); err.style.color = 'inherit'; } else location.reload(); }, function (e) { b.disabled = false; show(err, e.message); });
	}
	$$('[data-do]').forEach(function (b) {
		b.onclick = function () {
			var d = b.dataset.do;
			if (d === 'pick') { var c = $('input[name=slot]:checked'), e = $('#slots>.err'); if (!c) return show(e, 'Please choose a time first.'); act(d, { ts: +c.value }, e, b); }
			if (d === 'no-time') act(d, { text: $('#other').value }, $('.other .err'), b);
			if (d === 'extra-done') { if (busy) return show($('#extraerr'), 'A file is still being sent. Please wait until it is finished.'); act(d, { text: $('#extratext').value }, $('#extraerr'), b); }
			if (d === 'withdraw' && confirm('Do you want to take back your application? You cannot undo this.')) { var p = el('p', '', 'err'); b.after(p); act(d, {}, p, b); }
		};
	});
	if ($('#test')) speakingTest(auth);
	var x = $('#extra .file'); if (!x) return;
	var i = $('input', x), err = $('.err', x), list = $('.list', x);
	i.addEventListener('change', function () {
		var l = Array.prototype.slice.call(i.files); i.value = ''; show(err, '');
		l.reduce(function (p, f) { return p.then(function () { var m = checkFile(f, i, x); if (m) { show(err, f.name + ': ' + m); return; } return sendFile({ file: f, name: f.name, kind: 'extra', list: list, err: err, auth: auth, path: '/extra', chunk: C.chunk, done: function (r) { var li = el('li'); li.append(el('span', r.name), el('em', 'Sent')); list.append(li); } }); }); }, Promise.resolve());
	});
}
})();
