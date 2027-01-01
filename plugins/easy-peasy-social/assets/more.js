/* Easy Peasy Social: Inbox, Results, blog ideas, voice recording and the extra account panels. Used by studio.js. */
window.EPSOMore = function (U) {
	'use strict';
	var h = U.h, btn = U.btn, field = U.field, api = U.api, note = U.note, busy = U.busy, B = window.EPSO;
	var PLACE = { facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube' }, KIND = { picture: 'Picture', carousel: 'Carousel', reel: 'Reel', video: 'Long Video' };
	var talk = null, res = null, blogs = null, tab = 'new';
	function num(n) { return Number(n || 0).toLocaleString('en-GB'); }
	function hour(x) { return (x % 12 || 12) + (x < 12 ? ' am' : ' pm'); }
	function load(main, path, set, show) {
		main.append(h('p', { class: 'muted' }, 'Loading.'));
		api('GET', path).then(function (r) { set(r); show(); }, function (e) { if (main.isConnected) note(e.message); });
	}

	/* ---- Inbox ---- */
	function inbox(main) {
		U.alerts(main);
		if (!talk) return load(main, 'epso/v1/talk', function (r) { talk = r; }, function () { if (U.view() === 'inbox') U.draw(); });
		var open = talk.items.filter(function (x) { return ['new', 'failed', 'check', 'sending'].indexOf(x.state) > -1; }), rest = talk.items.filter(function (x) { return open.indexOf(x) < 0; });
		var ready = open.filter(function (x) { return x.state === 'new' && x.reply && !x.late; });
		function put(x) { var i = talk.items.findIndex(function (y) { return y.id === x.id; }); if (i > -1) talk.items[i] = x; }
		function count() { U.state().waiting = talk.items.filter(function (x) { return ['new', 'failed', 'check'].indexOf(x.state) > -1; }).length; }
		function send(x) { return api('POST', 'epso/v1/talk/' + x.id, { reply: x.reply, dm: x.dm }).then(function () { return api('POST', 'epso/v1/talk/' + x.id + '/send'); }).then(function (n) { put(n); count(); return n; }); }
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Inbox'),
			btn('Look For New', function (e) { busy(e.target, 'Looking', function () { return api('POST', 'epso/v1/talk/now').then(function (r) { talk = r; count(); U.draw(); }); }); }),
			U.state().has_ai ? btn('Write Answers With Claude', function (e) { busy(e.target, 'Writing, Up To 2 Minutes', function () { return api('POST', 'epso/v1/talk/write').then(function (r) { talk = r; U.draw(); note('Please read the answers before you send them.', 'good'); }); }); }) : null,
			ready.length ? btn('Send All (' + ready.length + ')', function (e) {
				var b = e.target;
				U.ask('Send ' + ready.length + (ready.length === 1 ? ' Answer?' : ' Answers?'), 'Have you read them? They go out as Easy Peasy English.', 'Send All').then(function (y) {
					if (!y) return;
					var ok = 0, bad = 0;
					document.querySelectorAll('main button').forEach(function (z) { z.disabled = true; });
					ready.reduce(function (q, x) { return q.then(function () { b.textContent = 'Sending ' + (ok + bad + 1) + ' Of ' + ready.length; return send(x).then(function (n) { n.state === 'replied' ? ok++ : bad++; }, function () { bad++; }); }); }, Promise.resolve()).then(function () {
						U.draw(); note('Answered: ' + ok + '.' + (bad ? ' Not sent: ' + bad + '. The reason is shown on each one.' : ''), bad ? 'bad' : 'good');
					});
				});
			}, 'main') : null));
		if (talk.note) main.append(h('div', { class: 'note', style: 'margin-bottom:18px' }, talk.note + ' If this is about a permission, open Accounts and connect again.'));
		main.append(h('div', { class: 'row', style: 'margin-bottom:18px' }, [['new', 'To Answer (' + open.length + ')'], ['old', 'Answered'], ['rules', 'Ready Answers']].map(function (t) { return btn(t[1], function () { tab = t[0]; U.draw(); }, 'small' + (tab === t[0] ? ' main' : '')); })));
		if (tab === 'rules') return rules(main);
		var show = tab === 'new' ? open : rest;
		if (!show.length) return main.append(h('div', { class: 'panel' }, tab === 'new' ? 'Nothing is waiting. New comments on your posts come here within about 10 minutes.' : 'Nothing here yet.'));
		main.append(h('div', { class: 'stack' }, show.map(function (x) {
			var live = x.state === 'new' || x.state === 'failed';
			return h('article', { class: 'panel stack', style: 'gap:10px' },
				h('div', { class: 'row' }, h('strong', {}, x.who || 'Someone'), h('span', { class: 'pill' }, PLACE[x.place] + (x.kind === 'dm' ? ' Message' : ' Comment')), h('span', { class: 'muted' }, U.when(x.at)), x.link ? h('a', { href: x.link, target: '_blank', rel: 'noopener' }, 'See The Post') : null),
				h('p', { class: 'said' }, x.words), x.post_text ? h('p', { class: 'muted' }, 'On: ' + x.post_text.split('\n')[0].slice(0, 90)) : null,
				x.note ? h('p', { class: x.state === 'replied' ? 'muted' : 'err' }, x.note) : null,
				x.late && live ? h('p', { class: 'err' }, 'Older than 24 hours: Meta lets you answer this one only in the app.') : live ? h('label', { class: 'f' }, 'Your Answer', h('textarea', { rows: 2, style: 'min-height:64px', value: x.reply, oninput: function (e) { x.reply = e.target.value; } })) : x.reply ? h('p', {}, h('strong', {}, 'Easy Peasy English: '), x.reply) : null,
				live && x.dm ? h('label', { class: 'f' }, 'And This As A Private Message', h('textarea', { rows: 2, style: 'min-height:64px', value: x.dm, oninput: function (e) { x.dm = e.target.value; } })) : null,
				live || x.state === 'check' ? h('div', { class: 'row' }, live && !x.late ? btn('Send', function (e) { if (!x.reply.trim()) return note('Write an answer first.'); busy(e.target, 'Sending', function () { return send(x).then(function (n) { U.draw(); if (n.state !== 'replied') note(n.note); else note('Sent.', 'good'); }); }); }, 'small main') : null,
					btn(x.state === 'check' ? 'I Checked It' : 'No Answer Needed', function (e) { busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/talk/' + x.id, { state: 'skipped' }).then(function (n) { put(n); count(); U.draw(); }); }); }, 'small'),
					x.words ? btn('Make A Post From This', function (e) { U.wish({ type: 'sentence', text: x.words }, e.target); }, 'small') : null) : null);
		})));
	}
	function rules(main) {
		var set = JSON.parse(JSON.stringify(talk.set)), box = h('div', { class: 'stack' });
		function rows() {
			box.replaceChildren.apply(box, set.rules.map(function (r, i) {
				function inp(k, area) { return h(area ? 'textarea' : 'input', { type: area ? null : 'text', rows: area ? 2 : null, style: area ? 'min-height:64px' : null, value: r[k], oninput: function (e) { r[k] = e.target.value; } }); }
				return h('section', { class: 'panel stack' }, h('div', { class: 'two' }, field('Name', inp('name')), field('Words In The Comment (With Commas)', inp('words'))),
					h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: r.whole, onchange: function (e) { r.whole = e.target.checked; } }), 'Only When The Comment Is Just This Word'),
					field('Answer Under The Comment', inp('reply', 1)), field('Private Message With The Link (Optional)', inp('dm', 1)), h('div', { class: 'row' }, btn('Delete', function () { set.rules.splice(i, 1); rows(); }, 'small bad')));
			}));
		}
		rows();
		main.append(h('div', { class: 'stack' }, h('section', { class: 'panel stack' }, h('h2', {}, 'Answer By Itself'),
			h('p', {}, 'Aam sawal (fees, timing, admission) ka tay-shuda jawab khud chala jaye. Baqi sab comments aap ke intezar mein rehte hain. Pehle kuch din band rakh kar dekh lein ke jawab theek lagte hain.'),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: set.auto, onchange: function (e) { set.auto = e.target.checked; } }), 'Answer Common Questions By Itself')), box,
		talk.more.dm ? null : h('div', { class: 'note' }, 'Private messages are off (Accounts). Until then the link goes in the public answer.'),
		h('div', { class: 'row' }, btn('Add An Answer', function () { set.rules.push({ name: '', words: '', whole: false, reply: '', dm: '' }); rows(); }), btn('Save', function (e) { busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/talk/settings', set).then(function (r) { talk = r; U.draw(); note('Saved.', 'good'); }); }); }, 'main'))));
	}

	/* ---- Results ---- */
	function results(main) {
		if (!res) return load(main, 'epso/v1/results', function (r) { res = r; }, function () { if (U.view() === 'results') U.draw(); });
		var L = res.learn, clicks = {}, all = 0;
		res.clicks.forEach(function (c) { clicks[c.target] = (clicks[c.target] || 0) + c.n; all += c.n; });
		main.append(h('div', { class: 'head' }, h('h1', {}, 'Results'), btn('Get New Numbers', function (e) { busy(e.target, 'Asking', function () { return api('POST', 'epso/v1/results/now').then(function (r) { res = r; U.draw(); }); }); })));
		if (res.note) main.append(h('div', { class: 'note', style: 'margin-bottom:18px' }, res.note + ' If this is about a permission, open Accounts and connect again.'));
		main.append(h('div', { class: 'tiles' }, Object.keys(PLACE).filter(function (p) { return res.now[p] != null; }).map(function (p) {
			var d = res.now[p] - (res.before[p] == null ? res.now[p] : res.before[p]);
			return h('div', { class: 'panel' }, h('div', { class: 'muted' }, PLACE[p] + (p === 'youtube' ? ' Subscribers' : ' Followers')), h('div', { class: 'big' }, num(res.now[p])), h('div', { class: 'muted' }, d ? (d > 0 ? '+' : '') + num(d) + ' in 30 days' : 'No change yet'));
		}), h('div', { class: 'panel' }, h('div', { class: 'muted' }, 'Link Clicks, 30 Days'), h('div', { class: 'big' }, num(all)), h('div', { class: 'muted' }, all ? Object.keys(clicks).map(function (k) { return (B.targets[k] || k) + ' ' + clicks[k]; }).join(', ') : 'WhatsApp, Enroll, Games'))));
		var say = [];
		if (L.by_kind.length > 1) say.push('Best kind: ' + KIND[L.by_kind[0].what] + ', seen by about ' + num(L.by_kind[0].seen) + ' on average. ' + KIND[L.by_kind[L.by_kind.length - 1].what] + ': ' + num(L.by_kind[L.by_kind.length - 1].seen) + '.');
		if (L.by_hour.length > 1) say.push('Best time: ' + hour(L.by_hour[0].what) + ', about ' + num(L.by_hour[0].seen) + '. ' + L.by_hour.slice(1).map(function (x) { return hour(x.what) + ': ' + num(x.seen); }).join(', ') + '.');
		main.append(h('section', { class: 'panel stack', style: 'margin:18px 0' }, h('h2', {}, 'What Works'), say.length ? say.map(function (t) { return h('p', {}, t); }) : h('p', {}, 'There is not enough to compare yet. At least 3 posts of two kinds or times are needed (' + L.posts + ' counted so far).'),
			L.by_hour.length > 1 && U.state().me === 'owner' ? h('div', { class: 'row' }, btn('Publish Every Day At ' + hour(L.by_hour[0].what), function (e) { busy(e.target, 'Saving', function () { return api('POST', 'epso/v1/autopilot/settings', { time: ('0' + L.by_hour[0].what).slice(-2) + ':00', spread: false }).then(U.refresh).then(function () { note('Saved. New posts go out at this time.', 'good'); }); }); }, 'small')) : null,
			h('p', { class: 'muted' }, 'Auto Pilot reads this every Friday and makes more of what works.')));
		var rows = res.posts.filter(function (p) { return p.has; });
		if (!rows.length) return main.append(h('div', { class: 'panel' }, 'The first numbers come a few hours after your first published post.'));
		main.append(h('div', { class: 'panel scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['Post', 'Seen', 'Likes', 'Comments', 'Saved', 'Shared', ''].map(function (t) { return h('th', {}, t); }))), h('tbody', {}, rows.slice(0, 60).map(function (p) {
			return h('tr', {}, h('td', {}, h('strong', {}, p.title), h('div', { class: 'muted' }, KIND[p.kind] + ', ' + U.when(p.at))), [p.seen, p.likes, p.comments, p.saves, p.shares].map(function (n) { return h('td', { class: 'n' }, num(n)); }),
				h('td', {}, Date.now() / 1000 - p.at > 60 * 86400 ? btn('Make Again', function (e) { U.again(p.id, e.target); }, 'small') : null, btn('Make 3 More', function (e) { U.wish({ type: 'hit', post: p.id }, e.target); }, 'small')));
		})))));
	}

	/* ---- Blog posts as carousels ---- */
	function blog(box) {
		function show() {
			box.replaceChildren.apply(box, blogs.filter(function (b) { return b.points.length > 2; }).map(function (b) {
				var cut = function (t, n) { var w = t.split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '...' : t; }, slides = [{ style: 'bold', color: 'purple', tag: 'From Our Blog', headline: cut(b.title.split(':')[0], 9), sub: '', points: [] }];
				for (var i = 0; i < b.points.length; i += 3) slides.push({ style: 'list', color: ['blush', 'pink', 'cream'][i / 3 % 3], tag: 'Tips', headline: 'Try This At Home', sub: '', points: b.points.slice(i, i + 3).map(function (t) { return cut(t, 14); }) });
				slides.push({ style: 'bold', color: 'purple', tag: 'Read More', headline: 'Read The Full Story On Our Website', sub: B.site, points: [] });
				return h('article', { class: 'item' }, U.canvas(Object.assign({ size: 'portrait' }, slides[0])), h('div', { class: 'body' }, h('h3', {}, b.title), h('p', { class: 'muted' }, b.points.length + ' tips in this post')),
					h('div', { class: 'foot' }, btn('Make A Carousel', function () { U.start({ kind: 'carousel', title: b.title, slides: slides, caption: b.title + '\n\n' + (b.about ? b.about + '\n\n' : '') + b.link, caption_ig: b.title + '\n\n' + (b.about ? b.about + '\n\n' : '') + 'Link bio mein hai.' }); }, 'small main')));
			}));
			if (!box.children.length) box.append(h('p', { class: 'muted' }, 'No blog post with a list of tips was found.'));
		}
		if (blogs) return show();
		box.append(h('p', { class: 'muted' }, 'Loading.'));
		api('GET', 'epso/v1/blog').then(function (r) { blogs = r; show(); }, function (e) { note(e.message); });
	}

	/* ---- Her own voice: read the words slide by slide ---- */
	function record(E, done) {
		if (!navigator.mediaDevices || !window.MediaRecorder) return note('This browser cannot record. Use Chrome, or add a voice file.');
		var i = 0, marks = [], t0 = 0, rec = null, stream = null, parts = [], keep = false, cv = h('canvas', { class: 'pic' }), text = h('p', { class: 'read' }), info = h('p', { class: 'muted' }), row = h('div', { class: 'row' });
		var d = h('dialog', { class: 'wide', onclose: function () { if (rec && rec.state !== 'inactive') rec.stop(); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); d.remove(); } }, h('div', { class: 'two' }, cv, h('div', { class: 'stack' }, h('h2', {}, 'Record My Voice'), info, text, row)));
		function show() { EPSOReel.still(cv, E, B.site, i); text.textContent = E.slides[i].say || E.slides[i].headline; info.textContent = 'Slide ' + (i + 1) + ' of ' + E.slides.length + (rec ? '. Recording.' : ''); }
		function buttons() {
			row.replaceChildren.apply(row, rec ? [i < E.slides.length - 1 ? btn('Next Slide', function () { marks.push((performance.now() - t0) / 1000); i++; show(); buttons(); }, 'main') : btn('Finish', function () { keep = true; rec.stop(); }, 'main'), btn('Start Again', function () { keep = false; rec.stop(); rec = null; i = 0; show(); buttons(); })]
				: [btn('Start Recording', begin, 'main'), btn('Close', function () { d.close(); })]);
		}
		function begin(e) {
			busy(e.target, 'Opening The Microphone', function () {
				return Promise.resolve(stream || navigator.mediaDevices.getUserMedia({ audio: true })).catch(function () { throw new Error('The microphone is not allowed. Press the lock next to the address, allow the microphone and try again.'); }).then(function (s) {
					stream = s; parts = []; marks = []; i = 0; var r = rec = new MediaRecorder(s), mine = parts;
					r.ondataavailable = function (x) { mine.push(x.data); };
					r.onstop = function () { if (!keep) return; d.close(); done(new Blob(mine, { type: r.mimeType }), marks); };
					r.start(); t0 = performance.now(); show();
				});
			}).then(function () { if (rec) buttons(); else if (!stream) d.close(); });
		}
		document.body.append(d); show(); buttons(); d.showModal();
	}

	/* ---- Accounts: YouTube, extra permissions, links ---- */
	function panels() {
		var S = U.state(), y = { yt_id: S.yt_id, yt_secret: '' }, more = { talk: S.more.talk, dm: S.more.dm };
		function set(body, msg) { return api('POST', 'epso/v1/settings', body).then(function (s) { U.setState(s); talk = null; U.draw(); note(msg, 'good'); }); }
		function connect(e) { busy(e.target, 'Opening Google', function () { return api('POST', 'epso/v1/youtube/connect').then(function (r) { location.href = r.url; return new Promise(function () {}); }); }); }
		var yt = h('section', { class: 'panel stack' }, h('h2', {}, 'YouTube'), S.youtube ? h('p', {}, h('strong', {}, 'Channel: '), S.youtube.name) : h('p', {}, 'Reels YouTube Shorts par aur long videos aap ke channel par khud upload hongi, aap ke Approve ke baad.'),
			h('div', { class: 'row' }, S.yt_id && S.has_yt_secret ? btn(S.youtube ? 'Connect Again' : 'Connect YouTube', connect, S.youtube ? '' : 'main') : null, S.youtube ? btn('Disconnect', function (e) { U.ask('Disconnect YouTube?', 'Videos will not go to YouTube until you connect again.', 'Disconnect').then(function (q) { if (q) busy(e.target, 'Disconnecting', function () { return api('POST', 'epso/v1/youtube/disconnect').then(function (s) { U.setState(s); U.draw(); }); }); }); }, 'bad') : null),
			h('details', { open: S.yt_id ? null : '' }, h('summary', {}, 'One-Time YouTube Setup'), h('div', { class: 'stack' }, h('ol', { class: 'steps' },
				h('li', {}, h('a', { href: 'https://console.cloud.google.com/', target: '_blank', rel: 'noopener' }, 'console.cloud.google.com'), ' kholein, usi Google account se jis par channel hai, aur ek naya Project banayein.'),
				h('li', {}, 'APIs And Services > Library mein "YouTube Data API v3" dhoond kar Enable karein.'),
				h('li', {}, 'OAuth consent screen (Google Auth Platform) mein External chunein, apna email likhein, aur phir "Publish App" dabayein. Testing mein chhorne se connection 7 din baad khatam ho jata hai.'),
				h('li', {}, 'Credentials > Create Credentials > OAuth client ID > Web application. "Authorized redirect URIs" mein ye address paste karein: ', h('code', {}, S.redirect), ' ', btn('Copy', function () { U.copy(S.redirect); }, 'small')),
				h('li', {}, 'Client ID aur Client Secret yahan paste karein. Secret kisi ko na bhejein, chat mein bhi nahi.'),
				h('li', {}, 'Connect YouTube dabayein. Google "unverified app" ki warning dikhayega, kyun ke ye aap ki apni app hai: Advanced dabayein aur aage barhein.')),
			h('div', { class: 'two' }, field('Client ID', h('input', { type: 'text', value: y.yt_id, autocomplete: 'off', oninput: function (e) { y.yt_id = e.target.value.trim(); } })), field('Client Secret', h('input', { type: 'password', autocomplete: 'new-password', placeholder: S.has_yt_secret ? 'Saved. Type only to change it' : '', oninput: function (e) { y.yt_secret = e.target.value.trim(); } }))),
			h('div', { class: 'row' }, btn('Save Setup', function (e) { var b = { yt_id: y.yt_id }; if (y.yt_secret) b.yt_secret = y.yt_secret; busy(e.target, 'Saving', function () { return set(b, 'Saved. Now press Connect YouTube.'); }); }, 'main')))));
		var ex = h('section', { class: 'panel stack' }, h('h2', {}, 'Comments, Results And Messages'), h('p', {}, 'In ke liye Facebook app mein zyada permissions chahiye. Yahan badalne ke baad Facebook app mein bhi wohi permissions add karein aur "Connect Again" dabayein.'),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: more.talk, onchange: function (e) { more.talk = e.target.checked; } }), 'Comments And Results'),
			h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: more.dm, onchange: function (e) { more.dm = e.target.checked; } }), 'Private Messages (Meta May Ask For A Review)'),
			h('div', { class: 'row' }, btn('Save', function (e) { busy(e.target, 'Saving', function () { return set({ more: more }, 'Saved. Now connect Facebook again.'); }); }, 'main')));
		var ln = h('section', { class: 'panel stack' }, h('h2', {}, 'Your Link For The Instagram Bio'), h('p', {}, 'Ye address Instagram aur TikTok ki bio mein lagayein. Is page par WhatsApp, Enroll, Courses, Games aur WordPower ke buttons hain, aur har click Results mein gina jata hai.'),
			h('div', { class: 'row' }, h('code', {}, B.home + 'links/'), btn('Copy', function () { U.copy(B.home + 'links/'); }, 'small'), h('a', { class: 'btn small', href: B.home + 'links/', target: '_blank', rel: 'noopener' }, 'See The Page')));
		return { yt: yt, extra: ex, links: ln };
	}
	/* ---- Accounts: the people who help ---- */
	function team() {
		var ROLE = { make: 'Makes Posts, You Approve', manage: 'Can Also Approve And Publish' }, v = { name: '', email: '', role: 'make' }, list = h('div', { class: 'stack' }), got = h('div'), all = [];
		function pick(value, fn) { return h('select', { onchange: function (e) { fn(e.target.value, e.target); } }, Object.keys(ROLE).map(function (k) { return h('option', { value: k, selected: k === value }, ROLE[k]); })); }
		function set(r) { all = r.team; show(); if (r.who) invite(r); }
		function invite(r) {
			var words = r.old ? r.who + ', aap Easy Peasy English ke Social Studio mein add ho gaye hain. Yahan apne school wale account se log in karein: ' + window.EPSO.login + '\n\nPehli dafa ho ya password yaad na ho to usi safhe par "First Time Here, Or Forgot Your Password?" dabayein.' : r.who + ', aap Easy Peasy English ke Social Studio mein add ho gaye hain.\n\n1. Is link se apna password banayein (link 24 ghante chalta hai): ' + r.link + '\n\n2. Phir yahan log in karein: ' + window.EPSO.login + '\n\n3. Roz aasani se kholne ke liye: phone par Chrome ke 3 dots dabayein, phir Add to Home screen.';
			got.replaceChildren(h('div', { class: 'note good stack' }, h('strong', {}, r.who + (r.old ? ' Has An Account Already' : ': Send This Message')), h('p', {}, r.old || r.link ? 'Copy the message and send it only to this person.' : 'The password link could not be made. Press New Link.'), r.old || r.link ? h('div', { class: 'words' }, words) : null, h('div', { class: 'row' }, r.old || r.link ? btn('Copy Message', function () { U.copy(words); }, 'small main') : null, btn('Close', function () { got.replaceChildren(); }, 'small'))));
			got.scrollIntoView({ block: 'nearest' });
		}
		function show() {
			list.replaceChildren.apply(list, all.map(function (p) {
				return h('div', { class: 'person' }, h('div', {}, h('strong', {}, p.name), h('div', { class: 'muted' }, p.email)), pick(p.role, function (r, el) { el.disabled = true; api('POST', 'epso/v1/team/' + p.id, { role: r }).then(function (x) { set(x); note('Saved.', 'good'); }, function (e) { show(); note(e.message); }); }),
					p.own ? btn('New Link', function (e) { busy(e.target, 'Making', function () { return api('POST', 'epso/v1/team/' + p.id + '/link').then(set); }); }, 'small') : null,
					btn('Remove', function (e) { U.ask('Remove ' + p.name + '?', 'This person cannot open the studio any more. The posts stay.', 'Remove').then(function (y) { if (y) busy(e.target, 'Removing', function () { return api('DELETE', 'epso/v1/team/' + p.id).then(function (x) { got.replaceChildren(); set(x); note('Removed.', 'good'); }); }); }); }, 'small bad'));
			}));
		}
		function inp(k, type, ph) { return h('input', { type: type, placeholder: ph, autocomplete: 'off', oninput: function (e) { v[k] = e.target.value; } }); }
		var name = inp('name', 'text', 'Ali Khan'), email = inp('email', 'email', 'name@gmail.com');
		api('GET', 'epso/v1/team').then(set, function (e) { note(e.message); });
		return h('section', { class: 'panel stack' }, h('h2', {}, 'Team'), h('p', {}, 'Manager ya helper ko yahan add karein. Unhein sirf ye Social Studio milta hai, website ka admin nahi. Accounts, passwords aur Team sirf aap ko nazar aate hain.'), list,
			h('div', { class: 'two' }, field('Name', name), field('Email', email)), field('What This Person Can Do', pick('make', function (r) { v.role = r; })),
			h('div', { class: 'row' }, btn('Add To The Team', function (e) { busy(e.target, 'Adding', function () { return api('POST', 'epso/v1/team', v).then(function (r) { name.value = email.value = v.name = v.email = ''; set(r); }); }); }, 'main')), got);
	}

	return { inbox: inbox, team: team, results: results, blog: blog, record: record, panels: panels, PLACE: PLACE, KIND: KIND, forget: function () { talk = res = null; } };
};
