/* Easy Peasy Live Class Room. Teacher hub WebRTC: every student connects to the teacher only.
   The site (REST epe/v1/room/) only carries the connect messages; video and voice go browser to browser. */
(function () {
	'use strict';
	var C = window.EPE_ROOM, root = document.getElementById('epe-room');
	if (!C || !root) return;
	['room', 'group', 'me', 'teacher'].forEach(function (k) { C[k] = parseInt(C[k], 10) || 0; }); // WordPress sends numbers as text, and "0" would count as an open class
	var body = root.querySelector('.epe-room-body');
	var IS_T = C.role === 'teacher';
	var IS_G = !!C.guest; // a guest from a trial-class link (no account)
	/* every phone or computer has its own seat, so many children can use the same class link together */
	var DEV = (function () {
		var k = 'epeSeat', d = ''; try { d = localStorage.getItem(k) || ''; } catch (e) {}
		if (!/^[a-z0-9]{20,40}$/.test(d)) { d = ''; var a = new Uint8Array(24); crypto.getRandomValues(a); a.forEach(function (x) { d += (x % 36).toString(36); }); try { localStorage.setItem(k, d); } catch (e) {} }
		return d;
	})();
	var IS_W = !IS_T && !!C.watch; // the school looks into a class that a teacher is teaching
	var CID = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); // this open page: the same person on two devices must not fight for one seat
	function gq(path) { return path + (path.indexOf('?') < 0 ? '?' : '&') + (IS_W ? 'w=1&' : '') + 'cid=' + CID + '&' + (IS_G ? 'g=' + encodeURIComponent(C.guest) + '&d=' + DEV + '&' : '') + '_=' + Date.now().toString(36); }
	function hdr(h) { h = h || {}; if (C.nonce) h['X-WP-Nonce'] = C.nonce; return h; }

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
		star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z" fill="currentColor"/></svg>',
		board: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 20l4-4 4 4M7 12l3-3 2 2 4-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		pen: '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>',
		hl: '<svg viewBox="0 0 24 24"><path d="M9 15l-3 5h6l1-2M9 15l7-11 4 3-7 11z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M3 21h18" stroke="#facc15" stroke-width="3"/></svg>',
		text: '<svg viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		both: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="9" height="14" rx="1.5" stroke="currentColor" stroke-width="2" fill="none"/><rect x="13" y="5" width="9" height="14" rx="1.5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
		undo: '<svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>',
		x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
		timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 9v4l3 2M9 2h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		poll: '<svg viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
		more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/></svg>',
		heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5C5 15.5 3 12.300 3 8.800A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 9 2.100c0 3.500-2 6.700-9 11.700z" fill="currentColor"/></svg>',
		clap: '<svg viewBox="0 0 24 24"><path d="M7 12.500V7a1.300 1.300 0 0 1 2.600 0v4-6a1.300 1.300 0 0 1 2.600 0v6-5a1.300 1.300 0 0 1 2.600 0v5.500-3a1.300 1.300 0 0 1 2.600 0V15c0 3.500-2.300 6-5.600 6-2.700 0-4-1.200-5.400-3.300L4 14.200a1.300 1.300 0 0 1 2.100-1.500z" fill="currentColor"/><path d="M3 6l2 1.500M6 2.500l1 2M21 6l-2 1.500M18.500 2.500l-1 2" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>',
		smile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.200" fill="none"/><circle cx="8.800" cy="10" r="1.500" fill="currentColor"/><circle cx="15.200" cy="10" r="1.500" fill="currentColor"/><path d="M7.500 13.500a4.700 4.700 0 0 0 9 0z" fill="currentColor"/></svg>',
		no: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>',
		thumb: '<svg viewBox="0 0 24 24"><path d="M3 11h4v9H3zM9 20V10.500L12.500 3c1.700 0 2.500 1.200 2.200 2.800L14 9h5.200c1.300 0 2 1 1.700 2.200l-1.700 7c-.3 1.100-1 1.800-2.200 1.800z" fill="currentColor"/></svg>',
		yes: '<svg viewBox="0 0 24 24"><path d="M4 12.500l5.500 5.500L20 7" stroke="currentColor" stroke-width="3.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		ask: '<svg viewBox="0 0 24 24"><path d="M8 8.500a4 4 0 1 1 6 3.500c-1.500.9-2 1.600-2 3" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="12" cy="19.500" r="1.800" fill="currentColor"/></svg>',
		pic: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="8.500" cy="9.500" r="1.800" fill="currentColor"/><path d="M4 18l5.500-5 3.500 3 3-2.500 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>',
		flip: '<svg viewBox="0 0 24 24"><path d="M4 11a8 8 0 0 1 14-4.500M20 13a8 8 0 0 1-14 4.500M18 3v4h-4M6 21v-4h4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
		out: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3 20c1-4 4-6 7-6s4 1 5 2M16 17h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
	};
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function $(s, n) { return (n || root).querySelector(s); }
	/* a page that stays open for a day has an old security code: get a new one instead of failing */
	function newNonce() { return fetch(C.ajax + '?action=rest-nonce', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { if (!/^[a-z0-9]{8,12}$/i.test(t)) throw new Error('Please log in again.'); C.nonce = t; }); }
	function api(path, data, method) {
		return api1(path, data, method).catch(function (e) {
			if (e.code === 'rest_cookie_invalid_nonce' && C.nonce && C.ajax) return newNonce().then(function () { return api1(path, data, method); });
			throw e;
		});
	}
	function api1(path, data, method) {
		var o = { method: method || (data ? 'POST' : 'GET'), credentials: 'same-origin', headers: hdr() };
		if (data) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(data); }
		// a request that hangs (phone changes from Wi-Fi to mobile data) is dropped and tried again
		var ab = window.AbortController ? new AbortController() : null, t = ab && setTimeout(function () { ab.abort(); }, 15000);
		if (ab) o.signal = ab.signal; o.cache = 'no-store';
		return fetch(C.rest + gq(path), o).then(function (r) { clearTimeout(t); return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || 'Network problem'); e.status = r.status; e.data = j.data; e.code = j.code; throw e; } return j; }); });
	}
	/* offers and answers are important: if the internet blinks, send them again */
	function sendSure(to, kind, obj, n) { return send(to, kind, obj).catch(function (e) { if ((n || 0) >= 2 || e.status === 410 || ended) throw e; return new Promise(function (res) { setTimeout(res, 1500); }).then(function () { return sendSure(to, kind, obj, (n || 0) + 1); }); }); }
	function waitIce(pc) {
		return new Promise(function (res) {
			if (pc.iceGatheringState === 'complete') return res();
			var t = setTimeout(res, 1200); // the rest of the addresses follow in 'ice' messages
			pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
		});
	}
	/* Addresses that are found later (a relay on a slow phone needs a few seconds) are sent after the offer / answer. */
	function trickle(pc, to, pid) {
		var x = { on: false, q: [], t: 0 };
		function flush() { x.t = 0; if (!x.q.length || pc.signalingState === 'closed') return; send(to, 'ice', { pid: pid, c: x.q.splice(0) }).catch(function () {}); }
		pc.addEventListener('icecandidate', function (e) { if (!e.candidate || !x.on) return; x.q.push(e.candidate.toJSON()); if (!x.t) x.t = setTimeout(flush, 400); });
		return x;
	}
	function addIce(o, list) { // o = { pc, ready, ice }: addresses wait until the offer / answer is in place
		(list || []).forEach(function (c) { o.ice.push(c); });
		if (o.ready) o.ice.splice(0).forEach(function (c) { o.pc.addIceCandidate(c).catch(function () {}); });
	}
	/* limit a video: bits per second, how many times smaller, pictures per second */
	function capBitrate(sender, bps, scale, fps) {
		try {
			var p = sender.getParameters(); if (!p.encodings || !p.encodings.length) return;
			var e = p.encodings[0]; e.maxBitrate = bps; e.scaleResolutionDownBy = scale || 1; e.maxFramerate = fps || 20;
			sender.setParameters(p).catch(function () {});
		} catch (x) {}
	}
	/* the voice goes before the picture when the internet is weak */
	function voiceFirst(pc) { pc.getSenders().forEach(function (s) { if (!s.track || s.track.kind !== 'audio') return; try { var p = s.getParameters(); if (p.encodings && p.encodings[0]) { p.encodings[0].priority = 'high'; p.encodings[0].networkPriority = 'high'; s.setParameters(p).catch(function () {}); } } catch (x) {} }); }
	function toast(msg) {
		var t = document.createElement('div'); t.className = 'epe-room-toast'; t.textContent = msg; root.appendChild(t);
		setTimeout(function () { t.remove(); }, 4000);
	}
	function supported() { return !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }

	var local = null, camTrack = null, micTrack = null, roomId = C.room, after = 0, polling = false, pollWait = 1500, ended = false;
	function getMedia() {
		if (IS_W) { local = new MediaStream(); return Promise.resolve(local); } // no camera or microphone needed to watch
		var v = IS_T ? { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 20 } } : { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 12, max: 15 } };
		var a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
		return navigator.mediaDevices.getUserMedia({ audio: a, video: v }).catch(function () {
			return navigator.mediaDevices.getUserMedia({ audio: a }); // no camera: voice only
		}).catch(function (e) {
			if (IS_T) throw e;
			return navigator.mediaDevices.getUserMedia({ video: v }).catch(function () { return new MediaStream(); }); // a student can still watch and listen
		}).then(function (s) {
			local = s; micTrack = s.getAudioTracks()[0] || null; camTrack = s.getVideoTracks()[0] || null; watchMic(); watchCam(); return s;
		});
	}
	/* The microphone can stop during the class (headphones pulled out, a phone call, another app took it): take it again. */
	function watchMic() { if (micTrack) micTrack.onended = function () { if (!ended) setTimeout(function () { reMic().catch(function () { toast('Your microphone stopped. Tap the mic button to turn it on again.'); }); }, 800); }; }
	function reMic(id) {
		var au = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }; if (id) reMic.last = id; if (reMic.last) au.deviceId = { ideal: reMic.last };
		return navigator.mediaDevices.getUserMedia({ audio: au }).then(function (s) {
			var was = micTrack, on = was ? was.enabled : true;
			micTrack = s.getAudioTracks()[0]; micTrack.enabled = on; if (was) { was.onended = null; was.stop(); local.removeTrack(was); } local.addTrack(micTrack); watchMic();
			if (IS_T && T.ac) { if (T.micSrc) try { T.micSrc.disconnect(); } catch (e) {} T.micSrc = T.ac.createMediaStreamSource(new MediaStream([micTrack])); T.micSrc.connect(T.recDest); each(function (p) { T.micSrc.connect(p.dest); }); }
			if (!IS_T && S.mic) S.mic.replaceTrack(micTrack).catch(function () {});
			barState(); if (!IS_T) sState();
		});
	}

	function watchCam() { if (camTrack) camTrack.onended = function () { if (!ended) setTimeout(function () { reCam().catch(function () { barState(); }); }, 1000); }; }
	/* open the camera (again): it was not allowed before, it stopped, or another camera was chosen */
	function reCam(pick) {
		var was = camTrack, v = IS_T ? { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 20 } } : { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 12, max: 15 } };
		if (reCam.last) Object.assign(v, reCam.last); if (pick) Object.assign(v, pick);
		if (was) { was.onended = null; was.stop(); } // phones open the second camera only when the first one is closed
		function use(s) {
			if (was) local.removeTrack(was); camTrack = s.getVideoTracks()[0]; local.addTrack(camTrack); watchCam();
			root.classList.toggle('is-back', (camTrack.getSettings() || {}).facingMode === 'environment');
			if (IS_T) refreshSends(); else { if (S.cam) S.cam.replaceTrack(camTrack).catch(function () {}); sState(); }
			barState();
		}
		return navigator.mediaDevices.getUserMedia({ video: v }).then(function (s) { if (pick) reCam.last = pick; use(s); }).catch(function (e) {
			if (!pick) throw e;
			return navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) { use(s); toast('This camera could not be opened.'); });
		});
	}
	/* ---------- first screen: camera check, then start / join ---------- */
	function lobby() {
		if (!supported()) { body.innerHTML = '<div class="epe-notice epe-notice-error">This browser cannot open the class. Please use Google Chrome (computer or Android) or Safari (iPhone).</div>' + meetBackup(); return; }
		if (IS_W) {
			body.innerHTML = '<div class="epe-room-end epe-room-watch"><h3>' + esc(C.teacherName) + ' Is Teaching Now</h3><p class="epe-room-status">You can watch and hear the class. Your camera and microphone stay off, and the teacher can see that you joined.</p><button type="button" class="epe-btn epe-btn-big" id="epe-room-go">Watch Class</button><p><a class="epe-room-take" href="' + esc(C.takeUrl) + '">Teach This Class Myself Instead</a></p></div>';
			getMedia(); var wb = $('#epe-room-go'), ws = $('.epe-room-status');
			wb.addEventListener('click', function () { wb.disabled = true; wb.textContent = 'Connecting...'; startStudent().catch(function (e) { wb.disabled = false; wb.textContent = 'Try again'; ws.textContent = e.message; }); });
			$('.epe-room-take').addEventListener('click', function (e) { if (!confirm(C.teacherName + ' will leave the class and you will teach it. Continue?')) e.preventDefault(); });
			return;
		}
		body.innerHTML = countBox() + '<div class="epe-room-lobby"><div class="epe-room-preview"><video muted playsinline autoplay></video><span class="epe-room-nocam" hidden>Camera is off</span><div class="epe-room-ptools"><button type="button" class="epe-room-pt" data-pt="mic" aria-label="Microphone on or off">' + I.mic + '</button><button type="button" class="epe-room-pt" data-pt="cam" aria-label="Camera on or off">' + I.cam + '</button></div></div>' +
			'<div class="epe-room-lobby-side"><h3>' + (IS_T ? 'Ready to teach?' : 'Ready to join?') + '</h3>' +
			'<p class="epe-room-status">Allow the camera and microphone when the browser asks.</p>' +
			(IS_T ? '<p class="epe-muted">Use a computer with Chrome, good internet (5 Mbps upload or more) and headphones if you can. Keep this tab open during the class.</p>' +
				'<label class="epe-room-check"><input type="checkbox" id="epe-room-rec" checked> Record this class</label>' +
				'<label class="epe-room-check"><input type="checkbox" id="epe-room-noface" checked> Hide my camera in the recording</label>' +
				'<label class="epe-room-check"><input type="checkbox" id="epe-room-cut" checked> Cut silent parts and internet breaks from the recording</label>'
				: '<p class="epe-room-next">' + esc(nextText()) + '</p><p class="epe-muted">Use headphones if you can. Your teacher will see and hear you.</p>' +
					(IS_G ? '<label class="epe-room-gname">Your name<input type="text" id="epe-room-gname" maxlength="40" autocomplete="name"></label><p class="epe-muted epe-room-gnote">This class may be recorded. Only the teacher and the students and parents of this class can watch the recording.</p>' : '')) +
			'<button type="button" class="epe-btn epe-btn-big" id="epe-room-go" disabled>' + (IS_T ? 'Start class' : 'Join class') + '</button>' + meetBackup() + '</div></div>';
		var go = $('#epe-room-go'), st = $('.epe-room-status'), gn = $('#epe-room-gname'); countRun();
		if (gn) { try { gn.value = C.guestName || localStorage.getItem('epeGuestName') || ''; } catch (e) { gn.value = C.guestName || ''; } }
		$('.epe-room-ptools').addEventListener('click', function (e) {
			var b = e.target.closest('[data-pt]'); if (!b) return;
			var k = b.getAttribute('data-pt'), tr = k === 'mic' ? micTrack : camTrack; if (!tr) return;
			tr.enabled = !tr.enabled; ptState();
		});
		getMedia().then(function (s) {
			$('.epe-room-preview video').srcObject = s; ptState();
			if (!camTrack) $('.epe-room-nocam').hidden = false;
			st.textContent = !micTrack ? 'The microphone is not allowed, so your teacher cannot hear you. You can still join, see and listen.' : camTrack ? 'Camera and microphone are working.' : 'No camera found. You can still join with your voice.';
			st.classList.toggle('is-bad', !micTrack); var ready = st.textContent;
			go.disabled = false; if (IS_T) whoWaits(); else if (!roomId) waitTeacher(st, micTrack ? '' : ready);
		}).catch(function () { st.textContent = 'The browser did not allow the microphone. Please allow it (lock icon near the address bar) and reload the page.'; st.classList.add('is-bad'); });
		go.addEventListener('click', function () {
			if (gn) { var nm = gn.value.trim(); if (!nm) { st.textContent = 'Please write your name first.'; st.classList.add('is-bad'); gn.focus(); return; } C.myName = nm; try { localStorage.setItem('epeGuestName', nm); } catch (e) {} }
			if (!IS_T && !roomId) return waitRoom();
			go.disabled = true; go.textContent = 'Connecting...'; clearInterval(W.t); (IS_T ? startTeacher() : startStudent()).catch(function (e) { if (e.data && e.data.busy) { location.href = location.href.replace(/([?&])take=1(&|$)/, '$1'); return; } if (!IS_T && e.status === 410) { roomId = 0; return waitRoom(); } if (!IS_T && e.data && e.data.removed) return outOr(e); go.disabled = false; go.textContent = 'Try again'; st.textContent = e.message; st.classList.add('is-bad'); }); });
	}
	/* 1.11.0: camera and mic can be turned off before joining */
	function ptState() {
		var m = $('[data-pt="mic"]'), c = $('[data-pt="cam"]'), on;
		if (m) { on = !!(micTrack && micTrack.enabled); m.classList.toggle('is-off', !on); m.innerHTML = on ? I.mic : I.micOff; m.hidden = !micTrack; }
		if (c) { on = !!(camTrack && camTrack.enabled); c.classList.toggle('is-off', !on); c.innerHTML = on ? I.cam : I.camOff; c.hidden = !camTrack; }
		var nc = $('.epe-room-nocam'); if (nc) nc.hidden = !!(camTrack && camTrack.enabled);
	}
	function barState() {
		var m = $('[data-b="mic"]'), c = $('[data-b="cam"]'), mo = !!(micTrack && micTrack.enabled && micTrack.readyState !== 'ended'), co = !!(camTrack && camTrack.enabled && camTrack.readyState !== 'ended');
		if (m) { m.classList.toggle('is-off', !mo); m.innerHTML = (mo ? I.mic : I.micOff) + '<span>Mic</span>'; }
		if (c) { c.classList.toggle('is-off', !co); c.innerHTML = (co ? I.cam : I.camOff) + '<span>Camera</span>'; }
		var f = $('.epe-room-myface'); if (f) f.hidden = co || !!T.screen;
	}
	function camButton() {
		if (!camTrack || camTrack.readyState === 'ended') return reCam().catch(function () { toast('Please allow the camera (lock icon near the address bar).'); });
		camTrack.enabled = !camTrack.enabled; barState(); if (IS_T) refreshSends(); else sState();
	}
	function face(name, cls) { return '<i class="epe-room-face ' + cls + '" hidden><b>' + esc(String(name || 'S').trim().charAt(0).toUpperCase()) + '</b></i>'; }
	function meetBackup() { return C.meet ? '<p class="epe-room-backup">Problem with the class here? <a href="' + esc(C.meet) + '" target="_blank" rel="noopener">Join on Google Meet instead</a></p>' : ''; }
	/* ---------- 1.19.0: waiting room. A child who is early comes in, checks the microphone, camera and sound, and waits. Nobody else is shown. ---------- */
	var W = { t: 0, at: C.next ? Date.now() + C.next.secs * 1000 : 0 };
	function nextText() {
		if (!C.next || roomId) return '';
		var d = new Date(W.at), mine = ''; try { mine = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s+/g, ' '); } catch (e) {}
		if (W.at < Date.now()) return 'Class time: ' + C.next.label;
		return 'Class starts: ' + C.next.day + ' at ' + C.next.label + (mine && mine !== C.next.label ? ' (' + mine + ' on your clock)' : '');
	}
	/* 1.27.0: a clock that counts down to the class, from the moment the link is opened, so parents know that they are in the right place */
	function countBox() { return IS_T || IS_W ? '' : '<div class="epe-count" role="timer" hidden><p class="epe-count-t"></p><div class="epe-count-n" aria-hidden="true"></div><p class="epe-count-s"></p><p class="epe-count-u epe-urdu" lang="ur" dir="rtl"></p></div>'; }
	function countRun() { clearInterval(W.k); if (!$('.epe-count')) return; countShow(); W.k = setInterval(countShow, 1000); }
	function countShow() {
		var box = $('.epe-count'); if (!box) return clearInterval(W.k); if (ended) { box.hidden = true; return clearInterval(W.k); }
		var ms = C.next ? W.at - Date.now() : 0, s = Math.ceil(ms / 1000), on = !roomId && s > 0, was = box.getAttribute('data-s'), now = roomId ? 'here' : on ? 'count' : 'soon';
		box.hidden = false;
		if (on) {
			var p = s >= 86400 ? [[Math.floor(s / 86400), 'Days'], [Math.floor(s % 86400 / 3600), 'Hours'], [Math.floor(s % 3600 / 60), 'Minutes']] : [[Math.floor(s / 3600), 'Hours'], [Math.floor(s % 3600 / 60), 'Minutes'], [s % 60, 'Seconds']];
			$('.epe-count-n').innerHTML = p.map(function (x) { return '<span><b>' + (x[0] < 10 ? '0' : '') + x[0] + '</b><i>' + x[1] + '</i></span>'; }).join('');
		}
		if (was === now) return; box.setAttribute('data-s', now); $('.epe-count-n').hidden = !on;
		$('.epe-count-t').textContent = now === 'here' ? 'Your Teacher Is Here' : on ? 'Your Class Starts In' : 'Your Teacher Is Coming';
		$('.epe-count-s').textContent = now === 'here' ? 'Please come into the class.' : (C.next ? nextText() + '. ' : '') + (on ? 'You are in the right place. Please wait.' : 'The class has not started yet. Please wait, do not close this page.');
		$('.epe-count-u').textContent = now === 'here' ? 'ٹیچر آ گئے ہیں۔ کلاس میں آ جائیں۔' : on ? 'آپ صحیح جگہ پر ہیں۔ کلاس ابھی شروع نہیں ہوئی، براہ کرم انتظار کریں۔' : 'کلاس ابھی شروع نہیں ہوئی۔ ٹیچر آنے والے ہیں، براہ کرم انتظار کریں اور یہ صفحہ بند نہ کریں۔';
	}
	/* before "Join class" is tapped: say when the teacher is here */
	function waitTeacher(st, extra) {
		st.textContent = 'Your teacher has not started yet. Tap "Join class" to wait inside.' + (extra ? ' ' + extra : '');
		clearInterval(W.t); W.t = setInterval(function () {
			api('state?group=' + C.group).then(function (j) {
				if (W.in || !j.room || roomId) return;
				clearInterval(W.t); roomId = j.room; C.teacher = j.teacher; countShow(); st.textContent = 'Your teacher is here. Tap "Join class".'; $('#epe-room-go').classList.add('epe-btn-live'); var n = $('.epe-room-next'); if (n) n.textContent = '';
			}).catch(function (e) { if (IS_G && e.status === 403) { clearInterval(W.t); st.textContent = e.message; st.classList.add('is-bad'); $('#epe-room-go').disabled = true; } });
		}, 6000);
	}
	/* teacher, before the start: who is already waiting */
	function whoWaits() {
		var go = $('#epe-room-go'), p = document.createElement('p'); p.className = 'epe-room-next'; p.hidden = true; go.parentNode.insertBefore(p, go);
		function ask() {
			if (!p.isConnected) return clearInterval(W.t);
			api('state?group=' + C.group).then(function (j) { var w = j.waiting || []; p.hidden = !w.length; p.textContent = w.length ? w.length + (w.length === 1 ? ' student is' : ' students are') + ' waiting: ' + w.slice(0, 12).join(', ') : ''; }).catch(function () {});
		}
		ask(); clearInterval(W.t); W.t = setInterval(ask, 8000);
	}
	function waitRoom() {
		clearInterval(W.t); W.in = true;
		body.innerHTML = '<div class="epe-room-w"><div class="epe-room-wmain"><div class="epe-room-wme"><video playsinline autoplay muted></video>' + face(C.myName, 'epe-room-myface') + '<span class="epe-room-name">You</span></div>' +
			'<div class="epe-room-wcard"><h3>Waiting For Your Teacher</h3>' + countBox() + '<p class="epe-room-wnote">You will go into the class by yourself when your teacher starts. Keep this page open.</p>' +
			'<h4>Check Your Microphone</h4><div class="epe-room-wlevel"><i></i></div><p class="epe-room-wmic">Say hello. The line moves when we can hear you.</p>' +
			'<h4>Check Your Sound</h4><button type="button" class="epe-room-wsound">Play A Sound</button><div class="epe-room-more epe-room-wdevs"><div class="epe-room-devs"></div></div></div></div>' +
			'<div class="epe-room-bar">' + btn('mic', I.mic, 'Mic') + btn('cam', I.cam, 'Camera') + btn('full', I.full, 'Full screen') + '<button type="button" class="epe-room-b is-end" data-b="leave">' + I.leave + '<span>Leave</span></button></div></div>';
		$('.epe-room-wme video').srcObject = local; barState(); liveOn(); moreSetup(); devices(); $('.epe-room-wdevs').addEventListener('click', function () { this.hidden = false; });
		bar(function (k) {
			if (k === 'mic') { if (micTrack && micTrack.readyState !== 'ended') { micTrack.enabled = !micTrack.enabled; barState(); } else reMic().catch(function () { toast('Please allow the microphone (lock icon near the address bar).'); }); }
			if (k === 'cam') camButton();
			if (k === 'full') fullScreen();
			if (k === 'leave') { ended = true; waitStop(); if (local) local.getTracks().forEach(function (t) { t.stop(); }); location.href = C.portal; }
		});
		$('.epe-room-wsound').addEventListener('click', function () { beep([523, 659, 784], .3); this.textContent = 'Did You Hear It? Play Again'; });
		countRun(); W.l = setInterval(waitLevel, 90); waitAsk();
	}
	/* the line moves with the voice, so the child sees that the microphone works */
	function waitLevel() {
		var i = $('.epe-room-wlevel i'), n = $('.epe-room-wmic'); if (!i) return; var on = micTrack && micTrack.enabled && micTrack.readyState !== 'ended', m = 0;
		if (on && W.src !== micTrack) { try { W.ac = W.ac || new (window.AudioContext || window.webkitAudioContext)(); if (W.node) W.node.disconnect(); W.node = W.ac.createMediaStreamSource(new MediaStream([micTrack])); W.an = W.ac.createAnalyser(); W.an.fftSize = 1024; W.node.connect(W.an); W.src = micTrack; } catch (e) {} }
		if (on && W.an) { if (W.ac.state === 'suspended') W.ac.resume(); var d = new Uint8Array(1024); W.an.getByteTimeDomainData(d); d.forEach(function (v) { m = Math.max(m, Math.abs(v - 128)); }); }
		W.lv = Math.max(m, (W.lv || 0) * .8); i.style.width = Math.min(100, W.lv * 1.6) + '%';
		if (m > 10) W.ok = true;
		n.textContent = !micTrack ? 'The microphone is not allowed. Tap Mic below and allow it.' : !on ? 'Your microphone is off. Tap Mic to turn it on.' : W.ok ? 'Your microphone works.' : 'Say hello. The line moves when we can hear you.'; n.classList.toggle('is-ok', !!(on && W.ok));
	}
	function waitStop() { W.in = false; clearInterval(W.k); clearInterval(W.l); clearTimeout(W.t); if (W.ac) { try { W.ac.close(); } catch (e) {} W.ac = W.src = W.an = W.node = null; } }
	function waitAsk() {
		if (!W.in || ended) return;
		api('state?wait=1&group=' + C.group + (IS_G ? '&name=' + encodeURIComponent(C.myName) : '')).then(function (j) {
			if (!W.in || ended) return;
			if (!j.room) { W.t = setTimeout(waitAsk, W.at - Date.now() > 1200000 ? 15000 : 5000); return; }
			roomId = j.room; C.teacher = j.teacher; after = 0; countShow(); var c = $('.epe-room-wcard h3'); if (c) c.textContent = 'Your Teacher Is Here';
			return startStudent().then(function () { waitStop(); chime('join'); toast('Your teacher is here. The class starts now.'); });
		}).catch(function (e) {
			if (!W.in || ended) return;
			if (e.status === 403 || e.status === 409) { waitStop(); return outOr(e); }
			roomId = 0; W.t = setTimeout(waitAsk, 5000);
		});
	}

	/* ---------- polling the site for connect messages ---------- */
	function poll() {
		if (ended || polling) return; polling = true;
		api('poll?room=' + roomId + '&after=' + after).then(function (j) {
			polling = false;
			if (j.elsewhere) return IS_T ? taken('This class is open in another window or on another device.') : classOver('You opened the class in another window or on another device.');
			if (!IS_T && j.live && j.room && j.room !== roomId) { roomId = j.room; after = 0; S.tries = 0; retryJoin(); return setTimeout(poll, 700); } // the teacher started again
			(j.msgs || []).forEach(function (m) { after = Math.max(after, m.id); try { onSignal(m); } catch (e) { console.error(e); } });
			if (!j.live && !IS_T) return classOver('The class has ended. Thank you!');
			if (!IS_T) teacherAway(j.away && !(S.pc && S.pc.connectionState === 'connected'));
			if (IS_T && j.taken) return taken(j.taken);
			if (IS_T && !j.live) return lostRoom();
			setTimeout(poll, pollWait);
		}).catch(function (e) {
			polling = false;
			if (!IS_T && (e.status === 403 || e.status === 404)) return outOr(e);
			setTimeout(poll, 4000);
		});
	}
	/* Teacher: someone else of the school teaches the class now */
	function taken(msg) {
		if (ended) return; ended = true;
		stopRecording(); each(function (p) { try { p.pc.close(); } catch (e) {} });
		if (local) local.getTracks().forEach(function (t) { t.stop(); });
		liveOff(); body.innerHTML = '<div class="epe-room-end"><h3>' + esc(msg || 'Someone else is teaching this class now.') + '</h3><p><button type="button" class="epe-btn" onclick="location.reload()">Open The Class Again</button></p></div>';
	}
	/* Teacher: the class was closed while the internet was away for long. Open it again; the students come back by themselves. */
	function lostRoom() {
		api('start', { group: C.group, again: 1 }).then(function (j) {
			roomId = j.room; after = 0; Object.keys(T.peers).forEach(function (k) { dropPeer(+k, false); });
			if (T.rec) stopRecording().then(function () { T.recQ = []; T.recSeq = 0; T.recStart = 0; T.marks = []; T.recBase = 0; T.recT0 = 0; startRecording(); });
			fast(); poll();
		}).catch(function (e) { if (e.data && e.data.busy) return taken(e.message); setTimeout(lostRoom, 5000); });
	}
	function send(to, kind, obj) { return api('send', { room: roomId, to: to, kind: kind, body: obj ? JSON.stringify(obj) : '' }); }
	/* Ask the site often only while someone is connecting. A connected student asks rarely:
	   chat, hands and "end" travel browser to browser, so several classes at once stay light for the website. */
	function baseWait() { return IS_T ? 3000 : (S.pc && S.pc.connectionState === 'connected' ? 12000 : 3000); }
	function fast() { pollWait = 700; clearTimeout(fast.t); fast.t = setTimeout(function () { pollWait = baseWait(); }, 20000); }

	/* ================= TEACHER ================= */
	var T = { out: {}, asks: {}, peers: {}, memo: {}, log: {}, rules: { mic: false, chat: false, react: false }, bag: [], marks: [], recBase: 0, recT0: 0, recN: 0, quiet: null, gone: null, ac: null, micSrc: null, recDest: null, screen: null, screenAudio: null, screenSrc: null, spot: 0, rec: null, recQ: [], recSeq: 0, recSending: false, recStart: 0, pid: 0 };

	function startTeacher() {
		if (!T.ac) T.ac = new (window.AudioContext || window.webkitAudioContext)(); // made inside the tap, so the browser lets the sound run
		T.ac.resume();
		function wake() { if (!ended && T.ac.state !== 'running') T.ac.resume().catch(function () {}); }
		T.ac.onstatechange = wake; document.addEventListener('click', wake); document.addEventListener('visibilitychange', wake);
		return api('start', { group: C.group, take: C.take ? 1 : 0 }).then(function (j) {
			roomId = j.room; after = 0; T.out = j.out || {};
			T.micSrc = micTrack ? T.ac.createMediaStreamSource(new MediaStream([micTrack])) : null;
			T.recDest = T.ac.createMediaStreamDestination();
			if (T.micSrc) T.micSrc.connect(T.recDest);
			teacherUI();
			if ($('#epe-room-rec') ? $('#epe-room-rec').checked : T.wantRec) startRecording();
			fast(); poll(); if (!T.lines) { T.lines = 1; setTimeout(watchLines, 5000); }
			window.addEventListener('beforeunload', function (e) { if (!ended) { e.preventDefault(); e.returnValue = ''; } });
		});
	}
	function teacherUI() {
		T.wantRec = $('#epe-room-rec') && $('#epe-room-rec').checked;
		T.autoCut = !$('#epe-room-cut') || $('#epe-room-cut').checked;
		T.hideFace = !$('#epe-room-noface') || $('#epe-room-noface').checked;
		body.innerHTML = '<div class="epe-room-t"><div class="epe-room-asks" role="alert" hidden></div><div class="epe-room-boardwrap" hidden><div class="epe-room-board"><video muted playsinline autoplay hidden></video></div></div><div class="epe-room-timer" hidden></div><div class="epe-room-pop" hidden></div><div class="epe-room-more" hidden></div><div class="epe-room-turn" hidden></div><div class="epe-room-stage"><div class="epe-room-me"><video muted playsinline autoplay></video>' + face(C.myName, 'epe-room-myface') + '<span class="epe-room-name">You (teacher)</span></div>' +
			'<div class="epe-room-grid"></div></div>' +
			'<div class="epe-room-wait"></div>' +
			'<div class="epe-room-bar">' + btn('mic', I.mic, 'Mic') + btn('cam', I.cam, 'Camera') + btn('screen', I.screen, 'Share screen') + btn('hl', I.hl, 'Highlighter') + btn('board', I.board, 'Board') + btn('timer', I.timer, 'Timer') + btn('poll', I.poll, 'Question') + btn('muteall', I.micOff, 'Mute all') + btn('rec', I.rec, 'Record') + btn('react', I.smile, 'React') + btn('chat', I.chat, 'Chat') + btn('more', I.more, 'More') + btn('full', I.full, 'Full screen') +
			'<button type="button" class="epe-room-b is-end" data-b="end">' + I.leave + '<span>End class</span></button></div>' +
			chatHTML() + '</div>';
		$('.epe-room-me video').srcObject = local;
		bar(onTeacherButton);
		boardSetup($('.epe-room-board'), $('.epe-room-board video'));
		$('.epe-room-pop').addEventListener('click', pollPop);
		$('.epe-room-asks').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-ok')) { b.disabled = true; letIn(b.getAttribute('data-ok')); } else { delete T.asks[b.getAttribute('data-no')]; asksShow(); } }); asksShow();
		$('.epe-room-t').addEventListener('click', function (e) { if (!e.target.closest('.epe-room-tile')) root.querySelectorAll('.epe-room-tile.is-open').forEach(function (x) { x.classList.remove('is-open'); }); });
		$('.epe-room-wait').addEventListener('click', function (e) { if (!e.target.closest('.epe-room-hpill')) return; var m = $('.epe-room-more'); if (!m.hidden && m.getAttribute('data-v') === 'hands') m.hidden = true; else handsPop(); });
		T.began = T.began || Date.now(); setRecBtn(); updateWait(); barState(); liveOn(); moreSetup();
		if (!T.beat) T.beat = setInterval(function () { if (ended) return clearInterval(T.beat); var c = $('.epe-room-clock'); if (c) c.textContent = clock(Date.now() - T.began); talking(); }, 350);
	}
	function btn(k, icon, label) { return '<button type="button" class="epe-room-b" data-b="' + k + '">' + icon + '<span>' + label + '</span></button>'; }
	function bar(fn) { $('.epe-room-bar').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) fn(b.getAttribute('data-b'), b); }); }
	function onTeacherButton(k, b) {
		if (k === 'mic' && (!micTrack || micTrack.readyState === 'ended')) return reMic().catch(function () { toast('Please allow the microphone (lock icon near the address bar).'); });
		if (k === 'mic' && micTrack) { micTrack.enabled = !micTrack.enabled; b.classList.toggle('is-off', !micTrack.enabled); b.innerHTML = (micTrack.enabled ? I.mic : I.micOff) + '<span>Mic</span>'; }
		if (k === 'cam') camButton();
		if (k === 'react') reactRow();
		if (k === 'more') morePop();
		if (k === 'screen') T.screen ? stopScreen() : startScreen();
		if (k === 'muteall') { each(function (p) { dcSend(p, { t: 'mute' }); }); toast('Everyone is muted. Students can unmute to speak.'); }
		if (k === 'rec') T.rec ? stopRecording() : startRecording();
		if (k === 'chat') toggleChat();
		if (k === 'hl') highlighter();
		if (k === 'board') { if (B.open && B.mode !== 'screen') setBoard(false); else { if (B.tool === 'hl') B.tool = 'pen'; setBoard(true, T.screen ? 'both' : 'board'); } }
		if (k === 'full') fullScreen();
		if (k === 'poll') { var pp = $('.epe-room-pop'); if (!pp.hidden && !Q) pp.hidden = true; else if (Q) pollResults(); else pollForm(); }
		if (k === 'timer') { var tp = $('.epe-room-pop'); tp.innerHTML = '<h4>Timer</h4><div class="epe-room-pre">' + [1, 2, 3, 5, 10].map(function (m) { return '<button type="button" data-p="timer" data-s="' + m * 60 + '">' + m + ' min</button>'; }).join('') + '<button type="button" data-p="timer" data-s="0">Stop</button></div><div class="epe-room-poprow"><button type="button" data-p="x">Close</button></div>'; tp.hidden = false; }
		if (k === 'end' && confirm('End the class for everyone?')) endClass();
	}
	function each(fn) { Object.keys(T.peers).forEach(function (k) { fn(T.peers[k], +k); }); }
	function mainTrack() { return T.screen || camTrack || null; }
	/* The whole class in one picture. The teacher's browser puts all cameras together and sends every student this one
	   small video, so everybody sees everybody without a separate video for each pair. */
	function classKids() { return Object.keys(T.peers).filter(function (k) { return !T.peers[k].watch; }); }
	function needGrid(uid) { var o = classKids().filter(function (k) { return +k !== uid; }).length; return T.screen ? o > 0 : o > 0 && !(T.peers[uid] && T.peers[uid].watch && !o); }
	function gridTrack() {
		if (T.grid) return T.grid.track;
		var cv = document.createElement('canvas'); cv.width = cv.height = 480; var g = cv.getContext('2d');
		function draw() {
			var hs = hands(), list = classKids().sort(function (a, b) { return (hs.indexOf(a) + 1 || 99) - (hs.indexOf(b) + 1 || 99); }).slice(0, 16).map(function (k) { var p = T.peers[k]; return { v: $('[data-u="' + k + '"] video'), name: p.name.replace(/ \(Guest\)$/, ''), on: p.cam, hand: hs.indexOf(k) + 1 }; });
			if (T.screen) list.unshift({ v: T.grid && T.grid.me, name: C.myName, on: camTrack && camTrack.enabled });
			var n = Math.max(1, list.length), c = Math.ceil(Math.sqrt(n)), w = 480 / c, y0 = (480 - Math.ceil(n / c) * w) / 2;
			g.fillStyle = '#1c1124'; g.fillRect(0, 0, 480, 480);
			list.forEach(function (it, i) {
				var x = (i % c) * w + 2, y = y0 + Math.floor(i / c) * w + 2, z = w - 4;
				g.save(); g.beginPath(); g.rect(x, y, z, z); g.clip();
				if (it.on && it.v && it.v.readyState > 1 && it.v.videoWidth) { var f = Math.max(z / it.v.videoWidth, z / it.v.videoHeight), vw = it.v.videoWidth * f, vh = it.v.videoHeight * f; g.drawImage(it.v, x + (z - vw) / 2, y + (z - vh) / 2, vw, vh); }
				else faceCard(g, x, y, z, z > 200 ? 200 : z, it.name);
				var fs = Math.max(13, Math.min(20, w / 9)); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + z - fs - 8, z, fs + 8); g.fillStyle = '#fff'; g.font = 'bold ' + fs + 'px sans-serif'; g.textBaseline = 'alphabetic'; g.textAlign = 'start'; g.fillText(it.name.slice(0, 18), x + 6, y + z - 7);
				if (it.hand) { var hr = Math.max(13, z / 9); g.strokeStyle = '#f59e0b'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, z - 6, z - 6); g.fillStyle = '#f59e0b'; g.fillRect(x, y, hr * 4.6, hr * 1.9); g.fillStyle = '#1f1534'; g.font = 'bold ' + hr * 1.15 + 'px sans-serif'; g.fillText('Hand ' + it.hand, x + 5, y + hr * 1.35); }
				g.restore();
			});
		}
		var me = document.createElement('video'); me.muted = true; me.playsInline = true; me.srcObject = local; me.play().catch(function () {});
		var w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},110)'], { type: 'text/javascript' }))); w.onmessage = function () { if (ended) { w.terminate(); return; } draw(); };
		T.grid = { me: me, worker: w, track: cv.captureStream(9).getVideoTracks()[0] }; draw();
		return T.grid.track;
	}
	function spotTrackFor(uid) {
		if (T.spot && T.spot !== uid && T.peers[T.spot] && T.peers[T.spot].video) return T.peers[T.spot].video;
		if (T.spot === uid) return needGrid(uid) ? gridTrack() : null;
		if (needGrid(uid)) return gridTrack();
		return T.screen ? camTrack : null; // while sharing, the teacher's face goes in the small window
	}
	/* A shared screen gets more bandwidth so the text is sharp; the total stays within a normal home upload. */
	function tune(p) {
		var n = Math.max(1, Object.keys(T.peers).length), low = Math.max(p.low, p.weak || 0);
		if (T.screen) capBitrate(p.s.main, low ? (low > 1 ? 200000 : 350000) : Math.max(450000, Math.min(1500000, Math.round(5000000 / n))), low > 1 ? 1.5 : (n > 5 ? 1.25 : 1), low ? 4 : (n > 5 ? 5 : n > 3 ? 8 : 15)); // every child gets an own copy: with many children fewer pictures per second, so an ordinary laptop can do it
		else capBitrate(p.s.main, low ? (low > 1 ? 80000 : 150000) : 350000, low ? 2 : (n > 5 ? 1.5 : 1), low ? 8 : (n > 5 ? 12 : 20));
		capBitrate(p.s.spot, low ? 70000 : 240000, low ? 2 : 1, low ? 5 : (n > 5 ? 6 : 9));
	}
	/* Every 5 seconds: how good is the line to each student? A weak line gets a smaller picture before it breaks. */
	function watchLines() {
		if (ended) return;
		var all = [], jobs = [];
		each(function (p, uid) {
			if (p.pc.connectionState !== 'connected') return;
			jobs.push(p.pc.getStats().then(function (st) {
				var loss = 0, rtt = 0;
				st.forEach(function (x) { if (x.type === 'remote-inbound-rtp') loss = Math.max(loss, x.fractionLost || 0); if (x.type === 'candidate-pair' && x.nominated && x.currentRoundTripTime) rtt = Math.max(rtt, x.currentRoundTripTime); });
				var bad = loss > 0.08 || rtt > 0.9, was = p.weak || 0;
				p.bad = bad ? (p.bad || 0) + 1 : 0; p.good = bad ? 0 : (p.good || 0) + 1;
				if (p.bad >= 2 && was < 2) { p.weak = was + 1; p.bad = 0; }
				if (p.good >= 12 && was > 0) { p.weak = was - 1; p.good = 0; }
				if (p.good >= 24 && p.low > 0) { p.low--; p.good = 0; tune(p); }
				if ((p.weak || 0) !== was) { tune(p); flags(uid); }
				all.push(p.weak || 0);
			}).catch(function () {}));
		});
		Promise.all(jobs).then(function () {
			if (all.length > 1 && all.every(function (w) { return w > 0; }) && Date.now() - (T.slowSaid || 0) > 120000) { T.slowSaid = Date.now(); toast('Your internet looks slow. Go closer to the Wi-Fi, or turn your camera off so the voice stays clear.'); }
			setTimeout(watchLines, 5000);
		});
	}
	function refreshSends() {
		each(function (p, uid) {
			if (!p.s) return;
			p.s.main.replaceTrack(mainTrack()).then(function () { tune(p); }).catch(function () {});
			p.s.spot.replaceTrack(spotTrackFor(uid)).catch(function () {});
			var gr = !!T.grid && spotTrackFor(uid) === T.grid.track;
			dcSend(p, { t: 'spot', share: !!T.screen, tcam: !!(T.screen || (camTrack && camTrack.enabled)), grid: gr, name: gr ? 'My Class' : T.spot && T.spot !== uid ? (T.peers[T.spot] ? T.peers[T.spot].name : '') : (T.screen ? C.myName : ''), me: T.spot === uid });
		});
	}

	function onSignal(m) {
		var b = m.body ? JSON.parse(m.body) : {};
		if (IS_T) {
			if (m.kind === 'join') { fast(); makePeer(m.from, b.name || C.students[m.from] || 'Student', b.low); if (b.watch) { T.peers[m.from].watch = true; updateWait(); refreshSends(); } }
			else if (m.kind === 'answer') { var p = T.peers[m.from]; if (p && b.pid === p.pid) p.pc.setRemoteDescription({ type: 'answer', sdp: b.sdp }).then(function () { p.ready = true; addIce(p); }).catch(function (e) { console.warn(e); }); }
			else if (m.kind === 'ice') { var q = T.peers[m.from]; if (q && b.pid === q.pid) addIce(q, b.c); }
			else if (m.kind === 'bye') dropPeer(m.from, true);
			else if (m.kind === 'ask') { T.out[m.from] = b.name || 'A student'; T.asks[m.from] = 1; asksShow(); chime('join'); }
		} else {
			if (m.kind === 'offer') { fast(); acceptOffer(b); }
			else if (m.kind === 'ice') { if (S.pid === b.pid) addIce(S.peer, b.c); }
			else if (m.kind === 'hello' && Date.now() - S.joined > 3000) join().catch(function () {}); // the teacher (re)started: say we are here
		}
	}

	function makePeer(uid, name, low) {
		if (T.peers[uid]) dropPeer(uid, false);
		var pc = new RTCPeerConnection({ iceServers: C.ice });
		var p = { pc: pc, name: name, pid: ++T.pid, hand: false, mic: true, cam: true, video: null, src: null, dest: T.ac.createMediaStreamDestination(), ice: [], ready: false, low: Math.min(2, +low || 0) }, old = T.memo[uid];
		if (old) { p.stars = old.stars; p.draw = old.draw; p.hand = old.hand; p.handAt = old.handAt; if (old.spot && !T.spot) T.spot = uid; }
		var ic = trickle(pc, uid, p.pid);
		T.peers[uid] = p;
		// what this student hears: teacher + every other student
		if (T.micSrc) T.micSrc.connect(p.dest);
		if (T.screenSrc) T.screenSrc.connect(p.dest); // the sound of a shared tab or screen
		each(function (o, id) { if (id !== uid && o.src) o.src.connect(p.dest); });
		p.s = {
			main: pc.addTransceiver(mainTrack() || 'video', { direction: 'sendrecv' }).sender,
			spot: pc.addTransceiver(spotTrackFor(uid) || 'video', { direction: 'sendonly' }).sender,
			audio: pc.addTransceiver(p.dest.stream.getAudioTracks()[0], { direction: 'sendrecv' }).sender
		};
		p.dc = pc.createDataChannel('ctl');
		p.dc.onopen = function () {
			refreshSends(); setTimeout(refreshSends, 1500); dcSend(p, { t: 'hi', teacher: C.myName }); sendHistory(p);
			dcSend(p, { t: 'bsync', open: B.open, mode: B.mode, items: [] });
			B.items.slice(-400).forEach(function (it) { // a full board is too big for one message
				dcSend(p, { t: 'bnew', it: { id: it.id, f: it.f, k: it.k, c: it.c, s: it.s, txt: it.txt, p: it.p.slice(0, 400) } });
				for (var n = 400; n < it.p.length; n += 400) dcSend(p, { t: 'bpts', id: it.id, p: it.p.slice(n, n + 400) });
			});
			if (B.pic) sendPic(p);
			dcSend(p, { t: 'rules', mic: T.rules.mic, chat: T.rules.chat, react: T.rules.react });
			if (p.stars) dcSend(p, { t: 'star', n: p.stars, quiet: 1 }); if (p.draw) dcSend(p, { t: 'drawok', on: true, quiet: 1 });
			if (timerLeft()) dcSend(p, { t: 'timer', s: timerLeft() });
			if (Q) dcSend(p, { t: 'poll', id: Q.id, q: Q.q, o: Q.o });
		};
		p.dc.onmessage = function (e) { var d; try { d = JSON.parse(e.data); } catch (x) { return; } teacherData(uid, d); };
		tile(uid);
		pc.ontrack = function (e) {
			var tr = e.track;
			if (tr.kind === 'video') { p.video = tr; var v = $('[data-u="' + uid + '"] video'); if (v) v.srcObject = new MediaStream([tr]); if (T.spot === uid) refreshSends(); }
			else {
				var a = new Audio(); a.autoplay = true; a.srcObject = new MediaStream([tr]); p.audioEl = a; a.play().catch(function () {});
				p.src = T.ac.createMediaStreamSource(new MediaStream([tr]));
				p.src.connect(T.recDest);
				p.an = T.ac.createAnalyser(); p.an.fftSize = 512; p.src.connect(p.an);
				each(function (o, id) { if (id !== uid) p.src.connect(o.dest); });
			}
		};
		pc.onconnectionstatechange = function () {
			var el = $('[data-u="' + uid + '"]'); if (el && T.peers[uid] === p) el.setAttribute('data-state', pc.connectionState);
			if (pc.connectionState === 'connected') { each(tune); voiceFirst(pc); if (!p.seen && (!T.memo[uid] || T.memo[uid].gone)) { toast(name + ' joined'); tell('join', p, uid); } p.seen = true; logIn(uid, p); }
			if (pc.connectionState === 'failed') { p.seen || toast(name + ' could not connect'); setTimeout(function () { if (T.peers[uid] === p && pc.connectionState === 'failed') dropPeer(uid, false, p.seen); }, 15000); }
		};
		pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return waitIce(pc); }).then(function () {
			ic.on = true; return sendSure(uid, 'offer', { sdp: pc.localDescription.sdp, pid: p.pid });
		}).catch(function (e) { console.warn(e); });
		updateWait();
	}
	/* a removed student wants to come back */
	function asksShow() {
		var box = $('.epe-room-asks'); if (!box) return; var l = Object.keys(T.asks);
		box.hidden = !l.length;
		box.innerHTML = l.map(function (k) { return '<div><strong>' + esc(T.out[k]) + '</strong> wants to join again. <span><button type="button" data-ok="' + k + '">Let In</button><button type="button" class="is-no" data-no="' + k + '">Not Now</button></span></div>'; }).join('');
	}
	function letIn(k) { var nm = T.out[k]; return sendSure(+k, 'allow').then(function () { delete T.out[k]; delete T.asks[k]; asksShow(); fast(); toast(nm + ' can join again.'); }).catch(function () { toast('Please try again.'); }); }
	/* lost: the internet of the child stopped for good, so it counts as gone, but the hand and the draw permission are kept */
	function dropPeer(uid, left, lost) {
		var p = T.peers[uid]; if (!p) return;
		T.memo[uid] = { stars: p.stars, draw: p.draw, hand: p.hand && !left, handAt: p.handAt, spot: T.spot === uid && !left, gone: !!(left || lost) }; logOut(uid);
		try { p.pc.close(); } catch (e) {}
		if (p.src) try { p.src.disconnect(); } catch (e) {}
		[T.micSrc, T.screenSrc].concat(Object.keys(T.peers).map(function (k) { return T.peers[k].src; })).forEach(function (x) { if (x && x !== p.src) try { x.disconnect(p.dest); } catch (e) {} });
		if (p.audioEl) p.audioEl.srcObject = null;
		delete T.peers[uid];
		var el = $('[data-u="' + uid + '"]'); if (el) el.remove();
		if (T.spot === uid) T.spot = 0;
		refreshSends();
		layout();
		if (left || lost) { toast(p.name + (left ? ' left' : ' lost the connection')); tell('leave', p, uid); }
		updateWait(); handsShow();
	}
	function tile(uid) {
		var p = T.peers[uid], old = $('[data-u="' + uid + '"]'); if (old) old.remove();
		var el = document.createElement('div'); el.className = 'epe-room-tile'; el.setAttribute('data-u', uid); el.setAttribute('data-state', p.pc.connectionState);
		el.innerHTML = '<video playsinline autoplay muted></video>' + face(p.name, 'epe-room-pface') + '<span class="epe-room-name">' + esc(p.name) + '</span><span class="epe-room-flags"></span>' +
			'<div class="epe-room-tools" data-n="' + esc(p.name) + '"><button type="button" data-a="spot">' + I.board + 'On stage</button><button type="button" data-a="mute">' + I.micOff + 'Mute</button><button type="button" data-a="star">' + I.star + 'Star</button><button type="button" data-a="draw">' + I.pen + 'Let draw</button><button type="button" data-a="talk">' + I.mic + 'Ask to speak</button><button type="button" data-a="kick">' + I.out + 'Remove</button></div>';
		el.addEventListener('click', function (e) {
			var b = e.target.closest('[data-a]'), was = el.classList.contains('is-open'); root.querySelectorAll('.epe-room-tile.is-open').forEach(function (x) { x.classList.remove('is-open'); });
			if (!b) { if (!e.target.closest('.epe-room-tools')) { el.classList.toggle('is-open', !was); $('.epe-room-more').hidden = true; } return; } // a tap on the child opens the buttons
			if (b.getAttribute('data-a') === 'spot') { T.spot = T.spot === uid ? 0 : uid; root.querySelectorAll('.epe-room-tile').forEach(function (t) { t.classList.toggle('is-spot', +t.getAttribute('data-u') === T.spot); }); refreshSends(); }
			else if (b.getAttribute('data-a') === 'star') { p.stars = (p.stars || 0) + 1; dcSend(p, { t: 'star', n: p.stars }); var sm = { t: 'chat', from: C.myName + ' (teacher)', text: p.name + ' got a star!' }; addChat(sm); each(function (o, id) { if (id !== uid) dcSend(o, sm); }); toast(p.name + ' got a star'); flags(uid); }
			else if (b.getAttribute('data-a') === 'draw') { p.draw = !p.draw; dcSend(p, { t: 'drawok', on: p.draw }); b.lastChild.textContent = p.draw ? 'Stop draw' : 'Let draw'; flags(uid); if (p.draw && !B.open) setBoard(true, T.screen ? 'screen' : 'board'); }
			else if (b.getAttribute('data-a') === 'kick') { if (confirm('Remove ' + p.name + ' from the class?')) { var nm = p.name; dcSend(p, { t: 'kick' }); delete T.asks[uid]; sendSure(uid, 'kick').then(function () { T.out[uid] = nm; toast(nm + ' was removed. To undo: More, Removed Students.'); }).catch(function () { toast(nm + ' could not be removed. Please try again.'); }); setTimeout(function () { dropPeer(uid, false); }, 800); } return; }
			else if (b.getAttribute('data-a') === 'talk') { dcSend(p, { t: 'talk' }); toast('Asked ' + p.name + ' to speak.'); }
			else { dcSend(p, { t: 'mute' }); }
			if (b.getAttribute('data-a') === 'talk') handDown(uid);
		});
		$('.epe-room-grid').appendChild(el); el.classList.toggle('is-spot', T.spot === uid); if (p.draw) $('[data-a="draw"]', el).lastChild.textContent = 'Stop draw'; flags(uid); layout();
	}
	function flags(uid) {
		var p = T.peers[uid], el = $('[data-u="' + uid + '"]'); if (!el || !p) return;
		el.classList.toggle('has-hand', p.hand); $('.epe-room-pface', el).hidden = p.cam;
		$('.epe-room-flags', el).innerHTML = (p.hand ? '<b class="is-hand">' + I.hand + '<i></i></b>' : '') + (p.weak || p.low ? '<b class="is-weak">Weak Internet</b>' : '') + (!p.mic ? '<b>' + I.micOff + '</b>' : '') + (p.draw ? '<b>' + I.pen + '</b>' : '') + (p.stars ? '<b class="is-star">' + I.star + p.stars + '</b>' : '');
		handsShow(); updateWait();
	}
	/* raised hands: in the order they were raised, first child first */
	function hands() { return classKids().filter(function (k) { return T.peers[k].hand; }).sort(function (a, b) { return (T.peers[a].handAt || 0) - (T.peers[b].handAt || 0); }); }
	function handDown(uid) { var p = T.peers[uid]; if (!p || !p.hand) return; p.hand = false; dcSend(p, { t: 'hand', up: false }); flags(uid); }
	function handsShow() {
		var l = hands(); each(function (p, uid) { var el = $('[data-u="' + uid + '"]'), n = l.indexOf(String(uid)); if (!el) return; el.style.order = n < 0 ? '' : n - 100; var h = $('.is-hand i', el); if (h) h.textContent = n + 1; if (n >= 0 && p.handN !== n) dcSend(p, { t: 'handn', n: n + 1 }); p.handN = n; });
		var m = $('.epe-room-more'); if (m && !m.hidden && m.getAttribute('data-v') === 'hands') { if (l.length) handsPop(); else m.hidden = true; }
	}
	function handsPop() {
		var m = $('.epe-room-more'), l = hands(); m.setAttribute('data-v', 'hands'); $('.epe-room-chat').hidden = true; $('.epe-room-pop').hidden = true;
		m.innerHTML = '<h4>Raised Hands</h4><div class="epe-room-hlist">' + l.map(function (k, i) { return '<div><b>' + (i + 1) + '. ' + esc(T.peers[k].name) + '</b><button type="button" data-m="htalk" data-k="' + k + '">' + I.mic + 'Ask To Speak</button><button type="button" data-m="hdown" data-k="' + k + '">Lower Hand</button></div>'; }).join('') + '</div><div class="epe-room-poprow">' + (l.length > 1 ? '<button type="button" data-m="hall">Lower All Hands</button>' : '') + '<button type="button" data-m="x">Close</button></div>';
		m.hidden = false;
	}
	function updateWait() {
		var w = $('.epe-room-wait'); if (!w) return;
		var away = Object.keys(C.students).filter(function (id) { return !T.peers[id]; }).map(function (id) { return C.students[id]; });
		var n = Object.keys(T.peers).filter(function (id) { return !T.peers[id].watch; }).length;
		var hl = hands();
		w.innerHTML = '<span class="epe-room-clock">' + clock(Date.now() - (T.began || Date.now())) + '</span> ' + (hl.length ? '<button type="button" class="epe-room-hpill">' + I.hand + '<b>' + hl.length + '</b> ' + esc(hl.slice(0, 3).map(function (k) { return T.peers[k].name.replace(/ \(Guest\)$/, ''); }).join(', ')) + (hl.length > 3 ? '...' : '') + '</button> ' : '') + '<strong>' + n + ' in class</strong>' + (away.length ? ' &middot; Not here yet: ' + esc(away.join(', ')) : '');
	}
	function dcSend(p, obj) { if (p && p.dc && p.dc.readyState === 'open') try { p.dc.send(JSON.stringify(obj)); } catch (e) { console.warn(e); } }
	function teacherData(uid, d) {
		var p = T.peers[uid]; if (!p) return;
		if (d.t === 'bye') return dropPeer(uid, true);
		if (d.t === 'chat' && (!T.rules.chat || p.watch)) { var m = { t: 'chat', from: p.name, text: String(d.text || '').slice(0, 500) }; addChat(m); each(function (o) { dcSend(o, m); }); }
		if (d.t === 'hand') { if (!!d.up === p.hand) return; p.hand = !!d.up; p.handAt = Date.now(); flags(uid); if (p.hand) { toast(p.name + ' raised a hand'); tell('hand', p, uid); } }
		if (d.t === 'react' && !T.rules.react && REACT[d.k] && Date.now() - (p.reacted || 0) > 700) { p.reacted = Date.now(); reactShow(d.k, p.name); each(function (o) { dcSend(o, { t: 'react', k: d.k, from: p.name }); }); }
		if (d.t === 'state') { p.mic = !!d.mic; p.cam = !!d.cam; flags(uid); }
		if (d.t === 'vote' && !p.watch && Q && d.id === Q.id && +d.i >= 0 && +d.i < Q.o.length) { Q.votes[uid] = +d.i; if (!$('.epe-room-pop').hidden) pollResults(); }
		if (/^b(new|pts|undo)$/.test(d.t) && p.draw && bApply(d, uid)) bSend(d, uid); // a student allowed to draw: pass it on to the others
	}

	function startScreen() {
		if (!navigator.mediaDevices.getDisplayMedia) return toast('Screen sharing needs Chrome on a computer.');
		var opts = { video: { width: { max: 1600 }, height: { max: 900 }, frameRate: { ideal: 10, max: 15 } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, systemAudio: 'include' };
		navigator.mediaDevices.getDisplayMedia(opts).catch(function (e) {
			if (e && e.name === 'NotAllowedError') throw e;
			return navigator.mediaDevices.getDisplayMedia({ video: opts.video, audio: true }); // older browsers
		}).then(function (s) {
			T.screen = s.getVideoTracks()[0];
			T.screen.contentHint = 'detail';
			T.screen.onended = stopScreen;
			T.screenAudio = s.getAudioTracks()[0] || null;
			if (T.screenAudio) {
				// the sound goes to every student and into the recording, mixed with the voices
				T.screenSrc = T.ac.createMediaStreamSource(new MediaStream([T.screenAudio]));
				T.screenSrc.connect(T.recDest);
				each(function (p) { T.screenSrc.connect(p.dest); });
				toast('Screen and sound are shared.');
			} else toast('Only the picture is shared. For sound, share again and turn on "Also share tab audio" (or "system audio").');
			$('.epe-room-me video').srcObject = s;
			$('[data-b="screen"]').classList.add('is-on'); barState();
			refreshSends(); layout();
			clearPart('s'); // a new screen: the old marks do not belong to it
			if (T.wantHl) { B.tool = 'hl'; setBoard(true, 'screen'); } else if (B.open) setBoard(true, 'both'); else toolsState();
			T.wantHl = false;
		}).catch(function () { T.wantHl = false; });
	}
	function stopScreen() {
		if (T.screen) T.screen.stop();
		if (T.screenSrc) try { T.screenSrc.disconnect(); } catch (e) {}
		if (T.screenAudio) T.screenAudio.stop();
		T.screen = null; T.screenSrc = null; T.screenAudio = null;
		clearPart('s'); if (B.open && B.mode === 'screen') setBoard(false); else if (B.open) setBoard(true, 'board'); else toolsState(); $('.epe-room-me video').srcObject = local; $('[data-b="screen"]').classList.remove('is-on'); barState(); refreshSends(); layout();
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
			if (B.open) { recBoard(g, 0, 0, 660, 540); big = null; } else if (big === me && noFace()) faceCard(g, 0, 0, 660, 540, C.myName); else fit(g, big, 0, 0, 660, 540);
			var list = Object.keys(T.peers).filter(function (k) { return !T.peers[k].watch; }).map(function (k) { return [$('[data-u="' + k + '"] video'), T.peers[k].name]; });
			if (big !== me) list.unshift([B.open && T.screen ? $('.epe-room-board video') : me, C.myName]);
			list.slice(0, 10).forEach(function (it, i) {
				var x = 664 + (i % 2) * 148, y = 4 + Math.floor(i / 2) * 107;
				if (it[0] === me && noFace()) faceCard(g, x, y, 144, 103, it[1]); else fit(g, it[0], x, y, 144, 103);
				g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y + 85, 144, 18); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(String(it[1]).slice(0, 20), x + 4, y + 98);
			});
			g.fillStyle = '#e0457b'; g.beginPath(); g.arc(18, 18, 7, 0, 7); g.fill();
		}
		var worker = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},83)'], { type: 'text/javascript' })));
		var tick = 0; worker.onmessage = function () { draw(); if (++tick % 4 === 0) recWatch(); }; // a worker timer keeps drawing even if the tab is in the background
		var stream = new MediaStream([cv.captureStream(12).getVideoTracks()[0]].concat(T.recDest.stream.getAudioTracks()));
		var r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 450000, audioBitsPerSecond: 48000, videoKeyFrameIntervalDuration: 2000 });
		r.ondataavailable = function (e) { if (e.data && e.data.size) { T.recQ.push(e.data); pushRec(); if (++T.recN % 6 === 0) sendMarks(); } };
		r.onstart = function () { T.recT0 = performance.now(); };
		r.onstop = function () { recWatch(true); T.recBase += (performance.now() - T.recT0) / 1000; worker.terminate(); };
		r.start(10000);
		T.rec = r; T.recWorker = worker; if (!T.recStart) T.recStart = Date.now();
		setRecBtn(); toast('Recording started');
	}
	/* While recording: note where nobody speaks and where the internet was gone. These parts are cut after the class. */
	function recNow() { return T.recBase + (performance.now() - T.recT0) / 1000; }
	function recWatch(end) {
		if (!T.recT0) return; var t = recNow(), i, m = 0;
		if (!T.recAn) { T.recAn = T.ac.createAnalyser(); T.recAn.fftSize = 32768; /* longer than the time between two looks, so not one word is missed */ T.ac.createMediaStreamSource(T.recDest.stream).connect(T.recAn); T.recBuf = new Uint8Array(32768); }
		T.recAn.getByteTimeDomainData(T.recBuf); for (i = 0; i < 32768; i += 2) m = Math.max(m, Math.abs(T.recBuf[i] - 128));
		var ink = B.items.length + ':' + (B.items.length ? B.items[B.items.length - 1].p.length : 0), loud = m > 4 || ink !== T.recInk; T.recInk = ink; // writing on the board counts as teaching
		if (loud || end) { if (T.quiet != null && t - T.quiet >= 8) T.marks.push([T.quiet + 1, t - 1, 's']); T.quiet = null; } else if (T.quiet == null) T.quiet = t;
		var on = 0, off = 0; each(function (p) { if (p.watch || !p.seen) return; if (p.pc.connectionState === 'connected') on++; else off++; });
		if (T.gone == null && !on && off) T.gone = t;
		if (T.gone != null && (on || end || t - T.gone > 300)) { if (t - T.gone >= 3) T.marks.push([T.gone, t, 'n']); T.gone = on || end ? null : t; if (!off && !on) T.gone = null; }
	}
	function sendMarks() { return T.marks.length ? api('rec-marks', { room: roomId, marks: T.marks }).catch(function () {}) : Promise.resolve(); }
	/* 1.11.0: the teacher's camera can be left out of the recording (a name card instead); a shared screen is still recorded */
	function noFace() { return T.hideFace && !T.screen; }
	function faceCard(g, x, y, w, h, name) {
		g.fillStyle = '#1f2a47'; g.fillRect(x, y, w, h);
		var r = Math.min(w, h) * .2, cx = x + w / 2, cy = y + h / 2 - r * .25;
		g.fillStyle = '#5b2a86'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
		g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + Math.round(r) + 'px sans-serif';
		g.fillText(String(name || 'T').trim().charAt(0).toUpperCase(), cx, cy);
		if (h > 200) { g.font = 'bold 20px sans-serif'; g.fillText(String(name || '') + ' (teacher)', cx, cy + r + 30); }
		g.textAlign = 'start'; g.textBaseline = 'alphabetic';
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
		ended = true; Object.keys(T.peers).forEach(logOut); var rep = report();
		each(function (p) { dcSend(p, { t: 'end' }); });
		liveOff();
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
			return T.recSeq ? sendMarks() : null;
		}).then(function () {
			return api('end', { room: roomId, secs: T.recStart ? Math.round((Date.now() - T.recStart) / 1000) : 0 }).catch(function () {});
		}).then(function () {
			each(function (p, uid) { try { p.pc.close(); } catch (e) {} });
			if (local) local.getTracks().forEach(function (t) { t.stop(); });
			body.innerHTML = '<div class="epe-room-end"><h3>Class ended</h3><p>' + (T.recSeq ? 'The recording is saved. Students and parents can watch it in their portal.' : 'Thank you!') + '</p><p class="epe-room-cutnote"></p>' + reportHTML(rep) + '<a class="epe-btn" href="' + esc(C.portal) + '">Back to my portal</a></div>';
			if (T.recSeq) { // cut the silent parts now; if it does not work, the full recording stays
				var note = $('.epe-room-cutnote'); if (T.autoCut && T.marks.length) note.textContent = 'Cutting the silent parts from the recording...';
				var full = T.recBase;
				fetch(C.rest + gq('rec-auto'), { method: 'POST', credentials: 'same-origin', headers: hdr({ 'Content-Type': 'application/json' }), body: JSON.stringify({ room: roomId, cut: T.autoCut ? 1 : 0 }) }).then(function (x) { return x.ok ? x.json() : null; }).then(function (j) {
					note.innerHTML = (j && j.cuts ? 'Silent parts and internet breaks are cut: ' + clock(full * 1000) + ' became ' + clock(j.secs * 1000) + '. ' : '') + '<a href="' + esc(C.portal + (C.portal.indexOf('?') < 0 ? '?' : '&') + 'epe_rec=' + roomId) + '">Edit Recording</a>';
				}).catch(function () { note.textContent = ''; });
			}
			var cb = $('.epe-room-copy'); if (cb) cb.addEventListener('click', function () { copyText(rep.text, cb); });
		});
	}

	/* ================= STUDENT ================= */
	var S = { pc: null, dc: null, tries: 0, hand: false, joined: 0 };
	function join() { S.joined = Date.now(); return api('join', { room: roomId, name: C.myName, low: S.low || 0, again: S.once ? 1 : 0 }).then(function (j) { S.once = true; if (j.room) { if (j.room !== roomId) after = 0; roomId = j.room; } if (j.teacher) C.teacher = j.teacher; if (j.me) C.me = j.me; return j; }); }
	function startStudent() {
		if (S.audio) S.audio.remove(); S.audio = document.createElement('audio'); S.audio.autoplay = true; S.audio.setAttribute('playsinline', ''); document.body.appendChild(S.audio);
		return join().then(function () {
			studentUI();
			fast(); poll();
			S.timer = setTimeout(checkJoin, 20000);
			window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
			window.addEventListener('online', function () { setTimeout(checkJoin, 1500); });
			document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(checkJoin, 2500); });
			window.addEventListener('pagehide', function () { if (!ended) navigator.sendBeacon && fetch(C.rest + gq('send'), { method: 'POST', keepalive: true, credentials: 'same-origin', headers: hdr({ 'Content-Type': 'application/json' }), body: JSON.stringify({ room: roomId, to: C.teacher, kind: 'bye', body: '' }) }); });
		});
	}
	function studentUI() {
		body.innerHTML = '<div class="epe-room-s"><div class="epe-room-main"><video playsinline autoplay muted></video><span class="epe-room-name epe-room-tname">Teacher</span><div class="epe-room-connect">Connecting to your teacher...</div><button type="button" class="epe-room-hear" hidden>Tap To Hear Your Teacher</button>' +
			'<div class="epe-room-spot" hidden><video playsinline autoplay muted></video><span class="epe-room-name"></span></div>' +
			'' + face(C.teacherName, 'epe-room-tface') + '<div class="epe-room-self"><video playsinline autoplay muted></video>' + face(C.myName, 'epe-room-myface') + '<span class="epe-room-name">You</span></div><div class="epe-room-onstage" hidden>You are on stage. Everyone can see you.</div><div class="epe-room-timer" hidden></div><div class="epe-room-qcard" hidden></div><div class="epe-room-mystars" hidden></div><div class="epe-room-turn" hidden></div></div><div class="epe-room-more" hidden></div>' +
			'<div class="epe-room-bar">' + btn('mic', I.mic, 'Mic') + btn('cam', I.cam, 'Camera') + btn('hand', I.hand, 'Raise hand') + btn('react', I.smile, 'React') + btn('chat', I.chat, 'Chat') + btn('more', I.more, 'More') + btn('full', I.full, 'Full screen') +
			'<button type="button" class="epe-room-b is-end" data-b="leave">' + I.leave + '<span>Leave</span></button></div>' + chatHTML() + '</div>';
		$('.epe-room-self video').srcObject = local; root.classList.toggle('is-watch', IS_W); barState(); liveOn(); moreSetup();
		B.draw = false; boardSetup($('.epe-room-main'), $('.epe-room-main > video'));
		$('.epe-room-qcard').addEventListener('click', function (e) {
			if (e.target.closest('[data-hide]')) { this.hidden = true; return; }
			var b = e.target.closest('[data-v]'); if (!b || !S.poll) return;
			if (!sd({ t: 'vote', id: S.poll, i: +b.getAttribute('data-v') })) { toast('Not sent. Please tap again in a moment.'); return; }
			this.querySelectorAll('[data-v]').forEach(function (x) { x.classList.toggle('is-mine', x === b); }); $('.epe-room-qnote', this).textContent = 'Answer sent. You can change it.';
		});
		$('.epe-room-hear').addEventListener('click', hear);
		$('.epe-room-spot').addEventListener('click', function () { this.classList.toggle('is-big'); }); // tap the small class picture to make it bigger
		bar(function (k, b) {
			if (k === 'mic' && S.lock && !(micTrack && micTrack.enabled)) { toast('Your teacher has locked the microphones. Raise your hand to speak.'); return; }
			if (k === 'mic') { if (micTrack && micTrack.readyState !== 'ended') setMic(!micTrack.enabled); else reMic().catch(function () { toast('Please allow the microphone (lock icon near the address bar).'); }); }
			if (k === 'cam') camButton();
			if (k === 'more') morePop();
			if (k === 'react') { if (S.noReact) toast('Your teacher has turned reactions off for now.'); else reactRow(); }
			if (k === 'hand') { if (!sd({ t: 'hand', up: !S.hand })) { toast('Not sent. Please try again in a moment.'); return; } S.hand = !S.hand; handBtn(); if (S.hand) chime('hand'); toast(S.hand ? 'Your hand is up. Tap again to lower it.' : 'Your hand is down.'); }
			if (k === 'chat') toggleChat();
			if (k === 'full') fullScreen();
			if (k === 'leave') { ended = true; sd({ t: 'bye' }); send(C.teacher, 'bye').catch(function () {}).then(function () { location.href = C.portal; }); }
		});
	}
	function setMic(on) {
		if (!micTrack) return; micTrack.enabled = on;
		var b = $('[data-b="mic"]'); b.classList.toggle('is-off', !on); b.innerHTML = (on ? I.mic : I.micOff) + '<span>Mic</span>'; sState();
	}
	function sd(o) { if (S.dc && S.dc.readyState === 'open') try { S.dc.send(JSON.stringify(o)); return true; } catch (e) {} return false; }
	function sState() { sd({ t: 'state', mic: !!(micTrack && micTrack.enabled), cam: !!(camTrack && camTrack.enabled) }); }
	/* sound: some phones play it only after a tap */
	function hear() { var b = $('.epe-room-hear'); S.audio.play().then(function () { if (b) b.hidden = true; }).catch(function (e) { if (b && e && e.name === 'NotAllowedError') b.hidden = false; }); }
	function teacherAway(on) { var c = $('.epe-room-connect'); if (on && c) { c.classList.remove('is-soft'); c.hidden = false; c.textContent = 'Your teacher\'s internet is slow. Please wait, the class will come back by itself.'; } }
	function checkJoin() {
		if (ended || (S.pc && S.pc.connectionState === 'connected')) return;
		if (Date.now() - S.joined > 6000) return retryJoin();
		clearTimeout(S.timer); S.timer = setTimeout(checkJoin, 7000); // just asked: give it a moment
	}
	/* the line broke during the class: come back with a smaller picture, so it holds */
	function lineBroke() { if (S.was) { S.low = Math.min(2, (S.low || 0) + 1); S.was = false; } retryJoin(); }
	/* keeps trying until it works: nobody has to reload or ask for a new link */
	function retryJoin() {
		if (ended) return;
		var c = $('.epe-room-connect'); c.hidden = false; c.classList.remove('is-soft');
		if (++S.tries > 3) c.innerHTML = '<span>Still trying to connect...<br>If you wait long, change from mobile data to Wi-Fi (or from Wi-Fi to mobile data).</span>' + meetBackup();
		else c.textContent = 'Connecting again...';
		fast(); join().catch(function (e) { if (e.data && e.data.elsewhere) classOver(e.message); });
		clearTimeout(S.timer); S.timer = setTimeout(checkJoin, S.tries > 6 ? 40000 : 22000);
	}
	function acceptOffer(b) {
		if (S.pc) try { S.pc.close(); } catch (e) {}
		var pc = new RTCPeerConnection({ iceServers: C.ice }); S.pc = pc; S.pid = b.pid;
		var me = S.peer = { pc: pc, ice: [], ready: false }, ic = trickle(pc, C.teacher, b.pid);
		pc.ondatachannel = function (e) { S.dc = e.channel; S.dc.onopen = function () { sState(); if (S.hand) { sd({ t: 'hand', up: true }); handBtn(); } }; S.dc.onmessage = function (m) { var d; try { d = JSON.parse(m.data); } catch (x) { return; } studentData(d); }; };
		pc.ontrack = function (e) {
			var ts = pc.getTransceivers(), vids = ts.filter(function (t) { return t.receiver.track && t.receiver.track.kind === 'video'; });
			if (e.track.kind === 'audio') { S.audio.srcObject = new MediaStream([e.track]); hear(); }
			else if (vids[0] && e.track === vids[0].receiver.track) $('.epe-room-main > video').srcObject = new MediaStream([e.track]);
			else $('.epe-room-spot video').srcObject = new MediaStream([e.track]);
		};
		pc.onconnectionstatechange = function () {
			var st = pc.connectionState, c = $('.epe-room-connect'); if (pc !== S.pc || !c) return;
			if (st === 'connected') { S.was = true; ts0(pc); voiceFirst(pc); c.classList.remove('is-soft'); c.hidden = true; S.tries = 0; clearTimeout(S.timer); clearTimeout(fast.t); pollWait = baseWait(); }
			// short breaks heal by themselves: keep the picture, show a small note, and only connect again after 14 seconds
			if (st === 'disconnected') { c.classList.add('is-soft'); c.hidden = false; c.textContent = 'Weak internet. Please wait...'; setTimeout(function () { if (pc === S.pc && pc.connectionState === 'disconnected') lineBroke(); }, 14000); }
			if (st === 'failed') lineBroke();
		};
		pc.setRemoteDescription({ type: 'offer', sdp: b.sdp }).then(function () {
			me.ready = true; addIce(me);
			var ts = pc.getTransceivers(), v = 0;
			ts.forEach(function (t) {
				var kind = t.receiver.track && t.receiver.track.kind;
				if (kind === 'audio') { t.direction = 'sendrecv'; S.mic = t.sender; if (micTrack) t.sender.replaceTrack(micTrack); }
				else if (kind === 'video') { if (v++ === 0) { t.direction = 'sendrecv'; S.cam = t.sender; if (camTrack) t.sender.replaceTrack(camTrack); } else t.direction = 'recvonly'; }
			});
			return pc.createAnswer();
		}).then(function (a) { return pc.setLocalDescription(a); }).then(function () { return waitIce(pc); }).then(function () {
			ts0(pc); ic.on = true;
			return sendSure(C.teacher, 'answer', { sdp: pc.localDescription.sdp, pid: b.pid });
		}).catch(function (e) { console.warn(e); });
	}
	function ts0(pc) { pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === 'video') capBitrate(s, S.low ? 90000 : 220000, S.low ? 2 : 1, S.low ? 7 : 15); }); }
	function studentData(d) {
		if (d.t === 'ev') { chime(d.k); if (d.k === 'join' || d.k === 'leave') toast(String(d.n || 'A student').slice(0, 60) + (d.k === 'join' ? ' joined' : ' left')); }
		if (d.t === 'chat') addChat(d);
		if (d.t === 'mute') { setMic(false); toast('Your teacher muted you. Tap the mic to speak.'); }
		if (d.t === 'hand' && !d.up) { if (S.hand) toast('Your teacher lowered your hand.'); S.hand = false; handBtn(); }
		if (d.t === 'handn' && S.hand) handBtn(d.n);
		if (d.t === 'spot') {
			var box = $('.epe-room-spot'); box.hidden = !d.name; box.classList.toggle('is-class', !!d.grid); $('.epe-room-name', box).textContent = d.name || '';
			$('.epe-room-onstage').hidden = !d.me;
			S.share = !!d.share; if ('tcam' in d) $('.epe-room-tface').hidden = d.tcam; layout();
		}
		if (d.t === 'rules') { if (d.mic && !S.lock && micTrack && micTrack.enabled && !IS_W) { setMic(false); toast('Your teacher has locked the microphones.'); } S.lock = !!d.mic; S.noChat = !!d.chat;
			if (!!d.react !== !!S.noReact) { S.noReact = !!d.react; var rb = $('[data-b="react"]'); if (rb) rb.classList.toggle('is-locked', S.noReact); if (S.noReact && $('.epe-room-rrow')) reactRow(); toast(S.noReact ? 'Your teacher has turned reactions off.' : 'Reactions are on again.'); } }
		if (d.t === 'talk') { S.lock = false; if (micTrack && micTrack.enabled) toast('Your teacher wants to hear you. Please speak.'); else { toast('Your teacher wants to hear you. Tap the mic and speak.'); var mb = $('[data-b="mic"]'); mb.classList.add('is-ask'); setTimeout(function () { mb.classList.remove('is-ask'); }, 8000); } beep([660, 880]); }
		if (d.t === 'react' && REACT[d.k]) reactShow(d.k, d.from);
		if (d.t === 'turn') turnShow(d.name, !!d.me);
		if (d.t === 'bimg') picPart(d);
		if (d.t === 'bimgx') { B.pic = null; bDirty(); }
		if (d.t === 'end') { ended = true; classOver('Your teacher has ended the class. Thank you!'); }
		if (bApply(d)) return;
		if (d.t === 'drawok') { B.draw = !!d.on; d.quiet || toast(B.draw ? 'Your teacher lets you draw on the board.' : 'Drawing is off.'); toolsState(); bDirty(); }
		if (d.t === 'timer') timerSet(+d.s || 0);
		if (d.t === 'poll' || d.t === 'pollres' || d.t === 'pollend') studentPoll(d);
		if (d.t === 'star') { var ms = $('.epe-room-mystars'); ms.hidden = false; ms.innerHTML = I.star + '<b>' + (+d.n || 1) + '</b>'; if (!d.quiet) beep([660, 880, 1100]); d.quiet || toast('Well done! You got a star from your teacher.'); }
		if (d.t === 'kick') removedBox();
	}
	function outOr(e) { if (e.data && e.data.removed) return removedBox(); classOver(e.message || 'You are not in this class any more.'); }
	/* the teacher removed this student: ask to come back, and go in when the teacher says yes */
	function removedBox() {
		if (removedBox.on) return; removedBox.on = true;
		classOver('Your Teacher Removed You from the Class');
		$('.epe-room-end').innerHTML = '<h3>Your Teacher Removed You from the Class</h3><p>Do you want to come back? Ask your teacher.</p><p lang="ur" dir="rtl">دوبارہ کلاس میں آنے کے لیے نیچے بٹن دبائیں، پھر ٹیچر کی اجازت کا انتظار کریں۔</p><p><button type="button" class="epe-btn epe-btn-big">Ask to Join Again</button></p><p class="epe-room-next" role="status"></p>';
		try { $('.epe-room-end').scrollIntoView({ block: 'center' }); } catch (x) {}
		var b = $('.epe-room-end button'), s = $('.epe-room-end .epe-room-next'), asked = 0;
		function look(ask) {
			return api('ask', { group: C.group, ask: ask ? 1 : 0 }).then(function (j) {
				if (j.in) { clearInterval(t); s.textContent = 'You can join again. Please tap Join class.'; setTimeout(function () { location.reload(); }, 1200); }
				else if (ask) s.textContent = j.live ? 'We asked your teacher. Please wait here.' : 'The class has ended.';
			}).catch(function (e) { if (ask) s.textContent = e.message; });
		}
		b.addEventListener('click', function () { asked = Date.now(); b.disabled = true; b.textContent = 'Waiting for Your Teacher'; look(true); });
		var t = setInterval(function () { if (asked && Date.now() - asked > 45000) { asked = 0; b.disabled = false; b.textContent = 'Ask Again'; } look(false); }, 4000);
	}
	function classOver(msg) {
		ended = true;
		if (S.pc) try { S.pc.close(); } catch (e) {}
		if (local) local.getTracks().forEach(function (t) { t.stop(); });
		liveOff();
		if (S.audio) S.audio.srcObject = null;
		body.innerHTML = IS_G ? '<div class="epe-room-end"><h3>' + esc(msg) + '</h3><p>Thank you for joining Easy Peasy English.</p><p><button type="button" class="epe-btn" onclick="location.reload()">Join Again</button></p><a class="epe-btn" href="' + esc(C.portal) + '">Visit Our Website</a></div>'
			: '<div class="epe-room-end"><h3>' + esc(msg) + '</h3><p>If the class was recorded, you can watch it in your portal soon.</p>' + (/another window/.test(msg) ? '<p><button type="button" class="epe-btn" onclick="location.reload()">Use This Device Instead</button></p>' : '') + '<a class="epe-btn" href="' + esc(C.portal) + '">Back to my portal</a></div>';
	}

	/* ================= BOARD, HIGHLIGHTER, TIMER, QUICK QUESTION, STARS ================= */
	/* Board drawings travel as small messages on the data channel (not as video), so they stay sharp and light.
	   Points are kept from 0 to 1 inside the board area, so every screen size shows the same drawing. */
	var B = { open: false, mode: 'board', items: [], tool: 'pen', color: '#1f1534', hl: '#facc15', draw: IS_T, cur: null, seq: 0, el: null, cv: null, vid: null, raf: 0, pend: [], pt: 0 };
	var COLORS = ['#1f1534', '#682872', '#bc3265', '#1d4ed8', '#15803d'], HLS = ['#facc15', '#4ade80', '#f9a8d4'];
	function bid() { return (IS_T ? 't' : 's' + C.me) + '-' + Date.now().toString(36) + '-' + (++B.seq); }
	function containRect(W, H, w, h) { if (!w || !h) return { x: 0, y: 0, w: W, h: H }; var r = Math.min(W / w, H / h); return { x: (W - w * r) / 2, y: (H - h * r) / 2, w: w * r, h: h * r }; }
	/* where the shared screen (s) and the white board (b) are. "both": next to each other, or one above the other on a tall screen */
	function areas(W, H) {
		var v = B.vid, vw = v && v.videoWidth || 16, vh = v && v.videoHeight || 9, g = 8;
		if (B.mode === 'screen') return { s: containRect(W, H, vw, vh) };
		if (B.mode !== 'both') return { b: containRect(W, H, 16, 9) };
		function put(x, y, w, h, a, b) { var q = containRect(w, h, a, b); q.x += x; q.y += y; return q; }
		var w2 = (W - g) / 2, h2 = (H - g) / 2, side = Math.min(w2 / 16, H / 9) >= Math.min(W / 16, h2 / 9);
		return side ? { s: put(0, 0, w2, H, vw, vh), b: put(w2 + g, 0, w2, H, 16, 9) } : { s: put(0, 0, W, h2, vw, vh), b: put(0, h2 + g, W, h2, 16, 9) };
	}
	function within(a, x, y) { return a && x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h; }
	function drawItem(g, it, a) {
		g.save(); g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip();
		if (it.k === 'text') {
			g.fillStyle = it.c; g.font = '700 ' + Math.max(10, it.s * a.h) + 'px Arial, sans-serif'; g.textBaseline = 'top';
			g.fillText(it.txt, a.x + it.p[0][0] * a.w, a.y + it.p[0][1] * a.h);
		} else {
			g.globalAlpha = it.k === 'hl' ? 0.38 : 1; g.strokeStyle = it.c; g.fillStyle = it.c;
			g.lineWidth = (it.k === 'hl' ? 0.035 : 0.007) * a.h; g.lineCap = 'round'; g.lineJoin = 'round';
			var p = it.p;
			if (p.length === 1) { g.beginPath(); g.arc(a.x + p[0][0] * a.w, a.y + p[0][1] * a.h, g.lineWidth / 2, 0, 7); g.fill(); }
			else { g.beginPath(); g.moveTo(a.x + p[0][0] * a.w, a.y + p[0][1] * a.h); for (var i = 1; i < p.length; i++) g.lineTo(a.x + p[i][0] * a.w, a.y + p[i][1] * a.h); g.stroke(); }
		}
		g.restore();
	}
	function bRender() {
		B.raf = 0; if (!B.cv || !B.el) return;
		var d = window.devicePixelRatio || 1, W = B.el.clientWidth, H = B.el.clientHeight, cv = B.cv;
		if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
		var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
		cv.classList.toggle('is-draw', B.open && B.draw);
		if (!B.open) { if (B.moved && B.vid) { ['position', 'left', 'top', 'width', 'height', 'object-fit', 'border-radius'].forEach(function (k) { B.vid.style.removeProperty(k); }); B.moved = false; } return; }
		var a = areas(W, H), v = B.vid;
		if (v) { var st = v.style, on = B.mode === 'both' && a.s, z = { position: 'absolute', left: on && a.s.x + 'px', top: on && a.s.y + 'px', width: on && a.s.w + 'px', height: on && a.s.h + 'px', 'object-fit': 'contain', 'border-radius': '6px' }; Object.keys(z).forEach(function (k) { on ? st.setProperty(k, z[k], 'important') : st.removeProperty(k); }); B.moved = !!on; }
		if (a.b) { g.fillStyle = '#fff'; g.fillRect(a.b.x, a.b.y, a.b.w, a.b.h); picDraw(g, a.b); }
		B.items.forEach(function (it) { if (a[it.f || 'b']) drawItem(g, it, a[it.f || 'b']); });
	}
	function bDirty() { if (!B.raf) B.raf = requestAnimationFrame(bRender); }
	/* the board inside the recording */
	function recBoard(g, x, y, w, h) {
		var v = B.vid, a = areas(w, h);
		g.fillStyle = '#1c1124'; g.fillRect(x, y, w, h);
		['s', 'b'].forEach(function (k) { if (a[k]) { a[k].x += x; a[k].y += y; } });
		if (a.s && v && v.videoWidth) g.drawImage(v, a.s.x, a.s.y, a.s.w, a.s.h);
		if (a.b) { g.fillStyle = '#fff'; g.fillRect(a.b.x, a.b.y, a.b.w, a.b.h); picDraw(g, a.b); }
		B.items.forEach(function (it) { if (a[it.f || 'b']) drawItem(g, it, a[it.f || 'b']); });
	}
	function bSend(m, except) { if (IS_T) each(function (p, uid) { if (uid !== except) dcSend(p, m); }); else sd(m); }
	function cleanItem(it, by) {
		if (!it || typeof it.id !== 'string' || ['pen', 'hl', 'text'].indexOf(it.k) < 0 || !/^#[0-9a-f]{6}$/i.test(it.c) || !Array.isArray(it.p)) return null;
		if (by && it.id.indexOf('s' + by + '-') !== 0) return null; // a student can only add their own lines
		return { id: it.id.slice(0, 40), f: it.f === 's' ? 's' : 'b', k: it.k, c: it.c, s: Math.min(0.2, +it.s || 0.055), txt: String(it.txt || '').slice(0, 120), p: cleanPts(it.p) };
	}
	function cleanPts(p) { return (Array.isArray(p) ? p : []).slice(0, 500).map(function (q) { return [Math.max(-0.1, Math.min(1.1, +q[0] || 0)), Math.max(-0.1, Math.min(1.1, +q[1] || 0))]; }); }
	function find(id) { for (var i = 0; i < B.items.length; i++) if (B.items[i].id === id) return B.items[i]; return null; }
	/* apply a board message; returns true if it was a board message */
	function bApply(m, by) {
		if (m.t === 'bnew') { var it = cleanItem(m.it, by); if (it && !find(it.id) && B.items.length < 3000) B.items.push(it); }
		else if (m.t === 'bpts') { var x = find(m.id); if (x && (!by || x.id.indexOf('s' + by + '-') === 0) && x.p.length < 5000) x.p = x.p.concat(cleanPts(m.p)); }
		else if (m.t === 'bundo') { B.items = B.items.filter(function (i) { return i.id !== m.id || (by && i.id.indexOf('s' + by + '-') !== 0); }); }
		else if (m.t === 'bclear' && !by) B.items = m.f ? B.items.filter(function (i) { return i.f !== m.f; }) : [];
		else if (m.t === 'board' && !by) { B.open = !!m.open; B.mode = m.mode === 'screen' || m.mode === 'both' ? m.mode : 'board'; boardShown(); }
		else if (m.t === 'bsync' && !by) { B.open = !!m.open; B.mode = m.mode === 'screen' || m.mode === 'both' ? m.mode : 'board'; B.items = (m.items || []).map(function (i) { return cleanItem(i); }).filter(Boolean); boardShown(); }
		else return false;
		bDirty(); return true;
	}
	/* f = on which part (screen or white board) the line was started; it stays there */
	function bPoint(e, f) {
		var r = B.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, l = areas(r.width, r.height);
		if (!f) f = within(l.s, x, y) ? 's' : within(l.b, x, y) ? 'b' : l.s && l.b ? '' : l.s ? 's' : 'b';
		if (!f || !l[f]) return null; var a = l[f], p = [Math.round((x - a.x) / a.w * 10000) / 10000, Math.round((y - a.y) / a.h * 10000) / 10000]; p.f = f; return p;
	}
	/* wipe the marks of one part only */
	function clearPart(f) { if (!B.items.some(function (i) { return i.f === f; })) return; B.items = B.items.filter(function (i) { return i.f !== f; }); bSend({ t: 'bclear', f: f }); bDirty(); }
	function flushPts() { B.pt = 0; if (B.cur && B.pend.length) { bSend({ t: 'bpts', id: B.cur.id, p: B.pend }); B.pend = []; } }
	function bInput() {
		var cv = B.cv;
		cv.addEventListener('pointerdown', function (e) {
			if (!B.open || !B.draw) return;
			var p = bPoint(e); if (!p) return;
			if (B.tool === 'text') { e.preventDefault(); textAt(e, p); return; }
			e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
			var it = { id: bid(), f: p.f, k: B.tool, c: B.tool === 'hl' ? B.hl : B.color, p: [p] };
			B.items.push(it); B.cur = it; B.pend = []; bSend({ t: 'bnew', it: it }); bDirty();
		});
		cv.addEventListener('pointermove', function (e) {
			if (!B.cur) return; var p = bPoint(e, B.cur.f); if (!p) return; var l = B.cur.p[B.cur.p.length - 1];
			if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 0.002) return;
			B.cur.p.push(p); B.pend.push(p); bDirty();
			if (!B.pt) B.pt = setTimeout(flushPts, 60);
		});
		function up() { if (B.cur) { clearTimeout(B.pt); flushPts(); B.cur = null; } }
		cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
		window.addEventListener('resize', bDirty);
	}
	function textAt(e, p) {
		var old = root.querySelector('.epe-room-btext'); if (old) old.remove();
		var r = B.el.getBoundingClientRect(), i = document.createElement('input');
		i.className = 'epe-room-btext'; i.maxLength = 120; i.placeholder = 'Type, then press Enter';
		i.style.left = (e.clientX - r.left) + 'px'; i.style.top = (e.clientY - r.top) + 'px'; i.style.color = B.color;
		B.el.appendChild(i); setTimeout(function () { i.focus(); }, 30); B.cv.addEventListener('pointerup', function () { setTimeout(function () { i.focus(); }, 0); }, { once: true });
		var fin = false;
		function done(keep) {
			if (fin) return; fin = true;
			var t = i.value.trim(); if (i.parentNode) i.parentNode.removeChild(i);
			if (keep && t) { var it = { id: bid(), f: p.f, k: 'text', c: B.color, s: 0.055, txt: t, p: [p] }; B.items.push(it); bSend({ t: 'bnew', it: it }); bDirty(); }
		}
		i.addEventListener('keydown', function (k) { if (k.key === 'Enter') done(true); if (k.key === 'Escape') done(false); });
		i.addEventListener('blur', function () { done(true); });
	}
	function toolsHTML() {
		return '<button type="button" data-bt="pen" title="Pen">' + I.pen + '<span>Pen</span></button>' +
			'<button type="button" data-bt="hl" title="Highlighter">' + I.hl + '<span>Highlight</span></button>' +
			'<button type="button" data-bt="text" title="Text">' + I.text + '<span>Text</span></button>' +
			'<span class="epe-room-sw" data-sw="pen">' + COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Colour"></button>'; }).join('') + '</span>' +
			'<span class="epe-room-sw" data-sw="hl" hidden>' + HLS.map(function (c) { return '<button type="button" data-h="' + c + '" style="background:' + c + '" aria-label="Highlight colour"></button>'; }).join('') + '</span>' +
			'<button type="button" data-bt="undo" title="Undo">' + I.undo + '<span>Undo</span></button>' +
			(IS_T ? '<button type="button" data-bt="pic">' + I.pic + '<span>Picture</span></button><button type="button" data-bt="clear">' + I.trash + '<span>Clear</span></button><span class="epe-room-modes" hidden><button type="button" data-bt="m-screen">' + I.screen + '<span>Screen</span></button><button type="button" data-bt="m-both">' + I.both + '<span>Screen And Board</span></button><button type="button" data-bt="m-board">' + I.board + '<span>Board</span></button></span><button type="button" data-bt="close">' + I.x + '<span>Close</span></button>' : '');
	}
	function toolsState() {
		var bar = root.querySelector('.epe-room-btools'); if (!bar) return;
		bar.querySelectorAll('[data-bt]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-bt') === B.tool); });
		bar.querySelectorAll('[data-c]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-c') === B.color); });
		bar.querySelectorAll('[data-h]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-h') === B.hl); });
		$('[data-sw="pen"]', bar).hidden = B.tool === 'hl'; $('[data-sw="hl"]', bar).hidden = B.tool !== 'hl';
		var pb = $('[data-bt="pic"]', bar); if (pb) pb.querySelector('span').textContent = B.pic ? 'Remove Picture' : 'Picture';
		var m = $('.epe-room-modes', bar);
		if (m) { m.hidden = !T.screen; ['screen', 'both', 'board'].forEach(function (k) { $('[data-bt="m-' + k + '"]', m).classList.toggle('is-on', B.mode === k); }); }
		if (pb) pb.hidden = B.mode === 'screen';
		var hb = $('[data-b="hl"]'); if (hb) hb.classList.toggle('is-on', B.open && B.tool === 'hl');
		bar.hidden = !(B.open && B.draw);
	}
	function toolsBind() {
		root.querySelector('.epe-room-btools').addEventListener('click', function (e) {
			var b = e.target.closest('button'); if (!b) return;
			var k = b.getAttribute('data-bt');
			if (b.hasAttribute('data-c')) { B.color = b.getAttribute('data-c'); if (B.tool === 'hl') B.tool = 'pen'; }
			else if (b.hasAttribute('data-h')) B.hl = b.getAttribute('data-h');
			else if (k === 'pen' || k === 'hl' || k === 'text') B.tool = k;
			else if (k === 'undo') { for (var i = B.items.length - 1; i >= 0; i--) { var it = B.items[i]; if (IS_T ? it.id.charAt(0) === 't' : it.id.indexOf('s' + C.me + '-') === 0) { B.items.splice(i, 1); bSend({ t: 'bundo', id: it.id }); break; } } bDirty(); }
			else if (k === 'clear') { if (B.mode === 'both') { if (confirm('Clear the screen marks and the board?')) { B.items = []; bSend({ t: 'bclear' }); bDirty(); } } else if (B.mode === 'screen') clearPart('s'); else if (confirm('Clear the whole board?')) clearPart('b'); }
			else if (k === 'pic') { if (B.pic) { B.pic = null; bSend({ t: 'bimgx' }); bDirty(); } else pickPic(); }
			else if (k && k.indexOf('m-') === 0) setBoard(true, k.slice(2));
			else if (k === 'close') setBoard(false);
			toolsState();
		});
	}
	/* show / hide the board in this browser */
	function boardShown() {
		if (IS_T) {
			var w = $('.epe-room-boardwrap'); if (w) w.hidden = !B.open;
			if (B.vid) { B.vid.hidden = B.mode === 'board'; B.vid.srcObject = B.mode !== 'board' && T.screen ? new MediaStream([T.screen]) : null; }
			var bb = $('[data-b="board"]'); if (bb) bb.classList.toggle('is-on', B.open && B.mode !== 'screen');
		} else {
			var main = $('.epe-room-main'); if (main) main.classList.toggle('has-board', B.open && B.mode === 'board');
		}
		root.classList.toggle('is-both', B.open && B.mode === 'both');
		toolsState(); bDirty(); layout(); setTimeout(bDirty, 250);
	}
	/* the Highlighter button: marks directly on the shared screen, no white board needed */
	function highlighter() {
		if (B.open) { if (B.tool === 'hl' && B.mode === 'screen') return setBoard(false); B.tool = B.tool === 'hl' ? 'pen' : 'hl'; toolsState(); return; }
		B.tool = 'hl';
		if (T.screen) return setBoard(true, 'screen');
		if (navigator.mediaDevices.getDisplayMedia) { T.wantHl = true; toast('Choose the screen or tab you want to highlight.'); startScreen(); }
		else { setBoard(true, 'board'); toast('A phone cannot share its screen. Use Picture to highlight on a picture.'); }
	}
	function setBoard(open, mode) {
		B.open = open; B.mode = T.screen ? mode || 'screen' : 'board';
		if (!open) B.items = B.items; // drawings stay until "Clear", so the board can be opened again
		bSend({ t: 'board', open: B.open, mode: B.mode }); boardShown();
	}
	function boardSetup(el, vid) {
		B.el = el; B.vid = vid;
		B.cv = document.createElement('canvas'); B.cv.className = 'epe-room-bcanvas'; el.appendChild(B.cv);
		var bar = document.createElement('div'); bar.className = 'epe-room-btools'; bar.hidden = true; bar.innerHTML = toolsHTML();
		if (IS_T) el.parentNode.insertBefore(bar, el); else el.appendChild(bar);
		if (vid) { vid.addEventListener('loadedmetadata', bDirty); vid.addEventListener('resize', bDirty); }
		bInput(); toolsBind(); toolsState(); bDirty();
	}

	/* ----- timer ----- */
	var TM = { end: 0, iv: 0 };
	function timerSet(secs) {
		clearInterval(TM.iv); var pill = $('.epe-room-timer'); if (!pill) return;
		if (!secs) { TM.end = 0; pill.hidden = true; return; }
		TM.end = Date.now() + secs * 1000; pill.hidden = false; pill.classList.remove('is-up');
		function tick() {
			var s = Math.max(0, Math.round((TM.end - Date.now()) / 1000));
			pill.textContent = 'Timer ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
			if (!s) { clearInterval(TM.iv); pill.textContent = 'Time is up!'; pill.classList.add('is-up'); TM.end = 0; setTimeout(function () { if (!TM.end) pill.hidden = true; }, 8000); }
		}
		tick(); TM.iv = setInterval(tick, 500);
	}
	function timerLeft() { return TM.end ? Math.max(0, Math.round((TM.end - Date.now()) / 1000)) : 0; }

	/* ----- quick question (teacher asks, students tap an answer) ----- */
	var Q = null;
	function pollForm() {
		var pop = $('.epe-room-pop');
		pop.innerHTML = '<h4>Quick Question</h4><input class="epe-room-pq" maxlength="160" placeholder="Question, e.g. Which word is a verb?" aria-label="Question">' +
			'<div class="epe-room-pre"><button type="button" data-pre="Yes|No">Yes / No</button><button type="button" data-pre="True|False">True / False</button><button type="button" data-pre="A|B|C|D">A B C D</button></div>' +
			[0, 1, 2, 3].map(function (i) { return '<input class="epe-room-po" maxlength="60" placeholder="Answer ' + (i + 1) + (i > 1 ? ' (optional)' : '') + '" aria-label="Answer ' + (i + 1) + '">'; }).join('') +
			'<div class="epe-room-poprow"><button type="button" class="epe-room-go" data-p="ask">Ask The Class</button><button type="button" data-p="x">Cancel</button></div>';
		pop.hidden = false;
	}
	function pollPop(e) {
		var b = e.target.closest('button'); if (!b) return; var pop = $('.epe-room-pop');
		if (b.hasAttribute('data-pre')) { var v = b.getAttribute('data-pre').split('|'); pop.querySelectorAll('.epe-room-po').forEach(function (i, n) { i.value = v[n] || ''; }); }
		var p = b.getAttribute('data-p');
		if (p === 'x') { pop.hidden = true; }
		if (p === 'ask') {
			var q = $('.epe-room-pq', pop).value.trim(), o = [].map.call(pop.querySelectorAll('.epe-room-po'), function (i) { return i.value.trim(); }).filter(Boolean);
			if (o.length < 2) { toast('Write at least 2 answers.'); return; }
			Q = { id: 'q' + Date.now().toString(36), q: q || 'Choose your answer', o: o, votes: {} };
			each(function (pp) { dcSend(pp, { t: 'poll', id: Q.id, q: Q.q, o: Q.o }); });
			pollResults();
		}
		if (p === 'show' && Q) each(function (pp) { dcSend(pp, { t: 'pollres', id: Q.id, n: pollCounts() }); });
		if (p === 'end') { Q = null; each(function (pp) { dcSend(pp, { t: 'pollend' }); }); pop.hidden = true; }
		if (p === 'timer') { var s = +b.getAttribute('data-s'); timerSet(s); each(function (pp) { dcSend(pp, { t: 'timer', s: s }); }); pop.hidden = true; }
	}
	function pollCounts() { var n = Q.o.map(function () { return 0; }); Object.keys(Q.votes).forEach(function (k) { n[Q.votes[k]]++; }); return n; }
	function pollResults() {
		var pop = $('.epe-room-pop'); if (!Q) return; var n = pollCounts(), tot = Object.keys(Q.votes).length || 1;
		pop.innerHTML = '<h4>' + esc(Q.q) + '</h4>' + Q.o.map(function (o, i) {
			var who = Object.keys(Q.votes).filter(function (k) { return Q.votes[k] === i; }).map(function (k) { return T.peers[k] ? T.peers[k].name : ''; }).join(', ');
			return '<div class="epe-room-pres"><b>' + esc(o) + '</b> <span>' + n[i] + '</span><i style="width:' + Math.round(n[i] / tot * 100) + '%"></i><small>' + esc(who) + '</small></div>';
		}).join('') + '<p class="epe-room-pnote">' + Object.keys(Q.votes).length + ' of ' + classKids().length + ' answered</p>' +
			'<div class="epe-room-poprow"><button type="button" class="epe-room-go" data-p="show">Show Results To Class</button><button type="button" data-p="end">Close Question</button></div>';
		pop.hidden = false;
	}
	function studentPoll(d) {
		var card = $('.epe-room-qcard'); if (!card) return;
		if (d.t === 'pollend') { card.hidden = true; S.poll = null; return; }
		if (d.t === 'poll') {
			S.poll = d.id;
			card.innerHTML = '<h4>' + esc(d.q) + '</h4><div class="epe-room-qopts">' + (d.o || []).slice(0, 4).map(function (o, i) { return '<button type="button" data-v="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="epe-room-qnote">Tap your answer.</p><button type="button" class="epe-room-qhide" data-hide="1">Hide</button>';
			card.hidden = false;
		}
		if (d.t === 'pollres' && d.id === S.poll) {
			var tot = (d.n || []).reduce(function (a, b) { return a + b; }, 0) || 1;
			card.querySelectorAll('[data-v]').forEach(function (b, i) { b.setAttribute('data-n', (d.n[i] || 0)); b.style.setProperty('--w', Math.round((d.n[i] || 0) / tot * 100) + '%'); b.classList.add('has-res'); });
			$('.epe-room-qnote', card).textContent = 'Results from the class.'; card.hidden = false;
		}
	}

	/* ----- 1.11.0: Meet-style layout. The room fills the window; people sit in square tiles; a shared screen or the board gets the big space ----- */
	var home = null;
	function liveOn() {
		wake(true);
		if (root.classList.contains('is-live')) return;
		home = document.createComment('epe-room'); root.parentNode.insertBefore(home, root); document.body.appendChild(root); // out of any box that could clip it
		root.classList.add('is-live'); document.documentElement.classList.add('epe-room-open');
		window.addEventListener('resize', layout); setTimeout(layout, 60);
	}
	function liveOff() {
		wake(false);
		root.classList.remove('is-live', 'is-present', 'is-board', 'is-both'); document.documentElement.classList.remove('epe-room-open');
		window.removeEventListener('resize', layout);
		if (home && home.parentNode) { home.parentNode.insertBefore(root, home); home.remove(); home = null; }
	}
	function fitSquares(box, n) {
		var W = box.clientWidth, H = box.clientHeight, gap = 10, best = { c: 1, s: 0 };
		for (var c = 1; c <= Math.max(1, n); c++) { var r = Math.ceil(n / c), sq = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r); if (sq > best.s) best = { c: c, s: sq }; }
		best.s = Math.max(90, Math.floor(best.s)); return best;
	}
	function layout() {
		if (!root.classList.contains('is-live')) return;
		var ba = $('.epe-room-bar'); if (ba) { var rr = $('.epe-room-rrow'); root.style.setProperty('--bar', (ba.offsetHeight + 16 + (rr ? rr.offsetHeight + 8 : 0)) + 'px'); } // on a phone the buttons take two lines; the windows open above them
		var present = IS_T ? !!(T.screen || B.open) : !!(S.share || B.open), box, n, f;
		root.classList.toggle('is-present', present); root.classList.toggle('is-board', !!B.open);
		if (IS_T) { box = $('.epe-room-stage'); n = 1 + root.querySelectorAll('.epe-room-tile').length; }
		else { box = $('.epe-room-main'); if (box) box.classList.toggle('is-grid', !present); var sp = $('.epe-room-spot'); n = (IS_W ? 1 : 2) + (sp && !sp.hidden ? 1 : 0); }
		if (IS_T && box && present) { // everybody on the side at the same time: smaller squares and more rows instead of scrolling
			var small = root.clientWidth < 760, H = box.clientHeight || 400, max = small ? 104 : Math.max(200, Math.min(360, root.clientWidth * .24)), cnt = B.open ? n : n - 1, top = small ? 100 : 190, b1 = { c: 1, s: 0 }, sg = small ? 4 : 8;
			for (var c = 1; c <= 4; c++) { var ro = Math.ceil(Math.max(1, cnt) / c), sq = Math.min(top, (max - sg * (c - 1)) / c, (H - sg * (ro - 1)) / ro); if (sq > b1.s + 1) b1 = { c: c, s: sq }; }
			b1.s = Math.max(40, Math.floor(b1.s)); root.style.setProperty('--sc', b1.c); root.style.setProperty('--ss', b1.s + 'px'); root.style.setProperty('--sw', (b1.c * b1.s + sg * (b1.c - 1)) + 'px'); root.classList.toggle('is-tiny', b1.s < 120);
		}
		if (!box || present) return; root.classList.remove('is-tiny');
		f = fitSquares(box, n); box.style.setProperty('--sq', f.s + 'px'); box.style.setProperty('--cols', f.c);
	}

	/* ================= 1.17.0 ================= */
	/* the phone's screen must not go dark in a class: that would cut the camera and the voice */
	var WL = { on: false, l: null };
	function wake(on) {
		WL.on = on;
		if (!on) { if (WL.l) WL.l.release().catch(function () {}); WL.l = null; return; }
		if (!navigator.wakeLock || document.hidden) return;
		navigator.wakeLock.request('screen').then(function (l) { if (!WL.on) { l.release(); return; } WL.l = l; }).catch(function () {});
	}
	document.addEventListener('visibilitychange', function () { if (!document.hidden && WL.on) wake(true); });

	function clock(ms) { var x = Math.floor(ms / 1000), h = Math.floor(x / 3600); return (h ? h + ':' : '') + (h ? ('0' + Math.floor(x / 60) % 60).slice(-2) : Math.floor(x / 60)) + ':' + ('0' + x % 60).slice(-2); }
	/* class sounds: join goes up, leave goes down, a raised hand is a double tone. Everybody hears them, like in a meeting */
	var CHIME = { join: [523, 784], leave: [659, 440], hand: [988, 988, 1319] }, chimeAt = {};
	function soundsOn() { try { return localStorage.getItem('epeSounds') !== 'off'; } catch (e) { return chime.off !== true; } }
	function chime(k) {
		if (!CHIME[k] || !soundsOn()) return;
		if (Date.now() - (chimeAt[k] || 0) < 1200) return; chimeAt[k] = Date.now(); // ten children at once: one sound, not ten
		beep(CHIME[k], .16);
	}
	/* teacher: play it and pass it on to the other children (the visit of the school is not announced to them) */
	function tell(k, p, uid) { chime(k); if (!p.watch) each(function (o, id) { if (String(id) !== String(uid)) dcSend(o, { t: 'ev', k: k, n: p.name.replace(/ \(Guest\)$/, '') }); }); }
	function beep(list, vol) {
		try {
			var ac = T.ac || beep.ac || (beep.ac = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state !== 'running') { ac.resume(); }
			list.forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .13; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .07, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .22); });
		} catch (e) {}
	}
	/* who is speaking: a green line around the child */
	function talking() {
		each(function (p, uid) {
			if (!p.an) return; var d = p.anb || (p.anb = new Uint8Array(512)), m = 0; p.an.getByteTimeDomainData(d);
			for (var i = 0; i < d.length; i += 2) m = Math.max(m, Math.abs(d[i] - 128));
			if (m > 9 && p.mic) p.spoke = Date.now();
			var el = $('[data-u="' + uid + '"]'); if (el) el.classList.toggle('is-talking', Date.now() - (p.spoke || 0) < 900);
		});
	}
	/* reactions */
	var REACT = { thumb: 'Good', heart: 'Love It', clap: 'Well Done', smile: 'Funny', star: 'Great', yes: 'Yes', no: 'No', ask: 'Help Me' };
	/* a row above the buttons; it stays open, so several can be sent */
	function reactRow() {
		var o = $('.epe-room-rrow'); if (o) { o.remove(); $('[data-b="react"]').classList.remove('is-on'); layout(); return; }
		o = document.createElement('div'); o.className = 'epe-room-rrow'; o.innerHTML = Object.keys(REACT).map(function (k) { return '<button type="button" class="is-' + k + '" data-k="' + k + '">' + I[k] + '<span>' + REACT[k] + '</span></button>'; }).join('');
		o.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) reactSend(b.getAttribute('data-k')); });
		$('.epe-room-bar').parentNode.insertBefore(o, $('.epe-room-bar')); $('[data-b="react"]').classList.add('is-on'); layout();
	}
	/* student: the hand button says what the next tap does, and your own picture shows your number */
	function handBtn(n) {
		var b = $('[data-b="hand"]'), f = $('.epe-room-self'); if (!b) return; b.classList.toggle('is-on', S.hand); b.querySelector('span').textContent = S.hand ? 'Lower hand' : 'Raise hand'; b.setAttribute('aria-pressed', S.hand ? 'true' : 'false');
		var c = f && f.querySelector('.epe-room-myhand'); if (c) c.remove();
		if (S.hand && f) { c = document.createElement('b'); c.className = 'epe-room-myhand'; c.innerHTML = I.hand + (n ? '<i>' + (+n) + '</i>' : ''); f.appendChild(c); }
	}
	function reactShow(k, from) {
		var e = document.createElement('div'); e.className = 'epe-room-react is-' + k; e.style.left = (12 + Math.random() * 60) + '%'; e.innerHTML = I[k] + '<span>' + esc(from) + '</span>';
		root.appendChild(e); setTimeout(function () { e.remove(); }, 3600);
	}
	function reactSend(k) { if (IS_T) { reactShow(k, C.myName); each(function (p) { dcSend(p, { t: 'react', k: k, from: C.myName }); }); } else if (!sd({ t: 'react', k: k })) toast('Not sent. Please try again in a moment.'); }
	/* whose turn: nobody comes twice before everybody had a turn */
	function pickStudent() {
		var here = classKids(); if (!here.length) { toast('No student is in the class yet.'); return; }
		T.bag = T.bag.filter(function (k) { return here.indexOf(k) >= 0; });
		if (!T.bag.length) T.bag = here.slice();
		var k = T.bag.splice(Math.floor(Math.random() * T.bag.length), 1)[0], n = T.peers[k].name.replace(/ \(Guest\)$/, '');
		turnShow(n, false); each(function (p, uid) { dcSend(p, { t: 'turn', name: n, me: uid === +k }); });
	}
	function turnShow(name, me) {
		var b = $('.epe-room-turn'); if (!b) return; b.innerHTML = I.star + '<b>' + (me ? 'It Is Your Turn!' : esc(name) + ', Your Turn!') + '</b>'; b.hidden = false; b.classList.toggle('is-me', me);
		if (me || IS_T) beep([660, 880, 1100]); clearTimeout(turnShow.t); turnShow.t = setTimeout(function () { b.hidden = true; }, 6000);
	}
	/* the More window */
	function morePop() { var m = $('.epe-room-more'); if (!m.hidden && m.getAttribute('data-v') === 'more') { m.hidden = true; return; } moreHTML(); }
	function moreHTML() {
		var m = $('.epe-room-more'); m.setAttribute('data-v', 'more');
		m.innerHTML = (IS_T ? '<h4>Class Tools</h4><div class="epe-room-pre"><button type="button" data-m="pick">' + I.star + 'Pick A Student</button><button type="button" data-m="pic">' + I.pic + 'Show A Picture</button></div>' +
				(Object.keys(T.out).length ? '<h4>Removed Students</h4><div class="epe-room-pre">' + Object.keys(T.out).map(function (k) { return '<button type="button" data-m="back" data-k="' + k + '">' + I.out + 'Let ' + esc(T.out[k]) + ' Back In</button>'; }).join('') + '</div>' : '') +
				'<h4>Class Rules</h4><div class="epe-room-pre"><button type="button" data-m="lmic" class="' + (T.rules.mic ? 'is-on' : '') + '">' + I.micOff + (T.rules.mic ? 'Unlock Microphones' : 'Lock Microphones') + '</button><button type="button" data-m="lchat" class="' + (T.rules.chat ? 'is-on' : '') + '">' + I.chat + (T.rules.chat ? 'Open Chat' : 'Close Chat') + '</button><button type="button" data-m="lreact" class="' + (T.rules.react ? 'is-on' : '') + '">' + I.smile + (T.rules.react ? 'Turn Reactions On' : 'Turn Reactions Off') + '</button></div>' : '') +
			(IS_W ? '' : '<h4>Camera And Microphone</h4><div class="epe-room-devs"></div>') + '<h4>Class Sounds</h4><div class="epe-room-pre"><button type="button" data-m="snd" class="' + (soundsOn() ? 'is-on' : '') + '">' + (soundsOn() ? 'Sounds Are On' : 'Sounds Are Off') + '</button></div><div class="epe-room-poprow"><button type="button" data-m="x">Close</button></div>';
		m.hidden = false; $('.epe-room-chat').hidden = true; if ($('.epe-room-pop')) $('.epe-room-pop').hidden = true; if (!IS_W) devices();
	}
	function devices() {
		var box = $('.epe-room-devs'); if (!box || !navigator.mediaDevices.enumerateDevices) return;
		navigator.mediaDevices.enumerateDevices().then(function (l) {
			function sel(kind, label, tr) {
				var o = l.filter(function (d) { return d.kind === kind && d.deviceId; }); if (o.length < 2) return '';
				var now = tr && tr.getSettings ? tr.getSettings().deviceId : '';
				return '<label>' + label + '<select data-dev="' + kind + '">' + o.map(function (d, i) { return '<option value="' + esc(d.deviceId) + '"' + (d.deviceId === now ? ' selected' : '') + '>' + esc(d.label || label + ' ' + (i + 1)) + '</option>'; }).join('') + '</select></label>';
			}
			var cams = l.filter(function (d) { return d.kind === 'videoinput'; }).length, phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
			box.innerHTML = (cams > 1 && phone ? '<button type="button" data-m="flip">' + I.flip + 'Turn The Camera Around</button>' : sel('videoinput', 'Camera', camTrack)) + sel('audioinput', 'Microphone', micTrack) || '<p>This device has one camera and one microphone.</p>';
		}).catch(function () {});
	}
	function moreSetup() {
		var m = $('.epe-room-more');
		m.addEventListener('click', function (e) {
			var b = e.target.closest('[data-m]'); if (!b) return; var k = b.getAttribute('data-m');
			if (k === 'htalk') { var u = +b.getAttribute('data-k'); dcSend(T.peers[u], { t: 'talk' }); toast('Asked ' + (T.peers[u] ? T.peers[u].name : 'the student') + ' to speak.'); handDown(u); return; }
			if (k === 'hdown') { handDown(+b.getAttribute('data-k')); return; }
			if (k === 'hall') { hands().forEach(function (x) { handDown(+x); }); return; }
			if (k === 'back') letIn(b.getAttribute('data-k'));
			if (k === 'pick') pickStudent();
			if (k === 'pic') pickPic();
			if (k === 'flip') { reCam({ deviceId: undefined, facingMode: root.classList.contains('is-back') ? 'user' : 'environment' }).catch(function () { barState(); toast('The camera could not be opened.'); }); }
			if (k === 'snd') { var on = !soundsOn(); chime.off = !on; try { localStorage.setItem('epeSounds', on ? 'on' : 'off'); } catch (e) {} if (on) { chimeAt.join = 0; chime('join'); } moreHTML(); return; }
			if (k === 'lmic' || k === 'lchat' || k === 'lreact') {
				var f = { lmic: 'mic', lchat: 'chat', lreact: 'react' }[k]; T.rules[f] = !T.rules[f]; each(function (p) { dcSend(p, { t: 'rules', mic: T.rules.mic, chat: T.rules.chat, react: T.rules.react }); });
				toast(f === 'react' ? (T.rules.react ? 'Reactions are off for students. You can still send them.' : 'Students can send reactions again.') : f === 'mic' ? (T.rules.mic ? 'Microphones are locked. Use "Ask to speak" on a student.' : 'Students can use their microphones.') : (T.rules.chat ? 'The chat is closed for students.' : 'The chat is open.')); moreHTML(); return;
			}
			m.hidden = true;
		});
		m.addEventListener('change', function (e) {
			var k = e.target.getAttribute('data-dev'); if (!k) return;
			(k === 'videoinput' ? reCam({ deviceId: { exact: e.target.value } }) : reMic(e.target.value)).then(function () { toast('Changed.'); }).catch(function () { barState(); toast('This device could not be opened.'); });
		});
	}
	/* a picture on the board: works from a phone too, where the screen cannot be shared. It goes from browser to browser and is not saved. */
	function pickPic() {
		var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.className = 'epe-room-file'; i.hidden = true; root.appendChild(i);
		i.addEventListener('change', function () { var f = i.files[0]; i.remove(); if (f) loadPic(f); }); i.click();
	}
	function loadPic(f) {
		var u = URL.createObjectURL(f), im = new Image();
		im.onerror = function () { URL.revokeObjectURL(u); toast('This picture could not be opened. Please use a JPG or PNG picture.'); };
		im.onload = function () {
			var r = Math.min(1, 1280 / im.width, 1280 / im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
			var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
			var q = .72, d = c.toDataURL('image/jpeg', q); while (d.length > 330000 && q > .3) { q -= .12; d = c.toDataURL('image/jpeg', q); }
			var out = new Image(); out.onload = function () { B.pic = { im: out, d: d, id: Date.now().toString(36) }; setBoard(true, T.screen ? 'both' : 'board'); each(sendPic); }; out.src = d;
		};
		im.src = u;
	}
	function sendPic(p) { var d = B.pic.d, n = Math.ceil(d.length / 12000); for (var i = 0; i < n; i++) dcSend(p, { t: 'bimg', id: B.pic.id, i: i, n: n, d: d.slice(i * 12000, (i + 1) * 12000) }); }
	var PP = {};
	function picPart(m) {
		if (m.i === 0) PP = { id: m.id, d: [] }; if (PP.id !== m.id || m.n > 60) return; PP.d.push(String(m.d));
		if (PP.d.length !== m.n) return; var d = PP.d.join(''); PP = {}; if (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d)) return;
		var im = new Image(); im.onload = function () { B.pic = { im: im }; bDirty(); }; im.src = d;
	}
	function picDraw(g, a) { if (!B.pic) return; var b = containRect(a.w, a.h, B.pic.im.width, B.pic.im.height); g.drawImage(B.pic.im, a.x + b.x, a.y + b.y, b.w, b.h); }
	/* class report for the teacher: who came and for how long */
	function logIn(uid, p) { if (p.watch) return; var x = T.log[uid] || (T.log[uid] = { name: p.name, ms: 0, at: 0 }); x.name = p.name; if (!x.at) x.at = Date.now(); }
	function logOut(uid) { var x = T.log[uid]; if (!x) return; if (x.at) { x.ms += Date.now() - x.at; x.at = 0; } var p = T.peers[uid]; if (p && p.stars) x.stars = p.stars; }
	function report() {
		var here = Object.keys(T.log).filter(function (k) { return !(T.memo[k] && T.memo[k].watch); }), rows = here.map(function (k) { var x = T.log[k]; return { n: x.name, m: Math.max(1, Math.round(x.ms / 60000)), s: x.stars || 0 }; });
		var away = Object.keys(C.students).filter(function (k) { return !T.log[k]; }).map(function (k) { return C.students[k]; });
		var ti = ($('.epe-room-title') || {}).textContent || '', len = Math.max(1, Math.round((Date.now() - T.began) / 60000));
		var text = 'Easy Peasy English Class Report\n' + ti + '\n' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + len + ' min\n\nPresent (' + rows.length + '):\n' + (rows.map(function (r) { return '- ' + r.n + ', ' + r.m + ' min' + (r.s ? ', ' + r.s + (r.s > 1 ? ' stars' : ' star') : ''); }).join('\n') || '-') + (away.length ? '\n\nNot in class (' + away.length + '):\n' + away.map(function (n) { return '- ' + n; }).join('\n') : '');
		return { rows: rows, away: away, len: len, text: text, guests: rows.some(function (r) { return / \(Guest\)$/.test(r.n); }) };
	}
	function reportHTML(r) {
		return '<div class="epe-room-report"><h4>Class Report &middot; ' + r.len + ' min</h4>' + (r.rows.length ? '<table><tr><th>Student</th><th>Time In Class</th><th>Stars</th></tr>' + r.rows.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + x.m + ' min</td><td>' + x.s + '</td></tr>'; }).join('') + '</table>' : '<p>No student joined.</p>') +
			(r.away.length ? '<p><b>Not in class:</b> ' + esc(r.away.join(', ')) + '</p>' : '') + (r.guests ? '<p>Students marked (Guest) used the class link. Please mark their attendance in My Classes.</p>' : '') + '<button type="button" class="epe-btn epe-btn-small epe-room-copy">Copy Report</button></div>';
	}
	function copyText(t, b) {
		function ok() { b.textContent = 'Copied'; }
		function old() { var x = document.createElement('textarea'); x.value = t; root.appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) {} x.remove(); }
		if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok).catch(old); else old();
	}

	/* ----- full screen ----- */
	function fullScreen() {
		var d = document, el = root;
		if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
		var f = el.requestFullscreen || el.webkitRequestFullscreen;
		if (f) f.call(el); else toast('Turn your phone sideways for a bigger picture.');
	}

	/* ---------- chat (teacher passes every message on to all students) ---------- */
	var chatLog = [];
	function chatHTML() { return '<div class="epe-room-chat" hidden><div class="epe-room-chead"><b>Chat</b><button type="button" class="epe-room-cx" aria-label="Close chat">' + I.x + '</button></div><div class="epe-room-msgs"></div><form><input maxlength="500" placeholder="Write a message" aria-label="Message"><button class="epe-btn epe-btn-small">Send</button></form></div>'; }
	function toggleChat() {
		var c = $('.epe-room-chat'); c.hidden = !c.hidden; $('[data-b="chat"]').classList.remove('has-new');
		if (!c.hidden) { if ($('.epe-room-more')) $('.epe-room-more').hidden = true; $('input', c).focus(); }
		if (!toggleChat.bound) {
			toggleChat.bound = true;
			$('.epe-room-cx', c).addEventListener('click', toggleChat);
			$('form', c).addEventListener('submit', function (e) {
				e.preventDefault(); var i = $('input', c), t = i.value.trim(); if (!t) return;
				if (!IS_T) { if (S.noChat && !IS_W) { toast('Your teacher has closed the chat for now.'); return; } if (!sd({ t: 'chat', text: t })) { toast('Not sent. Please try again in a moment.'); return; } }
				i.value = '';
				if (IS_T) { var m = { t: 'chat', from: C.myName + ' (teacher)', text: t }; addChat(m); each(function (p) { dcSend(p, m); }); }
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
