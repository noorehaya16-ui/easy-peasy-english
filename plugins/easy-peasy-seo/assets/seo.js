/* Easy Peasy SEO: the page /social-studio/seo/. */
(function () {
	'use strict';
	var B = window.EPSEO, S = B.state, texts = null, log = [], view = 'home', running = false, land = 'pak', find = '', kind = '', only = '';
	var app = document.getElementById('app');
	var TABS = { home: 'Overview', check: 'Website Check', texts: 'Google Texts', search: 'Searches', targets: 'Target Words', old: 'Old Addresses', plan: 'Plan' };
	var LAND = { pak: 'Pakistan', are: 'UAE', sau: 'Saudi Arabia', gbr: 'United Kingdom', usa: 'United States', can: 'Canada', aus: 'Australia', ind: 'India', bgd: 'Bangladesh', vnm: 'Vietnam', phl: 'Philippines', idn: 'Indonesia', qat: 'Qatar', omn: 'Oman', kwt: 'Kuwait', bhr: 'Bahrain', deu: 'Germany', ita: 'Italy', esp: 'Spain', tur: 'Turkey', egy: 'Egypt', mys: 'Malaysia', afg: 'Afghanistan', npl: 'Nepal', lka: 'Sri Lanka' };
	/* People who type the name of the school, or of the website in Vietnam with nearly the same name. */
	var NAME = /ea[sz]y\s*-?\s*pea[sz]y|peasy academy/i;

	function h(tag, a) {
		var e = document.createElement(tag), k;
		for (k in a || {}) {
			if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
			else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected' || k === 'open') e[k] = a[k];
			else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]);
		}
		for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) e.append(c); });
		return e;
	}
	function btn(text, fn, cls) { return h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, text); }
	function field(label, input) { return h('label', { class: 'f' }, label, input); }
	function link(path) { return h('a', { href: B.home + path, target: '_blank', rel: 'noopener' }, path); }
	function num(n) { return Number(n).toLocaleString('en-GB'); }
	function day(t) { return new Date(t * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
	function many(n, one, more) { return num(n) + ' ' + (n === 1 ? one : more); }
	function country(c) { return c === '' ? 'Whole World' : LAND[c] || c.toUpperCase(); }
	function api(method, path, body) {
		return fetch(B.api + path, { method: method, credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
			return r.json().catch(function () { throw new Error('The website gave no clear answer (' + r.status + '). Please try again.'); }).then(function (d) {
				if (r.ok) return d;
				throw new Error(d.code === 'rest_cookie_invalid_nonce' ? 'You were away for a long time. Reload this page.' : d.message || 'Something went wrong.');
			});
		});
	}
	function note(text, kind) {
		var n = document.getElementById('notes');
		n.replaceChildren(h('div', { class: 'note ' + (kind || 'bad'), role: 'status' }, text));
		if (kind === 'good') setTimeout(function () { if (n.textContent === text) n.replaceChildren(); }, 6000); else window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	function busy(b, text, fn) {
		var old = b.textContent; b.disabled = true; b.textContent = text;
		return Promise.resolve().then(fn).catch(function (e) { note(e.message); }).then(function (x) { b.disabled = false; b.textContent = old; return x; });
	}
	function copy(t) { return navigator.clipboard.writeText(t).then(function () { note('Copied. Paste it in your chat with Claude.', 'good'); }, function () { note('Copy did not work here.'); }); }
	function set(s) { S = s; draw(); }

	/* ---- Numbers of Google ---- */
	/* One line for each search word. When several of our pages were shown, the page that was seen most counts. */
	function words(c) {
		var by = {};
		((S.search || {}).words || []).forEach(function (w) {
			if (c && w[2] !== c || w[0] === '(unknown)' || !w[0]) return;
			var k = w[0] + '|' + w[2], x = by[k];
			if (!x || w[4] > x[4]) by[k] = w;
		});
		var sum = {};
		Object.keys(by).forEach(function (k) {
			var w = by[k], x = sum[w[0]] || (sum[w[0]] = { word: w[0], page: w[1], clicks: 0, seen: 0, at: 0, top: 0 });
			x.clicks += w[3]; x.seen += w[4]; x.at += w[5] * w[4];
			if (w[4] > x.top) { x.top = w[4]; x.page = w[1]; }
		});
		return Object.keys(sum).map(function (k) { var x = sum[k]; x.at = x.seen ? x.at / x.seen : 0; return x; }).sort(function (a, b) { return b.seen - a.seen; });
	}
	function months(c) {
		var by = {};
		((S.search || {}).months || []).forEach(function (m) { if (c && m[1] !== c) return; var x = by[m[0]] || (by[m[0]] = [0, 0]); x[0] += m[2]; x[1] += m[3]; });
		return Object.keys(by).sort().slice(-12).map(function (k) { return { m: k, clicks: by[k][0], seen: by[k][1] }; });
	}
	function near(c) { return words(c).filter(function (x) { return !NAME.test(x.word) && x.at > 7.5 && x.at <= 30 && x.seen >= 15; }); }
	function shy(c) { return words(c).filter(function (x) { return !NAME.test(x.word) && x.at <= 7.5 && x.seen >= 30 && x.clicks / x.seen < 0.02; }); }
	function lands() { var has = {}; ((S.search || {}).words || []).concat(((S.search || {}).months || []).map(function (m) { return [0, 0, m[1], m[2], m[3]]; })).forEach(function (w) { if (w[2]) has[w[2]] = (has[w[2]] || 0) + w[4]; }); return Object.keys(has).sort(function (a, b) { return a === 'pak' ? -1 : b === 'pak' ? 1 : has[b] - has[a]; }); }
	function pick(fn) { return h('select', { 'aria-label': 'Country', style: 'width:auto', onchange: function (e) { land = e.target.value; fn(); } }, ['pak', ''].concat(lands().filter(function (c) { return c !== 'pak'; }).slice(0, 30)).map(function (c) { return h('option', { value: c, selected: c === land }, country(c)); })); }
	function count() { var f = (S.check || {}).found || {}, n = 0; Object.keys(f).forEach(function (k) { n += f[k].length; }); return n; }

	/* ---- Frame ---- */
	function go(v) { view = v; history.replaceState(null, '', '#' + v); draw(); window.scrollTo(0, 0); }
	function draw() {
		var main = h('main', {}, h('div', { id: 'notes' }));
		app.replaceChildren(h('header', { class: 'top' }, h('div', { class: 'top-in' }, h('a', { class: 'brand', href: B.studio }, 'SEO', h('small', {}, 'Back to Social Studio')),
			h('nav', { class: 'nav', 'aria-label': 'SEO' }, Object.keys(TABS).map(function (k) { return h('button', { type: 'button', 'aria-current': k === view ? 'page' : null, onclick: function () { go(k); } }, TABS[k]); })))), main);
		({ home: home, check: check, texts: list, search: search, targets: targets, old: old, plan: plan })[view](main);
	}
	function title(main, name, text) { main.append(h('div', { class: 'head' }, h('h1', {}, name), [].slice.call(arguments, 3)), h('p', { class: 'intro' }, text)); }

	/* ---- Overview ---- */
	function tile(name, big, small) { return h('div', { class: 'panel' }, h('div', { class: 'muted' }, name), h('div', { class: 'big' }, big), h('p', { class: 'muted' }, small)); }
	function todo() {
		var out = [], f = (S.check || {}).found || {};
		if (!S.check) out.push(['Check the Website for the First Time', 'It takes a few minutes and changes nothing.', 'Open', function () { go('check'); }]);
		if (!S.search) out.push(['Get the Numbers from Google', 'They show what people search before they find you.', 'Open', function () { go('search'); }]);
		Object.keys(B.kinds).filter(function (k) { return f[k] && B.kinds[k][3] < 3; }).sort(function (a, b) { return B.kinds[a][3] - B.kinds[b][3]; }).forEach(function (k) {
			out.push([B.kinds[k][0] + ': ' + f[k].length, B.kinds[k][2], 'See the Pages', function () { only = k; go('check'); }]);
		});
		near('pak').slice(0, 3).forEach(function (x) { out.push(['Move Up "' + x.word + '"', 'Position ' + Math.round(x.at) + ' in Pakistan, seen ' + num(x.seen) + ' times. The page is ' + x.page + '.', 'See Searches', function () { land = 'pak'; go('search'); }]); });
		return out.slice(0, 7);
	}
	function home(main) {
		title(main, 'Overview', 'What Google sees, what people search and what to do next. No plugin can promise the first place in Google. Good pages, real links and steady work move the website up.');
		var pk = months('pak'), all = months(''), a = pk[pk.length - 1], w = all[all.length - 1];
		var on = S.targets.filter(function (t) { var x = t.was[t.was.length - 1]; return x && x[1] && x[1] <= 10; }).length;
		main.append(h('div', { class: 'tiles' },
			tile('Visitors from Google in Pakistan', a ? num(a.clicks) : 'Not Known', a ? 'Clicks in ' + label(a.m, true) : 'Get the numbers in Searches'),
			tile('Visitors from Google in the World', w ? num(w.clicks) : 'Not Known', w ? 'Clicks in ' + label(w.m, true) : 'Get the numbers in Searches'),
			tile('Target Words on Page One', S.search ? on + ' of ' + S.targets.length : 'Not Known', 'Position 10 or better'),
			tile('Things to Fix', S.check ? num(count()) : 'Not Checked', S.check ? many(S.check.all, 'page', 'pages') + ' checked on ' + day(S.check.at) : 'Start in Website Check')));
		var list = todo();
		main.append(h('section', { class: 'panel gap' }, h('h2', {}, 'Do These First'), list.length ? h('ol', { class: 'first' }, list.map(function (x) { return h('li', {}, h('div', {}, h('b', {}, x[0]), h('p', { class: 'muted' }, x[1])), btn(x[2], x[3], 'small')); })) : h('p', { style: 'margin-top:10px' }, 'Nothing is urgent. Open Plan for the next step.')));
		if (pk.length) main.append(chart(pk, 'Clicks from Google in Pakistan'));
		if (all.length && S.search.months.some(function (m) { return m[1] === 'vnm' && m[2] > 20; })) main.append(h('p', { class: 'muted', style: 'margin-top:12px' }, 'Many clicks from Vietnam are from people who look for another website with nearly the same name. Look at Pakistan and your other countries to see real progress.'));
	}
	function label(m, long) { return new Date(m + '-15').toLocaleDateString('en-GB', long ? { month: 'long', year: 'numeric' } : { month: 'short' }); }
	function chart(rows, name) {
		var top = Math.max.apply(null, rows.map(function (x) { return x.clicks; })) || 1;
		return h('section', { class: 'panel gap' }, h('h2', {}, name), h('div', { class: 'months', role: 'img', 'aria-label': rows.map(function (x) { return label(x.m, true) + ' ' + x.clicks; }).join(', ') }, rows.map(function (x) { return h('div', {}, num(x.clicks), h('i', { style: 'height:' + Math.round(x.clicks / top * 72) + '%' }), label(x.m)); })));
	}

	/* ---- Website check ---- */
	function run(start) {
		running = true;
		return api('POST', '/check', { start: start }).then(function (s) {
			var was = S.run && s.run && !start && JSON.stringify(S.run) === JSON.stringify(s.run);
			S = s;
			if (!s.run) { running = false; texts = null; draw(); note('The check is finished.', 'good'); return; }
			if (view === 'check') { var i = document.getElementById('bar'); if (i) paint(); else draw(); }
			return new Promise(function (ok) { setTimeout(ok, was ? 4000 : 300); }).then(function () { return run(false); });
		}).catch(function (e) { running = false; draw(); note(e.message); });
	}
	function paint() {
		var r = S.run, done = r.all - r.left;
		document.getElementById('bar').style.width = Math.round((r.links === null ? done / r.all * 90 : 95)) + '%';
		document.getElementById('said').textContent = r.links === null ? num(done) + ' of ' + many(r.all, 'page', 'pages') + ' checked' : 'Now checking if the links open';
	}
	function check(main) {
		title(main, 'Website Check', 'Opens every page the way Google sees it. It only reads and never changes a page. The website also checks itself once a week.',
			running ? null : btn(S.run ? 'Continue the Check' : 'Check Now', function () { var start = !S.run; running = true; if (!S.run) S.run = { all: 1, left: 1, links: null }; draw(); run(start); }, 'main'));
		if (running && S.run) { main.append(h('div', { class: 'panel stack', style: 'margin-bottom:18px' }, h('b', { id: 'said' }), h('div', { class: 'bar' }, h('i', { id: 'bar', style: 'width:0' })), h('p', { class: 'muted' }, 'Please keep this page open. You can use the other tabs here.'))); paint(); }
		var c = S.check;
		if (!c) { if (!running) main.append(h('div', { class: 'panel' }, 'The website has not been checked here yet. Press Check Now.')); return; }
		var keys = Object.keys(B.kinds).filter(function (k) { return c.found[k]; }).sort(function (a, b) { return B.kinds[a][3] - B.kinds[b][3]; });
		main.append(h('p', { class: 'muted', style: 'margin-bottom:12px' }, many(c.all, 'page', 'pages') + ' checked on ' + day(c.at) + '.' + (c.before ? ' The check before was on ' + day(c.before.at) + '.' : '')));
		if (!keys.length) { main.append(h('div', { class: 'note good' }, 'Nothing to fix. Well done.')); return; }
		main.append(h('div', { class: 'panel', style: 'padding-block:6px' }, keys.map(function (k) {
			var x = B.kinds[k], l = c.found[k], was = c.before ? (c.before.counts[k] || 0) : null;
			var text = ['notitle', 'nodesc', 'sametitle', 'samedesc', 'longtitle', 'longdesc'].indexOf(k) >= 0;
			return h('details', { open: only === k }, h('summary', {}, h('span', {}, x[0]), was !== null && was !== l.length ? h('span', { class: 'pill ' + (l.length < was ? 'good' : 'bad') }, 'Was ' + was) : null, h('span', { class: 'pill ' + ['', 'bad', 'wait', ''][x[3]] }, String(l.length))),
				h('div', { class: 'in' }, h('p', {}, x[1] + ' ', h('b', {}, x[2])), h('ul', { class: 'urls' }, l.slice(0, 60).map(function (p) {
					return h('li', {}, link(p), k === 'dead' ? [h('span', { class: 'muted' }, 'on ' + (c.from[p] || '')), btn('Send It Somewhere', function () { old.from = p; go('old'); }, 'small')] : text ? btn('Write the Text', function () { open(p); }, 'small') : null);
				})), l.length > 60 ? h('p', { class: 'muted' }, 'And ' + (l.length - 60) + ' more.') : null));
		})));
		only = '';
	}

	/* ---- Google texts ---- */
	function load() { return api('GET', '/texts').then(function (d) { texts = d.rows; log = d.log; }); }
	function open(path) { (texts ? Promise.resolve() : load()).then(function () { var r = texts.find(function (x) { return x.path === path; }); if (r) edit(r); else note('This is a list page, not a normal page. Ask Claude to change its text.'); }).catch(function (e) { note(e.message); }); }
	function list(main) {
		title(main, 'Google Texts', 'The blue title and the grey description of every page in Google. Every change can be undone below.');
		if (!texts) { main.append(h('p', { class: 'muted' }, 'Loading.')); load().then(function () { if (view === 'texts') draw(); }, function (e) { note(e.message); }); return; }
		var body = h('tbody'), more = h('p', { class: 'muted', style: 'margin-top:12px' });
		function fill() {
			var f = find.toLowerCase(), rows = texts.filter(function (r) { return (!kind || r.type === kind) && (!f || (r.name + ' ' + r.path + ' ' + r.title).toLowerCase().indexOf(f) >= 0) && (!fill.state || (fill.state === 'none' ? !r.desc : r.title.length > 65 || r.desc.length > 165)); });
			body.replaceChildren.apply(body, rows.slice(0, 80).map(function (r) {
				return h('tr', {}, h('td', {}, h('b', {}, r.name), h('div', { class: 'muted' }, r.type + ' ', link(r.path))), h('td', { dir: 'auto' }, r.title || h('span', { class: 'pill' + (r.live ? ' bad' : '') }, r.live ? 'No Title' : 'Automatic')), h('td', { dir: 'auto' }, r.desc || h('span', { class: 'pill wait' }, 'No Description')), h('td', {}, r.fixed ? h('span', { class: 'muted' }, 'In the LMS plugin') : btn('Change', function () { edit(r); }, 'small')));
			}));
			more.textContent = rows.length > 80 ? 'Showing 80 of ' + num(rows.length) + '. Search for the page you want.' : many(rows.length, 'page', 'pages') + '.';
		}
		main.append(h('div', { class: 'filters' }, h('input', { type: 'search', placeholder: 'Search for a page', 'aria-label': 'Search for a page', value: find, oninput: function (e) { find = e.target.value; fill(); } }),
			h('select', { 'aria-label': 'Kind of Page', onchange: function (e) { kind = e.target.value; fill(); } }, [['', 'All Pages'], ['Page', 'Pages'], ['Blog', 'Blogs'], ['Game', 'Games']].map(function (o) { return h('option', { value: o[0], selected: kind === o[0] }, o[1]); })),
			h('select', { 'aria-label': 'What to Show', onchange: function (e) { fill.state = e.target.value; fill(); } }, [['', 'All Texts'], ['none', 'No Description'], ['long', 'Too Long']].map(function (o) { return h('option', { value: o[0] }, o[1]); }))),
			h('div', { class: 'panel scroll' }, h('table', { class: 'cards' }, h('thead', {}, h('tr', {}, ['Page', 'Title', 'Description', ''].map(function (t) { return h('th', {}, t); }))), body)), more);
		fill();
		if (!S.check) more.after(h('p', { class: 'muted' }, 'Run Website Check once to see the texts exactly as they are on the website.'));
		if (log.length) main.append(h('section', { class: 'panel gap' }, h('h2', {}, 'Last Changes'), h('ul', { class: 'first' }, log.slice(0, 15).map(function (x) {
			return h('li', {}, h('div', {}, h('b', {}, (x.note ? x.note + ': ' : '') + x.name), h('p', { class: 'muted', dir: 'auto' }, day(x.at) + '. ' + (x.new[0] !== x.old[0] ? 'Title: ' + (x.new[0] || 'automatic') + '. ' : '') + (x.new[1] !== x.old[1] ? 'Description: ' + (x.new[1] || 'empty') : ''))),
				btn('Undo', function (e) { busy(e.target, 'Undoing', function () { return api('POST', '/undo', { key: x.key }).then(look).then(saved).then(function () { note('The old text is back.', 'good'); }); }); }, 'small'));
		}))));
	}
	function look(d) { return api('POST', '/texts/' + d.id + '/look'); }
	function saved(d) { S = d.state; log = d.log; var i = texts.findIndex(function (r) { return r.id === d.row.id; }); if (i >= 0) texts[i] = d.row; draw(); }
	/* The rules of the school (FACTS.md) and of good English titles. */
	function warn(t) {
		var o = [];
		if (/\b(free|muft)\b[^.\n]{0,25}\b(trial|demo|class|classes|course|courses|lesson|lessons)\b|\b(trial|demo)\b[^.\n]{0,25}\b(free|muft|paid)\b/i.test(t)) o.push('Never call a class or trial free or paid.');
		if (/guarantee|100\s?%|\bdiscount\b|no\.?\s?1\b|number one/i.test(t)) o.push('This has a promise or a discount. Please take it out.');
		if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t)) o.push('Please take out the emoji.');
		return o;
	}
	function edit(r) {
		if (r.fixed) return note('The Google text of this page is inside the LMS plugin. Ask Claude to change it.');
		var t = h('input', { type: 'text', value: r.title, dir: 'auto', maxlength: 150, oninput: show }), d = h('textarea', { dir: 'auto', maxlength: 320, oninput: show }); d.value = r.desc;
		var w = words('').filter(function (x) { return x.page === r.path && !NAME.test(x.word); }).slice(0, 5), word = h('input', { type: 'text', value: w[0] ? w[0].word : '', placeholder: 'spoken english course' });
		var tc = h('span', { class: 'count' }), dc = h('span', { class: 'count' }), gt = h('div', { class: 't', dir: 'auto' }), gd = h('div', { class: 'd', dir: 'auto' }), say = h('div', { role: 'status' });
		function show() {
			var a = t.value.trim(), b = d.value.trim();
			tc.textContent = a.length + ' letters. Best: 30 to 60.'; tc.className = 'count' + (a.length > 65 || a.length < 15 ? ' no' : '');
			dc.textContent = b.length + ' letters. Best: 110 to 155.'; dc.className = 'count' + (b.length > 165 || b.length < 70 ? ' no' : '');
			gt.textContent = a.length > 62 ? a.slice(0, 60) + ' ...' : a || (r.live ? 'No title' : 'Automatic title'); gd.textContent = b.length > 158 ? b.slice(0, 155) + ' ...' : b || 'Google will pick a sentence from the page.';
			var x = warn(a + '. ' + b); say.className = x.length ? 'note' : ''; say.textContent = x.join(' ');
		}
		function save(e) {
			busy(e.target, 'Saving', function () {
				var body = {}; if (t.value.trim() !== r.title) body.title = t.value.trim(); if (d.value.trim() !== r.desc) body.desc = d.value.trim();
				if (!Object.keys(body).length) { box.close(); return; }
				return api('POST', '/texts/' + r.id, body).then(look).then(function (x) { box.close(); saved(x); note('Saved. Google shows the new text after its next visit, often within a few days.', 'good'); }, function (err) { say.className = 'note bad'; say.textContent = err.message; });
			});
		}
		function claude() { return 'Is page ka Google title aur description behtar karein. Sirf page par likhi hui baatein istemal karein.\nPage: ' + B.home + r.path + '\nAbhi ka title: ' + r.title + '\nAbhi ki description: ' + r.desc + '\nLog ye search karte hain: ' + (word.value || 'maloom nahi'); }
		var box = h('dialog', { 'aria-label': 'Change Google Text', onclose: function () { box.remove(); } }, h('div', { class: 'stack' }, h('div', { class: 'head', style: 'margin:0' }, h('h2', { style: 'margin-right:auto' }, r.name), h('a', { href: r.edit, target: '_blank', rel: 'noopener' }, 'Open the Page Editor')),
			h('div', { class: 'google' }, h('div', { class: 'a' }, B.home.replace(/^https?:\/\//, '') + r.path), gt, gd),
			h('div', {}, field('Title', t), tc), h('div', {}, field('Description', d), dc), field('Search Words for This Page', word),
			w.length ? h('p', { class: 'muted' }, 'People already search: ' + w.map(function (x) { return x.word + ' (position ' + Math.round(x.at) + ')'; }).join(', ') + '.') : null, say,
			h('div', { class: 'row' }, btn('Save', save, 'main'), S.ai ? btn('Write It for Me', function (e) { busy(e.target, 'Writing, Up to 1 Minute', function () { return api('POST', '/texts/' + r.id + '/write', { word: word.value }).then(function (x) { t.value = x.title; d.value = x.description; show(); }, function (err) { say.className = 'note bad'; say.textContent = err.message; }); }); }) : btn('Copy for Claude', function (e) { navigator.clipboard.writeText(claude()).then(function () { e.target.textContent = 'Copied'; }, function () { say.className = 'note bad'; say.textContent = 'Copy did not work here.'; }); }), btn('Go Back', function () { box.close(); }))));
		document.body.append(box); box.showModal(); show();
	}

	/* ---- Searches ---- */
	function pull(e) { return busy(e.target, 'Asking Google, Up to 1 Minute', function () { return api('POST', '/search/pull').then(function (s) { set(s); note('The new numbers are here.', 'good'); }); }); }
	function table(rows) {
		return h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['Search Words', 'Position', 'Seen', 'Clicks', 'Our Page', ''].map(function (t) { return h('th', {}, t); }))), h('tbody', {}, rows.map(function (x) {
			var has = S.targets.some(function (t) { return t.word === x.word.toLowerCase() && t.country === land; });
			return h('tr', {}, h('td', { dir: 'auto' }, h('b', {}, x.word), NAME.test(x.word) ? h('div', { class: 'muted' }, 'Our name') : null), h('td', { class: 'n' }, x.at.toFixed(1)), h('td', { class: 'n' }, num(x.seen)), h('td', { class: 'n' }, num(x.clicks)), h('td', {}, link(x.page), ' ', btn('Google Text', function () { open(x.page); }, 'small')),
				h('td', {}, has ? h('span', { class: 'pill good' }, 'Target') : btn('Make It a Target', function (e) { busy(e.target, 'Adding', function () { return api('POST', '/targets', { word: x.word, country: land, page: x.page }).then(set); }); }, 'small')));
		}))));
	}
	function search(main) {
		title(main, 'Searches', 'What people typed in Google in the last 90 days when your website was shown. Position 1 is the top, and 11 is the start of page two.', S.search ? pick(draw) : null, btn('Get New Numbers', pull, S.search ? '' : 'main'));
		if (!S.search) { main.append(h('div', { class: 'panel stack' }, h('p', {}, 'There are no numbers yet. They come from Google Search Console through the plugin Site Kit.'), h('p', {}, 'If the button gives an error, open Site Kit, sign in with Google and tick every permission. Then press the button again.'), h('div', {}, h('a', { class: 'btn', href: B.kit }, 'Open Site Kit')))); return; }
		main.append(h('p', { class: 'muted', style: 'margin:-10px 0 16px' }, 'Numbers from ' + day(S.search.at) + (S.search.from === 'Claude' ? ', brought by Claude (only the words and countries that were seen most)' : '') + '. Google hides rare searches, so the real numbers are higher.'));
		var all = words(land), a = near(land), b = shy(land), m = months(land);
		if (m.length > 1) main.append(chart(m, 'Clicks from Google, ' + country(land)));
		function part(name, text, rows, none) { main.append(h('section', { class: 'panel gap' }, h('h2', {}, name), h('p', { class: 'muted', style: 'margin:4px 0 10px' }, text), rows.length ? table(rows.slice(0, 40)) : h('p', {}, none))); }
		part('Close to Page One', 'These words need only a little help. Improve the page: answer the question at the top, use the words in a heading and link to the page from other pages.', a, 'No words are close to page one here yet.');
		part('Seen but Not Clicked', 'You are already high, but people choose another website. Write a clearer title and description.', b, 'Nothing here. That is good.');
		part('All Search Words', all.length > 40 ? 'The 40 words that were seen most.' : 'Everything that Google shows us.', all, 'Google has shown us no words for this country yet.');
	}

	/* ---- Target words ---- */
	/* Google often shows another page of ours than the one we want. */
	function other(t) {
		var best = null;
		((S.search || {}).words || []).forEach(function (w) { if (w[0].toLowerCase() === t.word && (!t.country || w[2] === t.country) && (!best || w[5] < best[5])) best = w; });
		return best && best[1] !== t.page ? h('div', { class: 'muted' }, 'Google shows ', link(best[1]), ' now.') : null;
	}
	function targets(main) {
		title(main, 'Target Words', 'The searches you want to win, and the one page that should win each of them. The positions are saved every time you get new numbers.', h('span', { class: 'muted' }, S.search ? 'Numbers from ' + day(S.search.at) : 'No numbers yet'));
		var w = h('input', { type: 'text', placeholder: 'online english classes for kids' }), p = h('input', { type: 'text', placeholder: '/a1-course/' }), c = h('select', {}, [''].concat(Object.keys(LAND)).map(function (k) { return h('option', { value: k, selected: k === 'pak' }, country(k)); }));
		main.append(h('div', { class: 'panel form4', style: 'margin-bottom:18px' }, field('Search Words', w), field('Page That Should Win', p), field('Country', c), btn('Add', function (e) { busy(e.target, 'Adding', function () { return api('POST', '/targets', { word: w.value, page: p.value, country: c.value }).then(set); }); }, 'main')));
		main.append(h('div', { class: 'panel scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['Search Words', 'Country', 'Position Now', 'Change', 'Page That Should Win', ''].map(function (t) { return h('th', {}, t); }))), h('tbody', {}, S.targets.map(function (t) {
			var n = t.was[t.was.length - 1], o = t.was.slice(0, -1).reverse().find(function (x) { return x[1]; }), now = n && n[1], up = now && o ? o[1] - now : 0;
			return h('tr', {}, h('td', {}, h('b', {}, t.word)), h('td', {}, country(t.country)), h('td', { class: 'n' }, now ? h('span', { class: 'pill ' + (now <= 10 ? 'good' : now <= 30 ? 'wait' : '') }, now.toFixed(1)) : h('span', { class: 'muted' }, n ? 'Not in the numbers' : 'Not known')),
				h('td', { class: 'n' }, Math.abs(up) >= 0.5 ? h('span', { class: 'pill ' + (up > 0 ? 'good' : 'bad') }, (up > 0 ? 'Up ' : 'Down ') + Math.abs(up).toFixed(1)) : ''), h('td', {}, link(t.page), other(t)),
				h('td', {}, btn('Remove', function (e) { busy(e.target, 'Removing', function () { return api('POST', '/targets', { word: t.word, country: t.country, remove: true }).then(set); }); }, 'small')));
		})))));
	}

	/* ---- Old addresses ---- */
	function old(main) {
		title(main, 'Old Addresses', 'If a page is gone, send its visitors to the right page. This works only for addresses that do not open, so it can never hide a real page.');
		var f = h('input', { type: 'text', placeholder: '/old-page/', value: old.from || '' }), t = h('input', { type: 'text', placeholder: '/courses/' }); old.from = '';
		main.append(h('div', { class: 'panel form3' }, field('Old Address', f), field('Send Visitors To', t), btn('Save', function (e) { busy(e.target, 'Checking Both', function () { return api('POST', '/redirects', { from: f.value, to: t.value }).then(function (s) { set(s); note('Saved. The old address now opens the new page.', 'good'); }); }); }, 'main')));
		var r = Object.keys(S.redirects), l = Object.keys(S.lost).sort(function (a, b) { return S.lost[b][0] - S.lost[a][0]; });
		main.append(h('section', { class: 'panel gap' }, h('h2', {}, 'Visitors Who Found Nothing'), l.length ? h('ul', { class: 'first' }, l.slice(0, 50).map(function (p) { return h('li', {}, h('div', {}, h('b', {}, p), h('p', { class: 'muted' }, many(S.lost[p][0], 'visit', 'visits') + ', last on ' + day(S.lost[p][1]))), h('div', { class: 'row' }, btn('Send It Somewhere', function () { old.from = p; draw(); window.scrollTo(0, 0); }, 'small'), btn('Hide', function (e) { busy(e.target, 'Hiding', function () { return api('POST', '/lost', { path: p }).then(set); }); }, 'small'))); })) : h('p', { style: 'margin-top:8px' }, 'Nobody has pressed a broken link since this plugin started.')));
		if (r.length) main.append(h('section', { class: 'panel gap' }, h('h2', {}, 'Saved Addresses'), h('ul', { class: 'first' }, r.map(function (p) { return h('li', {}, h('div', {}, h('b', {}, p), h('p', { class: 'muted' }, 'opens ', link(S.redirects[p]))), btn('Remove', function (e) { busy(e.target, 'Removing', function () { return api('POST', '/redirects', { from: p, remove: true }).then(set); }); }, 'small')); }))));
	}

	/* ---- Plan ---- */
	function plan(main) {
		title(main, 'Plan', 'The steps that help most, in order. Do a few each week. A weekly step opens again after 7 days and a monthly step after 30 days.');
		main.append(h('div', { class: 'stack' }, B.plan.map(function (g) {
			var again = { 'Every Week': 7, 'Every Month': 30 }[g.when];
			return h('section', { class: 'panel' }, h('h2', {}, g.when), g.steps.map(function (s) {
				var at = S.plan[s.key], on = !!at && (!again || Date.now() / 1000 - at < again * 86400);
				return h('label', { class: 'step' + (on ? ' done' : '') }, h('input', { type: 'checkbox', checked: on, onchange: function (e) { var v = e.target.checked; api('POST', '/plan', { key: s.key, on: v }).then(function (d) { S.plan = d.plan; draw(); }, function (x) { e.target.checked = !v; note(x.message); }); } }), h('div', {}, h('b', {}, s.title), h('p', { class: 'muted' }, s.text + (on ? ' Done on ' + day(at) + '.' : ''))));
			}));
		})));
	}

	var first = location.hash.slice(1); if (TABS[first]) view = first;
	draw();
})();
