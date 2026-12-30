/*
 * Easy Peasy Social: turns slides into a video (MP4, H.264 and AAC) inside the browser. Nothing is sent to another company.
 * EPSOReel.make(post, site, voice, progress) > File      EPSOReel.play(canvas, post, site, voice) > stop()
 * voice is an AudioBuffer or null.
 */
(function () {
	'use strict';
	var SIZE = { reel: 'story', video: 'wide' }, WH = { story: [1080, 1920], wide: [1920, 1080] };
	function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
	function words(t) { return String(t || '').split(/\s+/).filter(Boolean).length; }

	/* When each slide starts and ends. With a voice the slides follow it, by the marks made while recording or by the length of the words. */
	function plan(p, voice) {
		var s = p.slides, len = s.map(function (x) {
			var read = words(x.tag) * 0.2 + (words(x.headline) + words(x.sub) + words((x.points || []).join(' '))) * 0.32 + 1.1;
			return Math.max(2.6, Math.min(9, read));
		});
		if (voice) {
			var marks = p.times || [];
			if (marks.length === s.length - 1) len = s.map(function (x, i) { return Math.max(0.6, (i < marks.length ? marks[i] : voice.duration + 0.5) - (i ? marks[i - 1] : 0)); });
			else {
				var w = s.map(function (x) { return Math.max(3, words(x.say || x.headline + ' ' + x.sub + ' ' + (x.points || []).join(' '))); }), sum = w.reduce(function (a, b) { return a + b; }, 0);
				len = w.map(function (x) { return x / sum * (voice.duration + 0.5); });
			}
		}
		var t = 0, scenes = s.map(function (x, i) {
			var a = t, d = len[i], n = x.style === 'bold' || x.style === 'quote' ? 0 : (x.points || []).filter(Boolean).length, first = Math.min(0.8, d * 0.22), gap = n > 1 ? Math.min(1.9, (d * 0.62 - first) / (n - 1)) : 0;
			t += d;
			return { a: a, d: d, rows: Array.from({ length: n }, function (_, k) { return first + k * Math.max(0.2, gap); }) };
		});
		return { scenes: scenes, total: t };
	}

	function painter(p, site, tl, talk) {
		var size = SIZE[p.kind], W = WH[size][0], H = WH[size][1], held = {};
		function layers(i) {
			Object.keys(held).forEach(function (k) { if (k < i - 1 || k > i + 1) delete held[k]; });
			return held[i] || (held[i] = EPSOCard.layers(p.slides[i], site, size));
		}
		function whole(c, i, x) { layers(i).forEach(function (l) { c.drawImage(l, x, 0); }); }
		function caption(c, text, part) {
			var w = String(text).split(/\s+/).filter(Boolean), per = size === 'wide' ? 9 : 5, at = Math.min(w.length - 1, Math.floor(part * w.length)), k = Math.floor(at / per) * per, line = w.slice(k, k + per).join(' ');
			if (!line) return;
			var fs = size === 'wide' ? 44 : 50; c.font = '800 ' + fs + 'px "EPSO Body"';
			while (c.measureText(line).width > W - 200 && fs > 24) { fs -= 2; c.font = '800 ' + fs + 'px "EPSO Body"'; }
			var tw = c.measureText(line).width, y = size === 'wide' ? H - 165 : H - 530;
			c.fillStyle = 'rgba(46,18,52,.88)'; c.beginPath(); c.roundRect(W / 2 - tw / 2 - 34, y - fs * 0.95, tw + 68, fs * 1.9, 26); c.fill();
			c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(line, W / 2, y + 2); c.textAlign = 'left';
		}
		return { W: W, H: H, frame: function (c, t) {
			var i = tl.scenes.length - 1; while (i > 0 && t < tl.scenes[i].a) i--;
			var s = tl.scenes[i], lt = t - s.a, L = layers(i), x = i ? (1 - ease(lt / 0.45)) * W : 0;
			c.globalAlpha = 1;
			if (x > 0.5) whole(c, i - 1, x - W);
			c.drawImage(L[0], x, 0);
			var e = i ? ease((lt - 0.12) / 0.5) : 1;
			c.globalAlpha = e; c.drawImage(L[1], x, (1 - e) * 60);
			s.rows.forEach(function (r, k) { var q = ease((lt - r) / 0.4); if (q > 0 && L[k + 2]) { c.globalAlpha = q; c.drawImage(L[k + 2], x - (1 - q) * 90, 0); } });
			c.globalAlpha = 1;
			if (talk && p.slides[i].say) caption(c, p.slides[i].say, lt / s.d);
			c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, H - 12, W, 12);
			c.fillStyle = p.slides[i].color === 'pink' ? '#682872' : '#bc3265'; c.fillRect(0, H - 12, W * Math.min(1, t / tl.total), 12);
		} };
	}

	/* The sound: her voice, plus a soft tune that is made here note by note, so there is no music licence to worry about. */
	function sound(p, tl, voice) {
		var R = 48000, a = new OfflineAudioContext(2, Math.ceil(tl.total * R), R), seed = p.seed || p.id || 7;
		function tone(type, f, t, d, g) {
			if (t >= tl.total) return;
			var o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = f; o.connect(v); v.connect(a.destination);
			v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.02);
		}
		if (p.tune !== false) {
			var g = voice ? 0.035 : 0.16, beat = 0.27 + (seed % 4) * 0.02, key = [0, 2, -3, 5][seed % 4], sets = [[0, 9, 5, 7], [0, 7, 9, 5], [0, 5, 9, 7]], roots = sets[seed % 3], minor = { 9: 1 }, order = [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 3, 1, 2, 3, 2]][seed % 2];
			for (var t = 0, n = 0; t < tl.total - 0.3; t += beat, n++) {
				var root = roots[Math.floor(n / 8) % 4], ch = [0, minor[root] ? 3 : 4, 7, 12], hz = function (x) { return 261.63 * Math.pow(2, (x + key) / 12); };
				tone('triangle', hz(root + ch[order[n % 8]]), t, 0.7, g);
				if (n % 8 === 0) tone('sine', hz(root - 12), t, beat * 7, g * 1.1);
				if (n % 8 === 4) tone('sine', hz(root - 5), t, beat * 3, g * 0.6);
			}
		}
		tl.scenes.forEach(function (s, i) { s.rows.forEach(function (r, k) { tone('sine', p.slides[i].style === 'compare' && !k ? 330 : 880, s.a + r, 0.16, voice ? 0.03 : 0.09); }); });
		if (voice) { var b = a.createBufferSource(); b.buffer = voice; b.connect(a.destination); b.start(0); }
		return a.startRendering();
	}

	function make(p, site, voice, progress) {
		if (!window.VideoEncoder || !window.AudioContext) return Promise.reject(new Error('This browser cannot make videos. Open the studio in Google Chrome on a computer or an Android phone.'));
		var tl = plan(p, voice), lib, fps = p.kind === 'video' ? 24 : 30;
		return EPSOCard.fonts().then(function () { return import(EPSO.assets + 'vendor/encoder.js'); }).then(async function (m) {
			lib = m;
			var paint = painter(p, site, tl, !!voice), cv = document.createElement('canvas'); cv.width = paint.W; cv.height = paint.H;
			var rate = p.kind === 'video' ? 2e6 : 5e6;
			if (!await lib.canEncodeVideo('avc', { width: paint.W, height: paint.H, bitrate: rate })) throw new Error('This browser cannot make MP4 videos. Open the studio in Google Chrome on a computer.');
			if (!await lib.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 128000 })) await lib.addAac();
			var audio = await sound(p, tl, voice);
			var out = new lib.Output({ format: new lib.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new lib.BufferTarget() });
			var vs = new lib.CanvasSource(cv, { codec: 'avc', bitrate: rate, keyFrameInterval: 2 }), as = new lib.AudioBufferSource({ codec: 'aac', bitrate: 128000 });
			out.addVideoTrack(vs, { frameRate: fps }); out.addAudioTrack(as);
			await out.start();
			var c = cv.getContext('2d', { alpha: false }), n = Math.ceil(tl.total * fps), said = Date.now();
			var sent = as.add(audio);
			for (var i = 0; i < n; i++) {
				paint.frame(c, i / fps);
				await vs.add(i / fps, 1 / fps);
				if (Date.now() - said > 400) { said = Date.now(); if (progress) progress(i / n); await new Promise(function (ok) { setTimeout(ok); }); }
			}
			await sent; await out.finalize();
			return new File([out.target.buffer], (p.kind === 'video' ? 'video-' : 'reel-') + Date.now() + '.mp4', { type: 'video/mp4' });
		});
	}

	function play(cv, p, site, voice) {
		var tl = plan(p, voice), on = true, ctx = new AudioContext(), src;
		Promise.all([EPSOCard.fonts(), sound(p, tl, voice)]).then(function (r) {
			if (!on) return;
			var paint = painter(p, site, tl, !!voice), c; cv.width = paint.W; cv.height = paint.H; c = cv.getContext('2d');
			src = ctx.createBufferSource(); src.buffer = r[1]; src.connect(ctx.destination);
			var t0 = ctx.currentTime + 0.1; src.start(t0);
			(function step() { if (!on) return; var t = Math.max(0, ctx.currentTime - t0); paint.frame(c, Math.min(t, tl.total - 0.01)); if (t < tl.total) requestAnimationFrame(step); else stop(); })();
		});
		function stop() { if (!on) return; on = false; try { src && src.stop(); } catch (e) { /* not started */ } ctx.close(); if (stop.done) stop.done(); }
		return stop;
	}
	function still(cv, p, site, i) { return EPSOCard.fonts().then(function () { var L = EPSOCard.layers(p.slides[i], site, SIZE[p.kind]), c = cv.getContext('2d'); cv.width = L[0].width; cv.height = L[0].height; L.forEach(function (l) { c.drawImage(l, 0, 0); }); }); }

	/* Any recording > small mono WAV, which every browser and WordPress can use. */
	function wav(blob) {
		var ctx = new AudioContext();
		return blob.arrayBuffer().then(function (b) { return ctx.decodeAudioData(b); }).then(function (a) {
			var R = 24000, off = new OfflineAudioContext(1, Math.ceil(a.duration * R), R), s = off.createBufferSource(); s.buffer = a; s.connect(off.destination); s.start(); ctx.close();
			return off.startRendering();
		}).then(function (a) {
			var d = a.getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), i, peak = 0;
			for (i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
			var gain = peak > 0.02 ? Math.min(4, 0.9 / peak) : 1;
			function str(o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); }
			str(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
			v.setUint32(24, a.sampleRate, true); v.setUint32(28, a.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, d.length * 2, true);
			for (i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * gain)) * 32767, true);
			return new File([v.buffer], 'voice-' + Date.now() + '.wav', { type: 'audio/wav' });
		});
	}
	function voice(url) {
		var ctx = new AudioContext();
		return fetch(url).then(function (r) { if (!r.ok) throw new Error('The voice file could not be opened.'); return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); }).finally(function () { ctx.close(); });
	}
	window.EPSOReel = { plan: plan, make: make, play: play, still: still, wav: wav, voice: voice };
})();
