/* Homework: record the voice on the page. The recording goes into the file field of the form. */
(function () {
	document.querySelectorAll('.epe-voice').forEach(function (box) {
		var btn = box.querySelector('.epe-voice-rec'), out = box.querySelector('.epe-voice-time'), au = box.querySelector('audio');
		var form = box.closest('form'), input = form.querySelector('input[type=file][name=answer_file]'), rec = null, timer = 0;
		if (!navigator.mediaDevices || !window.MediaRecorder || !window.DataTransfer) { btn.hidden = true; out.textContent = 'Record with your phone, then choose the sound file below.'; return; }
		btn.addEventListener('click', function () {
			if (rec && rec.state === 'recording') { rec.stop(); return; }
			btn.disabled = true;
			navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
				var parts = [], t0 = Date.now(); rec = new MediaRecorder(st, { audioBitsPerSecond: 48000 }); btn.disabled = false;
				rec.ondataavailable = function (e) { parts.push(e.data); };
				rec.onstop = function () {
					clearInterval(timer); st.getTracks().forEach(function (t) { t.stop(); });
					var type = rec.mimeType || 'audio/webm', blob = new Blob(parts, { type: type });
					var ext = /mp4|m4a|aac/.test(type) ? 'm4a' : (/ogg/.test(type) ? 'ogg' : 'webm'), dt = new DataTransfer();
					dt.items.add(new File([blob], 'my-voice.' + ext, { type: type })); input.files = dt.files;
					au.src = URL.createObjectURL(blob); au.hidden = false;
					btn.textContent = 'Record Again'; box.classList.remove('is-rec'); out.textContent = 'Listen to it, then press Send To Teacher.';
				};
				rec.start(); box.classList.add('is-rec'); btn.textContent = 'Stop';
				var tick = function () { var s = Math.floor((Date.now() - t0) / 1000); out.textContent = 'Recording ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 300) rec.stop(); };
				tick(); timer = setInterval(tick, 500);
			}).catch(function () { btn.disabled = false; out.textContent = 'Please allow the microphone, or choose a sound file below.'; });
		});
	});
})();
