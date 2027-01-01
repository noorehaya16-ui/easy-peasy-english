/* Easy Peasy Social: the studio page. */
(function () {
	'use strict';
	var B = window.EPSO, S = B.state, posts = [], E = null, dirty = false, view = 'calendar', filter = 'todo', cat = '', timer;
	var month = new Date(), cur = 0, stopPlay = null; month.setDate(1);
	var STATE = { draft: 'Draft', scheduled: 'Scheduled', publishing: 'Publishing', published: 'Published', partly: 'Partly Published', failed: 'Not Published' };
	var app = document.getElementById('app');

	/* ---- Small helpers ---- */
	function h(tag, a) {
		var e = document.createElement(tag), k;
		for (k in a || {}) {
			if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
			else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected' || k === 'muted') e[k] = a[k];
			else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]);
		}
		for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) e.append(c); });
		return e;
	}
	function btn(text, fn, cls) { return h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, text); }
	function field(label, input) { return h('label', { class: 'f' }, label, input); }
	function select(opts, value, fn) {
		return h('select', { onchange: function (e) { fn(e.target.value); } }, Object.keys(opts).map(function (k) { return h('option', { value: k, selected: k === value }, opts[k]); }));
	}
	function api(method, path, body, raw) {
		var o = { method: method, credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce } };
		if (raw) { o.body = raw; } else if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
		var u = B.api + path;
		return fetch(u, o).then(function (r) {
			return r.json().catch(function () { throw new Error('The website gave no clear answer (' + r.status + '). Look at Posts before you try again.'); }).then(function (d) {
				if (r.ok) return d;
				if (d.code === 'rest_cookie_invalid_nonce') throw new Error('You were away for a long time. Copy your text, then reload this page.');
				throw new Error(d.message || 'Something went wrong.');
			});
		});
	}
	function note(text, kind) {
		var n = document.getElementById('notes');
		n.replaceChildren(h('div', { class: 'note ' + (kind || 'bad'), role: 'status' }, text));
		if (kind === 'good') setTimeout(function () { if (n.textContent === text) n.replaceChildren(); }, 5000);
		else window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	/* Run something slow from a button: no double clicks, errors shown. */
	function busy(b, text, fn) {
		var old = b.textContent; b.disabled = true; b.textContent = text;
		return Promise.resolve().then(fn).catch(function (e) { note(e.message); }).then(function (x) { b.disabled = false; b.textContent = old; return x; });
	}
	function ask(title, text, yes) {
		return new Promise(function (ok) {
			var d = h('dialog', { onclose: function () { ok(d.returnValue === 'yes'); d.remove(); } },
				h('div', { class: 'stack' }, h('h2', {}, title), h('p', {}, text), h('div', { class: 'row' }, btn(yes, function () { d.close('yes'); }, 'main'), btn('Go Back', function () { d.close(''); }))));
			document.body.append(d); d.showModal();
		});
	}
	function when(t) { return new Date(t * 1000).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }); }
	function local(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }
	function keep(p) { var i = posts.findIndex(function (x) { return x.id === p.id; }); if (i < 0) posts.unshift(p); else posts[i] = p; }
	function pill(s) { return h('span', { class: 'pill ' + s }, STATE[s]); }
	function copy(text) { return navigator.clipboard.writeText(text).then(function () { note('Copied.', 'good'); }, function () { note('Copy did not work here. Select the text and copy it by hand.'); }); }

	var U = { h: h, btn: btn, field: field, api: api, note: note, busy: busy, ask: ask, when: when, copy: copy, alerts: alerts, draw: function () { draw(); }, refresh: function () { return refresh(); }, view: function () { return view; }, state: function () { return S; }, setState: function (s) { S = s; },
		canvas: function (card) { var c = h('canvas', { class: 'pic', width: 4, height: 5 }); EPSOCard.draw(c, card, B.site); return c; },
		start: function (x) { E = Object.assign(blank(), JSON.parse(JSON.stringify(x))); cur = 0; go('create'); dirty = true; },
		again: function (id, b) { var p = posts.find(function (x) { return x.id === id; }); if (p) duplicate(p, b, true); } };
	var X = window.EPSOMore(U), R = window.EPSOResearch(U), G = window.EPSOGrow(U), V = window.EPSORivals(U);

	/* ---- Frame ---- */
	var TABS = { calendar: 'Calendar', plan: 'My Plan', series: 'Series', rivals: 'Competitors', research: 'Research', approve: 'Approve', create: 'Create', posts: 'Posts', inbox: 'Inbox', results: 'Results', ideas: 'Ready Ideas', accounts: 'Accounts' };
	/* owner: everything. manage: approves and publishes. make: drafts only. */
	/* Chrome offers to put the studio on the phone or computer as an app. Never redraw over words being typed. */
	var install = null;
	window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); install = e; if (view !== 'create' && view !== 'accounts') draw(); });
	var OWNER = S.me === 'owner', MANAGE = OWNER || S.me === 'manage', ADMIN = 'Ask the school admin to look at Accounts.';
	if (!OWNER) delete TABS.accounts;
	if (!MANAGE) delete TABS.inbox;
	function go(v) {
		if (dirty && view === 'create' && v !== 'create') {
			ask('Leave This Post?', 'Your last changes are not saved.', 'Leave Without Saving').then(function (y) { if (y) { dirty = false; E = null; go(v); } });
			return;
		}
		view = v; history.replaceState(null, '', '#' + v); draw(); window.scrollTo(0, 0);
	}
	/* The Create tab always means a new post. */
	function fresh() {
		if (!dirty) { E = blank(); return go('create'); }
		ask('Start A New Post?', 'Your last changes are not saved.', 'Start Without Saving').then(function (y) { if (y) { dirty = false; E = blank(); go('create'); } });
	}
	function draw() {
		if (stopPlay) stopPlay();
		var main = h('main', {}, h('div', { id: 'notes' }));
		app.replaceChildren(
			h('header', { class: 'top' }, h('div', { class: 'top-in' }, h('div', { class: 'brand' }, 'Social Studio'),
				h('nav', { class: 'nav', 'aria-label': 'Studio' }, Object.keys(TABS).map(function (k) {
					return h('button', { type: 'button', 'aria-current': k === view ? 'page' : null, onclick: function () { if (k === 'create') fresh(); else go(k); } }, TABS[k] + (k === 'approve' && waiting().length ? ' (' + waiting().length + ')' : k === 'inbox' && S.waiting ? ' (' + S.waiting + ')' : ''));
				}), install ? h('button', { type: 'button', class: 'app', onclick: function () { var x = install; install = null; x.prompt(); draw(); } }, 'Get The App') : null, OWNER ? null : h('a', { class: 'out', href: B.out }, 'Log Out')))), main);
		({ calendar: calendar, plan: plan, series: G, rivals: V, research: R, approve: approve, create: editor, posts: list, inbox: X.inbox, results: X.results, ideas: ideas, accounts: accounts })[view](main);
	}
	function alerts(main) {
		if (S.reconnect) main.append(h('div', { class: 'note bad', style: 'margin-bottom:18px' }, 'Facebook has ended the connection. ' + (OWNER ? 'Open Accounts and connect again. ' : ADMIN)));
		else if (!S.account) main.append(h('div', { class: 'note', style: 'margin-bottom:18px' }, 'Facebook and Instagram are not connected yet. You can already make and save posts. ', OWNER ? btn('Connect Now', function () { go('accounts'); }, 'small') : null));
	}

	/* The day a post belongs to. Drafts of My Plan are in the calendar too, other drafts are not. */
	function day(p) { return p.state !== 'draft' ? p.at : p.script ? p.plan : 0; }
	function empty(p) { return p.script && p.state === 'draft' && !p.media.length; }

	/* ---- Calendar ---- */
	function calendar(main) {
		alerts(main);
		var w = waiting().length;
		if (w) main.append(h('div', { class: 'note good', style: 'margin-bottom:18px' }, w + (w === 1 ? ' new post is ' : ' new posts are ') + (MANAGE ? 'ready for you. ' : 'waiting for approval. '), btn(MANAGE ? 'See And Approve' : 'See', function () { go('approve'); }, 'small')));
		var y = month.getFullYear(), m = month.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
		function step(n) { return function () { month = new Date(y, m + n, 1); draw(); }; }
		main.append(h('div', { class: 'head' }, h('h1', {}, month.toLocaleString('en-GB', { month: 'long', year: 'numeric' })),
			btn('Previous', step(-1)), btn('Today', function () { month = new Date(); month.setDate(1); draw(); }), btn('Next', step(1)), btn('New Post', function () { E = blank(); go('create'); }, 'main')));
		var g = h('div', { class: 'cal' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return h('div', { class: 'dow' }, d); }));
		var total = Math.ceil((first + days) / 7) * 7;
		for (var i = 0; i < total; i++) (function (d) {
			var mine = posts.filter(function (p) { return day(p) && new Date(day(p) * 1000).toDateString() === d.toDateString(); }).sort(function (a, b) { return day(a) - day(b); });
			g.append(h('div', { class: 'day' + (d.getMonth() !== m ? ' out' : '') + (d.toDateString() === new Date().toDateString() ? ' today' : '') + (mine.length || B.days.some(function (x) { return x.day === local(new Date(d.getTime() + 432e5)).slice(0, 10); }) ? '' : ' empty') },
				h('button', { type: 'button', class: 'n', title: 'New Post On This Day', 'data-long': ' ' + d.toLocaleString('en-GB', { month: 'short', weekday: 'short' }), onclick: function () {
					var t = new Date(d); t.setHours(18, 0, 0, 0); E = blank(); if (t > new Date()) E.at = t / 1000; go('create');
				} }, String(d.getDate())),
				B.days.filter(function (x) { return x.day === local(new Date(d.getTime() + 432e5)).slice(0, 10); }).map(function (x) { return h('span', { class: 'special' }, x.name); }),
				mine.map(function (p) { return h('button', { type: 'button', class: 'chip ' + p.state, title: p.title + ' (' + (empty(p) ? 'Needs A Video' : STATE[p.state]) + ')', onclick: function () { open(p); } },
					new Date(day(p) * 1000).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }) + ' ' + p.title); })));
		})(new Date(y, m, 1 - first + i));
		main.append(g);
		var dr = posts.filter(function (p) { return p.state === 'draft' && !p.plan; }).length;
		main.append(h('p', { class: 'muted', style: 'margin-top:14px' }, 'Press a date to make a post for that day. ', dr ? h('a', { href: '#posts', onclick: function (e) { e.preventDefault(); filter = 'todo'; go('posts'); } }, dr + (dr === 1 ? ' Draft Is Waiting' : ' Drafts Are Waiting')) : ''));
	}

	/* ---- Posts ---- */
	function picture(p) {
		if (p.kind !== 'picture' && p.slides.length) {
			var s = h('canvas', { class: 'pic', width: 4, height: 5 });
			if (p.kind === 'carousel') EPSOCard.draw(s, Object.assign({}, p.slides[0], { size: 'portrait' }), B.site); else EPSOReel.still(s, p, B.site, 0);
			return s;
		}
		if (p.media[0]) return p.media[0].thumb ? h('img', { class: 'pic', src: p.media[0].thumb, alt: '', loading: 'lazy' }) : h('video', { class: 'pic', src: p.media[0].url, muted: true, preload: 'metadata' });
		var c = h('canvas', { class: 'pic', width: 4, height: 5 });
		if (p.card && p.card.on !== false && p.card.headline) EPSOCard.draw(c, p.card, B.site);
		return c;
	}
	function results(p) {
		return Object.keys(p.results).map(function (t) {
			var r = p.results[t], n = X.PLACE[t];
			if (r.state === 'done') return h('p', {}, n + ': ', r.link ? h('a', { href: r.link, target: '_blank', rel: 'noopener' }, 'See The Post') : 'Published');
			if (r.state === 'failed') return h('p', { class: 'err' }, n + ': ' + r.error);
			return h('p', { class: 'muted' }, n + ': getting ready');
		});
	}
	/* Auto Pilot drafts have their own page. */
	function inside(p, f) { return f[1].indexOf(p.state) > -1 && !(f[2] && p.plan); }
	function list(main) {
		alerts(main);
		var F = { todo: ['Drafts', ['draft'], true], scheduled: ['Scheduled', ['scheduled', 'publishing']], problem: ['Need Attention', ['failed', 'partly']], done: ['Published', ['published']] };
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Posts'), Object.keys(F).map(function (k) {
			var n = posts.filter(function (p) { return inside(p, F[k]); }).length;
			return btn(F[k][0] + ' (' + n + ')', function () { filter = k; draw(); }, 'small' + (k === filter ? ' main' : ''));
		})));
		var show = posts.filter(function (p) { return inside(p, F[filter]); }).sort(function (a, b) { return filter === 'scheduled' ? a.at - b.at : (b.at || b.id) - (a.at || a.id); });
		if (!show.length) return main.append(h('div', { class: 'panel stack' }, h('p', {}, 'Nothing here yet.'), h('div', { class: 'row' }, btn('Open Ready Ideas', function () { go('ideas'); }, 'main'))));
		main.append(h('div', { class: 'grid' }, show.map(function (p) {
			var edit = ['draft', 'scheduled', 'failed'].indexOf(p.state) > -1;
			return h('article', { class: 'item' }, picture(p),
				h('div', { class: 'body' }, h('div', { class: 'row', style: 'gap:6px' }, pill(p.state), p.kind !== 'picture' ? h('span', { class: 'pill' }, X.KIND[p.kind]) : null), h('h3', {}, p.title), p.at && p.state !== 'draft' ? h('p', { class: 'muted' }, when(p.at)) : null, results(p)),
				h('div', { class: 'foot' }, btn(edit ? 'Open' : 'View', function () { open(p); }, 'small main'), btn('Duplicate', function (e) { duplicate(p, e.target); }, 'small'),
					p.state !== 'publishing' ? btn('Delete', function (e) { remove(p, e.target); }, 'small bad') : null));
		})));
	}
	function duplicate(p, b, fresh) {
		var next = { purple: 'pink', pink: 'blush', blush: 'cream', cream: 'purple' }, paint = function (c) { return fresh && c ? Object.assign({}, c, { color: next[c.color], media: 0 }) : c; };
		busy(b, 'Copying', function () {
			return api('POST', 'epso/v1/posts', { title: p.title, caption: p.caption, caption_ig: p.caption_ig, link: p.link, targets: p.targets, card: paint(p.card), kind: p.kind, slides: p.slides.map(paint), voice: p.voice ? p.voice.id : 0, times: p.times, tune: p.tune, yt: p.yt, made: fresh ? { key: '', ids: [] } : p.made || undefined,
				media: p.media.filter(function (m) { return !fresh || (p.kind === 'picture' && !(p.card && m.id === p.card.media)); }).map(function (m) { return m.id; }) }).then(function (n) { keep(n); open(n); });
		});
	}
	function remove(p, b) {
		ask('Delete This Post?', p.state === 'published' || p.state === 'partly' ? 'It goes away from this list only. The post on Facebook and Instagram stays.' : 'The post goes away from this studio.', 'Delete').then(function (y) {
			if (y) busy(b, 'Deleting', function () { return api('DELETE', 'epso/v1/posts/' + p.id).then(function () { posts = posts.filter(function (x) { return x.id !== p.id; }); if (E && E.id === p.id) { E = null; dirty = false; go('posts'); } else draw(); note('Deleted.', 'good'); }); });
		});
	}

	/* ---- Auto Pilot: approve a week at once ---- */
	function waiting() { return posts.filter(function (p) { return p.state === 'draft' && p.plan && !empty(p); }).sort(function (a, b) { return a.plan - b.plan; }); }
	/* Play a reel, or turn the pages of a carousel, in a window. */
	function watchIt(p) {
		var cv = h('canvas', { class: 'show' + (p.kind === 'video' ? ' flat' : '') }), i = 0, stop = null;
		var d = h('dialog', { class: 'player', onclose: function () { if (stop) stop(); d.remove(); } }, cv, h('div', { class: 'row', style: 'margin-top:12px' }, p.kind === 'carousel' ? [btn('Back', function () { turn(-1); }, 'small'), btn('Next', function () { turn(1); }, 'small main')] : null, btn('Close', function () { d.close(); }, 'small')));
		function turn(n) { i = (i + n + p.slides.length) % p.slides.length; EPSOCard.draw(cv, Object.assign({}, p.slides[i], { size: 'portrait' }), B.site); }
		document.body.append(d); d.showModal();
		if (p.kind === 'carousel') return turn(0);
		EPSOReel.still(cv, p, B.site, 0);
		(p.voice ? EPSOReel.voice(p.voice.url) : Promise.resolve(null)).then(function (v) { if (d.open) stop = EPSOReel.play(cv, p, B.site, v); }, function (e) { d.close(); note(e.message); });
	}
	function yes(p) {
		var c = JSON.parse(JSON.stringify(p));
		return store(c).then(function (s) { keep(s); return api('POST', 'epso/v1/posts/' + p.id + '/approve'); }).then(function (s) { keep(s); });
	}
	function ready(list) { if ((S.account && !S.reconnect) || (S.youtube && list && list.every(function (p) { return p.targets.join() === 'youtube'; }))) return true; note(OWNER ? 'Connect Facebook and Instagram in Accounts first. Your posts stay here until then.' : 'Facebook and Instagram are not connected. ' + ADMIN); }
	function approve(main) {
		alerts(main);
		var all = waiting(), good = all.filter(function (p) { return !p.warnings.length; });
		main.append(h('div', { class: 'head' }, h('h1', {}, MANAGE ? 'Approve' : 'Waiting For Approval'), MANAGE && good.length ? btn('Approve All (' + good.length + ')', function (e) {
			if (!ready(good)) return;
			var b = e.target;
			ask('Approve ' + good.length + (good.length === 1 ? ' Post?' : ' Posts?'), 'Each one is published by itself on its day. You can still change or stop it before that. The reels are made now, so keep this page open until it is finished.', 'Approve All').then(function (y) {
				if (!y) return;
				var done = 0;
				app.querySelectorAll('main button').forEach(function (x) { x.disabled = true; });
				good.reduce(function (q, p) { return q.then(function () { b.textContent = 'Approving ' + (done + 1) + ' Of ' + good.length; return yes(p).then(function () { done++; }); }); }, Promise.resolve()).then(function () {
					var left = waiting().length; if (left) draw(); else go('calendar');
					note(done + (done === 1 ? ' post is' : ' posts are') + ' in the calendar.' + (left ? ' Please check the ones that are left.' : ''), 'good');
				}, function (x) { draw(); note('Approved: ' + done + ' of ' + good.length + '. Then it stopped: ' + x.message); });
			});
		}, 'main') : null));
		if (!all.length) return main.append(h('div', { class: 'panel stack' }, h('p', {}, S.auto.on ? 'Nothing is waiting. Auto Pilot brings new posts every Friday, one for each day of the next week.' : 'Auto Pilot is off. You can switch it on in Accounts.')));
		main.append(h('p', { class: 'muted', style: 'margin:-8px 0 18px' }, 'Nothing is published until you approve it. If a day passes, the post moves to the next free day.'), h('div', { class: 'grid' }, all.map(function (p) {
			return h('article', { class: 'item' }, picture(p),
				h('div', { class: 'body' }, p.kind !== 'picture' ? h('div', {}, h('span', { class: 'pill' }, X.KIND[p.kind] + ', ' + p.slides.length + ' Slides')) : null, h('h3', {}, p.plan * 1000 > Date.now() ? when(p.plan) : 'Next Free Day'), p.warnings.map(function (w) { return h('div', { class: 'note' }, w); }), h('div', { class: 'words' }, p.caption)),
				h('div', { class: 'foot' }, !MANAGE ? null : btn('Approve', function (e) { if (ready([p])) busy(e.target, 'Approving', function () { return yes(p).then(function () { draw(); note('Approved.', 'good'); }); }); }, 'small main'),
					p.kind !== 'picture' ? btn(p.kind === 'carousel' ? 'See Slides' : 'Watch', function () { watchIt(p); }, 'small') : p.script ? btn('Watch', function () { watchFile(p); }, 'small') : null, btn('Change', function () { open(p); }, 'small'), btn('Delete', function (e) { remove(p, e.target); }, 'small bad')));
		})));
	}

	/* ---- My Plan: the approved scripts, one draft for each, waiting for its video ---- */
	function watchFile(p) {
		var d = h('dialog', { class: 'player', onclose: function () { d.remove(); } }, h('video', { class: 'show', src: p.media[0].url, controls: '', playsinline: '' }), h('div', { class: 'row', style: 'margin-top:12px' }, btn('Close', function () { d.close(); }, 'small')));
		document.body.append(d); d.showModal();
	}
	function addVideo(p, file) {
		note('Uploading the video. Please keep this page open.', '');
		return upload(file).then(function (m) {
			if (m.type !== 'video') throw new Error('Choose a video file (MP4).');
			return api('POST', 'epso/v1/posts/' + p.id, { media: [m.id] });
		}).then(function (n) { keep(n); draw(); note('The video of "' + n.title + '" is in. ' + (MANAGE ? 'You can approve it now.' : 'It waits for approval now.'), 'good'); }).catch(function (x) { note(x.message); });
	}
	function plan(main) {
		var P = B.plan, post = function (x) { return posts.find(function (p) { return p.script === x.no; }); }, made = P.scripts.filter(post), left = P.scripts.length - made.length;
		var moving = made.filter(function (x) { return post(x).state === 'draft'; }).length;
		var t = new Date(); t.setDate(t.getDate() + 1);
		var date = h('input', { type: 'date', value: P.start || '2027-01-18', min: local(t).slice(0, 10) });
		alerts(main);
		main.append(h('div', { class: 'head' }, h('h1', {}, 'My Plan')),
			h('section', { class: 'panel stack', style: 'margin-bottom:18px' },
				h('p', {}, P.scripts.length + ' approved video scripts. Each one gets its own day. When its video is ready, add it here, then approve it. Auto Pilot fills the days in between.'),
				MANAGE && (left || moving) ? h('div', { class: 'row', style: 'align-items:end' }, field('First Day', date), btn(left ? 'Put In The Calendar' : 'Move To This First Day', function (e) {
					if (!date.value) return note('Choose the first day.');
					busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/plan/start', { start: date.value }).then(function (r) { B.plan = r.plan; r.posts.forEach(keep); draw(); note('The plan is in the calendar. Nothing is published before you approve it.', 'good'); }); });
				}, 'main')) : null));
		main.append(h('div', { class: 'grid' }, P.scripts.map(function (x) {
			var p = post(x), draft = p && p.state === 'draft', words = h('details', {}, h('summary', {}, 'Script'), h('div', { class: 'words' }, x.say));
			return h('article', { class: 'item' }, p && p.media[0] ? picture(p) : null,
				h('div', { class: 'body' }, h('div', { class: 'row', style: 'gap:6px' }, h('span', { class: 'pill' }, x.series), p ? empty(p) ? h('span', { class: 'pill scheduled' }, 'Needs A Video') : draft ? h('span', { class: 'pill published' }, 'Ready To Approve') : pill(p.state) : null),
					h('h3', {}, x.no + '. ' + x.title), h('p', { class: 'muted' }, p ? draft && p.plan * 1000 < Date.now() ? 'Next Free Day' : when(day(p)) : 'Day ' + x.day), x.hook ? h('p', {}, x.hook) : null, words),
				h('div', { class: 'foot' }, draft ? h('label', { class: 'btn small' + (empty(p) ? ' main' : '') }, empty(p) ? 'Add Video' : 'Change Video', h('input', { type: 'file', accept: 'video/mp4,video/quicktime', style: 'position:absolute;opacity:0;width:1px;height:1px', onchange: function (e) { if (e.target.files[0]) addVideo(p, e.target.files[0]); } })) : null,
					draft && !empty(p) ? btn(MANAGE ? 'See And Approve' : 'See', function () { go('approve'); }, 'small main') : null, p ? btn('Open', function () { open(p); }, 'small') : null, btn('Copy Script', function () { copy(x.say); }, 'small')));
		})));
	}

	/* ---- Ready ideas ---- */
	function ideas(main) {
		var cats = ['From The Blog']; B.ideas.forEach(function (i) { if (cats.indexOf(i.cat) < 0) cats.push(i.cat); });
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Ready Ideas'), [''].concat(cats).map(function (c) { return btn(c || 'All', function () { cat = c; draw(); }, 'small' + (c === cat ? ' main' : '')); })));
		if (cat === 'From The Blog') { var bx = h('div', { class: 'grid' }); main.append(bx); return X.blog(bx); }
		var used = posts.map(function (p) { return p.title; });
		main.append(h('div', { class: 'grid' }, B.ideas.filter(function (i) { return !cat || i.cat === cat; }).map(function (i, n) {
			var card = Object.assign({ color: ['purple', 'blush', 'pink', 'cream'][n % 4], size: 'portrait', on: true, media: 0 }, i.card), c = h('canvas', { class: 'pic', width: 4, height: 5, role: 'img', 'aria-label': i.title });
			EPSOCard.draw(c, card, B.site);
			return h('article', { class: 'item' }, c, h('div', { class: 'body' }, h('div', {}, h('span', { class: 'pill' }, i.cat), used.indexOf(i.title) > -1 ? h('span', { class: 'muted' }, ' Already Used') : null), h('h3', {}, i.title)),
				h('div', { class: 'foot' }, btn('Use This Idea', function () { E = blank(); E.title = i.title; E.caption = i.caption; E.card = JSON.parse(JSON.stringify(card)); go('create'); dirty = true; }, 'small main')));
		})));
	}

	/* ---- Create ---- */
	function blank() {
		return { id: 0, title: '', caption: '', link: '', targets: ['facebook', 'instagram'], media: [], state: 'draft', at: 0, results: {}, warnings: [], kind: 'picture', slides: [], voice: null, times: [], tune: true, made: null, caption_ig: '', yt: {},
			card: { style: 'bold', color: 'purple', size: 'portrait', tag: 'English Tip', headline: '', sub: '', points: [], on: true, media: 0 } };
	}
	function open(p) { E = JSON.parse(JSON.stringify(p)); if (!E.card) E.card = Object.assign(blank().card, { on: false }); if (E.state === 'draft') E.at = E.plan || 0; cur = 0; dirty = false; go('create'); }

	function upload(file) {
		if (file.size > B.maxUpload) return Promise.reject(new Error('This file is too big for the website. The limit is ' + Math.floor(B.maxUpload / 1048576) + ' MB.'));
		var f = new FormData(); f.append('file', file, file.name);
		return api('POST', 'wp/v2/media', null, f).then(function (m) {
			var s = m.media_details && m.media_details.sizes || {};
			return { id: m.id, url: m.source_url, thumb: m.media_type === 'image' ? (s.medium || {}).source_url || m.source_url : '', type: m.mime_type.indexOf('video') === 0 ? 'video' : 'image' };
		});
	}
	/* Slides > pictures of a carousel, or one video. Made again only when something in them changed. */
	function settleSlides(E) {
		E.slides = E.slides.filter(function (s) { return s.headline || (s.points || []).some(Boolean); });
		if (E.slides.length < 2) return Promise.reject(new Error('Write at least 2 slides with a headline.'));
		var text = JSON.stringify([E.kind, E.slides, E.voice ? E.voice.id : 0, E.times, E.tune]), n = 5381; for (var i = 0; i < text.length; i++) n = (n * 33 ^ text.charCodeAt(i)) >>> 0;
		var key = n.toString(36) + '-' + text.length, had = E.made && E.made.key === key ? E.made.ids : [];
		if (had.length && had.every(function (id) { return E.media.some(function (m) { return m.id === id; }); })) return Promise.resolve();
		function say(t) { var x = document.getElementById('notes'); if (x) x.replaceChildren(h('div', { class: 'note', role: 'status' }, t)); }
		var work = E.kind === 'carousel' ? E.slides.reduce(function (q, s, i) { return q.then(function (l) { say('Making picture ' + (i + 1) + ' of ' + E.slides.length + '.'); return EPSOCard.file(Object.assign({}, s, { size: 'portrait' }), B.site).then(upload).then(function (m) { return l.concat(m); }); }); }, Promise.resolve([]))
			: film(E, say).then(function (f) { say('Uploading the video (' + (f.size / 1048576).toFixed(1) + ' MB).'); return upload(f); }).then(function (m) { return [m]; });
		return work.then(function (l) { E.media = l; E.made = { key: key, ids: l.map(function (m) { return m.id; }) }; say(''); var x = document.getElementById('notes'); if (x) x.replaceChildren(); });
	}
	function film(E, say) {
		return (E.voice ? EPSOReel.voice(E.voice.url) : Promise.resolve(null)).then(function (v) { return EPSOReel.make(E, B.site, v, function (x) { say('Making the video: ' + Math.round(x * 100) + '%. Please keep this page open.'); }); });
	}
	/* Turn the design into a picture in the post, or take the old one away. */
	function settleCard(E) {
		if (E.kind !== 'picture') return settleSlides(E);
		var c = E.card, at = E.media.findIndex(function (m) { return m.id === c.media; }), want = c.on && c.headline;
		if (!want) { if (at > -1) E.media.splice(at, 1); c.media = 0; return Promise.resolve(); }
		if (at > -1 && !c.changed) return Promise.resolve();
		return EPSOCard.file(c, B.site).then(upload).then(function (m) {
			if (at > -1) E.media[at] = m; else E.media.unshift(m);
			c.media = m.id; c.changed = false;
		});
	}
	function store(E) {
		return settleCard(E).then(function () {
			var c = Object.assign({}, E.card); delete c.changed;
			return api('POST', 'epso/v1/posts' + (E.id ? '/' + E.id : ''), { title: E.title, caption: E.caption, link: E.link, targets: E.targets, card: c, media: E.media.map(function (m) { return m.id; }),
				kind: E.kind, slides: E.slides, voice: E.voice ? E.voice.id : 0, times: E.times, tune: E.tune, made: E.made || undefined, caption_ig: E.caption_ig, yt: E.yt });
		});
	}
	function save() {
		return store(E).then(function (p) { keep(p); var at = E.at; open(p); if (!E.at || E.state === 'draft') E.at = at; draw(); return p; });
	}

	function slide(color) { return { style: 'bold', color: color, tag: '', headline: '', sub: '', points: [], say: '' }; }
	function editor(main) {
		if (!E) E = blank();
		var multi = E.kind !== 'picture', moving = E.kind === 'reel' || E.kind === 'video';
		if (multi && !E.slides.length) E.slides = [Object.assign(slide('purple'), { tag: 'English Tip' }), slide('blush'), slide('pink')];
		cur = Math.max(0, Math.min(cur, E.slides.length - 1));
		var locked = ['published', 'partly', 'publishing'].indexOf(E.state) > -1 || !MANAGE && E.state !== 'draft', c = multi ? E.slides[cur] : E.card, cv = h('canvas', { role: 'img', 'aria-label': 'Picture preview' });
		var stage = h('div'), cap = h('div', { class: 'cap' }), count = h('span', { class: 'muted' }), pointsBox = h('div', { class: 'stack', style: 'gap:8px' }), strip = h('div', { class: 'thumbs' });
		function touch() { dirty = true; }

		function preview() {
			var own = E.media.filter(function (m) { return m.id !== c.media; }), design = c.on && c.headline && !locked;
			if (stopPlay) stopPlay();
			if (multi && E.slides.length) { if (!cv.isConnected) stage.replaceChildren(cv); if (moving) EPSOReel.still(cv, E, B.site, cur); else EPSOCard.draw(cv, Object.assign({}, c, { size: 'portrait' }), B.site); }
			else if (design) { if (!cv.isConnected) stage.replaceChildren(cv); EPSOCard.draw(cv, c, B.site); }
			else {
				var m = locked ? E.media[0] : own[0];
				stage.replaceChildren(m ? (m.type === 'video' ? h('video', { src: m.url, controls: '' }) : h('img', { src: m.url, alt: 'Picture in this post' })) : h('p', { class: 'muted', style: 'padding:40px 14px;text-align:center' }, 'No picture yet'));
			}
			cap.textContent = E.caption + (E.link && !E.media.length && !design && !multi ? '\n\n' + E.link : '');
			var tags = (E.caption.match(/#[\p{L}\p{N}_]+/gu) || []).length;
			count.textContent = Array.from(E.caption).length + ' of 2,200 characters, ' + tags + ' of 30 hashtags';
		}
		function changed() { if (!multi) c.changed = true; touch(); preview(); }
		function text(label, key, obj, fn, attrs) { return field(label, h('input', Object.assign({ type: 'text', value: obj[key], oninput: function (e) { obj[key] = e.target.value; fn(); } }, attrs || {}))); }

		function points() {
			var style = c.style, labels = style === 'compare' ? ['Wrong Sentence', 'Right Sentence'] : style === 'word' ? ['Example Sentence'] : style === 'list' ? ['Point 1', 'Point 2', 'Point 3', 'Point 4', 'Point 5'] : [];
			pointsBox.replaceChildren.apply(pointsBox, labels.map(function (l, i) {
				return field(l, h('input', { type: 'text', value: c.points[i] || '', oninput: function (e) { while (c.points.length < i) c.points.push(''); c.points[i] = e.target.value; changed(); } }));
			}));
		}
		function thumbs() {
			if (multi) return;
			strip.replaceChildren.apply(strip, E.media.map(function (m, i) {
				if (m.id === c.media) return '';
				return h('div', { class: 'thumb' }, m.thumb ? h('img', { src: m.thumb, alt: 'Picture ' + (i + 1) }) : h('div', { class: 'vid' }, 'Video'),
					h('div', { class: 'row' }, i && E.media[i - 1].id !== c.media ? h('button', { type: 'button', onclick: function () { E.media.splice(i - 1, 0, E.media.splice(i, 1)[0]); touch(); thumbs(); preview(); } }, 'Earlier') : null,
						h('button', { type: 'button', onclick: function () { E.media.splice(i, 1); touch(); thumbs(); preview(); } }, 'Remove')));
			}));
		}

		/* Claude */
		var ai = { topic: '', language: 'mix', audience: 'all', count: '3', kind: E.kind };
		var aiBox = h('details', { class: 'panel' }, h('summary', {}, 'Write With Claude'), S.has_ai ? h('div', { class: 'stack' },
			field('What Should The Posts Be About?', h('textarea', { placeholder: 'For example: phonics tips for parents, or leave empty for a useful mix', oninput: function (e) { ai.topic = e.target.value; } })),
			h('div', { class: 'two' }, field('What Kind', select(X.KIND, ai.kind, function (v) { ai.kind = v; })), h('span', { class: 'muted', style: 'align-self:end' }, 'A long video is always one at a time.')),
			h('div', { class: 'three' }, field('For Whom', select({ all: 'Everyone', parents: 'Parents', adults: 'Teens And Adults', pros: 'Professionals', ielts: 'IELTS Students' }, 'all', function (v) { ai.audience = v; })),
				field('Language', select({ mix: 'Roman Urdu And English', roman: 'Roman Urdu', urdu: 'Urdu', en: 'English' }, 'mix', function (v) { ai.language = v; })),
				field('How Many Posts', select({ 1: '1', 3: '3', 5: '5', 7: '7' }, '3', function (v) { ai.count = v; }))),
			h('div', { class: 'row' }, btn('Write Posts', function (e) {
				busy(e.target, 'Writing, Up To 2 Minutes', function () {
					return api('POST', 'epso/v1/ai', ai).then(function (n) { n.forEach(keep); filter = 'todo'; if (dirty) note('New drafts in Posts: ' + n.length + '.', 'good'); else { E = null; go('posts'); note('New drafts: ' + n.length + '. Read each one before you publish it.', 'good'); } });
				});
			}, 'main'), h('span', { class: 'muted' }, 'New posts are saved as drafts. Nothing is published by itself.'))
		) : h('p', {}, 'Add your Claude API key in Accounts to use this. Ready Ideas work without a key. ', btn('Open Accounts', function () { go('accounts'); }, 'small')));

		/* Picture */
		var design = h('div', { class: 'stack' },
			h('div', { class: 'three' },
				field('Design', select({ bold: 'Big Message', list: 'List', compare: 'Wrong And Right', word: 'Word Of The Day', quote: 'Thought' }, c.style, function (v) { c.style = v; points(); changed(); })),
				field('Colour', select({ purple: 'Purple', pink: 'Pink', blush: 'Baby Pink', cream: 'Cream' }, c.color, function (v) { c.color = v; changed(); })),
				multi ? null : field('Size', select({ portrait: 'Portrait', square: 'Square', landscape: 'Landscape' }, c.size, function (v) { c.size = v; changed(); }))),
			h('div', { class: 'two' }, text('Small Tag', 'tag', c, changed, { maxlength: 30 }), text('Headline', 'headline', c, changed, { maxlength: 90 })),
			text('Line Under The Headline', 'sub', c, changed, { maxlength: 110 }), pointsBox,
			moving ? field('What You Say On This Slide', h('textarea', { rows: 2, style: 'min-height:64px', value: c.say || '', oninput: function (e) { c.say = e.target.value; touch(); } })) : null,
			multi ? null : h('div', { class: 'row' }, btn('Add This And Design Another', function (e) {
				if (!c.headline) return note('Write a headline first.');
				if (E.media.length > 9) return note('A post can have 10 pictures at most.');
				busy(e.target, 'Adding', function () { return settleCard(E).then(function () {
					var m = E.media.splice(E.media.findIndex(function (x) { return x.id === c.media; }), 1)[0]; E.media.push(m);
					Object.assign(c, { media: 0, headline: '', sub: '', points: [], changed: true }); touch(); draw(); note('Added. Now write the next picture. The new design will be the first picture.', 'good'); }); });
			}, 'small')));
		design.hidden = !multi && !c.on;
		function turn(i) { cur = i; draw(); }
		var nav = multi ? h('div', { class: 'stack' }, h('div', { class: 'row', style: 'gap:6px' }, E.slides.map(function (s, i) { return h('button', { type: 'button', class: 'dot', 'aria-current': i === cur ? 'true' : null, title: s.headline || 'Empty slide', onclick: function () { turn(i); } }, String(i + 1)); }),
				E.slides.length < { carousel: 10, reel: 15, video: 60 }[E.kind] ? btn('Add Slide', function () { E.slides.splice(cur + 1, 0, slide(['purple', 'blush', 'pink', 'cream'][E.slides.length % 4])); touch(); turn(cur + 1); }, 'small') : null),
			h('div', { class: 'row' }, cur ? btn('Move Earlier', function () { E.slides.splice(cur - 1, 0, E.slides.splice(cur, 1)[0]); touch(); turn(cur - 1); }, 'small') : null, E.slides.length > 2 ? btn('Delete This Slide', function () { E.slides.splice(cur, 1); touch(); turn(Math.max(0, cur - 1)); }, 'small bad') : null)) : null;
		function voiceFile(f, marks) { note('Saving your voice.', ''); return EPSOReel.wav(f).catch(function () { throw new Error('This sound could not be opened. Use an MP3, M4A or WAV file.'); }).then(upload).then(function (m) { E.voice = m; E.times = marks || []; E.warnings = E.warnings.filter(function (w) { return w.indexOf('has no voice') < 0; }); touch(); draw(); note('Your voice is in. Press Play to hear it.', 'good'); }).catch(function (x) { note(x.message); }); }
		var voice = moving ? h('section', { class: 'panel stack' }, h('h2', {}, 'Voice And Music'),
			h('p', { class: 'muted' }, E.voice ? 'The words you say are also shown on the video.' : E.kind === 'video' ? 'A long video needs your voice. Read the words slide by slide.' : 'A reel works with music only, but your own voice makes it warmer.'),
			E.voice ? h('audio', { src: E.voice.url, controls: '', style: 'width:100%' }) : null,
			h('div', { class: 'row' }, btn(E.voice ? 'Record Again' : 'Record My Voice', function () { if (!E.slides.every(function (s) { return s.headline; })) return note('Every slide needs a headline first.'); X.record(E, voiceFile); }, E.voice ? 'small' : 'small main'),
				h('label', { class: 'btn small' }, 'Add A Voice File', h('input', { type: 'file', accept: 'audio/*', style: 'position:absolute;opacity:0;width:1px;height:1px', onchange: function (e) { if (e.target.files[0]) voiceFile(e.target.files[0]); } })),
				btn('Copy The Script', function () { copy(E.slides.map(function (s, i) { return (i + 1) + '. ' + (s.say || s.headline); }).join('\n')); }, 'small'),
				E.voice ? btn('Remove Voice', function () { E.voice = null; E.times = []; touch(); draw(); }, 'small bad') : null),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: E.tune, onchange: function (e) { E.tune = e.target.checked; touch(); } }), 'Soft Music (Our Own, No Licence Needed)')) : null;
		var kinds = h('div', { class: 'row' }, Object.keys(X.KIND).map(function (k) { return btn(X.KIND[k], function () {
			if (k === E.kind) return;
			if (k !== 'picture' && !E.slides.length && E.card.headline) E.slides = [Object.assign(slide(E.card.color), { style: E.card.style, tag: E.card.tag, headline: E.card.headline, sub: E.card.sub, points: E.card.points.slice() }), slide('blush'), slide('pink')];
			E.kind = k; E.media = []; E.card.media = 0; E.made = null; E.card.on = k === 'picture'; cur = 0;
			E.targets = k === 'video' ? ['youtube'] : k === 'reel' && S.youtube ? ['facebook', 'instagram', 'youtube'] : ['facebook', 'instagram'];
			touch(); draw();
		}, 'small' + (k === E.kind ? ' main' : '')); }));
		var pic = multi ? h('section', { class: 'panel stack' }, h('h2', {}, 'Slide ' + (cur + 1) + ' Of ' + E.slides.length), nav, design) : h('section', { class: 'panel stack' }, h('h2', {}, 'Picture Or Video'),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: c.on, onchange: function (e) { c.on = e.target.checked; design.hidden = !c.on; changed(); } }), 'Design A Picture'), design,
			h('div', { class: 'row' }, h('label', { class: 'btn small' }, 'Add My Photo Or Video', h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime', multiple: '', style: 'position:absolute;opacity:0;width:1px;height:1px', onchange: function (e) {
				var files = Array.from(e.target.files), i = e.target; note('Uploading.', '');
				files.reduce(function (q, f) { return q.then(function () { return upload(f).then(function (m) {
					if (m.type === 'video') { c.on = false; E.media = [m]; } else E.media.push(m);
				}); }); }, Promise.resolve()).then(function () { touch(); draw(); note('Added.', 'good'); }).catch(function (x) { i.value = ''; thumbs(); preview(); note(x.message); });
			} })), h('span', { class: 'muted' }, 'Up to 10 pictures, or 1 video.')), strip);

		var play = moving ? h('div', { class: 'row', style: 'padding:12px 14px 0' }, btn('Play', function (e) {
			var b = e.target; if (stopPlay) return stopPlay();
			(E.voice ? EPSOReel.voice(E.voice.url) : Promise.resolve(null)).then(function (v) { b.textContent = 'Stop'; stopPlay = EPSOReel.play(cv, E, B.site, v); stopPlay.done = function () { stopPlay = null; b.textContent = 'Play'; }; }).catch(function (x) { note(x.message); });
		}, 'small main')) : null;

		/* When */
		var min = new Date(Date.now() + 5 * 6e4), start = E.at * 1000 > Date.now() ? new Date(E.at * 1000) : (function () { var t = new Date(); t.setHours(18, 0, 0, 0); if (t < min) t.setDate(t.getDate() + 1); return t; })();
		var time = h('input', { type: 'datetime-local', value: local(start), min: local(min), onchange: function () { if (time.value) E.at = new Date(time.value) / 1000; } });
		function places() { return E.targets.map(function (t) { return t === 'youtube' ? 'YouTube (' + (S.youtube || {}).name + ')' : t === 'facebook' ? 'Facebook (' + S.account.page_name + ')' : 'Instagram (@' + S.account.ig_name + ')'; }).join(' and '); }
		function send(path, body) { return api('POST', 'epso/v1/posts/' + E.id + '/' + path, body || {}).then(function (p) { keep(p); open(p); watch(); return p; }, function (x) { return refresh().then(function () { throw x; }, function () { throw x; }); }); }
		function said(p) {
			if (p.state === 'published') note('Published.', 'good');
			else if (p.state === 'publishing') note('On its way. The file is still being sent or prepared; this page will show when it is live.', 'good');
			else note('This post was not published everywhere. The reason is shown below.');
		}
		var needs = function () { if (E.targets.every(function (t) { return t === 'youtube' ? S.youtube : S.account; })) return true; note('Connect ' + (E.targets.indexOf('youtube') > -1 && !S.youtube ? 'YouTube' : 'Facebook and Instagram') + ' first (Accounts). Your post can be saved as a draft.'); };
		var unsure = Object.keys(E.results).some(function (t) { return E.results[t].unsure; });
		var actions = h('section', { class: 'panel stack' }, h('h2', {}, locked ? STATE[E.state] : 'Publish'),
			E.state !== 'draft' ? h('div', { class: 'row' }, pill(E.state), E.at ? h('span', { class: 'muted' }, when(E.at)) : null) : null, results(E),
			(E.warnings || []).map(function (w) { return h('div', { class: 'note' }, w); }),
			locked ? null : [h('div', { class: 'row' }, (E.kind === 'video' ? ['youtube', 'facebook'] : S.youtube || E.targets.indexOf('youtube') > -1 ? ['facebook', 'instagram', 'youtube'] : ['facebook', 'instagram']).map(function (t) {
				return h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: E.targets.indexOf(t) > -1, onchange: function (e) { E.targets = E.targets.filter(function (x) { return x !== t; }); if (e.target.checked) E.targets.push(t); touch(); draw(); } }), X.PLACE[t]);
			})),
			E.state === 'failed' ? null : field('Date And Time', time),
			!MANAGE ? h('div', { class: 'row' }, btn('Send For Approval', function (e) {
				var at = Math.floor(new Date(time.value) / 1000); if (!at) return note('Choose a date and time.');
				busy(e.target, 'Sending', function () { return save().then(function () { return send('ask', { at: at }); }).then(function () { note('Sent. It waits on the Approve page. Nothing is published before the school admin approves it.', 'good'); }); });
			}, 'main'), btn('Save', function (e) { busy(e.target, 'Saving', function () { return save().then(function () { note('Saved.', 'good'); }); }); })) : h('div', { class: 'row' },
				E.state === 'failed' ? null : btn(E.state === 'scheduled' ? 'Save And Keep Scheduled' : 'Schedule', function (e) {
					if (!needs()) return; var at = Math.floor(new Date(time.value) / 1000); if (!at) return note('Choose a date and time.');
					busy(e.target, 'Scheduling', function () { return save().then(function () { return send('schedule', { at: at }); }).then(function (p) { note('Scheduled for ' + when(p.at) + '.', 'good'); }); });
				}, 'main'),
				E.state === 'failed' ? null : btn('Publish Now', function (e) {
					if (!needs()) return; if (!E.targets.length) return note('Choose where this post goes.');
					ask('Publish Now?', 'This post goes live for everyone on ' + places() + '.', 'Publish Now').then(function (y) { if (y) busy(e.target, 'Publishing', function () { return save().then(function () { return send('publish'); }).then(said); }); });
				}),
				btn(E.state === 'scheduled' ? 'Move Back To Drafts' : 'Save', function (e) {
					busy(e.target, 'Saving', function () { return save().then(function () { return E.state === 'scheduled' ? send('unschedule') : 0; }).then(function () { note('Saved.', 'good'); }); });
				}))],
			MANAGE && ['failed', 'partly'].indexOf(E.state) > -1 ? btn('Try Again', function (e) {
				ask('Try Again?', (unsure ? 'First look at your page: the post may already be there, and then this would post it twice. ' : '') + 'Only the places that did not work are sent again.', 'Try Again').then(function (y) {
					if (y) busy(e.target, 'Publishing', function () { return (E.state === 'failed' ? save() : Promise.resolve()).then(function () { return send('retry'); }).then(said); });
				});
			}, 'main') : null,
			E.id ? h('div', { class: 'row' }, btn('Duplicate', function (e) { duplicate(E, e.target); }, 'small'), E.state !== 'publishing' && (MANAGE || !locked) ? btn('Delete', function (e) { remove(E, e.target); }, 'small bad') : null) : null);

		/* Other apps */
		function full() { return E.caption + (E.link ? '\n\n' + E.link : ''); }
		var share = h('details', { class: 'panel' }, h('summary', {}, 'Share On WhatsApp, TikTok Or LinkedIn'), h('div', { class: 'stack' },
			h('p', { class: 'muted' }, 'These are posted by hand: copy the caption, save the picture or video, then open the app. TikTok does not let a new app publish for everyone before a long check, so this is the quick way.'),
			h('div', { class: 'row' }, btn('Copy Caption', function () { copy(full()); }, 'small'), btn(moving ? 'Save Video' : 'Save Picture', function (e) {
				busy(e.target, 'Saving', function () {
					var get = moving && !(locked && E.media[0]) ? film(E, function (t) { e.target.textContent = t.split('.')[0]; }) : !multi && c.on && c.headline && !locked ? EPSOCard.file(c, B.site) : E.media[0] ? fetch(E.media[0].url).then(function (r) { return r.blob(); }) : Promise.reject(new Error('This post has no picture yet.'));
					return get.then(function (f) { var u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name || E.media[0].url.split('/').pop() }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); });
				});
			}, 'small')),
			h('div', { class: 'row' }, btn('WhatsApp', function () { window.open('https://wa.me/?text=' + encodeURIComponent(full()), '_blank', 'noopener'); }, 'small'),
				[['TikTok', 'https://www.tiktok.com/upload'], ['LinkedIn', 'https://www.linkedin.com/feed/']].map(function (x) { return h('a', { class: 'btn small', href: x[1], target: '_blank', rel: 'noopener' }, x[0]); }))));

		var capIn = h('textarea', { rows: 11, value: E.caption, oninput: function (e) { E.caption = e.target.value; touch(); preview(); } });
		main.append(h('div', { class: 'head' }, h('h1', {}, locked ? E.title : E.id ? 'Edit Post' : 'Create A Post'), btn('Ready Ideas', function () { go('ideas'); })),
			h('div', { class: 'edit' },
				locked ? h('div', { class: 'stack' }, actions, share) : h('div', { class: 'stack' }, h('section', { class: 'panel stack' }, h('h2', {}, 'What Do You Want To Make?'), kinds), aiBox,
					h('section', { class: 'panel stack' }, h('h2', {}, 'Words'), text('Name In The Calendar', 'title', E, touch, { placeholder: 'Only you see this' }), field('Caption', capIn), count,
						field('Link (Optional)', h('input', { type: 'url', value: E.link, placeholder: 'https://easypeasyeng.net/', oninput: function (e) { E.link = e.target.value; touch(); preview(); } })), h('span', { class: 'muted' }, 'The link is added on Facebook only. Links in Instagram captions cannot be pressed.'),
						h('details', { open: E.caption_ig ? '' : null }, h('summary', {}, 'Other Words For Instagram (Optional)'), h('textarea', { rows: 5, value: E.caption_ig, placeholder: 'Empty: Instagram gets the same caption', oninput: function (e) { E.caption_ig = e.target.value; touch(); } })),
						E.targets.indexOf('youtube') > -1 ? h('div', { class: 'stack' }, h('div', { class: 'two' }, field('YouTube Title', h('input', { type: 'text', maxlength: 100, value: E.yt.title || '', placeholder: E.title, oninput: function (e) { E.yt.title = e.target.value; touch(); } })), field('YouTube Search Words (With Commas)', h('input', { type: 'text', value: E.yt.tags || '', oninput: function (e) { E.yt.tags = e.target.value; touch(); } }))),
							h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!E.yt.kids, onchange: function (e) { E.yt.kids = e.target.checked; touch(); } }), 'This Video Is Made For Children (YouTube Asks This By Law)')) : null),
					pic, voice, actions, share),
				h('div', { class: 'sticky' }, h('div', { class: 'post' }, h('div', { class: 'who' }, S.account ? S.account.page_name : 'Easy Peasy English'), stage, play, cap),
					!multi && E.media.length + (c.on && c.headline && !c.media ? 1 : 0) > 1 ? h('p', { class: 'muted', style: 'margin-top:8px' }, 'This post has more than one picture. The first one is shown.') : null)));
		points(); thumbs(); preview();
	}

	/* ---- Accounts ---- */
	function accounts(main) {
		var v = { app_id: S.app_id, config_id: S.config_id }, key = {};
		function inp(label, k, o, type, ph) { return field(label, h('input', { type: type || 'text', value: o[k] || '', placeholder: ph || '', autocomplete: type === 'password' ? 'new-password' : 'off', oninput: function (e) { o[k] = e.target.value; } })); }
		function keepSettings(body, msg) { return api('POST', 'epso/v1/settings', body).then(function (s) { S = s; draw(); note(msg, 'good'); }); }
		function connect(e) { busy(e.target, 'Opening Facebook', function () { return api('POST', 'epso/v1/connect').then(function (r) { location.href = r.url; return new Promise(function () {}); }); }); }
		var a = S.account, set = S.app_id && S.has_secret, waiting = posts.some(function (p) { return p.state === 'scheduled'; });
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Accounts')));

		var fb = h('section', { class: 'panel stack' }, h('h2', {}, 'Facebook And Instagram'));
		if (a) fb.append(h('div', { class: 'stack' }, h('p', {}, h('strong', {}, 'Facebook Page: '), a.page_name), h('p', {}, h('strong', {}, 'Instagram: '), a.ig_name ? '@' + a.ig_name : 'Not linked to this Page yet. In Instagram, change to a professional account and link it to your Page, then press Connect Again.'),
			S.reconnect ? h('div', { class: 'note bad' }, 'Facebook has ended the connection. Press Connect Again.') : null,
			h('div', { class: 'row' }, btn('Connect Again', connect, S.reconnect ? 'main' : ''), btn('Disconnect', function (e) { ask('Disconnect?', 'Scheduled posts will not go out until you connect again.', 'Disconnect').then(function (y) { if (y) busy(e.target, 'Disconnecting', function () { return api('POST', 'epso/v1/disconnect').then(function (s) { S = s; draw(); }); }); }); }, 'bad'))));
		else if (S.choices.length) fb.append(h('p', {}, 'Which Page is for the school?'), h('div', { class: 'row' }, S.choices.map(function (p) {
			return btn(p.page_name + (p.ig_name ? ' (@' + p.ig_name + ')' : ''), function (e) { busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/page', { page_id: p.page_id }).then(function (s) { S = s; draw(); note('Connected.', 'good'); }); }); });
		})));
		else fb.append(h('div', { class: 'stack' }, h('p', {}, set ? 'Setup is saved. Press the button, sign in to Facebook and tick your Page and Instagram account.' : 'Ye setup sirf ek dafa hota hai. Neeche ke steps karein, phir ek button se connect ho jayega.'), set ? h('div', { class: 'row' }, btn('Connect Facebook And Instagram', connect, 'main')) : null));

		var steps = h('details', { class: 'panel' }, h('summary', {}, 'One-Time Facebook Setup'), h('div', { class: 'stack' }, h('ol', { class: 'steps' },
			h('li', {}, 'Instagram app mein account ko Professional (Business ya Creator) karein aur usay apne Facebook Page se link karein.'),
			h('li', {}, h('a', { href: 'https://developers.facebook.com/apps/', target: '_blank', rel: 'noopener' }, 'developers.facebook.com/apps'), ' kholein, usi Facebook account se jo Page chalata hai, aur Create App dabayein.'),
			h('li', {}, 'Use cases mein "Manage everything on your Page" aur "Manage messaging & content on Instagram" chunein. Instagram ke liye "API setup with Facebook login" wala raasta lein.'),
			h('li', {}, 'Permissions mein ye add karein: ', h('code', {}, S.scopes)),
			h('li', {}, 'Facebook Login ki settings mein "Valid OAuth Redirect URIs" mein ye address paste karein: ', h('code', {}, S.redirect), ' ', btn('Copy', function () { copy(S.redirect); }, 'small')),
			h('li', {}, 'App settings > Basic se App ID aur App Secret copy karke neeche paste karein. App Secret kisi ko na bhejein, chat mein bhi nahi.'),
			h('li', {}, 'Agar app "Facebook Login for Business" use karti hai to wahan ek Configuration banayein (User access token, upar wali permissions) aur us ka Configuration ID bhi paste karein.'),
			h('li', {}, 'Pehle test post ke baad app ko Live (Publish) karein; Facebook is ke liye website ki Privacy Policy ka link mangta hai. Jab tak app Development mode mein hai, posts sirf aap ko nazar aati hain.')),
			h('div', { class: 'two' }, inp('App ID', 'app_id', v), inp('App Secret', 'app_secret', v, 'password', S.has_secret ? 'Saved. Type only to change it' : '')),
			inp('Configuration ID (Only For Facebook Login For Business)', 'config_id', v),
			h('div', { class: 'row' }, btn('Save Setup', function (e) { var b = { app_id: v.app_id, config_id: v.config_id }; if (v.app_secret) b.app_secret = v.app_secret; busy(e.target, 'Saving', function () { return keepSettings(b, 'Saved. Now press Connect Facebook And Instagram.'); }); }, 'main'))));
		steps.open = !set;

		var ai = h('section', { class: 'panel stack' }, h('h2', {}, 'Claude'), h('p', {}, S.has_ai ? 'The key is saved. "Write With Claude" is ready on the Create page.' : 'Ye optional hai. Claude aap ke topic par posts likhta hai. Is ke liye Claude Console ki API key chahiye, jis ka bill alag se use ke hisaab se aata hai.'),
			h('p', {}, h('a', { href: 'https://platform.claude.com/settings/keys', target: '_blank', rel: 'noopener' }, 'Get An API Key')),
			inp('Claude API Key', 'ai_key', key, 'password', S.has_ai ? 'Saved. Type only to change it' : ''),
			h('div', { class: 'row' }, btn('Save Key', function (e) { if (!key.ai_key) return note('Paste the key first.'); busy(e.target, 'Saving', function () { return keepSettings(key, 'Saved.'); }); }, 'main'), S.has_ai ? btn('Remove Key', function (e) { busy(e.target, 'Removing', function () { return keepSettings({ ai_key: '' }, 'Removed.'); }); }, 'bad') : null));

		var auto = Object.assign({}, S.auto), P = X.panels();
		var pilot = h('section', { class: 'panel stack' }, h('h2', {}, 'Auto Pilot'), h('p', {}, 'Claude har Friday agle hafte ki posts likhta hai, roz ki ek, aur pichle results dekh kar seekhta hai. Aap Approve page par dekh kar "Approve All" dabati hain. Is ke liye API key nahi chahiye.'),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: auto.on, onchange: function (e) { auto.on = e.target.checked; } }), 'Auto Pilot On'),
			field('Publish Every Day At (Pakistan Time)', h('input', { type: 'time', value: auto.time, onchange: function (e) { auto.time = e.target.value; } })),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: auto.spread, onchange: function (e) { auto.spread = e.target.checked; } }), 'Find The Best Time (Tries 1 pm, 6 pm And 9 pm In Turn)'),
			h('div', { class: 'two' }, field('Reels In A Week', select({ 0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 7: '7' }, String(auto.reels), function (v) { auto.reels = +v; })), field('Carousels In A Week', select({ 0: '0', 1: '1', 2: '2', 3: '3' }, String(auto.carousels), function (v) { auto.carousels = +v; }))),
			h('div', { class: 'two' }, field('Series Name (Empty: No Series)', h('input', { type: 'text', value: auto.series, maxlength: 60, placeholder: '30 Days Of Spoken English', oninput: function (e) { auto.series = e.target.value; } })), field('Days In The Series', h('input', { type: 'number', min: 3, max: 100, value: auto.series_total, oninput: function (e) { auto.series_total = +e.target.value; } }))),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: auto.video, onchange: function (e) { auto.video = e.target.checked; } }), 'One Long YouTube Video A Week (Needs YouTube And Your Voice)'),
			h('div', { class: 'row' }, btn('Save', function (e) { busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/autopilot/settings', auto).then(refresh).then(function () { draw(); note('Saved.', 'good'); }); }); }, 'main')));
		var late = !S.last_tick || Date.now() / 1000 - S.last_tick > 1800;
		var clock = h('section', { class: 'panel stack' }, h('h2', {}, 'Automatic Publishing'), h('p', {}, 'Last check: ' + (S.last_tick ? when(S.last_tick) : 'not yet') + '. The website looks for due posts about every 5 minutes, when someone visits it.'),
			late && waiting ? h('div', { class: 'note' }, 'The last check was a while ago, so posts may go out late.') : null,
			h('p', { class: 'muted' }, 'Waqt ki pakki pabandi ke liye Hostinger > Advanced > Cron Jobs mein har 5 minute par ye command lagayein:'), h('code', {}, 'wget -q -O /dev/null "' + S.redirect.replace('social-studio/', '') + 'wp-cron.php?doing_wp_cron"'));
		main.append(h('div', { class: 'stack' }, X.team(), fb, steps, P.extra, P.yt, pilot, P.links, ai, clock));
	}

	/* ---- Start ---- */
	function refresh() { return Promise.all([api('GET', 'epso/v1/posts'), api('GET', 'epso/v1/state')]).then(function (r) { posts = r[0]; S = r[1]; }); }
	function watch() {
		clearTimeout(timer);
		if (!posts.some(function (p) { return p.state === 'publishing'; })) return;
		timer = setTimeout(function () {
			refresh().then(function () {
				if (view === 'create') { var p = E && E.state === 'publishing' && posts.find(function (x) { return x.id === E.id; }); if (p && !dirty) open(p); } else if (view !== 'accounts') draw();
				watch();
			}, watch);
		}, 15000);
	}
	window.addEventListener('beforeunload', function (e) { if (dirty) e.preventDefault(); });
	var first = location.hash.slice(1).split('_')[0]; if (TABS[first]) view = first;
	draw();
	if (B.note) note(B.note[1], B.note[0]);
	refresh().then(function () { if (view !== 'create' && view !== 'accounts') { var n = document.getElementById('notes').firstChild; draw(); if (n) document.getElementById('notes').append(n); } watch(); }, function (e) { note(e.message); });
})();
