/* Easy Peasy Live Class Room. Teacher hub WebRTC: every student connects to the teacher only.
   The site (REST epe/v1/room/) only carries the connect messages; video and voice go browser to browser. */
(function () {
	'use strict';
	var C = window.EPE_ROOM, root = document.getElementById('epe-room');
	if (!C || !root) return;
	var body = root.querySelector('.epe-room-body');
	var IS_T = C.role === 'teacher';

	var I = {
		mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		micOff: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 4l16 16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		cam: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2" fill="currentColor"/><path d="M16 10l5-3v10l-5-3z" fill="currentColor"/></svg>',
		camOff: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2" fill="currentColor"/><path d="M16 10l5-3v10l-5-3zM3 3l18 18" stroke="currentColor" stroke-width="2" fill="currentColor"/></svg>',
		screen: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 20h8M12 16v4M12 13V7M9 10l3-3 3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		rec: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="currentColor"/></svg>',
		hand: '<svg viewBox="0 0 24 24"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4L3 13.5a1.5 1.5 0 0 1 2.5-1.6L8 15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>',
		leave: '<svg viewBox="0 0 24 24"><path d="M3 15c5-5 13-5 18 0l-3 3-3-2v-3c-2-.7-4-.7-6 0v3l-3 2z" fill="currentColor"/></svg>',
		star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z" fill="currentColor"/></svg>'
	};
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function $(s, n) { return (n || root).querySelector(s); }
	function api(path, data, method) {
		var o = { method: method || (data ? 'POST' : 'GET'), credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce } };
		if (data) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(data); }
		return fetch(C.rest + path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || 'Network problem'); e.status = r.status; e.data = j.data; throw e; } return j; }); });
	}
	function waitIce(pc) {
		return new Promise(function (res) {
			if (pc.iceGatheringState === 'complete') return res();
			var t = setTimeout(res, 3500);
			pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
		});
	}
	function capBitrate(sender, bps) {
		try { var p = sender.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = bps; sender.setParameters(p).catch(function () {}); } catch (e) {}
	}
	function toast(msg) {
		var t = document.createElement('div'); t.className = 'epe-room-toast'; t.textContent = msg; root.appendChild(t);
		setTimeout(function () { t.remove(); }, 4000);
	}
	function supported() { return !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }

	var local = null, camTrack = null, micTrack = null, roomId = C.room, after = 0, polling = false, pollWait = 1500, ended = false;
	function getMedia() {
		var v = IS_T ? { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 20 } } : { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 12, max: 15 } };
		var a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
		return navigator.mediaDevices.getUserMedia({ audio: a, video: v }).catch(function () {
			return navigator.mediaDevices.getUserMedia({ audio: a }); // no camera: voice only
		}).then(function (s) {
			local = s; micTrack = s.getAudioTracks()[0] || null; camTrack = s.getVideoTracks()[0] || null; return s;
		});
	}

	/* ---------- first screen: camera check, then start / join ---------- */
	function lobby() {
		if (!supported()) { body.innerHTML = '<div class="epe-notice epe-notice-error">This browser cannot open the class. Please use Google Chrome (computer or Android) or Safari (iPhone).</div>' + meetBackup(); return; }
		body.innerHTML = '<div class="epe-room-lobby"><div class="epe-room-preview"><video muted playsinline autoplay></video><span class="epe-room-nocam" hidden>Camera is off</span></div>' +
			'<div class="epe-room-lobby-side"><h3>' + (IS_T ? 'Ready to teach?' : 'Ready to join?') + '</h3>' +
			'<p class="epe-room-status">Allow the camera and microphone when the browser asks.</p>' +
			(IS_T ? '<p class="epe-muted">Use a computer with Chrome, good internet (5 Mbps upload or more) and headphones if you can. Keep this tab open during the class.</p>' +
				'<label class="epe-room-check"><input type="checkbox" id="epe-room-rec" checked> Record this class</label>'
				: '<p class="epe-muted">Use headphones if you can. Your teacher will see and hear you.</p>') +
			'<button type="button" class="epe-btn epe-btn-big" id="epe-room-go" disabled>' + (IS_T ? 'Start class' : 'Join class') + '</button>' + meetBackup() + '</div></div>';
		var go = $('#epe-room-go'), st = $('.epe-room-status');
		getMedia().then(function (s) {
			$('.epe-room-preview video').srcObject = s;
			if (!camTrack) $('.epe-room-nocam').hidden = false;
			st.textContent = camTrack ? 'Camera and microphone are working.' : 'No camera found. You can still join with your voice.';
			if (IS_T || roomId) go.disabled = false; else waitTeacher(go, st);
		}).catch(function () { st.textContent = 'The browser did not allow the microphone. Please allow it (lock icon near the address bar) and reload the page.'; st.classList.add('is-bad'); });
		go.addEventListener('click', function () { go.disabled = true; go.textContent = 'Connecting...'; (IS_T ? startTeacher() : startStudent()).catch(function (e) { go.disabled = false; go.textContent = 'Try again'; st.textContent = e.message; st.classList.add('is-bad'); }); });
	}
	function meetBackup() { return C.meet ? '<p class="epe-room-backup">Problem with the class here? <a href="' + esc(C.meet) + '" target="_blank" rel="noopener">Join on Google Meet instead</a></p>' : ''; }
	function waitTeacher(go, st) {
		st.textContent = 'Waiting for your teacher to start the class...';
		var t = setInterval(function () {
			api('state?group=' + C.group).then(function (j) {
				if (j.room) { clearInterval(t); roomId = j.room; C.teacher = j.teacher; go.disabled = false; st.textContent = 'Your teacher is here. Tap "Join class".'; go.classList.add('epe-btn-live'); }
			}).catch(function () {});
		}, 5000);
	}

	/* ---------- polling the site for connect messages ---------- */
	function poll() {
		if (ended || polling) return; polling = true;
		api('poll?room=' + roomId + '&after=' + after).then(function (j) {
			polling = false;
			(j.msgs || []).forEach(function (m) { after = Math.max(after, m.id); try { onSignal(m); } catch (e) { console.error(e); } });
			if (!j.live && !IS_T) return classOver('The class has ended. Thank you!');
			setTimeout(poll, pollWait);
		}).catch(function (e) {
			polling = false;
			if (e.status === 403 || e.status === 404) return classOver('You are not in this class any more.');
			setTimeout(poll, 4000);
		});
	}
	function send(to, kind, obj) { return api('send', { room: roomId, to: to, kind: kind, body: obj ? JSON.stringify(obj) : '' }); }
	/* Ask the site often only while someone is connecting. A connected student asks rarely:
	   chat, hands and "end" travel browser to browser, so several classes at once stay light for the website. */
	function baseWait() { return IS_T ? 3000 : (S.pc && S.pc.connectionState === 'connected' ? 12000 : 3000); }
	function fast() { pollWait = 700; clearTimeout(fast.t); fast.t = setTimeout(function () { pollWait = baseWait(); }, 20000); }

	/* ================= TEACHER ================= */
	var T = { peers: {}, ac: null, micSrc: null, recDest: null, screen: null, spot: 0, rec: null, recQ: [], recSeq: 0, recSending: false, recStart: 0, pid: 0 };

	function startTeacher() {
		return api('start', { group: C.group }).then(function (j) {
			roomId = j.room; after = 0;
			T.ac = new (window.AudioContext || window.webkitAudioContext)(); T.ac.resume();
			T.micSrc = micTrack ? T.ac.createMediaStreamSource(new MediaStream([micTrack])) : null;
			T.recDest = T.ac.createMediaStreamDestination();
			if (T.micSrc) T.micSrc.connect(T.recDest);
			teacherUI();
			if ($('#epe-room-rec') ? $('#epe-room-rec').checked : T.wantRec) startRecording();
			fast(); poll();
			window.addEventListener('beforeunload', function (e) { if (!ended) { e.preventDefault(); e.returnValue = ''; } });
		});
	}
	function teacherUI() {
		T.wantRec = $('#epe-room-rec') && $('#epe-room-rec').checked;
		body.innerHTML = '<div class="epe-room-t"><div class="epe-room-stage"><div class="epe-room-me"><video muted playsinline autoplay></video><span class="epe-room-name">You (teacher)</span></div>' +
			'<div class="epe-room-grid"></div></div>' +
			'<div class="epe-room-wait"></div>' +
			'<div class="epe-room-bar">' + btn('mic', I.mic, 'Mic') + btn('cam', I.cam, 'Camera') + btn('screen', I.screen, 'Share screen') + btn('muteall', I.micOff, 'Mute all') + btn('rec', I.rec, 'Record') + btn('chat', I.chat, 'Chat') +
			'<button type="button" class="epe-room-b is-end" data-b="end">' + I.leave + '<span>End class</span></button></div>' +
			chatHTML() + '</div>';
		$('.epe-room-me video').srcObject = local;
		bar(onTeacherButton);
		setRecBtn(); updateWait();
	}
	function btn(k, icon, label) { return '<button type="button" class="epe-room-b" data-b="' + k + '">' + icon + '<span>' + label + '</span></button>'; }
	function bar(fn) { $('.epe-room-bar').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) fn(b.getAttribute('data-b'), b); }); }
	function onTeacherButton(k, b) {
		if (k === 'mic' && micTrack) { micTrack.enabled = !micTrack.enabled; b.classList.toggle('is-off', !micTrack.enabled); b.innerHTML = (micTrack.enabled ? I.mic : I.micOff) + '<span>Mic</span>'; }
		if (k === 'cam' && camTrack) { camTrack.enabled = !camTrack.enabled; b.classList.toggle('is-off', !camTrack.enabled); b.innerHTML = (camTrack.enabled ? I.cam : I.camOff) + '<span>Camera</span>'; }
		if (k === 'screen') T.screen ? stopScreen() : startScreen();
		if (k === 'muteall') { each(function (p) { dcSend(p, { t: 'mute' }); }); toast('Everyone is muted. Students can unmute to speak.'); }
		if (k === 'rec') T.rec ? stopRecording() : startRecording();
		if (k === 'chat') toggleChat();
		if (k === 'end' && confirm('End the class for everyone?')) endClass();
	}
	function each(fn) { Object.keys(T.peers).forEach(function (k) { fn(T.peers[k], +k); }); }
	function mainTrack() { return T.screen || camTrack || null; }
	function spotTrackFor(uid) {
		if (T.spot && T.spot !== uid && T.peers[T.spot] && T.peers[T.spot].video) return T.peers[T.spot].video;
		if (!T.spot && T.screen) return camTrack; // while sharing, the teacher's face goes in the small window
		return null;
	}
	function refreshSends() {
		each(function (p, uid) {
			if (!p.s) return;
			p.s.main.replaceTrack(mainTrack()).catch(function () {});
			p.s.spot.replaceTrack(spotTrackFor(uid)).catch(function () {});
			dcSend(p, { t: 'spot', name: T.spot ? (T.peers[T.spot] ? T.peers[T.spot].name : '') : (T.screen ? C.myName : ''), me: T.spot === uid });
		});
	}

	function onSignal(m) {
		var b = m.body ? JSON.parse(m.body) : {};
		if (IS_T) {
			if (m.kind === 'join') { fast(); makePeer(m.from, b.name || C.students[m.from] || 'Student'); }
			else if (m.kind === 'answer') { var p = T.peers[m.from]; if (p && b.pid === p.pid) p.pc.setRemoteDescription({ type: 'answer', sdp: b.sdp }).catch(function (e) { console.warn(e); }); }
			else if (m.kind === 'bye') dropPeer(m.from, true);
		} else {
			if (m.kind === 'offer') { fast(); acceptOffer(b); }
			else if (m.kind === 'hello') api('join', { room: roomId }).catch(function () {}); // the teacher (re)started: say we are here
		}
	}

	function makePeer(uid, name) {
		if (T.peers[uid]) dropPeer(uid, false);
		var pc = new RTCPeerConnection({ iceServers: C.ice });
		var p = { pc: pc, name: name, pid: ++T.pid, hand: false, mic: true, cam: true, video: null, src: null, dest: T.ac.createMediaStreamDestination() };
		T.peers[uid] = p;
		// what this student hears: teacher + every other student
		if (T.micSrc) T.micSrc.connect(p.dest);
		each(function (o, id) { if (id !== uid && o.src) o.src.connect(p.dest); });
		p.s = {
			main: pc.addTransceiver(mainTrack() || 'video', { direction: 'sendrecv' }).sender,
			spot: pc.addTransceiver(spotTrackFor(uid) || 'video', { direction: 'sendonly' }).sender,
			audio: pc.addTransceiver(p.dest.stream.getAudioTracks()[0], { direction: 'sendrecv' }).sender
		};
		p.dc = pc.createDataChannel('ctl');
		p.dc.onopen = function () { refreshSends(); dcSend(p, { t: 'hi', teacher: C.myName }); sendHistory(p); };
		p.dc.onmessage = function (e) { var d; try { d = JSON.parse(e.data); } catch (x) { return; } teacherData(uid, d); };
		tile(uid);
		pc.ontrack = function (e) {
			var tr = e.track;
			if (tr.kind === 'video') { p.video = tr; var v = $('[data-u="' + uid + '"] video'); if (v) v.srcObject = new MediaStream([tr]); if (T.spot === uid) refreshSends(); }
			else {
				var a = new Audio(); a.autoplay = true; a.srcObject = new MediaStream([tr]); p.audioEl = a; a.play().catch(function () {});
				p.src = T.ac.createMediaStreamSource(new MediaStream([tr]));
				p.src.connect(T.recDest);
				each(function (o, id) { if (id !== uid) p.src.connect(o.dest); });
			}
		};
		pc.onconnectionstatechange = function () {
			var el = $('[data-u="' + uid + '"]'); if (el) el.setAttribute('data-state', pc.connectionState);
			if (pc.connectionState === 'connected') { capBitrate(p.s.main, 350000); capBitrate(p.s.spot, 160000); toast(name + ' joined'); }
			if (pc.connectionState === 'failed') { toast(name + ' could not connect'); setTimeout(function () { if (T.peers[uid] === p && pc.connectionState === 'failed') dropPeer(uid, false); }, 15000); }
		};
		pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return waitIce(pc); }).then(function () {
			return send(uid, 'offer', { sdp: pc.localDescription.sdp, pid: p.pid });
		}).catch(function (e) { console.warn(e); });
		updateWait();
	}
	function dropPeer(uid, left) {
		var p = T.peers[uid]; if (!p) return;
		try { p.pc.close(); } catch (e) {}
		if (p.src) try { p.src.disconnect(); } catch (e) {}
		if (p.audioEl) p.audioEl.srcObject = null;
		delete T.peers[uid];
		var el = $('[data-u="' + uid + '"]'); if (el) el.remove();
		if (T.spot === uid) { T.spot = 0; refreshSends(); }
		if (left) toast(p.name + ' left');
		updateWait();
	}
	function tile(uid) {
		var p = T.peers[uid], old = $('[data-u="' + uid + '"]'); if (old) old.remove();
		var el = document.createElement('div'); el.className = 'epe-room-tile'; el.setAttribute('data-u', uid);
		el.innerHTML = '<video playsinline autoplay muted></video><span class="epe-room-name">' + esc(p.name) + '</span><span class="epe-room-flags"></span>' +
			'<div class="epe-room-tools"><button type="button" data-a="spot">' + I.star + 'On stage</button><button type="button" data-a="mute">' + I.micOff + 'Mute</button></div>';
		el.addEventListener('click', function (e) {
			var b = e.target.closest('[data-a]'); if (!b) return;
			if (b.getAttribute('data-a') === 'spot') { T.spot = T.spot === uid ? 0 : uid; root.querySelectorAll('.epe-room-tile').forEach(function (t) { t.classList.toggle('is-spot', +t.getAttribute('data-u') === T.spot); }); refreshSends(); }
			else { dcSend(p, { t: 'mute' }); }
			if (p.hand) { p.hand = false; flags(uid); dcSend(p, { t: 'hand', up: false }); }
		});
		$('.epe-room-grid').appendChild(el); flags(uid);
	}
	function flags(uid) {
		var p = T.peers[uid], el = $('[data-u="' + uid + '"]'); if (!el || !p) return;
		el.classList.toggle('has-hand', p.hand);
		$('.epe-room-flags', el).innerHTML = (p.hand ? '<b class="is-hand">' + I.hand + '</b>' : '') + (!p.mic ? '<b>' + I.micOff + '</b>' : '');
	}
	function updateWait() {
		var w = $('.epe-room-wait'); if (!w) return;
		var away = Object.keys(C.students).filter(function (id) { return !T.peers[id]; }).map(function (id) { return C.students[id]; });
		var n = Object.keys(T.peers).length;
		w.innerHTML = '<strong>' + n + ' in class</strong>' + (away.length ? ' &middot; Not here yet: ' + esc(away.join(', ')) : '');
	}
	function dcSend(p, obj) { if (p && p.dc && p.dc.readyState === 'open') p.dc.send(JSON.stringify(obj)); }
	function teacherData(uid, d) {
		var p = T.peers[uid]; if (!p) return;
		if (d.t === 'chat') { var m = { t: 'chat', from: p.name, text: String(d.text || '').slice(0, 500) }; addChat(m); each(function (o) { dcSend(o, m); }); }
		if (d.t === 'hand') { p.hand = !!d.up; flags(uid); if (p.hand) toast(p.name + ' raised a hand'); }
		if (d.t === 'state') { p.mic = !!d.mic; p.cam = !!d.cam; flags(uid); }
	}

	function startScreen() {
		if (!navigator.mediaDevices.getDisplayMedia) return toast('Screen sharing needs Chrome on a computer.');
		navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 10, max: 15 } }, audio: false }).then(function (s) {
			T.screen = s.getVideoTracks()[0];
			T.screen.contentHint = 'detail';
			T.screen.onended = stopScreen;
			$('.epe-room-me video').srcObject = s;
			$('[data-b="screen"]').classList.add('is-on');
			refreshSends();
		}).catch(function () {});
	}
	function stopScreen() {
		if (T.screen) T.screen.stop();
		T.screen = null; $('.epe-room-me video').srcObject = local; $('[data-b="screen"]').classList.remove('is-on'); refreshSends();
	}

	/* ----- recording: drawn on a canvas in the teacher's browser, uploaded every 10 seconds ----- */
	function startRecording() {
		var type = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'].filter(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0];
		if (!type) { toast('Recording needs Google Chrome on a computer.'); return; }
		var cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; var g = cv.getContext('2d');
		var me = $('.epe-room-me video');
		function draw() {
			g.fillStyle = '#1c1124'; g.fillRect(0, 0, 960, 540);
			var big = T.spot && T.peers[T.spot] ? $('[data-u="' + T.spot + '"] video') : me;
			fit(g, big, 0, 0, 660, 540);
			var list = Object.keys(T.peers).map(function (k) { return [$('[data-u="' + k + '"] video'), T.peers[k].name]; });
			if (big !== me) list.unshift([me, C.myName]);
			list.slice(0, 10).forEach(function (it, i) {
				var x = 664 + (i % 2) * 148, y = 4 + Math.floor(i / 2) * 107;
				fit(g, it[0], x, y, 144, 103);
				g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y + 85, 144, 18); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(String(it[1]).slice(0, 20), x + 4, y + 98);
			});
			g.fillStyle = '#e0457b'; g.beginPath(); g.arc(18, 18, 7, 0, 7); g.fill();
		}
		var worker = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},83)'], { type: 'text/javascript' })));
		worker.onmessage = draw; // a worker timer keeps drawing even if the tab is in the background
		var stream = new MediaStream([cv.captureStream(12).getVideoTracks()[0]].concat(T.recDest.stream.getAudioTracks()));
		var r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 450000, audioBitsPerSecond: 48000 });
		r.ondataavailable = function (e) { if (e.data && e.data.size) { T.recQ.push(e.data); pushRec(); } };
		r.onstop = function () { worker.terminate(); };
		r.start(10000);
		T.rec = r; T.recWorker = worker; if (!T.recStart) T.recStart = Date.now();
		setRecBtn(); toast('Recording started');
	}
	/* draw a video into a box, filling it (cropped), or a name card if no picture yet */
	function fit(g, v, x, y, w, h) {
		if (!v || v.readyState < 2 || !v.videoWidth) { g.fillStyle = '#3b2448'; g.fillRect(x, y, w, h); return; }
		var r = Math.max(w / v.videoWidth, h / v.videoHeight), sw = w / r, sh = h / r;
		var sx = (v.videoWidth - sw) / 2, sy = (v.videoHeight - sh) / 2;
		if (v.videoWidth / v.videoHeight > 1.5 && w > 300) { // a shared screen: show all of it
			r = Math.min(w / v.videoWidth, h / v.videoHeight); var dw = v.videoWidth * r, dh = v.videoHeight * r;
			g.drawImage(v, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); return;
		}
		g.drawImage(v, sx, sy, sw, sh, x, y, w, h);
	}
	function stopRecording() {
		return new Promise(function (res) {
			if (!T.rec) return res();
			var r = T.rec; T.rec = null; setRecBtn();
			r.addEventListener('stop', function () { setTimeout(res, 50); });
			try { r.stop(); } catch (e) { res(); }
		});
	}
	function setRecBtn() { var b = $('[data-b="rec"]'); if (b) { b.classList.toggle('is-rec', !!T.rec); b.querySelector('span').textContent = T.rec ? 'Recording' : 'Record'; } }
	function pushRec() {
		if (T.recSending || !T.recQ.length) return;
		T.recSending = true;
		var blob = T.recQ[0];
		fetch(C.rest + 'rec?room=' + roomId + '&seq=' + T.recSeq, { method: 'POST', credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce, 'Content-Type': 'application/octet-stream' }, body: blob })
			.then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
			.then(function (x) {
				T.recSending = false;
				if (x.ok) { T.recQ.shift(); T.recSeq = x.j.next; return pushRec(); }
				if (x.status === 409 && x.j.data && typeof x.j.data.next === 'number' && x.j.data.next < T.recSeq) { toast('Part of the recording was lost.'); }
				if (x.status === 413 || x.status === 507) { toast(x.j.message || 'Recording stopped: no space.'); T.recQ = []; stopRecording(); return; }
				setTimeout(pushRec, 5000);
			}).catch(function () { T.recSending = false; setTimeout(pushRec, 5000); });
	}
	function endClass() {
		ended = true;
		each(function (p) { dcSend(p, { t: 'end' }); });
		body.innerHTML = '<div class="epe-room-end"><h3>Ending the class...</h3><p class="epe-room-up"></p></div>';
		stopRecording().then(function () {
			return new Promise(function (res) {
				var t0 = Date.now();
				(function wait() {
					var up = $('.epe-room-up'); if (up) up.textContent = T.recQ.length ? 'Saving the recording: ' + T.recQ.length + ' part(s) left. Please keep this page open.' : '';
					if (!T.recQ.length || Date.now() - t0 > 10 * 60000) return res();
					pushRec(); setTimeout(wait, 1000);
				})();
			});
		}).then(function () {
			return api('end', { room: roomId, secs: T.recStart ? Math.round((Date.now() - T.recStart) / 1000) : 0 }).catch(function () {});
		}).then(function () {
			each(function (p, uid) { try { p.pc.close(); } catch (e) {} });
			if (local) local.getTracks().forEach(function (t) { t.stop(); });
			body.innerHTML = '<div class="epe-room-end"><h3>Class ended</h3><p>' + (T.recSeq ? 'The recording is saved. Students and parents can watch it in their portal.' : 'Thank you!') + '</p><a class="epe-btn" href="' + esc(C.portal) + '">Back to my portal</a></div>';
		});
	}

	/* ================= STUDENT ================= */
	var S = { pc: null, dc: null, tries: 0, hand: false };
	function startStudent() {
		return api('join', { room: roomId }).then(function (j) {
			C.teacher = j.teacher;
			studentUI();
			fast(); poll();
			S.timer = setTimeout(function () { if (!S.pc || S.pc.connectionState !== 'connected') retryJoin(); }, 25000);
			window.addEventListener('pagehide', function () { if (!ended) navigator.sendBeacon && fetch(C.rest + 'send', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce, 'Content-Type': 'application/json' }, body: JSON.stringify({ room: roomId, to: C.teacher, kind: 'bye', body: '' }) }); });
		});
	}
	function studentUI() {
		body.innerHTML = '<div class="epe-room-s"><div class="epe-room-main"><video playsinline autoplay></video><div class="epe-room-connect">Connecting to your teacher...</div>' +
			'<div class="epe-room-spot" hidden><video playsinline autoplay muted></video><span class="epe-room-name"></span></div>' +
			'<div class="epe-room-self"><video playsinline autoplay muted></video></div><div class="epe-room-onstage" hidden>You are on stage. Everyone can see you.</div></div>' +
			'<div class="epe-room-bar">' + btn('mic', I.mic, 'Mic') + btn('cam', I.cam, 'Camera') + btn('hand', I.hand, 'Raise hand') + btn('chat', I.chat, 'Chat') +
			'<button type="button" class="epe-room-b is-end" data-b="leave">' + I.leave + '<span>Leave</span></button></div>' + chatHTML() + '</div>';
		$('.epe-room-self video').srcObject = local;
		S.audio = new Audio(); S.audio.autoplay = true;
		bar(function (k, b) {
			if (k === 'mic' && micTrack) setMic(!micTrack.enabled);
			if (k === 'cam' && camTrack) { camTrack.enabled = !camTrack.enabled; b.classList.toggle('is-off', !camTrack.enabled); b.innerHTML = (camTrack.enabled ? I.cam : I.camOff) + '<span>Camera</span>'; sState(); }
			if (k === 'hand') { S.hand = !S.hand; b.classList.toggle('is-on', S.hand); sd({ t: 'hand', up: S.hand }); }
			if (k === 'chat') toggleChat();
			if (k === 'leave') { ended = true; send(C.teacher, 'bye').catch(function () {}).then(function () { location.href = C.portal; }); }
		});
	}
	function setMic(on) {
		if (!micTrack) return; micTrack.enabled = on;
		var b = $('[data-b="mic"]'); b.classList.toggle('is-off', !on); b.innerHTML = (on ? I.mic : I.micOff) + '<span>Mic</span>'; sState();
	}
	function sd(o) { if (S.dc && S.dc.readyState === 'open') S.dc.send(JSON.stringify(o)); }
	function sState() { sd({ t: 'state', mic: !!(micTrack && micTrack.enabled), cam: !!(camTrack && camTrack.enabled) }); }
	function retryJoin() {
		if (ended) return;
		if (++S.tries > 3) { $('.epe-room-connect').innerHTML = 'Could not connect to the class. Try Wi-Fi instead of mobile data, or reload the page.' + meetBackup(); return; }
		$('.epe-room-connect').textContent = 'Connecting again...'; $('.epe-room-connect').hidden = false;
		api('join', { room: roomId }).catch(function () {});
		clearTimeout(S.timer); S.timer = setTimeout(function () { if (!S.pc || S.pc.connectionState !== 'connected') retryJoin(); }, 25000);
	}
	function acceptOffer(b) {
		if (S.pc) try { S.pc.close(); } catch (e) {}
		var pc = new RTCPeerConnection({ iceServers: C.ice }); S.pc = pc;
		pc.ondatachannel = function (e) { S.dc = e.channel; S.dc.onopen = sState; S.dc.onmessage = function (m) { var d; try { d = JSON.parse(m.data); } catch (x) { return; } studentData(d); }; };
		pc.ontrack = function (e) {
			var ts = pc.getTransceivers(), vids = ts.filter(function (t) { return t.receiver.track && t.receiver.track.kind === 'video'; });
			if (e.track.kind === 'audio') { S.audio.srcObject = new MediaStream([e.track]); S.audio.play().catch(function () { toast('Tap anywhere to hear the class'); document.addEventListener('click', function () { S.audio.play(); }, { once: true }); }); }
			else if (vids[0] && e.track === vids[0].receiver.track) $('.epe-room-main > video').srcObject = new MediaStream([e.track]);
			else $('.epe-room-spot video').srcObject = new MediaStream([e.track]);
		};
		pc.onconnectionstatechange = function () {
			var st = pc.connectionState, c = $('.epe-room-connect');
			if (st === 'connected') { c.hidden = true; S.tries = 0; clearTimeout(S.timer); clearTimeout(fast.t); pollWait = baseWait(); }
			if (st === 'disconnected') { c.hidden = false; c.textContent = 'Connection is weak. Trying to reconnect...'; }
			if (st === 'failed' && pc === S.pc) retryJoin();
		};
		pc.setRemoteDescription({ type: 'offer', sdp: b.sdp }).then(function () {
			var ts = pc.getTransceivers(), v = 0;
			ts.forEach(function (t) {
				var kind = t.receiver.track && t.receiver.track.kind;
				if (kind === 'audio') { t.direction = 'sendrecv'; if (micTrack) t.sender.replaceTrack(micTrack); }
				else if (kind === 'video') { if (v++ === 0) { t.direction = 'sendrecv'; if (camTrack) t.sender.replaceTrack(camTrack); } else t.direction = 'recvonly'; }
			});
			return pc.createAnswer();
		}).then(function (a) { return pc.setLocalDescription(a); }).then(function () { return waitIce(pc); }).then(function () {
			ts0(pc);
			return send(C.teacher, 'answer', { sdp: pc.localDescription.sdp, pid: b.pid });
		}).catch(function (e) { console.warn(e); });
	}
	function ts0(pc) { pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === 'video') capBitrate(s, 220000); }); }
	function studentData(d) {
		if (d.t === 'chat') addChat(d);
		if (d.t === 'mute') { setMic(false); toast('Your teacher muted everyone. Tap the mic to speak.'); }
		if (d.t === 'hand' && !d.up) { S.hand = false; $('[data-b="hand"]').classList.remove('is-on'); }
		if (d.t === 'spot') {
			var box = $('.epe-room-spot'); box.hidden = !d.name || d.me; $('.epe-room-name', box).textContent = d.name || '';
			$('.epe-room-onstage').hidden = !d.me;
		}
		if (d.t === 'end') { ended = true; classOver('Your teacher has ended the class. Thank you!'); }
	}
	function classOver(msg) {
		ended = true;
		if (S.pc) try { S.pc.close(); } catch (e) {}
		if (local) local.getTracks().forEach(function (t) { t.stop(); });
		body.innerHTML = '<div class="epe-room-end"><h3>' + esc(msg) + '</h3><p>If the class was recorded, you can watch it in your portal soon.</p><a class="epe-btn" href="' + esc(C.portal) + '">Back to my portal</a></div>';
	}

	/* ---------- chat (teacher passes every message on to all students) ---------- */
	var chatLog = [];
	function chatHTML() { return '<div class="epe-room-chat" hidden><div class="epe-room-msgs"></div><form><input maxlength="500" placeholder="Write a message" aria-label="Message"><button class="epe-btn epe-btn-small">Send</button></form></div>'; }
	function toggleChat() {
		var c = $('.epe-room-chat'); c.hidden = !c.hidden; $('[data-b="chat"]').classList.remove('has-new');
		if (!c.hidden) { $('input', c).focus(); }
		if (!toggleChat.bound) {
			toggleChat.bound = true;
			$('form', c).addEventListener('submit', function (e) {
				e.preventDefault(); var i = $('input', c), t = i.value.trim(); if (!t) return; i.value = '';
				if (IS_T) { var m = { t: 'chat', from: C.myName + ' (teacher)', text: t }; addChat(m); each(function (p) { dcSend(p, m); }); }
				else sd({ t: 'chat', text: t });
			});
		}
	}
	function addChat(m) {
		chatLog.push(m); if (chatLog.length > 100) chatLog.shift();
		var box = $('.epe-room-msgs'); if (!box) return;
		var d = document.createElement('p'); d.innerHTML = '<b>' + esc(m.from) + ':</b> ' + esc(m.text); box.appendChild(d); box.scrollTop = box.scrollHeight;
		var c = $('.epe-room-chat'); if (c && c.hidden) $('[data-b="chat"]').classList.add('has-new');
	}
	function sendHistory(p) { chatLog.slice(-20).forEach(function (m) { dcSend(p, m); }); }

	lobby();
})();
