/* Easy Peasy English — lesson game player (flashcards, listen & tap, first sound, sentence builder,
   speak & record, story order, memory match, reading quiz). Scores and recordings are saved to the LMS. */
(function () {
'use strict';
// Picture placeholders until real images exist: image_key -> emoji
var EMOJI = {
 'after-that':'⏩',afternoon:'🌤️',age:'🎂',agree:'👍',allowed:'✅',already:'✔️',angry:'😠',ant:'🐜',app:'📲',apple:'🍎',art:'🎨',artist:'🧑‍🎨',ate:'🍽️',audience:'👥',aunt:'👩',autumn:'🍂',
 baby:'👶',bag:'🎒',bakery:'🥐',ball:'⚽',balloon:'🎈',banana:'🍌',bath:'🛁',bathroom:'🚿',beach:'🏖️',bear:'🐻',because:'❔',bed:'🛏️',bee:'🐝','been-to':'🧳',behind:'🔙',bench:'🪑',better:'📈',between:'🟦🟥🟦',big:'🐘',bigger:'⬆️',bike:'🚲',birthday:'🎂',biryani:'🍛',biscuit:'🍪',black:'⚫',blocks:'🧱',blue:'🔵',boat:'⛵',boil:'♨️',book:'📘',boots:'👢',born:'👶',boy:'👦',breakfast:'🍳',brother:'👦',brush:'🪥',bus:'🚌',butterfly:'🦋',buy:'🛍️',bye:'🚪🚶',
 cake:'🍰',candle:'🕯️',cap:'🧢',capital:'🏛️',car:'🚗',carrot:'🥕',cat:'🐱',cave:'🕳️',celebrate:'🎉',chair:'🪑',cheap:'🏷️',chef:'🧑‍🍳',circle:'⚪',city:'🏙️',clap:'👏',cloud:'☁️',cold:'🥶',conclusion:'🏁',confident:'😎',cook:'🧑‍🍳',cooking:'🍳',corner:'📐',cough:'😷',country:'🗺️',cousin:'🧒',cow:'🐄',crab:'🦀',crayon:'🖍️',cricket:'🏏',crow:'🐦‍⬛',cucumber:'🥒',culture:'🎭',cut:'✂️',cycle:'🚴',
 dance:'💃',delicious:'😋',desert:'🏜️',discount:'💸',doctor:'🧑‍⚕️',dog:'🐶',doll:'🪆',door:'🚪',draw:'✏️',dress:'👗','drink-water':'🚰',driver:'🚕',duck:'🦆',
 ears:'👂',eating:'🍽️',egg:'🥚',eid:'🌙',eight:'8️⃣',eighteen:'18',elephant:'🐘',eleven:'11',engineer:'👷',english:'🇬🇧',enjoy:'😊',evening:'🌆',ever:'❓',excited:'🤩','excuse-me':'🙋',exercise:'🏋️',expensive:'💰',eyes:'👀',
 famous:'⭐',farm:'🚜',farmer:'🧑‍🌾',faster:'🏃',father:'👨',favourite:'❤️',feet:'🦶',fever:'🤒',fifteen:'15',finally:'🏁',first:'🥇','first-point':'1️⃣',fish:'🐟',five:'5️⃣',flag:'🚩',flower:'🌸',football:'⚽',founded:'🏛️',four:'4️⃣',fourteen:'14',friday:'📅 Fri',friend:'🧑‍🤝‍🧑',fruit:'🍉',fry:'🍳',funny:'😂',
 gift:'🎁',giraffe:'🦒',girl:'👧','go-straight':'⬆️',goal:'🥅',goat:'🐐','going-to':'🔜','good-at':'💪','good-idea':'💡',grandma:'👵',grandpa:'👴',grapes:'🍇',grass:'🌱',green:'🟢',guava:'🍐',
 hair:'💇','half-past':'🕧',hands:'🙌',happy:'😀',hat:'👒','have-to':'❗',head:'🙂',headache:'🤕',heart:'❤️',hello:'👋',hen:'🐔',hero:'🦸',hi:'🙋',hobby:'🎯',holiday:'🏖️',homework:'📝',horse:'🐴',hospital:'🏥',hot:'🥵',house:'🏠','how-about':'🤔',hungry:'😋',
 'i-agree':'👍','i-disagree':'👎','i-think':'💭','in':'📥','in-front-of':'⬆️','in-my-opinion':'💬',ingredients:'🧂',instead:'🔄','interested-in':'🤩',introduce:'🤝',invented:'💡',invite:'💌',
 jacket:'🧥','january-to-december':'📆',juice:'🧃',jump:'🤸',jungle:'🌴','junk-food':'🍟',
 kind:'🤗',kitchen:'🍳',kite:'🪁',
 language:'🗣️','let-s':'👉',lion:'🦁',live:'🏡',long:'📏',lunch:'🥪',
 mango:'🥭',market:'🏪',maths:'➗','may-i':'🤚',medicine:'💊',met:'🤝',milk:'🥛',mix:'🥣',monday:'📅 Mon',money:'💵',monkey:'🐒','more-interesting':'✨',morning:'🌅',mosque:'🕌',mother:'👩',mountains:'⛰️',mouth:'👄',must:'⚠️','mustn-t':'🚫',
 name:'📛',nervous:'😬',nest:'🪺',never:'🚫','new-clothes':'👕','next-to':'↔️','next-year':'📆',night:'🌙',nine:'9️⃣',nineteen:'19',no:'❌',nose:'👃',nurse:'🧑‍⚕️',
 'o-clock':'🕒',ocean:'🌊',octopus:'🐙',on:'🔛','once-upon-a-time':'📖',one:'1️⃣',onion:'🧅',online:'💻',open:'📂',opposite:'🏠🛣️🏠',orange:'🍊',
 park:'🏞️',parrot:'🦜',party:'🥳',password:'🔑',pe:'🤾',peas:'🫛',pencil:'✏️',pillow:'🛏️',pilot:'🧑‍✈️',pink:'🩷',pizza:'🍕',plan:'🗒️',plane:'✈️','plant-trees':'🌳',plastic:'🧴',played:'⚽',playing:'🎲',please:'🙏','police-officer':'👮',pollution:'🏭',potato:'🥔',presentation:'📊',price:'🏷️',proud:'🥹',
 rain:'🌧️',raincoat:'🧥',rainy:'☔',read:'📖',reading:'📚',reason:'💡',recipe:'📋',recycle:'♻️',red:'🔴',rest:'😌',rice:'🍚',rickshaw:'🛺',room:'🛋️',roti:'🫓',rule:'📏',run:'🏃',running:'🏃',rupees:'🪙',
 sad:'😢',salty:'🧂',saturday:'📅 Sat',save:'💾',saw:'👀',scared:'😨',scarf:'🧣',school:'🏫',science:'🔬',scientist:'🧑‍🔬','screen-time':'⏳',secondly:'2️⃣',seven:'7️⃣',seventeen:'17',shark:'🦈',sheep:'🐑',shirt:'👕',shoes:'👟',shop:'🏪',short:'📏',sing:'🎤',sister:'👧',sit:'🪑',six:'6️⃣',sixteen:'16',size:'📐',sleep:'😴','sleep-early':'🛌',sleeping:'😴',slide:'🛝',small:'🐭',snow:'❄️',soap:'🧼',socks:'🧦',solve:'🧩',sorry:'😔',sparrow:'🐦',spicy:'🌶️',spring:'🌷',square:'🟥',star:'⭐','stomach-ache':'🤢',stressed:'😫',suddenly:'❗',summer:'🌻',sun:'☀️',sunday:'📅 Sun',sunny:'🌞',support:'🤝',surprised:'😮',sweater:'🧶',sweet:'🍬',swim:'🏊',swing:'🎠',
 table:'🍽️',tablet:'📱',tall:'🦒',teacher:'🧑‍🏫',teddy:'🧸',ten:'🔟','thank-you':'💐','the-best':'🏆','the-highest':'🏔️',then:'➡️',thirteen:'13',three:'3️⃣',thursday:'📅 Thu',tiger:'🐯',tired:'🥱',tomato:'🍅',topic:'🏷️',towel:'🧺',train:'🚆',tree:'🌳',triangle:'🔺',tried:'💪',trip:'🚗','try-on':'👗',tuesday:'📅 Tue','turn-left':'⬅️','turn-right':'➡️',turtle:'🐢',twelve:'12',twenty:'20',two:'2️⃣',
 umbrella:'☂️',uncle:'👨',under:'⬇️',uniform:'👔',up:'⬆️',upset:'😟',urdu:'🇵🇰',
 'video-game':'🎮',village:'🏘️',visited:'📍',
 'wake-up':'⏰',walk:'🚶','wash-hands':'🧼',waste:'🗑️',watched:'📺',water:'💧',watermelon:'🍉',wednesday:'📅 Wed',weekend:'🎉',welcome:'🤗',went:'🚶',whale:'🐋',white:'⚪','why-don-t-we':'👫',will:'🔮',window:'🪟',windy:'🌬️',winter:'⛄',won:'🏆',worried:'😰',
 yellow:'🟡',yes:'✅',zebra:'🦓'
};
var pic = function (k) { return EMOJI[k] || '🖼️'; };
/* ---------- Mr. Lemon: animated clay mascot ---------- */
var LEMON_SVG = '<svg viewBox="0 0 160 170" aria-hidden="true"><defs>' +
 '<radialGradient id="eplB" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#FFF7B0"/><stop offset=".45" stop-color="#FFE14D"/><stop offset="1" stop-color="#F2B705"/></radialGradient>' +
 '<radialGradient id="eplL" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#B8F28A"/><stop offset="1" stop-color="#3E9B2F"/></radialGradient>' +
 '<radialGradient id="eplC" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF9AA2" stop-opacity=".9"/><stop offset="1" stop-color="#FF9AA2" stop-opacity="0"/></radialGradient>' +
 '<radialGradient id="eplA" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFEB80"/><stop offset="1" stop-color="#E9A800"/></radialGradient></defs>' +
 '<ellipse cx="80" cy="160" rx="42" ry="7" fill="#000" opacity=".12" class="epl-shadow"/>' +
 '<g class="epl-body">' +
 '<g class="epl-arm epl-arm-l"><ellipse cx="22" cy="98" rx="13" ry="9" fill="url(#eplA)"/></g>' +
 '<g class="epl-arm epl-arm-r"><ellipse cx="138" cy="98" rx="13" ry="9" fill="url(#eplA)"/></g>' +
 '<path d="M80 26c34 0 58 26 58 62s-24 62-58 62S22 124 22 88 46 26 80 26z" fill="url(#eplB)"/>' +
 '<ellipse cx="58" cy="52" rx="14" ry="8" fill="#fff" opacity=".55" transform="rotate(-30 58 52)"/>' +
 '<path d="M80 30c-2-10 2-18 10-22" stroke="#7A5A1E" stroke-width="5" stroke-linecap="round" fill="none"/>' +
 '<path class="epl-leaf" d="M90 12c14-10 32-6 38 2-12 10-28 10-38-2z" fill="url(#eplL)"/>' +
 '<g class="epl-eyes"><ellipse cx="62" cy="80" rx="9" ry="11" fill="#fff"/><ellipse cx="98" cy="80" rx="9" ry="11" fill="#fff"/>' +
 '<circle cx="64" cy="82" r="5.5" fill="#2B2B2B"/><circle cx="100" cy="82" r="5.5" fill="#2B2B2B"/>' +
 '<circle cx="66" cy="79" r="2" fill="#fff"/><circle cx="102" cy="79" r="2" fill="#fff"/></g>' +
 '<ellipse cx="50" cy="100" rx="10" ry="6" fill="url(#eplC)"/><ellipse cx="110" cy="100" rx="10" ry="6" fill="url(#eplC)"/>' +
 '<path class="epl-mouth epl-smile" d="M66 104q14 14 28 0" stroke="#7A3B12" stroke-width="5" stroke-linecap="round" fill="none"/>' +
 '<path class="epl-mouth epl-open" d="M64 102q16 4 32 0q-2 18-16 18t-16-18z" fill="#8B2E16"/>' +
 '<path class="epl-mouth epl-frown" d="M68 112q12 -10 24 0" stroke="#7A3B12" stroke-width="5" stroke-linecap="round" fill="none"/>' +
 '</g></svg>';
var Mascot = { el: null, bubble: null, t: 0,
  mount: function () {
    if (this.el || !document.querySelector('.epe-games')) return;
    var w = document.createElement('div'); w.className = 'epl-mascot is-idle'; w.innerHTML = LEMON_SVG;
    this.bubble = document.createElement('div'); this.bubble.className = 'epl-bubble'; w.appendChild(this.bubble);
    w.title = 'Mr. Lemon'; w.onclick = function () { Mascot.cheer('Hello! I am Mr. Lemon!'); };
    document.body.appendChild(w); this.el = w;
  },
  set: function (cls, text, ms) {
    if (!this.el) return; var e = this.el, self = this;
    e.className = 'epl-mascot ' + cls; if (text) { this.bubble.textContent = text; e.classList.add('has-bubble'); }
    clearTimeout(this.t); this.t = setTimeout(function () { e.className = 'epl-mascot is-idle'; }, ms || 1400);
  },
  talk: function (ms) { if (this.el && !/is-happy|is-sad|is-party/.test(this.el.className)) this.set('is-talk', '', ms); },
  cheer: function (text) { this.set('is-happy', text, 1500); },
  oops: function (text) { this.set('is-sad', text, 1300); },
  party: function (text) { this.set('is-party', text, 2600); confetti(); }
};
function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var box = document.createElement('div'); box.className = 'epl-confetti';
  var bits = ['🎉', '⭐', '🍋', '✨', '🎈', '💛'];
  for (var i = 0; i < 26; i++) { var s = document.createElement('span'); s.textContent = bits[i % bits.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.fontSize = (18 + Math.random() * 22) + 'px'; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(function () { box.remove(); }, 3200);
}

/* ---------- Sound that works on phones ----------
   Phones only allow sound after a tap. The first tap anywhere "unlocks" speech and one shared audio player,
   which every later sound re-uses. We also pick an English voice that really exists on the phone. */
var VOICE = null, UNLOCKED = false, PLAYER = null;
function pickVoice() {
  try { var vs = speechSynthesis.getVoices() || [];
    VOICE = vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_](US|IN|AU)/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  } catch (e) {}
}
if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; } }
var SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAykAWlpaWlpaWlpaWlpaWlpaWnt7e3t7e3t7e3t7e3t7e3t7nJycnJycnJycnJycnJycnL29vb29vb29vb29vb29vb293t7e3t7e3t7e3t7e3t7e3t7/////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCowAAAAAAAAMpso+sIAAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
function unlock() {
  if (UNLOCKED) return; UNLOCKED = true;
  try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  try { PLAYER = new Audio(SILENT); PLAYER.play().catch(function () {}); } catch (e) {}
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });
var canSpeak = function () { return !!window.speechSynthesis; };
// Words the computer voice reads the wrong way when they stand alone (the screen still shows the real word).
var PRON = { live: 'liv', lives: 'livs' };
var fixPron = function (t) {
  t = String(t);
  var k = t.trim().toLowerCase().replace(/[.!?]+$/, '');
  if (PRON[k]) return PRON[k];
  return t
    .replace(/_{2,}/g, ' … ')                                   // "I am ___." -> a short pause, not "underscore"
    .replace(/[\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '') // never read emoji names
    .replace(/(^|[.!?]\s+)([QA]):\s/g, '$1')                    // interview "Q: … A: …" — don't read the letters
    .replace(/\bPE\b/g, 'P.E.')                               // school subject, said letter by letter
    .replace(/\b([A-Z])([A-Z]{2,})\b/g, function (w, a, b) {    // BIG / POP / SURPRISE -> normal words (keep TV, UK, K2)
      return /^(TV|UK|USA|PE|OK)$/.test(w) ? w : a + b.toLowerCase(); });
};
var say = function (t) {
  if (!t) return;
  t = fixPron(t);
  Mascot.talk(Math.min(6000, 400 + String(t).length * 70));
  try {
    var go = function () { var u = new SpeechSynthesisUtterance(String(t)); if (VOICE) u.voice = VOICE; u.lang = VOICE ? VOICE.lang : 'en-GB'; u.rate = 0.85; u.volume = 1; speechSynthesis.speak(u); };
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 80); } else go();
    if (speechSynthesis.paused) speechSynthesis.resume();
  } catch (e) {}
};
// Play an audio file through the shared (unlocked) player. Each call has its own token, so an older
// sound's safety timer can never cut off or delay the sound that is playing now.
var PLAY_ID = 0;
function playUrl(url) {
  return new Promise(function (res) {
    var a, me = ++PLAY_ID, finished = false;
    var done = function () { if (finished) return; finished = true; if (me === PLAY_ID && a) { a.onended = a.onerror = null; } res(); };
    try {
      a = PLAYER || (PLAYER = new Audio());
      try { speechSynthesis.cancel(); } catch (e) {}
      a.onended = done; a.onerror = done; a.preload = 'auto';
      if (a.src !== url) a.src = url;
      try { a.currentTime = 0; } catch (e) {}
      Mascot.talk(900);
      var p = a.play(); if (p && p.catch) p.catch(done);
      setTimeout(done, 4000);
    } catch (e) { done(); }
  });
}
// Wait until Mr. Lemon has finished talking ("Well done!") before the next question speaks,
// otherwise the new word cancels the praise halfway ("Well…").
var afterTalk = function (fn, ms) {
  var t0 = Date.now();
  setTimeout(function wait() {
    var busy = false; try { busy = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
    if (busy && Date.now() - t0 < 4000) return setTimeout(wait, 120);
    setTimeout(fn, busy ? 0 : 150);
  }, ms || 900);
};
var cheer = function () { var w = ['Great job!', 'Super!', 'Well done!', 'Yes!'][Math.floor(Math.random() * 4)]; say(w); Mascot.cheer(w); };
var oops = function (w) { w = w || 'Try again!'; say(w); Mascot.oops(w); };
function el(tag, attrs) {
  var n = document.createElement(tag); attrs = attrs || {};
  Object.keys(attrs).forEach(function (k) { if (k === 'style') n.style.cssText = attrs[k]; else n[k] = attrs[k]; });
  for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append(arguments[i]);
  return n;
}
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function trophy(text) { setTimeout(function () { Mascot.party('You did it! 🎉'); }, 300); return el('div', { className: 'epg-done' }, el('div', { className: 'epg-big', textContent: '🏆' }), el('p', { textContent: text })); }

function Player(root) {
  this.root = root;
  this.games = JSON.parse(root.getAttribute('data-games') || '[]');
  this.cfg = JSON.parse(root.getAttribute('data-cfg') || '{}');
}
Player.prototype.save = function (idx, g, score, total) {
  if (this.markDone) this.markDone(idx);
  this.results = this.results || {};
  var old = this.results[idx];
  if (!old || score / total >= old.s / old.n) this.results[idx] = { t: g.title || ('Game ' + (idx + 1)), s: score, n: total };
  this.drawSummary();
  if (!this.cfg.save) return;
  var fd = new FormData();
  fd.append('action', 'epe_game_score'); fd.append('nonce', this.cfg.nonce); fd.append('lesson_id', this.cfg.lesson);
  fd.append('game', idx); fd.append('score', score); fd.append('total', total);
  fetch(this.cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).catch(function () {});
};
// "Lesson scorecard" under the games: best result of every scored game in this lesson.
var STAR = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
Player.prototype.drawSummary = function () {
  var box = this.summary, res = this.results || {}, keys = Object.keys(res);
  if (!box || !keys.length) return;
  var scored = this.games.filter(function (g) { return ['flashcards', 'speak_and_record', 'sound_show', 'story_order'].indexOf(g.game_type) < 0; }).length || keys.length;
  var S = 0, N = 0, rows = el('div', { className: 'epg-sum-rows' });
  keys.sort(function (a, b) { return a - b; }).forEach(function (k) {
    var r = res[k], p = r.n ? r.s / r.n : 0; S += r.s; N += r.n;
    var stars = el('span', { className: 'epg-sum-stars' });
    for (var i = 1; i <= 3; i++) stars.append(el('span', { className: 'epg-sum-star' + (i <= (p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1) ? ' on' : ''), innerHTML: STAR }));
    rows.append(el('div', { className: 'epg-sum-row' }, el('span', { className: 'epg-sum-name', textContent: r.t }), el('b', { textContent: r.s + ' / ' + r.n }), stars));
  });
  var pct = N ? Math.round(100 * S / N) : 0, pass = pct >= 60;
  box.innerHTML = '';
  box.append(el('p', { className: 'epg-stepno', textContent: 'Lesson scorecard' }),
    el('div', { className: 'epg-sum-top' },
      el('div', { className: 'epg-sum-ring' + (pass ? ' pass' : ''), style: '--p:' + pct }, el('strong', { textContent: pct + '%' })),
      el('div', {}, el('h3', { textContent: pass ? 'Great work! You passed.' : 'Good try! Play again to get 60%.' }),
        el('p', { className: 'epg-hint', textContent: keys.length + ' of ' + scored + ' scored games played · ' + S + ' of ' + N + ' right' }),
        el('p', { className: 'epg-hint', textContent: 'Your teacher and parents can see this on your scorecard.' }))),
    rows);
  box.hidden = false;
};
Player.prototype.wrap = function (g, body) {
  return el('section', { className: 'epg-card' }, el('h3', { textContent: g.title || '' }), el('p', { className: 'epg-hint', textContent: g.instructions || '' }), body);
};
var HOW = {
  flashcards: ['Look at the picture. Tap Listen. Then tap the arrow for the next card.', 'تصویر دیکھیں، Listen دبا کر لفظ سنیں، پھر تیر ▶ سے اگلا کارڈ۔'],
  listen_and_tap: ['Tap Start. Listen to the word. Tap the right picture.', 'Start دبائیں، لفظ سنیں، صحیح تصویر پر ٹیپ کریں۔'],
  first_sound_match: ['Tap Start. Listen to the word. Tap the letter it starts with.', 'Start دبائیں، لفظ سنیں، بتائیں یہ کس حرف سے شروع ہوتا ہے۔'],
  sentence_builder: ['Tap Start. Listen. Tap the words in the right order.', 'Start دبائیں، جملہ سنیں، لفظوں کو صحیح ترتیب میں ٹیپ کریں۔'],
  speak_and_record: ['Tap the red microphone, say the sentence, tap stop, then send it to your teacher.', 'لال مائیک دبائیں، جملہ بولیں، رکنے کا بٹن دبائیں، پھر ٹیچر کو بھیجیں۔'],
  story_order: ['Tap a part once to hear it. Tap it again to put it next in the story.', 'ہر حصہ ایک بار دبا کر سنیں، دوبارہ دبا کر کہانی میں اگلا لگائیں۔'],
  memory_match: ['Open two cards. Find the picture and the word that go together.', 'دو کارڈ کھولیں، تصویر اور لفظ کی جوڑی ڈھونڈیں۔'],
  reading_quiz: ['Read the story or tap Listen. Then answer the questions.', 'کہانی پڑھیں یا Listen دبائیں، پھر سوالوں کے جواب دیں۔'],
  sound_show: ['Tap Play. Watch, listen and say the sound.', 'Play دبائیں، دیکھیں، سنیں اور آواز ساتھ بولیں۔'],
  trace: ['Tap Start. Draw over the letter with your finger. Then tap Done.', 'Start دبائیں، انگلی سے حرف کے اوپر لکھیں، پھر Done دبائیں۔'],
  sound_pick: ['Tap Start. Listen to the sound. Tap the letters that make it.', 'Start دبائیں، آواز سنیں، صحیح حروف پر ٹیپ کریں۔'],
  picture_sound: ['Tap Start. Listen to the sound. Tap the picture that has it.', 'Start دبائیں، آواز سنیں، وہ تصویر چنیں جس میں یہ آواز ہے۔'],
  blend_it: ['Tap each letter to hear it. Tap Blend. Then tap the right picture.', 'ہر حرف دبا کر آواز سنیں، Blend دبائیں، پھر صحیح تصویر چنیں۔']
};
// Shows one game at a time: numbered steps on top, clear help, and a big "Next" button.
Player.prototype.render = function () {
  var self = this, cards = [], cur = 0, n = this.games.length;
  var steps = el('div', { className: 'epg-steps' }), chips = [];
  var head = el('div', { className: 'epg-intro' },
    el('p', { className: 'epg-intro-t', textContent: n > 1 ? 'Play the ' + n + ' games one by one.' : 'Play the game.' }),
    el('p', { className: 'epe-urdu epg-intro-u', textContent: n > 1 ? 'یہ ' + n + ' گیمز ایک ایک کر کے کھیلیں۔ ہر گیم کے نیچے Next دبائیں۔' : 'یہ گیم کھیلیں۔' }),
    el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn epg-soundtest', textContent: '🔊 Test sound', onclick: function () {
      if (!canSpeak()) { tip.hidden = false; return; } say('Hello! Can you hear me?'); Mascot.cheer('Can you hear me?'); tip.hidden = false; } })));
  var tip = el('p', { className: 'epg-tip', hidden: true, textContent: 'No sound? Turn the volume up. On iPhone, switch off silent mode (the switch on the side). Then tap Test sound again. · آواز نہیں آ رہی؟ والیوم اونچا کریں، آئی فون میں سائیڈ والا سائلنٹ بٹن بند کریں۔' });
  head.append(tip);
  this.root.append(head, steps);
  var show = function (i, speak) {
    cur = i;
    cards.forEach(function (c, k) { c.hidden = k !== i; chips[k].classList.toggle('is-on', k === i); });
    if (speak) { var h = HOW[self.games[i].game_type]; if (h) { say(h[0]); Mascot.set('is-talk', h[0], 3500); } cards[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  this.markDone = function (i) { if (chips[i]) chips[i].classList.add('is-done'); };
  this.games.forEach(function (g, i) {
    var R = { flashcards: self.flashcards, listen_and_tap: self.tapQuiz, first_sound_match: self.tapQuiz, sentence_builder: self.sentenceBuilder,
      speak_and_record: self.speak, story_order: self.storyOrder, memory_match: self.memory, reading_quiz: self.reading,
      sound_show: self.soundShow, trace: self.trace, sound_pick: self.soundPick, picture_sound: self.pictureSound, blend_it: self.blend }[g.game_type];
    var card = R ? R.call(self, g, i) : self.wrap(g, el('p', { textContent: 'This game type is not supported yet.' }));
    var h = HOW[g.game_type];
    if (h) card.querySelector('.epg-hint').after(el('div', { className: 'epg-how' },
      el('button', { type: 'button', className: 'epg-btn epg-howbtn', textContent: '🔊', title: 'Hear what to do', onclick: function () { say(h[0]); } }),
      el('div', {}, el('p', { textContent: h[0] }), el('p', { className: 'epe-urdu', textContent: h[1] }))));
    card.insertBefore(el('p', { className: 'epg-stepno', textContent: 'Game ' + (i + 1) + ' of ' + n }), card.firstChild);
    var last = i === n - 1;
    card.append(el('div', { className: 'epg-nav' },
      i > 0 ? el('button', { type: 'button', className: 'epg-btn', textContent: 'Back', onclick: function () { show(i - 1, true); } }) : el('span'),
      last ? el('p', { className: 'epg-alldone', textContent: '🎉 Last game! When you finish, tap “I finished this lesson”.' })
           : el('button', { type: 'button', className: 'epg-btn epg-next', textContent: 'Next game ▶', onclick: function () { self.markDone(i); show(i + 1, true); } })));
    var chip = el('button', { type: 'button', className: 'epg-chip' + (self.cfg.pics ? ' epg-chip-pic' : ''), title: g.title || '', onclick: function () { show(i, true); } });
    if (self.cfg.pics) chip.append(el('img', { src: self.cfg.pics[i], alt: '', width: 56, height: 56 }), el('span', { textContent: (i + 1) + '. ' + (g.title || '').replace(/:.*/, '') })); else chip.textContent = String(i + 1);
    chips.push(chip); steps.append(chip); cards.push(card); self.root.append(card);
  });
  this.summary = el('section', { className: 'epg-card epg-summary', hidden: true }); this.root.append(this.summary);
  if (n < 2) steps.hidden = true;
  var mh = /#game-(\d+)/.exec(location.hash || ''), start = mh ? Math.min(n - 1, Math.max(0, +mh[1] - 1)) : 0;
  if (n) show(start, false);
  if (mh && cards[start]) setTimeout(function () { cards[start].scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
};

Player.prototype.flashcards = function (g) {
  var i = 0, box = el('div'), cards = g.cards || [];
  var draw = function (speak) { var c = cards[i]; box.innerHTML = '';
    box.append(el('div', { className: 'epg-big epg-clay', textContent: pic(c.image_key) }),
      el('div', { className: 'epg-row' }, el('strong', { className: 'epg-word', textContent: c.word })),
      c.urdu ? el('div', { className: 'epg-row' }, el('span', { className: 'epe-urdu', textContent: c.urdu })) : null,
      el('div', { className: 'epg-row' },
        el('button', { type: 'button', className: 'epg-btn', textContent: '‹', 'aria-label': 'Previous', onclick: function () { i = (i - 1 + cards.length) % cards.length; draw(true); } }),
        el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen', onclick: function () { say(c.audio_text || c.word); } }),
        el('button', { type: 'button', className: 'epg-btn', textContent: '▶', onclick: function () { i = (i + 1) % cards.length; draw(true); } })),
      el('p', { className: 'epg-hint', textContent: (i + 1) + ' / ' + cards.length }));
    if (speak) say(c.audio_text || c.word); };
  if (cards.length) draw(false);
  return this.wrap(g, box);
};

Player.prototype.tapQuiz = function (g, idx) {
  var self = this, q = 0, score = 0, box = el('div'), stars = el('div', { className: 'epg-stars' }), qs = g.questions || [];
  var letters = g.game_type === 'first_sound_match';
  var start = el('button', { type: 'button', className: 'epg-btn epg-start', textContent: '▶ Start' });
  var draw = function () { box.innerHTML = '';
    if (q >= qs.length) { box.append(trophy('You got ' + score + ' of ' + qs.length + '!')); say('Well done!'); self.save(idx, g, score, qs.length); return; }
    var Q = qs[q], tried = false, grid = el('div', { className: 'epg-grid' });
    box.append(el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen again', onclick: function () { say(Q.audio_text); } })));
    if (letters) box.append(el('div', { className: 'epg-big epg-clay', textContent: pic(Q.image_key) }));
    (Q.options || []).forEach(function (o, k) {
      var b = el('button', { type: 'button', className: 'epg-pic' });
      if (letters) b.append(el('span', { className: 'epg-emoji', textContent: o }));
      else b.append(el('span', { className: 'epg-emoji epg-clay', textContent: pic((Q.option_image_keys || [])[k]) }), el('span', { textContent: o }));
      b.onclick = function () {
        if (o === Q.answer) { b.classList.add('right'); if (!tried) { score++; stars.append(el('span', { textContent: '⭐' })); } cheer(); grid.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); afterTalk(function () { q++; draw(); }, 900); }
        else { tried = true; b.classList.add('wrong'); oops(); }
      };
      grid.append(b); });
    box.append(grid); setTimeout(function () { say(Q.audio_text); }, 300); };
  start.onclick = function () { start.remove(); draw(); };
  box.append(start);
  return this.wrap(g, el('div', {}, stars, box));
};

Player.prototype.sentenceBuilder = function (g, idx) {
  var self = this, s = 0, score = 0, box = el('div'), list = g.sentences || [];
  var start = el('button', { type: 'button', className: 'epg-btn epg-start', textContent: '▶ Start' });
  var draw = function (retry) { box.innerHTML = '';
    if (s >= list.length) { box.append(trophy('You built ' + score + ' of ' + list.length + ' sentences on the first try!')); say('Well done!'); self.save(idx, g, score, list.length); return; }
    var S = list[s], built = [], slot = el('div', { className: 'epg-slot' }), bank = el('div', { className: 'epg-row' });
    var mixed = (S.shuffled_words && S.shuffled_words.length ? S.shuffled_words : shuffle(S.answer_words || [])).slice();
    // Never show the words already in the right order (some pack sentences came unshuffled).
    if (mixed.length !== S.answer_words.length || mixed.join(' ') === S.answer_words.join(' ')) {
      for (var tries = 0; tries < 8 && (tries === 0 || mixed.join(' ') === S.answer_words.join(' ')); tries++) mixed = shuffle(S.answer_words);
    }
    mixed.forEach(function (w) {
      var t = el('button', { type: 'button', className: 'epg-tile', textContent: w });
      t.onclick = function () { built.push(w); slot.append(t); t.disabled = true;
        if (built.length === S.answer_words.length) {
          if (built.join(' ') === S.answer_words.join(' ')) { if (!retry) score++; slot.classList.add('right'); cheer(); afterTalk(function () { s++; draw(false); }, 1000); }
          else { slot.classList.add('wrong'); oops(); setTimeout(function () { draw(true); }, 800); }
        } };
      bank.append(t); });
    box.append(el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen', onclick: function () { say(S.audio_text); } })), slot, bank);
    say(S.audio_text); };
  start.onclick = function () { start.remove(); draw(false); };
  box.append(start);
  return this.wrap(g, box);
};

// Pack prompts are teacher notes such as: record "It is red. It is blue." -> show only the quoted sentence(s).
var kidLine = function (p) { var m = String(p).match(/["\u201C][^"\u201C\u201D]+["\u201D]/g); if (m) return m.map(function (x) { return x.slice(1, -1); }).join(' '); p = String(p).trim(); return p.charAt(0).toUpperCase() + p.slice(1); };
Player.prototype.speak = function (g, idx) {
  var self = this, box = el('div', { className: 'epg-center' }), status = el('div'), rec, chunks = [], stream;
  var btn = el('button', { type: 'button', className: 'epg-mic', textContent: '🎤' });
  (g.prompts || []).forEach(function (p) { box.append(el('p', { className: 'epg-prompt', textContent: kidLine(p) })); });
  btn.onclick = function () {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { status.textContent = 'Recording does not work in this browser. Please try Chrome.'; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      stream = st; rec = new MediaRecorder(st); chunks = [];
      rec.ondataavailable = function (e) { chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var type = rec.mimeType || 'audio/webm', blob = new Blob(chunks, { type: type });
        status.innerHTML = ''; status.append(el('audio', { controls: true, src: URL.createObjectURL(blob) })); btn.textContent = '🎤';
        if (!self.cfg.save) { status.append(el('p', { className: 'epg-hint', textContent: 'Preview only — students\' recordings are sent to the teacher.' })); return; }
        var send = el('button', { type: 'button', className: 'epg-btn epg-send', textContent: '📤 Send to my teacher' });
        send.onclick = function () {
          send.disabled = true; send.textContent = 'Sending…';
          var fd = new FormData(), ext = /mp4|m4a|aac/.test(type) ? 'm4a' : (/ogg/.test(type) ? 'ogg' : 'webm');
          fd.append('action', 'epe_game_recording'); fd.append('nonce', self.cfg.nonce); fd.append('lesson_id', self.cfg.lesson); fd.append('game', idx);
          fd.append('audio', blob, 'recording.' + ext);
          fetch(self.cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (r) {
            send.textContent = r && r.success ? '✅ Sent! Your teacher will listen.' : '❌ ' + ((r && r.data) || 'Could not send. Try again.');
            if (!(r && r.success)) send.disabled = false; else cheer();
          }).catch(function () { send.disabled = false; send.textContent = '❌ Could not send. Try again.'; });
        };
        status.append(send);
      };
      rec.start(); btn.textContent = '⏹'; status.textContent = 'Recording… tap ⏹ to stop.';
    }).catch(function () { status.textContent = 'Please allow the microphone to record.'; });
  };
  box.append(el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen', onclick: function () { say((g.prompts || []).map(kidLine).join(' ')); } })), btn, status);
  return this.wrap(g, box);
};

Player.prototype.storyOrder = function (g, idx) {
  var self = this, box = el('div'), next = 0, mistakes = 0, order = g.correct_order || [], placed = el('div'), bank = el('div');
  (g.shuffled || shuffle(order)).forEach(function (line) {
    var heard = false, b = el('button', { type: 'button', className: 'epg-story', textContent: '🔊 ' + line });
    b.onclick = function () {
      if (!heard) { say(line); heard = true; b.textContent = '👉 ' + line; return; }
      if (line === order[next]) { next++; b.className = 'epg-story done'; b.textContent = next + '. ' + line; b.disabled = true; placed.append(b); cheer();
        if (next === order.length) { placed.append(trophy('You put the story in order!')); self.save(idx, g, Math.max(0, order.length - mistakes), order.length); } }
      else { mistakes++; oops('Not yet. Try another one!'); heard = false; b.textContent = '🔊 ' + line; }
    };
    bank.append(b); });
  box.append(el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Hear the whole story', onclick: function () { say(order.join(' ')); } })),
    el('p', { className: 'epg-hint', textContent: 'Tap once to hear a part. Tap again to put it next.' }), placed, bank);
  return this.wrap(g, box);
};

Player.prototype.memory = function (g, idx) {
  var self = this, pairs = g.pairs || [], cards = [], open = [], found = 0, misses = 0;
  pairs.forEach(function (p, i) { cards.push({ id: i, face: p.emoji || pic(p.image_key), word: p.say }); cards.push({ id: i, face: p.word, word: p.say || p.word, big: !!p.emoji }); });
  cards = shuffle(cards);
  var grid = el('div', { className: 'epg-grid epg-grid3' });
  cards.forEach(function (c) {
    var d = el('button', { type: 'button', className: 'epg-mem', textContent: '🍋' });
    d.onclick = function () {
      if (open.length === 2 || d.classList.contains('open') || d.classList.contains('matched')) return;
      d.classList.add('open'); d.textContent = c.face; if (c.word) say(c.word); open.push([c, d]);
      if (open.length === 2) {
        var a = open[0], b = open[1];
        if (a[0].id === b[0].id) setTimeout(function () { a[1].className = b[1].className = 'epg-mem matched'; open = []; found++; cheer();
          if (found === pairs.length) { say('You found them all!'); grid.after(trophy('You found all ' + pairs.length + ' pairs!')); self.save(idx, g, Math.max(0, pairs.length - Math.floor(misses / 2)), pairs.length); } }, 500);
        else { misses++; setTimeout(function () { [a[1], b[1]].forEach(function (x) { x.className = 'epg-mem'; x.textContent = '🍋'; }); open = []; }, 1000); }
      }
    };
    grid.append(d); });
  return this.wrap(g, grid);
};

Player.prototype.reading = function (g, idx) {
  var self = this, box = el('div'), q = 0, score = 0, qs = g.questions || [], qbox = el('div');
  box.append(el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen', onclick: function () { say(g.text); } })),
    el('p', { className: 'epg-text', textContent: g.text || '' }), qbox);
  var draw = function () { qbox.innerHTML = '';
    if (q >= qs.length) { qbox.append(trophy('You got ' + score + ' of ' + qs.length + '!')); say('Well done!'); self.save(idx, g, score, qs.length); return; }
    var Q = qs[q], tried = false, row = el('div', { className: 'epg-grid' });
    qbox.append(el('p', { className: 'epg-prompt', textContent: (q + 1) + '. ' + Q.question }));
    (Q.options || []).forEach(function (o) {
      var b = el('button', { type: 'button', className: 'epg-pic epg-opt', textContent: o });
      b.onclick = function () {
        if (o === Q.answer) { b.classList.add('right'); if (!tried) score++; cheer(); row.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); afterTalk(function () { q++; draw(); }, 900); }
        else { tried = true; b.classList.add('wrong'); oops(); }
      };
      row.append(b); });
    qbox.append(row); };
  draw();
  return this.wrap(g, box);
};

/* ---------- Phonics ---------- */
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
// Play a phonics sound: the teacher's recording if there is one, otherwise say a word that has it.
Player.prototype.sound = function (key) {
  var url = (this.cfg.sounds || {})[key], info = (this.cfg.phon || {})[key] || {};
  if (url) return playUrl(url);
  say(info.w || key); return sleep(1200);
};
Player.prototype.letters = function (key) { var i = (this.cfg.phon || {})[key]; return i ? i.g.replace(/\s+/g, ' ') : key; };
// Word with the sound's letters coloured.
function markWord(word, rule) {
  var span = el('span', { className: 'epg-mw' }), pats = String(rule || '').split('|'), at = -1, len = 0;
  pats.forEach(function (p) { var i = word.indexOf(p); if (p && i >= 0 && (at < 0 || i < at || (i === at && p.length > len))) { at = i; len = p.length; } });
  if (at < 0) { span.textContent = word; return span; }
  span.append(word.slice(0, at), el('b', { textContent: word.slice(at, at + len) }), word.slice(at + len));
  return span;
}

// "Video": an animated sound show that plays by itself.
Player.prototype.soundShow = function (g) {
  var self = this, key = g.sound, info = (this.cfg.phon || {})[key] || { g: key, m: key }, run = 0;
  var stage = el('div', { className: 'epg-stage' }), bar = el('div', { className: 'epg-bar' }, el('i')), ctl = el('div', { className: 'epg-row' });
  var play = el('button', { type: 'button', className: 'epg-btn epg-start', textContent: '▶ Play' });
  var words = g.words || [], steps = 5 + words.length, at = 0;
  var prog = function () { at++; bar.firstChild.style.width = Math.min(100, at / steps * 100) + '%'; };
  var show = function (node) { stage.innerHTML = ''; stage.append(node); };
  var tile = function (cls) { return el('div', { className: 'epg-letter ' + (cls || ''), textContent: info.g.replace(/\s+/g, '') }); };
  var go = async function () {
    var me = ++run; at = 0; prog(); var live = function () { return me === run; };
    play.textContent = '⏸ Stop';
    show(el('div', { className: 'epg-sc' }, el('p', { className: 'epg-cap', textContent: 'Today\'s sound' }), tile('pop')));
    say('Today\'s sound!'); await sleep(1600); if (!live()) return; prog();
    for (var n = 0; n < 3; n++) { var t = tile('pulse'); show(el('div', { className: 'epg-sc' }, el('p', { className: 'epg-cap', textContent: 'Listen… ' + (n + 1) }), t)); await self.sound(key); await sleep(500); if (!live()) return; }
    prog();
    var svg = '<svg viewBox="0 0 300 220"><text x="150" y="160" text-anchor="middle" class="epg-write">' + info.g.replace(/\s+/g, '').replace(/[<&]/g, '') + '</text></svg>';
    var wbox = el('div', { className: 'epg-sc' }, el('p', { className: 'epg-cap', textContent: 'Watch me write it' })); var w = el('div', { className: 'epg-writebox' }); w.innerHTML = svg; wbox.append(w); show(wbox);
    say('Watch me write it.'); await sleep(3200); if (!live()) return; prog();
    for (var i = 0; i < words.length; i++) {
      var W = words[i];
      show(el('div', { className: 'epg-sc' }, el('div', { className: 'epg-big epg-clay pop', textContent: W.e }), el('div', { className: 'epg-wordline' }, markWord(W.w, info.m))));
      await sleep(500); await self.sound(key); if (!live()) return; say(W.w); await sleep(1700); if (!live()) return; prog();
    }
    show(el('div', { className: 'epg-sc' }, el('p', { className: 'epg-cap', textContent: 'Your turn! Say it with me' }), tile('pulse'), el('div', { className: 'epg-big', textContent: '🗣️' })));
    say('Your turn! Say it with me.'); await sleep(1800); if (!live()) return; await self.sound(key); await sleep(1600); if (!live()) return; prog();
    show(el('div', { className: 'epg-sc' }, tile(''), el('p', { className: 'epg-cap', textContent: 'Great listening! ⭐' })));
    Mascot.cheer('Great listening!'); play.textContent = '🔁 Watch again'; run++;
  };
  play.onclick = function () { if (/Stop/.test(play.textContent)) { run++; try { speechSynthesis.cancel(); } catch (e) {} play.textContent = '▶ Play'; return; } go(); };
  show(el('div', { className: 'epg-sc' }, tile(''), el('p', { className: 'epg-cap', textContent: 'Tap Play to watch' })));
  ctl.append(play, el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Sound', onclick: function () { self.sound(key); } }));
  return this.wrap(g, el('div', {}, stage, bar, ctl));
};

// Trace the letters with a finger (or mouse).
Player.prototype.trace = function (g, idx) {
  var self = this, list = g.letters || [], i = 0, score = 0, box = el('div', { className: 'epg-center' });
  var draw = function () { box.innerHTML = '';
    if (i >= list.length) { box.append(trophy('You wrote ' + list.length + (list.length > 1 ? ' letters!' : ' letter!'))); self.save(idx, g, score, list.length); return; }
    var L = list[i], size = 280, c = el('canvas', { className: 'epg-trace', width: size * 2, height: size * 2 }), x = c.getContext('2d'), tries = 0;
    var mask = document.createElement('canvas'); mask.width = mask.height = size * 2; var m = mask.getContext('2d');
    var font = (L.length > 1 ? Math.min(300, Math.floor(900 / L.length)) : 400) + 'px "Baloo 2", "Comic Sans MS", system-ui, sans-serif';
    var paintGuide = function () { x.clearRect(0, 0, size * 2, size * 2); x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = '#FBDCE7'; x.fillText(L, size, size * 1.05); x.setLineDash([14, 14]); x.lineWidth = 6; x.strokeStyle = '#B8355F'; x.strokeText(L, size, size * 1.05); x.setLineDash([]); };
    m.font = font; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = '#000'; m.fillText(L, size, size * 1.05);
    var md = m.getImageData(0, 0, size * 2, size * 2).data, inside = 0; for (var p = 3; p < md.length; p += 16) if (md[p] > 100) inside++;
    paintGuide();
    var down = false, last = null, pos = function (e) { var r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * (size * 2 / r.width), (t.clientY - r.top) * (size * 2 / r.height)]; };
    var start = function (e) { e.preventDefault(); down = true; last = pos(e); }, move = function (e) { if (!down) return; e.preventDefault(); var q = pos(e);
      x.strokeStyle = '#16213e'; x.lineWidth = 34; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(last[0], last[1]); x.lineTo(q[0], q[1]); x.stroke(); last = q; }, end = function () { down = false; };
    c.addEventListener('pointerdown', start); c.addEventListener('pointermove', move); window.addEventListener('pointerup', end); c.style.touchAction = 'none';
    var check = function () {
      var d = x.getImageData(0, 0, size * 2, size * 2).data, hit = 0, out = 0;
      for (var p = 3; p < d.length; p += 16) { var purple = d[p - 3] < 160 && d[p - 1] > 180 && d[p - 2] < 120; if (purple) { if (md[p] > 100) hit++; else out++; } }
      if (inside && hit / inside > 0.55 && out < hit * 1.2) { score++; cheer(); i++; afterTalk(draw, 900); }
      else { tries++; oops(hit / inside > 0.55 ? 'Stay inside the letter!' : 'Keep going! Cover the whole letter.'); }
    };
    box.append(el('p', { className: 'epg-cap', textContent: 'Trace: ' + L + (list.length > 1 ? '   (' + (i + 1) + ' of ' + list.length + ')' : '') }), c,
      el('div', { className: 'epg-row' }, el('button', { type: 'button', className: 'epg-btn', textContent: '🧽 Clear', onclick: paintGuide }), el('button', { type: 'button', className: 'epg-btn epg-send', textContent: '✅ Done', onclick: check })));
  };
  var st = el('button', { type: 'button', className: 'epg-btn epg-start', textContent: '▶ Start' }); st.onclick = function () { draw(); }; box.append(st);
  return this.wrap(g, box);
};

// Generic "listen, then tap" round used by the phonics games.
Player.prototype.rounds = function (g, idx, opt) {
  var self = this, q = 0, score = 0, qs = g.questions || [], box = el('div'), stars = el('div', { className: 'epg-stars' });
  var draw = function () { box.innerHTML = '';
    if (q >= qs.length) { box.append(trophy('You got ' + score + ' of ' + qs.length + '!')); say('Well done!'); self.save(idx, g, score, qs.length); return; }
    var Q = qs[q], tried = false, grid = el('div', { className: 'epg-grid ' + (opt.cls || '') });
    var top = el('div', { className: 'epg-row' }); box.append(top); opt.top(Q, top);
    shuffle(Q.options || []).forEach(function (o) {
      var b = el('button', { type: 'button', className: 'epg-pic ' + (opt.btn || '') }); opt.face(o, b);
      b.onclick = function () {
        if (opt.right(Q, o)) { b.classList.add('right'); if (!tried) { score++; stars.append(el('span', { textContent: '⭐' })); } cheer(); grid.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); afterTalk(function () { q++; draw(); }, 1000); }
        else { tried = true; b.classList.add('wrong'); oops(); }
      };
      grid.append(b); });
    box.append(grid); if (opt.auto) setTimeout(function () { opt.auto(Q); }, 350); };
  var st = el('button', { type: 'button', className: 'epg-btn epg-start', textContent: '▶ Start' }); st.onclick = function () { st.remove(); draw(); }; box.append(st);
  return this.wrap(g, el('div', {}, stars, box));
};
Player.prototype.soundPick = function (g, idx) {
  var self = this;
  return this.rounds(g, idx, { cls: 'epg-grid3', btn: 'epg-lt',
    top: function (Q, top) { top.append(el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen again', onclick: function () { self.sound(Q.answer); } })); },
    face: function (o, b) { b.textContent = self.letters(o).replace(/\s+/g, ' '); }, right: function (Q, o) { return o === Q.answer || self.letters(o) === self.letters(Q.answer); },
    auto: function (Q) { self.sound(Q.answer); } });
};
Player.prototype.pictureSound = function (g, idx) {
  var self = this;
  return this.rounds(g, idx, { cls: 'epg-grid3',
    top: function (Q, top) { top.append(el('div', { className: 'epg-letter epg-letter-sm', textContent: self.letters(Q.sound).replace(/\s+/g, '') }), el('button', { type: 'button', className: 'epg-btn', textContent: '🔊 Listen again', onclick: function () { self.sound(Q.sound); } })); },
    face: function (o, b) { b.append(el('span', { className: 'epg-emoji epg-clay', textContent: o.e }), el('span', { textContent: o.w })); },
    right: function (Q, o) { if (o.w !== Q.answer) say(o.w); return o.w === Q.answer; }, auto: function (Q) { self.sound(Q.sound); } });
};
Player.prototype.blend = function (g, idx) {
  var self = this;
  return this.rounds(g, idx, { cls: 'epg-grid3',
    top: function (Q, top) {
      var tiles = el('div', { className: 'epg-row epg-blendrow' });
      (Q.parts || []).forEach(function (p) { var t = el('button', { type: 'button', className: 'epg-tile', textContent: p.g }); t.onclick = function () { t.classList.add('lit'); self.sound(p.k); }; tiles.append(t); });
      var bl = el('button', { type: 'button', className: 'epg-btn epg-send', textContent: '🔗 Blend' }), busy = false;
      bl.onclick = async function () {
        if (busy) return; busy = true; bl.disabled = true;
        var ts = tiles.querySelectorAll('.epg-tile');
        ts.forEach(function (t) { t.classList.remove('lit', 'now'); });
        for (var i = 0; i < Q.parts.length; i++) { ts[i].classList.add('lit', 'now'); await self.sound(Q.parts[i].k); ts[i].classList.remove('now'); await sleep(120); }
        await sleep(250); tiles.classList.add('joined'); say(Q.word); await sleep(1100); tiles.classList.remove('joined');
        busy = false; bl.disabled = false;
      };
      top.append(tiles, bl); top.style.flexDirection = 'column';
    },
    face: function (o, b) { b.append(el('span', { className: 'epg-emoji epg-clay', textContent: o.e }), el('span', { textContent: o.w })); },
    right: function (Q, o) { return o.w === Q.answer; } });
};

/* Staff: record the phonics sounds */
function recorder(root) {
  var cfg = JSON.parse(root.getAttribute('data-cfg') || '{}'), busy = null;
  var send = function (item, blob, name) {
    var fd = new FormData(); fd.append('action', 'epe_phonics_sound'); fd.append('nonce', cfg.nonce); fd.append('key', item.dataset.key); fd.append('audio', blob, name);
    item.classList.add('is-saving');
    fetch(cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (r) {
      item.classList.remove('is-saving');
      if (r && r.success) { item.dataset.url = r.data.url; item.classList.add('has-rec'); new Audio(r.data.url).play().catch(function () {}); }
      else alert((r && r.data) || 'Could not save. Try again.');
    }).catch(function () { item.classList.remove('is-saving'); alert('Could not save. Try again.'); });
  };
  root.querySelectorAll('.epe-phon-item').forEach(function (item) {
    item.querySelector('[data-do=play]').onclick = function () { if (item.dataset.url) new Audio(item.dataset.url).play().catch(function () {}); else alert('No sound yet.'); };
    item.querySelector('[data-do=reset]').onclick = function () {
      if (!item.classList.contains('has-rec') || !confirm('Remove your recording and use the built-in voice?')) return;
      var fd = new FormData(); fd.append('action', 'epe_phonics_sound'); fd.append('nonce', cfg.nonce); fd.append('key', item.dataset.key); fd.append('remove', '1');
      fetch(cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.success) { item.classList.remove('has-rec'); item.dataset.url = item.dataset.builtin || ''; } });
    };
    item.querySelector('input[type=file]').onchange = function (e) { var f = e.target.files[0]; if (f) send(item, f, f.name); };
    var rb = item.querySelector('[data-do=rec]');
    rb.onclick = function () {
      if (busy && busy.item === item) { busy.rec.stop(); return; }
      if (busy) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { alert('Recording does not work in this browser. Please use Chrome, or upload a sound file.'); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        var rec = new MediaRecorder(st), chunks = []; busy = { item: item, rec: rec };
        rec.ondataavailable = function (e) { chunks.push(e.data); };
        rec.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); busy = null; rb.textContent = '🎤'; item.classList.remove('is-rec');
          var type = rec.mimeType || 'audio/webm', ext = /mp4|m4a|aac/.test(type) ? 'm4a' : (/ogg/.test(type) ? 'ogg' : 'webm');
          send(item, new Blob(chunks, { type: type }), 'sound.' + ext); };
        rec.start(); rb.textContent = '⏹'; item.classList.add('is-rec');
        setTimeout(function () { if (rec.state === 'recording') rec.stop(); }, 4000);
      }).catch(function () { alert('Please allow the microphone.'); });
    };
  });
}

function boot() {
  Mascot.mount();
  document.querySelectorAll('.epe-games[data-games]').forEach(function (root) { if (!root.dataset.ready) { root.dataset.ready = '1'; new Player(root).render(); } });
  document.querySelectorAll('.epe-phon-rec').forEach(function (r) { if (!r.dataset.ready) { r.dataset.ready = '1'; recorder(r); } });
  document.querySelectorAll('.epe-say').forEach(function (b) { b.onclick = function () { say(b.getAttribute('data-say')); }; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
