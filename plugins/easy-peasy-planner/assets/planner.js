/* Easy Peasy English Planner: adults and kids editions in one engine. */
(function () {
'use strict';
var C = window.EPP_CFG, root = document.getElementById('epp-app');
if (!C || !root) return;
var KIDS = C.type === 'kids', M = C.meta, UD = M.unit_days, NU = M.units;
var KEY = 'epp_' + C.type + '_v1';
var DEV = (function () { var d = localStorage.getItem('epp_dev'); if (!d) { d = ''; var a = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < 24; i++) d += a[Math.floor(Math.random() * a.length)]; localStorage.setItem('epp_dev', d); } return d; })();
var S, U = {}, view = {}, lockMsg = '';

/* ---------- helpers ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, r) { return (r || root).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function fmt(d) { if (!d) return ''; var x = new Date(d + 'T00:00:00'); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
function getp(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
function setp(o, p, v) { var ks = p.split('.'), k; while (ks.length > 1) { k = ks.shift(); if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; } o[ks[0]] = v; }
function gnum(u, d) { return (u - 1) * UD + d; }
function unitOf(n) { return Math.ceil(n / UD); }
function dayIn(n) { return ((n - 1) % UD) + 1; }
var TOTAL = NU * UD;
function dtype(k) { var f = M.day_types.filter(function (t) { return t.k === k; })[0]; return f || { k: k, en: k, ur: '' }; }

/* ---------- state ---------- */
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S) S = { v: 1, profile: {}, days: {}, assess: { start: {}, end: {} }, base: {}, goals: ['', '', ''], smart: ['', '', ''], miles: {}, habits: {}, unit: {}, pledge: null, code: '', updated: 0 };
}
var saveT, syncT;
function save() {
  S.updated = Date.now();
  clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 250);
  clearTimeout(syncT); if (S.code) syncT = setTimeout(push, 4000);
}
function api(path, opt) {
  opt = opt || {}; var h = { 'Content-Type': 'application/json' }; if (S.code) h['X-EPP-Code'] = S.code; h['X-EPP-Dev'] = DEV;
  return fetch(C.rest + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, credentials: 'omit' }).then(function (r) { return r.json().then(function (j) { j._s = r.status; return j; }); });
}
function push() { api('state?type=' + C.type, { method: 'POST', body: { state: S } }).catch(function () {}); }
function pull(cb) {
  api('state?type=' + C.type).then(function (j) {
    if (j.ok && j.state && j.at * 1000 > (S.updated || 0)) { var code = S.code; S = j.state; S.code = code; localStorage.setItem(KEY, JSON.stringify(S)); }
    cb && cb();
  }).catch(function () { cb && cb(); });
}
function hasCode() { return !!S.code; }
function isOpen(n) { return hasCode() || (unitOf(n) === 1 && dayIn(n) <= M.sample_days); }

/* ---------- stats ---------- */
function wl(d) { var w = d && d.words; if (!w) return []; if (Array.isArray(w)) return w; return Object.keys(w).sort(function (a, b) { return a - b; }).map(function (k) { return w[k]; }); }
function D(n) { return S.days[n] || (S.days[n] = {}); }
function doneList() { return Object.keys(S.days).filter(function (k) { return S.days[k].done; }).map(Number).sort(function (a, b) { return a - b; }); }
function stats() {
  var dn = doneList(), mins = 0, words = 0, mood = [], dates = {};
  dn.forEach(function (n) { var d = S.days[n]; mins += +d.mins || 0; wl(d).forEach(function (w) { if (w && w.w) words++; }); if (d.mood) mood.push(+d.mood); if (d.dt) dates[d.dt] = 1; });
  var streak = 0, t = new Date(); if (!dates[today()]) t.setDate(t.getDate() - 1);
  for (;;) { var k = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); if (dates[k]) { streak++; t.setDate(t.getDate() - 1); } else break; }
  var cur = 1; for (var i = 1; i <= TOTAL; i++) { if (!(S.days[i] && S.days[i].done)) { cur = i; break; } cur = Math.min(TOTAL, i + 1); }
  return { done: dn.length, mins: mins, words: words, streak: streak, mood: mood.length ? (mood.reduce(function (a, b) { return a + b; }, 0) / mood.length).toFixed(1) : '-', cur: cur, complete: dn.length >= TOTAL };
}
function allWords() { var o = []; Object.keys(S.days).forEach(function (n) { var d = S.days[n]; wl(d).forEach(function (w, i) { if (w && w.w) o.push({ n: +n, i: i, w: w.w, m: w.m, s: w.s }); }); }); return o.sort(function (a, b) { return a.n - b.n; }); }

/* ---------- speech + recording ---------- */
var curAudio = null, seqId = 0;
function pickVoice(lang) {
  try {
    var vs = speechSynthesis.getVoices() || [];
    if (lang === 'ur') return vs.filter(function (v) { return /^ur/i.test(v.lang); })[0] || null;
    var en = vs.filter(function (v) { return /^en/i.test(v.lang); });
    return en.filter(function (v) { return /female|samantha|karen|serena|moira|zira|hazel|susan|google uk english female|google us english/i.test(v.name); })[0] || en.filter(function (v) { return /en-GB/i.test(v.lang); })[0] || en[0] || null;
  } catch (e) { return null; }
}
function stopVoice() { seqId++; try { speechSynthesis.cancel(); } catch (e) {} if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; } $$('.epp-listen.on').forEach(function (b) { b.classList.remove('on'); }); }
function tts(t, slow, lang, done) {
  try {
    var v = pickVoice(lang); if (lang === 'ur' && !v) return done && done();
    var u = new SpeechSynthesisUtterance(t); u.lang = lang === 'ur' ? 'ur-PK' : 'en-GB'; if (v) u.voice = v; u.rate = slow ? 0.6 : (KIDS ? 0.8 : 0.85); u.pitch = KIDS ? 1.15 : 1;
    u.onend = function () { done && done(); }; u.onerror = function () { done && done(); }; speechSynthesis.speak(u);
  } catch (e) { done && done(); }
}
/* items: [{t, lang, key, slow}] played one after another. A recorded mp3 (M.audio[key]) is used when it exists, otherwise the phone's voice. */
function playItems(items, onEnd) {
  stopVoice(); var id = seqId, i = 0;
  (function next() {
    if (id !== seqId) return; if (i >= items.length) { onEnd && onEnd(); return; }
    var it = items[i++], url = it.key && M.audio && M.audio[it.key];
    if (url) { var a = new Audio(url); curAudio = a; a.onended = next; a.onerror = function () { tts(it.t, it.slow, it.lang, next); }; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { tts(it.t, it.slow, it.lang, next); }); }
    else tts(it.t, it.slow, it.lang, next);
  })();
}
function wkey(w) { return /^[A-Za-z][A-Za-z' -]{0,30}$/.test(w) ? 'word-' + String(w).toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''; }
function speak(t, slow) { playItems([{ t: t, lang: 'en', slow: slow, key: wkey(t) }]); }
var idb;
function db(cb) { if (idb) return cb(idb); var r = indexedDB.open('epp_rec', 1); r.onupgradeneeded = function () { r.result.createObjectStore('r'); }; r.onsuccess = function () { idb = r.result; cb(idb); }; r.onerror = function () { cb(null); }; }
function recPut(k, blob, cb) { db(function (d) { if (!d) return cb && cb(); var t = d.transaction('r', 'readwrite'); t.objectStore('r').put(blob, C.type + k); t.oncomplete = function () { cb && cb(); }; }); }
function recGet(k, cb) { db(function (d) { if (!d) return cb(null); var q = d.transaction('r').objectStore('r').get(C.type + k); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }); }
function recDel(k, cb) { db(function (d) { if (!d) return cb && cb(); var t = d.transaction('r', 'readwrite'); t.objectStore('r').delete(C.type + k); t.oncomplete = function () { cb && cb(); }; }); }
var mr, chunks = [];
function recBox(k, label) {
  return '<div class="epp-rec" data-rec="' + esc(k) + '"><div class="epp-rec-h">' + esc(label || 'Voice Recording') + '</div><div class="epp-rec-b"><button class="epp-btn" data-act="rec-start">Record</button><button class="epp-btn alt" data-act="rec-stop" hidden>Stop</button><span class="epp-rec-t"></span></div><audio controls hidden></audio><p class="epp-muted">Your recordings stay on this phone only.</p></div>';
}
function recInit() {
  $$('.epp-rec').forEach(function (b) { recGet(b.dataset.rec, function (bl) { if (bl) { var a = $('audio', b); a.src = URL.createObjectURL(bl); a.hidden = false; $('.epp-rec-t', b).textContent = 'Saved'; } }); });
}
function recStart(b) {
  if (!navigator.mediaDevices || !window.MediaRecorder) { alert('Recording is not supported on this browser.'); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
    chunks = []; mr = new MediaRecorder(st); mr.ondataavailable = function (e) { chunks.push(e.data); };
    mr.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); var bl = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); recPut(b.dataset.rec, bl, function () { var a = $('audio', b); a.src = URL.createObjectURL(bl); a.hidden = false; $('.epp-rec-t', b).textContent = 'Saved'; }); };
    mr.start(); $('[data-act=rec-start]', b).hidden = true; $('[data-act=rec-stop]', b).hidden = false; $('.epp-rec-t', b).textContent = 'Recording...';
  }).catch(function () { alert('Please allow the microphone to record.'); });
}
function recStop(b) { if (mr && mr.state !== 'inactive') mr.stop(); $('[data-act=rec-start]', b).hidden = false; $('[data-act=rec-stop]', b).hidden = true; }

