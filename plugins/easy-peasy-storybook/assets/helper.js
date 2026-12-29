/* Easy Peasy Story Book helper: ready pictures that match the story, title ideas and help for every box.
   Plain rules and lists written by Easy Peasy English. No AI: the writer chooses and changes everything. */
(function () {
'use strict';
var H = window.EPSB_HELP = {}, A = window.EPSB_ART, CAST = window.EPSB_CAST, KNOWN = {};
window.EPSB_STICKERS.groups.forEach(function (g) { g[1].forEach(function (i) { KNOWN[i] = 1; }); });
function uniq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); }

/* ---------- which place do the words talk about? The first match is the strongest. ---------- */
var PLACE = [
	['kitchen', 'kitchen|cook(?:s|ed|ing|book)?|recipes?|chefs?|bak(?:e|es|ed|ing)|biryani|stove|bawarchi\\s?khan\\w*|باورچی|کچن'],
	['underwater', 'under (?:the )?(?:sea|water|ocean)|underwater|mermaids?|coral|زیر آب'],
	['moon', 'on (?:the )?(?:moon|mars)|from mars|moon base|چاند پر'],
	['space', 'space(?: ?ship| station)?|planets?|astronauts?|galaxy|rockets?|solar system|aliens?|خلا'],
	['classroom', 'class ?rooms?|library|laborator(?:y|ies)|lab|teachers?|maths|exams?|last bench|کلاس|لائبریری'],
	['school', 'schools?|playground|college|university|madrass?ah?|اسکول|مدرسہ'],
	['hospital', 'hospitals?|clinic|nurses?|doctors?|ہسپتال|ڈاکٹر'],
	['mosque', 'mosques?|masjid|eid|ramadan|ramzan|iftar|prayers?|مسجد|عید|رمضان'],
	['stadium', 'stadium|cricket(?:er)?|football|match|race|runs to win|training camp|national games|last lap|coach|اسٹیڈیم|کرکٹ'],
	['castle', 'castles?|palace|kingdoms?|king|queen|prince(?:ss)?|mughal|محل|قلعہ|بادشاہ|شہزاد[یہ]'],
	['cave', 'caves?|tunnel|under the ground|غار'],
	['storm', 'storms?|stormy|thunder|lightning|heavy rain|rainy|rain|طوفان|بارش'],
	['snow', 'snow(?:y|man)?|ice|icy|winter|برف'],
	['desert', 'deserts?|silk road|camels?|pyramids?|صحرا|ریگستان'],
	['sea', 'sea|beach(?:es)?|ocean|island|ships?|boats?|sailors?|karachi|samandar|سمندر|ساحل|جزیرہ'],
	['jungle', 'jungles?|wild animals?|lions?|tigers?|elephants?|monkeys?|جنگل'],
	['mountain', 'mountains?|hills?|valley|hunza|climb(?:ing)?|dragons?|پہاڑ'],
	['river', 'rivers?|lake|stream|waterfall|well|دریا|ندی|جھیل'],
	['farm', 'farms?|farmers?|fields?|goats?|cows?|کھیت'],
	['forest', 'forests?|woods|woodcutter|trees?|fox|bear|rabbit|درخت'],
	['market', 'markets?|bazaa?r|merchant|shopkeeper|بازار'],
	['village', 'villages?|cottage|گاؤں'],
	['sky', '(?:in|above) the (?:sky|clouds)|floating city|clouds?|rainbow|balloon|flight|pilot|fly(?:ing)?|آسمان|بادل'],
	['room', 'rooms?|house|home|bed(?:room)?|flat|cottage|hotel|office|sofa|گھر|کمرہ|کمرے'],
	['night', 'nights?|midnight|moon|stars?|dark(?:ness)?|sleep(?:y|ing)?|رات|چاند'],
	['park', 'parks?|gardens?|picnic|swing|flowers?|پارک|باغ'],
	['street', 'streets?|road|shops?|bus|lane|neighbou?rs?|tea stall|wedding|گلی|سڑک|دکان'],
	['city', 'cit(?:y|ies)|towns?|lahore|islamabad|airport|station|train|building|شہر'],
	['sunrise', 'sunrise|morning|dawn|صبح'],
	['sunset', 'sunset|evening|شام']
].map(function (p) { return [p[0], new RegExp('(?:^|[^a-z])(?:' + p[1] + ')(?![a-z])', 'i')]; });
H.places = function (t) { t = String(t || ''); return PLACE.filter(function (p) { return p[1].test(t); }).map(function (p) { return p[0]; }); };
/* The nearest other backgrounds, for choice. */
var NEAR = { kitchen: ['room', 'market'], room: ['kitchen', 'village'], school: ['classroom', 'street'], classroom: ['school', 'room'], forest: ['jungle', 'river'], jungle: ['forest', 'river'], sea: ['sunset', 'river'], underwater: ['sea'], space: ['moon', 'night'], moon: ['space', 'night'], city: ['street', 'night'], street: ['city', 'market'], market: ['street', 'village'], village: ['farm', 'river'], farm: ['village', 'park'], park: ['sunrise', 'river'], river: ['forest', 'mountain'], mountain: ['snow', 'river'], snow: ['mountain', 'forest'], desert: ['sunset', 'village'], castle: ['forest', 'night'], cave: ['mountain', 'night'], night: ['room', 'forest'], storm: ['night', 'sea'], sky: ['sunrise', 'mountain'], stadium: ['park', 'street'], hospital: ['room', 'city'], mosque: ['village', 'night'], sunrise: ['park', 'mountain'], sunset: ['sea', 'park'] };

