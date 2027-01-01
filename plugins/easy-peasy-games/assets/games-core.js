/* Easy Peasy Games — shared player shell. Engines register in EPG.engines[type] = function (game, items, data) {}. */
(function () {
	'use strict';
	var EPG = window.EPG = window.EPG || {};
	EPG.engines = EPG.engines || {};

	function el(tag, cls, text) {
		var e = document.createElement(tag);
		if (cls) e.className = cls;
		if (text != null) e.textContent = text;
		return e;
	}
	/* Drawn line icons (no emoji). */
	var ICONS = {
		sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
		mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
		full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
		play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
		replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
		check: '<path d="M4 12l5 5L20 6"/>',
		x: '<path d="M6 6l12 12M18 6 6 18"/>',
		next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
		bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
		skip: '<path d="M5 5v14l10-7z"/><path d="M19 5v14"/>',
		undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
		flag: '<path d="M5 21V4h12l-2 4 2 4H5"/>',
		shuffle: '<path d="M3 6h4l10 12h4M3 18h4l3-3.6M14 9.6 17 6h4M18 3l3 3-3 3M18 15l3 3-3 3"/>',
		trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 14v4M8 21h8"/>',
		clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>',
		heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor"/>',
		spin: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>',
		mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
		crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
		stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
		image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>'
	};
	function svg(name, size) {
		var w = document.createElement('span');
		w.className = 'ezg-i ezg-i-' + name;
		w.setAttribute('aria-hidden', 'true');
		w.innerHTML = '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (ICONS[name] || '') + '</svg>';
		return w;
	}
	EPG.svg = svg;
	/* Set a label with an optional icon: "@check Check" puts the check icon before the word. */
	function label(e, text) {
		var m = /^@(\w+)\s?(.*)$/.exec(text == null ? '' : String(text));
		e.textContent = m ? m[2] : (text == null ? '' : String(text));
		if (m) e.insertBefore(svg(m[1]), e.firstChild);
		return e;
	}
	EPG.label = label;
	function btn(cls, text, fn) {
		var b = el('button', 'ezg-btn ' + (cls || ''));
		label(b, text);
		b.type = 'button';
		if (fn) b.addEventListener('click', fn);
		return b;
	}
	EPG.el = el;
	EPG.btn = btn;
	EPG.shuffle = function (a) {
		a = a.slice();
		for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
		return a;
	};
	/* Shuffle, but never give back the same order when that is possible. */
	EPG.mix = function (a) {
		if (a.length < 2) return a.slice();
		var s, n = 0;
		do { s = EPG.shuffle(a); n++; } while (n < 20 && s.every(function (x, i) { return x === a[i]; }));
		return s;
	};
	EPG.pick = function (a, n) { return EPG.shuffle(a).slice(0, n); };
	/* A side of a pair: text, { img: url }, { img, t } (picture with its word) or { snd, t } (a phonics sound). */
	var audioEl = null;
	EPG.play = function (url) {
		if (!url) return;
		try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
		try { if (audioEl) audioEl.pause(); audioEl = new Audio(url); var pr = audioEl.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { /* ignore */ }
	};
	EPG.side = function (s, cls) {
		var w = el('span', 'ezg-side' + (cls ? ' ' + cls : ''));
		if (s && typeof s === 'object' && s.snd) {
			w.classList.add('ezg-has-snd');
			var sb = el('span', 'ezg-snd'); sb.setAttribute('role', 'button'); sb.tabIndex = 0; sb.setAttribute('aria-label', 'Listen to the sound ' + (s.t || ''));
			sb.appendChild(svg('sound', 20));
			var go = function (e) { e.preventDefault(); e.stopPropagation(); EPG.play(s.snd); sb.classList.remove('ezg-playing'); void sb.offsetWidth; sb.classList.add('ezg-playing'); };
			sb.addEventListener('click', go);
			sb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
			w.appendChild(sb);
			if (s.t && !s.nw) w.appendChild(el('span', 'ezg-snd-t', s.t));
		} else if (s && typeof s === 'object' && s.img) {
			var i = el('img'); i.src = s.img; i.alt = s.t || ''; i.loading = 'lazy'; i.draggable = false;
			w.appendChild(i); w.classList.add('ezg-has-img');
			if (s.t && !s.nw) { w.classList.add('ezg-has-word'); w.appendChild(el('span', 'ezg-word', s.t)); }
			else if (s.t) w.classList.add('ezg-pic-only');
		} else {
			w.textContent = s == null ? '' : String(s);
		}
		return w;
	};
	/* A prompt side: a sound plays by itself when it is shown. */
	EPG.sideAuto = function (s, cls) {
		var w = EPG.side(s, cls);
		if (s && typeof s === 'object' && s.snd) setTimeout(function () { if (document.body.contains(w)) EPG.play(s.snd); }, 300);
		return w;
	};
	EPG.key = function (s) { return s && typeof s === 'object' ? (s.t ? String(s.t).toLowerCase() : 'img:' + s.img) : String(s).trim().toLowerCase(); };
	EPG.isImg = function (s) { return !!(s && typeof s === 'object' && s.img); };
	EPG.norm = function (s) { return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim(); };

	/* Sounds (made in the browser, no files) */
	var ac = null;
	function muted() { try { return localStorage.getItem('epg_mute') === '1'; } catch (e) { return false; } }
	function tone(freqs, dur, type) {
		if (muted()) return;
		try {
			ac = ac || new (window.AudioContext || window.webkitAudioContext)();
			var t = ac.currentTime;
			freqs.forEach(function (f, i) {
				var o = ac.createOscillator(), g = ac.createGain();
				o.type = type || 'sine'; o.frequency.value = f;
				g.gain.setValueAtTime(0.0001, t + i * dur);
				g.gain.exponentialRampToValueAtTime(0.14, t + i * dur + 0.02);
				g.gain.exponentialRampToValueAtTime(0.0001, t + (i + 1) * dur);
				o.connect(g); g.connect(ac.destination);
				o.start(t + i * dur); o.stop(t + (i + 1) * dur + 0.05);
			});
		} catch (e) { /* no sound */ }
	}
	EPG.sound = {
		ok: function () { tone([660, 880], 0.09); },
		bad: function () { tone([240, 180], 0.12, 'square'); },
		win: function () { tone([523, 659, 784, 1047], 0.12); },
		pop: function () { tone([880], 0.05, 'triangle'); },
		flip: function () { tone([520], 0.04, 'triangle'); }
	};
	EPG.speak = function (text) {
		if (!('speechSynthesis' in window) || !text) return;
		try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(text)); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
	};
	EPG.shake = function (e) { e.classList.remove('ezg-shake'); void e.offsetWidth; e.classList.add('ezg-shake'); };
	EPG.flash = function (e, cls) { e.classList.add(cls); setTimeout(function () { e.classList.remove(cls); }, 600); };


	/* A speaking item can be a plain prompt or { q: prompt, st: [starters], w: [useful words], ur: 'Urdu meaning' } (1.6.3). */
	EPG.lq = function (s) { return s && typeof s === 'object' && s.q !== undefined ? s.q : s; };

	/* Sentence starters made from the question itself, when the game gives none. */
	function autoStarters(q) {
		q = String(q || '').trim(); var l = q.toLowerCase();
		if (/^would you rather\b/.test(l)) return ['I would rather ... than ... because ...', 'For me, ... is better because ...'];
		if (/^(do|does|did) you\b/.test(l)) return ['Yes, I do. I ... because ...', 'No, I don\'t. I prefer ... because ...'];
		if (/^(are|were) you\b/.test(l)) return ['Yes, I am. I ...', 'No, I\'m not. I ...'];
		if (/^have you( ever)?\b/.test(l)) return ['Yes, I have. Once, I ...', 'No, I haven\'t, but I would like to ...'];
		if (/^(can|could) you\b/.test(l)) return ['Yes, I can. I ...', 'Not really, but I can ...'];
		if (/^would you\b/.test(l)) return ['Yes, I would, because ...', 'No, I wouldn\'t, because ...'];
		if (/favou?rite/.test(l)) return ['My favourite ... is ... because ...', 'I really like ... because ...'];
		if (/^why\b/.test(l)) return ['I think it is because ...', 'The main reason is ...'];
		if (/^how (often|much|many|long)\b/.test(l)) return ['I usually ...', 'About ..., I think.'];
		if (/^how\b/.test(l)) return ['First, I ... Then, I ...', 'I usually ...'];
		if (/^(what|which)\b/.test(l)) return ['I think ...', 'For me, it is ... because ...'];
		if (/^(where|when|who)\b/.test(l)) return ['It is ...', 'Usually, ...'];
		if (/^(describe|tell|talk|explain|say)\b/.test(l)) return ['I would like to talk about ...', 'First, ... Then, ... Finally, ...'];
		if (/\?$/.test(q)) return ['In my opinion, ...', 'I think ... because ...'];
		return ['I want to talk about ...', 'I think ... because ...'];
	}
	var MORE = { reason: ['Why do you think so?', 'Can you give one reason?'], example: ['Can you give an example?', 'When did this happen to you?'], more: ['What else can you say?', 'How did you feel?', 'What about your family or friends?'] };

	/* ---------- Speak and check: the player answers out loud (or types), sees the words and the fixed English ---------- */
	EPG.speakPanel = function (g) {
		var d = g.d, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		var box = el('div', 'ezg-speak'), rec = null, on = false, base = '', item = null, t0 = 0, spokenSec = 0, done = 0;
		var q = el('div', 'ezg-speak-q');
		/* Help: the problems people have when they speak */
		var helpRow = el('div', 'ezg-help-row');
		var helpOut = el('div', 'ezg-help-out'); helpOut.hidden = true;
		var bStart = btn('ezg-btn-light ezg-help-b', '@bulb Help Me Start');
		var bWords = btn('ezg-btn-light ezg-help-b', '@flag Useful Words');
		var bUrdu = btn('ezg-btn-light ezg-help-b', 'Urdu Meaning');
		var bPlan = btn('ezg-btn-light ezg-help-b', '@check Answer Plan');
		var bThink = btn('ezg-btn-light ezg-help-b', '@clock Think Time');
		[bStart, bWords, bUrdu, bPlan, bThink].forEach(function (x) { helpRow.appendChild(x); });
		var timer = el('div', 'ezg-talk-timer'); timer.hidden = true;
		var mic = btn('ezg-btn-main ezg-speak-mic', '@mic Speak Your Answer');
		var ta = el('textarea', 'ezg-speak-text'); ta.rows = 3;
		ta.placeholder = SR ? 'Press the microphone and speak in English. Your words appear here. You can also type.' : 'Type your answer in English here.';
		var note = el('p', 'ezg-speak-note', SR ? '' : 'This browser cannot listen. Please type your answer, or open the game in Google Chrome to speak.');
		var check = btn('ezg-btn-big', '@check Check My English');
		var res = el('div', 'ezg-speak-res');
		/* Record and listen to yourself (stays on this phone, never uploaded) */
		var MR = window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
		var recRow = el('div', 'ezg-row ezg-rec-row'), recB = btn('ezg-btn-light', '@mic Record My Voice'), playB = btn('ezg-btn-light', '@play Listen to Myself');
		var recNote = el('p', 'ezg-speak-note', 'Your recording stays on this device. It is not sent anywhere.');
		var mr = null, chunks = [], audio = null, recOn = false; playB.hidden = true;
		if (MR) { recRow.appendChild(recB); recRow.appendChild(playB); }
		var row = el('div', 'ezg-row');
		if (SR) row.appendChild(mic);
		row.appendChild(check);
		var count = el('p', 'ezg-speak-count'); count.hidden = true;
		box.appendChild(q); box.appendChild(helpRow); box.appendChild(helpOut); box.appendChild(timer); box.appendChild(ta);
		if (!SR) box.appendChild(note);
		box.appendChild(row);
		if (MR) { box.appendChild(recRow); recNote.hidden = true; box.appendChild(recNote); }
		box.appendChild(res); box.appendChild(count);

		function help(kind) {
			var s = item && typeof item === 'object' ? item : {}, pq = EPG.lq(item), h = el('div', 'ezg-help-card ezg-help-' + kind);
			helpOut.innerHTML = '';
			if (kind === 'start') {
				h.appendChild(el('b', '', 'Start your answer like this:'));
				var ul = el('ul'); ((s.st && s.st.length) ? s.st : autoStarters(typeof pq === 'string' ? pq : '')).forEach(function (x) {
					var li = el('li'), say = btn('ezg-chip', x, function () { ta.value = x.replace(/\s*\.\.\.\s*$/, ' ').replace(/\.\.\./g, '...'); ta.focus(); });
					li.appendChild(say); ul.appendChild(li);
				});
				h.appendChild(ul); h.appendChild(el('p', 'ezg-speak-note', 'Tap a starter to put it in the box, then finish it in your own words.'));
			} else if (kind === 'words') {
				h.appendChild(el('b', '', 'Words you can use:'));
				var w = (s.w && s.w.length) ? s.w : ['because', 'for example', 'usually', 'I think', 'I feel', 'also', 'but', 'so', 'then', 'finally'];
				var wl = el('div', 'ezg-chips'); w.forEach(function (x) { wl.appendChild(btn('ezg-chip', x, function () { EPG.speak(x); })); });
				h.appendChild(wl); h.appendChild(el('p', 'ezg-speak-note', 'Tap a word to hear it.'));
			} else if (kind === 'urdu') {
				if (s.ur) { var u = el('p', 'ezg-ur', s.ur); u.setAttribute('lang', 'ur'); u.setAttribute('dir', 'rtl'); h.appendChild(u); }
				else { var u2 = el('p', 'ezg-ur', 'سوال کو آہستہ پڑھیں۔ مشکل لفظ پر Useful Words دیکھیں، پھر Help Me Start سے جملہ شروع کریں۔'); u2.setAttribute('lang', 'ur'); u2.setAttribute('dir', 'rtl'); h.appendChild(u2); }
			} else if (kind === 'plan') {
				h.appendChild(el('b', '', 'A good answer has 3 parts:'));
				var ol = el('ol');
				['Answer: say your answer in a full sentence.', 'Reason: say why. Use "because".', 'Example: give one example. Use "for example".'].forEach(function (x) { ol.appendChild(el('li', '', x)); });
				h.appendChild(ol); h.appendChild(el('p', 'ezg-speak-note', 'Try to speak for 30 seconds, about 30 words.'));
			}
			helpOut.appendChild(h); helpOut.hidden = false;
		}
		bStart.addEventListener('click', function () { help('start'); });
		bWords.addEventListener('click', function () { help('words'); });
		bUrdu.addEventListener('click', function () { help('urdu'); });
		bPlan.addEventListener('click', function () { help('plan'); });
		/* Think Time: 15 seconds to plan in English, then speak */
		var tIv = null;
		function clearT() { if (tIv) { clearInterval(tIv); tIv = null; } timer.hidden = true; timer.classList.remove('ezg-go'); }
		bThink.addEventListener('click', function () {
			clearT(); var left = 15; timer.hidden = false;
			timer.textContent = 'Think in English: ' + left + ' seconds. Plan your answer, reason and example.';
			tIv = setInterval(function () {
				left--; if (left > 0) { timer.textContent = 'Think in English: ' + left + ' seconds. Plan your answer, reason and example.'; return; }
				clearInterval(tIv); tIv = null; EPG.sound.win(); timer.classList.add('ezg-go');
				timer.textContent = SR ? 'Now speak! Press "Speak Your Answer".' : 'Now speak your answer out loud, then type it.';
				if (SR) EPG.shake(mic);
			}, 1000);
			g.timers && g.timers.push(tIv);
		});
		function stop() { if (on && t0) spokenSec += (Date.now() - t0) / 1000; t0 = 0; on = false; label(mic, '@mic Speak Your Answer'); mic.classList.remove('ezg-live'); if (rec) { try { rec.stop(); } catch (e) { /* ignore */ } } }
		if (SR) mic.addEventListener('click', function () {
			if (on) return stop();
			clearT();
			if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
			rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true;
			base = ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '';
			rec.onresult = function (e) {
				var fin = '', tmp = '';
				for (var k = 0; k < e.results.length; k++) { if (e.results[k].isFinal) fin += e.results[k][0].transcript; else tmp += e.results[k][0].transcript; }
				ta.value = (base + fin + tmp).replace(/\s+/g, ' ');
			};
			rec.onerror = function (e) {
				if (e.error === 'not-allowed' || e.error === 'service-not-allowed') res.textContent = 'Please allow the microphone for this website, then try again.';
				else if (e.error === 'no-speech') res.textContent = 'I did not hear anything. Speak a little louder, then try again.';
				stop();
			};
			rec.onend = function () { if (on) stop(); };
			try { rec.start(); on = true; t0 = Date.now(); label(mic, '@stop Stop'); mic.classList.add('ezg-live'); res.textContent = ''; } catch (e) { stop(); }
		});
		if (MR) {
			recB.addEventListener('click', function () {
				if (recOn) { try { mr.stop(); } catch (e) { /* ignore */ } return; }
				navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
					chunks = []; mr = new MediaRecorder(st);
					mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
					mr.onstop = function () {
						recOn = false; label(recB, '@mic Record Again'); recB.classList.remove('ezg-live');
						st.getTracks().forEach(function (t) { t.stop(); });
						if (audio && audio.src) try { URL.revokeObjectURL(audio.src); } catch (e) { /* ignore */ }
						audio = new Audio(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })));
						playB.hidden = false;
					};
					mr.start(); recOn = true; recNote.hidden = false; label(recB, '@stop Stop Recording'); recB.classList.add('ezg-live');
				}).catch(function () { recNote.hidden = false; recNote.textContent = 'Please allow the microphone for this website to record your voice.'; });
			});
			playB.addEventListener('click', function () { if (audio) { try { audio.currentTime = 0; audio.play(); } catch (e) { /* ignore */ } } });
		}
		/* Checks the answer has the 3 parts, and asks one question to make it longer */
		function plan(text) {
			var l = ' ' + text.toLowerCase() + ' ', words = text.split(/\s+/).filter(Boolean).length;
			var sent = text.split(/[.!?]+/).filter(function (x) { return x.trim().split(/\s+/).length >= 3; }).length || (words >= 6 ? 1 : 0);
			var parts = [
				['Full answer (8 words or more)', words >= 8],
				['Reason (because, so, that is why)', /\b(because|so|since|that's why|that is why|the reason)\b/.test(l)],
				['Example (for example, for instance, like)', /\b(for example|for instance|such as|like when|once|last (week|year|month|time))\b/.test(l)],
				['Two or more sentences', sent >= 2]
			];
			var w = el('div', 'ezg-plan-check');
			parts.forEach(function (p) { var r = el('div', 'ezg-plan-i ' + (p[1] ? 'is-ok' : 'is-no')); r.appendChild(svg(p[1] ? 'check' : 'x', 16)); r.appendChild(document.createTextNode(' ' + p[0])); w.appendChild(r); });
			var miss = !parts[1][1] ? MORE.reason : !parts[2][1] ? MORE.example : (words < 30 ? MORE.more : null);
			if (miss) {
				var m = miss[Math.floor(Math.random() * miss.length)];
				var sm = el('div', 'ezg-say-more'); sm.appendChild(el('b', '', 'Say More: ')); sm.appendChild(document.createTextNode(m));
				w.appendChild(sm);
			}
			var sec = Math.round(spokenSec);
			if (sec >= 5) w.appendChild(el('p', 'ezg-speak-note', 'You spoke for ' + sec + ' seconds, about ' + Math.round(words / sec * 60) + ' words a minute.'));
			var again = btn('ezg-btn-light', '@replay Try Again Better', function () { ta.value = ''; res.innerHTML = ''; spokenSec = 0; help('start'); ta.focus(); });
			var r2 = el('div', 'ezg-row'); r2.appendChild(again); w.appendChild(r2);
			if (words >= 8) { done++; count.hidden = false; count.textContent = 'Answers spoken: ' + done; }
			return w;
		}
		check.addEventListener('click', function () {
			stop(); clearT();
			var text = ta.value.trim();
			if (!text) { res.textContent = 'Please speak or type your answer first.'; return; }
			if (!d.rest || !d.nonce) { res.innerHTML = ''; res.appendChild(plan(text)); res.appendChild(el('p', 'ezg-speak-note', 'Log in to check your grammar too.')); return; }
			check.disabled = true; res.textContent = 'Checking…';
			fetch(d.rest + 'check', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': d.nonce }, body: JSON.stringify({ text: text }) })
				.then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
				.then(function (r) { check.disabled = false; if (!r.ok) { res.textContent = (r.j && r.j.message) || 'Please try again.'; return; } show(r.j); })
				.catch(function () { check.disabled = false; res.innerHTML = ''; res.appendChild(plan(text)); res.appendChild(el('p', 'ezg-speak-note', 'No internet connection, so the grammar was not checked.')); });
		});
		function show(j) {
			res.innerHTML = '';
			var t = j.text, ms = (j.matches || []).slice().sort(function (a, b) { return a.o - b.o; });
			var head = el('div', 'ezg-speak-head ' + (ms.length ? 'has-fix' : 'is-good'));
			head.textContent = ms.length ? (ms.length === 1 ? '1 thing to fix' : ms.length + ' things to fix') : 'Great English! No mistakes found.';
			res.appendChild(head);
			var said = el('div', 'ezg-speak-line'), fixed = el('div', 'ezg-speak-line ezg-speak-fixed'), pos = 0;
			said.appendChild(el('span', 'ezg-speak-lab', 'You said: '));
			fixed.appendChild(el('span', 'ezg-speak-lab', 'Better: '));
			ms.forEach(function (m) {
				if (m.o < pos) return;
				said.appendChild(document.createTextNode(t.slice(pos, m.o)));
				fixed.appendChild(document.createTextNode(t.slice(pos, m.o)));
				said.appendChild(el('del', '', t.substr(m.o, m.l)));
				fixed.appendChild(el('ins', '', m.fix || t.substr(m.o, m.l)));
				pos = m.o + m.l;
			});
			said.appendChild(document.createTextNode(t.slice(pos)));
			fixed.appendChild(document.createTextNode(t.slice(pos)));
			res.appendChild(said);
			if (ms.length) {
				res.appendChild(fixed);
				var ul = el('ul', 'ezg-speak-tips');
				ms.forEach(function (m) { ul.appendChild(el('li', '', (m.fix ? '"' + t.substr(m.o, m.l) + '" → "' + m.fix + '": ' : '') + m.msg)); });
				res.appendChild(ul);
				var say = btn('ezg-btn-light', '@sound Listen to the Better Sentence', function () { EPG.speak(fixed.textContent.replace(/^Better:\s*/, '')); });
				res.appendChild(say);
				res.appendChild(el('p', 'ezg-speak-note', 'Now say the better sentence out loud twice.'));
			}
			res.appendChild(plan(t));
			g.spoken = (g.spoken || 0) + t.split(/\s+/).filter(Boolean).length;
		}
		box.ask = function (it) {
			stop(); clearT(); ta.value = ''; res.innerHTML = ''; helpOut.innerHTML = ''; helpOut.hidden = true; spokenSec = 0;
			item = it === '' ? null : it;
			var pq = EPG.lq(item);
			q.textContent = ''; q.hidden = true;
			bUrdu.hidden = !(item && typeof item === 'object' && item.ur);
			if (playB) playB.hidden = true;
			if (MR) label(recB, '@mic Record My Voice');
			box.hidden = false;
			return pq;
		};
		box.stop = function () { stop(); clearT(); if (recOn && mr) try { mr.stop(); } catch (e) { /* ignore */ } };
		box.hidden = true;
		g.onStop = box.stop;
		return box;
	};

	function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

	function Game(root, data) {
		this.root = root; this.d = data; this.timers = [];
		root.classList.add('ezg-type-' + data.type);
		root.innerHTML = '';
		var head = el('div', 'ezg-head');
		head.appendChild(el('div', 'ezg-title', data.title));
		var stats = el('div', 'ezg-stats');
		this.progEl = el('span', 'ezg-stat ezg-prog'); this.progEl.hidden = true;
		this.scoreEl = el('span', 'ezg-stat ezg-score'); this.scoreEl.hidden = true;
		this.timeEl = el('span', 'ezg-stat ezg-time'); this.timeEl.hidden = true;
		this.livesEl = el('span', 'ezg-stat ezg-lives'); this.livesEl.hidden = true;
		var self = this;
		var mute = btn('ezg-icon-btn', muted() ? '@mute' : '@sound', function () {
			var m = !muted(); try { localStorage.setItem('epg_mute', m ? '1' : '0'); } catch (e) { /* ignore */ }
			label(mute, m ? '@mute' : '@sound');
		});
		mute.setAttribute('aria-label', 'Sound on or off');
		var fs = btn('ezg-icon-btn', '@full', function () {
			var w = root.closest('.ezg-wrap') || root;
			if (document.fullscreenElement) document.exitFullscreen(); else if (w.requestFullscreen) w.requestFullscreen().catch(function () {});
		});
		fs.setAttribute('aria-label', 'Full screen');
		[this.progEl, this.scoreEl, this.livesEl, this.timeEl, mute, fs].forEach(function (x) { stats.appendChild(x); });
		head.appendChild(stats);
		this.stage = el('div', 'ezg-stage');
		root.appendChild(head); root.appendChild(this.stage);
		this.intro();
	}
	Game.prototype = {
		later: function (fn, ms) { var t = setTimeout(fn, ms); this.timers.push(['t', t]); return t; },
		every: function (fn, ms) { var t = setInterval(fn, ms); this.timers.push(['i', t]); return t; },
		stop: function () {
			this.timers.forEach(function (t) { if (t[0] === 't') clearTimeout(t[1]); else clearInterval(t[1]); });
			this.timers = [];
			if (this.onStop) { try { this.onStop(); } catch (e) { /* ignore */ } this.onStop = null; }
		},
		intro: function () {
			var self = this, d = this.d, s = this.stage;
			s.innerHTML = '';
			var box = el('div', 'ezg-intro');
			if (d.cover) {
				var cv = el('div', 'ezg-intro-cover');
				cv.style.backgroundImage = 'url("' + String(d.cover).replace(/["\\]/g, '') + '")';
				box.appendChild(cv);
				box.classList.add('ezg-has-cover');
			} else {
				var ic = el('div', 'ezg-intro-icon'); ic.innerHTML = d.icon || ''; box.appendChild(ic);
			}
			box.appendChild(el('h3', 'ezg-intro-title', d.title));
			box.appendChild(el('div', 'ezg-intro-type', d.label));
			var how = el('div', 'ezg-how');
			how.appendChild(el('div', 'ezg-how-h', 'How to Play'));
			how.appendChild(el('p', 'ezg-intro-how', d.how));
			if (d.how_ur) { var u = el('p', 'ezg-how-ur', d.how_ur); u.setAttribute('dir', 'rtl'); u.setAttribute('lang', 'ur'); how.appendChild(u); }
			box.appendChild(how);
			var lv = d.levels || [{ n: (d.items || []).length, open: true, items: d.items }];
			if (d.signup) {
				box.appendChild(this.levelCards(lv));
				box.appendChild(this.signupBox());
				if (lv.length > 1) box.appendChild(this.premiumBox());
			} else if (lv.length === 1 && lv[0].open) {
				var best = this.best(0);
				if (best && d.scored) box.appendChild(el('p', 'ezg-intro-best', 'Your best: ' + best.text));
				box.appendChild(btn('ezg-btn-main ezg-btn-big', '@play Start', function () { self.start(0); }));
			} else {
				box.appendChild(this.levelCards(lv));
				if (lv.some(function (x) { return !x.open; })) box.appendChild(this.premiumBox());
			}
			s.appendChild(box);
		},
		/* One card per level: open levels start the game, locked ones are blurred with a lock. */
		levelCards: function (lv, from) {
			var self = this, d = this.d, wrap = el('div', 'ezg-levels');
			from = from || 0;
			lv.forEach(function (L, j) {
				var i = j + from;
				var c = el(L.open ? 'button' : 'div', 'ezg-level' + (L.open ? ' is-open' : ' is-locked'));
				if (L.open) { c.type = 'button'; c.addEventListener('click', function () { self.start(i); }); }
				var inner = el('div', 'ezg-level-in');
				inner.appendChild(el('div', 'ezg-level-n', 'Level ' + (i + 1)));
				inner.appendChild(el('div', 'ezg-level-sub', L.n + ' ' + (d.word || 'items')));
				var best = L.open ? self.best(i) : null;
				if (best && d.scored) inner.appendChild(label(el('div', 'ezg-level-best'), '@trophy ' + best.text));
				c.appendChild(inner);
				if (L.open) {
					c.appendChild(label(el('span', 'ezg-level-go'), '@play Play'));
				} else {
					var free = d.signup && i === 0, lock = el('div', 'ezg-level-lock');
					lock.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
					lock.appendChild(el('span', '', free ? 'Free after sign-up' : 'Unlock with a course'));
					c.appendChild(lock);
					if (!free) {
						c.classList.add('is-premium');
						lock.innerHTML = '';
						var cr = el('span', 'ezg-level-crown'); cr.appendChild(svg('crown', 22)); lock.appendChild(cr);
						lock.appendChild(el('b', '', 'Premium'));
						lock.appendChild(el('small', '', 'Level ' + (i + 1) + ' · Unlock with a course'));
						c.setAttribute('role', 'button'); c.tabIndex = 0;
						var go = function () { var pb = self.root.querySelector('.ezg-prem'); if (pb) { pb.scrollIntoView({ behavior: 'smooth', block: 'center' }); pb.classList.remove('ezg-prem-pulse'); void pb.offsetWidth; pb.classList.add('ezg-prem-pulse'); } };
						c.addEventListener('click', go);
						c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
					}
					c.setAttribute('aria-label', 'Level ' + (i + 1) + ' is locked');
				}
				wrap.appendChild(c);
			});
			return wrap;
		},
		/* Premium levels: what course students get, with Enroll Now and Book a Trial Class (1.6.3). */
		premiumBox: function (after) {
			var d = this.d, p = d.premium || {}, lv = d.levels || [], b = el('div', 'ezg-prem');
			b.appendChild(el('span', 'ezg-prem-glass-dot'));
			var locked = lv.filter(function (x, i) { return !x.open && !(d.signup && i === 0); });
			var n = locked.reduce(function (a, x) { return a + (x.n || 0); }, 0), w = d.word || 'items';
			var top = el('div', 'ezg-prem-top');
			top.appendChild(label(el('span', 'ezg-prem-tag'), '@crown Premium Levels'));
			b.appendChild(top);
			b.appendChild(el('div', 'ezg-prem-h', after ? 'Great Job! Ready for the Next Level?' : 'Unlock Every Level'));
			var DEF = 'More levels are for our course students. Join an Easy Peasy English course to open every level.';
			b.appendChild(el('p', 'ezg-prem-p', n ? n + ' more ' + w + ' are waiting in ' + locked.length + (locked.length === 1 ? ' premium level' : ' premium levels') + '. ' + (p.msg && p.msg !== DEF ? p.msg : 'Join an Easy Peasy English course to open every level.') : (p.msg || DEF)));
			var ul = el('ul', 'ezg-prem-list');
			['Every level of every English game', 'Live online classes with a teacher', 'Small groups of up to 10 students', 'Lessons and homework in your Learning Portal'].forEach(function (t) {
				var li = el('li'); li.appendChild(svg('check', 16)); li.appendChild(document.createTextNode(' ' + t)); ul.appendChild(li);
			});
			b.appendChild(ul);
			var ur = el('p', 'ezg-how-ur ezg-prem-ur', 'باقی لیولز ہمارے کورس کے طلبہ کے لیے ہیں۔ تمام لیولز کھولنے کے لیے Easy Peasy English کا کورس جوائن کریں۔');
			ur.setAttribute('dir', 'rtl'); ur.setAttribute('lang', 'ur'); b.appendChild(ur);
			var row = el('div', 'ezg-prem-row');
			if (p.url) { var a = el('a', 'ezg-btn ezg-prem-go', 'Enroll Now'); a.href = p.url; row.appendChild(a); }
			if (p.trial) { var t2 = el('a', 'ezg-btn ezg-prem-trial', 'Book a Trial Class'); t2.href = p.trial; t2.target = '_blank'; t2.rel = 'noopener'; row.appendChild(t2); }
			b.appendChild(row);
			if (p.login) { var lg = el('p', 'ezg-prem-login'); lg.appendChild(document.createTextNode('Already a student? ')); var la = el('a', '', 'Log in'); la.href = p.login; lg.appendChild(la); lg.appendChild(document.createTextNode(' to open every level.')); b.appendChild(lg); }
			return b;
		},
		/* Free sign-up (or log in) so the school has the player's email. */
		signupBox: function () {
			var d = this.d, box = el('div', 'ezg-signup');
			/* the link in the email comes back to the game with ?epg_mail=done|old|bad */
			var mail = (/[?&]epg_mail=(done|old|bad)/.exec(location.search) || [])[1] || '';
			function urdu(t) { var p = el('p', 'ezg-how-ur', t); p.setAttribute('dir', 'rtl'); p.setAttribute('lang', 'ur'); return p; }
			function again(email, msg) {
				var b = el('button', 'ezg-link', 'Send the Link Again'); b.type = 'button';
				b.addEventListener('click', function () {
					b.disabled = true;
					fetch(d.rest + 'resend', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email }) })
						.then(function (r) { return r.json(); })
						.then(function (j) { msg.classList.add('is-info'); msg.textContent = j.message || 'Please try again.'; setTimeout(function () { b.disabled = false; }, 60000); })
						.catch(function () { msg.textContent = 'No internet connection. Please try again.'; b.disabled = false; });
				});
				return b;
			}
			function mailBox(email) {
				var n = el('div', 'ezg-mailbox'), p = el('p', ''), m = el('p', 'ezg-form-msg'); m.setAttribute('role', 'status');
				n.appendChild(el('div', 'ezg-premium-h', 'Check Your Email'));
				p.appendChild(document.createTextNode('We sent a link to ')); p.appendChild(el('strong', '', email));
				p.appendChild(document.createTextNode('. Open the email and press Confirm My Email. Then log in here and play. If you do not see it, look in Spam.'));
				n.appendChild(p);
				n.appendChild(urdu('ہم نے آپ کو ای میل بھیجی ہے۔ اسے کھول کر Confirm My Email دبائیں، پھر یہاں لاگ اِن کریں۔ ای میل نظر نہ آئے تو Spam میں دیکھیں۔'));
				n.appendChild(btn('ezg-btn-main ezg-btn-big', 'Log In', function () { box.removeChild(n); parts.forEach(function (x) { x.style.display = ''; }); if (lf.hidden) a.click(); }));
				n.appendChild(again(email, m)); n.appendChild(m);
				var parts = Array.prototype.slice.call(box.children);
				parts.forEach(function (x) { x.style.display = 'none'; });
				box.appendChild(n);
			}
			if (mail) {
				var note = el('div', 'ezg-note ' + (mail === 'done' ? 'is-ok' : 'is-bad'), mail === 'done' ? 'Your email is confirmed. Please log in now and play.' : (mail === 'old' ? 'This link is too old.' : 'This link does not work.') + ' Log in with your email and password, then press Send the link again.');
				note.appendChild(urdu(mail === 'done' ? 'آپ کی ای میل کی تصدیق ہو گئی ہے۔ اب لاگ اِن کریں۔' : 'یہ لنک کام نہیں کر رہا۔ لاگ اِن کریں اور نیا لنک منگوائیں۔'));
				box.appendChild(note);
			}
			box.appendChild(el('div', 'ezg-premium-h', 'Sign Up Free to Play'));
			var ur = el('p', 'ezg-how-ur', 'گیم کھیلنے کے لیے مفت سائن اپ کریں۔'); ur.setAttribute('dir', 'rtl'); ur.setAttribute('lang', 'ur'); box.appendChild(ur);
			function field(name, type, text, req) {
				var l = el('label', 'ezg-f'); l.appendChild(el('span', '', text));
				var i = el('input'); i.name = name; i.type = type; if (req) i.required = true;
				if (type === 'email') i.autocomplete = 'email';
				if (type === 'password') i.autocomplete = name === 'password' && text.indexOf('Choose') === 0 ? 'new-password' : 'current-password';
				l.appendChild(i); return l;
			}
			function form(kind) {
				var f = el('form', 'ezg-form'); f.noValidate = false;
				if (kind === 'signup') {
					f.appendChild(field('name', 'text', 'Your Name', true));
					f.appendChild(field('email', 'email', 'Email', true));
					f.appendChild(field('phone', 'tel', 'WhatsApp Number (Optional)', false));
					f.appendChild(field('password', 'password', 'Choose A Password (6+ Letters)', true));
					var hp = field('website', 'text', 'Website', false); hp.className = 'ezg-hp'; hp.setAttribute('aria-hidden', 'true'); hp.querySelector('input').tabIndex = -1; f.appendChild(hp);
				} else {
					f.appendChild(field('email', 'text', 'Email', true));
					f.appendChild(field('password', 'password', 'Password', true));
				}
				var msg = el('p', 'ezg-form-msg'); msg.setAttribute('role', 'alert');
				var go = btn('ezg-btn-main ezg-btn-big', kind === 'signup' ? '@play Sign up and play' : '@play Log in and play'); go.type = 'submit';
				f.appendChild(msg); f.appendChild(go);
				f.addEventListener('submit', function (e) {
					e.preventDefault();
					var body = { game: d.id };
					Array.prototype.forEach.call(f.elements, function (x) { if (x.name) body[x.name] = x.value; });
					go.disabled = true; msg.textContent = 'Please wait…';
					fetch(d.rest + kind, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
						.then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
						.then(function (r) {
							if (r.ok && r.j && r.j.confirm) { go.disabled = false; msg.textContent = ''; mailBox(body.email); return; }
							if (r.ok) { msg.textContent = 'Done! Opening the game…'; var u = location.href.split('#')[0].replace(/([?&])epg_mail=\w+&?/, '$1').replace(/[?&]$/, ''); location.href = u + (u.indexOf('?') < 0 ? '?' : '&') + 'play=' + Date.now(); }
							else { msg.textContent = (r.j && r.j.message) || 'Something went wrong. Please try again.'; go.disabled = false; msg.classList.remove('is-info'); if (r.j && r.j.code === 'epw_unconfirmed') { msg.appendChild(document.createElement('br')); msg.appendChild(again(body.email, msg)); } }
						})
						.catch(function () { msg.textContent = 'No internet connection. Please try again.'; go.disabled = false; });
				});
				return f;
			}
			var sf = form('signup'), lf = form('login'); lf.hidden = true;
			var sw = el('p', 'ezg-switch');
			var a = el('button', 'ezg-link', 'Already have an account? Log in'); a.type = 'button';
			a.addEventListener('click', function () { var toLogin = lf.hidden; lf.hidden = !toLogin; sf.hidden = toLogin; a.textContent = toLogin ? 'New here? Sign up free' : 'Already have an account? Log in'; });
			sw.appendChild(a);
			box.appendChild(sf); box.appendChild(lf); box.appendChild(sw);
			if (mail) { a.click(); setTimeout(function () { box.scrollIntoView({ block: 'center' }); }, 300); }
			return box;
		},
		start: function (level) {
			if (typeof level !== 'number') level = this.level || 0;
			var lv = this.d.levels;
			if (lv) { if (!lv[level] || !lv[level].open) return this.intro(); this.d.items = lv[level].items; }
			this.level = level;
			this.stop();
			this.score = 0; this.done = false; this.limit = 0; this.pausedAt = 0;
			this.t0 = Date.now();
			this.stage.innerHTML = '';
			this.stage.className = 'ezg-stage';
			this.scoreEl.hidden = !this.d.scored; this.setScore(0);
			this.progEl.hidden = true; this.livesEl.hidden = true;
			this.timeEl.hidden = false;
			var self = this;
			this.every(function () { self.tick(); }, 250);
			this.tick();
			var eng = EPG.engines[this.d.type];
			if (!eng) { this.stage.appendChild(el('p', '', 'This game type needs a newer version of the plugin.')); return; }
			eng(this, this.d.items, this.d);
			if (!this.limit && this.d.timer > 0) this.countdown(this.d.timer, function () { self.timeUp(); });
		},
		/* The clock stops while the player reads an explanation. */
		pause: function () { if (!this.pausedAt) this.pausedAt = Date.now(); },
		resume: function () { if (this.pausedAt) { this.t0 += Date.now() - this.pausedAt; this.pausedAt = 0; this.tick(); } },
		tick: function () {
			if (this.done || this.pausedAt) return;
			var used = (Date.now() - this.t0) / 1000;
			if (this.limit) {
				var left = this.limit - used;
				label(this.timeEl, '@clock ' + fmt(left));
				this.timeEl.classList.toggle('ezg-low', left <= 10);
				if (left <= 0 && this.onLimit) { var f = this.onLimit; this.onLimit = null; f(); }
			} else {
				label(this.timeEl, '@clock ' + fmt(used));
			}
		},
		countdown: function (sec, onEnd) { this.limit = sec; this.t0 = Date.now(); this.onLimit = onEnd; this.tick(); },
		/* Default when the time limit ends: the engine may set game.result first. */
		timeUp: function () { this.finish(this.lastResult || { correct: 0, total: 0 }, 'Time is up!'); },
		setScore: function (n) { this.score = n; label(this.scoreEl, '@star ' + n); },
		addScore: function (n) { this.setScore(this.score + n); this.scoreEl.classList.remove('ezg-bump'); void this.scoreEl.offsetWidth; this.scoreEl.classList.add('ezg-bump'); },
		progress: function (i, n) { this.progEl.hidden = false; this.progEl.textContent = Math.min(i, n) + ' / ' + n; },
		lives: function (n) { this.livesEl.hidden = false; this.livesEl.textContent = ''; for (var k = 0; k < Math.max(n, 0); k++) this.livesEl.appendChild(svg('heart', 16)); if (n <= 0) this.livesEl.textContent = 'No lives'; },
		/* Engines keep this up to date so a time-out can still show a result. */
		track: function (correct, total, points) { this.lastResult = { correct: correct, total: total, points: points }; },
		bestKey: function (level) { level = level == null ? (this.level || 0) : level; return 'epg_best_' + this.d.id + (level ? '_' + level : ''); },
		best: function (level) {
			try { return JSON.parse(localStorage.getItem(this.bestKey(level)) || 'null'); } catch (e) { return null; }
		},
		finish: function (res, headline) {
			if (this.done) return;
			this.done = true;
			var secs = (Date.now() - this.t0) / 1000;
			if (this.limit) secs = Math.min(secs, this.limit);
			this.stop();
			this.lastResult = null;
			var self = this, s = this.stage, d = this.d;
			res = res || { correct: 0, total: 0 };
			var pct = res.total ? res.correct / res.total : 0;
			var stars = res.stars != null ? res.stars : pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
			s.innerHTML = '';
			var box = el('div', 'ezg-result');
			if (headline) box.appendChild(el('div', 'ezg-result-head', headline));
			var st = el('div', 'ezg-stars'); st.setAttribute('aria-label', stars + ' of 3 stars');
			for (var k = 0; k < 3; k++) { var si = svg('star', 40); if (k >= stars) si.classList.add('ezg-star-off'); st.appendChild(si); }
			box.appendChild(st);
			var main = res.main || (res.points != null ? res.points + ' points' : res.correct + ' / ' + res.total);
			box.appendChild(el('div', 'ezg-result-score', main));
			if (res.points != null && res.total) box.appendChild(el('div', 'ezg-result-sub', res.correct + ' of ' + res.total + ' correct'));
			if (res.note) box.appendChild(el('div', 'ezg-result-sub', res.note));
			box.appendChild(label(el('div', 'ezg-result-sub'), '@clock ' + fmt(secs)));
			box.appendChild(el('div', 'ezg-result-msg', stars === 3 ? 'Excellent!' : stars === 2 ? 'Well done!' : stars === 1 ? 'Good try! Play again to do better.' : 'Keep practising!'));
			/* best score on this device */
			var score = res.best != null ? res.best : res.points != null ? res.points : pct;
			var prev = this.best();
			if (!prev || score > prev.score || (score === prev.score && secs < prev.secs)) {
				if (prev) box.appendChild(label(el('div', 'ezg-result-best'), '@trophy New best score!'));
				try { localStorage.setItem(this.bestKey(), JSON.stringify({ score: score, secs: secs, text: main + ' in ' + fmt(secs) })); } catch (e) { /* ignore */ }
			} else {
				box.appendChild(label(el('div', 'ezg-result-sub'), '@trophy Your best: ' + prev.text));
			}
			var row = el('div', 'ezg-row'), lv = d.levels || [], nx = lv[(this.level || 0) + 1];
			if (lv.length > 1) box.insertBefore(el('div', 'ezg-result-level', 'Level ' + ((this.level || 0) + 1) + ' of ' + lv.length), box.firstChild);
			row.appendChild(btn((nx && nx.open ? '' : 'ezg-btn-main ') + 'ezg-btn-big', '@replay Play Again', function () { self.start(self.level); }));
			if (nx && nx.open) row.appendChild(btn('ezg-btn-main ezg-btn-big', '@next Next Level', function () { self.start(self.level + 1); }));
			if (lv.length > 1) row.appendChild(btn('ezg-btn-big', 'All Levels', function () { self.intro(); }));
			box.appendChild(row);
			if (nx && !nx.open) { box.appendChild(this.levelCards(lv.slice((this.level || 0) + 1), (this.level || 0) + 1)); box.appendChild(this.premiumBox(true)); }
			s.appendChild(box);
			if (d.rest && d.nonce) { try { fetch(d.rest + 'played', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': d.nonce }, body: JSON.stringify({ id: d.id, level: this.level || 0 }) }); } catch (e) { /* ignore */ } }
			if (stars >= 2) EPG.sound.win();
		}
	};
	EPG.Game = Game;

	function boot() {
		var nodes = document.querySelectorAll('.ezg-game[data-epg]');
		Array.prototype.forEach.call(nodes, function (n) {
			if (n.getAttribute('data-ready')) return;
			var j = n.querySelector('.ezg-data');
			if (!j) return;
			var d;
			try { d = JSON.parse(j.textContent); } catch (e) { return; }
			n.setAttribute('data-ready', '1');
			n.removeChild(j);
			new Game(n, d);
		});
	}
	EPG.boot = boot;
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
	else setTimeout(boot, 0);
})();