/* ---------- unit content ---------- */
function getUnit(n, cb) {
  if (U[n]) return setTimeout(function () { cb(U[n]); }, 0);
  api('unit?type=' + C.type + '&n=' + n + '&track=' + (S.profile.track || 'a1')).then(function (j) { return { j: j }; }, function () { return { err: 1 }; }).then(function (r) {
    if (r.err) return cb(null, false, true);
    if (r.j.ok) { U[n] = r.j.unit; cb(r.j.unit); } else cb(null, r.j.locked);
  });
}
var LIB = null;
function getLib(cb) {
  if (LIB) return setTimeout(function () { cb(LIB); }, 0);
  if (!hasCode()) { LIB = M.library; return setTimeout(function () { cb(LIB); }, 0); }
  api('library').then(function (j) { LIB = j.ok ? j.library : M.library; return LIB; }, function () { LIB = M.library; return LIB; }).then(function (l) { cb(l); });
}

/* ---------- shared pieces ---------- */
function ring(pct, label, sub) {
  var r = 52, c = 2 * Math.PI * r, o = c * (1 - Math.min(1, pct));
  return '<div class="epp-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + r + '" class="bg"/><circle cx="60" cy="60" r="' + r + '" class="fg" stroke-dasharray="' + c + '" stroke-dashoffset="' + o + '" transform="rotate(-90 60 60)"/></svg><div class="epp-ring-t"><b>' + esc(label) + '</b><span>' + esc(sub) + '</span></div></div>';
}
function bind(path, ph, tag, rows) {
  var v = getp(S, path) || '';
  if (tag === 'ta') return '<textarea data-bind="' + path + '" rows="' + (rows || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v) + '</textarea>';
  return '<input data-bind="' + path + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">';
}
function scale(path, max) {
  var v = +getp(S, path) || 0, h = '<div class="epp-scale">';
  for (var i = 1; i <= (max || 5); i++) h += '<button type="button" class="' + (v === i ? 'on' : '') + '" data-act="scale" data-path="' + path + '" data-v="' + i + '">' + i + '</button>';
  return h + '</div>';
}
function lockCard(what) {
  var wa = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent('Assalam o Alaikum, I would like the access code for the ' + (KIDS ? 'Kids' : 'Adults') + ' English Planner.');
  return slot('lock') + '<div class="epp-card epp-lock"><h3>This Part Is Locked</h3><p>' + esc(what || 'The rest of the planner') + ' opens with your access code. The first week is free to try, so you can see how the planner works.</p><div class="epp-row"><a class="epp-btn" href="' + wa + '" target="_blank" rel="noopener">Get Access Code On WhatsApp</a><button class="epp-btn alt" data-act="go" data-to="code">I Have A Code</button></div></div>';
}
var UIUR = { 'Home': 'ہوم', 'Today': 'آج', 'Words': 'الفاظ', 'Months': 'مہینے', 'More': 'مزید', 'My Words': 'میرے الفاظ', 'Goals': 'اہداف', 'My Goals': 'میرے اہداف', 'Library': 'لائبریری', 'My Voice': 'میری آواز', 'Where I Am Now': 'میں اس وقت کہاں ہوں', 'Word Baseline': 'الفاظ کا ابتدائی جائزہ', 'Vocabulary Baseline': 'الفاظ کا ابتدائی جائزہ', 'My Commitment': 'میرا عہد', 'My Promise': 'میرا وعدہ', 'Sticker Book': 'اسٹیکر بک', 'Parent Guide': 'والدین کے لیے رہنمائی', 'For Parents': 'والدین کے لیے', 'Access Code': 'رسائی کوڈ', 'My Certificate': 'میری سند', 'Certificate': 'سند', 'Adventures': 'مہینے', 'Journey Map': 'سفر کا نقشہ', 'My Details': 'میری معلومات', 'Help': 'مدد' };
function uiur(t) { return UIUR[t] ? '<span class="epp-ur epp-uiur">' + UIUR[t] + '</span>' : ''; }
var COLW = { red: ['#ff6b6b', '#fff'], blue: ['#5aa9ff', '#fff'], green: ['#4cc38a', '#fff'], yellow: ['#ffd84d', '#4a3b00'], orange: ['#ffa54d', '#fff'], pink: ['#ff9ec4', '#fff'], black: ['#3a3a3a', '#fff'], white: ['#ffffff', '#4a2f55'], brown: ['#a9744f', '#fff'], purple: ['#a77bf0', '#fff'] };
function wstyle(w) { var c = COLW[String(w).toLowerCase()]; return c ? ' style="background:' + c[0] + ';color:' + c[1] + (c[0] === '#ffffff' ? ';box-shadow:inset 0 0 0 2px #e6dcea' : '') + '"' : ''; }
function pic(w) { var u = (M.pics || {})[String(w).toLowerCase()]; return u ? '<img class="epp-wpic" src="' + esc(u) + '" alt="' + esc(w) + '" loading="lazy">' : ''; }
var SAY = {
  setup: ['Hi! Tell me your name and let us start.', 'ہیلو! اپنا نام بتائیں اور شروع کریں۔', 'wave'],
  home: ["Hello! Ready for today's adventure?", 'ہیلو! آج کی مہم کے لیے تیار ہیں؟', 'happy'],
  word: ['Today we learn new words. Tap each one to hear it!', 'آج ہم نئے الفاظ سیکھیں گے۔ سننے کے لیے ہر لفظ دبائیں!', 'happy'],
  listen: ['Open your ears and listen carefully.', 'کان کھول کر غور سے سنیں۔', 'think'],
  speak: ['Your turn to speak. Say it loud and clear!', 'اب آپ کی باری۔ بلند اور صاف بولیں!', 'wow'],
  read: ['Let us read together, word by word.', 'آئیں مل کر ایک ایک لفظ پڑھیں۔', 'smile'],
  write: ['Time to draw and write. Take your time.', 'لکھنے اور تصویر بنانے کا وقت۔ آرام سے کریں۔', 'think'],
  play: ['Play time! Games help us remember.', 'کھیل کا وقت! کھیل سے الفاظ یاد رہتے ہیں۔', 'wow'],
  free: ['You choose today. What will you do?', 'آج آپ کی مرضی۔ کیا کریں گے؟', 'happy'],
  catch: ['No worries. Let us finish what we missed.', 'کوئی بات نہیں۔ جو رہ گیا وہ مکمل کریں۔', 'smile'],
  show: ['Show off your stickers. You did great!', 'اپنے اسٹیکر دکھائیں۔ آپ نے بہت اچھا کیا!', 'wave'],
  lock: ['Want to see more? Ask for your access code.', 'مزید دیکھنا چاہتے ہیں؟ رسائی کوڈ لیں۔', 'happy'],
  sticker: ['New sticker! Well done!', 'نیا اسٹیکر! شاباش!', 'wow'],
  cert: ['You did it! I am so proud of you.', 'آپ نے کر دکھایا! مجھے آپ پر فخر ہے۔', 'happy'],
  pguide: ['Hello parents! Sit with your child and have fun.', 'والدین، بچے کے ساتھ بیٹھیں اور لطف اٹھائیں۔', 'wave']
};
function charHtml(slot) {
  var v = (M.chars || {})[slot]; if (!KIDS || !v || v === 'none') return '';
  if (v.indexOf('http') === 0) return '<img class="epp-char-img" src="' + esc(v) + '" alt="" loading="lazy">';
  return window.EPPChars ? window.EPPChars.svg(v, (SAY[slot] || [])[2]) : '';
}
var KINDL = { game: 'Game', listen: 'Listening Source', words: 'Word Source', read: 'Reading Source', video: 'Video', other: 'Link' };
function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : '#'; }
function linksHtml(list, title) {
  if (!list || !list.length) return '';
  return '<div class="epp-card epp-links"><h3>' + esc(title || 'Helpful Links') + '</h3>' + list.map(function (l) { return '<a class="epp-link k-' + esc(l.kind || 'other') + '" href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener noreferrer"><small>' + esc(KINDL[l.kind] || 'Link') + '</small><b>' + esc(l.title || 'Open') + '</b></a>'; }).join('') + '</div>';
}
function extrasHtml(dd) {
  var h = '';
  if (dd.image && /^https?:/i.test(dd.image)) h += '<div class="epp-card epp-xpic"><img src="' + esc(dd.image) + '" alt="" loading="lazy"></div>';
  if (dd.audio && /^https?:/i.test(dd.audio)) h += '<div class="epp-card"><h3>Listen</h3><audio controls preload="none" src="' + esc(dd.audio) + '" style="width:100%"></audio></div>';
  h += linksHtml(dd.links);
  if (dd.note) h += '<div class="epp-card epp-tipbox"><b>Note</b><p>' + esc(dd.note) + '</p></div>';
  return h;
}
function resourcesHtml() {
  var r = M.resources || []; if (!r.length) return '';
  var g = {}; r.forEach(function (l) { (g[l.kind || 'other'] = g[l.kind || 'other'] || []).push(l); });
  return Object.keys(g).map(function (k) { return linksHtml(g[k], (KINDL[k] || 'Links') + 's'); }).join('');
}
function plannedDate(n) { if (!S.profile.start) return ''; var d = new Date(S.profile.start + 'T00:00:00'); d.setDate(d.getDate() + n - 1); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
var SPK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
var curDay = null;
function readTask() {
  if (!curDay) return; var d = curDay.dd, it = [], t = SAY[d.type] || [];
  it.push({ t: t[0], lang: 'en', key: 'say-' + d.type + '-en' }); it.push({ t: t[1], lang: 'ur', key: 'say-' + d.type + '-ur' });
  it.push({ t: d.task, lang: 'en', key: '' }); if (d.task_ur) it.push({ t: d.task_ur, lang: 'ur', key: '' });
  var b = $('.epp-listen'); if (b) b.classList.add('on'); playItems(it, function () { if (b) b.classList.remove('on'); });
}
function slot(name, noBubble) {
  var c = charHtml(name); if (!c) return '';
  var t = SAY[name] || [];
  return '<div class="epp-says" data-act="sayslot" data-slot="' + name + '" role="button" tabindex="0" aria-label="Tap to hear"><div class="epp-char">' + c + '</div>' + (noBubble ? '' : '<div class="epp-bubble"><b>' + esc(t[0] || '') + '</b><span class="epp-ur">' + esc(t[1] || '') + '</span></div>') + '</div>';
}
function urp(t) { return t ? '<p class="epp-ur">' + esc(t) + '</p>' : ''; }
function head(title, back, sub) { return '<div class="epp-head">' + (back ? '<button class="epp-back" data-act="go" data-to="' + back + '" aria-label="Back">&lsaquo;</button>' : '') + '<div><h2>' + esc(title) + '</h2>' + (UIUR[title] ? '<p class="epp-ur">' + UIUR[title] + '</p>' : '') + (sub ? '<p class="epp-muted">' + esc(sub) + '</p>' : '') + '</div></div>'; }

/* ---------- views ---------- */
var V = {};
V.setup = function () {
  var t = KIDS ? 'Welcome, Young Learner' : "Let's Begin Your Journey";
  var h = '<div class="epp-card epp-hero">' + (KIDS && charHtml('setup') ? '<div class="epp-char big">' + charHtml('setup') + '</div>' : '<div class="epp-logo">EP</div>') + '<h1>' + esc(M.title) + '</h1><p>' + (KIDS ? 'Six months of small English adventures. Do a little every day, collect a sticker, and watch your adventure map fill up.' : 'Six months. One page a day. Fill it in, see your progress grow, and keep it on your phone like an app.') + '</p></div>';
  h += '<div class="epp-card"><h3>' + t + '</h3><label>' + (KIDS ? 'Your Name' : 'Your Name / آپ کا نام') + '</label><input id="s-name" placeholder="Write your name" value="' + esc(S.profile.name || '') + '"><label>Journey Start Date</label><input id="s-start" type="date" value="' + esc(S.profile.start || today()) + '">';
  if (KIDS) h += '<label>Your Level</label><div class="epp-seg">' + M.tracks.map(function (t) { return '<button type="button" class="' + ((S.profile.track || 'a1') === t.k ? 'on' : '') + '" data-act="track" data-v="' + t.k + '"><b>' + t.name + '</b><span>' + t.ages + '</span></button>'; }).join('') + '</div><p class="epp-muted">A grown-up can help choose. Pre A1 is for the youngest learners: a parent sits with the child and does each task together.</p><label>Pick Your Colour</label>' + colors();
  else h += '<label>Minutes I Will Practise Each Day</label><input id="s-mins" type="number" min="5" max="120" value="' + esc(S.profile.mins || 20) + '">';
  h += '<button class="epp-btn big" data-act="setup">Start My Journey</button></div>';
  return h;
};
function colors() { var cs = KIDS ? ['#ffb3cf', '#a9ecd4', '#b9d8ff', '#d6c6ff', '#ffd0ae'] : ['#682872', '#bc3265', '#1f8a70', '#2e6fd6', '#e08a00']; return '<div class="epp-colors">' + cs.map(function (c) { return '<button type="button" style="background:' + c + '" class="' + (S.profile.color === c ? 'on' : '') + '" data-act="color" data-v="' + c + '" aria-label="Colour"></button>'; }).join('') + '</div>'; }

V.pledge = function () {
  var p = S.pledge || {};
  if (KIDS) return head('My Promise', 'home') + '<div class="epp-card"><p>I promise to practise English a little every day. It is okay to make mistakes. Mistakes help me learn.</p><label>Type Your Name To Sign</label><input data-bind="pledge.sign" value="' + esc(p.sign || '') + '"><button class="epp-btn big" data-act="sign">I Promise</button>' + (p.date ? '<p class="epp-ok">Signed on ' + fmt(p.date) + '</p>' : '') + '</div>';
  return head('My Commitment', 'home', 'This contract is between you and your future fluent self.') + '<div class="epp-card"><p>I, <b>' + esc(S.profile.name || '____') + '</b>, commit to practising English daily for <b>' + esc(S.profile.mins || 20) + '</b> minutes, for six months.</p><label>Type Your Name To Sign</label><input data-bind="pledge.sign" value="' + esc(p.sign || '') + '"><button class="epp-btn big" data-act="sign">Seal My Commitment</button>' + (p.date ? '<p class="epp-ok">Commitment sealed on ' + fmt(p.date) + '. Your journey begins.</p>' : '') + '</div>';
};

V.home = function () {
  var st = stats(), n = st.cur, u = unitOf(n), name = esc(S.profile.name || '');
  var h = '<div class="epp-card epp-top"><div><p class="epp-muted">' + (KIDS ? 'Hello' : 'Welcome back') + '</p><h2>' + name + '</h2><p class="epp-muted">' + (st.complete ? 'Journey complete' : M.unit_word + ' ' + u + ': ' + esc(M.unit_names[u - 1])) + '</p></div>' + ring(st.done / TOTAL, st.done + '/' + TOTAL, 'Days Done') + '</div>';
  h += slot('home');
  h += '<div class="epp-stats"><div><b>' + st.streak + '</b><span>Day Streak</span></div><div><b>' + st.mins + '</b><span>Minutes</span></div><div><b>' + st.words + '</b><span>Words</span></div><div><b>' + st.mood + '</b><span>Avg Feeling</span></div></div>';
  if (!st.complete) {
    var open = isOpen(n);
    h += '<div class="epp-card epp-today"><p class="epp-tag">Day ' + n + ' Of ' + TOTAL + '</p><h3>' + esc(dtype(dayType(n)).en) + '</h3><p id="epp-todaytask" class="epp-muted">' + (open ? 'Open to see today\'s task.' : 'This day is locked.') + '</p><button class="epp-btn big" data-act="go" data-to="day/' + n + '">' + (open ? (S.days[n] && (S.days[n].mins || S.days[n].note) ? 'Continue Today' : "Start Today's Page") : 'Unlock To Continue') + '</button></div>';
  } else h += '<div class="epp-card epp-today"><h3>You Finished The Whole Journey</h3><button class="epp-btn big" data-act="go" data-to="cert">Open My Certificate</button></div>';
  h += heat();
  h += '<div class="epp-grid">' + tile('units', M.unit_word + 's', 'The full plan') + tile('words', 'My Words', allWords().length + ' saved') + tile(KIDS ? 'stickers' : 'assess', KIDS ? 'Sticker Book' : 'Where I Am Now', KIDS ? st.done + ' stickers' : 'Can-do check') + tile(KIDS ? 'pledge' : 'goals', KIDS ? 'My Promise' : 'Goals', KIDS ? '' : 'SMART goals') + (KIDS ? tile('voice', 'My Voice', 'Record and listen') : tile('voice', 'My Voice', 'Start and finish')) + (KIDS ? (S.profile.track === 'pre' ? tile('pguide', 'Parent Guide', 'How to use it together') : '') + tile('more', 'For Parents', 'Backup and help') : tile('lib', 'Library', 'Grammar and sounds')) + (KIDS ? '' : tile('base', 'Word Baseline', '40 words') + tile('index', 'Master Index', 'All my words A to Z') + tile('puzzles', 'Games And Puzzles', 'Word search') + tile('notes', 'Notes', 'Free page') + tile('more', 'More', 'Backup and help')) + '</div>';
  if (!st.complete && isOpen(n)) setTimeout(function () { getUnit(u, function (un) { var tt = $('#epp-todaytask'); if (un && tt) tt.textContent = un.days[dayIn(n) - 1].task; }); }, 0);
  if (installEv) h += '<button class="epp-btn alt wide" data-act="install">Install This Planner On My Phone</button>';
  else h += '<p class="epp-muted epp-center">On iPhone: tap Share, then Add To Home Screen. On Android: open the browser menu, then Install App.</p>';
  if (!hasCode()) h += lockCard('Months 2 to ' + NU);
  return h;
};
function tile(to, t, s) { return '<button class="epp-tile" data-act="go" data-to="' + to + '"><b>' + esc(t) + '</b>' + uiur(t) + '<span>' + esc(s) + '</span></button>'; }
function heat() {
  var h = '<div class="epp-card"><h3>Journey Map</h3><div class="epp-heat">';
  for (var i = 1; i <= TOTAL; i++) { var d = S.days[i] || {}; h += '<i class="' + (d.done ? 'd' : '') + (isOpen(i) ? '' : ' l') + '" title="Day ' + i + '" data-act="go" data-to="day/' + i + '"></i>'; if (i % UD === 0 && i < TOTAL) h += '<br>'; }
  return h + '</div><p class="epp-muted">Each square is one day. Filled squares are days you finished.</p></div>';
}
var typeCache = {};
function dayType(n) { var d = typeCache[n]; if (d) return d; var k = dayIn(n); var tk; if (KIDS) tk = k === 29 ? 'catch' : k === 30 ? 'show' : ['word', 'listen', 'speak', 'read', 'write', 'play', 'free'][(k - 1) % 7]; else tk = k === 29 ? 'catch' : k === 30 ? 'lock' : ['vocab', 'listen', 'speak', 'read', 'write', 'grammar', 'free'][(k - 1) % 7]; return (typeCache[n] = tk); }

V.units = function () {
  var h = head(M.unit_word + 's', 'home', 'Your whole journey');
  for (var i = 1; i <= NU; i++) {
    var dn = 0; for (var d = 1; d <= UD; d++) if (S.days[gnum(i, d)] && S.days[gnum(i, d)].done) dn++;
    h += '<button class="epp-card epp-unit" data-act="go" data-to="unit/' + i + '"><div><p class="epp-tag">' + M.unit_word + ' ' + i + '</p><h3>' + esc(M.unit_names[i - 1]) + '</h3><p class="epp-muted">' + esc(M.unit_ur[i - 1]) + '</p></div>' + ring(dn / UD, dn + '/' + UD, i > 1 && !hasCode() ? 'Locked' : 'Done') + '</button>';
  }
  return h;
};

V.unit = function (u) {
  var el = '<div id="unit-body"><p class="epp-muted">Loading...</p></div>';
  getUnit(u, function (un, locked, off) {
    var b = $('#unit-body'); if (!b) return;
    if (!un) { b.innerHTML = locked ? lockCard(M.unit_word + ' ' + u) : '<p>This ' + M.unit_word.toLowerCase() + ' could not load. Please check your internet and try again.</p>'; return; }
    b.innerHTML = unitHtml(un); recInit();
  });
  return head(M.unit_word + ' ' + u + ': ' + M.unit_names[u - 1], 'units', M.unit_ur[u - 1]) + el;
};
function unitHtml(un) {
  var u = un.n, k = 'unit.' + u, h = '';
  h += '<div class="epp-card"><p class="epp-tag">' + (KIDS ? 'Month Mission' : 'Mission Of The Month') + '</p><h3>' + esc(un.mission) + '</h3>' + urp(un.mission_ur);
  if (!KIDS) {
    h += '<label>Choose Your Tier</label><div class="epp-seg v">';
    ['A', 'B', 'C'].forEach(function (t, i) { h += '<button type="button" class="' + ((getp(S, k + '.tier') || 'B') === t ? 'on' : '') + '" data-act="tier" data-u="' + u + '" data-v="' + t + '"><b>Tier ' + t + '</b><span>' + esc(un.tiers[i]) + '</span><span class="epp-ur">' + esc((un.tiers_ur || [])[i] || '') + '</span><em>' + ['Gentle Start', 'Recommended', 'Stretch'][i] + '</em></button>'; });
    h += '</div><label>Why This Matters To Me</label>' + bind(k + '.why', '', 'ta', 2) + '<label>My Reward When I Finish</label>' + bind(k + '.reward', 'Suggestion: ' + un.reward) + urp(un.reward_ur);
  }
  h += '</div>';
  h += linksHtml(un.links, 'Links For This ' + M.unit_word);
  h += '<div class="epp-card"><h3>' + (KIDS ? 'My Steps This Month' : 'This Month\'s Four Steps') + '</h3>' + un.steps.map(function (s, i) { return '<label class="epp-chk"><input type="checkbox" data-bind="' + k + '.step' + i + '"' + (getp(S, k + '.step' + i) ? ' checked' : '') + '> <span>' + (KIDS ? 'Weeks ' + (2 * i + 1) + ' and ' + (2 * i + 2) : 'Week ' + (i + 1)) + ': ' + esc(s) + (un.steps_ur ? '<br><span class="epp-ur">' + esc(un.steps_ur[i]) + '</span>' : '') + '</span></label>'; }).join('') + '</div>';
  if (KIDS) {
    h += '<div class="epp-card"><h3>My Ten Words</h3><p class="epp-muted">Themes: ' + un.themes.map(esc).join(' and ') + (un.themes_ur ? ' (' + un.themes_ur.map(esc).join(' اور ') + ')' : '') + '. Tap a word to hear it. Tick the words you can say without help.</p><div class="epp-chips">' + un.words.map(function (w) { return '<span class="epp-chip' + ((M.pics || {})[w] ? ' wp' : '') + '">' + pic(w) + '<button type="button" data-act="say" data-w="' + esc(w) + '"' + wstyle(w) + '>' + esc(w) + '</button><small class="epp-ur">' + esc((un.wur || {})[w] || '') + '</small><input type="checkbox" aria-label="I can say ' + esc(w) + '" data-bind="' + k + '.kw.' + esc(w) + '"' + (getp(S, k + '.kw.' + w) ? ' checked' : '') + '></span>'; }).join('') + '</div>' + un.frames.map(function (f) { return '<p class="epp-ok">Sentence pattern: <b>' + esc(f) + '</b></p>'; }).join('') + '</div>';
  } else {
    h += '<div class="epp-card"><h3>My 3 Target Words</h3><p class="epp-muted">Three words you will use out loud every week this month.</p>' + [1, 2, 3].map(function (i) { return bind(k + '.tw' + i, i + '.'); }).join('') + '</div>';
    h += '<div class="epp-card"><h3>Habit Tracker</h3><p class="epp-muted">Name your own habits, then tick a box for each day you keep them.</p>' + [1, 2, 3].map(function (hi) {
      var row = '<div class="epp-habit">' + bind(k + '.h' + hi + 'n', 'My habit ' + hi); row += '<div class="epp-boxes">'; for (var d = 1; d <= 30; d++) row += '<label><input type="checkbox" data-bind="' + k + '.h' + hi + 'd' + d + '"' + (getp(S, k + '.h' + hi + 'd' + d) ? ' checked' : '') + '><i>' + d + '</i></label>'; return row + '</div></div>'; }).join('') + '</div>';
  }
  h += '<div class="epp-card"><h3>' + (KIDS ? 'The Days' : 'The 30 Days') + '</h3><div class="epp-days">';
  un.days.forEach(function (d) { var n = gnum(u, d.n), s = S.days[n] || {}; h += '<button data-t="' + d.type + '" class="epp-daybtn ' + (s.done ? 'done' : '') + (isOpen(n) ? '' : ' lk') + '" data-act="go" data-to="day/' + n + '"><b>' + d.n + '</b><span>' + esc(dtype(d.type).en.replace(' Day', '')) + '</span></button>'; });
  h += '</div></div>';
  if (!KIDS) {
    [un.lessonA, un.lessonB].forEach(function (L, li) {
      h += '<div class="epp-card"><p class="epp-tag">Lesson ' + (li ? 'B: Speaking And Sound' : 'A: Grammar') + '</p><h3>' + esc(L.title) + '</h3><p class="epp-ur">' + esc(L.ur) + '</p><p>' + esc(L.intro) + '</p>' + urp(L.intro_ur);
      (L.rules || L.points).forEach(function (r, i) { h += '<div class="epp-rule"><b>' + (i + 1) + '. ' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div>'; });
      if (L.mistake) h += '<div class="epp-mistake"><b>The Mistake Urdu Speakers Make</b><p class="x">' + esc(L.mistake[0]) + '</p><p class="v">' + esc(L.mistake[1]) + '</p></div>';
      if (L.pairs) h += '<div class="epp-rule"><b>Pairs To Say Five Times Each</b><p>' + L.pairs.map(esc).join('<br>') + '</p></div><div class="epp-read"><p>' + esc(L.line) + '</p><button class="epp-btn alt" data-act="say" data-w="' + esc(L.line) + '" data-slow="1">Hear It Slowly</button></div>' + recBox('l' + u + 'b', 'Record Yourself Reading This Aloud');
      if (L.practice) h += '<b>Now You Practise</b>' + L.practice.map(function (p, i) { return '<label>' + (i + 1) + '. ' + esc(p) + '</label>' + bind(k + '.la' + i, '', 'ta', 3); }).join('');
      h += '</div>';
    });
    h += '<div class="epp-card"><h3>Month ' + u + ' Review</h3><div class="epp-two"><div><label>Days Done</label><b class="epp-big">' + Object.keys(S.days).filter(function (n) { return unitOf(+n) === u && S.days[n].done; }).length + '/30</b></div><div><label>New Words</label><b class="epp-big">' + allWords().filter(function (w) { return unitOf(w.n) === u; }).length + '</b></div></div><label>Rate Yourself: 1 To 5</label>' + ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Confidence'].map(function (s) { return '<div class="epp-rate"><span>' + s + '</span>' + scale(k + '.r' + s, 5) + '</div>'; }).join('') + '<label>What Worked</label>' + bind(k + '.worked', '', 'ta', 2) + '<label>What Did Not Work</label>' + bind(k + '.notwork', '', 'ta', 2) + '<label>Reward I Claimed</label>' + bind(k + '.claimed') + (u < NU ? '<label>One Thing I Will Carry Forward</label>' + bind(k + '.carry') + '<label>One Thing I Will Drop</label>' + bind(k + '.drop') : '') + (u % 2 === 0 ? recBox('chk' + u, 'Voice Checkpoint: Record The Starting Passage Again') : '') + '</div>';
  }
  return h;
}

V.day = function (n) {
  n = +n; if (n < 1 || n > TOTAL) return V.home();
  var u = unitOf(n);
  var h = '<div id="day-body"><p class="epp-muted">Loading...</p></div>';
  if (!isOpen(n)) { return head('Day ' + n, 'unit/' + u) + lockCard('Day ' + n); }
  getUnit(u, function (un, locked) {
    var b = $('#day-body'); if (!b) return;
    if (!un) { b.innerHTML = locked ? lockCard('Day ' + n) : '<p>This page could not load. Please check your internet.</p>'; return; }
    b.innerHTML = dayHtml(un, n); recInit(); if (KIDS && S.profile.autoread) setTimeout(readTask, 400);
    var tt = $('#epp-todaytask'); if (tt) tt.textContent = un.days[dayIn(n) - 1].task;
  });
  return head('Day ' + n + ' Of ' + TOTAL, 'unit/' + u, M.unit_word + ' ' + u + ': ' + M.unit_names[u - 1]) + h;
};
function dueWords(n) {
  var offs = [1, 3, 7, 14, 30], out = [];
  offs.forEach(function (o) { var d = S.days[n - o]; if (d) wl(d).forEach(function (w, i) { if (w && w.w) out.push({ w: w.w, m: w.m, o: o, k: (n - o) + '.' + i }); }); });
  return out;
}
function dayHtml(un, n) {
  var dd = un.days[dayIn(n) - 1], t = dtype(dd.type), k = 'days.' + n, h = '', d = S.days[n] || {};
  if (KIDS) { curDay = { dd: dd }; h += slot(dd.type); }
  h += '<div class="epp-card epp-task" data-t="' + dd.type + '"><p class="epp-tag" data-t="' + dd.type + '">' + (plannedDate(n) ? esc(plannedDate(n)) + ' &middot; ' : '') + esc(t.en) + (t.ur ? ' &middot; <span class="epp-ur">' + esc(t.ur) + '</span>' : '') + '</p><h3>' + (KIDS ? 'Today\'s Adventure' : 'Today\'s Task') + '</h3>' + (KIDS ? '<button type="button" class="epp-listen" data-act="readtask">' + SPK + '<span>Listen To Today\'s Task</span><small class="epp-ur">آج کا کام سنیں</small></button>' : '') + '<p>' + esc(dd.task) + '</p>' + urp(dd.task_ur) + '</div>' + extrasHtml(dd);
  if (KIDS) {
    h += '<div class="epp-card"><h3>Today\'s Words</h3><div class="epp-chips">' + (dd.words || un.words).map(function (w) { return '<span class="epp-chip' + ((M.pics || {})[w] ? ' wp' : '') + '">' + pic(w) + '<button type="button" data-act="say" data-w="' + esc(w) + '"' + wstyle(w) + '>' + esc(w) + '</button><small class="epp-ur">' + esc((un.wur || {})[w] || '') + '</small></span>'; }).join('') + '</div><p class="epp-muted">Tap a word to hear it.</p></div>';
    if (dd.type === 'speak' || dd.type === 'show') h += recBox('d' + n, 'Record Your Voice');
    h += '<div class="epp-card"><label>How Did It Feel?</label>' + faces(k + '.mood') + '<label>Minutes I Practised</label><input type="number" min="0" max="120" data-bind="' + k + '.mins" value="' + esc(d.mins || '') + '"><label>One Thing I Did Well Today</label>' + bind(k + '.win', '') + '</div>';
    if (dd.guide) h += '<div class="epp-card epp-tipbox"><b>Parent Guide</b><ol>' + dd.guide.map(function (g, gi) { return '<li>' + esc(g) + ((dd.guide_ur || [])[gi] ? '<br><span class="epp-ur">' + esc(dd.guide_ur[gi]) + '</span>' : '') + '</li>'; }).join('') + '</ol></div>';
    else h += '<div class="epp-card epp-tipbox"><b>Tip For Parents</b><p>' + esc(dd.tip || '') + '</p>' + urp(dd.tip_ur) + '</div>';
  } else if (dd.type === 'catch' || dd.type === 'lock') {
    if (dd.type === 'catch') h += '<div class="epp-card"><label>Pages I Did Not Finish</label>' + bind(k + '.skipped', 'Day numbers', 'ta', 2) + '<label>Words That Still Will Not Stick</label>' + bind(k + '.stuck', 'Write them here', 'ta', 3) + '<label>What Got In The Way This Month</label>' + bind(k + '.way', '', 'ta', 2) + '</div>';
    else {
      var ws = allWords().filter(function (w) { return unitOf(w.n) === unitOf(n); });
      h += '<div class="epp-card"><label>The 10 Hardest Words Of This Month</label>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return bind(k + '.hw' + i, i + '.'); }).join('') + '<label>Lesson A In My Own Words</label>' + bind(k + '.lessA', '', 'ta', 3) + '<label>Lesson B In My Own Words</label>' + bind(k + '.lessB', '', 'ta', 3) + '<label>Proof: What I Actually Produced</label>' + bind(k + '.proof', '', 'ta', 3) + '<label>Date Completed</label><input type="date" data-bind="' + k + '.compl" value="' + esc(d.compl || '') + '"></div>';
      if (ws.length) h += '<div class="epp-card"><h3>Your Words This Month (' + ws.length + ')</h3><p class="epp-muted">Close the planner in your mind. Try to recall each meaning before you open the list.</p><details><summary>Show The List</summary>' + ws.map(function (w) { return '<p><b>' + esc(w.w) + '</b>: ' + esc(w.m || '') + '</p>'; }).join('') + '</details></div>';
    }
    h += moodBlock(k, d);
  } else {
    var due = dueWords(n);
    if (due.length) h += '<div class="epp-card"><h3>Recall From Earlier</h3><p class="epp-muted">The review chain: 1, 3, 7, 14 and 30 days ago. Say the meaning first, then tap to check.</p>' + due.map(function (w) { var ok = getp(S, 'days.' + n + '.rec.' + w.k.replace('.', '_')); return '<div class="epp-recall"><b>' + esc(w.w) + '</b><span class="epp-tag">' + w.o + ' day' + (w.o > 1 ? 's' : '') + ' ago</span><details><summary>Show Meaning</summary><p>' + esc(w.m || 'No meaning saved') + '</p></details><label class="epp-chk"><input type="checkbox" data-bind="days.' + n + '.rec.' + w.k.replace('.', '_') + '"' + (ok ? ' checked' : '') + '> <span>I remembered it</span></label></div>'; }).join('') + '</div>';
    else h += '<div class="epp-card"><h3>Yesterday\'s Recall</h3><label>Write 3 Things From Your Last Page Without Looking Back</label>' + bind(k + '.yrec', '', 'ta', 3) + '</div>';
    h += '<div class="epp-card"><h3>Today\'s Words</h3><p class="epp-muted">Word &middot; meaning &middot; my own sentence</p>';
    for (var i = 0; i < 5; i++) { var w = wl(d)[i] || {}; h += '<div class="epp-wrow"><input data-bind="' + k + '.words.' + i + '.w" placeholder="Word" value="' + esc(w.w || '') + '"><input data-bind="' + k + '.words.' + i + '.m" placeholder="Meaning" value="' + esc(w.m || '') + '"><input data-bind="' + k + '.words.' + i + '.s" placeholder="My own sentence" value="' + esc(w.s || '') + '"><button type="button" class="epp-ico" data-act="say" data-w="' + esc(w.w || '') + '" aria-label="Hear word">&#9654;</button></div>'; }
    h += '</div><div class="epp-card"><label>My Practice Notes</label>' + bind(k + '.note', '', 'ta', 4) + '<label>Say It Out Loud</label><p class="epp-muted">Use today\'s words in three spoken sentences. Tick a box each time you say them without reading.</p><div class="epp-ticks">' + [0, 1, 2].map(function (i) { return '<label><input type="checkbox" data-bind="' + k + '.say.' + i + '"' + ((d.say || [])[i] ? ' checked' : '') + '><i></i></label>'; }).join('') + '</div>' + (dd.type === 'speak' ? recBox('d' + n, 'Record Today\'s Speaking') : '') + '</div>';
    h += moodBlock(k, d);
    if ([7, 14, 21, 28].indexOf(dayIn(n)) >= 0 || dayIn(n) === 28) h += weekReview(un, n);
  }
  var done = d.done;
  h += '<div class="epp-sticky"><button class="epp-btn big ' + (done ? 'alt' : '') + '" data-act="finish" data-n="' + n + '">' + (done ? 'Marked Done. Tap To Undo' : (KIDS ? 'I Did It! Get My Sticker' : 'Mark Today Done')) + '</button></div>';
  return h;
}
function weekReview(un, n) {
  var w = Math.ceil(dayIn(n) / 7), k = 'unit.' + unitOf(n) + '.wk' + w;
  return '<div class="epp-card"><h3>Week ' + w + ' Review</h3><p class="epp-muted">This week\'s step: ' + esc(un.steps[w - 1] || '') + '</p><div class="epp-seg">' + ['Done', 'Partly Done', 'Moved On'].map(function (o) { return '<button type="button" class="' + (getp(S, k + '.st') === o ? 'on' : '') + '" data-act="setv" data-path="' + k + '.st" data-v="' + o + '"><b>' + o + '</b></button>'; }).join('') + '</div><label>Hardest Day And Why</label>' + bind(k + '.hard') + '<label>What I Can Do Now That I Could Not Do Last Week</label>' + bind(k + '.can', '', 'ta', 2) + '<label>One Change For Next Week</label>' + bind(k + '.chg') + '</div>';
}
function moodBlock(k, d) {
  return '<div class="epp-card"><label>Minutes I Practised</label><input type="number" min="0" max="240" data-bind="' + k + '.mins" value="' + esc(d.mins || '') + '"><label>How I Felt Today (1 Hard, 5 Easy)</label>' + scale(k + '.mood', 5) + '<label>One Win From Today</label>' + bind(k + '.win') + '</div>';
}
function faces(path) {
  var v = +getp(S, path) || 0, f = ['Hard', 'Tricky', 'Okay', 'Good', 'Great'], h = '<div class="epp-scale faces">';
  for (var i = 1; i <= 5; i++) h += '<button type="button" class="' + (v === i ? 'on' : '') + '" data-act="scale" data-path="' + path + '" data-v="' + i + '"><b>' + i + '</b><span>' + f[i - 1] + '</span></button>';
  return h + '</div>';
}

V.words = function () {
  var ws = allWords(); var h = head('My Words', 'home', ws.length + ' words saved');
  if (!ws.length) return h + '<div class="epp-card"><p>Words you write on the daily pages are collected here.</p></div>';
  var due = []; var cur = stats().cur; ws.forEach(function (w) { [1, 3, 7, 14, 30].forEach(function (o) { if (cur - w.n === o) due.push(w); }); });
  if (due.length) h += '<div class="epp-card"><h3>Due For Review Today (' + due.length + ')</h3>' + due.map(function (w) { return '<p><b>' + esc(w.w) + '</b> <span class="epp-muted">day ' + w.n + '</span></p>'; }).join('') + '</div>';
  h += '<div class="epp-card"><input id="wsearch" placeholder="Search my words"><div id="wlist">' + ws.map(function (w) { return wordRow(w); }).join('') + '</div></div>';
  return h;
};
function wordRow(w) { return '<div class="epp-wl" data-t="' + esc((w.w + ' ' + w.m).toLowerCase()) + '"><button class="epp-ico" data-act="say" data-w="' + esc(w.w) + '" aria-label="Hear">&#9654;</button><div><b>' + esc(w.w) + '</b> <span class="epp-muted">' + esc(w.m || '') + '</span><p>' + esc(w.s || '') + '</p></div><span class="epp-tag">Day ' + w.n + '</span></div>'; }

V.assess = function (which) {
  which = which || 'start'; var L = M.library.cando, k = 'assess.' + which, tot = 0, h = head(which === 'start' ? 'Where I Am Now' : 'Where I Am Now: Six Months On', 'home', 'Score every statement from 1 (not yet) to 5 (easily, every time). Be honest. This page only works if it is true.');
  h += '<div class="epp-seg"><button class="' + (which === 'start' ? 'on' : '') + '" data-act="go" data-to="assess/start"><b>Starting Point</b></button><button class="' + (which === 'end' ? 'on' : '') + '" data-act="go" data-to="assess/end"><b>Six Months On</b></button></div>';
  L.forEach(function (sec, si) {
    var sub = 0; h += '<div class="epp-card"><h3>' + esc(sec[0]) + '</h3>' + urp((M.library.cando_sec_ur || [])[si]);
    sec[1].forEach(function (q, qi) { var p = k + '.q' + si + qi, v = +getp(S, p) || 0; sub += v; h += '<div class="epp-q"><p>' + esc(q) + '</p>' + urp(((M.library.cando_ur || [])[si] || [])[qi]) + scale(p, 5) + '</div>'; });
    tot += sub; h += '<p class="epp-ok">Section Total: ' + sub + ' / 25</p></div>';
  });
  h += '<div class="epp-card epp-ok"><h3>My Total Today: ' + tot + ' / 100</h3></div>';
  if (which === 'end') h += thenNow();
  return h;
};
function sumA(w) { var t = 0, o = S.assess[w] || {}; Object.keys(o).forEach(function (q) { t += +o[q] || 0; }); return t; }
function kCount() { var c = 0; Object.keys(S.base).forEach(function (k) { if (S.base[k] === 'K') c++; }); return c; }
function thenNow() {
  return '<div class="epp-card"><h3>Then And Now</h3><table class="epp-table"><tr><th></th><th>Day 1</th><th>Day 180</th></tr><tr><td>Can-Do Total (Out Of 100)</td><td>' + sumA('start') + '</td><td>' + sumA('end') + '</td></tr><tr><td>Days Practised</td><td colspan="2">' + stats().done + ' / ' + TOTAL + '</td></tr><tr><td>Total Minutes</td><td colspan="2">' + stats().mins + '</td></tr><tr><td>Words Saved</td><td colspan="2">' + stats().words + '</td></tr></table><label>How I Feel Before Speaking English</label>' + bind('thennow.feel') + '<label>Listen To Your Two Voice Recordings. What Changed?</label>' + bind('thennow.voice', '', 'ta', 3) + '</div>';
}

V.base = function () {
  var ws = M.library.baseline, h = head('Vocabulary Baseline', 'home', 'Tick one for each word: K = I know and use it, S = I sort of know it, N = new to me. Do not look anything up.');
  h += '<div class="epp-card epp-ok"><h3>My K Count: ' + kCount() + ' / 40</h3></div><div class="epp-card">';
  ws.forEach(function (w, i) { var v = S.base[w] || ''; h += '<div class="epp-bw"><b>' + (i + 1) + '. ' + esc(w) + '</b><div class="epp-seg s">' + ['K', 'S', 'N'].map(function (o) { return '<button type="button" class="' + (v === o ? 'on' : '') + '" data-act="setv" data-path="base.' + w + '" data-v="' + o + '">' + o + '</button>'; }).join('') + '</div></div>'; });
  return h + '</div>';
};

V.goals = function () {
  var h = head('My Goals', 'home', 'Specific, measurable, achievable, relevant, time-bound.');
  h += '<div class="epp-card"><h3>My Six-Month Goals</h3>' + [0, 1, 2].map(function (i) { return '<label>Goal ' + (i + 1) + ': Rewritten As A SMART Sentence</label>' + bind('goalsx.g' + i, '', 'ta', 2); }).join('') + '<label>How I Will Measure Each One</label>' + bind('goalsx.measure', '', 'ta', 3) + '</div>';
  h += '<div class="epp-card"><h3>My Six-Month Roadmap</h3>' + ['Months 1 And 2: Foundation', 'Months 3 And 4: Expansion', 'Months 5 And 6: Fluency'].map(function (t, i) { return '<label>' + t + '</label>' + bind('goalsx.road' + i); }).join('') + '<label>The One Thing That Must Be True On Day 180</label>' + bind('goalsx.day180') + '</div>';
  h += '<div class="epp-card"><h3>Milestones</h3>' + [30, 60, 120, 180].map(function (d) { return '<label>Day ' + d + ': Proof I Will Show Myself</label>' + bind('goalsx.m' + d); }).join('') + '</div>';
  h += '<div class="epp-card"><h3>Obstacles And Rewards</h3><label>Three Obstacles I Already Expect</label>' + bind('goalsx.obs', '', 'ta', 3) + '<label>My Plan For A Missed Day</label>' + bind('goalsx.missday', '', 'ta', 2) + '<label>How I Restart After A Missed Week</label>' + bind('goalsx.missweek', '', 'ta', 2) + '<label>Rewards For Day 30, 90 And 180</label>' + bind('goalsx.rew', '', 'ta', 2) + '</div>';
  h += '<div class="epp-card"><h3>How I Learn Best</h3><div class="epp-seg v">' + [['listening', 'By Listening', 'Podcasts on the way, repeat sentences aloud, record yourself weekly.'], ['seeing', 'By Seeing', 'Colour-coded word pages, sticky notes, small pictures beside hard words.'], ['doing', 'By Doing', 'Order and ask in English, teach one word a day, write a three-line diary.']].map(function (o) { return '<button type="button" class="' + (S.style === o[0] ? 'on' : '') + '" data-act="setv" data-path="style" data-v="' + o[0] + '"><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div></div>';
  return h;
};

V.voice = function () {
  var h = head('My Voice', 'home', KIDS ? 'Record yourself and listen back. Your voice gets stronger every week.' : 'Your only evidence of progress you can actually hear.');
  if (KIDS) return h + '<div class="epp-card">' + recBox('start', 'My First Recording') + '<p class="epp-muted">Say: "Hello! My name is ___. I like ___."</p></div><div class="epp-card">' + recBox('end', 'My Last Recording') + '</div>';
  h += '<div class="epp-card"><h3>Read This Aloud</h3><p class="epp-passage">' + esc(M.library.voice_passage) + '</p><button class="epp-btn alt" data-act="say" data-w="' + esc(M.library.voice_passage) + '" data-slow="1">Hear A Model Reading</button></div>';
  h += '<div class="epp-card">' + recBox('start', 'Starting Voice (Day 1)') + '<label>What Did You Notice? Speed, clarity, pauses, difficult words</label>' + bind('voice.notice', '', 'ta', 2) + '<label>Three Sounds I Want To Improve</label>' + bind('voice.sounds') + '</div>';
  h += '<div class="epp-card">' + recBox('chk2', 'Checkpoint: End Of Month 2') + recBox('chk4', 'Checkpoint: End Of Month 4') + recBox('final', 'Final Voice (Month 6)') + '</div>';
  return h;
};

V.stickers = function () {
  var dn = doneList(), h = head('Sticker Book', 'home', dn.length + ' stickers collected'), shapes = ['star', 'sun', 'moon', 'flower', 'cloud', 'drop', 'leaf', 'bolt'], cols = ['#ff9ec4', '#ffcf6b', '#8fb8f5', '#7fd9b5', '#b9a3f5'];
  h += '<div class="epp-card"><div class="epp-stk">';
  for (var i = 1; i <= TOTAL; i++) { var on = S.days[i] && S.days[i].done; h += '<div class="s ' + (on ? 'on' : '') + '">' + (on ? sticker(shapes[i % shapes.length], cols[i % cols.length]) : '<i>' + i + '</i>') + '</div>'; }
  h += '</div></div><div class="epp-card"><h3>Adventure Badges</h3><div class="epp-badges">';
  for (var u = 1; u <= NU; u++) { var c = 0; for (var d = 1; d <= UD; d++) if (S.days[gnum(u, d)] && S.days[gnum(u, d)].done) c++; h += '<div class="b ' + (c >= UD - 1 ? 'on' : '') + '">' + sticker('star', c >= UD - 1 ? '#ffcf6b' : '#e6dde9') + '<span>' + esc(M.unit_names[u - 1]) + '</span></div>'; }
  return h + '</div></div>';
};
function sticker(s, c) {
  var p = { star: '<polygon points="30,4 37,22 56,23 41,35 46,54 30,43 14,54 19,35 4,23 23,22"/>', sun: '<circle cx="30" cy="30" r="13"/><g stroke="' + c + '" stroke-width="4"><path d="M30 4v8M30 48v8M4 30h8M48 30h8M12 12l6 6M42 42l6 6M48 12l-6 6M18 42l-6 6"/></g>', moon: '<path d="M40 8a24 24 0 1 0 12 36A20 20 0 0 1 40 8z"/>', flower: '<circle cx="30" cy="14" r="10"/><circle cx="46" cy="30" r="10"/><circle cx="30" cy="46" r="10"/><circle cx="14" cy="30" r="10"/><circle cx="30" cy="30" r="8" fill="#fff"/>', cloud: '<path d="M16 42a12 12 0 0 1 2-24 16 16 0 0 1 30 4 10 10 0 0 1-2 20z"/>', drop: '<path d="M30 4C18 22 12 30 12 38a18 18 0 0 0 36 0c0-8-6-16-18-34z"/>', leaf: '<path d="M8 52C8 24 24 8 52 8c0 28-16 44-44 44z"/>', bolt: '<path d="M34 4L12 34h14l-4 22 24-32H32z"/>' };
  return '<svg viewBox="0 0 60 60" fill="' + c + '" aria-hidden="true">' + p[s] + '</svg>';
}

V.lib = function () {
  var h = head('Library', 'home', 'Grammar, sounds, phrases and common mistakes') + resourcesHtml(), ph = '<div id="libbody"><p class="epp-muted">Loading...</p></div>';
  if (!hasCode()) return h + '<div class="epp-card"><h3>30 English Activities Challenge</h3><p class="epp-muted">Open every month with the full library.</p></div>' + lockCard('The library');
  getLib(function (L) {
    var b = $('#libbody'); if (!b || !L.ref) return; var x = '';
    x += '<div class="epp-card"><h3>30 English Activities Challenge</h3><p class="epp-muted">Tick each one when you finish it.</p>' + L.challenge.map(function (c, i) { return '<label class="epp-chk"><input type="checkbox" data-bind="chal.c' + i + '"' + (getp(S, 'chal.c' + i) ? ' checked' : '') + '> <span>' + esc(c) + '</span></label>'; }).join('') + '</div>';
    (L.themes || []).forEach(function (sec) { x += '<div class="epp-card"><h3>Vocabulary By Theme: ' + esc(sec[0]) + '</h3>' + sec[1].map(function (r) { return '<details><summary>' + esc(r[0]) + '</summary><p>' + esc(r[1]) + '</p></details>'; }).join('') + '</div>'; });
    if (L.glossary) x += '<div class="epp-card"><h3>Bilingual Glossary</h3><p class="epp-ur">انگریزی اور اردو الفاظ</p>' + L.glossary.map(function (g) { return '<details><summary>' + esc(g[0]) + '</summary>' + g[1].map(function (w) { return '<p><b>' + esc(w[0]) + '</b> <span class="epp-ur">' + esc(w[1]) + '</span></p>'; }).join('') + '</details>'; }).join('') + '</div>';
    L.ref.forEach(function (sec) { x += '<div class="epp-card"><h3>' + esc(sec[0]) + '</h3>' + sec[1].map(function (r) { return '<details><summary>' + esc(r[0]) + '</summary><p>' + esc(r[1]) + '</p></details>'; }).join('') + '</div>'; });
    b.innerHTML = x;
  });
  return h + ph;
};

V.pguide = function () {
  return head('Parent Guide', 'home', 'For Pre A1, ages 3 to 5') + slot('pguide') + M.pre_guide.map(function (g, gi) { var u2 = (M.pre_guide_ur || [])[gi] || []; return '<div class="epp-card epp-tipbox"><h3>' + esc(g[0]) + '</h3><p>' + esc(g[1]) + '</p>' + (u2[0] ? '<h3 class="epp-ur">' + esc(u2[0]) + '</h3>' + urp(u2[1]) : '') + '</div>'; }).join('');
};

V.index = function () {
  var ws = allWords(), h = head('Vocabulary Master Index', 'home', 'Every word you save on the daily pages, in A to Z order');
  if (!ws.length) return h + '<div class="epp-card"><p>Words you write on the daily pages appear here by themselves.</p></div>';
  var g = {}; ws.forEach(function (w) { var k = w.w.charAt(0).toUpperCase(); (g[k] = g[k] || []).push(w); });
  return h + Object.keys(g).sort().map(function (k) { return '<div class="epp-card"><h3>' + esc(k) + '</h3>' + g[k].sort(function (a, b) { return a.w.toLowerCase() < b.w.toLowerCase() ? -1 : 1; }).map(function (w) { return '<p><b>' + esc(w.w) + '</b> <span class="epp-muted">' + esc(w.m || '') + '</span> <span class="epp-tag">Day ' + w.n + '</span></p>'; }).join('') + '</div>'; }).join('');
};
V.notes = function () {
  return head('Notes And Reflections', 'home', 'A free page for anything you want to keep') + '<div class="epp-card"><label>My Notes</label>' + bind('notes.a', '', 'ta', 10) + '<label>What I Am Proud Of</label>' + bind('notes.b', '', 'ta', 4) + '<label>Questions For My Teacher</label>' + bind('notes.c', '', 'ta', 4) + '</div>';
};
var WS = { words: ['LEARN', 'ENGLISH', 'GRAMMAR', 'SPEAK', 'FLUENT', 'LISTEN', 'WRITE', 'READ', 'PRACTICE'], n: 12 }, wsSel = null, wsCache = null;
function wsBuild() {
  if (wsCache) return wsCache; var n = WS.n, seed = 20201, rnd = function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var g = []; for (var r = 0; r < n; r++) { g.push([]); for (var c = 0; c < n; c++) g[r].push(''); }
  var dirs = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]], pl = {};
  WS.words.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (w) {
    for (var t = 0; t < 500; t++) {
      var d = dirs[Math.floor(rnd() * dirs.length)], r0 = Math.floor(rnd() * n), c0 = Math.floor(rnd() * n), r1 = r0 + d[0] * (w.length - 1), c1 = c0 + d[1] * (w.length - 1);
      if (r1 < 0 || r1 >= n || c1 < 0 || c1 >= n) continue; var ok = true;
      for (var i = 0; i < w.length; i++) { var ch = g[r0 + d[0] * i][c0 + d[1] * i]; if (ch && ch !== w[i]) { ok = false; break; } }
      if (!ok) continue; var cells = [];
      for (var j = 0; j < w.length; j++) { g[r0 + d[0] * j][c0 + d[1] * j] = w[j]; cells.push([r0 + d[0] * j, c0 + d[1] * j]); }
      pl[w] = cells; return;
    }
  });
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++) if (!g[r2][c2]) g[r2][c2] = A[Math.floor(rnd() * 26)];
  return (wsCache = { g: g, pl: pl });
}
V.puzzles = function () {
  var b = wsBuild(), f = (S.puzzle && S.puzzle.found) || {}, cellOn = {};
  Object.keys(f).forEach(function (w) { (b.pl[w] || []).forEach(function (c) { cellOn[c[0] + '_' + c[1]] = 1; }); });
  var h = head('Games And Puzzles', 'home', 'Play with the language');
  h += '<div class="epp-card"><h3>Word Search</h3><p class="epp-muted">Tap the first letter of a word, then tap its last letter. Words can run in any straight direction.</p><div class="epp-ws" style="grid-template-columns:repeat(' + WS.n + ',1fr)">';
  b.g.forEach(function (row, r) { row.forEach(function (ch, c) { var k = r + '_' + c; h += '<button type="button" class="' + (cellOn[k] ? 'on' : '') + (wsSel && wsSel[0] === r && wsSel[1] === c ? ' sel' : '') + '" data-act="wscell" data-r="' + r + '" data-c="' + c + '">' + ch + '</button>'; }); });
  h += '</div><p class="epp-words">' + WS.words.map(function (w) { return '<span class="' + (f[w] ? 'ok' : '') + '">' + w + '</span>'; }).join('') + '</p>' + (Object.keys(f).length === WS.words.length ? '<p class="epp-ok">You found every word. Well done!</p>' : '') + '<button class="epp-btn alt" data-act="wsreset">Start Again</button></div>';
  h += '<div class="epp-card"><h3>Five Games For Ten Minutes</h3><p class="epp-muted">Play alone, on paper.</p>' + [['Word Chain', 'Each new word starts with the last letter of the one before.'], ['Twenty Questions', 'Write the yes or no questions you would ask to guess a secret word.'], ['Odd One Out', 'Write four words. Circle the stranger and say why.'], ['Story In Six Words', 'Write three different six-word stories.'], ['Daily Challenge', 'Pick one of the 30 English activities in the Library.']].map(function (g) { return '<div class="epp-rule"><b>' + g[0] + '</b><p>' + g[1] + '</p></div>'; }).join('') + '</div>';
  return h;
};

V.cert = function () {
  var st = stats();
  if (!st.complete) return head('Certificate', 'home') + '<div class="epp-card"><p>Your certificate opens when you have finished all ' + TOTAL + ' days. You have finished ' + st.done + ' so far. Keep going.</p></div>';
  return head('My Certificate', 'home') + slot('cert') + '<div class="epp-cert" id="cert"><div class="in"><p class="epp-tag">Certificate Of Completion</p><p>This certifies that</p><h1>' + esc(S.profile.name || 'Your Name') + '</h1><p>has completed all ' + TOTAL + ' days of the</p><h2>' + esc(M.title) + '</h2><p>Self-completion certificate for the planner journey.<br>' + st.mins + ' minutes practised &middot; ' + st.words + ' words saved</p><p>' + fmt(today()) + '</p><p class="epp-muted">Easy Peasy English &middot; easypeasyeng.net</p></div></div><button class="epp-btn big" onclick="window.print()">Print Or Save As PDF</button>';
};

V.more = function () {
  var h = head(KIDS ? 'For Parents' : 'More', 'home'), pr = S.profile;
  h += resourcesHtml();
  h += '<div class="epp-card"><h3>My Details</h3><label>Name</label><input data-bind="profile.name" value="' + esc(pr.name || '') + '"><label>Start Date</label><input type="date" data-bind="profile.start" value="' + esc(pr.start || '') + '">' + (KIDS ? '<label>Level</label><div class="epp-seg">' + M.tracks.map(function (t) { return '<button type="button" class="' + ((pr.track || 'a1') === t.k ? 'on' : '') + '" data-act="track2" data-v="' + t.k + '"><b>' + t.name + '</b><span>' + t.ages + '</span></button>'; }).join('') + '</div>' : '<label>Daily Minutes</label><input type="number" data-bind="profile.mins" value="' + esc(pr.mins || 20) + '">') + '</div>';
  if (KIDS) h += '<div class="epp-card"><h3>Voice Helper</h3><p class="epp-muted">Children can tap a character, a word, or the Listen button to hear the task. No grown-up needed.</p><label class="epp-chk"><input type="checkbox" data-bind="profile.autoread"' + (pr.autoread ? ' checked' : '') + '> <span>Read each day\'s task aloud automatically</span></label><button class="epp-btn alt" data-act="testvoice">Test The Voice</button><p class="epp-muted">Urdu is spoken when this phone has an Urdu voice, or when a recorded Urdu voice has been added to the planner.</p></div>';
  h += '<div class="epp-card"><h3>Access Code</h3>' + (hasCode() ? '<p class="epp-ok">Active: <code>' + esc(S.code) + '</code></p><p class="epp-muted">Your progress is backed up online with this code. Use the same code on a new phone to bring everything back.</p><button class="epp-btn alt" data-act="backup">Back Up Now</button> <button class="epp-btn alt" data-act="restore">Restore From Backup</button>' : '<p>Enter the code you received to unlock every ' + M.unit_word.toLowerCase() + '.</p><button class="epp-btn" data-act="go" data-to="code">Enter Code</button>') + '</div>';
  h += '<div class="epp-card"><h3>Back Up On This Phone</h3><p class="epp-muted">Save a file with all your progress, or load one.</p><button class="epp-btn alt" data-act="export">Save Backup File</button> <label class="epp-btn alt">Load Backup File<input type="file" accept="application/json" data-act="import" hidden></label></div>';
  h += '<div class="epp-card"><h3>Help</h3><p>Your pages are saved on this phone as you type. Recordings stay on this phone only and are not uploaded.' + (KIDS ? ' A grown-up should sit with younger children and read each task together.' : '') + '</p></div>';
  h += '<div class="epp-card"><h3>Start Again</h3><button class="epp-btn danger" data-act="reset">Erase Everything On This Phone</button></div>';
  return h;
};

V.code = function () {
  return head('Access Code', 'home') + '<div class="epp-card"><p>Enter the code you received after payment.</p><input id="codein" placeholder="EP-XXXXX-XXXXX" autocapitalize="characters" autocomplete="off"><button class="epp-btn big" data-act="verify">Unlock</button><p id="codemsg" class="epp-err">' + esc(lockMsg || '') + '</p></div>' + lockCard('Get a code');
};

/* ---------- router ---------- */
function route() {
  stopVoice();
  var hs = (location.hash || '').replace(/^#/, '') || 'home', p = hs.split('/'), v = p[0];
  if (!S.profile.name && v !== 'setup') { v = 'setup'; }
  var f = V[v] || V.home, html = f(p[1]);
  root.innerHTML = nav(v) + '<div class="epp-main">' + html + '</div>';
  recInit(); window.scrollTo(0, 0);
  var sw = $('#wsearch'); if (sw) sw.addEventListener('input', function () { var q = sw.value.toLowerCase(); $$('.epp-wl').forEach(function (r) { r.style.display = r.dataset.t.indexOf(q) < 0 ? 'none' : ''; }); });
  if (S.profile.color) root.style.setProperty(KIDS ? '--epp-me' : '--epp-a', S.profile.color);
}
function nav(v) {
  if (v === 'setup') return '';
  var items = [['home', 'Home'], ['day/' + stats().cur, 'Today'], ['words', 'Words'], ['units', M.unit_word + 's'], ['more', 'More']];
  return '<nav class="epp-nav">' + items.map(function (i) { var on = i[0].split('/')[0] === v; return '<button class="' + (on ? 'on' : '') + '" data-act="go" data-to="' + i[0] + '">' + i[1] + (UIUR[i[1]] ? '<small class="epp-ur">' + UIUR[i[1]] + '</small>' : '') + '</button>'; }).join('') + '</nav>';
}
function go(to) { if (location.hash === '#' + to) route(); else location.hash = to; }
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
var installEv = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; });
root.addEventListener('input', function (e) {
  var t = e.target; if (!t.dataset || !t.dataset.bind) return;
  if (t.type === 'checkbox') setp(S, t.dataset.bind, t.checked ? 1 : 0); else setp(S, t.dataset.bind, t.value);
  save();
});
root.addEventListener('change', function (e) {
  var t = e.target; if (t.dataset && t.dataset.act === 'import' && t.files[0]) { var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(r.result); if (j && j.days) { var c = S.code; S = j; S.code = c || j.code || ''; save(); alert('Backup loaded.'); go('home'); } else alert('This file is not a planner backup.'); } catch (x) { alert('This file could not be read.'); } }; r.readAsText(t.files[0]); }
});
root.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act]'); if (!b || b.type === 'file') return; var a = b.dataset.act;
  if (a === 'go') return go(b.dataset.to);
  if (a === 'say') return speak(b.dataset.w, !!b.dataset.slow);
  if (a === 'wscell') {
    var rr = +b.dataset.r, cc = +b.dataset.c;
    if (!wsSel) { wsSel = [rr, cc]; return route(); }
    var bd = wsBuild(), dr = rr - wsSel[0], dc = cc - wsSel[1], len = Math.max(Math.abs(dr), Math.abs(dc)) + 1, ok = (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc));
    if (ok) { var sr = Math.sign(dr), sc = Math.sign(dc), str = ''; for (var i = 0; i < len; i++) str += bd.g[wsSel[0] + sr * i][wsSel[1] + sc * i]; var rev = str.split('').reverse().join(''); WS.words.forEach(function (w) { if (w === str || w === rev) { S.puzzle = S.puzzle || { found: {} }; S.puzzle.found[w] = 1; save(); } }); }
    wsSel = null; return route();
  }
  if (a === 'wsreset') { S.puzzle = { found: {} }; wsSel = null; save(); return route(); }
  if (a === 'readtask') { if (b.classList.contains('on')) return stopVoice(); return readTask(); }
  if (a === 'sayslot') { var sn = b.dataset.slot, st = SAY[sn] || []; return playItems([{ t: st[0], lang: 'en', key: 'say-' + sn + '-en' }, { t: st[1], lang: 'ur', key: 'say-' + sn + '-ur' }]); }
  if (a === 'testvoice') return playItems([{ t: 'Hello! I am your English friend. Let us learn together.', lang: 'en', key: '' }, { t: 'ہیلو! میں آپ کا انگریزی کا دوست ہوں۔', lang: 'ur', key: '' }]);
  if (a === 'scale') { var cur = +getp(S, b.dataset.path) === +b.dataset.v; setp(S, b.dataset.path, cur ? 0 : +b.dataset.v); save(); $$('[data-path="' + b.dataset.path + '"]').forEach(function (x) { x.classList.toggle('on', +x.dataset.v === +getp(S, b.dataset.path)); }); return; }
  if (a === 'setv') { setp(S, b.dataset.path, b.dataset.v); save(); $$('[data-path="' + b.dataset.path + '"]').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); return; }
  if (a === 'tier') { setp(S, 'unit.' + b.dataset.u + '.tier', b.dataset.v); save(); $$('[data-act=tier]').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); return; }
  if (a === 'color') { S.profile.color = b.dataset.v; save(); root.style.setProperty(KIDS ? '--epp-me' : '--epp-a', b.dataset.v); $$('.epp-colors button').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'track') { S.profile.track = b.dataset.v; $$('[data-act=track]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'track2') { S.profile.track = b.dataset.v; U = {}; save(); $$('[data-act=track2]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'setup') { var n = $('#s-name').value.trim(); if (!n) { $('#s-name').focus(); return; } S.profile.name = n; S.profile.start = $('#s-start').value || today(); if (!KIDS) S.profile.mins = +($('#s-mins').value) || 20; if (KIDS && !S.profile.track) S.profile.track = 'a1'; save(); return go(S.pledge ? 'home' : 'pledge'); }
  if (a === 'sign') { var sg = (S.pledge && S.pledge.sign || '').trim(); if (!sg) { alert('Please type your name to sign.'); return; } S.pledge.date = today(); save(); return route(); }
  if (a === 'finish') { var n2 = +b.dataset.n, d = D(n2); if (d.done) { d.done = 0; d.dt = ''; } else { d.done = 1; d.dt = today(); if (!d.mins && S.profile.mins && !KIDS) d.mins = S.profile.mins; } save(); if (d.done) { var st = stats(); if (KIDS) { stickerPop(); } return go(st.complete ? 'cert' : (dayIn(n2) === UD ? 'unit/' + unitOf(n2) : 'home')); } return route(); }
  if (a === 'rec-start') return recStart(b.closest('.epp-rec'));
  if (a === 'rec-stop') return recStop(b.closest('.epp-rec'));
  if (a === 'install' && installEv) { installEv.prompt(); installEv = null; return; }
  if (a === 'verify') { var c = ($('#codein').value || '').trim().toUpperCase(); b.disabled = true; fetch(C.rest + 'verify', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-EPP-Dev': DEV }, body: JSON.stringify({ type: C.type, code: c }) }).then(function (r) { return r.json(); }).then(function (j) { b.disabled = false; if (j.ok) { S.code = j.code; U = {}; LIB = null; save(); pull(function () { go('home'); }); } else { lockMsg = j.msg || 'This code is not valid.'; $('#codemsg').textContent = lockMsg; } }).catch(function () { b.disabled = false; $('#codemsg').textContent = 'Could not reach the server. Please check your internet.'; }); return; }
  if (a === 'backup') { push(); alert('Backed up.'); return; }
  if (a === 'restore') { pull(function () { alert('Restored the latest online backup, if one was newer.'); route(); }); return; }
  if (a === 'export') { var bl = new Blob([JSON.stringify(S)], { type: 'application/json' }), l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'english-planner-' + C.type + '-' + today() + '.json'; l.click(); return; }
  if (a === 'reset') { if (confirm('This erases all your pages on this phone. If you have a code and a backup, you can restore it. Continue?')) { localStorage.removeItem(KEY); S = null; load(); go('setup'); } return; }
});
function stickerPop() { var ss = SAY.sticker || []; playItems([{ t: ss[0], lang: 'en', key: 'say-sticker-en' }, { t: ss[1], lang: 'ur', key: 'say-sticker-ur' }]); var d = document.createElement('div'); d.className = 'epp-pop'; d.innerHTML = '<div>' + (charHtml('sticker') ? '<div class="epp-char pop">' + charHtml('sticker') + '</div>' : '') + sticker('star', '#ffcf6b') + '<b>New Sticker!</b></div>'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }

/* ---------- boot ---------- */
load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register(C.sw, { scope: C.swscope }).catch(function () {});
if (S.code) pull(route);
if (!location.hash) location.hash = S.profile.name ? 'home' : 'setup'; else route();
})();
