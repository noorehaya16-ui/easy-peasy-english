(function () {
'use strict';
document.querySelectorAll('.epta form').forEach(function (f) {
	f.addEventListener('submit', function (e) {
		if (f.dataset.confirm && !confirm(f.dataset.confirm)) { e.preventDefault(); return; }
		if (f.method === 'post') setTimeout(function () { f.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); }, 0);
	});
});
var f = document.querySelector('.epta-move'); if (!f) return;
var T = JSON.parse(document.getElementById('epta-tpl').textContent), to = f.to, last = '';
to.addEventListener('change', function () {
	var v = to.value, t = T[v];
	var s = f.querySelector('.epta-slots');
	s.hidden = ['speaking', 'interview', 'lesson'].indexOf(v) < 0;
	if (!s.hidden) f.mins.value = v === 'speaking' ? 15 : 30;
	s.querySelectorAll('input').forEach(function (i) { i.disabled = s.hidden; }); // a hidden wrong time must not stop the form
	f.querySelector('.epta-msg').hidden = !v;
	if (t && (!f.message.value || f.message.value === last)) { f.subject.value = t[0]; f.message.value = last = t[1]; }
});
f.querySelector('[data-more]').addEventListener('click', function () {
	var b = f.querySelector('.epta-sl'), n = b.children.length; if (n >= 8) { this.disabled = true; return; }
	var i = b.lastElementChild.cloneNode(); i.value = ''; i.setAttribute('aria-label', 'Time ' + (n + 1)); b.appendChild(i); i.focus();
});
})();
