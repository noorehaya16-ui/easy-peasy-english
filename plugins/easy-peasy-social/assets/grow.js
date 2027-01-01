/* Series: posts in parts, and the list of things Claude writes next. Used by studio.js. */
window.EPSOGrow = function (U) {
	'use strict';
	var h = U.h, btn = U.btn, api = U.api, note = U.note, busy = U.busy, data = null;
	var WORD = { series: 'New Parts', hit: '3 More Like This', sentence: 'A Sentence' };
	function set(r) { data = r; if (U.view() === 'series') U.draw(); }
	/* Put something on Claude's list, from here, Results or the Inbox. */
	U.wish = function (body, b) {
		return busy(b, 'Saving', function () { return api('POST', 'epso/v1/grow/ask', body).then(function (r) { set(r); note('It is on the list. Claude writes it on its next daily round, then it waits for approval.', 'good'); return r; }); });
	};
	function words(p) {
		return h('details', {}, h('summary', {}, p.title), h('div', { class: 'words' }, p.slides.map(function (s, i) { return (i + 1) + '. ' + s.headline + (s.sub ? ' (' + s.sub + ')' : ''); }).join('\n') + '\n\n' + p.caption));
	}
	return function (main) {
		U.alerts(main);
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Series')));
		if (!data) {
			main.append(h('p', { class: 'muted' }, 'Loading.'));
			api('GET', 'epso/v1/grow').then(set, function (e) { if (main.isConnected) note(e.message); });
			return;
		}
		main.append(h('p', { class: 'muted', style: 'margin:-8px 0 18px' }, 'Ek hi silsile ke hisse, taake log agle part ke liye follow karein. Har part pehle Approve mein aata hai.'));
		main.append(h('div', { class: 'stack' }, data.series.map(function (s) {
			var left = s.parts.filter(function (p) { return !p.post; }), next = left[0], waits = data.asks.some(function (a) { return a.type === 'series' && a.series === s.key; });
			return h('section', { class: 'panel stack series' }, h('h2', {}, s.name), h('p', {}, s.about),
				h('p', { class: 'muted' }, s.parts.length ? s.parts.length - left.length + ' of ' + s.parts.length + ' parts used' : 'No part is written yet.'),
				next ? h('div', { class: 'series-next' }, U.canvas(Object.assign({}, next.slides[0], { size: 'portrait' })), h('div', { class: 'stack' }, h('h3', {}, 'Next: ' + next.title), h('p', {}, next.caption.split('\n')[0]), h('div', { class: 'row' }, btn('Make This Part', function (e) {
					busy(e.target, 'Making', function () { return api('POST', 'epso/v1/grow/next', { series: s.key }).then(function (r) { data = r.grow; return U.refresh().then(function () { U.draw(); note(r.post.title + ' is on the Approve page for ' + U.when(r.post.plan) + '.', 'good'); }); }); });
				}, 'small main')))) : null,
				left.length ? h('div', {}, h('p', {}, h('strong', {}, 'Ready Parts')), left.map(words)) : null,
				h('div', { class: 'row' }, waits ? h('span', { class: 'pill' }, 'Claude Is Asked For New Parts') : btn('Ask Claude For 5 New Parts', function (e) { U.wish({ type: 'series', series: s.key }, e.target); }, 'small')));
		})));
		var box = h('input', { type: 'text', maxlength: 200, placeholder: 'Urdu ya Roman Urdu mein, masalan: Aaj mood nahi hai' });
		main.append(h('section', { class: 'panel stack', style: 'margin-top:18px' }, h('h2', {}, 'Aap Ka Jumla'), h('p', {}, 'Followers ke apne jumle English mein. Comment ya message ka jumla yahan likhein. Naam na likhein. Claude us ki English bana kar post tayyar karega.'),
			h('form', { class: 'stack', onsubmit: function (e) { e.preventDefault(); if (!box.value.trim()) return note('Write the sentence first.'); U.wish({ type: 'sentence', text: box.value }, e.target.querySelector('button')); } }, U.field('Sentence', box), h('div', { class: 'row' }, h('button', { type: 'submit', class: 'btn small main' }, 'Add To The List')))));
		main.append(h('section', { class: 'panel stack', style: 'margin-top:18px' }, h('h2', {}, 'Claude Writes These Next'), data.asks.length ? data.asks.map(function (a) {
			var s = data.series.find(function (x) { return x.key === a.series; });
			return h('div', { class: 'row' }, h('span', { class: 'pill' }, WORD[a.type]), h('span', { class: 'grow-text' }, s ? s.name : a.text), btn('Remove', function (e) { busy(e.target, 'Removing', function () { return api('DELETE', 'epso/v1/grow/ask/' + a.id).then(set); }); }, 'small'));
		}) : h('p', { class: 'muted' }, 'The list is empty. In Results, press "Make 3 More" on a post that did well.')));
	};
};
