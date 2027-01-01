/* Competitors: what works now, their posts, who they are, and websites. Pictures and players come straight from the platform. */
window.EPSORivals = function (U) {
	'use strict';
	var h = U.h, btn = U.btn, api = U.api, busy = U.busy, D = null, F = fresh(), L = null, all = false, part = 'posts', asked = 0;
	var PLACE = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };
	var LAND = { '': 'All Countries', PK: 'Pakistan', IN: 'India', BD: 'Bangladesh' };
	var SORT = { n: 'Most Seen', times: 'Better Than Usual', gain: 'Growing Today', at: 'Newest' }, KIND = { '': 'All Kinds', s: 'Reels And Shorts', v: 'Long Videos', p: 'Pictures' };
	function fresh(x) { return Object.assign({ place: '', land: '', kind: '', sort: 'n', days: '30', topic: '', word: '', who: '' }, x); }
	function again() { if (U.view() === 'rivals') U.draw(); }
	function load() { return api('GET', 'epso/v1/rivals').then(function (r) { D = r; L = null; again(); }); }
	/* 24 posts at a time; an older answer never covers a newer question. */
	function posts(add) {
		var me = ++asked, q = Object.keys(F).filter(function (k) { return F[k] !== ''; }).map(function (k) { return k + '=' + encodeURIComponent(F[k]); }).join('&');
		return api('GET', 'epso/v1/rivals/posts?' + q + '&from=' + (add ? L.posts.length : 0)).then(function (r) {
			if (me !== asked) return;
			L = { all: r.all, posts: add ? L.posts.concat(r.posts) : r.posts }; wall();
		}, function (e) { U.note(e.message); });
	}
	function id(x) { var m = x.url.match(x.place === 'youtube' ? /(?:v=|shorts\/)([\w-]{11})/ : /\/video\/(\d+)/); return m ? m[1] : ''; }
	function pic(x) { return x.place === 'youtube' && id(x) ? 'https://i.ytimg.com/vi/' + id(x) + '/mqdefault.jpg' : x.pic || ''; }
	function player(x) {
		if (x.place === 'youtube') return id(x) && 'https://www.youtube-nocookie.com/embed/' + id(x) + '?autoplay=1&rel=0';
		if (x.place === 'tiktok') return id(x) && 'https://www.tiktok.com/player/v1/' + id(x) + '?autoplay=1&rel=0';
		if (x.place === 'instagram') { var m = x.url.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/); return m && 'https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed/'; }
		return /\/videos\/|\/reel\//.test(x.url) && 'https://www.facebook.com/plugins/video.php?show_text=false&href=' + encodeURIComponent(x.url);
	}
	function page(p) {
		if (p.place === 'youtube') return 'https://www.youtube.com/channel/' + p.id;
		return 'https://www.' + p.place + '.com/' + (p.place === 'tiktok' ? '@' : '') + p.id;
	}
	/* The platform's own small copy of the account, for places that give a website no list. */
	function profile(p) {
		if (p.place === 'tiktok') return 'https://www.tiktok.com/embed/@' + p.id;
		if (p.place === 'instagram') return 'https://www.instagram.com/' + p.id + '/embed/';
		if (p.place === 'facebook') return 'https://www.facebook.com/plugins/page.php?tabs=timeline&width=340&height=640&small_header=true&href=' + encodeURIComponent(page(p));
		return '';
	}
	function frame(src, cls) { return h('iframe', { src: src, class: cls, title: 'Player', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' }); }
	function open(href, text, cls) { return h('a', { class: 'btn ' + (cls || 'small'), href: href, target: '_blank', rel: 'noopener' }, text); }
	function play(x) {
		var d = h('dialog', { class: 'watch', onclose: function () { d.remove(); } }, frame(player(x), 'show ' + (x.form === 'v' ? 'flat' : 'tall')), h('h3', {}, x.title), h('p', { class: 'muted' }, 'Take only the topic. The words, the order and the pictures must be our own.'),
			h('div', { class: 'row' }, U.mine(x), open(x.url, 'Open On ' + PLACE[x.place]), btn('Close', function () { d.close(); }, 'small')));
		document.body.append(d); d.showModal();
	}
	function ago(t) { var d = Math.floor((Date.now() / 1000 - t) / 86400); return d < 1 ? 'Today' : d < 2 ? 'Yesterday' : d < 60 ? d + ' days ago' : d < 720 ? Math.round(d / 30) + ' months ago' : Math.round(d / 365) + ' years ago'; }
	function card(x) {
		var can = player(x), src = pic(x), face = h('button', { type: 'button', class: 'shot ' + x.place, 'aria-label': (can ? 'Play: ' : 'Open: ') + x.title, onclick: function () { can ? play(x) : window.open(x.url, '_blank', 'noopener'); } }, h('span', {}, x.title));
		if (src) face.append(h('img', { src: src, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: function (e) { e.target.remove(); } }));
		if (can) face.append(h('i', { 'aria-hidden': 'true' }));
		return h('article', { class: 'item rival' }, face, h('div', { class: 'body' }, h('h3', {}, x.title), h('p', { class: 'muted' }, [x.who, PLACE[x.place] + (x.kind && x.place === 'youtube' ? ' ' + x.kind : ''), x.at ? ago(x.at) : ''].filter(Boolean).join(', ')),
			h('div', { class: 'row', style: 'gap:6px' }, x.n ? h('span', { class: 'pill' }, U.num(x.n) + ' ' + x.what) : null, x.times >= 1.5 ? h('span', { class: 'pill published' }, (x.times >= 10 ? Math.round(x.times) : x.times) + ' times the usual') : null, x.gain > 0 ? h('span', { class: 'pill scheduled' }, '+' + U.num(x.gain) + ' in a day') : null), x.why ? h('p', { class: 'muted' }, x.why) : null),
			h('div', { class: 'foot' }, U.mine(x)));
	}
	function person(p) {
		var u = Object.keys(p.usual || {}), row = function (a, b) { return h('div', { class: 'fact' }, h('span', { class: 'muted' }, a), h('strong', {}, b)); };
		return h('button', { type: 'button', class: 'who', onclick: function () { F = fresh({ who: p.key, days: '0' }); part = 'posts'; L = null; U.draw(); window.scrollTo(0, 0); } },
			h('span', { class: 'row', style: 'gap:6px' }, h('span', { class: 'pill' }, PLACE[p.place]), p.land ? h('span', { class: 'pill' }, LAND[p.land]) : null), h('h3', {}, p.name), p.fans ? row('Followers', U.num(p.fans)) : null,
			p.at ? row('New in 30 days', String(p.month)) : null, u.map(function (k) { return row('Usual ' + k, U.num(p.usual[k]) + ' views'); }), p.topics.length ? row('Works best', p.topics.join(', ')) : null,
			!p.at ? h('span', { class: 'muted' }, p.place === 'youtube' || p.place === 'instagram' ? p.note || 'The numbers come with the next look' : 'Tap to see the page') : null);
	}
	function pick(name, opts) { return h('div', { class: 'row picks', role: 'group' }, Object.keys(opts).map(function (k) { return h('button', { type: 'button', class: 'pick', 'aria-pressed': String(F[name] === k), onclick: function () { F[name] = k; L = null; all = false; U.draw(); } }, opts[k]); })); }
	function choose(name, opts, label) { return h('select', { 'aria-label': label, class: 'small-select', onchange: function (e) { F[name] = e.target.value; L = null; all = false; U.draw(); } }, (Array.isArray(opts) ? opts : Object.keys(opts).map(function (k) { return [k, opts[k]]; })).map(function (o) { return h('option', { value: o[0], selected: F[name] === o[0] }, o[1]); })); }
	function wall() {
		var w = document.querySelector('.wall'); if (!w || !L) return; w.textContent = '';
		if (L.posts.length) w.append(h('p', { class: 'muted', style: 'margin:0 0 12px' }, U.num(L.all) + (L.all === 1 ? ' post' : ' posts')), h('div', { class: 'grid rivals' }, L.posts.map(card)));
		else w.append(h('div', { class: 'panel' }, 'Nothing here for this choice.' + (F.sort === 'gain' ? ' Growth numbers come one day after the first look.' : '')));
		if (L.all > L.posts.length) w.append(h('div', { class: 'row', style: 'justify-content:center;margin-top:18px' }, btn('Show More', function (e) { busy(e.target, 'Loading', function () { return posts(true); }); })));
	}
	function clock(x) { x = +x; return (x % 12 || 12) + (x < 12 ? ' am' : ' pm'); }
	/* ---- The four parts ---- */
	function partPosts(main) {
		var one = D.people.find(function (p) { return p.key === F.who; }), word = h('input', { type: 'search', placeholder: 'Search: tenses, kids, IELTS', value: F.word, 'aria-label': 'Search their posts' });
		if (one) main.append(h('div', { class: 'head' }, h('h2', { style: 'margin-right:auto' }, one.name), open(page(one), 'Open On ' + PLACE[one.place]), btn('Show Everyone', function () { F = fresh(); L = null; U.draw(); }, 'small')));
		else main.append(pick('place', Object.assign({ '': 'All Platforms' }, PLACE)));
		main.append(pick('sort', SORT), h('form', { class: 'row filters', onsubmit: function (e) { e.preventDefault(); F.word = word.value.trim(); L = null; U.draw(); } },
			choose('days', [['7', 'This Week'], ['30', 'This Month'], ['365', 'This Year'], ['0', 'All Time']], 'Time'), one ? null : choose('land', LAND, 'Country'), choose('kind', KIND, 'Kind'), choose('topic', [['', 'All Topics']].concat(D.trends.topics.map(function (t) { return [t.name, t.name]; })), 'Topic'), word, h('button', { class: 'btn small main' }, 'Search')));
		if (one && profile(one)) main.append(h('div', { class: 'panel stack', style: 'margin-bottom:18px' }, h('h3', {}, 'Their Page Right Now'), frame(profile(one), 'profile'), h('p', { class: 'muted' }, 'Empty box? Then ' + PLACE[one.place] + ' does not show this account here. Use "Open On ' + PLACE[one.place] + '".')));
		if (!one && (F.place === 'tiktok' || F.place === 'facebook')) main.append(h('p', { class: 'muted', style: 'margin:0 0 14px' }, PLACE[F.place] + ' gives no list to other websites. Here are the posts that the daily Claude task found, from any time. Under Accounts, tap a name to see the page itself.'));
		main.append(h('section', { class: 'wall' }, h('p', { class: 'muted' }, 'Loading.')));
		if (L) wall(); else posts();
	}
	function partNow(main) {
		var T = D.trends, P = D.plan, list = function (title, rows, name, value, what) { var top = Math.max.apply(null, rows.map(value).concat(1)); return rows.length ? h('section', { class: 'panel stack' }, h('h3', {}, title), rows.slice(0, 8).map(function (x) { return h('div', { class: 'bar-row' }, h('span', {}, name(x)), h('strong', {}, what(x)), h('div', { class: 'meter' }, h('b', { style: 'width:' + Math.max(3, Math.round(value(x) / top * 100)) + '%' }))); })) : null; };
		if (!P.ready) return main.append(h('div', { class: 'panel' }, 'Not enough posts were seen yet (' + T.posts + '). Press Look Now, or wait until tomorrow.'));
		main.append(h('section', { class: 'panel plan-box' }, h('h2', {}, 'Our Plan Now'), h('p', {}, 'Auto Pilot follows this for about half of its new posts. Our own results always count more.'),
			h('dl', {}, [['Topics', P.topics.join(', ')], ['Titles', P.title_shapes.join(', ')], ['Time', P.hours.map(function (x) { return clock(x) + ' to ' + clock((x + 2) % 24); }).join(', ')]].filter(function (x) { return x[1]; }).map(function (x) { return h('div', {}, h('dt', {}, x[0]), h('dd', {}, x[1])); }))),
			h('p', { class: 'muted', style: 'margin:14px 0' }, 'From ' + U.num(T.posts) + ' posts of the last ' + T.days + ' days. The number says how many of 100 posts did much better than the usual post of the same account (at least 1.5 times). For all posts together it is ' + T.hit + '.'));
		var t = function (x) { return x.hit; }, say = function (x) { return x.hit + ' of 100'; }, n = function (x) { return x.name; };
		main.append(h('div', { class: 'two-col' }, list('Topics That Work Now', T.topics, n, t, say), list('Titles That Work Now', T.shapes, n, t, say), list('Good Times To Post (Pakistan Time)', T.hours, function (x) { return clock(x.name) + ' to ' + clock((+x.name + 2) % 24); }, t, say), list('Usual Views', T.kinds, n, function (x) { return x.seen; }, function (x) { return U.num(x.seen) + ' views'; })),
			h('div', { class: 'row', style: 'margin-top:18px' }, btn('See The Best Posts Of This Week', function () { F = fresh({ sort: 'times', days: '7' }); part = 'posts'; L = null; U.draw(); }, 'main')));
	}
	function partPeople(main) {
		var P = D.people.filter(function (p) { return (!F.place || p.place === F.place) && (!F.land || p.land === F.land); });
		main.append(pick('place', Object.assign({ '': 'All Platforms' }, PLACE)), pick('land', LAND), h('p', { class: 'muted', style: 'margin:0 0 12px' }, P.length + ' accounts. Followers of YouTube channels were counted on 1 January 2027.'), h('div', { class: 'people' }, (all ? P : P.slice(0, 24)).map(person)));
		if (!all && P.length > 24) main.append(h('div', { class: 'row', style: 'justify-content:center' }, btn('Show All ' + P.length, function () { all = true; U.draw(); })));
		main.append(h('p', { class: 'muted', style: 'margin-top:22px' }, 'Add or remove an account: Research, at the end of the page.'));
	}
	function partSites(main) {
		var group = function (title, land) {
			var S = D.sites.filter(function (x) { return land ? x.land !== 'World' : x.land === 'World'; }); if (!S.length) return;
			main.append(h('h2', { style: 'margin:22px 0 12px' }, title), h('div', { class: 'grid rivals' }, S.map(function (x) {
				return h('article', { class: 'item' }, h('div', { class: 'body' }, h('div', { class: 'row', style: 'gap:6px' }, h('span', { class: 'pill' }, LAND[x.land] || 'World'), x.rank ? h('span', { class: 'pill published' }, 'World rank ' + Number(x.rank).toLocaleString('en-GB')) : h('span', { class: 'pill' }, 'Not in the first million')), h('h3', {}, x.name), h('p', {}, x.what), h('p', { class: 'ours' }, h('strong', {}, 'For us: '), x.ours)), h('div', { class: 'foot' }, open('https://' + (x.path || x.host), 'Open Website')));
			})));
		};
		main.append(h('p', { class: 'muted' }, 'Sorted by the world rank of Tranco, a public list of the most visited websites: a smaller number means more visitors. Checked every week. The rank is for the whole website, not only its English part. We take the idea, never the words or the design.'));
		group('India, Pakistan And Bangladesh', true); group('World', false);
	}
	return function (main) {
		var go = function () { return api('POST', 'epso/v1/research/now').then(function (r) { if (r.left > 0) { now.textContent = 'Looking, ' + r.left + ' Left'; if (r.left < left) { left = r.left; return go(); } } return load(); }); }, left = 1e9, now = btn('Look Now', function (e) { left = 1e9; busy(e.target, 'Looking, Some Minutes', go); }, 'main');
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Competitors'), now));
		if (!D) { main.append(h('p', { class: 'muted' }, 'Loading.')); return load().catch(function (e) { U.note(e.message); }); }
		main.append(h('div', { class: 'tabs', role: 'tablist' }, [['posts', 'Their Posts'], ['now', 'What Works Now'], ['people', D.people.length + ' Accounts'], ['sites', 'Websites']].map(function (x) { return h('button', { type: 'button', role: 'tab', 'aria-selected': String(part === x[0]), onclick: function () { part = x[0]; if (part !== 'posts' && F.who) { F.who = ''; L = null; } U.draw(); } }, x[1]); })));
		({ posts: partPosts, now: partNow, people: partPeople, sites: partSites })[part](main);
	};
};