/* ---------- which characters fit? ---------- */
var FIT = {
	he: { any: ['blue-stand', 'hood-happy', 'thumb-like', 'bag-walk', 'curly-smile', 'yellow-like', 'cheer-happy', 'hoodie-smile'], kitchen: ['snack-eat', 'sweet-eat', 'thumb-like'], room: ['glass-sit', 'snack-eat', 'tea-drink'], school: ['bag-walk', 'glass-sit', 'curly-smile'], classroom: ['glass-sit', 'bag-walk', 'curly-smile'], stadium: ['ball-play', 'cheer-happy', 'thumb-like'], park: ['ball-play', 'hood-happy', 'blue-stand'], street: ['bag-walk', 'ball-play', 'blue-stand'], city: ['tie-happy', 'teen-smile', 'bag-walk'], night: ['light-happy', 'hoodie-smile', 'scared-scared'], mountain: ['explorer-smile', 'curly-smile', 'hood-happy'], jungle: ['explorer-smile', 'curly-smile', 'hood-happy'], desert: ['explorer-smile', 'blue-stand', 'curly-smile'], cave: ['explorer-smile', 'scared-scared', 'hoodie-smile'], forest: ['explorer-smile', 'curly-smile', 'hood-happy'], snow: ['hoodie-smile', 'tea-drink', 'hood-happy'], castle: ['blue-stand', 'explorer-smile', 'thumb-like'] },
	she: { any: ['flower-run', 'sunny-happy', 'plait-smile', 'pony-sit', 'braids-sit', 'pink-smile', 'polo-smile', 'azure-smile'], kitchen: ['hijab-eat', 'burger-eat', 'sunny-happy'], room: ['reader-read', 'coffee-sit', 'teddy-rest'], school: ['pencil-happy', 'plait-smile', 'reader-read'], classroom: ['reader-read', 'pencil-happy', 'artist-draw'], mosque: ['iftar-drink', 'hijab-eat', 'plait-smile'], storm: ['rain-walk', 'afraid-worry', 'azure-smile'], snow: ['winter-smile', 'camp-smile', 'azure-smile'], mountain: ['camp-smile', 'winter-smile', 'flower-run'], forest: ['camp-smile', 'flower-run', 'reader-read'], jungle: ['camp-smile', 'flower-run', 'sunny-happy'], cave: ['camp-smile', 'messy-scared', 'azure-smile'], night: ['dream-think', 'teddy-rest', 'reader-read'], village: ['flower-run', 'braids-sit', 'plait-smile'] },
	her: { any: ['sister-happy', 'student-smile', 'aunt-smile', 'seat-think', 'zara-shrug', 'friend-happy'], kitchen: ['zara-cook', 'sister-happy', 'aunt-smile'], school: ['teacher-teach', 'miss-smile', 'student-smile'], classroom: ['teacher-teach', 'miss-smile', 'student-think'], city: ['office-show', 'boss-brave', 'student-smile'], room: ['seat-think', 'sister-think', 'zara-listen'], hospital: ['office-show', 'aunt-smile', 'sister-worry'] },
	they: { any: ['twins-happy'], kitchen: ['family-cook', 'twins-happy'], room: ['family-cook', 'twins-happy'] }
};
var MOODS = [
	['sad', /\b(sad|cr(?:y|ied|ying)|tears?|alone|lonely|unhappy|miss(?:ed|es)?|lost)\b/i, { he: ['baby-cry', 'arms-worry', 'tired-tired'], she: ['alone-sad', 'cream-sad', 'tear-cry'], her: ['sister-worry', 'tear-cry', 'zara-bored'] }],
	['scared', /\b(afraid|scared|fear|terrified|ghost|dark|danger(?:ous)?|scream(?:ed)?)\b/i, { he: ['scared-scared', 'arms-worry'], she: ['messy-scared', 'afraid-worry', 'messy-panic'], her: ['sister-shock', 'tear-worry'] }],
	['angry', /\b(angry|shout(?:ed)?|cross|furious|fight|fought)\b/i, { he: ['arms-worry', 'tired-tired'], she: ['bow-angry', 'hair-cross'], her: ['zara-cross', 'boss-brave'] }],
	['tired', /\b(tired|slee?p(?:s|y|ing|t)?|bed|yawn(?:ed)?|rest)\b/i, { he: ['sleep-sleep', 'tired-tired'], she: ['teddy-rest', 'hair-tired'], her: ['tear-tired', 'zara-bored'] }],
	['think', /\b(think|thought|wonder(?:ed)?|idea|plan(?:ned)?|remember(?:ed)?|dream(?:ed|s)?)\b/i, { he: ['arms-worry', 'glass-sit'], she: ['dream-think', 'sunny-puzzled'], her: ['student-think', 'seat-think', 'sister-think'] }],
	['read', /\b(read(?:s|ing)?|books?|stud(?:y|ied)|letter)\b/i, { he: ['glass-sit', 'bag-walk'], she: ['reader-read', 'pencil-happy'], her: ['student-smile', 'teacher-teach'] }],
	['eat', /\b(eat(?:s|ing)?|ate|food|hungry|cake|dinner|lunch|breakfast)\b/i, { he: ['snack-eat', 'sweet-eat'], she: ['burger-eat', 'hijab-eat'], her: ['zara-cake', 'zara-cook'] }],
	['happy', /\b(happy|laugh(?:ed|s)?|smil(?:e|ed)|won|win|hooray|best|fun|friends?)\b/i, { he: ['cheer-happy', 'hood-happy', 'thumb-like'], she: ['flower-run', 'plait-grin', 'sunny-happy'], her: ['sister-joy', 'sister-laugh', 'friend-happy'] }]
];
var GROWN_HER = /\b(woman|mother|aunt|widow|nurse|lady|teacher|wife|journalist|lawyer|doctor|clerk|couple)\b/i, GROWN_HIM = /\b(old man|man|father|uncle|husband|king|soldier|farmer|merchant|policeman|driver|sailor|coach|tailor|woodcutter|potter|guard|grandfather|giant|wizard)\b/i;
function has(id) { var q = id.split('-'); return CAST.some(function (c) { return c.id === q[0] && c.p.some(function (p) { return p[0] === q[1]; }); }); }
function groupOf(m) {
	var p = m.plan || {}, k = p.kind || '';
	if (p.pro === 'it') return ''; if (p.pro === 'they' || p.pro === 'we') return 'they';
	if (GROWN_HIM.test(k) && p.pro !== 'she' && !/\bboy\b/i.test(k)) return 'him';
	if (p.pro === 'she') return GROWN_HER.test(k) || (m.who === 'adult' && !/girl|princess|child/i.test(k)) ? 'her' : 'she';
	if (p.pro === 'he' && (p.hero || k)) return 'he'; return '';
}
/* Characters that fit, best first. With words of a page, the feeling comes first. */
H.people = function (m, bg, text) {
	var g = groupOf(m), o = [], f = FIT[g];
	if (text && MOODS.length && g && g !== 'they' && g !== 'him') MOODS.forEach(function (q) { if (q[1].test(text)) o = o.concat(q[2][g] || []); });
	if (f) o = o.concat(f[bg] || [], f.any);
	if (!f && g !== 'him' && !H.animal(m)) o = o.concat(FIT.she[bg] || [], FIT.he[bg] || [], ['twins-happy']);
	return uniq(o).filter(has);
};

