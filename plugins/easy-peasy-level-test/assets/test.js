/* The level test. Six questions a round; four right answers pass the round. After a pass the next round is harder, after a fail it is easier. */
(function () {
	'use strict';
	var Q = window.EPLT_Q, C = window.EPLT, $ = function (i) { return document.getElementById(i); };
	var ROUND = 6, PASS = 4;
	var PATHS = { m: { r: ['pre', 'k1', 'k2'], at: 0 }, l: { r: ['pre', 'k1', 'k2'], at: 1 }, x: { r: ['a1', 'a2', 'b1', 'b2', 'c1'], at: 1 } };
	var MIX = { x: { g: 2, v: 2, u: 1, r: 1 } };
	var SKILL = { g: 'Grammar', v: 'Vocabulary', u: 'Everyday English', r: 'Reading' };
	var LEVEL = { pre: 'Pre A1', k1: 'A1', k2: 'A2', a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1' };
	var CAN = {
		'New': ['You are at the start of your English journey. You will learn the first words and sentences step by step.', 'آپ ابھی انگریزی سیکھنا شروع کر رہے ہیں۔ پہلے الفاظ اور آسان جملے قدم بہ قدم سیکھیں گے۔'],
		'Pre A1': ['You know simple words, colours and letters.', 'آسان الفاظ، رنگ اور حروف آتے ہیں۔'],
		'A1': ['You can understand and use short, simple sentences about yourself and everyday things.', 'اپنے بارے میں اور روزمرہ کی چیزوں پر چھوٹے، آسان جملے سمجھ اور بول سکتے ہیں۔'],
		'A2': ['You can talk about daily life, shopping, family and simple plans.', 'روزمرہ زندگی، خریداری، گھر اور آسان منصوبوں پر بات کر سکتے ہیں۔'],
		'B1': ['You can manage most everyday situations, and you can explain your opinion simply.', 'روزمرہ کے زیادہ تر حالات سنبھال سکتے ہیں اور اپنی رائے آسان انداز میں بتا سکتے ہیں۔'],
		'B2': ['You can follow longer texts and take part in discussions with confidence.', 'لمبی تحریریں سمجھ سکتے ہیں اور اعتماد سے گفتگو میں حصہ لے سکتے ہیں۔'],
		'C1': ['You can use English easily for study and work, and you understand hidden meaning.', 'پڑھائی اور کام میں آسانی سے انگریزی استعمال کر سکتے ہیں اور چھپے ہوئے مطلب بھی سمجھتے ہیں۔']
	};
	var KID = {
		'New': ['Your child is just starting to learn English. The first words and sentences will come step by step.', 'آپ کا بچہ ابھی انگریزی سیکھنا شروع کر رہا ہے۔ پہلے الفاظ اور جملے قدم بہ قدم آئیں گے۔'],
		'Pre A1': ['Your child knows simple words, colours and letters.', 'آپ کا بچہ آسان الفاظ، رنگ اور حروف جانتا ہے۔'],
		'A1': ['Your child can understand short, simple sentences about people and everyday things.', 'آپ کا بچہ لوگوں اور روزمرہ کی چیزوں کے بارے میں چھوٹے، آسان جملے سمجھ سکتا ہے۔'],
		'A2': ['Your child can understand short stories and sentences about the past, and can compare things.', 'آپ کا بچہ چھوٹی کہانیاں اور ماضی کے جملے سمجھ سکتا ہے اور چیزوں کا موازنہ کر سکتا ہے۔']
	};
	var COURSE = {
		pre: ['Pre A1 Course', 'For ages 3 to 5. Letters, all 42 phonics sounds, first words and speaking through play.', ['3 months', 'Live online with a teacher', 'Up to 10 students in a group']],
		a1: ['A1 Course', 'For ages 6 to 9. Speaking, grammar, vocabulary, reading, writing and listening.', ['2 months', 'Live online with a teacher', 'Up to 10 students in a group']],
		a2: ['A2 Course', 'For ages 10 to 13. Speaking, grammar, reading comprehension and creative writing.', ['2 months', 'Live online with a teacher', 'Up to 10 students in a group']],
		basic: ['Basic English Course', 'For A1 and A2 level. Grammar, everyday words and speaking practice from the beginning.', ['3 months', 'Live online with a teacher', 'Up to 10 students in a group']],
		spoken: ['Spoken English Course', 'For B1 and B2 level. Fluency and pronunciation through conversations and role plays.', ['2 months', 'Live online with a teacher', 'Up to 10 students in a group']],
		business: ['Business English Course', 'For professionals. Meetings, emails and speaking at work.', ['One-on-one only', 'Live online with a teacher']],
		ielts: ['IELTS Preparation Course', 'For exam candidates. Practice in all four skills with your own teacher.', ['6 weeks', 'One-on-one only', 'Live online with a teacher']],
		one: ['One-on-One Classes', 'A plan made for you, with the topics and the length that you need.', ['For every age group', 'Live online with a teacher']]
	};
	var who, path, idx, round, pos, log, best, goal, talk, busy;

	function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
	function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
	function pick(key) {
		var all = mix(Q[key]), m = MIX[who], out = [];
		if (!m) out = all.slice(0, ROUND);
		else ['v', 'g', 'u', 'r'].forEach(function (k) { out = out.concat(all.filter(function (q) { return q.k === k; }).slice(0, m[k])); });
		// reading comes last, so the page does not jump between short and long questions
		return out.filter(function (q) { return !q.t; }).concat(out.filter(function (q) { return q.t; }));
	}
	function show(id) { ['start', 'test', 'result'].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); }

	function begin(w) {
		who = w; log = []; best = ''; goal = talk = ''; pos = 0; busy = false;
		if (w === 's') return result();
		if (w !== 'x') Q.pre.concat(Q.k1).forEach(function (q) { if (q.p) new Image().src = C.a + 'pics/' + q.p + '.webp'; });
		path = PATHS[w]; idx = path.at; round = pick(path.r[idx]); show('test'); ask();
	}

	function card(title, answers, onPick, extra) {
		var c = $('card'), f = el('fieldset'), l = el('legend', '', title), a = el('div', 'ans');
		c.textContent = ''; l.tabIndex = -1; f.appendChild(l);
		(extra || []).forEach(function (x) { f.appendChild(x); });
		answers.forEach(function (x) {
			var b = el('button', '', x[0]); b.type = 'button';
			b.onclick = function () { if (busy) return; busy = true; b.className = 'pick'; setTimeout(function () { busy = false; onPick(x[1]); }, 220); };
			a.appendChild(b);
		});
		f.appendChild(a); c.appendChild(f); l.focus({ preventScroll: true });
		var y = $('test').getBoundingClientRect().top; if (y < 0) window.scrollBy(0, y);
		return f;
	}

	function ask() {
		var q = round[pos], extra = [], i;
		$('num').textContent = 'Question ' + (log.length + 1);
		$('dots').textContent = ''; for (i = 0; i < ROUND; i++) $('dots').appendChild(el('i', i <= pos ? 'on' : ''));
		if (q.p) { var d = el('div', 'pics'); for (i = 0; i < (q.n || 1); i++) { var im = el('img'); im.src = C.a + 'pics/' + q.p + '.webp'; im.width = im.height = 150; im.alt = i ? '' : 'Picture for the question'; d.appendChild(im); } extra.push(d); }
		if (q.t) extra.push(el('p', 'txt', q.t));
		var f = card(q.q, mix(q.a.map(function (x, n) { return [x, n]; })), answer, extra);
		var dk = el('button', 'dk', 'I Don\'t Know'); dk.type = 'button'; dk.onclick = function () { if (!busy) answer(-1); }; f.appendChild(dk);
	}

	function answer(n) {
		log.push({ q: round[pos], n: n, ok: n === 0, r: path.r[idx] });
		if (++pos < ROUND) return ask();
		var good = log.slice(-ROUND).filter(function (x) { return x.ok; }).length, was = path.r[idx], tried = function (i) { var k = path.r[i]; return !k || log.some(function (x) { return x.r === k; }); };
		if (good >= PASS) { if (!best || path.r.indexOf(was) > path.r.indexOf(best)) best = was; idx++; } else idx--;
		pos = 0;
		if (!tried(idx)) { round = pick(path.r[idx]); return ask(); }
		if (who === 'x') return askGoal();
		result();
	}

	function askGoal() {
		$('num').textContent = 'Almost done'; $('dots').textContent = '';
		card('Which sentence describes your speaking best?', [['I can only say a few words.', 'few'], ['I can say simple sentences slowly.', 'slow'], ['I can have a conversation, but I hesitate.', 'stop'], ['I can speak easily about most topics.', 'easy']], function (v) {
			talk = v;
			card('Why do you want to improve your English?', [['For everyday speaking and confidence', 'life'], ['For my job or business', 'work'], ['For the IELTS exam', 'ielts'], ['For something else', 'other']], function (g) { goal = g; result(); });
		});
	}

	/** Course key and the reason. */
	function choose(level) {
		var low = level === 'New' || level === 'A1' || level === 'A2';
		if (who === 's') return ['pre', 'This is our course for ages 3 to 5. Young children learn best by playing, listening and speaking, so they do not need to take a test.'];
		if (who === 'm') return ['a1', level === 'New' ? 'This is our course for ages 6 to 9. Please tell the teacher that your child is just starting, so that we can suggest the best way to begin.' : level === 'A2' ? 'This is our course for ages 6 to 9. Your child did very well, so please ask us if this course or one-on-one classes would be better.' : 'This is our course for ages 6 to 9, and it fits this level.'];
		if (who === 'l') return ['a2', level === 'A2' ? 'This is our course for ages 10 to 13, and it fits this level.' : 'This is our course for ages 10 to 13. Your child still needs practice with the basics, so please ask us about the best way to begin.'];
		if (goal === 'ielts') return low ? ['basic', 'Build a strong base first. Then the IELTS Preparation Course will be much easier for you.'] : ['ielts', 'Your level is good enough to start preparing for the exam with your own teacher.'];
		if (goal === 'work') return level === 'New' || level === 'A1' ? ['basic', 'Start with the basics. After that, you will be ready for Business English.'] : ['business', 'You want English for work, and your teacher can begin at your level.'];
		if (low) return ['basic', 'This course is made for your level.'];
		if (level === 'C1') return ['one', 'Your level is already high. In one-on-one classes, you can work on the small things that you still want to improve.'];
		return ['spoken', 'This course is made for your level.'];
	}

	/** The highest round passed can hide a weak skill (for example, no reading answer right). Then the level goes down: one step, or two if nothing was right in three or more questions. */
	function settle() {
		var top = path ? path.r.indexOf(best) : -1, out = { best: best, weak: [] }, down = 0;
		if (who === 's' || top < 1) return out;
		Object.keys(SKILL).forEach(function (k) {
			var a = log.filter(function (x) { return x.q.k === k && path.r.indexOf(x.r) <= top; }), g = a.filter(function (x) { return x.ok; }).length;
			if (a.length < 2 || g * 2 >= a.length) return;
			out.weak.push(SKILL[k]); down = Math.max(down, !g && a.length > 2 ? 2 : 1);
		});
		out.best = path.r[Math.max(0, top - down)];
		return out;
	}

	function result() {
		var kid = who !== 'x', fin = settle(), level = fin.best ? LEVEL[fin.best] : 'New', box = $('result'), ch, s, i, d, r;
		if (who === 's') level = 'Pre A1';
		ch = choose(level);
		box.textContent = '';

		/* level */
		s = el('section', 'res'); d = el('div', 'in rg'); s.appendChild(d);
		i = el('div'); var h = el('h1', '', who === 's' ? 'Start With' : kid ? 'Your Child\'s Level' : 'Your Level'); h.style.fontSize = 'clamp(26px,3.4vw,36px)'; h.tabIndex = -1;
		i.appendChild(h); i.appendChild(el('strong', 'lv' + (level === 'New' ? ' w' : ''), level === 'New' ? 'Just Starting' : level));
		if (who !== 's') {
			var can = (kid ? KID : CAN)[level], u = el('p', 'ur', can[1]); u.lang = 'ur';
			i.appendChild(el('p', '', can[0])); i.appendChild(u);
			if (fin.weak.length) {
				var wk = fin.weak.map(function (x) { return x === 'Everyday English' ? x : x.toLowerCase(); }).join(' and '), wu = el('p', 'ur', 'اس حصے میں ابھی زیادہ پریکٹس چاہیے، اس لیے ہم نے وہ لیول بتایا ہے جہاں سے بنیاد مضبوط ہو۔'); wu.lang = 'ur';
				i.appendChild(el('p', '', (kid ? 'Your child got some harder questions right, but ' : 'You got some harder questions right, but ') + wk + (fin.weak.length > 1 ? ' need' : ' needs') + ' more practice. This level is the best place to build ' + (fin.weak.length > 1 ? 'them.' : 'it.')));
				i.appendChild(wu);
			} else if (!kid && (level === 'B1' || level === 'B2' || level === 'C1') && (talk === 'few' || talk === 'slow')) i.appendChild(el('p', '', 'Your grammar and reading are stronger than your speaking. This is very common. What you need most is regular speaking practice.'));
			if (!kid && (level === 'New' || level === 'A1') && talk === 'easy') i.appendChild(el('p', '', 'You feel comfortable when you speak, and that is a real strength. Now work on your grammar and vocabulary.'));
		} else i.appendChild(el('p', '', 'Children aged 3 to 5 do not need a test. They begin with letters, sounds and first words.'));
		d.appendChild(i);
		if (who !== 's') {
			var ol = el('ol', 'steps'), names = kid ? ['Pre A1', 'A1', 'A2'] : ['A1', 'A2', 'B1', 'B2', 'C1'], what = { 'Pre A1': 'First Words', A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper Intermediate', C1: 'Advanced' };
			names.slice().reverse().forEach(function (n) { var li = el('li', n === level ? 'me' : '', n); li.appendChild(el('span', '', what[n])); if (n === level) li.setAttribute('aria-current', 'true'); ol.appendChild(li); });
			d.appendChild(ol);
		}
		box.appendChild(s);

		/* course */
		r = COURSE[ch[0]]; s = el('section', 'sec'); d = el('div', 'in co'); i = el('div');
		i.appendChild(el('p', '', 'We suggest')); i.appendChild(el('h2', '', r[0])); i.appendChild(el('p', 'lead', r[1])); i.appendChild(el('p', 'lead', ch[1]));
		var row = el('div', 'row'), wa = el('a', 'btn b3', 'Book a Trial Class'), go = el('a', 'btn b4', 'View Course');
		var msg = 'Assalam o Alaikum! ' + (who === 's' ? 'My child is 3 to 5 years old.' : (kid ? 'My child (' + (who === 'm' ? '6 to 9' : '10 to 13') + ' years) took' : 'I took') + ' the level test on your website. Level: ' + (level === 'New' ? 'Just Starting' : level) + '.') + ' I want to book a trial class for ' + (ch[0] === 'one' ? '' : 'the ') + r[0] + '.';
		wa.href = 'https://wa.me/923162138218?text=' + encodeURIComponent(msg); wa.target = '_blank'; wa.rel = 'noopener'; go.href = C.links[ch[0]] || '#';
		row.appendChild(wa); row.appendChild(go); i.appendChild(row); d.appendChild(i);
		var ul = el('ul'); r[2].forEach(function (x) { ul.appendChild(el('li', '', x)); }); d.appendChild(ul); s.appendChild(d); box.appendChild(s);

		/* skills and mistakes */
		if (log.length) {
			var bad = log.filter(function (x) { return !x.ok; });
			s = el('section', 'sec p'); d = el('div', 'in'); s.appendChild(d);
			d.appendChild(el('h2', '', bad.length ? 'Learn from the Mistakes' : 'No Mistakes'));
			d.appendChild(el('p', 'lead', (log.length - bad.length) + ' of ' + log.length + ' answers were correct.'));
			var sk = el('div', 'sk');
			Object.keys(SKILL).forEach(function (k) {
				var a = log.filter(function (x) { return x.q.k === k; }), g = a.filter(function (x) { return x.ok; }).length; if (!a.length) return;
				var w = el('div', '', SKILL[k]), t = el('i'), b = el('b'); b.style.width = Math.round(g / a.length * 100) + '%'; t.appendChild(b); w.appendChild(t); w.appendChild(el('span', '', g + ' of ' + a.length)); sk.appendChild(w);
			});
			d.appendChild(sk);
			if (bad.length) {
				var list = el('ul', 'rv');
				bad.forEach(function (x) {
					var li = el('li'); if (x.q.p) { var im = el('img'); im.src = C.a + 'pics/' + x.q.p + '.webp'; im.alt = ''; li.appendChild(im); } if (x.q.t) li.appendChild(el('p', 'tx', x.q.t));
					li.appendChild(el('p', 'qq', x.q.q)); li.appendChild(el('p', 'yo', x.n < 0 ? 'You chose: I Don\'t Know' : 'You chose: ' + x.q.a[x.n]));
					li.appendChild(el('p', 'rt', 'Correct answer: ' + x.q.a[0])); li.appendChild(el('p', '', x.q.w)); list.appendChild(li);
				});
				d.appendChild(list);
			}
			box.appendChild(s);
		}
		s = el('section', 'sec'); d = el('div', 'in'); s.appendChild(d);
		d.appendChild(el('p', 'lead', 'This result is a guide, not a certificate. The test does not check speaking, listening or writing. A teacher can check your speaking in a trial class.'.replace('your speaking', kid ? 'your child\'s speaking' : 'your speaking')));
		var ag = el('button', 'btn b4', who === 's' ? 'Back to the Start' : 'Take the Test Again'); ag.type = 'button'; ag.style.marginTop = '22px'; ag.onclick = function () { show('start'); }; d.appendChild(ag); box.appendChild(s);
		show('result'); h.focus({ preventScroll: true });
		// Only the level is counted, never the answers or a name.
		if (who !== 's' && typeof window.gtag === 'function') window.gtag('event', 'level_test_done', { test_level: level, test_group: kid ? 'child' : 'adult' });
	}

	document.querySelectorAll('.who button').forEach(function (b) { b.onclick = function () { begin(b.dataset.w); }; });
	document.querySelectorAll('a[data-c]').forEach(function (a) { a.href = C.links[a.dataset.c] || a.href; });
})();
