/* Competitors: who they are, what they post, what worked. Pictures and players come straight from the platform. */
window.EPSORivals = function (U) {
	'use strict';
	var h = U.h, btn = U.btn, api = U.api, busy = U.busy, D = null, F = { place: '', kind: '', sort: 'n', who: '' }, more = 24;
	var PLACE = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };
	var SORT = { n: 'Most Seen', times: 'Better Than Usual', gain: 'Growing Today', at: 'Newest' }, KIND = { '': 'All Kinds', s: 'Reels And Shorts', v: 'Long Videos', p: 'Pictures' };
	function set(r) { D = r; if (U.view() === 'rivals') U.draw(); }
	function load() { return api('GET', 'epso/v1/rivals').then(set); }
	function id(x) { var m = x.url.match(x.place === 'youtube' ? /(?:v=|shorts\/)([\w-]{11})/ : /\/video\/(\d+)/); return m ? m[1] : ''; }
	/* TikTok findings are all short videos. */
	function kind(x) { return x.kind === 'Picture' ? 'p' : x.place === 'youtube' && x.kind === 'Video' ? 'v' : x.place === 'facebook' ? 'v' : 's'; }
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
		var d = h('dialog', { class: 'watch', onclose: function () { d.remove(); } }, frame(player(x), 'show ' + (kind(x) === 'v' ? 'flat' : 'tall')), h('h3', {}, x.title), h('p', { class: 'muted' }, 'Take only the topic. The words, the order and the pictures must be our own.'),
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
		return h('button', { type: 'button', class: 'who', 'aria-pressed': String(F.who === p.key), onclick: function () { F.who = F.who === p.key ? '' : p.key; more = 24; U.draw(); var e = document.querySelector('.wall'); if (F.who && e) e.scrollIntoView({ behavior: 'smooth' }); } },
			h('span', { class: 'pill' }, PLACE[p.place]), h('h3', {}, p.name), p.followers ? row('Followers', U.num(p.followers)) : null,
			p.at ? row('New posts in 30 days', String(p.month)) : null, u.map(function (k) { return row('Usual ' + k, U.num(p.usual[k]) + ' views'); }), p.topics.length ? row('Works best', p.topics.join(', ')) : null, p.hour != null ? row('Often posts at', (p.hour % 12 || 12) + (p.hour < 12 ? ' am' : ' pm')) : null,
			!p.at ? h('span', { class: 'muted' }, p.place === 'youtube' || p.place === 'instagram' ? p.note || 'Not looked at yet' : 'Tap to see the page') : null);
	}
	function pick(name, opts) { return h('div', { class: 'row picks', role: 'group' }, Object.keys(opts).map(function (k) { return h('button', { type: 'button', class: 'pick', 'aria-pressed': String(F[name] === k), onclick: function () { F[name] = k; more = 24; if (name === 'place') F.who = ''; U.draw(); } }, opts[k]); })); }
	return function (main) {
		var now = btn('Look Now', function (e) { busy(e.target, 'Looking, Up To 1 Minute', function () { return api('POST', 'epso/v1/research/now').then(load); }); }, 'main');
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Competitors'), now));
		if (!D) { main.append(h('p', { class: 'muted' }, 'Loading.')); return load().catch(function (e) { U.note(e.message); }); }
		var P = D.people.filter(function (p) { return !F.place || p.place === F.place; }), one = D.people.find(function (p) { return p.key === F.who; });
		main.append(pick('place', Object.assign({ '': 'All Platforms' }, PLACE)), h('div', { class: 'people' }, P.map(person)));
		var L = D.posts.filter(function (x) { return (!F.place || x.place === F.place) && (!F.who || x.key === F.who) && (!F.kind || kind(x) === F.kind) && (F.sort !== 'times' || x.times >= 1.5) && (F.sort !== 'gain' || x.gain > 0) && (F.sort !== 'at' || x.at); });
		L.sort(function (a, b) { return (b[F.sort] || 0) - (a[F.sort] || 0); });
		var wall = h('section', { class: 'wall' }, h('div', { class: 'head' }, h('h2', { style: 'margin-right:auto' }, one ? one.name : 'Their Posts'), one ? [open(page(one), 'Open On ' + PLACE[one.place]), btn('Show Everyone', function () { F.who = ''; U.draw(); }, 'small')] : null), pick('sort', SORT), pick('kind', KIND));
		if (one && profile(one)) wall.append(h('div', { class: 'panel stack', style: 'margin-bottom:18px' }, h('h3', {}, 'Their Page Right Now'), frame(profile(one), 'profile'), h('p', { class: 'muted' }, 'Empty box? Then ' + PLACE[one.place] + ' does not show this account here. Use "Open On ' + PLACE[one.place] + '".')));
		if (L.length) wall.append(h('div', { class: 'grid rivals' }, L.slice(0, more).map(card)));
		else if (!one || !profile(one)) wall.append(h('div', { class: 'panel' }, 'Nothing here for this choice.' + (F.sort === 'gain' ? ' The first growth numbers come one day after the first look.' : '')));
		if (L.length > more) wall.append(h('div', { class: 'row', style: 'justify-content:center;margin-top:18px' }, btn('Show More', function () { more += 24; U.draw(); })));
		main.append(wall, h('p', { class: 'muted', style: 'margin-top:22px' }, 'Add or remove an account: Research, at the end of the page. The studio looks again every day by itself.'));
	};
};
