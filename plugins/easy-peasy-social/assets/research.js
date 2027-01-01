/* Research: what competitors published and what did well, every day. */
window.EPSOResearch = function (U) {
	'use strict';
	var h = U.h, btn = U.btn, api = U.api, note = U.note, busy = U.busy, data = null, asked = false;
	var PLACE = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };
	function num(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : Number(n).toLocaleString('en-GB'); }
	function set(r) { data = r; if (U.view() === 'research') U.draw(); }
	function mine(x) {
		if (U.state().has_ai) return btn('Make My Own', function (e) {
			busy(e.target, 'Writing, Up To 2 Minutes', function () {
				return api('POST', 'epso/v1/ai', { topic: 'A video with this title did well for another teacher: "' + x.title + '". Take only its topic. Write our own original post with new sentences and a new order. Never copy the title.', kind: 'reel', count: '1', language: 'mix', audience: 'all' }).then(U.refresh).then(function () { note('A new draft is in Posts. Read it before you use it.', 'good'); });
			});
		}, 'small main');
		return btn('Copy For Claude', function () { U.copy('Is mauzu par mere liye apna original script banayein (sirf mauzu lena hai, alfaz copy nahi karne): "' + x.title + '" ' + x.url); }, 'small');
	}
	U.mine = mine; U.num = num;
	function table(rows, rise) {
		return h('div', { class: 'panel scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['Post', rise ? 'New In A Day' : 'Seen', rise ? 'All' : 'Than Usual', ''].map(function (t) { return h('th', {}, t); }))), h('tbody', {}, rows.map(function (x) {
			return h('tr', {}, h('td', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.title), h('div', { class: 'muted' }, [PLACE[x.place] + (x.kind ? ' ' + x.kind : ''), x.who, x.why || x.topic].filter(Boolean).join(', '))),
				h('td', { class: 'n' }, rise ? '+' + num(x.gain) : x.n ? num(x.n) + (x.what === 'likes' ? ' likes' : '') : 'Not shown'), h('td', { class: 'n' }, rise ? num(x.n) : x.times ? x.times + ' times' : ''), h('td', {}, mine(x)));
		}))));
	}
	function idea(x) {
		return h('article', { class: 'item' }, U.canvas(Object.assign({ size: 'portrait' }, x.slides[0])),
			h('div', { class: 'body' }, h('h3', {}, x.title), x.why ? h('p', { class: 'muted' }, x.why) : null, x.say ? h('details', {}, h('summary', {}, 'Script'), h('div', { class: 'words' }, x.say)) : null),
			h('div', { class: 'foot' }, [['carousel', 'Make A Carousel'], ['reel', 'Make A Reel']].map(function (k) {
				return btn(k[1], function () { U.start({ kind: k[0], title: x.title, caption: x.caption, slides: x.slides }); }, 'small' + (k[0] === x.kind ? ' main' : ''));
			})));
	}
	function draw(main) {
		if (!data) { main.append(h('p', { class: 'muted' }, 'Loading.')); return api('GET', 'epso/v1/research').then(set, function (e) { note(e.message); }); }
		var D = data, now = btn('Look Now', function (e) { busy(e.target, 'Looking, Up To 1 Minute', function () { return api('POST', 'epso/v1/research/now').then(set); }); }, 'main');
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Research'), now),
			h('p', { class: 'muted', style: 'margin:-8px 0 18px' }, (D.last ? 'Last look: ' + U.when(D.last) + '. ' : 'The first look has not happened yet. Press Look Now. ') + 'The studio looks again every day by itself.'));
		if (D.topics.length) main.append(h('section', { class: 'panel stack', style: 'margin-bottom:18px' }, h('h2', {}, 'Topics That Work Now'), h('div', { class: 'row', style: 'gap:8px' }, D.topics.map(function (t) { return h('span', { class: 'pill' + (t.times >= 1.3 ? ' published' : '') }, t.topic + ': ' + t.times + ' times'); })),
			h('p', { class: 'muted' }, '1 time is a usual post of the same account. More than 1 means that people watched this topic more. Counted from the last 60 days.')));
		if (D.ideas.length) main.append(h('h2', { style: 'margin:22px 0 12px' }, 'Our Own Ideas From This'), h('div', { class: 'grid' }, D.ideas.map(idea)));
		if (D.top.length) main.append(h('h2', { style: 'margin:26px 0 12px' }, 'Did Much Better Than Usual'), table(D.top));
		if (D.rising.length) main.append(h('h2', { style: 'margin:26px 0 12px' }, 'Growing Fast Today'), table(D.rising, true));
		main.append(h('h2', { style: 'margin:26px 0 12px' }, 'TikTok And Facebook'), D.found.length ? table(D.found) : h('div', { class: 'panel' }, 'TikTok and Facebook do not give other accounts\' posts to a website. The daily Claude task brings them here.'));
		var place = h('select', {}, Object.keys(PLACE).map(function (k) { return h('option', { value: k }, PLACE[k]); })), name = h('input', { type: 'text', placeholder: '@name or the address of the account' });
		main.append(h('section', { class: 'panel stack', style: 'margin-top:26px' }, h('h2', {}, 'Accounts We Watch'),
			h('div', { class: 'two' }, U.field('Where', place), U.field('Account', name)), h('div', { class: 'row' }, btn('Add Account', function (e) { busy(e.target, 'Looking', function () { return api('POST', 'epso/v1/research/watch', { place: place.value, name: name.value }).then(set); }); }, 'small main')),
			h('details', {}, h('summary', {}, 'Show The ' + D.watch.length + ' Accounts'), D.watch.map(function (w) { return h('div', { class: 'row' }, h('span', { class: 'pill' }, PLACE[w.place]), h('strong', {}, w.name), h('span', { class: 'muted', style: 'flex:1' }, w.note || (w.at ? U.when(w.at) : 'Not looked at yet')), btn('Remove', function (e) { busy(e.target, 'Removing', function () { return api('POST', 'epso/v1/research/watch', { remove: w.key }).then(set); }); },'small')); }))));
		// The very first visit starts the first look.
		if (!D.last && !asked) { asked = true; now.click(); }
	}
	return draw;
};
