/* Puts an "SEO" button in the menu of the Social Studio. */
(function () {
	var to = document.currentScript.dataset.to, app = document.getElementById('app');
	if (!app) return;
	function add() {
		var nav = app.querySelector('.nav');
		if (!nav || nav.querySelector('.epseo')) return;
		var b = document.createElement('button');
		b.type = 'button'; b.className = 'epseo'; b.textContent = 'SEO';
		b.addEventListener('click', function () { location.href = to; });
		nav.append(b);
	}
	new MutationObserver(add).observe(app, { childList: true, subtree: true });
	add();
})();