/* ---------- which things fit? ---------- */
var WORD = { kitten: 'cat', puppy: 'dog', map: 'world-map', letter: 'envelope', note: 'envelope', lamp: 'lantern', torch: 'flashlight', trophy: 'trophy', medal: 'sports-medal', prize: 'trophy', gold: 'coin', money: 'coin', coin: 'coin', treasure: 'treasure', key: 'old-key', keys: 'old-key', watch: 'watch', clock: 'alarm-clock', phone: 'mobile-phone', bag: 'backpack', 'school bag': 'backpack', bat: 'cricket-game', cricket: 'cricket-game', football: 'soccer-ball', ball: 'soccer-ball', biryani: 'curry-rice', rice: 'cooked-rice', tea: 'hot-beverage', milk: 'glass-of-milk', cake: 'birthday-cake', bread: 'bread', roti: 'flatbread', pot: 'pot-of-food', recipe: 'cooking', recipes: 'cooking', cook: 'cooking', cooking: 'cooking', kitchen: 'cooking', food: 'pot-of-food', apple: 'red-apple', egg: 'egg', book: 'open-book', notebook: 'notebook-with-decorative-cover', diary: 'notebook-with-decorative-cover', library: 'books', books: 'books', reading: 'books', learning: 'books', education: 'books', english: 'books', exam: 'pencil', maths: 'pencil', pen: 'fountain-pen', drawing: 'artist-palette', paint: 'paintbrush', train: 'train', bus: 'bus', car: 'automobile', plane: 'airplane', airport: 'airplane', flight: 'airplane', ship: 'ship', boat: 'sailboat', bicycle: 'bicycle', rickshaw: 'auto-rickshaw', rocket: 'rocket', robot: 'robot', dragon: 'dragon', lion: 'lion', owl: 'owl', bear: 'bear', crow: 'blackbird', bird: 'bird', birds: 'bird', star: 'glowing-star', stars: 'glowing-star', ring: 'ring', crown: 'crown', king: 'crown', princess: 'crown', prince: 'crown', queen: 'crown', kingdom: 'crown', magic: 'magic-wand', wizard: 'magic-wand', fairy: 'magic-wand', mirror: 'mirror', candle: 'candle', umbrella: 'umbrella', shoe: 'running-shoe', shoes: 'running-shoe', photograph: 'camera', photo: 'camera', photos: 'camera', seed: 'seedling', seeds: 'seedling', plant: 'potted-plant', plants: 'potted-plant', vegetables: 'carrot', tree: 'deciduous-tree', flower: 'sunflower', flowers: 'bouquet', garden: 'sunflower', feather: 'feather', gift: 'wrapped-gift', wedding: 'bouquet', birthday: 'birthday-cake', microphone: 'microphone', speaking: 'microphone', music: 'musical-notes', flute: 'flute', guitar: 'guitar', computer: 'laptop', business: 'briefcase', office: 'briefcase', interview: 'briefcase', job: 'briefcase', shop: 'convenience-store', customer: 'handbag', idea: 'light-bulb', ideas: 'light-bulb', confidence: 'glowing-star', habits: 'check-mark-button', 'managing time': 'hourglass-not-done', love: 'red-heart', family: 'red-heart', heart: 'red-heart', kindness: 'red-heart', friend: 'red-heart', animals: 'lion', 'wild animals': 'elephant', planets: 'ringed-planet', space: 'rocket', volcanoes: 'volcano', ocean: 'whale', travel: 'luggage', travelling: 'luggage', trip: 'luggage', chess: 'puzzle-piece', secret: 'locked', mystery: 'magnifying-glass-tilted-left', detective: 'magnifying-glass-tilted-left', compass: 'compass', sword: 'crossed-swords', ghost: 'ghost', doll: 'teddy-bear', 'teddy bear': 'teddy-bear', teddy: 'teddy-bear', blanket: 'bed', pillow: 'bed', shawl: 'scarf', coat: 'coat', suitcase: 'luggage', newspaper: 'newspaper', radio: 'radio', bucket: 'bucket', rope: 'knot', stone: 'gem-stone', whistle: 'bell', bottle: 'potted-plant', poems: 'fountain-pen', rain: 'umbrella-with-rain-drops', snow: 'snowflake', moon: 'crescent-moon', 'social media': 'mobile-phone', technology: 'laptop', cricketer: 'cricket-game', runner: 'running-shoe', doctor: 'briefcase', fire: 'fire', bee: 'honeybee', baker: 'bread' };
var BIG = /^(house|castle|school|hospital|mosque|stadium|mountain|hotel|bank|factory|cloud|sun|water-wave|rock|wood|door|window)$/;
H.things = function (t) {
	t = ' ' + String(t || '').toLowerCase().replace(/[^a-z' ]+/g, ' ') + ' '; var o = [];
	Object.keys(WORD).filter(function (w) { return w.indexOf(' ') > 0 && t.indexOf(' ' + w + ' ') >= 0; }).forEach(function (w) { o.push(WORD[w]); });
	t.split(/\s+/).forEach(function (w) { var s = w.replace(/s$/, ''); if (WORD[w]) o.push(WORD[w]); else if (KNOWN[w]) o.push(w); else if (WORD[s]) o.push(WORD[s]); else if (KNOWN[s]) o.push(s); });
	return uniq(o).filter(function (i) { return KNOWN[i] && !BIG.test(i); });
};
var USUAL = { kitchen: ['cooking', 'pot-of-food', 'bread', 'birthday-cake', 'teapot', 'carrot', 'tomato'], room: ['books', 'teddy-bear', 'candle', 'alarm-clock', 'couch-and-lamp', 'cat'], school: ['backpack', 'books', 'pencil', 'soccer-ball', 'bell', 'bus'], classroom: ['books', 'pencil', 'globe-showing-asia-australia', 'backpack', 'notebook-with-decorative-cover'], park: ['kite', 'dog', 'butterfly', 'soccer-ball', 'sunflower', 'bicycle'], forest: ['fox', 'owl', 'mushroom', 'rabbit', 'butterfly', 'deer'], jungle: ['lion', 'parrot', 'monkey', 'tiger', 'elephant', 'snake'], sea: ['crab', 'spiral-shell', 'sailboat', 'dolphin', 'bird', 'treasure'], underwater: ['fish', 'octopus', 'dolphin', 'turtle', 'treasure', 'tropical-fish'], space: ['rocket', 'flying-saucer', 'alien', 'ringed-planet', 'satellite', 'robot'], moon: ['rocket', 'alien', 'robot', 'telescope', 'flying-saucer'], city: ['taxi', 'bus', 'mobile-phone', 'briefcase', 'bicycle'], street: ['auto-rickshaw', 'bicycle', 'cat', 'umbrella', 'dog'], market: ['basket', 'mango', 'tomato', 'coin', 'banana'], village: ['goat', 'chicken', 'basket', 'cow', 'bucket'], farm: ['cow', 'goat', 'chicken', 'tractor', 'horse'], river: ['duck', 'canoe', 'fish', 'frog', 'fishing-pole'], mountain: ['compass', 'eagle', 'tent', 'goat', 'hiking-boot'], snow: ['snowman-without-snow', 'penguin', 'sled', 'scarf', 'snowflake'], desert: ['camel', 'scorpion', 'compass', 'world-map', 'lizard'], castle: ['crown', 'dragon', 'horse', 'shield', 'crossed-swords'], cave: ['flashlight', 'bat', 'treasure', 'gem-stone', 'lantern'], night: ['owl', 'lantern', 'glowing-star', 'cat', 'crescent-moon'], storm: ['umbrella-with-rain-drops', 'high-voltage', 'lantern', 'cat'], sky: ['bird', 'kite', 'airplane', 'balloon', 'eagle'], stadium: ['cricket-game', 'soccer-ball', 'trophy', 'sports-medal', 'running-shoe'], hospital: ['ambulance', 'bouquet', 'teddy-bear', 'red-heart'], mosque: ['lantern', 'crescent-moon', 'dove', 'diya-lamp'], sunrise: ['bird', 'butterfly', 'hot-beverage', 'bicycle'], sunset: ['bird', 'sailboat', 'kite', 'camera'], plain: ['red-heart', 'glowing-star', 'balloon', 'books'] };
var BEAST = /\b(cat|kitten|dog|puppy|rabbit|lion|fox|elephant|bear|owl|goat|horse|cow|duck|monkey|tiger|mouse|parrot|turtle|frog|fish|camel|bird|crow|robot|dragon|star|penguin|deer|butterfly|unicorn|dolphin|whale|wolf|panda|sheep|donkey)\b/i;
H.animal = function (m) { var p = m.plan || {}, k = p.kind || '', w; if (/\b(boy|girl|man|woman|child|rider|student|person)\b/i.test(k)) return ''; w = k.match(BEAST) || (p.pro === 'it' && !k ? String(m.title || '').match(BEAST) : null); if (!w) return ''; w = w[1].toLowerCase(); w = { sheep: 'ewe', star: 'glowing-star' }[w] || WORD[w] || w; return KNOWN[w] ? w : ''; };

/* ---------- ready pictures ---------- */
var SPOT = [[], [50], [29, 72], [20, 50, 80]], THING = [[82, 80], [17, 82], [85, 59], [14, 60]];
H.put = function (sc, lift) { // everybody stands next to each other, small enough for all
	var c = sc.items.filter(function (i) { return i.t === 'c'; }), t = sc.items.filter(function (i) { return i.t === 's' && !i.hero; }), o = sc.items.filter(function (i) { return i.t !== 'c' && !(i.t === 's' && !i.hero); }), n = Math.min(3, c.length);
	c = c.slice(0, 3).map(function (it, i) { var who = CAST.filter(function (q) { return q.id === it.id.split('-')[0]; })[0], h = who.h * (sc.ar === 'wide' ? 1 : .94) * [1, 1, .84, .68][n], room = [0, 86, 54, 40][n], s = A.stand(it.id, SPOT[n][i], h, sc.ar); if (s.w > room) s = A.stand(it.id, SPOT[n][i], h * room / s.w, sc.ar); if (lift && !who.b) s.y = Math.round((s.y - 6) * 10) / 10; return s; });
	var spots = n === 1 && c[0].w > 62 || n > 1 ? [[84, 90], [15, 90], [50, 91]] : THING;
	t = t.slice(0, spots.length).map(function (it, i) { return { t: 's', id: it.id, x: spots[i][0], y: spots[i][1], w: sc.ar === 'wide' ? 15 : 21, r: 0, f: 0 }; });
	sc.items = o.map(function (i) { delete i.hero; return i; }).concat(c, t); return sc;
};
function make(bg, ar, who, things, beast, lift) {
	var sc = { bg: bg, ar: ar, col: '', items: who.map(function (id) { return { t: 'c', id: id }; }) };
	if (beast) sc.items.push({ t: 's', id: beast, hero: 1, x: who.length ? 76 : 48, y: who.length ? 78 : 70, w: (ar === 'wide' ? 34 : 50) * (who.length ? .6 : 1), r: 0, f: 0 });
	things.forEach(function (i) { if (i !== beast) sc.items.push({ t: 's', id: i }); });
	return H.put(sc, lift);
}
function planText(p) { return [p.place, p.kind, p.object, p.problem, p.want, p.topic, p.friend].filter(Boolean).join('. '); }
/* Backgrounds for a book, best first: the title, then the place of the plan, then the rest of the plan, then the kind of book. */
H.bgs = function (m, text, usual) {
	var p = m.plan || {}, mine = uniq([].concat(H.places(text || m.title), H.places(p.place)));
	if (!mine.length) mine = H.places([m.title, p.topic, m.topic, planText(p)].join('. '));
	return { mine: mine, all: uniq(mine.concat(mine.length ? NEAR[mine[0]] || [] : [], usual || [], ['park'])) };
};
/* n ready pictures. text = the words of one page (nothing for the cover). keep = characters who are already in the book. */
H.scenes = function (m, ar, o) {
	o = o || {}; var b = H.bgs(m, o.text, o.usual), p = m.plan || {}, beast = H.animal(m), n = o.n || 6, turn = o.turn || 0, out = [], seen = {}, i, tx = o.text ? H.things(o.text) : [], th = uniq(tx.concat(H.things([m.title, p.object].join('. ')), H.things([p.topic, m.topic, p.place].join('. ')))), keep = (o.keep || []).filter(has);
	for (i = 0; out.length < n && i < 60; i++) {
		var k = i + turn * n, main = b.mine.length ? b.mine.length : 1, bg = k % 6 < 3 ? b.all[0] : k % 6 === 3 && main > 1 ? b.all[1] : b.all[(k % 6 < 5 ? 1 : 2) + turn] || b.all[k % b.all.length];
		var ppl = uniq(keep.concat(H.people(m, bg, o.text))), us = (USUAL[bg] || []), who = [], t = [];
		if (beast) { if (k % 3 === 2 && keep.length) who = [keep[0]]; }
		else if (ppl.length) { who = [ppl[k % Math.min(ppl.length, 6)]]; if (k % 6 === 2 && ppl.length > 2 && !/^(twins|family|iftar|hijab)/.test(who[0])) { var two = groupOf(m) === 'they' ? '' : p.pro === 'she' ? (FIT.he[bg] || FIT.he.any)[0] : (FIT.she[bg] || FIT.she.any)[0]; if (two && !/^(iftar|hijab)/.test(two) && two !== who[0]) who.push(two); } }
		if (th.length) t.push(th[k % th.length]); else if (!who.length || k % 2) t.push(us[k % (us.length || 1)]);
		if (!who.length && !beast) { t = uniq(t.concat(th, us)).slice(0, 3); }
		var key = bg + who + t; if (seen[key]) continue; seen[key] = 1; out.push(make(bg, ar, who, uniq(t).filter(Boolean), beast, !o.text)); // a cover needs room for the writer's name
	}
	return out;
};
H.cover = function (m, ar, usual) { return H.scenes(m, ar, { n: 1, usual: usual })[0]; };
H.usual = function (bg) { return USUAL[bg] || USUAL.plain; };
H.suggestThings = function (m, bg) { var p = m.plan || {}; return uniq(H.things([p.object, m.title, p.kind, p.topic, m.topic, p.place, p.problem].join('. ')).concat(H.usual(bg), USUAL.plain)); };

/* ---------- titles ---------- */
function cap(t) { return String(t).replace(/(^|[\s"“(-])([a-z])/g, function (a, s, c) { return s + c.toUpperCase(); }); }
function noun(t, prep) { // "in a deep jungle" -> "The Deep Jungle"
	t = String(t || '').trim().replace(/[.!?]+$/, ''); if (prep) t = t.replace(/^(in|on|at|under|inside|near|behind|by|beside|above)\s+/i, ''); if (!t || t.split(/\s+/).length > 6) return '';
	return cap(/^(a|an|the)\s/i.test(t) ? 'the ' + t.replace(/^(a|an|the)\s+/i, '') : t);
}
H.titles = function (m) {
	var p = m.plan || {}, me = p.pro === 'I' || p.pro === 'we', h = me ? '' : cap(p.hero || ''), k = noun(p.kind), o = noun(p.object), l = noun(p.place, 1), f = noun(p.friend), t = cap(p.topic || m.topic || ''), w = String(p.want || '').replace(/^to\s+/i, ''), out = [], many = p.pro === 'they';
	if (h && o) out.push(h + ' And ' + o); if (l) out.push('The Secret Of ' + l); if (h && l) out.push(h + ' ' + cap(/^(in|on|at|under|inside|near|behind|by|beside|above)\b/i.test(p.place) ? p.place.trim().split(/\s/)[0] : 'in') + ' ' + l);
	if (k && w && w.split(/\s+/).length < 7) out.push(k + ' Who Wanted To ' + cap(w)); if (h && f) out.push(h + ' And ' + f); if (o) out.push(o); if (h) out.push(h + (/s$/.test(h) || many ? '\u2019' : '\u2019s') + ' Big Day'); if (p.problem && p.problem.split(/\s+/).length < 8) out.push('When ' + cap(p.problem)); if (me && l) out.push('My Days ' + cap(p.place));
	if (t) out = out.concat(['All About ' + t, t + ' Made Simple', 'My Book Of ' + t, t + ': Where To Start']);
	return uniq(out).filter(function (x) { return x.length < 70; });
};

/* ---------- help for the boxes: questions with ready answers ---------- */
H.forms = {
	dedication: { name: 'This Book Is For', ur: 'یہاں لکھیں کہ یہ کتاب کس کے نام ہے، جیسے امی، ابو یا کوئی دوست۔ پہلے انسان چنیں، پھر وجہ۔', ask: [
		['who', 'Who Is This Book For?', 'یہ کتاب کس کے لیے ہے؟', ['my mother', 'my father', 'my grandmother', 'my grandfather', 'my teacher', 'my best friend', 'my sister', 'my brother', 'everyone who loves stories']],
		['why', 'What Do You Want To Say?', 'آپ کیا کہنا چاہتے ہیں؟', ['with all my love', 'thank you for every story', 'because you always believe in me', 'because you make me laugh', 'I hope this book makes you smile', 'you are my hero']]],
		make: function (a) { return a.who || a.why ? 'For ' + (a.who || '____') + (a.why ? ', ' + a.why : '') + '.' : ''; } },
	about: { name: 'About The Writer', ur: 'یہاں اپنے بارے میں لکھیں: نام، آپ کہاں رہتے ہیں اور کیا پسند ہے۔ اپنا پتا یا فون نمبر نہ لکھیں۔', ask: [
		['name', 'What Is Your Name?', 'آپ کا نام کیا ہے؟', []],
		['place', 'Where Do You Live?', 'آپ کہاں رہتے ہیں؟ صرف شہر یا ملک لکھیں۔', ['Lahore', 'Karachi', 'Islamabad', 'Peshawar', 'Quetta', 'a small village', 'a big city']],
		['like', 'What Do You Like?', 'آپ کو کیا پسند ہے؟', ['reading', 'drawing', 'cricket', 'cooking', 'animals', 'travelling', 'science', 'long walks']],
		['dream', 'What Do You Want To Do One Day?', 'آپ ایک دن کیا کرنا چاہتے ہیں؟', ['write many more books', 'be a teacher', 'be a doctor', 'see the world', 'help people', 'open my own shop']]],
		make: function (a, hard) { return hard ? [a.name && a.place ? a.name + ' lives in ' + a.place + ' and loves telling stories.' : '', a.like ? 'When there is no page to finish, there is always ' + a.like + '.' : '', a.dream ? 'The next dream is to ' + a.dream + '.' : ''].filter(Boolean).join(' ') : [a.name ? 'My name is ' + a.name + '.' : '', a.place ? 'I live in ' + a.place + '.' : '', a.like ? 'I like ' + a.like + '.' : '', a.dream ? 'One day, I want to ' + a.dream + '.' : ''].filter(Boolean).join(' '); } }
};
/* Words on the back cover, for each kind of book. {tokens} are filled by the app. */
H.blurb = function (shape) {
	var ur = 'کتاب کے پیچھے چند جملے ہوتے ہیں تاکہ پڑھنے والا کتاب کھولنا چاہے۔ کہانی کا اختتام نہ بتائیں۔';
	if (shape === 'story') return { name: 'Words On The Back Cover', ur: ur, story: 1, ask: [
		['kind', 'Who Is The Hero?', 'ہیرو کون ہے؟', 'kind'], ['place', 'Where Does It Happen?', 'کہانی کہاں ہوتی ہے؟', 'place'], ['want', 'What Does The Hero Want?', 'ہیرو کیا چاہتا ہے؟', 'want'], ['problem', 'What Goes Wrong?', 'کیا مسئلہ ہوتا ہے؟', 'problem'],
		['q', 'End With A Question', 'آخر میں ایک سوال لکھیں۔', ['What will happen next?', 'Will there be a happy ending?', 'Who can help now?', 'Is there still time?', 'Can one small idea change everything?']]],
		line: function (a, own) { return [a.kind ? own ? 'This is my story: ' + a.kind + '.' : '{Hero is} {kind}.' : '', a.place ? 'The story happens {in place}.' : '', a.want ? '{He want} {want}.' : '', a.problem ? 'But then {problem}!' : '', a.q || ''].filter(Boolean).join(' '); } };
	if (shape === 'info') return { name: 'Words On The Back Cover', ur: ur, ask: [
		['topic', 'What Is The Book About?', 'کتاب کس بارے میں ہے؟', 'topic'], ['reader', 'Who Is It For?', 'یہ کس کے لیے ہے؟', 'reader'], ['in', 'What Is Inside?', 'کتاب میں کیا ہے؟', ['easy steps', 'real examples', 'useful tips', 'my own experience', 'questions to think about']], ['q', 'Last Words', 'آخری جملہ', ['Open the book and start today.', 'Take one small step with every page.', 'Read it, try it, and share it.']]],
		make: function (a) { return [a.topic ? 'This book is about ' + a.topic + '.' : '', a.reader ? 'It is for ' + a.reader + '.' : '', a.in ? 'Inside, you will find ' + a.in + '.' : '', a.q || ''].filter(Boolean).join(' '); } };
	return { name: 'Words On The Back Cover', ur: ur, ask: [
		['what', 'What Is In This Book?', 'اس کتاب میں کیا ہے؟', { life: ['my childhood', 'my family', 'the people who helped me', 'the hard days and the good days'], diary: ['my days', 'my thoughts', 'small happy moments', 'my summer'], poem: ['poems about nature', 'poems about feelings', 'poems for quiet evenings', 'funny poems'], cook: ['recipes from my family', 'easy food for busy days', 'sweet things', 'food from my city'] }[shape] || ['my ideas', 'my stories']], ['when', 'When Should People Read It?', 'لوگ اسے کب پڑھیں؟', ['on a rainy day', 'before you sleep', 'with your family', 'when you need a smile', 'with a cup of tea']], ['why', 'Why Did You Write It?', 'آپ نے یہ کیوں لکھی؟', ['I did not want to forget', 'these words were waiting inside me', 'I wanted to share something good', 'my family asked me to write it down']]],
		make: function (a) { return [a.what ? 'This book is about ' + a.what + '.' : '', a.why ? 'I wrote it because ' + a.why + '.' : '', a.when ? 'Read it ' + a.when + '.' : ''].filter(Boolean).join(' '); } };
};
H.look = ['tall and quiet', 'small and quick', 'big brown eyes', 'short black hair', 'a warm smile', 'an old green coat', 'round glasses', 'always carries a bag', 'grey hair and kind eyes'];
H.caps = ['This is {hero}.', '{Hero is} {in place}.', 'What a day!', 'Look at this!', 'Who is there?', 'What will happen now?', 'A quiet moment.', 'My favourite place.'];
H.heads = ['A New Day', 'Oh No!', 'The Surprise', 'A Big Idea', 'What Now?', 'Something Strange', 'The Long Way', 'A Good Friend', 'One More Try', 'Home Again'];
H.subs = ['A Story For Every Child', 'A Short Story', 'A Story Of Friendship', 'A True Story', 'Book One', 'For Young Readers', 'A Story From Pakistan', 'Small Steps For Every Day'];
H.says = ['Hello!', 'Help me!', 'Come here!', 'Look at that!', 'Who are you?', 'Thank you!', 'I am sorry.', 'Let us go!', 'Oh no!', 'We did it!', 'Where is it?', 'Do not be afraid.'];
H.thinks = ['What is that?', 'I have an idea!', 'I am afraid.', 'I miss my home.', 'What should I do?', 'This is strange.', 'I can do it!', 'Is it true?'];
H.topics = { diary: ['my days', 'my school year', 'my holidays', 'my family', 'my new city'], poem: ['nature', 'my family', 'rain', 'friendship', 'my country', 'dreams'], cook: ['my mother\u2019s recipes', 'easy snacks', 'sweet things', 'food for Eid', 'healthy lunches'] };

/* ---------- gaps ----------
   Ready answers for one gap. An answer is only offered when it makes a correct sentence.
   When the rules cannot be sure, there are no ready answers and the writer uses own words. */
var AN = /^[aeiou]/i, GOOD = /\b(happy|glad|proud|laugh(?:ed|s)?|smil(?:ed|ing)|friends?|love[ds]?|likes?|excited|favourite|best|thank(?:ed|ful)?|beautiful|fun)\b/i, BAD = /\b(sad|scared|afraid|worried|angry|cr(?:y|ied|ying)|lonely|alone|tired|hard|difficult|problem|not easy|lost|nervous)\b/i;
function subj(t, m) {
	var p = (m.plan || {}).pro, h = (m.plan || {}).hero, a = t.match(/\b(I|he|she|we|they|it)\b/gi) || [], x = (a.pop() || '').toLowerCase(), last = Math.max.apply(null, ['I', 'he', 'she', 'we', 'they', 'it', 'He', 'She', 'We', 'They', 'It'].map(function (w) { var r = new RegExp('\\b' + w + '\\b', 'g'), k = -1, q; while ((q = r.exec(t))) k = q.index; return k; }));
	if (h && t.lastIndexOf(h) > last && /^(he|she|it|they)$/.test(p)) x = p; return x === 'i' ? 'I' : x;
}
/* Is this sentence about the past? */
function pastOf(t) {
	if (/\b(was|were|had|did|went|said|felt|ran|saw|knew|came|took|found|could|began|became|got|chose|sat|ate|told|stood|left|lost|understood)\b/i.test(t)) return true;
	return !/\b(is|am|are|has|have|need|wants?|feels?|will|can)\b/i.test(t) && /\b(?!need\b|indeed\b|bed\b|red\b)\w{2,}ed\b/i.test(t);
}
function clause(t, past, m) {
	var s = subj(t, m), g = GOOD.test(t), b = BAD.test(t), be, hv, l; if (/\bnot (?:happy|glad|fun)\b/i.test(t)) { b = true; g = false; }
	if (!s || s === 'it' && !((m.plan || {}).pro === 'it' && (t.indexOf(m.plan.hero) >= 0 || /\bit (was|is) (so )?(happy|sad|scared|angry)\b/i.test(t)))) return past ? (b ? ['nobody came to help', 'the rain did not stop', 'the door was locked', 'something was wrong'] : g ? ['everyone was kind', 'a friend came to help', 'the sun was shining', 'something good happened'] : ['it was late', 'nobody knew the answer', 'the weather was bad', 'something was different']) : b ? ['it takes a lot of time', 'there is so much to learn'] : ['it helps people', 'it makes life easier', 'we can learn from it', 'everyone can enjoy it'];
	be = past ? s === 'I' || s === 'he' || s === 'she' || s === 'it' ? 'was' : 'were' : s === 'I' ? 'am' : s === 'we' || s === 'they' ? 'are' : 'is'; hv = past ? 'had' : s === 'he' || s === 'she' || s === 'it' ? 'has' : 'have';
	if (past) l = b ? ['S BE alone', 'S BE far from home', 'S had made a mistake', 'S could not find the way', 'nobody came to help'] : g ? ['S had a new friend', 'S found the answer', 'S BE not alone any more', 'S had done something good', 'everyone was kind'] : ['S had an idea', 'S wanted to know more', 'S BE late', 'S had to go home', 'S had a secret'];
	else l = b ? ['S BE alone', 'S BE far from home', 'S cannot find the way', 'S HV no time'] : g ? ['S HV a good friend', 'S BE not alone', 'S HV something new', 'S can play all day'] : ['S HV an idea', 'S BE ready', 'S HV a lot to do', 'S can learn something new'];
	return l.map(function (x) { return x.replace(/\bS\b/g, s).replace('BE', be).replace('HV', hv); });
}

var DO = ['find the key', 'go home', 'help a friend', 'open the door', 'learn something new', 'tell the truth', 'try again', 'run fast'], THINGADJ = ['strange', 'quiet', 'beautiful', 'dark', 'very small', 'very old', 'easy', 'wonderful'], HUGE = ['a big dog', 'an old house', 'a small box', 'a tall tree', 'a strange light', 'an open door'], SPOTS = ['the park', 'the old house', 'the market', 'the river', 'the school', 'the garden'], SOFT = ['flowers', 'warm bread', 'rain', 'fresh fruit', 'old books'];
H.slot = function (before, after, m) {
	var b = before.replace(/\s+/g, ' ').toLowerCase(), sent = before.split(/[.!?]\s+|\n/).pop(), low = sent.toLowerCase().replace(/^[\s"“]+/, ''), a = after.replace(/^[ ]/, ''), end = !after || /^\s*([.,!?;\n]|$)/.test(after), p = m.plan || {}, past = pastOf(sent), s = subj(before, m), f;
	function t(r) { return r.test(low + (/\s$/.test(sent) && !/\s$/.test(low) ? ' ' : '')); }
	function is(k, l, g) { return { k: k, l: uniq(l), g: g || '' }; }
	/* before a noun */
	if (/^eyes\b/.test(a)) return is('Which Word Tells How The Eyes Look?', ['brown', 'bright', 'kind', 'dark', 'sleepy']);
	if (/^(hair|face|smile|voice)\b/.test(a)) return is('Which Word Describes It?', /^hair/.test(a) ? ['black', 'brown', 'short', 'long', 'curly'] : ['kind', 'warm', 'gentle', 'sad']);
	if (/^(day|morning|evening|night|week|summer|idea|surprise|place|house|room|journey|story)\b/.test(a) && t(/\b(a|the|one)\s$/)) return is('Which Word Describes It?', ['quiet', 'long', 'strange', 'beautiful', 'wonderful']);
	if (/^(days|weeks|minutes|people|cups|spoons|hours|years)\b/.test(a) && t(/(for|for about|\()\s$/) || /^(cups|spoons) of\b/.test(a)) return is('How Many?', ['two', 'three', 'five', 'ten']);
	if (/^as\b/.test(a) && t(/\bas\s$/)) return is('Which Word Describes It?', ['big', 'small', 'quiet', 'fast', 'old']);
	if (/^(said|asked|shouted|whispered|answered)\b/.test(a) && (/["”,]\s*$/.test(before) || !low.trim())) return is('Who Is Speaking?', !low.trim() ? ['The old man', 'My friend', 'A small voice'] : ['the old man', 'my friend', 'a small voice', 'the teacher']);
	if (!end) return null;
	/* speech */
	if (/(^|\s)["“]\s*$/.test(before)) return is('What Do They Say?', /^[.,]/.test(after) ? H.says.filter(function (x) { return !/\?$/.test(x); }).map(function (x) { return x.replace(/[.!]$/, ''); }) : H.says);
	if (t(/["”,]\s*(said|asked|shouted|cried|whispered|answered|says)\s$/) || /["”]\s*(said|asked|shouted|cried|whispered|answered|says)\s$/.test(b)) return is('Who Is Speaking?', ['the old man', 'my friend', 'a small voice', 'the teacher', 'the little girl']);
	/* names and people */
	if (t(/\bname (is|was)\s$/)) return is('Choose A Name', /my friend|friend/.test(low) ? ['Hamza', 'Zoya', 'Bilal', 'Amna'] : [p.hero && !/\bmy\b/.test(low) ? p.hero : '', 'Sara', 'Ali', 'Zoya', 'Bilal', 'Amna', 'Hamza']);
	if (t(/\b(mother|father|sister|brother|grandmother|grandfather|best friend|teacher) (is|was)\s$/)) return is('What Is This Person Like?', ['kind', 'funny', 'brave', 'clever', 'patient'], 'character');
	/* because, that ... */
	if (t(/\bbecause\s$/)) return is('Why? Choose A Reason', clause(sent, past, m));
	if (t(/\b(knew|learned|realised|thought|know|think|hope|felt|sure|believe|believed)\s+(that\s)?$/) && t(/\bthat\s$/)) return is('Finish The Thought', past ? ['nothing was impossible', 'home was not far away', 'someone was there', 'the answer was close'] : ['it is possible', 'good things take time', 'kind words help']);
	/* there is, a, the */
	if (t(/\bthere (was|is)\s$/) || t(/\b(saw|found|noticed|(?:could|can) see|i see|holding|carried|heard about|met)\s$/) || t(/^this is\s$/)) return is('What Is It?', t(/\bmet\s$|(once upon|long time ago).*was\s$/) ? ['an old man', 'a kind woman', 'a small boy', 'a strange cat'] : HUGE);
	if (t(/\bthere (are|were)\s$/)) return is('What Is There?', ['many trees', 'two birds', 'many people', 'some old books', 'three children']);
	if (t(/\b(hear|heard|hears)\s$/)) return is('What Is The Sound?', ['a loud noise', 'a soft voice', 'a song', 'footsteps', 'the wind'], '');
	if (t(/\b(hear|heard|hears|voice of|sound of) an?\s$/)) return is('What Is The Sound?', ['loud noise', 'soft voice', 'strange song', 'bell']);
	if (t(/\bsound of\s$/)) return is('What Is The Sound?', ['rain', 'the wind', 'birds', 'footsteps', 'soft music']);
	if (t(/\b(smells?|smelled|smell) of\s$/) || t(/\bi (can )?smell\s$/)) return is('What Is The Smell?', SOFT);
	if (t(/\b(i|and) (can )?tastes?\s$/) && t(/\bi (can )?taste\s$/)) return is('What Is The Taste?', ['honey', 'warm tea', 'salt', 'sweet mango']);
	if (t(/\bi (can )?touch\s$/)) return is('What Do You Touch?', ['cold water', 'soft grass', 'an old wall', 'warm sand']);
	if (t(/\b(smells|tastes|smelled|tasted)\s$/)) return is('Which Word Describes It?', ['sweet', 'fresh', 'delicious', 'strange'], '');
	if (t(/\b(was|is|became|saw|see|see|met|found|be|has|had|have|like|really) an\s$/)) return is('What Is It?', t(/\b(be|became) an\s$/) ? ['artist', 'engineer', 'explorer'] : ['old key', 'empty box', 'open door', 'amazing secret']);
	if (t(/\b(be|become|became) a\s$/)) return is('What?', ['teacher', 'doctor', 'writer', 'good friend', 'pilot']);
	if (t(/\b(was|is|really|see|saw|found|met|has|had|have|and|in) a\s$/)) return is('What Is It?', t(/\bheat\b/) ? ['large pan', 'small pot', 'deep pan'] : t(/\bin a\s$/) ? ['small village', 'big city', 'quiet place', 'dark room', 'magic forest'] : t(/\b(he|she|i) (was|is|am) a\s$/) || p.hero && low.indexOf(p.hero.toLowerCase() + ' was a ') >= 0 ? ['good friend', 'brave child', 'quiet person', 'kind helper'] : ['big surprise', 'small secret', 'strange letter', 'golden key', 'little bird']);
	if (t(/\ba big\s$/)) return is('What Is It?', ['house', 'box', 'dog', 'surprise', 'secret']);
	if (t(/\ba little\s$/)) return is('Which Word?', past ? ['scared', 'sad', 'tired', 'strange'] : ['tired', 'shy', 'nervous']);
	if (t(/\bopened the\s$/)) return is('What Was Opened?', ['door', 'box', 'letter', 'old book', 'window']);
	if (t(/\bthe biggest\s$/)) return is('What?', ['city', 'river', 'animal', 'problem', 'surprise']);
	/* prepositions */
	if (t(/\b(full of|proud of|afraid of|lack of|careful with|dreamed of|afraid)\s$/)) return is('Choose Some Words', t(/full of\s$/) ? ['flowers', 'old books', 'light', 'people', 'surprises'] : t(/proud of\s$/) ? [s === 'I' ? 'my work' : '', s === 'I' ? 'my family' : '', 'this moment', 'the little team'] : t(/careful with\s$/) ? ['fire', 'hot water', 'sharp knives', 'your words'] : t(/lack of\s$/) ? ['time', 'practice', 'sleep', 'money'] : t(/dreamed of\s$/) ? ['the sea', 'a better day', 'home', 'the stars'] : ['the dark', 'loud noises', 'deep water', 'the storm']);
	if (t(/\b(went|ran|walked|goes|go|came|got|run|hurried|moved)\s(back )?to\s$/) || t(/\breached\s$/) || t(/\bcame from\s$/)) return is('Which Place?', SPOTS);
	if (t(/\b(born|lives?|lived|grew up|house was) in\s$/)) return is('Which Place?', ['Lahore', 'Karachi', 'a small village', 'a big city', 'the mountains']);
	if (t(/\b(looks|looked|is|was|sounds|sounded|feels) like\s$/)) return is('What Is It Like?', ['a dream', 'a big cloud', 'an old friend', 'a small star', 'a quiet song']);
	if (t(/\bis about\s$/) || t(/\b(thought|think|thinking|talk|talked|know) about\s$/)) return is('About What?', ['friendship', 'a long journey', 'my family', 'the future', 'a brave choice'].filter(function (x) { return s === 'I' || !/^my/.test(x); }));
	if (t(/\bwith\s$/) && t(/\b(play|played|went|go|live|lives|lived|talk|talked|walked)\b/)) return is('With Who?', ['a good friend', 'the whole family', 'an old neighbour', 'a small dog']);
	/* verbs */
	if (t(/\b(try|tries|tried|want|wants|wanted|had|have|has|need|needs|needed|started|starts|began|begins|forget|like|likes|love|loves|hard|easy|better|able|decided|hoped|hope|learned|you|going|used|time)\s(not )?to\s$/) || t(/\b(could|can|will|shall|would|should|must|can also|will never|can now|do not|did not|could not|cannot|please)\s$/)) return is('What Is The Action?', t(/\bthank you to\s$/) ? [] : DO);
	if (t(/\b(hero|and|then|suddenly|finally)?\W*\b(he|she|they|we|i)\s$/) && past) return is('What Happened? Choose An Action', ['opened the door', 'ran home', 'found a letter', 'laughed out loud', 'asked for help', 'closed the book']);
	/* like, eat, play, need */
	if (t(/\b(eat|ate|eats|cook|cooked)\s$/)) return is('What Food?', ['rice and lentils', 'warm bread', 'fresh fruit', 'soup', 'a mango']);
	if (t(/\b(play|played|plays)\s$/)) return is('Which Game?', ['cricket', 'football', 'chess', 'games']);
	if (t(/\bdraw\s$/)) return is('What?', ['a small house', 'a tall tree', 'a happy face']);
	if (t(/\b(like|likes|love|loves|liked|loved|not like)\s$/) && !t(/\btastes like\s$/) && !t(/\b(is|was|looks|looked|felt|sounded|light|just|places) like\s$/)) return is('What?', t(/not like\s$/) ? ['loud noise', 'cold tea', 'long queues'] : ['books', 'cricket', 'music', 'animals', 'warm days']);
	if (t(/\b(you|we|i|they) need\s$/)) return is('What Is Needed?', ['a pencil', 'some paper', 'some time', 'a little help']);
	if (t(/\b(i|he|she|they) (got|made|bought)\s$/)) return is('What?', ['a new book', 'a small gift', 'a paper boat', 'a cake']);
	/* describing words */
	if (t(/\b(felt|feels?|feeling|feel so|felt so)\s$/)) return is('How Is The Feeling?', [], 'feelings');
	if (t(/\b(today is|weather (is|was)|night was|morning was|day was)\s$/)) return is('What Is It Like?', ['sunny', 'cold', 'windy', 'warm', 'rainy']);
	if (t(/\bsince i was\s$/)) return is('Since When?', ['a child', 'six years old', 'very young']);
	if (t(/\btastes like\s$/)) return is('What Does It Taste Like?', ['honey', 'warm tea', 'salt', 'sweet mango']);
	if (t(/\bif it is too\s$/)) return is('Which Word Describes It?', ['dry', 'thick', 'sour', 'spicy']);
	if (t(/^i am\s$/) || t(/\bi was\s$/)) return is('Which Word Is True?', [], 'feelings');
	if (p.hero && low.slice(-(p.hero.length + 5)) === p.hero.toLowerCase() + ' was ' || t(/\b(he|she) (was|is)\s$/) || t(/\bthey (were|are)\s$/)) return is('What Is The Person Like?', [], 'character');
	if (t(/\b(house|it|place|room|garden|street|city|village|sky|thing) (is|was|looked|looks|seemed)( too| very| so| not)?\s$/) && !t(/(tip|best thing|first thing|problem|important thing|main thing) (is|was)\s$/) && !t(/one thing (is|was)\s$|tongue/)) return is('Which Word Describes It?', t(/thing (is|was)\s$/) ? [] : t(/(too|very|so)\s$/) ? ['big', 'cold', 'loud', 'dark', 'difficult'] : THINGADJ);
	return null;
};
})();
