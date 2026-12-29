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
	if (h && o) out.push(h + ' And ' + o); if (l && !/secret/i.test(l)) out.push('The Secret Of ' + l); if (h && l) out.push(h + ' ' + cap(/^(in|on|at|under|inside|near|behind|by|beside|above)\b/i.test(p.place) ? p.place.trim().split(/\s/)[0] : 'in') + ' ' + l);
	if (k && w && !/ (who|with|from|that) /i.test(k) && w.split(/\s+/).length < 7) out.push(k + ' Who Wanted To ' + cap(w)); if (h && f) out.push(h + ' And ' + f); if (o) out.push(o); if (h) out.push(h + (/s$/.test(h) || many ? '\u2019' : '\u2019s') + ' Big Day'); if (p.problem && p.problem.split(/\s+/).length < 8) out.push('When ' + cap(p.problem)); if (me && l) out.push('My Days ' + cap(p.place));
	if (t) out = out.concat(/^(my|our|a|an) /i.test(p.topic || m.topic) ? [t, 'The Story Of ' + t] : ['All About ' + t, t + ' Made Simple', t + ': Where To Start']);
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
/* Ready answers for the sentences of this app: words before the gap, words after it, question, answers.
   {name} lists depend on the kind of book or the person. */
var EX = [
	["it is hot and", "", "Which Word Describes It?", "dry/sunny/very quiet"],
	["(?:she|he|it) plays with", "", "With Who?", "a good friend/the whole family/a small dog"],
	["(?:she|he|it|they|i|we) wants?", "\\.", "What?", "a new friend/a big cake/a quiet place/some help"],
	["^no!\"", "say", "Who Is Speaking?", "the children/two boys/the birds"],
	["the next morning,", "", "What Happened?", "the sun was shining/everything was different/there was a letter at the door/nobody was at home"],
	["^it was", "and (?!very)", "Which Word Describes It?", "cold/dark/late/quiet"],
	["it was (?!an? ).+ and", "\\.", "Which Word Describes It?", "windy/quiet/very late/beautiful"],
	["there was a", "and a", "What Is It?", "table/lamp/small boat/red kite"],
	["(?:heard|hears) a", "sound", "Which Word Describes It?", "strange/loud/soft/sad"],
	["suddenly,", "", "What Happened?", "the door opened/the lights went out/somebody called for help/it started to rain"],
	["(?:was|were|am|are) not", "any more", "Which Word Fits?", "afraid/sad/alone/angry"],
	["^the", "was gone", "What Is Gone?", "box/letter/map/little bird"],
	["could not find", "\\.", "What?", "the way/the key/the old map/an answer"],
	["it was as .+ as", "", "As What?", "a house/a mouse/the night/a mountain"],
	["could", "or", "What Is The Action?", "run/hide/wait/tell the truth"],
	["in the end, .+ chose", "", "What?", "the hard way/to go home/to tell the truth/to stay"],
	["^the", "was really", "What Was It?", "stranger/box/noise/old man"],
	["went to sleep, but", "", "What Happened?", "the wind was loud/somebody was awake/a small light stayed on"],
	["do you want", "", "What?", "a story/some tea/a little help/to come with me"],
	["^$", "is important because", "What Is Important?", "Water/Sleep/Reading/Kindness"],
	["this book is for", "", "Who Is It For?", "children/students/parents/everyone who loves to learn"],
	["read it if you", "", "Finish The Sentence", "have ten minutes/like to learn/want to start today"],
	["the most important thing is", "", "What Is It?", "to start/to practise every day/to be kind/to ask questions"],
	["means", "", "What Does It Mean?", "a new start/hard work/time and care"],
	["^first,", "\\.", "What Is Step One?", "{first}"],
	["^next,", "\\.", "What Is The Next Step?", "{next}"],
	["^last,", "\\.", "What Is The Last Step?", "{last}"],
	["you need:", ",", "What Is Needed?", "{need1}"],
	["you need: .+,", "and", "What Else?", "{need2}"],
	["you need: .+ and", "\\.", "And What Else?", "{need3}"],
	["^for example,", "", "Give One Example", "you can start with five minutes/a small plan is enough/you can ask a friend"],
	["^my friend", "", "What About This Friend?", "helps me every day/lives near my house/makes me laugh"],
	["^one day, i", "\\.", "What Happened?", "found an old book/met a new friend/tried again"],
	["many people", ",", "What Do They Do?", "start too fast/give up early/wait too long"],
	["^always", "", "What Is A Good Habit?", "start with a small step/ask when you do not know/take your time"],
	["^[- ]*never", "\\.", "What Is A Bad Idea?", "give up too early/be afraid to ask/do everything at once"],
	["best tip is", "", "What Is It?", "to start small/to practise every day/to ask for help"],
	["now you try!", "", "What Can The Reader Do?", "Write down one idea/Start with one small step/Show it to a friend"],
	["^write three", "", "Three What?", "ideas/words/questions/short sentences"],
	["did you know\\?", "", "Tell One Fact", "{fact}"],
	["^there are .+", "in", "What Things?", "people/trees/animals/shops"],
	["^there are .+ .+ in", "", "Which Place?", "the city/the world/our village/the sea"],
	["^remember:", "", "What Should People Remember?", "small steps are enough/everyone makes mistakes/practice helps"],
	["now you know", "", "What?", "the first steps/more than before/where to begin"],
	["three big ideas are", ",", "Which Idea?", "time"],
	["three big ideas are .+,", "and", "Which Idea?", "practice"],
	["three big ideas are .+ and", "\\.", "Which Idea?", "patience"],
	["i hope you", "", "Finish The Wish", "learned something new/enjoyed this book/will try it soon"],
	["now go and", "", "What Can The Reader Do?", "try it/start today/tell a friend"],
	["my name is", "and this", "What Is Your Name?", "{author}"],
	["^there are", "people in my family", "How Many?", "four/five/six/seven"],
	["my mother is", "and", "What Is She Like?", "kind/funny/patient/hard-working"],
	["we like to", "together", "What Do You Do?", "eat/talk/play/cook"],
	["our house was", "and", "Which Word Describes It?", "small/big/old/white"],
	["our house was .+ and", "", "Which Word Describes It?", "warm/noisy/full of people/quiet"],
	["there was a", "near our house", "What Was There?", "park/school/small shop/big tree"],
	["one day at school,", "", "What Happened?", "I won a prize/I forgot my books/a new student came"],
	["i was sad when", "", "When?", "my friend moved away/we lost the match/my grandfather was ill"],
	["^$", "helped me\\.", "Who Helped?", "My teacher/My mother/A good friend/My brother"],
	["thank you to", "", "Who?", "my parents/my teacher/my best friend/everyone who helped me"],
	["now i am", "", "What Is True Now?", "happy/a student/stronger/not afraid"],
	["^every day, i", "", "What Do You Do?", "read a little/help at home/walk to school/learn new words"],
	["^never stop", "", "What?", "learning/dreaming/asking questions/trying"],
	["my message to you is", "", "What Is The Message?", "be kind/try again/never give up"],
	["^today i am", "", "How Are You Today?", "happy/tired/excited/at home"],
	["^it is", "today", "How Is The Weather?", "sunny/cold/rainy/windy"],
	["^in the morning, i", "", "What Did You Do?", "got up early/ate breakfast/went to school/helped my mother"],
	["^i played", "with", "Which Game?", "cricket/football/chess/hide and seek"],
	["best thing was", "", "What Was It?", "the food/the long walk/a surprise from my friend"],
	["^i learned", "", "What?", "a new word/how to say sorry/a lot"],
	["^i think", "", "What Do You Think?", "it was a good day/tomorrow will be better/people are kind"],
	["see a", "in the sky", "What Is It?", "bird/kite/cloud/star"],
	["^it is", "and flies", "Which Word Describes It?", "small/white/blue/free"],
	["^my .+ is as .+ as", "", "As What?", "the moon/a flower/the sun/a small bird"],
	["why is the sky", "", "Which Word Describes It?", "blue/grey/dark/red"],
	["where does the", "go", "What?", "sun/rain/wind/river"],
	["we eat it on", "", "When?", "Fridays/Eid/cold days/birthdays"],
	["first, wash", "\\.", "What?", "the rice/the vegetables/the fruit/your hands"],
	["next, cut", "\\.", "What?", "the onions/the vegetables/the fruit"],
	["too much", "", "What?", "salt/oil/sugar/water"],
	["also add", "", "What?", "lemon/green chillies/fresh herbs/nuts"],
	["eat it with", "", "With What?", "bread/rice/yoghurt/a cup of tea"],
	["it smells", "and", "Which Word Describes It?", "sweet/fresh/wonderful"],
	["share it with", "", "With Who?", "your family/your friends/your neighbours"],
	["my", "and i made", "Who?", "mother/sister/friend/grandmother"],
	["(?:she|he|it|they|i) likes?", "but", "What?", "books/cricket/animals/music"],
	["good at", "", "At What?", "drawing/running/telling stories/making friends"],
	["^there is", "and there", "What Is There?", "a small shop/an old bridge/a big tree"],
	["place with many", "", "Many What?", "trees/shops/people/flowers"],
	["you can see", "and", "What?", "the mountains/green fields/small houses"],
	["gets up and", "", "What Next?", "drinks milk/opens the window/washes quickly"],
	["(?:goes|go) to", "with", "Which Place?", "school/the park/the market"],
	["in the evening, (?:she|he|it)", "", "What Happens?", "reads a book/goes home/helps the family"],
	["in the evening, (?:i|they|we)", "", "What Happens?", "read a book/go home/help the family"],
	["feels?", "because", "How Is The Feeling?", "happy/sad/tired/excited/nervous"],
	["yes, i can help you,\"", "", "Who Is Speaking?", "says a small voice/says the old man/says a friend"],
	["^first, we", "\\.", "What Is The Plan?", "find a map/ask for help/pack a bag"],
	["^then, we", "\\.", "What Is Next?", "start the journey/open the door/look for the light"],
	["they need", "and", "What Is Needed?", "water/a map/some food"],
	["they need .+ and", "", "What Else?", "a rope/a lamp/good friends"],
	["pulls?, but", "", "What Happens?", "nothing moves/the door stays closed/it is too heavy"],
	["falls? down and", "", "What Happens?", "cries/laughs/gets up again"],
	["remembers", "", "What?", "the old song/a clever idea/the words of a friend"],
	["(?:she|he|it|they|i|we) takes? .+ and", "\\.", "What Happens?", "{act}"],
	["learns that", "", "What?", "friends are important/it is good to share/the truth is best"],
	["they see", "and", "What Do They See?", "a river/a small house/bright lights"],
	["they see .+ and", "", "What Else?", "tall trees/a bridge/an old man"],
	["road is long, but", "", "Finish The Sentence", "they do not stop/the sky is beautiful/home is near"],
	["finds a secret", "", "What Is It?", "door/room/letter/garden"],
	["^there is a", "in the box", "What Is It?", "key/letter/ring/small bird"],
	["do not tell anyone,\"", "say", "Who Is Speaking?", "the birds/the children/two voices"],
	["^(?:she|he|it|they|i|we) (?:was|were)", "and", "Which Word Fits?", "kind/tall/quiet/young"],
	["^(?:she|he|it|they|i|we) (?:was|were) (?!an? ).+ and", "", "Which Word Fits?", "clever/very brave/full of ideas"],
	["^$", "is not kind", "Who Is Not Kind?", "The king/The new boy/The old fox"],
	["^$", "wants", "Who Is It?", "The king/The new boy/The old fox"],
	["wants", "too", "What?", "the treasure/the prize/the key"],
	["you cannot do it!\"", "says", "Who Is Speaking?", "the king/the new boy/the old fox"],
	["was a girl with", "and", "What?", "big eyes/long hair/a kind face"],
	["was an? .+ with .+ and", "", "What Else?", "a warm smile/a loud laugh/many questions"],
	["was always", ", so everyone", "What Was The Person Like?", "kind/late/hungry/smiling"],
	[", so everyone", "", "What Did Everyone Do?", "laughed/waited/loved to be near"],
	["loved", "more than anything", "What?", "music/animals/books/the sea"],
	["place with", "and", "What?", "old trees/narrow streets/tall houses"],
	["place with .+ and", "", "What Else?", "friendly people/a small river/many secrets"],
	["smelled of", "and the", "What Is The Smell?", "flowers/rain/fresh bread"],
	["and the", "were singing", "Who Were Singing?", "birds/children/farmers"],
	["used to", "before breakfast", "What Is The Action?", "walk/feed the birds/read a story"],
	["life was", ", but", "Which Word Describes It?", "quiet/simple/good/hard"],
	["felt so", "that", "How Was The Feeling?", "sad/happy/tired/angry"],
	["wanted to cry, but", "", "What Happened?", "no tears came/somebody was watching/there was no time"],
	["used .+ to", "", "What Is The Action?", "open the door/send a message/find the way"],
	["ran to .+, and then", "\\.", "What Happened Next?", "everything changed/the noise stopped/a voice answered"],
	["worse when", "", "When?", "it started to rain/the light went out/the last bus left"],
	[", and soon", "", "What Happened?", "everyone was wet/the road was gone/nobody could see"],
	["sat under", "and", "Under What?", "a tree/the stars/an old bridge"],
	["remembered what", "had said", "Who?", "a friend/the old man/grandmother"],
	["(?:breath|at the sky|held .+) and", "\\.", "What Happened?", "{past}"],
	["all .+ strength, (?:she|he|it|they|i|we)", "", "What Happened?", "pulled the rope/pushed the door/jumped"],
	["at last, \\w+", ", and everyone", "What Happened?", "came home/won the prize/told the truth"],
	["safe because", "", "Why?", "somebody was brave/they worked together/help came in time"],
	["got home,", "", "What Happened?", "the lights were on/dinner was ready/everyone was waiting"],
	["that night, everyone ate", "and", "What Food?", "biryani/hot soup/sweet rice"],
	["^from that day,", "", "What Changed?", "nothing was the same/they were friends/the village was safe"],
	["that day on, \\w+", "", "What Changed?", "{never}"],
	["they slept", "", "Where Or How?", "under the stars/in a small tent/very little"],
	["^behind", ",", "Behind What?", "the curtain/the old wall/the tall trees"],
	["found a secret", "", "What Was It?", "door/room/letter/garden"],
	["had told .+ that", "", "What?", "the road was closed/the house was empty/it was a secret"],
	["the day when", "", "When?", "the letter came/the school closed/they met for the first time"],
	["^$", "did not want", "Who?", "The king/One man/The new neighbour"],
	["did not want .+ to", "", "What Is The Action?", "win/find the truth/come back"],
	["\" laughed", "", "Who Laughed?", "the king/the stranger/the older boy"],
	["^$", "was angry because", "Who Was Angry?", "The king/The teacher/The old man"],
	["kind of person who", "", "What Does This Person Do?", "{always}"],
	["could be", "sometimes", "Which Word Fits?", "stubborn/impatient/quiet/careless"],
	["place where", "", "What Happens There?", "everybody knew your name/nothing ever changed/time moved slowly"],
	["days were the same:", ",", "What Happened Every Day?", "school"],
	["days were the same: [^,]+,", "and then", "What Else?", "homework/work/tea"],
	["days were the same: .+ and then", "", "And After That?", "sleep/a long quiet evening"],
	["would finally", "", "What Would Happen?", "be free/go home/sleep well"],
	["^if nobody did anything,", "would", "Who?", "the village/everyone/the whole family"],
	["never felt so", "in", "How Was The Feeling?", "alone/happy/afraid/proud"],
	["met .+, who", "", "What About This Person?", "{who}"],
	["did not trust", ", but", "Who?", "the stranger/anyone/the old man"],
	["did not trust .+, but", "", "What Happened?", "there was no other choice/time was running out"],
	["plan was simple:", ", and then", "What Is The Plan?", "open the gate/wait until dark/find the driver"],
	["plan was simple: .+, and then", "", "What Is Next?", "run/call for help/leave before morning"],
	["problem with the plan:", "", "What Was The Problem?", "nobody had the key/there was no time/the guard was awake"],
	["^then", "\\.", "What Happened?", "the alarm rang/everything went dark/somebody shouted"],
	["one important thing:", "", "What Was It?", "the time/the key/the promise"],
	["thought it was over,", "", "What Happened?", "the door opened again/the phone rang/a new problem appeared"],
	["matters worse,", "", "What Happened?", "it started to rain/the phone stopped working/the last train left"],
	["they had been through,", "", "What Happened?", "they were home/the door opened/the sun came out"],
	["hardly believe it:", "", "What Was It?", "the door was open/they were safe/it was all over"],
	["before now", "", "What Happened Now?", "said hello/smiled/asked for help"],
	["looked at", "and (?:smiled|made)", "At What?", "the letter/the old photograph/the sky"],
	["finally understood that", "", "What?", "help was never far away/some things take time/the answer was simple"],
	["may still see", "", "What?", "the old tree/a light in the window/two sets of footsteps"],
	["further they went, the", "it became", "Which Word Fits?", "darker/colder/quieter/stranger"],
	["they crossed", "and", "What Did They Cross?", "a river/a wide field/an old bridge"],
	["climbed", "before", "What Did They Climb?", "a steep hill/a high wall/the last mountain"],
	["third day that", "", "What Happened?", "the food ran out/the snow began/they saw the city"],
	["was only", ",", "How Old?", "five years old/a child/a baby"],
	["had never forgotten", "", "What?", "that day/that voice/the promise"],
	["to succeed:", "", "Who Was It?", "an old friend/the new manager/a jealous neighbour"],
	["nobody knew why", "had become", "Who?", "the king/the old man/the teacher"],
	["had become so", "", "Which Word Fits?", "angry/quiet/cold/lonely"],
	["early the next day,", "", "What Happened?", "a letter arrived/the search began/the rain stopped"],
	["by the time .+ arrived,", "", "What Happened?", "the room was empty/it was dark/everyone had left"],
	["in the distance,", "", "What Happened?", "a dog was barking/a bell rang/a light was moving"],
	["a smell of", "came", "What Is The Smell?", "smoke/fresh bread/old paper"],
	["grabbed", "and", "What?", "the rope/a stick/the bag"],
	["grabbed .+ and", "", "What Happened?", "{past}"],
	["touched it,", "", "What Happened?", "the lights went out/a door opened/the room became cold"],
	["just started to", "when", "What Is The Action?", "sleep/leave/understand"],
	["just started to .+ when", "", "What Happened?", "somebody knocked/the phone rang/the lights went out"],
	["silence before", "answered", "Who?", "the old man/the voice/a friend"],
	["wondered whether", "", "What?", "it was a mistake/anyone would believe it/there was another way"],
	["wished .+ had", "", "What?", "listened/stayed at home/told the truth"],
	["^unfortunately,", "", "What Happened?", "the shop was closed/nobody was listening/the plan did not work"],
	["did not know was that", "", "What?", "somebody was watching/the door was already open/the letter was not real"],
	["no bigger than", ", but", "Than What?", "a coin/a hand/a match box"],
	["no bigger than .+, but", "", "Finish The Sentence", "it was very heavy/it was worth a fortune/it changed everything"],
	["somebody had written", "", "What Was Written?", "a name/a date/three short words"],
	["if (?:she|he|it|they|i|we) stayed,", "", "What Would Happen?", "nothing would change/it would be too late/somebody would find out"],
	["if (?:she|he|it|they|i|we) left,", "", "What Would Happen?", "nobody would know/everything would change/the others would be alone"],
	["easy decision, but", "", "Finish The Sentence", "somebody had to decide/there was no time/it was the right one"],
	["it was not", "at all", "Which Word Fits?", "a ghost/an accident/a dream"],
	["in front of .+, stood", "", "Who Or What?", "a tall stranger/an old friend/a huge gate"],
	["ever wondered", "", "What?", "why the sky is blue/how people learn/where to begin"],
	["imagine this:", "", "What Can The Reader Imagine?", "you have one free hour/you wake up in a new city/nobody is there to help"],
	["think that", "is difficult", "What?", "speaking English/saving money/starting again"],
	["reasons why", "matters", "What?", "this/good sleep/reading"],
	["without it, many people", "", "What Happens?", "lose time/feel lost/give up"],
	["book for", "who want", "Who?", "people/students/parents"],
	["for .+ who want", "", "What?", "to learn/a simple start/clear answers"],
	["any experience, but", "", "Finish The Sentence", "you need a little time/practice helps a lot"],
	["key idea is that", "", "What?", "small steps work/practice matters more than talent/everyone can learn"],
	["in other words,", "", "Say It Simply", "start small/it takes time/anyone can do it"],
	["^start by", "", "What Comes First?", "making a list/reading the rules/asking one question"],
	["have done that,", "", "What Is Next?", "take a short break/look at your work again/show it to a friend"],
	["before you", ", make sure", "Before What?", "start/buy anything/say yes"],
	["next step is to", ", which", "What?", "make a plan/practise every day/ask for advice"],
	["^take", ", for example", "What?", "morning time/a small shop/a busy student"],
	[", for example\\.", "", "Explain It", "One small change made a big difference/It looked hard, but it was not"],
	["good example of this is", "", "What?", "learning to ride a bicycle/a busy market/a good teacher"],
	["suppose you are", "", "What?", "late for work/new in the city/tired but not finished"],
	["common mistake is", "", "What?", "starting too fast/doing everything alone/giving up too early"],
	["instead of", ", try", "Instead Of What?", "waiting/worrying/doing it alone"],
	["instead of .+, try", "", "What?", "asking a friend/taking one small step/writing it down"],
	["do not panic\\.", "", "What Is Your Advice?", "Take a deep breath/Start again slowly/Ask somebody you trust"],
	["remember this:", "", "What?", "small steps count/it is never too late/you are not alone"],
	["big difference is", "", "What?", "sleeping early/writing things down/saying thank you"],
	["take five minutes and", "", "What Can The Reader Do?", "make a list/sit quietly/write one sentence"],
	["the next page,", "", "What Can The Reader Do?", "think about your own life/write down one question/close your eyes for a moment"],
	["^surprisingly,", "", "What Is Surprising?", "the simple way often works best/many people never try/less can be more"],
	["^to sum up,", "", "Say It In One Line", "start small and do not stop/a little practice goes a long way"],
	["important lesson is", "", "What?", "to start/to be patient/to keep going"],
	["your turn to", "", "What Can The Reader Do?", "begin/try/tell your own story"],
	["forget the day when", "", "When?", "I left home/I got my first job/we moved to a new house"],
	[", and i was", "years old", "How Old?", "six/ten/fifteen/twenty"],
	["father was a", "man", "What Was He Like?", "quiet/hard-working/kind/strict"],
	["man who", "", "What Did He Do?", "never complained/told wonderful stories/worked every day"],
	["there was always", "", "What?", "music/tea for guests/somebody talking"],
	["used to tell us", "", "What?", "old stories/to be kind/about the old days"],
	["lived in .+ near", "", "Near What?", "a river/the railway station/my school"],
	["smell of", "takes", "What Is The Smell?", "rain/fresh bread/old books"],
	["as a child, i was", "and", "What Were You Like?", "shy/noisy/curious"],
	["as a child, i was .+ and always", "", "Finish The Sentence", "hungry/late/full of questions"],
	["not everyone agreed\\.", "", "What Happened?", "Some people laughed/My father said no/One friend stayed with me"],
	["i started by", "", "What Did You Do First?", "asking for help/reading every night/saving a little money"],
	["in my life was when", "", "When?", "I lost my job/we had to move/my father was ill"],
	["giving up, but", "", "What Happened?", "a friend helped me/I tried once more/something stopped me"],
	["here today without", "", "What Or Who?", "my family/my teacher/one kind stranger"],
	["^$", "told me", "Who?", "My grandmother/My teacher/An old friend"],
	["act of kindness, but", "", "Finish The Sentence", "it changed my life/I never forgot it/it gave me hope"],
	["everything changed on the day", "", "What Happened?", "I met my teacher/we moved to the city/the letter came"],
	["i live in", "and work", "Which Place?", "Lahore/Karachi/a small town/a busy city"],
	["and work as", "", "What Is The Job?", "a teacher/a nurse/an engineer/a writer"],
	["i still", ", just", "What Do You Do?", "write/sing/read at night"],
	["taught me that", "", "What?", "{lesson}"],
	["what a day!", "", "What Happened?", "We won the match/Everything went wrong/I laughed all day"],
	["writing this in", "because", "Where?", "my room/the garden/a small cafe"],
	["all started when", "", "When?", "the phone rang/I woke up late/my friend had an idea"],
	["^after that,", ", which", "What Happened?", "we went home/it rained/we ate lunch"],
	[", which was", "", "Which Word Describes It?", "lovely/strange/very funny/a surprise"],
	["by the evening,", "", "What Happened?", "everyone was tired/the rain stopped/I felt better"],
	["part of the day was when", "", "When?", "we all laughed/my friend called/the food arrived"],
	["wish i could", "again", "What?", "see it/do it/go there"],
	["everything was good\\.", "", "What Happened?", "I lost my keys/We waited for two hours/I was tired"],
	["i felt", "when", "How Was The Feeling?", "happy/angry/proud/nervous"],
	["when", "said", "Who?", "my friend/my mother/the teacher"],
	["say something, but", "", "What Happened?", "I stayed quiet/no words came/it was too late"],
	["now that i think about it,", "", "What Do You Think?", "it was funny/I was wrong/it was a good day"],
	["^maybe", "was right", "Who?", "my mother/my friend/the teacher"],
	["i am a little", "about", "How Is The Feeling?", "nervous/excited/worried"],
	["i am a little .+ about", "", "About What?", "tomorrow/the exam/the new school"],
	["i wonder", "\\.", "What?", "where the birds go/who lives there/why we dream"],
	["when i was", "and you", "What Were You?", "small/young/afraid"],
	["and you were", ",", "What Was This Person?", "tall/strong/far away"],
	["hands are", "", "What Are They Like?", "warm/strong/soft/tired"],
	["do you ever", "\\?", "What?", "dream/get tired/miss me"],
	["we make", "whenever", "What Food?", "sweet rice/this soup/fresh bread"],
	["whenever", "", "When?", "guests come/it rains/somebody needs a smile"],
	["dish comes from", "", "Which Place?", "Lahore/my village/my grandmother's kitchen"],
	["cups of", "", "What?", "flour/rice/milk/sugar"],
	["spoons of", "", "What?", "oil/butter/sugar/lemon juice"],
	["pinch of", "", "What?", "salt/pepper/turmeric"],
	["heat", "in a", "What?", "the oil/the butter/the milk"],
	["^add", "and", "What?", "the onions/the spices/the vegetables"],
	["^3\\.", "", "What Is The Last Step?", "Serve it hot/Leave it for ten minutes/Add salt and lemon"],
	["slowly until", "", "Until When?", "it is soft/the water is gone/it turns golden"],
	[", add", "", "What?", "a little water/lemon juice/some sugar"],
	["different taste, try", "", "What?", "fresh mint/a little honey/lemon"],
	["do not worry if", "", "If What?", "it looks wrong the first time/it takes longer/it is not perfect"],
	["serve it hot with", "and", "With What?", "rice/bread/salad"],
	["serve it hot with .+ and", "", "What Else?", "yoghurt/lemon/a smile"],
	["even better when", "", "When?", "you share it/it is fresh/the family is together"],
	["^my", "always says", "Who?", "mother/grandmother/teacher"],
	["every eid, my grandmother", "", "What Happens?", "makes this dish/calls the whole family/tells the same story"],
	["^$", "means", "What Is The Word?", "Courage/Friendship/Success"],
	["^$", "is the biggest", "What Is It?", "Karachi"],
	["is the biggest", "", "What?", "city in Pakistan/problem of all/surprise"],
	["goes to .+ with", "", "With Who?", "a good friend/the whole family/a small dog"],
	["teacher was .+, who", "", "What About This Teacher?", "believed in me/told great stories/never shouted"],
	["consider the case of", ", who", "Who?", "a young student/a busy mother/a new shopkeeper"],
	["case of .+, who", "", "What About This Person?", "had very little time/wanted to start again/was afraid to fail"],
	["breath as \\w+", "", "What Happened?", "opened the box/stood up/turned the key"],
	["according to", ",", "Who Says It?", "my teacher/many experts/my grandmother"],
	["according to .+,", "", "What?", "small steps work best/sleep is important/anyone can learn this"],
	["compared with", ",", "With What?", "last year/a big city/the old way"],
	["compared with .+,", "", "What Is Different?", "this is much easier/life is slower here/it takes less time"],
	["have looked at", ",", "Which Idea?", "time"],
	["have looked at .+,", "and", "Which Idea?", "practice"],
	["have looked at .+ and", "", "Which Idea?", "patience"],
	["want to understand", ", you", "What?", "people/money/history"],
	["is a", "that", "What Is It Like?", "fire/storm/guest/shadow"],
	["is a .+ that", "", "What Does It Do?", "never sleeps/comes without a word/grows in the dark"],
	["^it is", ",", "Which Word Describes It?", "warm/healthy/spicy/fresh"],
	["^it is .+,", "and very", "Which Word Describes It?", "cheap/light/tasty"],
	["^my", "is as", "Who Or What?", "heart/cat/little sister/room"],
	["^$", "in the rain", "What Happens?", "I walk/We dance/The birds hide"]
].map(function (r) { return [new RegExp((/^[a-z(]/.test(r[0]) ? '(?:^|[^a-z])' : '') + '(?:' + r[0].replace('^$', '^') + ')\\s*$', 'i'), r[1] ? new RegExp('^\\s*(?:' + r[1] + ')', 'i') : /^\s*([.,!?;\n]|$)/, r[2], r[3], r[0] === '^$', /[.!?]$/.test(r[0])]; });
function known(low, after, m, line) {
	var i, r, l, s = subj(low, m), n = s === 'he' || s === 'she' || s === 'it' || !s, cook = m.genre === 'cookbook', set = {
		first: cook ? ['wash the rice', 'heat the oil', 'cut the onions'] : ['make a small plan', 'choose a quiet place', 'read the rules'], next: cook ? ['add the spices', 'stir slowly', 'add some water'] : ['try one small step', 'write down your ideas', 'practise for ten minutes'], last: cook ? ['serve it hot', 'add a little lemon', 'leave it for five minutes'] : ['look at your work again', 'show it to a friend', 'do it again tomorrow'],
		need1: cook ? ['rice', 'flour', 'eggs'] : ['paper', 'a pencil', 'time'], need2: cook ? ['oil', 'salt', 'milk'] : ['a quiet place', 'a notebook', 'water'], need3: cook ? ['fresh herbs', 'sugar', 'lemon'] : ['a little patience', 'a good friend', 'a clear goal'],
		fact: ['The sun is a star', 'Honey can stay good for many years', 'An octopus has three hearts'], author: [m.author || 'Sara'],
		act: n ? ['opens the door', 'runs home', 'smiles'] : ['open the door', 'run home', 'smile'], past: ['smiled', 'opened the door', 'started to run', 'said nothing'], never: ['never told a lie again', 'always helped other people', 'believed in good things'], always: ['always helped others', 'never gave up', 'asked too many questions'],
		who: ['knew the way', 'was looking for help', 'never smiled'], lesson: ['time is precious', 'kindness is never wasted', 'every end is a new start'] };
	for (i = 0; i < EX.length; i++) { r = EX[i]; if ((r[4] ? !low.trim() : r[0].test(low) || r[5] && r[0].test(line)) && r[1].test(after)) { l = r[3].charAt(0) === '{' ? set[r[3].slice(1, -1)] : r[3].split('/'); return { k: r[2], l: l, g: '' }; } }
	return null;
}
H.slot = function (before, after, m) {
	var b = before.replace(/\s+/g, ' ').toLowerCase(), sent = before.split(/[.!?]\s+|\n/).pop(), low = sent.toLowerCase().replace(/^[\s"“]+/, ''), a = after.replace(/^[ ]/, ''), end = !after || /^\s*([.,!?;\n]|$)/.test(after), p = m.plan || {}, past = pastOf(sent), s = subj(before, m), f;
	function t(r) { return r.test(low + (/\s$/.test(sent) && !/\s$/.test(low) ? ' ' : '')); }
	function is(k, l, g) { return { k: k, l: uniq(l), g: g || '' }; }
	f = known(low.replace(/^[- ]+(?=[a-z])/, ''), after, m, before.split('\n').pop()); if (f) return f;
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
	if (t(/\bnames (are|were)\s$/)) return is('Choose Their Names', ['Ali and Sara', 'Hamza and Zoya', 'Bilal and Amna']);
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
