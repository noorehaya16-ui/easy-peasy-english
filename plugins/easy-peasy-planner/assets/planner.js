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
  if (S) S = fixState(S);
  if (!S) S = { v: 1, profile: {}, days: {}, assess: { start: {}, end: {} }, base: {}, goals: ['', '', ''], smart: ['', '', ''], miles: {}, habits: {}, unit: {}, pledge: null, code: '', updated: 0 };
}
/* Old backups turned empty groups into lists, and lists lose named answers. This turns them back into groups. */
function fixState(s) {
  var LISTS = { books: 1, goals: 1, smart: 1 };
  function walk(o, top) {
    if (Array.isArray(o)) { var r = {}; Object.keys(o).forEach(function (k) { if (o[k] != null) r[k] = o[k]; }); o = r; }
    Object.keys(o).forEach(function (k) { if (top && LISTS[k]) return; if (o[k] === null) { if (!top) delete o[k]; } else if (typeof o[k] === 'object') o[k] = walk(o[k]); });
    return o;
  }
  s = walk(s && typeof s === 'object' ? s : {}, true); if (s.books && !Array.isArray(s.books)) s.books = Object.keys(s.books).map(function (k) { return s.books[k]; });
  ['profile', 'days', 'assess', 'base', 'miles', 'habits', 'unit'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
  return s;
}
/* Two copies become one: "a" wins, "b" only fills what is empty in "a". Finished days are kept from both. */
function mergeState(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) { if (!a.length) return b; if (!a[0] || !a[0].id) return a; var ids = {}; a.forEach(function (x) { ids[x.id] = 1; }); return a.concat(b.filter(function (x) { return x && x.id && !ids[x.id]; })); }
  if (a && b && typeof a === 'object' && typeof b === 'object') { Object.keys(b).forEach(function (k) { a[k] = mergeState(a[k], b[k]); }); return a; }
  return a === undefined || a === null || a === '' || a === 0 ? (b === undefined ? a : b) : a;
}
var saveT, syncT;
function store() { clearTimeout(saveT); saveT = 0; if (!S) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!store.told) { store.told = 1; alert('This phone has no space left, so new pages cannot be saved. Please free some space.'); } } }
function save() {
  S.updated = Date.now(); S.dirty = 1;
  clearTimeout(saveT); saveT = setTimeout(store, 250);
  clearTimeout(syncT); if (S.code) syncT = setTimeout(push, 4000);
}
function api(path, opt) {
  opt = opt || {}; var h = { 'Content-Type': 'application/json' }; if (S.code) h['X-EPP-Code'] = S.code; h['X-EPP-Dev'] = DEV; if (C.key) h['X-EPP-Key'] = C.key;
  return fetch(C.rest + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, credentials: 'omit' }).then(function (r) { return r.json().then(function (j) { j._s = r.status; return j; }); });
}
/* S.syn: this phone has read the online backup of this code. S.at: which backup it knows. Nothing is sent up before the old backup is read. */
function adopt(st, at, dirty) { var code = S.code; S = fixState(st); S.code = code; S.syn = code; S.at = at; S.dirty = dirty ? 1 : 0; S.updated = Date.now(); store(); }
function push() {
  if (!S.code) return Promise.resolve({ ok: false }); if (S.syn !== S.code) return new Promise(function (ok) { pull(function (r) { ok({ ok: !!r }); }); });
  clearTimeout(syncT); var u = S.updated;
  return api('state?type=' + C.type, { method: 'POST', body: { state: S, base: S.at || 0 } }).then(function (j) {
    if (j.conflict && j.state) { adopt(mergeState(S, fixState(j.state)), j.at, true); return push(); }
    if (j.ok) { S.at = j.at; if (S.updated === u) S.dirty = 0; store(); } return j;
  }).catch(function () { return { ok: false }; });
}
/* cb(result): 0 = could not reach the backup, 1 = nothing new, 2 = pages came from the backup. fresh: the code was just entered on this phone. */
function pull(cb, fresh) {
  if (!S.code) return cb && cb(0);
  api('state?type=' + C.type).then(function (j) {
    if (!j.ok) return cb && cb(0); var r = 1;
    if (j.state) {
      var sv = fixState(j.state);
      if (fresh || S.syn !== S.code) { adopt(!fresh && S.updated > j.at * 1000 ? mergeState(S, sv) : mergeState(sv, S), j.at, true); r = 2; }
      else if (j.at > (S.at || 0)) { if (S.dirty) adopt(mergeState(S, sv), j.at, true); else adopt(sv, j.at, false); r = 2; }
    } else { S.syn = S.code; S.at = 0; S.dirty = 1; }
    if (S.dirty) push(); cb && cb(r);
  }).catch(function () { cb && cb(0); });
}
/* only what is still waiting to be saved: a second open tab must not write old pages over new ones */
function flush() { if (saveT) store(); }
window.addEventListener('pagehide', flush);
window.addEventListener('storage', function (e) { if (e.key !== KEY || !e.newValue || saveT || (mr && mr.state === 'recording')) return; load(); if (S) reroute(); });
window.addEventListener('online', function () { if (S.dirty) push(); });
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { flush(); if (S.code && S.dirty) push(); return; }
  if (S.code && S.syn === S.code && !(mr && mr.state === 'recording')) pull(function (r) { if (r === 2) reroute(); });
});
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
  if (KIDS) words = Object.keys(kidWords()).length;
  return { done: dn.length, mins: mins, words: words, streak: streak, mood: mood.length ? (mood.reduce(function (a, b) { return a + b; }, 0) / mood.length).toFixed(1) : '-', cur: cur, complete: dn.length >= TOTAL };
}
/* The page for today: the one finished today, or else the next open one. Finishing a page does not jump to tomorrow. */
function todayN() { var t = today(), l = doneList().filter(function (n) { return S.days[n].dt === t; }); return l.length ? l[l.length - 1] : stats().cur; }
function dayWhen(n) {
  var d = S.days[n] || {}, t = todayN(), f = function (x) { return new Date(x + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  if (d.done) return d.dt ? 'Done On ' + f(d.dt) : 'Done'; return n < t ? '' : f(addDays(today(), n - t));
}
function kidWords() {
  var o = {}; Object.keys(S.unit || {}).forEach(function (u) { var k = (S.unit[u] || {}).kw || {}; Object.keys(k).forEach(function (w) { if (k[w]) o[w.toLowerCase()] = 1; }); });
  Object.keys(S.rev || {}).forEach(function (w) { if (S.rev[w].box >= 1) o[w] = 1; }); return o;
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
function recPut(k, blob, cb) { S.flags = S.flags || {}; S.flags.voice = 1; save(); db(function (d) { if (!d) return cb && cb(); var t = d.transaction('r', 'readwrite'); t.objectStore('r').put(blob, C.type + k); t.oncomplete = function () { cb && cb(); }; }); }
function recGet(k, cb) { db(function (d) { if (!d) return cb(null); var q = d.transaction('r').objectStore('r').get(C.type + k); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }); }
function recDel(k, cb) { db(function (d) { if (!d) return cb && cb(); var t = d.transaction('r', 'readwrite'); t.objectStore('r').delete(C.type + k); t.oncomplete = function () { cb && cb(); }; }); }
function recWipe() { db(function (d) { if (!d) return; var s = d.transaction('r', 'readwrite').objectStore('r'), q = s.getAllKeys(); q.onsuccess = function () { q.result.forEach(function (k) { if (String(k).indexOf(C.type) === 0) s.delete(k); }); }; }); }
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
  return '<div class="epp-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" class="tk"/><circle cx="60" cy="60" r="' + r + '" class="bg"/><circle cx="60" cy="60" r="' + r + '" class="fg" stroke-dasharray="' + c + '" stroke-dashoffset="' + o + '" transform="rotate(-90 60 60)"/></svg><div class="epp-ring-t"><b>' + esc(label) + '</b><span>' + esc(sub) + '</span></div></div>';
}
function bind(path, ph, tag, rows) {
  var v = getp(S, path) || '';
  if (tag === 'ta') return '<textarea data-bind="' + path + '" rows="' + (rows || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v) + '</textarea>' + optHtml(path);
  return '<input data-bind="' + path + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">' + optHtml(path);
}
/* ready answers under every writing box */
var OPT_HEAD = '<p>Tap To Choose, Or Write Your Own <span class="epp-ur">چھو کر چنیں یا خود لکھیں</span></p>';
function optList(path) { return window.EPPOptions ? window.EPPOptions.list(path, KIDS) : null; }
function optOn(v, o) { return o.indexOf('___') < 0 && (v === o || (' ' + v.replace(/\n/g, '  ') + ' ').indexOf(' ' + o + ' ') >= 0); }
function optHtml(path) {
  var L = optList(path); if (!L) return ''; var v = String(getp(S, path) || '');
  return '<div class="epp-opts" role="group" aria-label="Ready answers">' + OPT_HEAD + L.map(function (o, i) { var on = optOn(v, o); return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="opt" data-path="' + path + '" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>';
}
function optSync(f) {
  var bx = f.dataset.bind && root.querySelector('.epp-opts [data-act=opt][data-path="' + f.dataset.bind + '"]'); if (!bx) return; var L = optList(f.dataset.bind);
  $$('button', bx.parentNode).forEach(function (b) { var on = optOn(f.value, L[+b.dataset.i]); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
function optTap(b) {
  var path = b.dataset.path, f = root.querySelector('[data-bind="' + path + '"]'), L = optList(path), o = L[+b.dataset.i]; if (!f) return;
  var ta = f.tagName === 'TEXTAREA', v = f.value;
  if (optOn(v, o)) v = v === o ? '' : (ta && v.split('\n').indexOf(o) >= 0 ? v.split('\n').filter(function (l) { return l !== o; }).join('\n') : v.replace(o, '').replace(/ {2,}/g, ' ').trim());
  else if (!v.trim() || (!ta && L.indexOf(v) >= 0)) v = o;
  else v = v.replace(/\s+$/, '') + (ta ? '\n' : ' ') + o;
  if (f.maxLength > 0) v = v.slice(0, f.maxLength);
  f.value = v; setp(S, path, v); save(); optSync(f);
  var at = v.lastIndexOf(o); if (o.indexOf('___') >= 0 && at >= 0) { at += o.indexOf('___'); f.focus(); try { f.setSelectionRange(at, at + 3); } catch (x) {} }
}
/* tap a value instead of typing it: numbers, dates and times. sel = the box to fill, L = [value, label] */
function valChips(sel, L) { return '<div class="epp-opts vals">' + L.map(function (o) { return '<button type="button" data-act="valput" data-for="' + esc(sel) + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
function minChips(sel) { return valChips(sel, (KIDS ? [5, 10, 15, 20, 30] : [10, 15, 20, 30, 45, 60]).map(function (m) { return [m, m + ' Min']; })); }
function valPut(b) {
  var f = root.querySelector(b.dataset.for); if (!f) return; f.value = b.dataset.v;
  f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); valSync();
}
function valSync() { $$('.epp-opts.vals button').forEach(function (b) { var f = root.querySelector(b.dataset.for); b.classList.toggle('on', !!f && f.value === b.dataset.v); }); }
function nextMonday() { var d = today(), i; for (i = 1; i <= 7; i++) if (new Date(addDays(d, i) + 'T00:00:00').getDay() === 1) return addDays(d, i); return d; }
function noSent(n) { return [0, 1, 2, 3, 4].filter(function (i) { var w = wl(D(n))[i]; return w && !String(w.s || '').trim() && bankWord(w.w); }); }
function fillSent(b) { var n = +b.dataset.n; noSent(n).forEach(function (i) { var k = 'days.' + n + '.words.' + i + '.s', f = root.querySelector('[data-bind="' + k + '"]'), s = bankWord(wl(D(n))[i].w)[2]; if (f) f.value = s; setp(S, k, s); }); save(); b.parentNode.innerHTML = bankHtml(n); }
/* one list of words for a group of empty lines */
function putHtml(path, max, L) {
  if (!L.length) return ''; var have = {}, i; for (i = 1; i <= max; i++) have[String(getp(S, path + i) || '').trim()] = 1;
  return '<div class="epp-opts">' + OPT_HEAD + L.map(function (w) { return '<button type="button" class="' + (have[w] ? 'on' : '') + '" data-act="optput" data-path="' + path + '" data-max="' + max + '" data-v="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>';
}
function optPut(b) {
  var i, f, fs = [], v = b.dataset.v; for (i = 1; i <= +b.dataset.max; i++) { f = root.querySelector('[data-bind="' + b.dataset.path + i + '"]'); if (f) fs.push(f); }
  f = fs.filter(function (x) { return x.value.trim() === v; })[0];
  if (f) f.value = ''; else { f = fs.filter(function (x) { return !x.value.trim(); })[0]; if (!f) return toast('All Lines Are Full'); f.value = v; }
  b.classList.toggle('on', !!f.value); setp(S, f.dataset.bind, f.value); save();
}
/* ready words for Today's Words: the ones not saved yet, this month's first */
function bankWord(w) { var B = window.EPPOptions ? window.EPPOptions.words : [], m, i; w = String(w || '').trim().toLowerCase(); for (m = 0; m < B.length; m++) for (i = 0; i < B[m].length; i++) if (B[m][i][0] === w) return B[m][i]; return null; }
function bankPick(n) {
  var B = window.EPPOptions ? window.EPPOptions.words : [], used = {}, out = [], u, m, i; if (KIDS) return out;
  Object.keys(S.days).forEach(function (k) { wl(S.days[k]).forEach(function (w) { if (w && w.w) used[String(w.w).trim().toLowerCase()] = 1; }); });
  for (m = 0; m < B.length; m++) { u = B[(unitOf(n) - 1 + m) % B.length]; for (i = 0; i < u.length && out.length < 8; i++) if (!used[u[i][0]]) out.push(u[i]); }
  return out;
}
function bankHtml(n) { return '<p>Tap A Word To Add It, Or Write Your Own <span class="epp-ur">لفظ چھو کر شامل کریں یا خود لکھیں</span></p>' + bankPick(n).map(function (w) { return '<button type="button" data-act="optword" data-n="' + n + '" data-v="' + esc(w[0]) + '">' + esc(w[0]) + ' <span class="epp-ur">' + esc(w[1]) + '</span></button>'; }).join('') + (noSent(n).length ? '<button type="button" class="sent" data-act="optsent" data-n="' + n + '">Use The Example Sentences</button>' : ''); }
function bankTap(b) {
  var n = +b.dataset.n, w = bankWord(b.dataset.v), i, k, f; if (!w) return;
  for (i = 0; i < 5; i++) {
    k = 'days.' + n + '.words.' + i; f = root.querySelector('[data-bind="' + k + '.w"]'); if (!f || f.value.trim()) continue;
    f.value = w[0]; root.querySelector('[data-bind="' + k + '.m"]').value = w[1]; setp(S, k + '.w', w[0]); setp(S, k + '.m', w[1]); save();
    root.querySelector('[data-bind="' + k + '.s"]').placeholder = 'Example: ' + w[2]; f.parentNode.querySelector('[data-act=say]').dataset.w = w[0];
    b.parentNode.innerHTML = bankHtml(n); return;
  }
  toast('All Five Lines Are Full');
}
function scale(path, max) {
  var v = +getp(S, path) || 0, h = '<div class="epp-scale">';
  for (var i = 1; i <= (max || 5); i++) h += '<button type="button" class="' + (v === i ? 'on' : '') + '" data-act="scale" data-path="' + path + '" data-v="' + i + '">' + i + '</button>';
  return h + '</div>';
}
function lockCard(what, code) {
  var wa = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent('Assalam o Alaikum, I would like the access code for the ' + (KIDS ? 'Kids' : 'Adults') + ' English Planner.');
  if (code) return '<div class="epp-card epp-lock"><h3>No Code Yet?</h3><p>Send us a message on WhatsApp and we will help you.</p><p class="epp-ur">کوڈ نہیں ہے؟ واٹس ایپ پر ہمیں پیغام بھیجیں۔</p><a class="epp-btn" href="' + wa + '" target="_blank" rel="noopener">Get Access Code On WhatsApp</a></div>';
  return slot('lock') + '<div class="epp-card epp-lock"><h3>This Part Is Locked</h3><p>' + esc(what || 'The rest of the planner') + ' opens with your access code. The first week is open, so you can see how the planner works.</p><div class="epp-row"><a class="epp-btn" href="' + wa + '" target="_blank" rel="noopener">Get Access Code On WhatsApp</a><button class="epp-btn alt" data-act="go" data-to="code">I Have A Code</button></div></div>';
}
var UIUR = { 'Review': 'دہرائی', 'Cards': 'کارڈ', 'Progress': 'پیش رفت', 'Dashboard': 'ڈیش بورڈ', 'My Dashboard': 'میرا ڈیش بورڈ', 'My Progress': 'میری پیش رفت', 'Smart Review': 'اسمارٹ دہرائی', 'Word Cards': 'لفظوں کے کارڈ', 'Home': 'ہوم', 'Today': 'آج', 'Words': 'الفاظ', 'Months': 'مہینے', 'More': 'مزید', 'My Words': 'میرے الفاظ', 'Goals': 'اہداف', 'My Goals': 'میرے اہداف', 'Library': 'لائبریری', 'My Voice': 'میری آواز', 'Where I Am Now': 'میں اس وقت کہاں ہوں', 'Word Baseline': 'الفاظ کا ابتدائی جائزہ', 'Vocabulary Baseline': 'الفاظ کا ابتدائی جائزہ', 'My Commitment': 'میرا عہد', 'My Promise': 'میرا وعدہ', 'Sticker Book': 'اسٹیکر بک', 'Parent Guide': 'والدین کے لیے رہنمائی', 'For Parents': 'والدین کے لیے', 'Access Code': 'رسائی کوڈ', 'My Certificate': 'میری سند', 'Certificate': 'سند', 'Adventures': 'مہینے', 'Journey Map': 'سفر کا نقشہ', 'My Details': 'میری معلومات', 'Help': 'مدد' };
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
var SPK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
var curDay = null;
function readTask() {
  if (!curDay) return; if (curDay.n) { D(curDay.n).heard = 1; save(); } var d = curDay.dd, it = [], t = SAY[d.type] || [];
  it.push({ t: t[0], lang: 'en', key: 'say-' + d.type + '-en' }); it.push({ t: t[1], lang: 'ur', key: 'say-' + d.type + '-ur' });
  it.push({ t: d.task, lang: 'en', key: '' }); if (d.task_ur) it.push({ t: d.task_ur, lang: 'ur', key: '' });
  var b = $('.epp-listen'); if (b) b.classList.add('on'); playItems(it, function () { if (b) b.classList.remove('on'); });
}
function slot(name, noBubble) {
  var c = charHtml(name); if (!c) return '';
  var t = SAY[name] || [];
  return '<div class="epp-says" data-act="sayslot" data-slot="' + name + '" role="button" tabindex="0" aria-label="Tap to hear"><div class="epp-char">' + c + '</div>' + (noBubble ? '' : '<div class="epp-bubble"><b>' + esc(t[0] || '') + '</b><span class="epp-ur">' + esc(t[1] || '') + '</span></div>') + '</div>';
}
/* Urdu line; an English sentence in quotes keeps its own left-to-right order */
function urt(t) { return esc(t).replace(/&quot;((?:(?!&quot;)[^\u0600-\u06ff])*[a-z](?:(?!&quot;)[^\u0600-\u06ff])*)&quot;/gi, '<bdi dir="ltr">&quot;$1&quot;</bdi>'); }
function urp(t) { return t ? '<p class="epp-ur">' + urt(t) + '</p>' : ''; }
/* our own flower drawing for the scrapbook page style */
var SPRIG = '<svg class="sprig" viewBox="0 0 130 100" aria-hidden="true"><g fill="none" stroke="#7fae86" stroke-width="2.6" stroke-linecap="round"><path d="M64 98C62 78 66 62 78 40"/><path d="M64 98C60 82 50 68 34 58"/><path d="M65 92c12-10 26-14 42-14"/></g><g fill="#a9d3ab"><path d="M68 66c10-10 20-8 26-6-6 8-16 12-26 6z"/><path d="M52 74c-12 2-18-4-22-10 10-3 18 1 22 10z"/><path d="M84 82c4-9 12-11 18-11-2 8-9 13-18 11z"/></g>' + [[80, 28, '#ff9dc2', 1], [28, 50, '#c7b2f7', .8], [112, 74, '#ffc98a', .66]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[3] + ')" fill="' + p[2] + '">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-12" rx="8.500" ry="12" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="6" fill="#fff3b8"/></g>'; }).join('') + '</svg>';
/* our own sticker drawings for the scrapbook page style */
var STK = {
  bow: '<path d="M46 40C30 18 8 16 8 34s20 24 38 10zM54 40C70 18 92 16 92 34S72 58 54 44z" fill="#ff9dc2"/><path d="M42 46c-4 16-12 28-22 36l14-2 4 10c8-12 12-28 12-42zM58 46c4 16 12 28 22 36l-14-2-4 10C54 78 50 62 50 48z" fill="#ff86b3"/><path d="M44 40c-10-8-20-10-28-6M56 40c10-8 20-10 28-6" stroke="#e8628f" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="41" y="33" width="18" height="18" rx="7" fill="#f56f9f"/>',
  cup: '<path d="M70 46h8a12 12 0 0 1 0 24h-8" fill="none" stroke="#e9a7bd" stroke-width="7"/><path d="M18 38h54v28a20 20 0 0 1-20 20H38a20 20 0 0 1-20-20z" fill="#ffc9da"/><ellipse cx="45" cy="38" rx="27" ry="7" fill="#fff"/><ellipse cx="45" cy="39" rx="21" ry="4.600" fill="#b97a56"/><path d="M45 72c-9-6-12-10-9-14 3-3 7-2 9 2 2-4 6-5 9-2 3 4 0 8-9 14z" fill="#f2739f"/><path d="M36 24c-5-6 5-9 0-16M52 24c-5-6 5-9 0-16" stroke="#d9a9bb" stroke-width="3" fill="none" stroke-linecap="round"/>',
  books: '<rect x="14" y="66" width="72" height="18" rx="4" fill="#c7b2f7"/><rect x="20" y="70" width="62" height="10" fill="#fffaf0"/><rect x="14" y="66" width="12" height="18" rx="4" fill="#a98ff0"/><rect x="20" y="46" width="62" height="18" rx="4" fill="#ffb9cf"/><rect x="26" y="50" width="52" height="10" fill="#fffaf0"/><rect x="20" y="46" width="12" height="18" rx="4" fill="#f58ab0"/><rect x="26" y="26" width="52" height="18" rx="4" fill="#a9dcc0"/><rect x="32" y="30" width="42" height="10" fill="#fffaf0"/><rect x="26" y="26" width="12" height="18" rx="4" fill="#7cc79f"/><path d="M52 24c-8-5-10-9-8-12 3-3 6-1 8 2 2-3 5-5 8-2 2 3 0 7-8 12z" fill="#f2739f"/>',
  star: '<path d="M50 10l12 25 27 4-20 19 5 28-24-13-24 13 5-28-20-19 27-4z" fill="#ffd66e" stroke="#ffd66e" stroke-width="8" stroke-linejoin="round"/><circle cx="41" cy="50" r="3.200" fill="#8a5a1f"/><circle cx="59" cy="50" r="3.200" fill="#8a5a1f"/><path d="M44 58q6 6 12 0" stroke="#8a5a1f" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="34" cy="57" r="4" fill="#ff9db0" opacity=".8"/><circle cx="66" cy="57" r="4" fill="#ff9db0" opacity=".8"/>',
  fly: '<path d="M48 50C36 18 10 16 10 36c0 14 18 20 38 18zM52 50C64 18 90 16 90 36c0 14-18 20-38 18z" fill="#b9a3f5"/><path d="M48 54C30 54 18 66 24 78c8 10 24-4 24-20zM52 54c18 0 30 12 24 24-8 10-24-4-24-20z" fill="#ffb1cf"/><circle cx="26" cy="36" r="6" fill="#fff" opacity=".75"/><circle cx="74" cy="36" r="6" fill="#fff" opacity=".75"/><rect x="47" y="34" width="6" height="40" rx="3" fill="#6b4a7d"/><path d="M49 34q-4-12-12-14M51 34q4-12 12-14" stroke="#6b4a7d" stroke-width="2.400" fill="none" stroke-linecap="round"/>',
  pen: '<g transform="rotate(38 50 50)"><rect x="40" y="18" width="20" height="50" fill="#ffd27a"/><rect x="46" y="18" width="8" height="50" fill="#ffbf4d"/><rect x="40" y="10" width="20" height="12" rx="5" fill="#ff9dc2"/><rect x="40" y="19" width="20" height="6" fill="#cfd6e4"/><path d="M40 68h20L50 90z" fill="#ffeccb"/><path d="M46.500 82h7L50 90z" fill="#5b4a66"/></g>'
};
function stk(n, c) { return '<svg class="stk ' + (c || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + STK[n] + '</svg>'; }
function headArt(s) { var k = ['bow', 'fly', 'cup', 'star', 'books', 'pen'], n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return stk(k[n % 6], 'hs'); }
function paperKey() { return S.profile.paper || 'on'; }
function head(title, back, sub) { return '<div class="epp-head">' + (back ? '<button class="epp-back" data-act="go" data-to="' + back + '" aria-label="Back">&lsaquo;</button>' : '') + '<div><h2>' + esc(title) + '</h2>' + (UIUR[title] ? '<p class="epp-ur">' + UIUR[title] + '</p>' : '') + (sub ? '<p class="epp-muted">' + esc(sub) + '</p>' : '') + '</div>' + headArt(String(title)) + SPRIG + '</div>'; }

/* ---------- views ---------- */
var V = {};
V.setup = function () {
  var t = KIDS ? 'Welcome, Young Learner' : "Let's Begin Your Journey";
  var h = '<div class="epp-card epp-hero">' + '<img class="epp-logofull" src="' + esc(C.assets + 'logo.png') + '" alt="Easy Peasy English: Learn And Have Fun">' + (KIDS && charHtml('setup') ? '<div class="epp-char big">' + charHtml('setup') + '</div>' : '') + '<h1>' + esc(M.title) + '</h1><p>' + (KIDS ? 'Six months of small English adventures. Do a little every day, collect a sticker, and watch your adventure map fill up.' : 'Six months. One page a day. Fill it in, see your progress grow, and keep it on your phone like an app.') + '</p></div>';
  h += '<div class="epp-card"><h3>' + t + '</h3><label>' + (KIDS ? 'Your Name' : 'Your Name / آپ کا نام') + '</label><input id="s-name" placeholder="Write your name" value="' + esc(S.profile.name || '') + '"><label>Journey Start Date</label><input id="s-start" type="date" value="' + esc(S.profile.start || today()) + '">' + valChips('#s-start', [[today(), 'Today'], [addDays(today(), 1), 'Tomorrow'], [nextMonday(), 'Next Monday']].filter(function (o, i) { return !(i === 2 && o[0] === addDays(today(), 1)); }));
  if (KIDS) h += '<label>Your Level</label><div class="epp-seg">' + M.tracks.map(function (t) { return '<button type="button" class="' + ((S.profile.track || 'a1') === t.k ? 'on' : '') + '" data-act="track" data-v="' + t.k + '"><b>' + t.name + '</b><span>' + t.ages + '</span></button>'; }).join('') + '</div><p class="epp-muted">A grown-up can help choose. Pre A1 is for the youngest learners: a parent sits with the child and does each task together.</p><label>Colour Theme</label>' + themeSwatches();
  else h += '<label>Minutes I Will Practise Each Day</label><input id="s-mins" type="number" min="5" max="120" value="' + esc(S.profile.mins || 20) + '">' + minChips('#s-mins') + '<label>Colour Theme</label>' + themeSwatches();
  h += '<button class="epp-btn big" data-act="setup">Start My Journey</button></div>';
  return h;
};
function colors() { var cs = KIDS ? ['#ffb3cf', '#a9ecd4', '#b9d8ff', '#d6c6ff', '#ffd0ae'] : ['#682872', '#bc3265', '#1f8a70', '#2e6fd6', '#e08a00']; return '<div class="epp-colors">' + cs.map(function (c) { return '<button type="button" style="background:' + c + '" class="' + (S.profile.color === c ? 'on' : '') + '" data-act="color" data-v="' + c + '" aria-label="Colour"></button>'; }).join('') + '</div>'; }

V.pledge = function () {
  var p = S.pledge || {};
  if (KIDS) return head('My Promise', 'home') + '<div class="epp-card"><p>I promise to practise English a little every day. It is okay to make mistakes. Mistakes help me learn.</p><label>Type Your Name To Sign</label><input data-bind="pledge.sign" value="' + esc(p.sign || '') + '">' + (S.profile.name ? valChips('[data-bind="pledge.sign"]', [[showName(), 'Sign As ' + showName()]]) : '') + '<button class="epp-btn big" data-act="sign">I Promise</button>' + (p.date ? '<p class="epp-ok">Signed on ' + fmt(p.date) + '</p><button class="epp-btn big" data-act="go" data-to="home">Open My Planner</button>' : '') + '</div>';
  return head('My Commitment', 'home', 'This contract is between you and your future fluent self.') + '<div class="epp-card"><p>I, <b>' + esc(showName('____')) + '</b>, commit to practising English daily for <b>' + esc(S.profile.mins || 20) + '</b> minutes, for six months.</p><label>Type Your Name To Sign</label><input data-bind="pledge.sign" value="' + esc(p.sign || '') + '">' + (S.profile.name ? valChips('[data-bind="pledge.sign"]', [[showName(), 'Sign As ' + showName()]]) : '') + '<button class="epp-btn big" data-act="sign">Seal My Commitment</button>' + (p.date ? '<p class="epp-ok">Commitment sealed on ' + fmt(p.date) + '. Your journey begins.</p><button class="epp-btn big" data-act="go" data-to="home">Open My Planner</button>' : '') + '</div>';
};

V.home = function () {
  if (S.profile.home !== 'classic') return homeGlass();
  var st = stats(), n = todayN(), u = unitOf(n), name = esc(showName()), tdn = !!(S.days[n] || {}).done;
  var h = '<div class="epp-card epp-top"><div><p class="epp-mono">' + (KIDS ? 'Hello' : 'Welcome Back') + '</p><h2>' + name + '</h2><p class="epp-muted">' + (st.complete ? 'Journey Complete' : M.unit_word + ' ' + u + ': ' + esc(M.unit_names[u - 1])) + '</p></div>' + ring(st.done / TOTAL, st.done + '/' + TOTAL, 'Days Done') + '</div>';
  h += KIDS ? slot('home') : coachCard();
  h += '<div class="epp-stats"><div><b>' + st.streak + '</b><span>Day Streak</span></div><div><b>' + st.mins + '</b><span>Minutes</span></div><div><b>' + st.words + '</b><span>Words</span></div><div><b>' + st.mood + '</b><span>Average Feeling</span></div></div>';
  if (!st.complete) {
    var open = isOpen(n);
    h += '<div class="epp-card epp-today"><p class="epp-tag">Day ' + n + ' Of ' + TOTAL + '</p><h3>' + esc(dtype(dayType(n)).en) + '</h3><p id="epp-todaytask" class="epp-muted">' + (open ? 'Open to see today\'s task.' : 'This day is locked.') + '</p><button class="epp-btn big" data-act="go" data-to="day/' + n + '">' + (open ? (tdn ? 'Open Today\'s Page' : S.days[n] && (S.days[n].mins || S.days[n].note) ? 'Continue Today' : "Start Today's Page") : 'Unlock To Continue') + '</button>' + nextBtn({ done: tdn }) + '</div>';
  } else h += '<div class="epp-card epp-today"><h3>You Finished The Whole Journey</h3><button class="epp-btn big" data-act="go" data-to="cert">Open My Certificate</button></div>';
  h += heat();
  var due = KIDS ? 0 : revDue().length;
  if (KIDS) h += '<div class="epp-grid">' + tile('progress', 'My Progress', 'Level and medals') + tile('review', 'Word Cards', 'Play with words') + tile('units', M.unit_word + 's', 'The full plan') + tile('words', 'My Words', st.words + ' I know') + tile('stickers', 'Sticker Book', plural(st.done, 'sticker')) + tile('pledge', 'My Promise', '') + tile('voice', 'My Voice', 'Record and listen') + (S.profile.track === 'pre' ? tile('pguide', 'Parent Guide', 'How to use it together', 'guide') : tile('more', 'For Parents', 'Backup and help')) + '</div>';
  else h += '<div class="epp-grid">' + tile('progress', 'My Progress', 'Level, charts, report') + tile('review', 'Smart Review', due + ' cards due') + tile('units', M.unit_word + 's', 'The full plan') + tile('words', 'My Words', allWords().length + ' saved') + tile('assess', 'Where I Am Now', 'Can-do check') + tile('goals', 'Goals', 'SMART goals') + tile('voice', 'My Voice', 'Start and finish') + tile('lib', 'Library', 'Grammar and sounds') + tile('base', 'Word Baseline', '40 words') + tile('index', 'Master Index', 'All my words A to Z') + tile('puzzles', 'Games And Puzzles', 'Word search') + tile('notes', 'Notes', 'Free page') + '</div>';
  if (isOpen(n)) setTimeout(function () { getUnit(u, function (un) { var tt = $('#epp-todaytask'); if (un && tt) tt.textContent = un.days[dayIn(n) - 1].task; }); }, 0);
  h += installHtml();
  if (!hasCode()) h += unlockCard();
  setTimeout(guideOffer, 400);
  return h;
};
function tile(to, t, s, ic) { return '<button class="epp-tile" data-act="go" data-to="' + to + '"><i>' + icon(ic || to) + '</i><b>' + esc(t) + '</b>' + uiur(t) + '<span>' + esc(s) + '</span></button>'; }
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
  h += '<div class="epp-card"><h3>' + (KIDS ? 'My Steps This Month' : 'This Month\'s Four Steps') + '</h3>' + un.steps.map(function (s, i) { return '<label class="epp-chk"><input type="checkbox" data-bind="' + k + '.step' + i + '"' + (getp(S, k + '.step' + i) ? ' checked' : '') + '> <span>' + 'Week ' + (i + 1) + ': ' + esc(s) + (un.steps_ur ? '<br><span class="epp-ur">' + esc(un.steps_ur[i]) + '</span>' : '') + '</span></label>'; }).join('') + '</div>';
  if (KIDS) {
    h += '<div class="epp-card"><h3>Words Of This Month</h3><p class="epp-muted">Themes: ' + un.themes.map(esc).join(' and ') + (un.themes_ur ? ' (' + un.themes_ur.map(esc).join(' اور ') + ')' : '') + '. Tap a word to hear it. Tick the words you can say without help.</p>' + wordChips(un, u) + un.frames.map(function (f) { return '<p class="epp-ok">Sentence pattern: <b>' + esc(f) + '</b></p>'; }).join('') + '</div>';
  } else {
    h += '<div class="epp-card"><h3>My 3 Target Words</h3><p class="epp-muted">Three words you will use out loud every week this month.</p>' + [1, 2, 3].map(function (i) { return bind(k + '.tw' + i, i + '.'); }).join('') + putHtml(k + '.tw', 3, window.EPPOptions && !KIDS ? window.EPPOptions.words[u - 1].slice(0, 10).map(function (w) { return w[0]; }) : []) + '</div>';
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
    b.innerHTML = dayHtml(un, n); recInit(); valSync(); if (KIDS && S.profile.autoread) setTimeout(readTask, 400);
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
  h += '<p class="epp-how">Follow the steps from top to bottom. Tap an answer to choose it. <span class="epp-ur">اوپر سے نیچے ایک ایک قدم کریں۔ جواب چھو کر چنیں۔</span></p>';
  if (KIDS) { curDay = { dd: dd, n: n }; h += slot(dd.type); }
  h += '<div class="epp-card epp-task" data-t="' + dd.type + '"><p class="epp-tag" data-t="' + dd.type + '">' + (dayWhen(n) ? esc(dayWhen(n)) + ' &middot; ' : '') + esc(t.en) + (t.ur ? ' &middot; <span class="epp-ur">' + esc(t.ur) + '</span>' : '') + '</p><h3>' + (KIDS ? 'Today\'s Adventure' : 'Today\'s Task') + '</h3>' + (KIDS ? '<button type="button" class="epp-listen" data-act="readtask">' + SPK + '<span>Listen To Today\'s Task</span><small class="epp-ur">آج کا کام سنیں</small></button>' : '') + '<p>' + esc(dd.task) + '</p>' + urp(dd.task_ur) + '<label class="epp-chk epp-taskchk"><input type="checkbox" data-bind="' + k + '.tk.task"' + ((d.tk || {}).task === 1 || (d.done && (d.tk || {}).task !== 2) ? ' checked' : '') + '> <span>I Finished This Task</span></label></div>' + extrasHtml(dd) + (dd.type === 'catch' ? '' : timerCard(n));
  if (KIDS) {
    h += '<div class="epp-card"><h3>Today\'s Words</h3><div class="epp-chips">' + (dd.words || un.words).map(function (w) { return '<span class="epp-chip' + (pic(w) ? ' wp' : '') + '">' + pic(w) + '<button type="button" data-act="say" data-w="' + esc(w) + '"' + wstyle(w) + '>' + esc(w) + '</button><small class="epp-ur">' + esc((un.wur || {})[w] || '') + '</small></span>'; }).join('') + '</div><p class="epp-muted">Tap a word to hear it.</p></div>';
    if (dd.type === 'speak' || dd.type === 'show') h += recBox('d' + n, 'Record Your Voice');
    h += '<div class="epp-card"><label>How Did It Feel?</label>' + faces(k + '.mood') + '<label>Minutes I Practised</label><input type="number" min="0" max="120" data-bind="' + k + '.mins" value="' + esc(d.mins || '') + '">' + minChips('[data-bind="' + k + '.mins"]') + '<label>One Thing I Did Well Today</label>' + bind(k + '.win', '') + '</div>';
    if (dd.guide) h += '<div class="epp-card epp-tipbox"><b>Parent Guide</b><ol>' + dd.guide.map(function (g, gi) { return '<li>' + esc(g) + ((dd.guide_ur || [])[gi] ? '<br><span class="epp-ur">' + urt(dd.guide_ur[gi]) + '</span>' : '') + '</li>'; }).join('') + '</ol></div>';
    else h += '<div class="epp-card epp-tipbox"><b>Tip For Parents</b><p>' + esc(dd.tip || '') + '</p>' + urp(dd.tip_ur) + '</div>';
  } else if (dd.type === 'catch' || dd.type === 'lock') {
    if (dd.type === 'catch') h += '<div class="epp-card"><label>Pages I Did Not Finish</label>' + bind(k + '.skipped', 'Day numbers', 'ta', 2) + '<label>Words I Still Forget</label>' + bind(k + '.stuck', 'Write them here', 'ta', 3) + '<label>What Got In The Way This Month</label>' + bind(k + '.way', '', 'ta', 2) + '</div>';
    else {
      var ws = allWords().filter(function (w) { return unitOf(w.n) === unitOf(n); });
      h += '<div class="epp-card"><label>The 10 Hardest Words Of This Month</label>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return bind(k + '.hw' + i, i + '.'); }).join('') + putHtml(k + '.hw', 10, ws.length ? ws.slice(0, 20).map(function (w) { return w.w; }) : (window.EPPOptions ? window.EPPOptions.words[unitOf(n) - 1] : []).map(function (w) { return w[0]; })) + '<label>Lesson A In My Own Words</label>' + bind(k + '.lessA', '', 'ta', 3) + '<label>Lesson B In My Own Words</label>' + bind(k + '.lessB', '', 'ta', 3) + '<label>Proof: What I Actually Produced</label>' + bind(k + '.proof', '', 'ta', 3) + '<label>Date Completed</label><input type="date" data-bind="' + k + '.compl" value="' + esc(d.compl || '') + '">' + valChips('[data-bind="' + k + '.compl"]', [[today(), 'Today'], [addDays(today(), -1), 'Yesterday']]) + '</div>';
      if (ws.length) h += '<div class="epp-card"><h3>Your Words This Month (' + ws.length + ')</h3><p class="epp-muted">Close the planner in your mind. Try to recall each meaning before you open the list.</p><details><summary>Show The List</summary>' + ws.map(function (w) { return '<p><b>' + esc(w.w) + '</b>: ' + esc(w.m || '') + '</p>'; }).join('') + '</details></div>';
    }
    h += moodBlock(k, d);
  } else {
    var due = dueWords(n);
    if (due.length) h += '<div class="epp-card"><h3>Recall From Earlier</h3><p class="epp-muted">The review chain: 1, 3, 7, 14 and 30 days ago. Say the meaning first, then tap to check.</p>' + due.map(function (w) { var ok = getp(S, 'days.' + n + '.rec.' + w.k.replace('.', '_')); return '<div class="epp-recall"><b>' + esc(w.w) + '</b> <span class="epp-tag">' + w.o + ' Day' + (w.o > 1 ? 's' : '') + ' Ago</span><details><summary>Show Meaning</summary><p>' + esc(w.m || 'No meaning saved') + '</p></details><label class="epp-chk"><input type="checkbox" data-bind="days.' + n + '.rec.' + w.k.replace('.', '_') + '"' + (ok ? ' checked' : '') + '> <span>I remembered it</span></label></div>'; }).join('') + '</div>';
    else if (n > 1) h += '<div class="epp-card"><h3>Yesterday\'s Recall</h3><label>Write 3 Things From Your Last Page Without Looking Back</label>' + bind(k + '.yrec', '', 'ta', 3) + '</div>';
    h += '<div class="epp-card"><h3>Today\'s Words</h3><p class="epp-muted">Word &middot; meaning &middot; my own sentence</p>';
    for (var i = 0; i < 5; i++) { var w = wl(d)[i] || {}; h += '<div class="epp-wrow"><input data-bind="' + k + '.words.' + i + '.w" placeholder="Word" value="' + esc(w.w || '') + '"><input data-bind="' + k + '.words.' + i + '.m" placeholder="Meaning" value="' + esc(w.m || '') + '"><input data-bind="' + k + '.words.' + i + '.s" placeholder="' + esc(bankWord(w.w) ? 'Example: ' + bankWord(w.w)[2] : 'My own sentence') + '" value="' + esc(w.s || '') + '"><button type="button" class="epp-ico" data-act="say" data-w="' + esc(w.w || '') + '" aria-label="Hear word">&#9654;</button></div>'; }
    if (bankPick(n).length) h += '<div class="epp-opts bank">' + bankHtml(n) + '</div>';
    h += '</div><div class="epp-card"><label>My Practice Notes</label>' + bind(k + '.note', '', 'ta', 4) + '<label>Say It Out Loud</label><p class="epp-muted">Use today\'s words in three spoken sentences. Tick a box each time you say them without reading.</p><div class="epp-ticks">' + [0, 1, 2].map(function (i) { return '<label><input type="checkbox" data-bind="' + k + '.say.' + i + '"' + ((d.say || [])[i] ? ' checked' : '') + '><i></i></label>'; }).join('') + '</div>' + (dd.type === 'speak' ? recBox('d' + n, 'Record Today\'s Speaking') : '') + '</div>';
    h += moodBlock(k, d);
    if ([7, 14, 21, 28].indexOf(dayIn(n)) >= 0 || dayIn(n) === 28) h += weekReview(un, n);
  }
  var done = d.done;
  h += '<div class="epp-sticky"><button class="epp-btn big ' + (done ? 'alt' : '') + '" data-act="finish" data-n="' + n + '">' + (done ? 'Marked Done. Tap To Undo' : (KIDS ? 'I Did It! Get My Sticker' : 'Mark This Day Done')) + '</button></div>';
  h += '<div class="epp-row epp-daynav">' + (n > 1 ? '<button class="epp-btn alt" data-act="go" data-to="day/' + (n - 1) + '">&lsaquo; Day ' + (n - 1) + '</button>' : '') + (n < TOTAL ? '<button class="epp-btn alt" data-act="go" data-to="day/' + (n + 1) + '">Day ' + (n + 1) + ' &rsaquo;</button>' : '') + '</div>';
  return h;
}
function weekReview(un, n) {
  var w = Math.ceil(dayIn(n) / 7), k = 'unit.' + unitOf(n) + '.wk' + w;
  return '<div class="epp-card"><h3>Week ' + w + ' Review</h3><p class="epp-muted">This week\'s step: ' + esc(un.steps[w - 1] || '') + '</p><div class="epp-seg">' + ['Done', 'Partly Done', 'Moved On'].map(function (o) { return '<button type="button" class="' + (getp(S, k + '.st') === o ? 'on' : '') + '" data-act="setv" data-path="' + k + '.st" data-v="' + o + '"><b>' + o + '</b></button>'; }).join('') + '</div><label>Hardest Day And Why</label>' + bind(k + '.hard') + '<label>What I Can Do Now That I Could Not Do Last Week</label>' + bind(k + '.can', '', 'ta', 2) + '<label>One Change For Next Week</label>' + bind(k + '.chg') + '</div>';
}
function moodBlock(k, d) {
  return '<div class="epp-card"><label>Minutes I Practised</label><input type="number" min="0" max="240" data-bind="' + k + '.mins" value="' + esc(d.mins || '') + '">' + minChips('[data-bind="' + k + '.mins"]') + '<label>How Did It Feel Today?</label>' + faces(k + '.mood') + '<label>One Win From Today</label>' + bind(k + '.win') + '</div>';
}
function faces(path) {
  var v = +getp(S, path) || 0, f = ['Hard', 'Tricky', 'Okay', 'Good', 'Great'], h = '<div class="epp-scale faces">';
  for (var i = 1; i <= 5; i++) h += '<button type="button" class="' + (v === i ? 'on' : '') + '" data-act="scale" data-path="' + path + '" data-v="' + i + '"><b>' + i + '</b><span>' + f[i - 1] + '</span></button>';
  return h + '</div>';
}

V.words = function () {
  if (KIDS) return kidWordsView();
  var ws = allWords(); var h = head('My Words', 'home', ws.length + ' words saved');
  if (!ws.length) return h + '<div class="epp-card"><p>Words you write on the daily pages are collected here.</p></div>';
  var due = []; var cur = stats().cur; ws.forEach(function (w) { [1, 3, 7, 14, 30].forEach(function (o) { if (cur - w.n === o) due.push(w); }); });
  if (due.length) h += '<div class="epp-card"><h3>Due For Review Today (' + due.length + ')</h3>' + due.map(function (w) { return '<p><b>' + esc(w.w) + '</b> <span class="epp-muted">day ' + w.n + '</span></p>'; }).join('') + '</div>';
  h += '<div class="epp-card"><input id="wsearch" placeholder="Search my words"><div id="wlist">' + ws.map(function (w) { return wordRow(w); }).join('') + '</div></div>';
  return h;
};
function kidWordsView() {
  var c = Object.keys(kidWords()).length, us = []; for (var u = 1; u <= unitOf(stats().cur); u++) if (isOpen(gnum(u, 1))) us.push(u);
  setTimeout(function () { var h = '', i = 0; (function nx() { var b = $('#kw-body'); if (!b) return; if (i >= us.length) { b.innerHTML = h || '<div class="epp-card"><p>The words could not load. Please check your internet.</p></div>'; return; } var u = us[i++]; getUnit(u, function (un) { if (un) h += '<div class="epp-card"><h3>' + esc(M.unit_word + ' ' + u + ': ' + M.unit_names[u - 1]) + '</h3>' + wordChips(un, u) + '</div>'; nx(); }); })(); }, 0);
  return head('My Words', 'home', c + (c === 1 ? ' word' : ' words') + ' I know') + '<div class="epp-card"><p>Tap a word to hear it. Tick the box when you can say it without help.</p><p class="epp-ur">سننے کے لیے لفظ دبائیں۔ جب آپ خود بول سکیں تو خانے پر نشان لگائیں۔</p></div><div id="kw-body"><p class="epp-muted">Loading...</p></div>';
}
function wordChips(un, u) { var k = 'unit.' + u; return '<div class="epp-chips">' + un.words.map(function (w) { return '<span class="epp-chip' + (pic(w) ? ' wp' : '') + '">' + pic(w) + '<button type="button" data-act="say" data-w="' + esc(w) + '"' + wstyle(w) + '>' + esc(w) + '</button><small class="epp-ur">' + esc((un.wur || {})[w] || '') + '</small><input type="checkbox" aria-label="I can say ' + esc(w) + '" data-bind="' + k + '.kw.' + esc(w) + '"' + (getp(S, k + '.kw.' + w) ? ' checked' : '') + '></span>'; }).join('') + '</div>'; }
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
  h += '<div class="epp-card"><h3>My Six-Month Goals</h3>' + [0, 1, 2].map(function (i) { return '<label>Goal ' + (i + 1) + ': Write It As A SMART Sentence</label>' + bind('goalsx.g' + i, '', 'ta', 2); }).join('') + '<label>How I Will Measure Each One</label>' + bind('goalsx.measure', '', 'ta', 3) + '</div>';
  h += '<div class="epp-card"><h3>My Six-Month Roadmap</h3>' + ['Months 1 And 2: Foundation', 'Months 3 And 4: Expansion', 'Months 5 And 6: Fluency'].map(function (t, i) { return '<label>' + t + '</label>' + bind('goalsx.road' + i); }).join('') + '<label>The One Thing That Must Be True On Day 180</label>' + bind('goalsx.day180') + '</div>';
  h += '<div class="epp-card"><h3>Milestones</h3>' + [30, 60, 120, 180].map(function (d) { return '<label>Day ' + d + ': Proof I Will Show Myself</label>' + bind('goalsx.m' + d); }).join('') + '</div>';
  h += '<div class="epp-card"><h3>Obstacles And Rewards</h3><label>Three Obstacles I Already Expect</label>' + bind('goalsx.obs', '', 'ta', 3) + '<label>My Plan For A Missed Day</label>' + bind('goalsx.missday', '', 'ta', 2) + '<label>How I Restart After A Missed Week</label>' + bind('goalsx.missweek', '', 'ta', 2) + '<label>Rewards For Day 30, 90 And 180</label>' + bind('goalsx.rew', '', 'ta', 2) + '</div>';
  h += '<div class="epp-card"><h3>How I Learn Best</h3><div class="epp-seg v">' + [['listening', 'By Listening', 'Listen to podcasts on the way, repeat sentences aloud and record yourself every week.'], ['seeing', 'By Seeing', 'Use colour-coded word pages, sticky notes and small pictures beside hard words.'], ['doing', 'By Doing', 'Order and ask in English, teach one word a day, write a three-line diary.']].map(function (o) { return '<button type="button" class="' + (S.style === o[0] ? 'on' : '') + '" data-act="setv" data-path="style" data-v="' + o[0] + '"><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div></div>';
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
  var dn = doneList(), h = head('Sticker Book', 'home', plural(dn.length, 'sticker') + ' collected'), i, u, d, mi;
  for (u = 1; u <= NU; u++) {
    var cnt = 0; for (d = 1; d <= UD; d++) if (S.days[gnum(u, d)] && S.days[gnum(u, d)].done) cnt++;
    h += '<div class="epp-card"><div class="gh"><i>' + icon('stickers') + '</i><b>' + esc(M.unit_word + ' ' + u + ': ' + M.unit_names[u - 1]) + '</b><span class="chip">' + cnt + ' Of ' + UD + '</span></div><div class="epp-stk">';
    for (d = 1; d <= UD; d++) { i = gnum(u, d); var on = S.days[i] && S.days[i].done; h += '<div class="s ' + (on ? 'on' : '') + '">' + (on ? dayStickerHtml(i) : '<i>' + i + '</i>') + '</div>'; }
    h += '</div></div>';
  }
  h += '<div class="epp-card"><h3>Adventure Badges</h3><div class="epp-badges">';
  for (u = 1; u <= NU; u++) { var c = 0; for (d = 1; d <= UD; d++) if (S.days[gnum(u, d)] && S.days[gnum(u, d)].done) c++; h += '<div class="b ' + (c >= UD - 1 ? 'on' : '') + '">' + sticker('star', c >= UD - 1 ? '#ffcf6b' : '#e6dde9') + '<span>' + esc(M.unit_names[u - 1]) + '</span></div>'; }
  return h + '</div></div>';
};
function sticker(s, c) {
  var p = { star: '<polygon points="30,4 37,22 56,23 41,35 46,54 30,43 14,54 19,35 4,23 23,22"/>', sun: '<circle cx="30" cy="30" r="13"/><g stroke="' + c + '" stroke-width="4"><path d="M30 4v8M30 48v8M4 30h8M48 30h8M12 12l6 6M42 42l6 6M48 12l-6 6M18 42l-6 6"/></g>', moon: '<path d="M40 8a24 24 0 1 0 12 36A20 20 0 0 1 40 8z"/>', flower: '<circle cx="30" cy="14" r="10"/><circle cx="46" cy="30" r="10"/><circle cx="30" cy="46" r="10"/><circle cx="14" cy="30" r="10"/><circle cx="30" cy="30" r="8" fill="#fff"/>', cloud: '<path d="M16 42a12 12 0 0 1 2-24 16 16 0 0 1 30 4 10 10 0 0 1-2 20z"/>', drop: '<path d="M30 4C18 22 12 30 12 38a18 18 0 0 0 36 0c0-8-6-16-18-34z"/>', leaf: '<path d="M8 52C8 24 24 8 52 8c0 28-16 44-44 44z"/>', bolt: '<path d="M34 4L12 34h14l-4 22 24-32H32z"/>' };
  return '<svg viewBox="0 0 60 60" fill="' + c + '" aria-hidden="true">' + p[s] + '</svg>';
}

V.lib = function () {
  var h = head('Library', 'home', 'Grammar, sounds, phrases and common mistakes') + '<div class="epp-card"><h3>My Bookshelf</h3><p class="epp-muted">Keep track of the English books, readers and articles you read.</p><button class="epp-btn" data-act="go" data-to="shelf">Open My Bookshelf</button></div>' + resourcesHtml(), ph = '<div id="libbody"><p class="epp-muted">Loading...</p></div>';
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
  return head('My Certificate', 'home') + slot('cert') + '<div class="epp-cert" id="cert"><div class="in"><p class="epp-tag">Certificate Of Completion</p><p>This certifies that</p><h1>' + esc(showName('Your Name')) + '</h1><p>has completed all ' + TOTAL + ' days of the</p><h2>' + esc(M.title) + '</h2><p>Self-completion certificate for the planner journey.<br>' + st.mins + ' minutes practised &middot; ' + st.words + ' words saved</p><p>' + fmt(today()) + '</p><p class="epp-muted">Easy Peasy English &middot; easypeasyeng.net</p></div></div><button class="epp-btn big" onclick="window.print()">Print Or Save As PDF</button>';
};

V.more = function () {
  var h = head(KIDS ? 'For Parents' : 'More', 'home'), pr = S.profile;
  h += '<div class="epp-card"><h3>How It Works</h3><p class="epp-muted">What to do each day, and where everything comes from.</p><button class="epp-btn" data-act="go" data-to="map">Open The Guide</button></div>' + resourcesHtml();
  h += '<div class="epp-card"><h3>Colour Theme</h3>' + themeSwatches() + styleOpts() + '<label>Home Page Style</label><div class="epp-seg"><button type="button" class="' + (S.profile.home !== 'classic' ? 'on' : '') + '" data-act="homestyle" data-v="dash"><b>Dashboard</b></button><button type="button" class="' + (S.profile.home === 'classic' ? 'on' : '') + '" data-act="homestyle" data-v="classic"><b>Classic</b></button></div></div>';
  h += '<div class="epp-card"><h3>Daily Reminder</h3><p class="epp-muted">Add a daily reminder to your phone calendar, at the time you choose.</p><label>Reminder Time</label><input type="time" id="rm-time" value="' + esc((S.profile.remind) || (KIDS ? '17:00' : '20:00')) + '">' + valChips('#rm-time', [['07:00', '7:00 AM'], ['13:00', '1:00 PM'], ['17:00', '5:00 PM'], ['20:00', '8:00 PM'], ['21:30', '9:30 PM']]) + '<button class="epp-btn alt" data-act="remind">Add Daily Reminder</button></div><div class="epp-card"><h3>Peasy Guide</h3><p class="epp-muted">Peasy explains everything in Urdu.</p><button class="epp-btn gold" data-act="gtour">Take The Tour Again</button><button class="epp-btn alt" data-act="gopen">Ask Peasy A Question</button></div>';
  h += '<div class="epp-card"><h3>My Details</h3><label>Name</label><input data-bind="profile.name" value="' + esc(pr.name || '') + '"><label>Start Date</label><input type="date" data-bind="profile.start" value="' + esc(pr.start || '') + '">' + (KIDS ? '<label>Level</label><div class="epp-seg">' + M.tracks.map(function (t) { return '<button type="button" class="' + ((pr.track || 'a1') === t.k ? 'on' : '') + '" data-act="track2" data-v="' + t.k + '"><b>' + t.name + '</b><span>' + t.ages + '</span></button>'; }).join('') + '</div>' : '<label>Daily Minutes</label><input type="number" data-bind="profile.mins" value="' + esc(pr.mins || 20) + '">' + minChips('[data-bind="profile.mins"]') + '') + '</div>';
  if (KIDS) h += '<div class="epp-card"><h3>Voice Helper</h3><p class="epp-muted">Children can tap a character, a word, or the Listen button to hear the task. No grown-up needed.</p><label class="epp-chk"><input type="checkbox" data-bind="profile.autoread"' + (pr.autoread ? ' checked' : '') + '> <span>Read each day\'s task aloud automatically</span></label><button class="epp-btn alt" data-act="testvoice">Test The Voice</button><p class="epp-muted">Urdu is spoken when this phone has an Urdu voice, or when a recorded Urdu voice has been added to the planner.</p></div>';
  h += '<div class="epp-card"><h3>Access Code</h3>' + (hasCode() ? '<p class="epp-ok">Active: <code>' + esc(S.code) + '</code></p><p class="epp-muted">Your progress is backed up online with this code. Use the same code on a new phone to bring everything back.</p><button class="epp-btn alt" data-act="backup">Back Up Now</button> <button class="epp-btn alt" data-act="restore">Restore From Backup</button>' : '<p>Enter the code you received to unlock every ' + M.unit_word.toLowerCase() + '.</p><button class="epp-btn" data-act="go" data-to="code">Enter Code</button>') + '</div>';
  h += '<div class="epp-card"><h3>Back Up On This Phone</h3><p class="epp-muted">Save a file with all your progress, or load one.</p><button class="epp-btn alt" data-act="export">Save Backup File</button> <label class="epp-btn alt">Load Backup File<input type="file" accept="application/json" data-act="import" hidden></label></div>';
  h += '<div class="epp-card"><h3>Help</h3><p>Your pages are saved on this phone as you type. Recordings stay on this phone only and are not uploaded.' + (KIDS ? ' A grown-up should sit with younger children and read each task together.' : '') + '</p></div>';
  if (C.site) h += '<div class="epp-card"><h3>Easy Peasy English Website</h3><a class="epp-btn alt" href="' + esc(C.site) + '">Back To The Website</a></div>';
  h += '<div class="epp-card"><h3>Start Again</h3><button class="epp-btn danger" data-act="reset">Erase Everything On This Phone</button></div>';
  return h;
};

V.code = function () {
  if (hasCode()) return head('Access Code', 'home') + '<div class="epp-card"><h3>Your Planner Is Open</h3><p class="epp-ok">Active: <code>' + esc(S.code) + '</code></p><p>Use the same code on your other phone or laptop to see the same pages there.</p><button class="epp-btn" data-act="go" data-to="home">Go To My Planner</button></div>';
  return head('Access Code', 'home') + '<div class="epp-card"><p>Write the code you received.</p><p class="epp-ur">جو کوڈ آپ کو ملا ہے وہ یہاں لکھیں۔</p><input id="codein" placeholder="EP-XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="epp-btn big" data-act="verify">Unlock</button><p id="codemsg" class="epp-err">' + esc(lockMsg || '') + '</p></div>' + lockCard('', 1);
};

/* ---------- router ---------- */
/* ---------- icons ---------- */
var IC = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', words: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13',
  units: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2', review: 'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 13h4',
  assess: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', goals: 'M5 21V4M5 4h11l-2 4 2 4H5', voice: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  lib: 'M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 .8-3.2 13.2L14 19z', base: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2', index: 'M4 18l3-12 3 12M5 14h4M14 6h6l-6 12h6',
  puzzles: 'M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z', notes: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  stickers: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', pledge: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  flame: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z', guide: 'M4 5h16v11H9l-5 4z', share: 'M12 3v12M8 7l4-4 4 4M5 13v7h14v-7', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7', timer: 'M12 8v5l3 2M9 2h6M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', print: 'M7 9V3h10v6M7 17H4v-6h16v6h-3M7 14h10v7H7z', cert: 'M4 5h16v11H4zM8 21l4-3 4 3v-5H8zM8 9h8', palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5zM7.5 11h.01M10 7.5h.01M14 7.5h.01M16.5 11h.01'
};
function icon(n) { if (n === 'more') return '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/></svg>'; return '<svg viewBox="0 0 24 24"><path d="' + (IC[n] || IC.home) + '"/></svg>'; }

/* ---------- top bar, dock, guide button ---------- */
function markHtml() { return '<div class="epp-mark lg"><img src="' + esc(C.assets + 'logo-mark.png') + '" alt="Easy Peasy English"></div>'; }
function topbar() {
  var st = stats();
  return '<div class="epp-bar">' + markHtml() + '<div class="epp-brand"><b>' + (KIDS ? 'Adventure Planner' : 'Easy Peasy Planner') + '</b><span>' + (KIDS ? 'Learn &amp; Have Fun' : 'Six Months To Fluency') + '</span></div>'
    + '<button class="epp-chipbtn" data-act="go" data-to="dash" aria-label="Streak">' + icon('flame') + '<span>' + st.streak + '</span></button><button class="epp-chipbtn" data-act="gopen" aria-label="Guide">' + icon('guide') + '<span>Guide</span></button>' + ('' + '<button class="epp-chipbtn" data-act="thememenu" aria-label="Colour theme">' + icon('palette') + '<span>Theme</span></button>') + '</div>';
}
function dock(v) {
  var items = [['home', 'Home', 'home'], ['day/' + todayN(), 'Today', 'today'], ['review', KIDS ? 'Cards' : 'Review', 'review'], ['dash', 'Dashboard', 'progress'], ['more', 'More', 'more']];
  return '<nav class="epp-dock" aria-label="Menu">' + items.map(function (i) { var on = i[0].split('/')[0] === v || (i[0] === 'dash' && v === 'progress'); var ur = UIUR[i[1]] || ''; return '<button class="' + (on ? 'on' : '') + '" data-act="go" data-to="' + i[0] + '">' + icon(i[2]) + '<span>' + i[1] + '</span>' + (ur ? '<small class="epp-ur">' + ur + '</small>' : '') + '</button>'; }).join('') + '</nav>';
}
function fab() { return '<button class="epp-fab' + (S.tour && S.tour.seen ? '' : ' pulse') + '" data-act="gopen" aria-label="Ask Peasy">' + (window.EPPChars ? window.EPPChars.svg('peasy', 'happy') : '') + '</button>'; }

/* ---------- Peasy guide: tour and questions, in Urdu ---------- */
var TOUR_A = [
  ['home', '.epp-bar|.epp-side', 'Hello! I am Peasy. Let me show you how to use this planner.', 'السلام علیکم! میں پیزی ہوں۔ آئیں میں آپ کو دکھاتی ہوں کہ یہ پلانر کیسے استعمال کرنا ہے۔'],
  ['home', '.epp-ring', 'This ring is your journey. It fills as you finish days.', 'یہ آپ کا سفر ہے۔ جتنے دن مکمل ہوں گے، یہ دائرہ بھرتا جائے گا۔'],
  ['home', '.t-check', 'This is your list for today. Each circle fills as you finish a task.', 'یہ آج کی فہرست ہے۔ ہر کام مکمل ہونے پر دائرہ بھر جاتا ہے۔'],
  ['home', '.t-dial', 'Drag the needle to set how many minutes you practised.', 'سوئی کو گھما کر بتائیں کہ آج آپ نے کتنے منٹ مشق کی۔'],
  ['home', '.t-glass', 'These are your five word slots for today. Each word you write fills one.', 'یہ آج کے پانچ الفاظ کے خانے ہیں۔ آپ جو لفظ لکھتے ہیں، ایک خانہ بھر جاتا ہے۔'],
  ['home', '.t-dial .cnt', 'Use plus and minus to add minutes. Hold plus to go faster.', 'منٹ بڑھانے یا گھٹانے کے لیے پلس اور مائنس دبائیں۔ پلس کو دبائے رکھیں تو تیزی سے بڑھتا ہے۔'],
  ['home', '.t-medals', 'Every day you finish lights a medal for the week.', 'جو دن آپ مکمل کرتے ہیں، اس ہفتے کا ایک تمغہ روشن ہو جاتا ہے۔'],
  ['day/1', '.epp-task', 'Read today\'s task here first.', 'یہاں آج کا کام لکھا ہوتا ہے۔ پہلے اسے غور سے پڑھیں۔'],
  ['day/1', '.epp-wrow', 'Write new words, their meanings and your own sentence here.', 'نئے الفاظ، ان کے معنی اور اپنا جملہ یہاں لکھیں۔ چھوٹے بٹن سے لفظ سن بھی سکتے ہیں۔'],
  ['day/1', '.epp-sticky .epp-btn', 'When you are done, tap this button to finish the day.', 'جب کام ہو جائے تو یہ بٹن دبائیں۔ آپ کا دن مکمل ہو جائے گا۔'],
  ['review', '#rv-body', 'Smart Review brings your old words back as cards, just when you need them.', 'اسمارٹ ریویو میں آپ کے پرانے الفاظ کارڈ کی شکل میں عین وقت پر سامنے آتے ہیں۔ کارڈ پلٹ کر معنی دیکھیں۔'],
  ['progress', '#rep-box', 'Write your email here and your weekly report will arrive in your Gmail.', 'یہاں اپنا ای میل لکھیں تو ہر ہفتے آپ کی رپورٹ آپ کے جی میل پر آئے گی۔'],
  ['home', '.epp-dock|.epp-side', 'Use this menu to go anywhere. I am always here in the pink button. Well done!', 'اس مینو سے کسی بھی صفحے پر جائیں۔ میں ہر وقت گلابی بٹن میں موجود ہوں۔ شاباش!']
];
var TOUR_K = [
  ['home', '.epp-bar|.epp-side', 'Hello! I am Peasy. Let us start our English adventure.', 'السلام علیکم! میں پیزی ہوں۔ آئیں ہم انگریزی کی مزے دار مہم شروع کریں۔'],
  ['home', '.epp-ring', 'Every day you finish fills this ring.', 'جو دن آپ مکمل کریں گے، یہ دائرہ بھرتا جائے گا۔'],
  ['home', '.t-scene .epp-btn|.t-check', 'Tap here to open today\'s page.', 'آج کا صفحہ کھولنے کے لیے یہاں دبائیں۔'],
  ['day/1', '.epp-listen', 'Tap this green button and I will read the task to you.', 'یہ ہرا بٹن دبائیں تو میں آپ کو آج کا کام پڑھ کر سناؤں گی۔'],
  ['day/1', '.epp-chips', 'Tap a word to hear it. Say it after me!', 'کسی بھی لفظ کو دبائیں تو اس کی آواز سنائی دے گی۔ میرے بعد دہرائیں!'],
  ['day/1', '.epp-sticky .epp-btn', 'When you finish, tap here and get a sticker!', 'کام ختم ہو جائے تو یہاں دبائیں اور اسٹیکر پائیں!'],
  ['review', '#rv-body', 'Here the words come back as cards. Flip them to see the meaning.', 'یہاں الفاظ کارڈ کی شکل میں واپس آتے ہیں۔ معنی دیکھنے کے لیے کارڈ پلٹیں۔'],
  ['home', '.epp-dock|.epp-side', 'Use this menu to go anywhere. I am always here. Well done!', 'نیچے والی پٹی سے کہیں بھی جائیں۔ میں ہمیشہ یہیں ہوں۔ شاباش!']
];
var FAQ = [
  ['How do I fill today\'s page?', 'آج کا صفحہ کیسے بھروں؟', 'Tap Today at the bottom. Read the task, fill in your words and notes, then tap the big button to finish the day.', 'نیچے "Today" دبائیں۔ کام پڑھیں، اپنے الفاظ اور نوٹس بھریں، پھر بڑا بٹن دبا کر دن مکمل کریں۔'],
  ['How does review work?', 'دہرائی کیسے ہوتی ہے؟', 'Words you save come back after 1, 3, 7, 14 and 30 days. Open Review and flip the cards.', 'آپ کے لکھے ہوئے الفاظ ایک، تین، سات، چودہ اور تیس دن بعد دوبارہ آتے ہیں۔ "Review" کھولیں اور کارڈ پلٹ کر دیکھیں۔'],
  ['How do I record my voice?', 'اپنی آواز کیسے ریکارڈ کروں؟', 'Tap Record, allow the microphone, speak, then tap Stop. Recordings stay on your phone only.', '"Record" دبائیں، مائیکروفون کی اجازت دیں، بولیں، پھر "Stop" دبائیں۔ ریکارڈنگ صرف آپ کے فون میں رہتی ہے۔'],
  ['How do I put the planner on my phone?', 'پلانر فون پر کیسے لگاؤں؟', 'On iPhone tap Share, then Add To Home Screen. On Android open the browser menu and tap Install App.', 'آئی فون پر "Share" اور پھر "Add To Home Screen" دبائیں۔ اینڈرائیڈ پر براؤزر مینو میں "Install App" دبائیں۔'],
  ['How do I get my report by email?', 'رپورٹ ای میل پر کیسے آئے؟', 'Open Progress, write your email, and tap the confirm button in your inbox. Then the report comes every week.', '"Progress" کھولیں، اپنا ای میل لکھیں، اور اپنے ان باکس میں آنے والا تصدیق کا بٹن دبائیں۔ پھر ہر ہفتے رپورٹ آئے گی۔'],
  ['What is the access code?', 'رسائی کوڈ کیا ہے؟', 'The first week is open. To open the rest, message us on WhatsApp and you will get a code.', 'پہلا ہفتہ کھلا ہے۔ باقی حصہ کھولنے کے لیے ہمیں واٹس ایپ پر پیغام کریں، آپ کو کوڈ مل جائے گا۔']
];
var GUIDE = null, spotEl = null;
function tourSteps() { return KIDS ? TOUR_K : TOUR_A; }
function guideSpeak(en, ur, key) {
  var items = [], haveUr = M.audio && M.audio[key + '-ur'];
  if (haveUr || pickVoice('ur')) items.push({ t: ur, lang: 'ur', key: key + '-ur' }); else items.push({ t: en, lang: 'en', key: key + '-en' });
  playItems(items);
}
function guideClose() { stopVoice(); var g = document.getElementById('epp-guide'); if (g) g.remove(); if (spotEl) { spotEl.remove(); spotEl = null; } GUIDE = null; window.removeEventListener('resize', spotUpdate); window.removeEventListener('scroll', spotUpdate, true); }
function tourEl(sel) { var a = String(sel).split('|'), i, el; for (i = 0; i < a.length; i++) { el = document.querySelector('#epp-app ' + a[i]) || document.querySelector(a[i]); if (el && el.getBoundingClientRect().width > 0) return el; } return null; }
function spotUpdate() {
  if (!GUIDE || GUIDE.mode !== 'tour') return; var st = tourSteps()[GUIDE.i], el = st && tourEl(st[1]);
  if (!spotEl) { spotEl = document.createElement('div'); spotEl.className = 'epp-spot'; document.body.appendChild(spotEl); }
  if (!el) { spotEl.style.opacity = 0; return; } var r = el.getBoundingClientRect(), pad = 8; spotEl.style.opacity = 1;
  spotEl.style.left = (r.left - pad) + 'px'; spotEl.style.top = (r.top - pad) + 'px'; spotEl.style.width = (r.width + pad * 2) + 'px'; spotEl.style.height = Math.min(r.height + pad * 2, window.innerHeight * 0.6) + 'px';
}
function guideEnsure() {
  var g = document.getElementById('epp-guide'); if (g) return g;
  g = document.createElement('div'); g.id = 'epp-guide'; g.className = 'epp-guide' + (KIDS ? ' kidsg' : ''); document.body.appendChild(g);
  g.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; guideAct(b.dataset.g, b.dataset.v); });
  return g;
}
function guideRender() {
  if (!GUIDE) return; var g = guideEnsure(), face = window.EPPChars ? window.EPPChars.svg('peasy', GUIDE.ex || 'happy') : '', h = '';
  g.className = 'epp-guide' + (KIDS ? ' kidsg' : ''); g.innerHTML = '<button class="gx" data-g="close" aria-label="Close">&times;</button><div class="gc">' + face + '</div><div class="gt">' + GUIDE.html + '</div>';
}
function guideAct(a, v) {
  if (a === 'close') { if (GUIDE && GUIDE.mode === 'tour') { S.tour = S.tour || {}; S.tour.seen = 1; save(); } return guideClose(); }
  if (a === 'tour') return tourStart();
  if (a === 'next') return tourGo(GUIDE.i + 1);
  if (a === 'prev') return tourGo(Math.max(0, GUIDE.i - 1));
  if (a === 'hear') { var st = tourSteps()[GUIDE.i]; return GUIDE.mode === 'tour' ? guideSpeak(st[2], st[3], 'tour-' + C.type + '-' + (GUIDE.i + 1)) : guideSpeak(GUIDE.en, GUIDE.ur, GUIDE.key || 'x'); }
  if (a === 'menu') return guideMenu();
  if (a === 'faq') { var f = FAQ[+v]; GUIDE = { mode: 'faq', ex: 'wave', en: f[2], ur: f[3], key: 'faq-' + (+v + 1), html: '<div class="gn">Peasy Says</div><div class="gu epp-ur">' + esc(f[3]) + '</div><div class="ge">' + esc(f[2]) + '</div><div class="gb"><button class="epp-btn alt" data-g="hear">Hear It</button><button class="epp-btn alt" data-g="menu">All Questions</button></div>' }; guideRender(); return guideSpeak(f[2], f[3], 'faq-' + (+v + 1)); }
}
function guideMenu() {
  stopVoice(); if (spotEl) { spotEl.remove(); spotEl = null; }
  GUIDE = { mode: 'menu', ex: 'happy', html: '<div class="gn">Ask Peasy</div><div class="gu epp-ur">آپ کیا جاننا چاہتے ہیں؟</div><div class="gb" style="flex-direction:column;align-items:stretch"><button class="epp-btn gold" data-g="tour">Show Me The Tour</button>' + FAQ.map(function (f, i) { return '<button class="epp-btn alt" data-g="faq" data-v="' + i + '">' + esc(f[0]) + '</button>'; }).join('') + '</div>' };
  guideRender(); var g = document.getElementById('epp-guide'); if (g) { g.style.maxHeight = '80vh'; g.style.overflow = 'auto'; }
}
function guideOpen() { if (GUIDE) return guideClose(); guideMenu(); }
function tourStart() { S.tour = S.tour || {}; GUIDE = { mode: 'tour', i: 0 }; window.addEventListener('resize', spotUpdate); window.addEventListener('scroll', spotUpdate, true); tourGo(0); }
function tourGo(i) {
  var steps = tourSteps(); if (i >= steps.length) { S.tour = S.tour || {}; S.tour.seen = 1; save(); var g = document.getElementById('epp-guide'); GUIDE = { mode: 'done', ex: 'wave', html: '<div class="gn">Peasy Says</div><div class="gu epp-ur">شاباش! اب آپ تیار ہیں۔ کوئی بھی سوال ہو تو میرے بٹن پر دبائیں۔</div><div class="ge">Well done! You are ready. Tap my button any time you have a question.</div><div class="gb"><button class="epp-btn" data-g="close">Start Learning</button></div>' }; if (spotEl) { spotEl.remove(); spotEl = null; } guideRender(); return guideSpeak('Well done! You are ready.', 'شاباش! اب آپ تیار ہیں۔', 'tour-' + C.type + '-done'); }
  var st = steps[i]; GUIDE = { mode: 'tour', i: i, ex: ['wave', 'happy', 'wow', 'think', 'happy', 'wow', 'happy', 'wave', 'happy', 'happy', 'wow', 'happy', 'wave'][i % 13] };
  var dots = '<div class="gd">' + steps.map(function (s, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
  GUIDE.html = dots + '<div class="gn">Step ' + (i + 1) + ' Of ' + steps.length + '</div><div class="gu epp-ur">' + esc(st[3]) + '</div><div class="ge">' + esc(st[2]) + '</div><div class="gb">' + (i > 0 ? '<button class="epp-btn alt" data-g="prev">Back</button>' : '') + '<button class="epp-btn alt" data-g="hear">Hear</button><button class="epp-btn" data-g="next">' + (i === steps.length - 1 ? 'Finish' : 'Next') + '</button></div>';
  var want = st[0], cur = (location.hash || '#home').replace('#', '');
  if (cur.split('/')[0] !== want.split('/')[0] || (want.indexOf('/') > 0 && cur !== want)) { location.hash = want; }
  setTimeout(function () {
    if (!GUIDE || GUIDE.i !== i) return; var el = tourEl(st[1]); if (el) { var r = el.getBoundingClientRect(); window.scrollBy({ top: r.top - window.innerHeight * 0.22, behavior: 'smooth' }); }
    guideRender(); setTimeout(spotUpdate, 420); guideSpeak(st[2], st[3], 'tour-' + C.type + '-' + (i + 1));
  }, 650);
}
function guideOffer() {
  if (S.tour && (S.tour.seen || S.tour.offered)) return; S.tour = S.tour || {}; S.tour.offered = 1; save();
  setTimeout(function () { if (GUIDE) return; GUIDE = { mode: 'offer', ex: 'wave', html: '<div class="gn">Peasy Says</div><div class="gu epp-ur">السلام علیکم! کیا میں آپ کو دکھاؤں کہ پلانر کیسے استعمال کرنا ہے؟</div><div class="ge">Hello! Shall I show you how to use the planner?</div><div class="gb"><button class="epp-btn gold" data-g="tour">Yes, Show Me</button><button class="epp-btn alt" data-g="close">Later</button></div>' }; guideRender(); guideSpeak('Hello! Shall I show you how to use the planner?', 'السلام علیکم! کیا میں آپ کو دکھاؤں کہ پلانر کیسے استعمال کرنا ہے؟', 'tour-' + C.type + '-offer'); }, 900);
}

/* ---------- coach (adults home) ---------- */
function coach() {
  var st = stats(), due = revDue().length, last = Object.keys(S.days).map(function (k) { return S.days[k].dt || ''; }).sort().pop(), gap = 0;
  if (last) gap = Math.round((new Date(today() + 'T00:00:00') - new Date(last + 'T00:00:00')) / 86400000);
  if (!st.done) return ['Welcome! Start with Day 1. Even ten minutes is enough.', 'خوش آمدید! دن 1 سے شروع کریں۔ دس منٹ بھی کافی ہیں۔', 'wave'];
  if (gap >= 3) return ['Welcome back! One short page today is enough to start again.', 'خوش آمدید! دوبارہ شروع کرنے کے لیے آج ایک چھوٹا صفحہ کافی ہے۔', 'happy'];
  if (st.streak >= 7) return ['Seven days in a row! You are building a real habit.', 'لگاتار سات دن! آپ سچ مچ ایک عادت بنا رہے ہیں۔', 'wow'];
  if (due > 0) return ['You have ' + plural(due, 'word') + ' to review. It takes only two minutes.', 'آپ کے ' + due + ' الفاظ دہرانے والے ہیں۔ صرف دو منٹ لگیں گے۔', 'think'];
  if (st.streak >= 3) return ['Three days in a row. Keep going!', 'لگاتار تین دن! جاری رکھیں۔', 'happy'];
  return ['Do today\'s page and tick it off. Small steps win.', 'آج کا صفحہ کریں اور نشان لگائیں۔ چھوٹے قدم ہی جیت دلاتے ہیں۔', 'smile'];
}
function coachCard() { var c = coach(); return '<div class="epp-card epp-coach" data-act="coachsay"><div class="cc">' + (window.EPPChars ? window.EPPChars.svg('peasy', c[2]) : '') + '</div><div class="ct"><p class="epp-mono">Peasy Says</p><b>' + esc(c[0]) + '</b><span class="epp-ur">' + esc(c[1]) + '</span></div></div>'; }

/* ---------- smart review (flash cards) ---------- */
var RV = { q: [], i: 0, flip: false, n: 0, loaded: false, pool: [] };
var BOX = [1, 3, 7, 14, 30];
function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
function revPool() { if (!KIDS) { var seen = {}, out = []; allWords().forEach(function (w) { var k = w.w.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push({ w: w.w, m: w.m, s: w.s }); } }); books().forEach(function (b) { b.words.forEach(function (w) { var k = String(w.w).toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push({ w: w.w, m: w.m, s: 'From: ' + b.title }); } }); }); return out; } return RV.pool; }
function revDue() {
  var rev = S.rev || {}, t = today(), due = [], fresh = [];
  revPool().forEach(function (c) { var r = rev[c.w.toLowerCase()]; if (!r) fresh.push(c); else if (r.next <= t) due.push(c); });
  var left = Math.max(0, 8 - ((S.revnew && S.revnew[t]) || 0)); return due.concat(fresh.slice(0, left));
}
function revLoadKids(cb) {
  var cur = unitOf(stats().cur), us = [], k = 0; for (var u = 1; u <= cur; u++) if (isOpen(gnum(u, 1))) us.push(u); RV.pool = [];
  (function nx() { if (k >= us.length) return cb(); getUnit(us[k++], function (un) { if (un) un.words.forEach(function (w) { RV.pool.push({ w: w, m: (un.wur || {})[w] || '', s: '' }); }); nx(); }); })();
}
V.review = function () {
  var h = head(KIDS ? 'Word Cards' : 'Smart Review', 'home', KIDS ? 'Flip the cards and play with your words' : 'Your own words come back at the right time') + '<div id="rv-body"><div class="epp-card"><p class="epp-muted">Loading...</p></div></div>';
  setTimeout(function () { var go2 = function () { RV.q = revDue(); RV.i = 0; RV.flip = false; RV.n = 0; revDraw(); }; if (KIDS) revLoadKids(go2); else go2(); }, 0);
  return h;
};
function revDraw() {
  var b = $('#rv-body'); if (!b) return;
  if (!revPool().length) { b.innerHTML = '<div class="epp-card"><h3>No Words Yet</h3><p>' + (KIDS ? 'Open a month and the words will appear here as cards.' : 'Write words on the daily pages. They come back here as review cards.') + '</p><button class="epp-btn" data-act="go" data-to="day/' + stats().cur + '">Open Today\'s Page</button></div>'; return; }
  if (RV.i >= RV.q.length) { var nd = revPool().filter(function (c) { var r = (S.rev || {})[c.w.toLowerCase()]; return r && r.next > today(); }).length; b.innerHTML = '<div class="epp-card epp-center"><div class="epp-char big" style="width:110px">' + (window.EPPChars ? window.EPPChars.svg('peasy', 'wow') : '') + '</div><h3>' + (RV.n ? 'All Done For Today' : 'Nothing Due Right Now') + '</h3><p class="epp-muted">' + (RV.n ? 'You reviewed ' + RV.n + ' words.' : 'Come back tomorrow for new cards.') + ' ' + nd + ' words are resting until their next day.</p><p class="epp-ur">' + (RV.n ? 'آج کی دہرائی مکمل! شاباش۔' : 'ابھی کوئی کارڈ باقی نہیں۔ کل دوبارہ آئیں۔') + '</p><button class="epp-btn" data-act="go" data-to="home">Back Home</button></div>'; return; }
  var c = RV.q[RV.i], pc = KIDS ? pic(c.w) : '';
  b.innerHTML = '<p class="epp-mono epp-center">Card ' + (RV.i + 1) + ' Of ' + RV.q.length + '</p><div class="epp-fc' + (RV.flip ? ' flip' : '') + '" data-act="rvflip"><div class="in"><div class="fa">' + pc + '<b>' + esc(c.w) + '</b><button type="button" class="epp-ico" style="width:46px;margin-top:10px" data-act="rvsay" aria-label="Hear">&#9654;</button><p class="epp-muted">Tap the card to see the meaning</p></div><div class="fb"><p class="epp-mono">Meaning</p><h3' + (/[\u0600-\u06ff]/.test(c.m || '') ? ' class="epp-ur"' : '') + '>' + esc(c.m || 'No meaning saved') + '</h3>' + (c.s ? '<p class="epp-muted">' + esc(c.s) + '</p>' : '') + '</div></div></div>'
    + (RV.flip ? '<div class="epp-row"><button class="epp-btn alt" data-act="rvgrade" data-g="0">Again</button><button class="epp-btn" data-act="rvgrade" data-g="1">Good</button><button class="epp-btn gold" data-act="rvgrade" data-g="2">Easy</button></div>' : '<p class="epp-muted epp-center">How well do you know it? Flip first.</p>');
}
function revGrade(g) {
  var c = RV.q[RV.i], k = c.w.toLowerCase(), t = today(); S.rev = S.rev || {}; S.revnew = S.revnew || {}; S.revlog = S.revlog || {};
  var r = S.rev[k]; if (!r) { r = S.rev[k] = { box: 0, next: t }; S.revnew[t] = (S.revnew[t] || 0) + 1; }
  if (g === 0) { r.box = 0; r.next = t; RV.q.push(c); } else { r.box = Math.min(4, r.box + (g === 2 ? 2 : 1)); r.next = addDays(t, BOX[r.box]); }
  if (g !== 0) { RV.n++; S.revlog[t] = (S.revlog[t] || 0) + 1; }
  save(); RV.i++; RV.flip = false; revDraw();
}

/* ---------- focus timer ---------- */
var TM = { n: 0, total: 0, left: 0, run: false, id: 0 };
function timerCard(n) {
  var mins = +S.profile.mins || (KIDS ? 10 : 20); if (TM.n !== n || !TM.total || (!TM.run && TM.left === TM.total)) { clearInterval(TM.id); TM = { n: n, total: mins * 60, left: mins * 60, run: false, id: 0 }; }
  var r = 52, c = 2 * Math.PI * r;
  return '<div class="epp-card epp-timer"><div class="tr"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle id="tm-fg" class="fg" cx="60" cy="60" r="52" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - TM.left / TM.total)) + '" transform="rotate(-90 60 60)"/></svg><div class="td" id="tm-d">' + tmFmt() + '</div></div><div class="tb"><p class="epp-mono">Focus Timer</p><p class="epp-muted">' + (KIDS ? 'Practise until the ring is empty.' : 'Practise without distractions. Your minutes are added for you.') + '</p><button class="epp-btn" id="tm-go" data-act="tmgo">' + (TM.run ? 'Pause' : 'Start') + '</button><button class="epp-btn alt" data-act="tmadd">Add Time Done</button><button class="epp-btn alt" data-act="tmreset">Reset</button></div></div>';
}
function tmFmt() { var m = Math.floor(TM.left / 60), s = TM.left % 60; return ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2); }
function tmDraw() { var d = $('#tm-d'), f = $('#tm-fg'), g = $('#tm-go'); if (d) d.textContent = tmFmt(); if (f) f.setAttribute('stroke-dashoffset', 2 * Math.PI * 52 * (1 - TM.left / TM.total)); if (g) g.textContent = TM.run ? 'Pause' : 'Start'; }
function tmAdd(auto, quiet) {
  var el = Math.floor((TM.total - TM.left) / 60); if (auto) el = Math.round(TM.total / 60); if (el < 1) { if (!quiet) toast('Practise For One Minute First'); return; } var d = D(TM.n); d.mins = (+d.mins || 0) + el; save();
  TM.left = TM.total; TM.run = false; clearInterval(TM.id); tmDraw(); var m = $('input[data-bind="days.' + TM.n + '.mins"]'); if (m) m.value = d.mins; if (!quiet) toast(el + (el === 1 ? ' Minute' : ' Minutes') + ' Added To Today');
}
function toast(t) { var d = document.createElement('div'); d.className = 'epp-pop'; d.innerHTML = '<div><b>' + esc(t) + '</b></div>'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1500); }
function tmGo() {
  if (TM.run) { TM.run = false; clearInterval(TM.id); return tmDraw(); } TM.run = true; TM.end = Date.now() + TM.left * 1000;
  TM.id = setInterval(function () { TM.left = Math.max(0, Math.round((TM.end - Date.now()) / 1000)); if (TM.left <= 0) { try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} playItems([{ t: 'Time is up. Well done!', lang: 'en', key: '' }]); tmAdd(true); return; } tmDraw(); }, 1000); tmDraw();
}

/* ---------- progress dashboard ---------- */
var LEVELS_A = ['Beginner', 'Explorer', 'Practiser', 'Speaker', 'Storyteller', 'Communicator', 'Confident Voice', 'Fluent Voice'];
var LEVELS_K = ['Little Star', 'Word Explorer', 'Word Collector', 'Brave Speaker', 'Story Friend', 'Super Reader', 'Word Hero', 'English Champion'];
function xpInfo() {
  var st = stats(), rv = 0; Object.keys(S.revlog || {}).forEach(function (k) { rv += S.revlog[k]; });
  var xp = st.done * 20 + st.words * 2 + Math.floor(st.mins / 5) + rv + books().filter(function (b) { return b.status === 'done'; }).length * 50, L = 1 + Math.floor(Math.sqrt(xp / 40)), lo = 40 * (L - 1) * (L - 1), hi = 40 * L * L, names = KIDS ? LEVELS_K : LEVELS_A;
  return { xp: xp, L: L, name: names[Math.min(L - 1, names.length - 1)], pct: Math.min(1, (xp - lo) / (hi - lo)), to: hi - xp };
}
function bestStreak() { var ds = {}; Object.keys(S.days).forEach(function (k) { if (S.days[k].done && S.days[k].dt) ds[S.days[k].dt] = 1; }); var ks = Object.keys(ds).sort(), best = 0, run = 0, prev = ''; ks.forEach(function (k) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }); return best; }
function medals() {
  var st = stats(), bs = bestStreak(), fl = S.flags || {};
  return [['First Step', 'Finish Day 1', st.done >= 1], ['Three In A Row', 'Practise 3 days in a row', bs >= 3], ['Seven Day Streak', 'Practise 7 days in a row', bs >= 7], ['One Month', '30 days finished', st.done >= 30], KIDS ? ['50 Words', 'Know 50 words', st.words >= 50] : ['100 Words', 'Save 100 words', st.words >= 100], ['Ten Hours', '600 minutes practised', st.mins >= 600], ['My Voice', 'Record your voice', !!fl.voice], ['Halfway', 'Finish half the journey', st.done >= TOTAL / 2], ['Finisher', 'Finish every day', st.complete]];
}
function medalSvg(on) { return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="' + (on ? '#e6c27b' : '#d8cfc6') + '" stroke="' + (on ? '#b98a3e' : '#b8aea4') + '" stroke-width="3"/><path d="M24 12l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L24 30.4l-7.2 4 1.4-8.1-5.9-5.7 8.1-1.2z" fill="#fff"/></svg>'; }
function skillAxes() { return KIDS ? [['word', 'Words'], ['listen', 'Listening'], ['speak', 'Speaking'], ['read', 'Reading'], ['write', 'Writing'], ['play', 'Play']] : [['listen', 'Listening'], ['speak', 'Speaking'], ['read', 'Reading'], ['write', 'Writing'], ['vocab', 'Vocabulary'], ['grammar', 'Grammar']]; }
function skillPractice() { var tot = {}, dn = {}; for (var n = 1; n <= TOTAL; n++) { var t = dayType(n); tot[t] = (tot[t] || 0) + 1; if (S.days[n] && S.days[n].done) dn[t] = (dn[t] || 0) + 1; } return skillAxes().map(function (a) { return (dn[a[0]] || 0) / (tot[a[0]] || 1); }); }
function skillCando() {
  if (KIDS || !M.library || !M.library.cando) return null; var w = (S.assess && Object.keys(S.assess.end || {}).length) ? 'end' : ((S.assess && Object.keys(S.assess.start || {}).length) ? 'start' : null); if (!w) return null; var o = S.assess[w] || {}, sec = [0, 0, 0, 0];
  Object.keys(o).forEach(function (k) { var m = k.match(/^q(\d)(\d)$/); if (m) sec[+m[1]] += +o[k] || 0; });
  return [sec[0] / 25, sec[1] / 25, sec[2] / 25, sec[3] / 25, kCount() / 40, null];
}
function radar() {
  var ax = skillAxes(), a = skillPractice(), b = skillCando(), cx = 150, cy = 140, R = 92, n = ax.length;
  function pt(i, v) { var an = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(an) * R * v, cy + Math.sin(an) * R * v]; }
  var g = '', i, k; for (k = 1; k <= 4; k++) { g += '<polygon class="gr" points="' + ax.map(function (_, j) { return pt(j, k / 4).join(','); }).join(' ') + '"/>'; }
  for (i = 0; i < n; i++) g += '<line class="ax" x1="' + cx + '" y1="' + cy + '" x2="' + pt(i, 1)[0] + '" y2="' + pt(i, 1)[1] + '"/>';
  var pa = a.map(function (v, j) { return pt(j, Math.max(.03, v)).join(','); }).join(' ');
  var pb = b ? b.map(function (v, j) { return pt(j, Math.max(.03, v == null ? 0 : v)).join(','); }).join(' ') : '';
  var lab = ax.map(function (x, j) { var p = pt(j, 1.2), anc = p[0] < cx - 6 ? 'end' : (p[0] > cx + 6 ? 'start' : 'middle'); return '<text x="' + p[0] + '" y="' + (p[1] + 3) + '" text-anchor="' + anc + '">' + x[1] + '</text>'; }).join('');
  return '<svg class="epp-radar" viewBox="-30 0 360 290">' + g + (b ? '<polygon class="pb" points="' + pb + '"/>' : '') + '<polygon class="pa" points="' + pa + '"/>' + lab + '</svg><p class="epp-muted epp-center"><b class="lg1">Shaded Area</b>: days practised in each skill' + (b ? ' &middot; <b class="lg2">Dashed Line</b>: my own can-do check' : '') + '</p>';
}
function weekBars() {
  var wk = [], t = new Date(today() + 'T00:00:00'), i; for (i = 7; i >= 0; i--) { var end = new Date(t); end.setDate(t.getDate() - i * 7); var s0 = new Date(end); s0.setDate(end.getDate() - 6); wk.push({ a: s0.getFullYear() + '-' + ('0' + (s0.getMonth() + 1)).slice(-2) + '-' + ('0' + s0.getDate()).slice(-2), b: end.getFullYear() + '-' + ('0' + (end.getMonth() + 1)).slice(-2) + '-' + ('0' + end.getDate()).slice(-2), m: 0 }); }
  Object.keys(S.days).forEach(function (k) { var d = S.days[k]; if (d.done && d.dt) wk.forEach(function (w) { if (d.dt >= w.a && d.dt <= w.b) w.m += +d.mins || 0; }); });
  var mx = Math.max.apply(null, wk.map(function (w) { return w.m; }).concat([30]));
  return '<div class="epp-bars">' + wk.map(function (w, j) { return '<div title="' + w.m + ' min"><i style="height:' + Math.max(3, Math.round(w.m / mx * 100)) + '%"></i><span>' + (j === 7 ? 'Now' : 'W' + (j - 7)) + '</span></div>'; }).join('') + '</div><p class="epp-muted epp-center">Minutes practised in each of the last 8 weeks</p>';
}
V.progress = function () {
  var st = stats(), x = xpInfo(), h = head('My Progress', 'home', 'Your journey in numbers');
  h += '<div class="epp-printable"><div class="epp-card"><div class="epp-lvl"><div class="epp-mark" style="width:54px;height:54px;font-size:1.3rem">' + x.L + '</div><div style="flex:1"><p class="epp-mono">Level ' + x.L + '</p><h3 style="margin:0">' + esc(x.name) + '</h3><div class="xp"><i style="width:' + Math.round(x.pct * 100) + '%"></i></div><p class="epp-muted" style="margin:4px 0 0">' + x.xp + ' XP &middot; ' + x.to + ' XP to the next level</p></div></div></div>';
  h += '<div class="epp-stats"><div><b>' + st.done + '</b><span>Days Done</span></div><div><b>' + st.streak + '</b><span>Streak</span></div><div><b>' + st.words + '</b><span>Words</span></div><div><b>' + Math.round(st.mins / 60 * 10) / 10 + '</b><span>Hours</span></div></div>';
  var ts2 = treeStage(), nxt = ts2 < 6 ? Math.ceil((ts2 + 1) * TOTAL / 7) - st.done : 0;
  h += '<div class="epp-card epp-treecard">' + treeSvg(ts2) + '<div><p class="epp-mono">My Growth Tree</p><h3>' + TREE_NAMES[ts2] + '</h3><p class="epp-muted">' + (ts2 < 6 ? nxt + ' more finished days and it grows again.' : 'Your tree is fully grown. What a journey!') + '</p></div></div>';
  h += '<div class="epp-card"><h3>' + (KIDS ? 'My Skills' : 'Skill Balance') + '</h3>' + radar() + '</div><div class="epp-card"><h3>Weekly Practice</h3>' + weekBars() + '</div>';
  h += '<div class="epp-card"><h3>Medals</h3><div class="epp-medals">' + medals().map(function (m) { return '<div class="epp-medal ' + (m[2] ? 'on' : '') + '">' + medalSvg(m[2]) + '<b>' + esc(m[0]) + '</b>' + esc(m[1]) + '</div>'; }).join('') + '</div></div></div>';
  h += '<div class="epp-card epp-share"><h3>Share My Progress</h3><p class="epp-muted">Make a picture of your progress to send to family and friends.</p><canvas id="sh-c" width="540" height="675"></canvas><div class="epp-row"><button class="epp-btn" data-act="shshare">' + 'Share Picture' + '</button><button class="epp-btn alt" data-act="print">Print Report</button></div></div>';
  h += '<div class="epp-card" id="rep-box"><h3>Progress Report To My Email</h3><p class="epp-muted">Loading...</p></div>';
  setTimeout(function () { shDraw($('#sh-c'), 0.5); repLoad(); }, 30);
  return h;
};

/* ---------- my dashboard: every graph on one page ---------- */
var DASH = { cal: 0, rng: 'days' };
var DUR = { 'Whole Journey': 'پورا سفر', 'Practice Graph': 'مشق کا گراف', 'Month By Month': 'ہر مہینے کی پیش رفت', 'Practice Calendar': 'مشق کا کیلنڈر', 'Skill Balance': 'مہارتوں کا توازن', 'My Skills': 'میری مہارتیں', 'How I Felt': 'مجھے کیسا لگا', 'Word Strength': 'الفاظ کتنے پکے ہیں', 'My Books': 'میری کتابیں', 'My Medals': 'میرے تمغے', 'Journey Map': 'سفر کا نقشہ', 'My Growth Tree': 'میرا درخت', 'Colours And Style': 'رنگ اور انداز' };
function dTile(cls, ic, title, chip, body) { return '<div class="epp-glasscard ' + cls + '"><div class="gh"><i>' + icon(ic) + '</i><b>' + esc(title) + (DUR[title] ? '<span class="epp-ur">' + DUR[title] + '</span>' : '') + '</b>' + (chip ? '<span class="chip">' + chip + '</span>' : '') + '</div>' + body + '</div>'; }
function byDate() { var o = {}; Object.keys(S.days).forEach(function (k) { var d = S.days[k]; if (d.done && d.dt) { var x = o[d.dt] = o[d.dt] || { m: 0, n: 0, day: +k }; x.m += +d.mins || 0; x.n++; } }); return o; }
function hm(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : ''); }
function dashSeries() {
  var o = byDate(), out = [], i, j, t = today();
  if (DASH.rng === 'days') { for (i = 13; i >= 0; i--) { var iso = addDays(t, -i), x = new Date(iso + 'T00:00:00'); out.push({ l: String(x.getDate()), full: fmt(iso), m: o[iso] ? o[iso].m : 0 }); } }
  else for (i = 7; i >= 0; i--) { var end = addDays(t, -i * 7), sum = 0; for (j = 0; j < 7; j++) { var q = o[addDays(end, -j)]; if (q) sum += q.m; } out.push({ l: i ? '-' + i : 'Now', full: fmt(addDays(end, -6)) + ' to ' + fmt(end), m: sum }); }
  return out;
}
function dashChart() {
  var s = dashSeries(), wk = DASH.rng === 'weeks', goal = goalMins() * (wk ? 7 : 1), W = window.innerWidth < 720 ? 360 : 640, H = 230, L = W < 400 ? 30 : 40, R = W < 400 ? 4 : 14, T = 16, B = 30, top = Math.max.apply(null, s.map(function (p) { return p.m; }).concat([goal])) * 1.15, stepv = top > 400 ? 120 : top > 160 ? 60 : top > 80 ? 30 : top > 40 ? 15 : 5, mx = Math.ceil(top / stepv) * stepv, bw = (W - L - R) / s.length, g = '', i, tot = 0, act = 0;
  function y(v) { return T + (H - T - B) * (1 - v / mx); }
  for (i = 0; i <= mx; i += stepv) g += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(i) + '" y2="' + y(i) + '"/><text x="' + (L - 8) + '" y="' + (y(i) + 4) + '" text-anchor="end">' + i + '</text>';
  s.forEach(function (p, k) { tot += p.m; if (p.m) act++; var x = L + k * bw, w = Math.min(34, bw * 0.62), h = p.m ? Math.max(3, y(0) - y(p.m)) : 0;
    g += (h ? '<rect class="br' + (p.m >= goal ? ' hit' : '') + '" x="' + (x + (bw - w) / 2) + '" y="' + (y(0) - h) + '" width="' + w + '" height="' + h + '" rx="' + Math.min(6, h / 2) + '"/>' : '') + '<text x="' + (x + bw / 2) + '" y="' + (H - 9) + '" text-anchor="middle"' + (k === s.length - 1 ? ' class="now"' : '') + '>' + p.l + '</text><rect class="ht" data-act="dashpt" data-v="' + esc(p.full + ': ' + hm(p.m)) + '" x="' + x + '" y="' + T + '" width="' + bw + '" height="' + (H - T) + '"><title>' + esc(p.full + ': ' + hm(p.m)) + '</title></rect>'; });
  g += '<line class="goal" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(goal) + '" y2="' + y(goal) + '"/>';
  return '<div class="epp-seg dseg"><button type="button" class="' + (wk ? '' : 'on') + '" data-act="dashrng" data-v="days">Last 14 Days</button><button type="button" class="' + (wk ? 'on' : '') + '" data-act="dashrng" data-v="weeks">Last 8 Weeks</button></div><svg class="dchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Minutes practised"><defs><linearGradient id="epp-dg" gradientUnits="userSpaceOnUse" x1="0" y1="' + T + '" x2="0" y2="' + (H - B) + '"><stop offset="0" stop-color="#a56bf0"/><stop offset="1" stop-color="#ff7eb6"/></linearGradient></defs>' + g + '</svg><p class="epp-muted" id="dash-pt">' + (tot ? hm(tot) + ' on ' + act + (wk ? ' active weeks' : ' active days') + '. Tap a bar to see it.' : 'Finish a day and its minutes appear here.') + '</p><p class="epp-muted dgl"><i></i>Goal: ' + hm(goal) + (wk ? ' a week' : ' a day') + '</p>';
}
function dashMonths() {
  var h = '<div class="dlay">', u, i, c, cur = unitOf(stats().cur);
  for (u = 1; u <= NU; u++) { c = 0; for (i = 1; i <= UD; i++) if (S.days[gnum(u, i)] && S.days[gnum(u, i)].done) c++; h += '<button data-act="go" data-to="unit/' + u + '" class="l' + u + (u === cur ? ' now' : '') + '"><span class="n">' + u + '</span><span class="a"><b>' + esc(M.unit_word) + ' ' + u + '</b><small>' + esc(M.unit_names[u - 1]) + '</small><span class="b"><i style="width:' + (c / UD * 100) + '%"></i></span></span><span class="c">' + c + '<small>/' + UD + '</small></span></button>'; }
  return h + '</div>';
}
function dashCal() {
  var t = new Date(today() + 'T00:00:00'), f = new Date(t.getFullYear(), t.getMonth() + DASH.cal, 1), o = byDate(), n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), pad = (f.getDay() + 6) % 7, h = '', i, cnt = 0;
  for (i = 0; i < 7; i++) h += '<small>' + DOW[i].charAt(0) + '</small>'; for (i = 0; i < pad; i++) h += '<span></span>';
  for (i = 1; i <= n; i++) { var iso = isoDate(new Date(f.getFullYear(), f.getMonth(), i)), d = o[iso]; if (d) cnt++; h += '<button class="' + (d ? 'on' : '') + (iso === today() ? ' now' : '') + '" ' + (d ? 'data-act="go" data-to="day/' + d.day + '" title="' + hm(d.m) + '"' : 'disabled') + '>' + i + '</button>'; }
  return { n: cnt, h: '<div class="wk"><button class="rb" data-act="dashcal" data-v="-1" aria-label="Previous month">&lsaquo;</button><b>' + f.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="rb" data-act="dashcal" data-v="1" aria-label="Next month"' + (DASH.cal >= 0 ? ' disabled' : '') + '>&rsaquo;</button></div><div class="dcal">' + h + '</div>' };
}
function dashRows(rows) { var mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1])); return '<div class="dmon slim">' + rows.map(function (r) { return '<div><span class="a">' + r[0] + '</span><span class="b"><i style="width:' + (r[1] / mx * 100) + '%"></i></span><span class="c">' + r[1] + '</span></div>'; }).join('') + '</div>'; }
function dashPace(st) {
  if (st.complete) return 'You finished every day. Well done!'; var o = byDate(), c = 0, i; for (i = 0; i < 14; i++) { var d = o[addDays(today(), -i)]; if (d) c += d.n; }
  if (c < 3) return 'Finish a few more days to see your finish date.'; return 'If you keep your pace of the last 14 days, you finish around ' + fmt(addDays(today(), Math.ceil((TOTAL - st.done) / (c / 14)))) + '.';
}
V.dash = function () {
  var st = stats(), x = xpInfo(), ms = medals(), got = ms.filter(function (m) { return m[2]; }).length, bk = KIDS ? [] : books(), bd = bk.filter(function (b) { return b.status === 'done'; }).length, rv = 0, k, h, cal = dashCal(), stg = treeStage();
  for (k in S.revlog || {}) rv += S.revlog[k];
  h = head('My Dashboard', 'home', 'All your progress on one page') + '<div class="epp-bento dash">' + orbs();
  h += '<div class="epp-glasscard d12 dtop">' + ring(st.done / TOTAL, Math.round(st.done / TOTAL * 100) + '%', 'Complete') + '<div class="dt"><p class="epp-mono">Whole Journey</p><h2>' + st.done + ' Of ' + TOTAL + ' Days</h2><p class="epp-muted">' + dashPace(st) + '</p><p class="lv"><b>Level ' + x.L + ' &middot; ' + esc(x.name) + '</b><span>' + x.to + ' XP to the next level</span></p><div class="cbar"><i style="width:' + Math.round(x.pct * 100) + '%"></i></div></div></div>';
  var kp = [['flame', st.streak, 'Day Streak'], ['goals', bestStreak(), 'Best Streak'], ['timer', hm(st.mins), 'Practised']].concat(KIDS ? [['stickers', st.done, 'Stickers']] : [['words', st.words, 'Words Saved']]).concat([['review', rv, 'Cards Reviewed']]).concat(KIDS ? [['cert', got, 'Medals']] : [['lib', bd, 'Books Finished']]);
  h += '<div class="d12 dkpi">' + kp.map(function (q) { return '<div class="epp-glasscard"><i class="kb">' + icon(q[0]) + '</i><b>' + q[1] + '</b><span>' + q[2] + '</span></div>'; }).join('') + '</div>';
  h += dTile('d12', 'progress', 'Practice Graph', 'Minutes', '<div id="dash-ch">' + dashChart() + '</div>');
  h += dTile('d6', 'units', 'Month By Month', '', dashMonths()) + dTile('d6', 'today', 'Practice Calendar', cal.n + (cal.n === 1 ? ' Day' : ' Days'), cal.h);
  h += dTile('d6', 'assess', KIDS ? 'My Skills' : 'Skill Balance', '', radar());
  var md = [0, 0, 0, 0, 0], mc = 0; doneList().forEach(function (n) { var v = +S.days[n].mood; if (v >= 1 && v <= 5) { md[v - 1]++; mc++; } });
  var bx = [0, 0, 0, 0, 0], rc = 0; for (k in S.rev || {}) { bx[Math.min(4, S.rev[k].box || 0)]++; rc++; }
  h += '<div class="d6 dstack">' + dTile('', 'words', 'Word Strength', rc + ' Cards', rc ? dashRows([['New', bx[0]], ['Learning', bx[1]], ['Growing', bx[2]], ['Strong', bx[3]], ['Mastered', bx[4]]]) : '<p class="epp-muted">Play your word cards. The words you remember move from New to Mastered.</p><button class="pill" data-act="go" data-to="review">' + (KIDS ? 'Word Cards' : 'Smart Review') + '</button>');
  h += dTile('', 'pledge', 'How I Felt', mc ? 'Average ' + st.mood : '', mc ? dashRows([['Great', md[4]], ['Good', md[3]], ['Okay', md[2]], ['Tricky', md[1]], ['Hard', md[0]]]) : '<p class="epp-muted">Mark how you felt on each day page and it shows here.</p>') + '</div>';
  h += dTile('d12', 'cert', 'My Medals', got + ' Of ' + ms.length, '<div class="epp-medals dmed">' + ms.map(function (m) { return '<div class="epp-medal ' + (m[2] ? 'on' : '') + '">' + medalSvg(m[2]) + '<b>' + esc(m[0]) + '</b>' + esc(m[1]) + '</div>'; }).join('') + '</div>');
  if (!KIDS) { var rd = bk.filter(function (b) { return b.status === 'reading'; }).slice(0, 4); h += dTile('d6', 'lib', 'My Books', bd + ' Of ' + goalBooks(), (rd.length ? '<div class="dmon">' + rd.map(function (b) { var p = b.pages ? Math.min(1, (+b.page || 0) / b.pages) : 0; return '<div><span class="a">' + esc(b.title) + '</span><span class="b"><i style="width:' + p * 100 + '%"></i></span><span class="c">' + Math.round(p * 100) + '%</span></div>'; }).join('') + '</div>' : '<p class="epp-muted">You are not reading a book right now.</p>') + '<button class="pill" data-act="go" data-to="shelf">My Bookshelf</button>'); }
  h += dTile(KIDS ? 'd12' : 'd6', 'stickers', 'My Growth Tree', TREE_NAMES[stg], '<div class="epp-treecard">' + treeSvg(stg) + '<p class="epp-muted">' + (stg < 6 ? Math.max(1, Math.ceil((stg + 1) * TOTAL / 7) - st.done) + ' more finished days and it grows again.' : 'Your tree is fully grown. What a journey!') + '</p></div>');
  var hm2 = heat().replace('<div class="epp-card"><h3>Journey Map</h3>', '').replace(/<\/div>$/, '');
  h += dTile('d12', 'units', 'Journey Map', st.done + ' Of ' + TOTAL, hm2) + dTile('d12', 'palette', 'Colours And Style', '', themeSwatches() + styleOpts()) + '</div>';
  return h + '<div class="epp-row"><button class="epp-btn" data-act="go" data-to="progress">Share Or Email My Report</button><button class="epp-btn alt" data-act="print">Print Dashboard</button></div>';
};

/* ---------- share card ---------- */
function shDraw(cv, k, cb) {
  if (!cv) return; var ctx = cv.getContext('2d'), W = 1080 * k, H = 1350 * k, st = stats(), x = xpInfo();
  function t(txt, px, py, size, col, wt, fam, al) { ctx.fillStyle = col; ctx.textAlign = al || 'center'; ctx.font = wt + ' ' + Math.round(size * k) + 'px ' + (fam || '"Plus Jakarta Sans",sans-serif'); ctx.fillText(txt, px * k, py * k); }
  var go2 = function () {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, KIDS ? '#ffd9ea' : '#7c3a8a'); g.addColorStop(1, KIDS ? '#cfe6ff' : '#3a1243'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; for (var yy = 30; yy < 1350; yy += 36) for (var xx = 30; xx < 1080; xx += 36) { ctx.beginPath(); ctx.arc(xx * k, yy * k, 2 * k, 0, 7); ctx.fill(); }
    var ink = KIDS ? '#5a2f66' : '#fff', sub = KIDS ? '#7a4a8c' : '#f0c9d8';
     t(KIDS ? 'My English Adventure' : 'My English Journey', 540, 215, 78, ink, '600', 'Outfit,sans-serif');
    t(showName(), 540, 300, 50, ink, '700');
    var box = [['Day ' + Math.min(st.done + (st.complete ? 0 : 1), TOTAL), 'OF ' + TOTAL], [String(st.streak), 'DAY STREAK'], [String(st.words), st.words === 1 ? 'WORD' : 'WORDS'], [String(Math.round(st.mins / 6) / 10), 'HOURS']];
    box.forEach(function (b, i) { var bx = 90 + (i % 2) * 460, by = 780 + Math.floor(i / 2) * 210; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx * k, by * k, 440 * k, 180 * k, 36 * k) : ctx.rect(bx * k, by * k, 440 * k, 180 * k); ctx.fill(); t(b[0], bx + 220, by + 100, 76, '#682872', '500', 'Outfit,sans-serif'); t(b[1], bx + 220, by + 150, 26, '#7a6a80', '500', 'Outfit,sans-serif'); });
    t('Level ' + x.L + ': ' + x.name, 540, 1235, 44, ink, '700'); t('easypeasyeng.net', 540, 1300, 32, sub, '500', 'Outfit,sans-serif');
    var lg = new Image(); lg.onload = function () { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(350 * k, 34 * k, 380 * k, 112 * k, 30 * k) : ctx.rect(350 * k, 34 * k, 380 * k, 112 * k); ctx.fill(); ctx.drawImage(lg, 385 * k, 50 * k, 310 * k, 80 * k); }; lg.src = C.assets + 'logo.png';
    var svg = window.EPPChars ? window.EPPChars.svg('peasy', 'happy').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" ') : '';
    if (!svg) return cb && cb(); var im = new Image(); im.onload = function () { ctx.drawImage(im, 340 * k, 330 * k, 400 * k, 440 * k); cb && cb(); }; im.onerror = function () { cb && cb(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  cv.width = W; cv.height = H; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('600 40px Outfit'), document.fonts.load('500 30px Outfit'), document.fonts.load('700 30px "Plus Jakarta Sans"')]).then(go2, go2); else go2();
}
function shShare() {
  var cv = document.createElement('canvas'); shDraw(cv, 1, function () {
    cv.toBlob(function (bl) {
      var f = new File([bl], 'my-english-progress.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'My English Progress', text: 'My progress with Easy Peasy English' }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'my-english-progress.png'; a.click(); }
    });
  });
}

/* ---------- reminder (calendar file) ---------- */
function icsDownload(time) {
  var m = String(time || '20:00').match(/^(\d\d):(\d\d)$/); if (!m) return; var d = new Date(), pad = function (n) { return ('0' + n).slice(-2); }, ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  var url = C.home || location.href.split('#')[0];
  var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Easy Peasy English//Planner//EN', 'BEGIN:VEVENT', 'UID:epp-' + C.type + '-daily@easypeasyeng.net', 'DTSTAMP:' + ds + 'T000000Z', 'DTSTART:' + ds + 'T' + m[1] + m[2] + '00', 'DURATION:PT20M', 'RRULE:FREQ=DAILY;COUNT=' + TOTAL, 'SUMMARY:' + (KIDS ? 'English Adventure Time' : 'English Planner Time'), 'DESCRIPTION:Open your planner and do today\'s page. ' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Planner time', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  var bl = new Blob([L.join('\r\n')], { type: 'text/calendar' }), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'english-planner-reminder.ics'; a.click();
}

/* ---------- report to email ---------- */
function repLoad() {
  var box = $('#rep-box'); if (!box) return;
  if (!hasCode()) { box.innerHTML = '<h3>Progress Report To My Email</h3><p>A weekly report of your progress arrives in your Gmail inbox. This comes with the access code.</p>' + lockCard('Email reports'); return; }
  api('report/status?type=' + C.type).then(function (j) { repDraw(box, j); }, function () { box.innerHTML = '<h3>Progress Report To My Email</h3><p class="epp-muted">Could not load. Please check your internet.</p>'; });
}
function repDraw(box, j) {
  var h = '<h3>Progress Report To My Email</h3>' + '<p class="epp-ur">اپنی ہفتہ وار رپورٹ اپنے جی میل پر منگوائیں</p>';
  if (j && j.subscribed) {
    h += '<p>' + (j.verified ? '<span class="epp-ok">Confirmed</span>' : '<span class="epp-err">Waiting For Confirmation</span>') + ' &middot; <b>' + esc(j.email) + '</b></p>' + (j.verified ? '<p class="epp-muted">' + (j.weekly ? 'A report comes every Sunday evening.' : 'Weekly reports are off.') + '</p>' : '<p class="epp-muted">Open your inbox and tap the confirm button. Check the spam folder too.</p>');
    if (j.verified) h += '<button class="epp-btn" data-act="repsend">Send Me A Report Now</button>';
    h += '<button class="epp-btn alt" data-act="repchange">Change Email</button><button class="epp-btn alt" data-act="repstop">Stop Reports</button>';
  } else h += repForm();
  h += '<p class="epp-muted" id="rep-msg"></p><p class="epp-muted">' + (KIDS ? 'Use a parent\'s email. ' : '') + 'Your email is used only to send this report. You can stop any time.</p>'; box.innerHTML = h;
}
function repForm() { return '<label>' + (KIDS ? 'Parent\'s Email' : 'My Email') + '</label><input id="rep-email" type="email" placeholder="name@gmail.com" autocomplete="email"><label class="epp-chk"><input type="checkbox" id="rep-weekly" checked> <span>Send me a report every Sunday</span></label><button class="epp-btn" data-act="repsave">Save And Confirm My Email</button>'; }
function repMsg(t, bad) { var m = $('#rep-msg'); if (m) { m.textContent = t; m.className = bad ? 'epp-err' : 'epp-ok'; } }
function repAct(a, b) {
  if (a === 'repchange') { var box = $('#rep-box'); box.innerHTML = '<h3>Progress Report To My Email</h3>' + repForm() + '<p class="epp-muted" id="rep-msg"></p>'; return; }
  if (a === 'repstop') { if (!confirm('Stop all progress emails?')) return; return api('report/stop?type=' + C.type, { method: 'POST', body: {} }).then(function () { repLoad(); }); }
  if (a === 'repsave') { var em = ($('#rep-email').value || '').trim(); if (!em) return repMsg('Please write your email.', 1); b.disabled = true; return api('report/subscribe?type=' + C.type, { method: 'POST', body: { email: em, weekly: $('#rep-weekly').checked, name: showName() } }).then(function (j) { b.disabled = false; if (j.ok) { push(); repLoad(); setTimeout(function () { repMsg(j.msg || 'Saved.'); }, 300); } else repMsg(j.msg || 'Could not save.', 1); }, function () { b.disabled = false; repMsg('No internet. Please try again.', 1); }); }
  if (a === 'repsend') { b.disabled = true; repMsg('Sending...'); return push().then(function () { return api('report/send?type=' + C.type, { method: 'POST', body: {} }); }).then(function (j) { b.disabled = false; repMsg(j.msg || 'Done.', !j.ok); }, function () { b.disabled = false; repMsg('No internet. Please try again.', 1); }); }
}

/* ---------- what the paid planner has (shown before the code) ---------- */
function unlockCard() {
  var f = KIDS ? [['review', 'Word Cards', 'Words come back as cards at the right time.'], ['stickers', 'Stickers And Medals', 'Every finished day gives a sticker.'], ['voice', 'Voice Helper', 'Peasy reads every task aloud, in Urdu and English.'], ['mail', 'Parent Report', 'A weekly progress report by email.'], ['guide', 'Pre A1, A1 And A2', 'Three levels, each with 180 days.']]
    : [['today', '180 Daily Pages', 'A task, words, notes and a review for every day.'], ['review', 'Smart Review', 'Your own words come back after 1, 3, 7, 14 and 30 days.'], ['progress', 'Progress Dashboard', 'Level, skill chart, streak and medals.'], ['voice', 'Voice Then And Now', 'Record your voice on day 1 and again at the end.'], ['mail', 'Weekly Report To Gmail', 'Your progress arrives in your inbox.'], ['guide', 'Peasy Explains In Urdu', 'A guide in Urdu for every step.']];
  return '<div class="epp-card"><p class="epp-mono">What You Unlock</p><h3>The Full ' + (KIDS ? 'Kids ' : '') + 'Planner</h3>' + f.map(function (x) { return '<div class="epp-feat"><i>' + icon(x[0]) + '</i><div><b>' + esc(x[1]) + '</b><br><span class="epp-muted">' + esc(x[2]) + '</span></div></div>'; }).join('') + '</div>' + lockCard('Everything after the first week');
}


/* ---------- liquid-glass dashboard (adults) ---------- */
var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function isoDate(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function weekStart(off) { var d = new Date(today() + 'T00:00:00'); var dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow + (off || 0) * 7); return d; }
function showName(d) { return (S.profile.name || d || '').replace(/(^|\s)([a-z])/g, function (m, s, c) { return s + c.toUpperCase(); }); }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function greet() { var h = new Date().getHours(); return h < 5 ? 'Good Evening' : h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'; }
function goalMins() { return +S.profile.mins || (KIDS ? 10 : 20); }
function todayState() {
  var n = todayN(), d = S.days[n] || {}, w = wl(d).filter(function (x) { return x && x.w; }).length, say = 0; for (var i = 0; i < 3; i++) if ((d.say || {})[i]) say++;
  var rv = (S.revlog || {})[today()] || 0;
  return { n: n, d: d, words: w, say: say, mins: +d.mins || 0, goal: goalMins(), rev: rv, done: !!d.done };
}
/* checklist line: the round box ticks here, the words open the page */
var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>';
function chk(id, auto, label, sub, to) {
  var n = todayN(), m = ((S.days[n] || {}).tk || {})[id], on = m === 1 || (auto && m !== 2);
  return '<div class="epp-ck ' + (on ? 'on' : '') + '"><button type="button" class="bx" role="checkbox" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="Tick: ' + esc(label) + '" data-act="tick" data-v="' + id + '"><i>' + TICK + '</i></button><button type="button" class="tx" data-act="go" data-to="' + to + '"><span><b>' + esc(label) + '</b><small>' + esc(sub) + '</small></span><em>&rsaquo;</em></button></div>';
}
function tickHint(n) { return '<p class="epp-tickhint">Tap a circle to tick it. Tap the words to open the page.</p>'; }
function dayDoneBtn(ts) { return isOpen(ts.n) ? '<button type="button" class="epp-btn alt daydone' + (ts.done ? ' on' : '') + '" data-act="finish" data-n="' + ts.n + '">' + TICK + (ts.done ? 'Day ' + ts.n + ' Is Done. Tap To Undo' : 'Mark Day ' + ts.n + ' As Done') + '</button>' : ''; }
function dotNum(v, unit) { return '<span class="epp-dot">' + esc(v) + '</span>' + (unit ? '<span class="epp-dotu">' + esc(unit) + '</span>' : ''); }

/* dial: drag the needle to set today's minutes */
var DIAL = { cx: 150, cy: 150, r: 112 };
function dialMax() { return Math.max(10, Math.round(goalMins() * 1.5 / 5) * 5); }
function dialSvg(mins) {
  var mx = dialMax(), frac = Math.max(0, Math.min(1, mins / mx)), a0 = -120, a = a0 + frac * 240, s = '', i, ang, x1, y1, x2, y2, rad = function (v) { return v * Math.PI / 180; };
  for (i = 0; i <= 48; i++) { ang = a0 + i * 5; x1 = DIAL.cx + Math.sin(rad(ang)) * 100; y1 = DIAL.cy - Math.cos(rad(ang)) * 100; x2 = DIAL.cx + Math.sin(rad(ang)) * (i % 4 === 0 ? 120 : 114); y2 = DIAL.cy - Math.cos(rad(ang)) * (i % 4 === 0 ? 120 : 114); s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" class="' + (ang <= a + 0.1 ? 'on' : '') + '"/>'; }
  var hx = DIAL.cx + Math.sin(rad(a)) * 86, hy = DIAL.cy - Math.cos(rad(a)) * 86, lx = DIAL.cx + Math.sin(rad(a)) * 30, ly = DIAL.cy - Math.cos(rad(a)) * 30;
  var labs = [['Light', -100], ['Fair', -38], ['Good', 38], ['Great', 100]].map(function (l) { var x = DIAL.cx + Math.sin(rad(l[1])) * 140, y = DIAL.cy - Math.cos(rad(l[1])) * 140; return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" transform="rotate(' + l[1] + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" text-anchor="middle">' + l[0] + '</text>'; }).join('');
  return '<svg class="epp-dial" id="dial" viewBox="0 0 300 250" aria-label="Minutes dial"><g class="tk">' + s + '</g>' + labs + '<line class="nd" x1="' + lx.toFixed(1) + '" y1="' + ly.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '"/><circle class="hd" cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="13"/><circle class="hd2" cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="5"/></svg>';
}
function dialTile(ts) {
  return '<div class="epp-glasscard t-dial"><div class="gh"><i>' + icon('timer') + '</i><b>Practice Today</b><span class="chip">Goal: ' + ts.goal + ' Min</span></div><div class="dwrap" id="dial-w">' + dialSvg(ts.mins) + '<div class="dnum" id="dial-n">' + dotNum(ts.mins, 'min') + '</div></div><div class="cnt"><button class="rb" data-hold="-5" aria-label="Minus five">&minus;</button><p class="epp-muted" id="dial-t">' + dialText(ts.mins) + '</p><button class="rb big" data-hold="5" aria-label="Plus five">+</button></div></div>';
}
function dialText(m) { var g = goalMins(); return m >= g ? 'Goal reached. Great work!' : (m ? (g - m) + ' minutes to your goal.' : 'Drag the needle, or tap + and \u2212, to set your minutes.'); }
function setMinutes(n, v) { v = Math.max(0, Math.min(240, v)); var d = D(n); d.mins = v; save(); var w = $('#dial-w'); if (w) { w.querySelector('svg').outerHTML = dialSvg(v); var dn = $('#dial-n'); if (dn) dn.innerHTML = dotNum(v, 'min'); var t = $('#dial-t'); if (t) t.textContent = dialText(v); }
  var c = $('#cnt-n'); if (c) { c.innerHTML = dotNum(v); var f = $('#cnt-f'); if (f) f.style.width = Math.min(100, v / goalMins() * 100) + '%'; } var inp = $('input[data-bind="days.' + n + '.mins"]'); if (inp) inp.value = v; }
function dialDrag(e) {
  var svg = $('#dial'); if (!svg) return; var r = svg.getBoundingClientRect(), sx = 300 / r.width, x = (e.clientX - r.left) * sx - DIAL.cx, y = (e.clientY - r.top) * sx - DIAL.cy;
  var ang = Math.atan2(x, -y) * 180 / Math.PI; if (ang > 180) ang -= 360; if (ang < -120) ang = ang < -150 ? 120 : -120; if (ang > 120) ang = 120;
  var v = Math.round((ang + 120) / 240 * dialMax() / 5) * 5; setMinutes(todayState().n, v);
}

/* glass: words today fill the glass */
function glassTile(ts) {
  var ws = wl(ts.d).filter(function (x) { return x && x.w; }), slots = '', i;
  for (i = 0; i < 5; i++) slots += ws[i] ? '<button class="wslot on" data-act="go" data-to="day/' + ts.n + '"><b>' + esc(ws[i].w) + '</b><small>' + esc(ws[i].m || '') + '</small></button>' : '<button class="wslot" data-act="go" data-to="day/' + ts.n + '"><b>+</b><small>Add A Word</small></button>';
  return '<div class="epp-glasscard t-glass"><div class="gh"><i>' + icon('words') + '</i><b>Words Today</b><span class="chip">' + Math.min(5, ws.length) + ' Of 5</span></div><div class="wslots">' + slots + '</div><button class="pill" data-act="go" data-to="review">Review Cards</button></div>';
}

/* counter: minus / plus with hold-to-speed-up */
function counterTile(ts) {
  return '<div class="epp-glasscard t-count"><div class="gh"><i>' + icon('today') + '</i><b>Minutes Practised</b></div><div class="cnt"><button class="rb" data-hold="-5" aria-label="Minus five">&minus;</button><div class="cnum" id="cnt-n">' + dotNum(ts.mins) + '<small>minutes today</small></div><button class="rb big" data-hold="5" aria-label="Plus five">+</button></div><div class="cbar"><i id="cnt-f" style="width:' + Math.min(100, ts.mins / ts.goal * 100) + '%"></i></div><p class="epp-muted">Your goal is ' + ts.goal + ' minutes. Hold + to go faster.</p></div>';
}
var HOLD = { t: 0, i: 0, n: 0 };
function holdStart(dir) { var ts = todayState(), step = 0; var tick = function () { step++; var inc = dir * (step > 12 ? 25 : step > 6 ? 10 : 5); setMinutes(todayState().n, (+D(todayState().n).mins || 0) + inc); }; setMinutes(ts.n, ts.mins + dir); clearTimeout(HOLD.t); clearInterval(HOLD.i); HOLD.t = setTimeout(function () { HOLD.i = setInterval(tick, 140); }, 380); }
function holdStop() { clearTimeout(HOLD.t); clearInterval(HOLD.i); }

/* medals this week */
function medalWeek() {
  var ws = weekStart(0), have = {}; Object.keys(S.days).forEach(function (k) { var d = S.days[k]; if (d.done && d.dt) have[d.dt] = 1; });
  var cells = '', cnt = 0, i; for (i = 0; i < 7; i++) { var x = new Date(ws); x.setDate(ws.getDate() + i); var iso = isoDate(x), on = !!have[iso]; if (on) cnt++; cells += '<div class="md ' + (on ? 'on' : '') + (iso === today() ? ' now' : '') + '"><i>' + (on ? '<svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>' : '') + '</i><span>' + DOW[i].charAt(0) + '</span></div>'; }
  var ts = todayState();
  return '<div class="epp-glasscard t-medals"><div class="gh"><i>' + icon('flame') + '</i><b>Medals This Week</b><span class="chip">' + cnt + ' Of 7</span></div><div class="mds">' + cells + '</div><p class="epp-muted">Next up: ' + (ts.done ? 'Come back tomorrow for another medal' : 'Finish today\'s page') + '</p><button class="lnk" data-act="go" data-to="dash">My Medals &rsaquo;</button></div>';
}

function skillTile() { return '<div class="epp-glasscard t-wheel"><div class="gh"><i>' + icon('progress') + '</i><b>Skill Wheel</b><span class="chip">Open</span></div><div data-act="go" data-to="progress" style="cursor:pointer">' + radar() + '</div></div>'; }
function goalsTile() {
  var g = (S.goalsx || {}), rows = [], m = [30, 60, 120, 180];
  [g.g0, g.g1, g.g2].forEach(function (t, i) { if (t) rows.push(['Goal ' + (i + 1), t]); }); m.forEach(function (d) { if (g['m' + d]) rows.push(['Day ' + d, g['m' + d]]); });
  return '<div class="epp-glasscard t-goals"><div class="gh"><i>' + icon('goals') + '</i><b>My Top Goals</b><span class="chip" data-act="go" data-to="goals">Edit</span></div>' + (rows.length ? rows.slice(0, 5).map(function (r) { return '<div class="gl"><b>' + esc(r[1]) + '</b><small>' + esc(r[0]) + '</small></div>'; }).join('') : '<p class="epp-muted">Write your goals so you can see them every day.</p><button class="pill" data-act="go" data-to="goals">Write My Goals</button>') + '</div>';
}
function nextBtn(ts) { var c = stats(); return ts.done && !c.complete ? '<p class="epp-muted">Today is done. You can rest, or go one page ahead.</p><button class="epp-btn alt" data-act="go" data-to="day/' + c.cur + '">Go To Day ' + c.cur + '</button>' : ''; }
function checkTile(ts) {
  var n = ts.n, rv = ts.rev > 0;
  return '<div class="epp-glasscard t-check"><div class="gh"><i>' + icon('today') + '</i><b>Today</b><span class="chip">Day ' + n + ' Of ' + TOTAL + '</span></div>'
    + chk('task', ts.done, 'Do Today\'s Task', ts.done ? 'Finished' : 'Open the day page', 'day/' + n) + chk('words', ts.words >= 5, 'Write 5 New Words', ts.words + ' of 5 words', 'day/' + n) + chk('say', ts.say >= 3, 'Say Them Aloud 3 Times', ts.say + ' of 3 times', 'day/' + n) + chk('rev', rv, 'Review Your Cards', rv ? ts.rev + ' reviewed' : revDue().length ? plural(revDue().length, 'card') + ' waiting' : 'No cards due today', 'review') + chk('mins', ts.mins >= ts.goal, 'Practise ' + ts.goal + ' Minutes', ts.mins + ' of ' + ts.goal + ' minutes', 'day/' + n)
    + dayDoneBtn(ts) + tickHint() + nextBtn(ts) + '<div class="desk">' + stk('books') + stk('cup') + SPRIG + '</div></div>';
}
/* first card: who, which day, the task itself and one big button */
function sceneTile(st) {
  var ts = todayState(), n = ts.n, u = unitOf(n), ty = dtype(dayType(n));
  return '<div class="epp-glasscard t-scene"><div class="pol">' + sceneSvg() + '<b class="cap">Day ' + n + '</b>' + stk('bow', 'pb') + '</div><div class="sc">' + stk('fly', 'sf') + '<p class="epp-mono">' + greet() + '</p><h2>' + esc(showName()) + '</h2><p class="wh">' + (st.complete ? 'Journey Complete' : 'Day ' + n + ' Of ' + TOTAL + ' &middot; ' + esc(ty.en) + ' &middot; ' + M.unit_word + ' ' + u + ': ' + esc(M.unit_names[u - 1])) + '</p>'
    + (st.complete ? '<button class="epp-btn big st" data-act="go" data-to="cert">Open My Certificate</button>' : '<div class="focus"><p id="epp-todaytask">' + (isOpen(n) ? 'Open to see today\'s task.' : 'This page opens with your access code.') + '</p><button class="epp-btn big st" data-act="go" data-to="day/' + n + '">' + (ts.done ? 'Open Today\'s Page' : !isOpen(n) ? 'Unlock To Continue' : (ts.mins || ts.words ? 'Continue Today' : KIDS ? 'Start Today\'s Adventure' : 'Start Today\'s Page')) + '</button></div>') + '</div></div>';
}
/* three things that matter most today */
function topTile(ts) {
  var d = ts.d || {}, tk = d.tk || {}, p = 'days.' + ts.n + '.', ph = ['For example: finish today\'s task', 'For example: call a friend', 'For example: read two pages'];
  return '<div class="epp-glasscard t-top"><div class="gh"><i>' + icon('goals') + '</i><b>My Top 3 Today</b></div>' + [0, 1, 2].map(function (i) { return '<div class="tp"><label class="tb"><input type="checkbox" aria-label="Done: number ' + (i + 1) + '" data-bind="' + p + 'tk.top' + i + '"' + (tk['top' + i] === 1 ? ' checked' : '') + '><i>' + TICK + '</i></label><input data-bind="' + p + 'top.t' + i + '" maxlength="90" aria-label="Number ' + (i + 1) + ' for today" placeholder="' + ph[i] + '" value="' + esc((d.top || {})['t' + i] || '') + '"></div>' + optHtml(p + 'top.t' + i); }).join('') + '</div>';
}
function heroTile(st) {
  var x = xpInfo(), c = KIDS ? SAY.home : coach();
  return '<div class="epp-glasscard t-hero"><div class="hl"><p class="epp-mono">Your Journey</p><h2>' + (st.complete ? 'All Done' : (TOTAL - st.done) + (TOTAL - st.done === 1 ? ' Day To Go' : ' Days To Go')) + '</h2><p class="epp-muted">' + st.done + ' of ' + TOTAL + ' days finished</p><div class="pills"><span class="pill2">' + icon('flame') + ' ' + (st.streak ? st.streak + '-Day Streak' : 'Start Your Streak Today') + '</span><span class="pill2">Level ' + x.L + ' &middot; ' + esc(x.name) + '</span><button class="pill hd" data-act="go" data-to="dash">Open My Dashboard</button></div></div>' + ring(st.done / TOTAL, st.done + '/' + TOTAL, 'Days Done')
    + '<div class="epp-coach2" data-act="coachsay"><div class="cc">' + (window.EPPChars ? window.EPPChars.svg('peasy', c[2]) : '') + '</div><div><b>' + esc(c[0]) + '</b><span class="epp-ur">' + esc(c[1]) + '</span></div></div></div>';
}
function kidsCheck(ts) {
  var n = ts.n, d = ts.d || {};
  return '<div class="epp-glasscard t-check"><div class="gh"><i>' + icon('today') + '</i><b>Today</b><span class="chip">Day ' + n + ' Of ' + TOTAL + '</span></div>'
    + chk('task', ts.done, 'Do Today\'s Adventure', ts.done ? 'Finished' : 'Open the page', 'day/' + n) + chk('heard', !!d.heard, 'Listen To The Task', d.heard ? 'You heard it' : 'Tap Listen on the page', 'day/' + n) + chk('mins', ts.mins >= ts.goal, 'Practise ' + ts.goal + ' Minutes', ts.mins + ' of ' + ts.goal + ' minutes', 'day/' + n) + chk('rev', ts.rev > 0, 'Play Word Cards', ts.rev > 0 ? ts.rev + ' played' : 'Flip some cards', 'review')
    + dayDoneBtn(ts) + tickHint() + nextBtn(ts) + '<div class="desk">' + stk('books') + stk('cup') + SPRIG + '</div></div>';
}
function jarTile() {
  var ws = weekStart(0), byDate = {}, cnt = 0, i, cells = ''; Object.keys(S.days).forEach(function (k) { var d = S.days[k]; if (d.done && d.dt && !byDate[d.dt]) byDate[d.dt] = +k; });
  for (i = 0; i < 7; i++) { var x = new Date(ws); x.setDate(ws.getDate() + i); var nn = byDate[isoDate(x)]; if (nn) cnt++; cells += '<div class="stslot' + (nn ? ' on' : '') + (isoDate(x) === today() ? ' now' : '') + '">' + (nn ? '<span class="stc">' + dayStickerHtml(nn) + '</span>' : '<i></i>') + '<span>' + DOW[i].charAt(0) + '</span></div>'; }
  return '<div class="epp-glasscard t-glass"><div class="gh"><i>' + icon('stickers') + '</i><b>Stickers This Week</b><span class="chip">' + cnt + ' Of 7</span></div><div class="stslots">' + cells + '</div><p class="epp-muted">Finish a day to win a sticker.</p><button class="pill" data-act="go" data-to="stickers">Sticker Book</button><button class="pill" data-act="go" data-to="review">Word Cards</button></div>';
}
function promiseTile() {
  var pl = S.pledge || {};
  return '<div class="epp-glasscard t-goals"><div class="gh"><i>' + icon('pledge') + '</i><b>My Promise</b><span class="chip" data-act="go" data-to="pledge">Open</span></div><p>I promise to practise English a little every day. Mistakes help me learn.</p><p class="epp-ur">میں وعدہ کرتا / کرتی ہوں کہ روز تھوڑی انگریزی کی مشق کروں گا / کروں گی۔</p>' + (pl.date ? '<p class="epp-ok">Signed on ' + fmt(pl.date) + '</p>' : '<button class="pill" data-act="go" data-to="pledge">Sign My Promise</button>') + '</div>';
}
function newHere(st) { return st.done >= 7 ? '' : '<div class="epp-glasscard t-new"><div><b>New Here? See How It Works</b><p class="epp-ur">روز کیا کرنا ہے اور کون سی چیز کہاں سے آئے گی</p></div><button class="pill hd" data-act="go" data-to="map">Show Me</button></div>'; }
function dashboard() {
  var st = stats(), ts = todayState(), h = '<div class="epp-bento dash home">' + orbs();
  if (KIDS) h += sceneTile(st) + newHere(st) + kidsCheck(ts) + dialTile(ts) + heroTile(st) + jarTile() + medalWeek() + skillTile() + promiseTile();
  else h += sceneTile(st) + newHere(st) + checkTile(ts) + topTile(ts) + dialTile(ts) + heroTile(st) + glassTile(ts) + medalWeek() + skillTile() + goalsTile();
  h += '</div>';
  return h;
}
/* ---------- my week (calendar) ---------- */
var WEEKOFF = 0;
V.week = function () {
  var ws = weekStart(WEEKOFF), cols = '', i, hrs = '', st = stats(), g = goalMins(), tm = (S.profile.remind || '20:00').split(':'), ev = (+tm[0]) + (+tm[1]) / 60;
  var dl = doneList(), tn = todayN(), chips = '';
  for (var hh = 6; hh <= 23; hh++) hrs += '<span style="top:' + ((hh - 6) / 18 * 100) + '%">' + ('0' + hh).slice(-2) + '</span>';
  for (i = 0; i < 7; i++) {
    var x = new Date(ws); x.setDate(ws.getDate() + i); var iso = isoDate(x), n = iso < today() ? (dl.filter(function (k) { return S.days[k].dt === iso; }).pop() || 0) : tn + Math.round((x - new Date(today() + 'T00:00:00')) / 86400000), body = '', isNow = isoDate(x) === today();
    if (n >= 1 && n <= TOTAL) { var d = S.days[n] || {}, t = dtype(dayType(n)), top = Math.max(0, Math.min(94, (ev - 6) / 18 * 100)); body = '<button class="ev ' + (d.done ? 'done' : '') + '" style="top:' + top + '%;height:' + Math.max(5, g / 60 / 18 * 100) + '%" data-act="go" data-to="day/' + n + '"><b>' + esc(t.en.replace(' Day', '')) + '</b><small>Day ' + n + (d.done ? ' &middot; Done' : '') + '</small></button>'; }
    cols += '<div class="dc' + (isNow ? ' now' : '') + '"><div class="dh"><small>' + DOW[i] + '</small><b>' + x.getDate() + '</b></div><div class="db">' + body + '</div></div>';
  }
  [30, 60, 120, 180].forEach(function (dn) { var o = S.days[dn] || {}, dt = o.done ? o.dt : dn < tn ? '' : addDays(today(), dn - tn); if (dt) chips += '<span class="wchip">Day ' + dn + ' &middot; ' + (o.done ? 'Done' : new Date(dt + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + '</span>'; });
  var we = new Date(ws); we.setDate(ws.getDate() + 6);
  return head('My Week', 'home', 'Your planned practice, day by day') + '<div class="epp-chiprow">' + chips + '</div><div class="epp-glasscard"><div class="wk"><button class="rb" data-act="wkprev" aria-label="Previous week">&lsaquo;</button><b>' + ws.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' &ndash; ' + we.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</b><button class="rb" data-act="wknext" aria-label="Next week">&rsaquo;</button></div><div class="epp-cal"><div class="hrs">' + hrs + '</div>' + cols + '</div><p class="epp-muted">Set the time in More, under Daily Reminder. If you miss a day, the plan moves with you.</p></div>';
};

function sidebar(v) {
  var it = KIDS ? [['home', 'Today', 'today'], ['dash', 'Dashboard', 'progress'], ['review', 'Word Cards', 'review'], ['units', M.unit_word + 's', 'units'], ['words', 'My Words', 'words'], ['voice', 'My Voice', 'voice']].concat(S.profile.track === 'pre' ? [['pguide', 'Parent Guide', 'guide']] : []).concat([['stickers', 'Sticker Book', 'stickers'], ['pledge', 'My Promise', 'pledge'], ['progress', 'Progress', 'cert'], ['map', 'How It Works', 'guide'], ['more', 'For Parents', 'assess']]) : [['home', 'Today', 'today'], ['week', 'My Week', 'timer'], ['review', 'Review', 'review'], ['dash', 'Dashboard', 'progress'], ['units', M.unit_word + 's', 'units'], ['lib', 'Library', 'lib'], ['words', 'Words', 'index'], ['goals', 'Goals', 'goals'], ['shelf', 'Bookshelf', 'words'], ['notes', 'Notes', 'notes'], ['reset', 'Sunday Reset', 'pledge'], ['progress', 'Progress', 'cert'], ['map', 'How It Works', 'guide'], ['more', 'More', 'assess']];
  var fold = KIDS ? ['stickers', 'pledge', 'progress'] : ['goals', 'shelf', 'notes', 'reset', 'progress'], open = fold.indexOf(v) >= 0 || S.profile.menu === 1;
  function row(i) { return '<button class="' + (i[0] === v ? 'on' : '') + '" data-act="go" data-to="' + i[0] + '"><i>' + icon(i[2]) + '</i>' + esc(i[1]) + '</button>'; }
  return '<aside class="epp-side"><div class="sb">' + markHtml() + '<div><b>' + (KIDS ? 'Adventure' : 'Easy Peasy') + '</b><span>Planner</span></div></div>' + it.filter(function (i) { return fold.indexOf(i[0]) < 0; }).map(function (i) { var g = { home: 'Every Day', units: 'Learn', map: 'Help' }[i[0]], x = ''; if (i[0] === 'map') x = '<button class="sfold" data-act="sfold" aria-expanded="' + open + '"><i>' + icon('goals') + '</i>My Pages<u>' + (open ? '&minus;' : '+') + '</u></button><div class="sfd"' + (open ? '' : ' hidden') + '>' + it.filter(function (q) { return fold.indexOf(q[0]) >= 0; }).map(row).join('') + '</div>'; return x + (g ? '<p class="sg">' + g + '</p>' : '') + row(i); }).join('') + '<button class="sbg" data-act="gopen"><i>' + icon('guide') + '</i>Ask Peasy</button></aside>';
}

/* ---------- themes (colour sets for the glass look) ---------- */
var THEMES = [['brand', 'My Brand', ['#bc3265', '#682872']], ['magenta', 'Magenta', ['#ff4fa0', '#8a0f55']], ['sunset', 'Sunset', ['#ff8a4c', '#a02357']], ['ocean', 'Ocean', ['#2bb5c4', '#1b4f9e']], ['forest', 'Forest', ['#45b884', '#14594a']], ['night', 'Midnight', ['#6a6af0', '#2b2480']]];
var KTHEMES = [['candy', 'Candy', ['#5db6f2', '#e85a9a']], ['mint', 'Mint', ['#3fcfae', '#2a5fa8']], ['peach', 'Peach', ['#ffa66b', '#a45ad0']], ['berry', 'Berry', ['#ff6fa5', '#5a3fb5']], ['sky', 'Sky', ['#4aaef5', '#5a4fd0']], ['sunny', 'Sunny', ['#f5a623', '#e85a8a']]];
/* pastel glass: light background, dark text. Same set for adults and kids. */
var LTHEMES = [['babypink', 'Baby Pink', ['#ffe3ee', '#ff9cc4']], ['lavender', 'Lavender', ['#f1eaff', '#bda2f5']], ['babyblue', 'Baby Blue', ['#e6f4ff', '#8fc4f7']], ['softmint', 'Soft Mint', ['#e6f9f1', '#86d8b8']], ['peachcream', 'Peach Cream', ['#fff1e4', '#ffb68a']]];
function THL() { return (KIDS ? KTHEMES : THEMES).concat(LTHEMES); }
function isLight() { var k = themeKey(); return LTHEMES.some(function (x) { return x[0] === k; }); }
var FXS = { heart: 'M12 21C5 15 2 11.500 2 7.500A5 5 0 0 1 12 5a5 5 0 0 1 10 2.500C22 11.500 19 15 12 21z', star: 'M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700 5.700 21.300l1.500-7.100L1.800 9.400 9 8.600z', dot: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' };
function fxHtml() {
  var k = themeKey(), sh = k === 'babypink' || k === 'berry' || k === 'magenta' ? 'heart' : (KIDS || k === 'night' || k === 'lavender' ? 'star' : 'dot'), h = '';
  for (var i = 0; i < 12; i++) { var z = 12 + (i * 7) % 18; h += '<i style="left:' + ((i * 37 + 5) % 96) + '%;top:' + (i * 8 + 3) + '%;width:' + z + 'px;height:' + z + 'px;animation-delay:-' + (i * 1.7).toFixed(1) + 's"><svg viewBox="0 0 24 24"><path d="' + FXS[sh] + '"/></svg></i>'; }
  return '<div class="epp-fx" aria-hidden="true">' + h + '</div>';
}
function optSeg(act, cur, list) { return '<div class="epp-seg lookseg">' + list.map(function (o) { return '<button type="button" class="' + (cur === o[0] ? 'on' : '') + '" data-act="' + act + '" data-v="' + o[0] + '"><b>' + o[1] + '</b></button>'; }).join('') + '</div>'; }
function lookKey() { return S.profile.look || 'glass'; }
function animKey() { return S.profile.anim || 'on'; }
function styleOpts() { return '<p class="thg">Page Style</p>' + optSeg('paper', paperKey(), [['on', 'Scrapbook'], ['off', 'Plain']]) + '<p class="thg">Card Style</p>' + optSeg('look', lookKey(), [['glass', 'Glass'], ['crystal', 'Crystal'], ['soft', 'Soft']]) + '<p class="thg">Animation</p>' + optSeg('anim', animKey(), [['on', 'Full'], ['calm', 'Calm'], ['off', 'Off']]); }
function enterFx() { root.classList.remove('epp-enter'); void root.offsetWidth; root.classList.add('epp-enter'); clearTimeout(enterFx.t); enterFx.t = setTimeout(function () { root.classList.remove('epp-enter'); }, 2200); }
/* dashboard: cards rise as they come into view, and lean a little towards the mouse */
/* what every card is, and where its content comes from */
var INFO = {
  'Today': ['Today\'s work, one line for each task. The planner gives you the task. You do it, then tick it.', 'یہ آج کے کام ہیں۔ کام پلانر دیتا ہے۔ آپ کام کریں اور گول خانے پر نشان لگائیں۔'],
  'Practice Today': ['The minutes you practised today. Drag the needle, or use the timer on the day page and they add up by themselves.', 'یہ آج کی مشق کے منٹ ہیں۔ سوئی کو گھمائیں، یا دن کے صفحے پر ٹائمر چلائیں تو منٹ خود جمع ہو جائیں گے۔'],
  'Words Today': ['The new words you write on today\'s page. Take them from today\'s task, a book, a song or a video.', 'یہ وہ نئے الفاظ ہیں جو آپ آج کے صفحے پر لکھتے ہیں۔ الفاظ آج کے کام، کتاب، گانے یا ویڈیو سے لیں۔'],
  'My Top 3 Today': ['The three things that matter most to you today. You write them and tick them.', 'آج کے تین سب سے ضروری کام۔ یہ آپ خود لکھیں اور مکمل ہونے پر نشان لگائیں۔'],
  'Medals This Week': ['One medal for every day you mark as done.', 'جس دن کو آپ مکمل کریں گے اس دن کا ایک تمغہ ملے گا۔'],
  'Stickers This Week': ['One sticker for every day you mark as done.', 'جس دن کو آپ مکمل کریں گے اس دن کا ایک اسٹیکر ملے گا۔'],
  'Skill Wheel': ['It fills from your finished days: a listening day fills Listening, a speaking day fills Speaking.', 'یہ آپ کے مکمل کیے ہوئے دنوں سے خود بھرتا ہے۔ سننے والا دن سننے کی مہارت بڑھاتا ہے۔'],
  'My Top Goals': ['The goals you write on the Goals page.', 'یہ وہ مقاصد ہیں جو آپ گولز کے صفحے پر لکھتے ہیں۔'],
  'My Promise': ['The promise you sign when you begin.', 'یہ وہ وعدہ ہے جس پر آپ شروع میں دستخط کرتے ہیں۔'],
  'Practice Graph': ['It is drawn from the minutes on your finished days. You do not have to fill it in.', 'یہ آپ کے مکمل دنوں کے منٹ سے خود بنتا ہے۔ یہاں کچھ لکھنے کی ضرورت نہیں۔'],
  'Month By Month': ['Finished days in each month. Tap a month to open its plan.', 'ہر مہینے کے مکمل دن۔ مہینے پر دبائیں تو اس کا پورا پلان کھل جائے گا۔'],
  'Practice Calendar': ['The coloured dates are the days you practised. Tap one to open that page.', 'رنگین تاریخیں وہ دن ہیں جب آپ نے مشق کی۔ تاریخ دبائیں تو وہ صفحہ کھل جائے گا۔'],
  'Skill Balance': ['It fills from your finished days. The small sides show the skill that needs more practice.', 'یہ آپ کے مکمل دنوں سے خود بھرتا ہے۔ جو حصہ چھوٹا ہے اس مہارت کو زیادہ مشق چاہیے۔'],
  'My Skills': ['It fills up from the days you finish. The small sides show the skill that needs more practice.', 'یہ مکمل دنوں سے خود بھرتا ہے۔ جو حصہ چھوٹا ہے اس مہارت کو زیادہ مشق چاہیے۔'],
  'Word Strength': ['It comes from the word cards. Each time you remember a word, it gets stronger.', 'یہ لفظوں کے کارڈ سے بنتا ہے۔ جتنی بار لفظ یاد آئے گا، وہ اتنا پکا ہو جائے گا۔'],
  'How I Felt': ['It comes from the feeling you mark on each day page.', 'یہ اس احساس سے بنتا ہے جو آپ ہر دن کے صفحے پر چنتے ہیں۔'],
  'My Medals': ['The planner gives these by itself when you reach a step.', 'یہ تمغے منزل پوری ہونے پر خود مل جاتے ہیں۔'],
  'My Books': ['The books you add on your bookshelf.', 'یہ وہ کتابیں ہیں جو آپ اپنے بک شیلف میں ڈالتے ہیں۔'],
  'My Growth Tree': ['It grows as you finish more days.', 'جیسے جیسے آپ دن مکمل کریں گے، یہ درخت بڑا ہوتا جائے گا۔'],
  'Journey Map': ['Every square is one of your 180 days. Tap a square to open that day.', 'ہر خانہ آپ کے 180 دنوں میں سے ایک دن ہے۔ خانہ دبائیں تو وہ دن کھل جائے گا۔']
};
function infoBtns() { $$('.dash .gh').forEach(function (g) { var bt = g.querySelector('b'), k = bt && bt.firstChild ? String(bt.firstChild.textContent).trim() : ''; if (!INFO[k]) return; var q = document.createElement('button'); q.type = 'button'; q.className = 'qb'; q.setAttribute('data-act', 'info'); q.setAttribute('data-v', k); q.setAttribute('aria-expanded', 'false'); q.setAttribute('aria-label', 'What is this? ' + k); q.textContent = '?'; g.appendChild(q); }); }
/* page: what comes from where */
var MAPA = [
  ['today', 'Today\'s Task', 'day', 'The planner gives it', 'Open Today, read the task and do it. It is written in English and Urdu.', 'روز کا کام پلانر خود دیتا ہے، انگریزی اور اردو دونوں میں۔ "Today" کھولیں، پڑھیں اور کریں۔'],
  ['words', 'New Words', 'day', 'You collect them', 'Take five words from today\'s task, a book, a video or the Library. Write each word, its meaning and your own sentence.', 'روز پانچ نئے الفاظ خود چنیں: آج کے کام، کتاب، ویڈیو یا لائبریری سے۔ لفظ، معنی اور اپنا جملہ لکھیں۔'],
  ['review', 'Review Cards', 'review', 'They are made from your words', 'The words you write turn into cards and come back after 1, 3, 7, 14 and 30 days.', 'جو الفاظ آپ لکھتے ہیں وہ خود کارڈ بن جاتے ہیں اور 1، 3، 7، 14 اور 30 دن بعد واپس آتے ہیں۔'],
  ['units', 'Lessons', 'units', 'The planner gives them', 'Open Months and choose a month. Each month has a grammar lesson, a speaking lesson and a mission.', 'سبق "Months" میں ہیں۔ ہر مہینے میں ایک گرامر کا سبق، ایک بولنے کا سبق اور ایک مشن ہے۔'],
  ['lib', 'Word Lists And Rules', 'lib', 'The planner gives them', 'The Library has word lists, an English and Urdu glossary, grammar, sounds and common mistakes.', 'لائبریری میں الفاظ کی فہرستیں، انگریزی اردو معنی، گرامر، آوازیں اور عام غلطیاں موجود ہیں۔'],
  ['words', 'Books', 'shelf', 'You choose or add them', 'Tap Add A Book to choose a free classic and read it online, or type the name of any English book you have. The planner keeps the record of your reading.', '"Add A Book" دبائیں، مفت کتاب چنیں اور آن لائن پڑھیں، یا اپنی کتاب کا نام لکھیں۔ پلانر آپ کے پڑھنے کا ریکارڈ رکھتا ہے۔'],
  ['timer', 'Practice Minutes', 'day', 'The timer adds them', 'Start the timer on the day page, or set the minutes yourself on the Today screen.', 'دن کے صفحے پر ٹائمر چلائیں تو منٹ خود جمع ہوتے ہیں۔ چاہیں تو خود بھی لکھ سکتے ہیں۔'],
  ['voice', 'Voice Recordings', 'voice', 'You record them', 'Record on Day 1 and at the end, then listen to both. Recordings stay on this phone.', 'پہلے دن اور آخر میں اپنی آواز ریکارڈ کریں اور دونوں سنیں۔ ریکارڈنگ اسی فون میں رہتی ہے۔'],
  ['goals', 'Goals', 'goals', 'You write them', 'Write your goals once. They then show on your Today screen.', 'اپنے مقاصد ایک بار لکھ دیں۔ پھر وہ روز پہلے صفحے پر نظر آئیں گے۔'],
  ['progress', 'Graphs, Medals And Reports', 'dash', 'They fill by themselves', 'Every day you mark as done fills the graphs, the calendar and the medals.', 'گراف، کیلنڈر اور تمغے خود بھرتے ہیں۔ بس ہر دن کو مکمل کا نشان لگائیں۔']
];
var MAPK = [
  ['today', 'Today\'s Adventure', 'day', 'The planner gives it', 'Open Today and tap Listen. The planner reads the task in English and Urdu.', 'روز کا کام پلانر خود دیتا ہے۔ "Today" کھولیں اور سننے والا بٹن دبائیں۔'],
  ['words', 'New Words', 'day', 'The planner gives them', 'The words of the day are on the day page with pictures. Tap a word to hear it.', 'آج کے الفاظ تصویروں کے ساتھ دن کے صفحے پر ہیں۔ لفظ دبائیں تو آواز آئے گی۔'],
  ['review', 'Word Cards', 'review', 'The planner makes them', 'The words of the month come back as cards. Flip a card to see the meaning.', 'مہینے کے الفاظ کارڈ بن کر واپس آتے ہیں۔ کارڈ پلٹیں تو معنی نظر آئے گا۔'],
  ['units', 'The Month Plan', 'units', 'The planner gives it', 'Open Months to see the mission, the steps, the words and all 30 days.', '"Months" کھولیں۔ وہاں مہینے کا مشن، الفاظ اور پورے 30 دن ہیں۔'],
  ['stickers', 'Stickers And Medals', 'stickers', 'They come by themselves', 'Finish a day and tap the big button. A new sticker goes into the Sticker Book.', 'دن کا کام مکمل کر کے بڑا بٹن دبائیں۔ نیا اسٹیکر خود اسٹیکر بک میں آ جائے گا۔'],
  ['voice', 'Voice Recordings', 'voice', 'The child records them', 'Record on Day 1 and at the end, then listen to both. Recordings stay on this phone.', 'پہلے دن اور آخر میں بچے کی آواز ریکارڈ کریں اور دونوں سنیں۔ ریکارڈنگ اسی فون میں رہتی ہے۔'],
  ['progress', 'Graphs And Reports', 'dash', 'They fill by themselves', 'Every finished day fills the graphs. Parents can also get a weekly report by email.', 'گراف خود بھرتے ہیں۔ والدین کو ہر ہفتے ای میل پر رپورٹ بھی آ سکتی ہے۔']
];
V.map = function () {
  var n = todayN(), st = KIDS ? [['Open Today', 'Tap Today and listen to the task.', 'آج کا صفحہ کھولیں اور کام سنیں۔'], ['Do The Task', 'Say the words, then play, draw or read as the page says.', 'الفاظ بولیں اور صفحے پر لکھا کام کریں۔'], ['Get The Sticker', 'Tap the big button at the bottom of the page.', 'آخر میں بڑا بٹن دبائیں اور اسٹیکر لیں۔']]
    : [['Open Today', 'Read the task on the day page.', 'آج کا صفحہ کھولیں اور کام پڑھیں۔'], ['Practise', 'Start the timer and do the task.', 'ٹائمر چلائیں اور کام کریں۔'], ['Write Five Words', 'Write each word, its meaning and your own sentence.', 'پانچ نئے الفاظ، معنی اور اپنے جملے لکھیں۔'], ['Say Them Aloud', 'Say your sentences three times and tick the circles.', 'اپنے جملے تین بار بولیں اور گول خانوں پر نشان لگائیں۔'], ['Mark The Day Done', 'Tap the big button at the bottom of the page.', 'آخر میں بڑا بٹن دبا کر دن مکمل کریں۔']];
  return head('How It Works', 'home', 'What to do each day, and where everything comes from')
    + '<div class="epp-glasscard epp-how"><h3>Every Day, ' + (KIDS ? 'Three' : 'Five') + ' Steps</h3><ol>' + st.map(function (s, i) { return '<li><i>' + (i + 1) + '</i><div><b>' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p><p class="epp-ur">' + esc(s[2]) + '</p></div></li>'; }).join('') + '</ol><button class="epp-btn big" data-act="go" data-to="day/' + n + '">Open Today\'s Page</button></div>'
    + '<h3 class="epp-maph">What Comes From Where</h3><div class="epp-map">' + (KIDS ? MAPK : MAPA).map(function (m) { var auto = /^You|^The child/.test(m[3]) ? 'me' : 'pl'; return '<div class="epp-glasscard"><div class="gh"><i>' + icon(m[0]) + '</i><b>' + esc(m[1]) + '</b></div><span class="src ' + auto + '">' + esc(m[3]) + '</span><p>' + esc(m[4]) + '</p><p class="epp-ur">' + esc(m[5]) + '</p><button class="pill" data-act="go" data-to="' + (m[2] === 'day' ? 'day/' + n : m[2]) + '">Open</button></div>'; }).join('') + '</div>';
};
function orbs() { return '<div class="dorb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'; }
function dashFx() {
  var box = $('.dash'); if (!box || animKey() === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
  var cs = $$('.dash .epp-glasscard');
  if (LASTV !== (box.classList.contains('home') ? 'home' : 'dash') && window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); e.target.classList.add('seen'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    cs.forEach(function (c) { if (c.getBoundingClientRect().top > window.innerHeight) { c.classList.add('wait'); io.observe(c); } });
  }
  if (animKey() !== 'on' || !window.matchMedia || !matchMedia('(hover:hover)').matches) return;
  cs.forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = Math.min(1, 260 / r.width) * 7; c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.setProperty('--rx', ((.5 - y) * k).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - .5) * k).toFixed(2) + 'deg'); });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}
function countUp() {
  if (animKey() === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
  $$('.dkpi b').forEach(function (el) { var v = el.textContent, n = +v, t0 = 0; if (!/^\d+$/.test(v) || n < 2) return; requestAnimationFrame(function f(ts) { t0 = t0 || ts; var p = Math.min(1, (ts - t0) / 900); el.textContent = p < 1 ? Math.round(n * (1 - Math.pow(1 - p, 3))) : v; if (p < 1) requestAnimationFrame(f); }); });
}
function themeKey() { var t = S.profile.theme; return THL().some(function (x) { return x[0] === t; }) ? t : 'babypink'; }
function themeSwatches() {
  function row(l) { return '<div class="epp-colors">' + l.map(function (t) { return '<button type="button" style="background:linear-gradient(145deg,' + t[2][0] + ',' + t[2][1] + ')" class="' + (themeKey() === t[0] ? 'on' : '') + '" data-act="theme" data-v="' + t[0] + '" aria-label="' + t[1] + '" title="' + t[1] + '"></button>'; }).join('') + '</div>'; }
  return '<p class="thg">Soft Pastel Glass</p>' + row(LTHEMES) + '<p class="thg">Bright Glass</p>' + row(KIDS ? KTHEMES : THEMES) + '<p class="epp-muted thn">' + esc(THL().filter(function (t) { return t[0] === themeKey(); })[0][1]) + '</p>';
}
function applyTheme() { root.setAttribute('data-theme', themeKey()); root.setAttribute('data-tone', isLight() ? 'light' : 'deep'); root.setAttribute('data-look', lookKey()); root.setAttribute('data-anim', animKey()); root.setAttribute('data-paper', paperKey()); var fx = $('.epp-fx'); if (fx) fx.outerHTML = fxHtml(); if (!KIDS) root.setAttribute('data-shelf', S.profile.shelf || 'walnut'); }

/* ---------- growth tree (grows with finished days) ---------- */
var TREE_NAMES = ['Seed', 'Sprout', 'Seedling', 'Sapling', 'Young Tree', 'Blossom Tree', 'Grand Tree'];
function treeStage() { return Math.min(6, Math.floor(stats().done / TOTAL * 7 + (stats().done > 0 ? 0.0001 : 0))); }
function treeSvg(stage, cls) {
  var trunkH = [0, 10, 22, 36, 52, 62, 72][stage], leaf = ['#a6e8b5', '#7fd79a', '#5fc47f', '#4bb36f', '#3aa361', '#46b878', '#2f9a58'][stage], t = '';
  t += '<ellipse cx="60" cy="108" rx="40" ry="8" fill="rgba(0,0,0,.18)"/>';
  if (stage === 0) t += '<ellipse cx="60" cy="100" rx="9" ry="6" fill="#8b5a3c"/><path d="M60 94q-4-6 0-10" stroke="#a6e8b5" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else {
    t += '<rect x="' + (stage > 2 ? 55 : 57) + '" y="' + (104 - trunkH) + '" width="' + (stage > 2 ? 10 : 6) + '" height="' + trunkH + '" rx="3" fill="#8b5a3c"/>';
    if (stage === 1) t += '<ellipse cx="53" cy="92" rx="9" ry="5" fill="' + leaf + '" transform="rotate(-25 53 92)"/><ellipse cx="68" cy="90" rx="9" ry="5" fill="' + leaf + '" transform="rotate(25 68 90)"/>';
    else { var r = [0, 0, 16, 24, 32, 38, 44][stage], cy = 104 - trunkH - r * 0.35; t += '<circle cx="60" cy="' + cy + '" r="' + r + '" fill="' + leaf + '"/><circle cx="' + (60 - r * 0.6) + '" cy="' + (cy + r * 0.3) + '" r="' + r * 0.65 + '" fill="' + leaf + '" opacity=".9"/><circle cx="' + (60 + r * 0.6) + '" cy="' + (cy + r * 0.3) + '" r="' + r * 0.65 + '" fill="' + leaf + '" opacity=".9"/>';
      if (stage >= 5) [[-14, -8], [12, -14], [4, 8], [-6, 12], [20, 4]].forEach(function (q) { t += '<circle cx="' + (60 + q[0]) + '" cy="' + (cy + q[1]) + '" r="3.2" fill="#ffd0e4"/>'; }); }
  }
  return '<svg class="' + (cls || 'epp-tree') + '" viewBox="0 0 120 120" role="img" aria-label="' + TREE_NAMES[stage] + '">' + t + '</svg>';
}
function sceneSvg() {
  var h = new Date().getHours(), sky = h < 6 ? ['#2b1f5c', '#7a5ab0'] : h < 11 ? ['#ffcf9a', '#ff9fb4'] : h < 17 ? ['#8fd0ff', '#d9f1ff'] : h < 20 ? ['#ff9a8b', '#7a4a9c'] : ['#2b1f5c', '#6a4a9c'], night = h >= 20 || h < 6;
  var sx = h < 6 ? 300 : h < 11 ? 250 : h < 17 ? 290 : 285, sy = h < 6 ? 50 : h < 11 ? 66 : h < 17 ? 42 : h < 20 ? 68 : 46, st = treeStage();
  var stars = night ? [[22, 26], [58, 40], [96, 24], [168, 28], [226, 26], [252, 40], [318, 30], [342, 44]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#fff" opacity=".85"/>'; }).join('') : '';
  return '<svg class="epp-scene" viewBox="0 0 360 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs><rect width="360" height="130" fill="url(#sk)"/>' + stars + '<circle cx="' + sx + '" cy="' + sy + '" r="' + (night ? 12 : 17) + '" fill="' + (night ? '#fff6d6' : '#fff2b8') + '" opacity=".95"/>' + (night ? '' : '<circle cx="' + sx + '" cy="' + sy + '" r="26" fill="#fff2b8" opacity=".25"/>') + '<path d="M0 100q60-34 130-10t120 0 110-14v54H0z" fill="#6cc08a" opacity=".85"/><path d="M0 116q80-22 160-6t200-10v30H0z" fill="#3f9d6a"/><g transform="translate(250 28) scale(.78)">' + treeSvg(st, 'x').replace(/<\/?svg[^>]*>/g, '') + '</g></svg>';
}

/* ---------- my library: bookshelf ---------- */
var BOOKCOL = ['#e86f8f', '#f4a259', '#f2cf66', '#6cc08a', '#5aa9e6', '#9b87f5', '#e07be0', '#4fb5a5', '#d9534f', '#3d6f9e'];
/* free books: old classics on Project Gutenberg, counted in chapters or stories, not pages */
function unitName(b) { return b.unit || 'Page'; }
function readBtn(b, cls) { return b.url && /^https:\/\/www\.gutenberg\.org\//.test(b.url) ? '<a class="epp-btn ' + (cls || '') + '" href="' + esc(b.url) + '" target="_blank" rel="noopener">Read Free Online</a>' : ''; }
function freeBooks() {
  var L = window.EPPOptions ? window.EPPOptions.books || [] : []; if (!L.length) return '';
  var have = {}; books().forEach(function (b) { have[b.title] = 1; });
  return '<div class="epp-card"><h3>Free Books To Choose From</h3><p class="epp-muted">Old classics, free to read online. Tap one to put it on your shelf. The levels are our own guide.</p><p class="epp-ur">یہ پرانی مشہور کتابیں آن لائن مفت پڑھی جا سکتی ہیں۔ کتاب چنیں، وہ آپ کی شیلف میں آ جائے گی۔</p><div class="fbooks">' + L.map(function (b, i) {
    return '<div class="fb">' + book3d({ title: b[0], author: b[1], color: BOOKCOL[i % BOOKCOL.length], id: 'f' + i, type: 'Book' }) + '<div><b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '</span><p>' + esc(b[6]) + '</p><small class="pill2">Level ' + b[2] + '</small> <small class="pill2">' + b[3] + ' ' + (b[3] === 1 ? b[4] : b[4] === 'Story' ? 'Stories' : b[4] + 's') + '</small></div>' + (have[b[0]] ? '<button type="button" class="epp-btn alt" disabled>On Your Shelf</button>' : '<button type="button" class="epp-btn" data-act="bkfree" data-i="' + i + '" aria-label="Add ' + esc(b[0]) + '">Add To My Shelf</button>') + '</div>';
  }).join('') + '</div></div>';
}
var BKTYPES = ['Book', 'Graded Reader', 'Story', 'Article', 'Other'], LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
var BK = { sel: '', add: false, tab: 'prog', ns: { color: BOOKCOL[0], type: 'Book', level: 'B1', status: 'reading' }, filter: 'all' };
var BKT = { run: false, sec: 0, id: 0, asked: false };
function books() { S.books = S.books || []; S.books.forEach(function (b) { if (!b.status) b.status = b.done ? 'done' : 'reading'; b.words = b.words || []; b.quotes = b.quotes || []; }); return S.books; }
function bookFind(id) { return books().filter(function (b) { return b.id === id; })[0]; }
function bookIdx(id) { var a = books(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return i; return -1; }
function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function reroute() { var y = window.scrollY; route(); window.scrollTo(0, y); }
function artSvg(b) {
  var st = hsh(b.id) % 4, o = '';
  if (st === 0) o = '<path d="M0 30q12-12 25 0t25 0 25 0 25 0v12q-12-12-25 0t-25 0-25 0-25 0z" fill="rgba(255,255,255,.55)"/><path d="M0 44q12-12 25 0t25 0 25 0 25 0v12q-12-12-25 0t-25 0-25 0-25 0z" fill="rgba(255,255,255,.3)"/><path d="M0 58q12-12 25 0t25 0 25 0 25 0v14H0z" fill="rgba(0,0,0,.18)"/>';
  else if (st === 1) o = '<circle cx="50" cy="44" r="22" fill="rgba(255,236,150,.92)"/><rect y="46" width="100" height="3" fill="rgba(255,255,255,.4)"/><rect y="53" width="100" height="3" fill="rgba(255,255,255,.3)"/><rect y="60" width="100" height="3" fill="rgba(255,255,255,.2)"/><rect y="66" width="100" height="6" fill="rgba(0,0,0,.14)"/>';
  else if (st === 2) o = '<circle cx="34" cy="44" r="20" fill="rgba(255,255,255,.4)"/><circle cx="62" cy="38" r="18" fill="rgba(255,255,255,.3)"/><circle cx="52" cy="58" r="16" fill="rgba(0,0,0,.16)"/>';
  else o = '<path d="M0 72L70 0h14L0 86z" fill="rgba(255,255,255,.35)"/><path d="M20 72L90 2h10L26 76z" fill="rgba(255,255,255,.2)"/><path d="M0 72h100v8H0z" fill="rgba(0,0,0,.16)"/>';
  return '<svg class="art" viewBox="0 0 100 72" preserveAspectRatio="none">' + o + '</svg>';
}
function book3d(b, cls) {
  return '<div class="bk3 ' + (cls || '') + '" style="--bc:' + esc(b.color || BOOKCOL[0]) + '"><div class="f"><div class="tt"><small>' + esc(b.type || 'Book') + '</small><b>' + esc(b.title) + '</b><span>' + esc(b.author || '') + '</span></div>' + artSvg(b) + '<i class="rib"></i></div><div class="pgs"></div><div class="spn"></div><div class="bkb"></div></div>';
}
function spine(b) {
  var v = hsh(b.id) % 3, h = 134 + Math.min(70, Math.round((b.unit ? 150 : b.pages || 150) / 6)), w = 40 + Math.min(34, Math.round((b.unit ? 150 : b.pages || 150) / 14)), lean = hsh(b.id + 't') % 8 === 0 ? ' lean' : '';
  var bg = 'linear-gradient(90deg,rgba(255,255,255,.34),rgba(255,255,255,.04) 16%,rgba(0,0,0,.12) 70%,rgba(0,0,0,.4)),' + esc(b.color || BOOKCOL[0]);
  return '<button class="bk v' + v + (BK.sel === b.id ? ' sel' : '') + lean + '" data-act="bksel" data-id="' + b.id + '" style="height:' + h + 'px;width:' + w + 'px;background:' + bg + '" title="' + esc(b.title) + '"><i class="bn t"></i><span>' + esc(b.title) + '</span><i class="bn b"></i>' + (v === 2 ? '<u></u>' : '') + '</button>';
}
var PROPS = [
  '<svg class="prop" viewBox="0 0 60 80"><path d="M16 56h28l-4 22H20z" fill="#c9835a"/><rect x="14" y="52" width="32" height="7" rx="2" fill="#dd9a70"/><path d="M30 52C22 38 12 34 8 24c12 0 20 8 22 20 2-14 10-26 22-28-2 12-10 22-22 36z" fill="#5fbf86"/><path d="M30 52c-2-14 0-26 10-34" stroke="#3f9d6a" stroke-width="2" fill="none"/></svg>',
  '<svg class="prop" viewBox="0 0 50 80"><rect x="14" y="40" width="22" height="38" rx="3" fill="#f6ead2"/><rect x="14" y="40" width="22" height="6" rx="3" fill="#e9d6b0"/><path d="M25 38c-6-8 0-14 0-20 6 6 6 12 0 20z" fill="#ffc94d"/><path d="M25 36c-3-4 0-7 0-10 3 3 3 6 0 10z" fill="#fff3b8"/><rect x="24" y="38" width="2" height="4" fill="#7a5a3a"/></svg>',
  '<svg class="prop" viewBox="0 0 60 60"><rect x="8" y="34" width="44" height="9" rx="2" fill="#9b87f5"/><rect x="12" y="25" width="38" height="9" rx="2" fill="#f4a259"/><rect x="10" y="16" width="40" height="9" rx="2" fill="#6cc08a"/><rect x="8" y="34" width="44" height="2" fill="rgba(255,255,255,.4)"/></svg>'
];
function shelfRow(list, empty, pi, extra) { return '<div class="rowwrap"><div class="epp-shelf">' + (list.length ? list.map(spine).join('') : '<p class="epp-muted">' + esc(empty) + '</p>') + '</div><div class="props">' + (extra || PROPS[pi % PROPS.length]) + '</div></div><div class="board"></div>'; }
function readingItem(b) {
  var pct = b.pages ? Math.round(bookRead(b) / b.pages * 100) : 0;
  return '<button class="rn' + (BK.sel === b.id ? ' sel' : '') + '" data-act="bksel" data-id="' + b.id + '">' + book3d(b) + '<div class="ri"><h4>' + esc(b.title) + '</h4><span>' + esc(b.author || '') + '</span><b>' + unitName(b) + ' ' + bookRead(b) + ' of ' + b.pages + '</b><div class="cbar"><i style="width:' + pct + '%"></i></div></div></button>';
}
function bookRead(b) { return b.status === 'done' ? b.pages : (b.page || 0); }
function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
function goalBooks() { return +S.profile.bookgoal || 6; }
function readWeek() { var out = [], t = today(), i, l = S.readlog || {}; for (i = 6; i >= 0; i--) { var d = addDays(t, -i); out.push([d, l[d] || 0]); } return out; }
function cover(b, cls) { return book3d(b, 'big ' + (cls || '')); }
function stars(b) { var s = ''; for (var i = 1; i <= 5; i++) s += '<button type="button" class="st ' + ((b.rating || 0) >= i ? 'on' : '') + '" data-act="bkrate" data-v="' + i + '" aria-label="' + i + ' stars"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></button>'; return '<div class="stars">' + s + '</div>'; }
function chipSet(act, list, cur) { return '<div class="chipset">' + list.map(function (x) { return '<button type="button" class="' + (x === cur ? 'on' : '') + '" data-act="' + act + '" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>'; }
function bookPanel(b) {
  var pct = b.pages ? Math.min(100, Math.round(bookRead(b) / b.pages * 100)) : 0, pace = '';
  if (b.status === 'reading' && b.target) { var left = Math.max(1, daysBetween(today(), b.target)), need = Math.max(0, b.pages - b.page); pace = '<p class="pace"><b>' + Math.ceil(need / left) + ' ' + (b.unit ? (Math.ceil(need / left) === 1 ? b.unit.toLowerCase() : b.unit === 'Story' ? 'stories' : 'chapters') : 'pages') + ' a day</b> to finish by ' + fmt(b.target) + ' (' + plural(left, 'day') + ' left)</p>'; }
  var h = '<div class="epp-card epp-bkpanel"><div class="bkhead">' + cover(b) + '<div class="bki"><p class="epp-mono">' + ({ want: 'Want To Read', reading: 'Reading Now', done: 'Finished' })[b.status] + (b.level ? ' &middot; ' + esc(b.level) : '') + '</p><h2>' + esc(b.title) + '</h2>' + (b.author ? '<p class="epp-muted">' + esc(b.author) + '</p>' : '') + stars(b) + '<div class="epp-row" style="justify-content:flex-start">' + (b.status === 'want' ? '<button class="epp-btn" data-act="bkstatus" data-v="reading">Start Reading</button>' : '') + (b.status === 'reading' ? '<button class="epp-btn" data-act="bkstatus" data-v="done">Mark As Finished</button>' : '') + (b.status === 'done' ? '<button class="epp-btn alt" data-act="bkstatus" data-v="reading">Read It Again</button>' : '') + readBtn(b) + '<button class="epp-btn alt" data-act="bkdel">Remove</button></div></div>' + ring(pct / 100, pct + '%', 'Read') + '</div>';
  h += '<div class="epp-seg bktabs">' + [['prog', 'Progress'], ['words', 'Words (' + b.words.length + ')'], ['quotes', 'Quotes (' + b.quotes.length + ')'], ['notes', 'Notes']].map(function (t) { return '<button type="button" class="' + (BK.tab === t[0] ? 'on' : '') + '" data-act="bktab" data-v="' + t[0] + '"><b>' + t[1] + '</b></button>'; }).join('') + '</div>';
  if (BK.tab === 'prog') {
    h += '<div class="cnt"><button class="rb" data-act="bkpage" data-d="' + (b.unit ? -1 : -10) + '" aria-label="' + (b.unit ? 'Minus one' : 'Minus ten pages') + '">&minus;</button><div class="cnum"><span class="epp-dot" id="bk-n">' + bookRead(b) + '</span><small id="bk-s">' + unitName(b) + ' ' + bookRead(b) + ' of ' + b.pages + '</small></div><button class="rb big" data-act="bkpage" data-d="' + (b.unit ? 1 : 10) + '" aria-label="' + (b.unit ? 'Plus one' : 'Plus ten pages') + '">+</button></div><div class="cbar"><i id="bk-f" style="width:' + pct + '%"></i></div>';
    h += b.unit ? pace : '<div class="epp-row"><button class="epp-btn alt" data-act="bkpage" data-d="1">+ 1 Page</button><button class="epp-btn alt" data-act="bkpage" data-d="5">+ 5 Pages</button><button class="epp-btn alt" data-act="bkpage" data-d="25">+ 25 Pages</button></div>' + pace;
    h += '<label>Finish By (Optional)</label><input type="date" data-bind="books.' + bookIdx(b.id) + '.target" value="' + esc(b.target || '') + '">' + valChips('[data-bind="books.' + bookIdx(b.id) + '.target"]', [[addDays(today(), 7), '1 Week'], [addDays(today(), 14), '2 Weeks'], [addDays(today(), 30), '1 Month'], [addDays(today(), 60), '2 Months']]) + '';
    h += '<div class="bksess"><p class="epp-mono">Reading Session</p><div class="sessrow"><span class="epp-dot" id="bks-t">' + bkFmt(BKT.sec) + '</span><button class="epp-btn' + (BKT.run ? ' alt' : '') + '" data-act="bkread" id="bks-b">' + (BKT.run ? 'Stop' : 'Start Reading') + '</button></div>' + (BKT.asked ? '<div class="sessform"><label>' + (b.unit ? (b.unit === 'Story' ? 'Stories' : 'Chapters') : 'Pages') + ' You Finished In This Session</label><input id="bks-p" type="number" min="0" max="500" value="' + (b.unit ? 1 : 10) + '">' + valChips('#bks-p', (b.unit ? [1, 2, 3] : [2, 5, 10, 20, 30]).map(function (x) { return [x, String(x)]; })) + '<button class="epp-btn" data-act="bksess">Save Session</button></div>' : '') + '<p class="epp-muted">The minutes are added to today\'s practice.</p></div>';
  }
  if (BK.tab === 'words') h += '<p class="epp-muted">New words from this book go into your Smart Review cards.</p><div class="wrow2"><input id="bkw-w" placeholder="Word"><input id="bkw-m" placeholder="Meaning"><button class="epp-btn" data-act="bkword">Add</button></div>' + (b.words.length ? b.words.map(function (w, i) { return '<div class="bkli"><button class="epp-ico" data-act="say" data-w="' + esc(w.w) + '" aria-label="Hear">&#9654;</button><div><b>' + esc(w.w) + '</b> <span class="epp-muted">' + esc(w.m || '') + '</span></div><button class="x" data-act="bkwdel" data-i="' + i + '" aria-label="Remove">&times;</button></div>'; }).join('') : '<p class="epp-muted">No words yet.</p>');
  if (BK.tab === 'quotes') h += '<textarea id="bkq-t" rows="3" placeholder="A line worth keeping"></textarea><button class="epp-btn" data-act="bkquote">Save Quote</button>' + (b.quotes.length ? b.quotes.map(function (q, i) { return '<div class="bkq"><p>&ldquo;' + esc(q) + '&rdquo;</p><button class="x" data-act="bkqdel" data-i="' + i + '" aria-label="Remove">&times;</button></div>'; }).join('') : '<p class="epp-muted">Quotes you keep appear here.</p>');
  if (BK.tab === 'notes') h += '<label>My Notes About This Book</label>' + bind('books.' + bookIdx(b.id) + '.notes', '', 'ta', 6) + '<label>Type</label>' + chipSet('bktypeset', BKTYPES, b.type) + '<label>Level</label>' + chipSet('bklevelset', LEVELS, b.level);
  return h + '</div>';
}
function bkFmt(s) { var m = Math.floor(s / 60), x = s % 60; return ('0' + m).slice(-2) + ':' + ('0' + x).slice(-2); }
V.shelf = function () {
  var bs = books(), yr = String(new Date().getFullYear()), now = bs.filter(function (b) { return b.status === 'reading'; }), want = bs.filter(function (b) { return b.status === 'want'; }), fin = bs.filter(function (b) { return b.status === 'done'; });
  var finYr = fin.filter(function (b) { return (b.doneDt || '').indexOf(yr) === 0; }).length, pg = 0; bs.forEach(function (b) { if (!b.unit) pg += bookRead(b); });
  var wk = readWeek(), mx = Math.max.apply(null, wk.map(function (x) { return x[1]; }).concat([10])), gl = goalBooks();
  var h = head('My Bookshelf', 'lib', 'Your reading life in English') + themeCard();
  h += '<div class="epp-bento shelfstats"><div class="epp-glasscard t-goalring" style="grid-column:span 12"><div class="gh"><i>' + icon('words') + '</i><b>Reading Goal ' + yr + '</b><span class="chip" data-act="bkgoal" data-d="1">+ 1</span><span class="chip" data-act="bkgoal" data-d="-1">&minus; 1</span></div><div class="grow">' + ring(Math.min(1, finYr / gl), finYr + '/' + gl, 'Books') + '<div><p class="epp-muted">' + (finYr >= gl ? 'Goal reached. Wonderful!' : (gl - finYr) + ' more ' + (gl - finYr === 1 ? 'book' : 'books') + ' to reach your goal this year.') + '</p><div class="epp-stats" style="margin:8px 0 0"><div><b>' + now.length + '</b><span>Reading</span></div><div><b>' + want.length + '</b><span>Want To Read</span></div><div><b>' + fin.length + '</b><span>Finished</span></div><div><b>' + pg + '</b><span>Pages</span></div></div></div></div></div></div>';
  h += '<div class="epp-card"><div class="gh"><i>' + icon('progress') + '</i><b>Pages This Week</b></div><div class="epp-bars">' + wk.map(function (x, i) { return '<div title="' + x[1] + ' pages"><i style="height:' + Math.max(3, Math.round(x[1] / mx * 100)) + '%"></i><span>' + DOW[(new Date(x[0] + 'T00:00:00').getDay() + 6) % 7].charAt(0) + '</span></div>'; }).join('') + '</div></div>';
  var ringCard = '<div class="shelfcard">' + ring(Math.min(1, finYr / gl), String(finYr), 'of ' + gl + ' in ' + yr) + '</div>';
  h += '<div class="epp-cabinet"><div class="cabhd"><h3>Library</h3><span class="chip">' + finYr + ' Finished This Year</span></div>';
  h += '<p class="cabl">Reading Now</p><div class="readnow">' + (now.length ? now.map(readingItem).join('') : '<p class="epp-muted">Pick a book and start reading.</p>') + '</div><div class="board"></div>';
  h += '<p class="cabl">Finished <b>' + fin.length + '</b></p>' + shelfRow(fin, 'Finished books stand here.', 2, ringCard);
  h += '<div class="cabhd"><p class="cabl" style="margin:0">Want To Read <b>' + want.length + '</b></p>' + (want.length ? '<button class="pill" data-act="bkpick">Pick My Next Read</button>' : '') + '</div>' + shelfRow(want, 'Books you plan to read wait here.', 1);
  h += '<button class="epp-btn big" data-act="bkadd">' + (BK.add ? 'Close' : '+ Add A Book') + '</button></div>';
  if (BK.add) h += freeBooks() + '<div class="epp-card"><h3>Or Add Your Own Book</h3><p class="epp-muted">Write the name of any English book, story or article you are reading, on paper or on your phone. Your shelf keeps the record of your pages.</p><label>Title</label><input id="bk-t" placeholder="For example: The Little Prince"><label>Author (Optional)</label><input id="bk-a"><label>Number Of Pages</label><input id="bk-p" type="number" min="1" max="2000" value="120">' + valChips('#bk-p', [30, 60, 120, 200, 300].map(function (x) { return [x, x + ' Pages']; })) + '<label>Type</label>' + chipSet('bkntype', BKTYPES, BK.ns.type) + '<label>English Level</label>' + chipSet('bknlevel', LEVELS, BK.ns.level) + '<label>Shelf</label>' + chipSet('bknstat', ['Reading Now', 'Want To Read'], BK.ns.status === 'want' ? 'Want To Read' : 'Reading Now') + '<label>Colour</label><div class="epp-colors" id="bk-c">' + BOOKCOL.map(function (c) { return '<button type="button" style="background:' + c + '" class="' + (c === BK.ns.color ? 'on' : '') + '" data-act="bkcol" data-v="' + c + '"></button>'; }).join('') + '</div><button class="epp-btn big" data-act="bksave">Put It On The Shelf</button></div>';
  var sel = bookFind(BK.sel); if (sel) h += bookPanel(sel);
  return h;
};
function bkSet(b, page) {
  var old = bookRead(b); b.page = Math.max(0, Math.min(b.pages, page)); if (b.status === 'done') b.status = b.page >= b.pages ? 'done' : 'reading'; var d = b.page - old;
  if (d > 0 && !b.unit) { S.readlog = S.readlog || {}; S.readlog[today()] = (S.readlog[today()] || 0) + d; }
  save(); if (b.page >= b.pages && b.status === 'reading') return bkFinish(b);
  var n = $('#bk-n'), f = $('#bk-f'), sm = $('#bk-s'); if (n) n.textContent = b.page; if (f) f.style.width = Math.round(b.page / b.pages * 100) + '%'; if (sm) sm.textContent = unitName(b) + ' ' + b.page + ' of ' + b.pages; var rs = $('.rn.sel .ri b'), rf = $('.rn.sel .cbar i'); if (rs) rs.textContent = unitName(b) + ' ' + b.page + ' of ' + b.pages; if (rf) rf.style.width = Math.round(b.page / b.pages * 100) + '%';
}
function bkFinish(b) { b.status = 'done'; b.done = true; b.page = b.pages; b.doneDt = today(); if (!b.rating) b.rating = 0; save(); toast('Book Finished. Well Done!'); reroute(); }
function bkTick() { BKT.sec++; var t = $('#bks-t'); if (t) t.textContent = bkFmt(BKT.sec); }
function bkAct(a, b, e) {
  var bk = bookFind(BK.sel), v = b.dataset.v;
  if (a === 'bkfree') {
    var fb = window.EPPOptions.books[+b.dataset.i]; if (books().some(function (x) { return x.title === fb[0]; })) return;
    books().push({ id: Date.now().toString(36), title: fb[0], author: fb[1], pages: fb[3], unit: fb[4], url: 'https://www.gutenberg.org/ebooks/' + fb[5], page: 0, color: BOOKCOL[+b.dataset.i % BOOKCOL.length], type: 'Book', level: fb[2], status: 'want', rating: 0, words: [], quotes: [], start: today() });
    save(); toast('Added To Want To Read'); return reroute();
  }
  if (a === 'bkadd') { BK.add = !BK.add; return reroute(); }
  if (a === 'bkpick') { var wl2 = books().filter(function (x) { return x.status === 'want'; }); if (!wl2.length) return; var pk = wl2[Math.floor(Math.random() * wl2.length)]; BK.sel = pk.id; BK.tab = 'prog'; toast('Your Next Read: ' + pk.title); return reroute(); }
  if (a === 'bkcol') { BK.ns.color = v; $$('#bk-c button').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'bksave') { var t = ($('#bk-t').value || '').trim(); if (!t) { $('#bk-t').focus(); return; } var nb = { id: Date.now().toString(36), title: t, author: ($('#bk-a').value || '').trim(), pages: Math.max(1, Math.min(2000, +$('#bk-p').value || 100)), page: 0, color: BK.ns.color, type: BK.ns.type, level: BK.ns.level, status: BK.ns.status, rating: 0, words: [], quotes: [], start: today() }; books().push(nb); BK.add = false; BK.sel = nb.id; BK.tab = 'prog'; save(); return reroute(); }
  if (a === 'bksel') { BK.sel = BK.sel === b.dataset.id ? '' : b.dataset.id; BK.tab = 'prog'; clearInterval(BKT.id); BKT = { run: false, sec: 0, id: 0, asked: false }; return reroute(); }
  if (a === 'bkntype') { BK.ns.type = v; return setOn(b); } if (a === 'bknlevel') { BK.ns.level = v; return setOn(b); } if (a === 'bknstat') { BK.ns.status = v === 'Want To Read' ? 'want' : 'reading'; return setOn(b); }
  if (a === 'bktab') { BK.tab = v; return reroute(); }
  if (!bk && a !== 'bkgoal') return;
  if (a === 'bkpage') return bkSet(bk, bookRead(bk) + (+b.dataset.d));
  if (a === 'bkstatus') { if (v === 'done') return bkFinish(bk); bk.status = v; if (v === 'reading' && bk.page >= bk.pages) bk.page = 0; bk.done = false; save(); return reroute(); }
  if (a === 'bkrate') { bk.rating = +v; save(); return reroute(); }
  if (a === 'bktypeset') { bk.type = v; save(); return reroute(); } if (a === 'bklevelset') { bk.level = v; save(); return reroute(); }
  if (a === 'bkdel') { if (confirm('Remove this book from the shelf?')) { S.books = books().filter(function (x) { return x.id !== BK.sel; }); BK.sel = ''; save(); reroute(); } return; }
  if (a === 'bkgoal') { S.profile.bookgoal = Math.max(1, Math.min(60, goalBooks() + (+b.dataset.d))); save(); return reroute(); }
  if (a === 'bkword') { var w = ($('#bkw-w').value || '').trim(), m = ($('#bkw-m').value || '').trim(); if (!w) { $('#bkw-w').focus(); return; } bk.words.push({ w: w, m: m }); save(); return reroute(); }
  if (a === 'bkwdel') { bk.words.splice(+b.dataset.i, 1); save(); return reroute(); }
  if (a === 'bkquote') { var q = ($('#bkq-t').value || '').trim(); if (!q) return; bk.quotes.push(q); save(); return reroute(); }
  if (a === 'bkqdel') { bk.quotes.splice(+b.dataset.i, 1); save(); return reroute(); }
  if (a === 'bkread') { if (BKT.run) { BKT.run = false; clearInterval(BKT.id); BKT.asked = true; var m2 = Math.floor(BKT.sec / 60); if (m2 >= 1) { var cd = D(stats().cur); cd.mins = (+cd.mins || 0) + m2; save(); toast(m2 + ' Minutes Added To Today'); } return reroute(); } BKT.run = true; BKT.sec = 0; BKT.asked = false; BKT.id = setInterval(bkTick, 1000); return reroute(); }
  if (a === 'bksess') { var pgs = Math.max(0, +($('#bks-p').value || 0)); BKT = { run: false, sec: 0, id: 0, asked: false }; if (pgs) return bkSet(bk, bookRead(bk) + pgs), reroute(); return reroute(); }
}
function setOn(b) { $$('[data-act=' + b.dataset.act + ']').forEach(function (x) { x.classList.toggle('on', x === b); }); }

function shelfChips() { var cur = S.profile.shelf || 'walnut'; return '<div class="chipset">' + ['Walnut', 'Oak', 'Ivory', 'Plum'].map(function (x) { return '<button type="button" class="' + (x.toLowerCase() === cur ? 'on' : '') + '" data-act="shelfwood" data-v="' + x.toLowerCase() + '">' + x + '</button>'; }).join('') + '</div>'; }
function themeCard() { return '<div class="epp-card"><div class="gh"><i>' + icon('palette') + '</i><b>Colours</b></div><p class="epp-mono">Colour Theme</p>' + themeSwatches() + '<p class="epp-mono">Shelf Wood</p>' + shelfChips() + '</div>'; }

/* ---------- sunday reset (weekly look back) ---------- */
V.reset = function () {
  var ws = weekStart(0), we = new Date(ws), a, b, done = 0, mins = 0, words = 0; we.setDate(ws.getDate() + 6); a = isoDate(ws); b = isoDate(we);
  Object.keys(S.days).forEach(function (k) { var d = S.days[k]; if (d.done && d.dt >= a && d.dt <= b) { done++; mins += +d.mins || 0; wl(d).forEach(function (w) { if (w && w.w) words++; }); } });
  var key = 'reset.' + a;
  return head('Sunday Reset', 'home', 'Close the week gently') + '<div class="epp-card"><p class="epp-mono">This Week</p><div class="epp-stats" style="margin:8px 0 0"><div><b>' + done + '</b><span>Days Done</span></div><div><b>' + mins + '</b><span>Minutes</span></div><div><b>' + words + '</b><span>New Words</span></div><div><b>' + stats().streak + '</b><span>Streak</span></div></div></div>'
    + '<div class="epp-card"><label>What Went Well This Week?</label>' + bind(key + '.good', '', 'ta', 3) + '<label>What Was Hard?</label>' + bind(key + '.hard', '', 'ta', 3) + '<label>One Small Step For Next Week</label>' + bind(key + '.next') + '<label>My English Win This Week</label>' + bind(key + '.win') + '</div>';
};

function installHtml() {
  if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone) return '';
  if (installEv) return '<div id="epp-inst"><button class="epp-btn alt wide" data-act="install">Install This Planner On My Phone</button></div>';
  return '<p id="epp-inst" class="epp-muted epp-center">' + (/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'To keep the planner on your phone like an app, tap Share, then Add To Home Screen.' : 'To keep the planner on your phone like an app, open the browser menu and tap Install App.') + '</p>';
}
function homeGlass() {
  var st = stats(), n = todayN(), u = unitOf(n), h = dashboard();
  var links = [['week', 'My Week'], ['shelf', 'My Bookshelf'], ['reset', 'Sunday Reset'], ['units', M.unit_word + 's'], ['words', 'My Words'], ['assess', 'Where I Am Now'], ['goals', 'Goals'], ['voice', 'My Voice'], ['lib', 'Library'], ['base', 'Word Baseline'], ['index', 'Master Index'], ['puzzles', 'Games And Puzzles'], ['notes', 'Notes']];
  if (KIDS) links = [['units', M.unit_word + 's'], ['words', 'My Words'], ['stickers', 'Sticker Book'], ['pledge', 'My Promise'], ['voice', 'My Voice']].concat(S.profile.track === 'pre' ? [['pguide', 'Parent Guide']] : []).concat([['more', 'For Parents']]);
  h += '<div class="epp-chiprow big">' + links.map(function (l) { return '<button class="pill" data-act="go" data-to="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>';
  if (isOpen(n)) setTimeout(function () { getUnit(u, function (un) { var tt = $('#epp-todaytask'); if (un && tt) tt.textContent = un.days[dayIn(n) - 1].task; }); }, 0);
  h += installHtml();
  if (!hasCode()) h += unlockCard();
  setTimeout(guideOffer, 400);
  return h;
}

var LASTV = '';
function route() {
  stopVoice(); if (mr && mr.state === 'recording') mr.stop(); applyTheme();
  var hs = (location.hash || '').replace(/^#/, '') || 'home', p = hs.split('/'), v = p[0];
  if (!S.profile.name && v !== 'setup') { v = 'setup'; }
  var f = V[v] || V.home, html = f(p[1]);
  if (v === 'setup') root.innerHTML = (v === 'setup' ? '' : topbar()) + '<div class="epp-main">' + html + '</div>' + (v === 'setup' ? '' : dock(v) + fab());
  else root.innerHTML = fxHtml() + '<div class="epp-shell">' + sidebar(v) + '<div class="epp-col">' + topbar() + '<div class="epp-main">' + html + '</div>' + dock(v) + '</div></div>' + fab();
  if (v === 'dash' || v === 'home') { infoBtns(); dashFx(); }
  if (LASTV !== hs) { LASTV = hs; enterFx(); countUp(); }
  recInit(); if (!GUIDE || GUIDE.mode !== 'tour') window.scrollTo(0, 0);
  var sw = $('#wsearch'); if (sw) sw.addEventListener('input', function () { var q = sw.value.toLowerCase(); $$('.epp-wl').forEach(function (r) { r.style.display = r.dataset.t.indexOf(q) < 0 ? 'none' : ''; }); });
  valSync();
  if (S.profile.color) root.style.setProperty(KIDS ? '--epp-me' : '--a', S.profile.color);
  if (GUIDE && GUIDE.mode === 'tour') setTimeout(spotUpdate, 500);
}
function go(to) { if (location.hash === '#' + to) route(); else location.hash = to; }
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
var installEv = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; var ib = $('#epp-inst'); if (ib) ib.outerHTML = installHtml(); });
root.addEventListener('input', function (e) {
  var t = e.target; if (!t.dataset || !t.dataset.bind) return;
  if (t.type === 'checkbox') setp(S, t.dataset.bind, t.checked ? 1 : 0); else setp(S, t.dataset.bind, t.value);
  save(); optSync(t);
});
root.addEventListener('change', function (e) {
  var t = e.target; if (t.dataset && t.dataset.act === 'import' && t.files[0]) { var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(r.result); if (j && j.days) { var c = S.code; S = j; S = fixState(S); S.code = c || ''; S.syn = ''; if (c) { S.syn = c; S.at = 0; } save(); toast('Backup Loaded'); go('home'); } else alert('This file is not a planner backup.'); } catch (x) { alert('This file could not be read.'); } }; r.readAsText(t.files[0]); }
});
var dialOn = false;
root.addEventListener('pointerdown', function (e) {
  var h = e.target.closest('[data-hold]'); if (h) { e.preventDefault(); return holdStart(+h.dataset.hold); }
  if (e.target.closest('#dial')) { dialOn = true; dialDrag(e); }
});
window.addEventListener('pointermove', function (e) { if (dialOn) { e.preventDefault(); dialDrag(e); } }, { passive: false });
window.addEventListener('pointerup', function () { dialOn = false; holdStop(); });
window.addEventListener('pointercancel', function () { dialOn = false; holdStop(); });
root.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act]'); if (!b || b.type === 'file') return; var a = b.dataset.act;
  if (a === 'go') return go(b.dataset.to);
  if (a === 'sfold') { var fd = b.nextElementSibling, op = fd.hidden; fd.hidden = !op; b.setAttribute('aria-expanded', op); $('u', b).innerHTML = op ? '&minus;' : '+'; S.profile.menu = op ? 1 : 0; return save(); }
  if (a === 'opt') return optTap(b); if (a === 'optword') return bankTap(b); if (a === 'optput') return optPut(b); if (a === 'valput') return valPut(b); if (a === 'optsent') return fillSent(b);
  if (a === 'say') return speak(b.dataset.w, !!b.dataset.slow);
  if (a === 'wscell') {
    var rr = +b.dataset.r, cc = +b.dataset.c;
    if (!wsSel) { wsSel = [rr, cc]; return reroute(); }
    var bd = wsBuild(), dr = rr - wsSel[0], dc = cc - wsSel[1], len = Math.max(Math.abs(dr), Math.abs(dc)) + 1, ok = (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc));
    if (ok) { var sr = Math.sign(dr), sc = Math.sign(dc), str = ''; for (var i = 0; i < len; i++) str += bd.g[wsSel[0] + sr * i][wsSel[1] + sc * i]; var rev = str.split('').reverse().join(''); WS.words.forEach(function (w) { if (w === str || w === rev) { S.puzzle = S.puzzle || { found: {} }; S.puzzle.found[w] = 1; save(); } }); }
    wsSel = null; return reroute();
  }
  if (a === 'wsreset') { S.puzzle = { found: {} }; wsSel = null; save(); return reroute(); }
  if (a === 'theme') { S.profile.theme = b.dataset.v; save(); applyTheme(); $$('[data-act=theme]').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); var tn = THL().filter(function (t) { return t[0] === b.dataset.v; })[0]; if (tn) $$('.thn').forEach(function (x) { x.textContent = tn[1]; }); return; }
  if (a === 'look' || a === 'anim' || a === 'paper') { S.profile[a] = b.dataset.v; save(); applyTheme(); $$('[data-act=' + a + ']').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); if (a === 'anim' && b.dataset.v !== 'off') { enterFx(); countUp(); } return; }
  if (a === 'homestyle') { S.profile.home = b.dataset.v; save(); return route(); }
  if (a.indexOf('bk') === 0) return bkAct(a, b, e);
  if (a === 'shelfwood') { S.profile.shelf = b.dataset.v; save(); applyTheme(); $$('[data-act=shelfwood]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'thememenu') { var op = $('.epp-themepop'); if (op) return op.remove(); var pd = document.createElement('div'); pd.className = 'epp-themepop'; pd.innerHTML = '<p class="epp-mono">Colour Theme</p>' + themeSwatches() + styleOpts() + (KIDS ? '' : '<p class="epp-mono" style="margin-top:10px">Shelf Wood</p>' + shelfChips()); b.closest('.epp-bar').appendChild(pd); return; }
  if (a === 'dashrng') { DASH.rng = b.dataset.v; var dc = $('#dash-ch'); dc.innerHTML = dashChart(); dc.classList.add('epp-enter'); return; }
  if (a === 'dashpt') { $('#dash-pt').textContent = b.dataset.v; return; }
  if (a === 'dashcal') { DASH.cal = Math.min(0, DASH.cal + (+b.dataset.v)); return reroute(); }
  if (a === 'wkprev') { WEEKOFF--; return reroute(); }
  if (a === 'wknext') { WEEKOFF++; return reroute(); }
  if (a === 'gopen') return guideOpen();
  if (a === 'gtour') return tourStart();
  if (a === 'coachsay') { var cc = KIDS ? SAY.home : coach(); return playItems([{ t: cc[1], lang: 'ur', key: '' }, { t: cc[0], lang: 'en', key: '' }].filter(function (x, i) { return i === 0 ? !!pickVoice('ur') : !pickVoice('ur'); })); }
  if (a === 'rvflip') { if (e.target.closest('[data-act=rvsay]')) return; RV.flip = !RV.flip; return revDraw(); }
  if (a === 'rvsay') { var cd = RV.q[RV.i]; return cd && speak(cd.w, false); }
  if (a === 'rvgrade') return revGrade(+b.dataset.g);
  if (a === 'tmgo') return tmGo();
  if (a === 'tmadd') return tmAdd(false);
  if (a === 'tmreset') { TM.left = TM.total; TM.run = false; clearInterval(TM.id); return tmDraw(); }
  if (a === 'shshare') return shShare();
  if (a === 'print') return window.print();
  if (a === 'remind') { var rt = $('#rm-time').value || '20:00'; S.profile.remind = rt; save(); return icsDownload(rt); }
  if (a === 'repsave' || a === 'repsend' || a === 'repstop' || a === 'repchange') return repAct(a, b);
  if (a === 'readtask') { if (b.classList.contains('on')) return stopVoice(); return readTask(); }
  if (a === 'sayslot') { var sn = b.dataset.slot, st = SAY[sn] || []; return playItems([{ t: st[0], lang: 'en', key: 'say-' + sn + '-en' }, { t: st[1], lang: 'ur', key: 'say-' + sn + '-ur' }]); }
  if (a === 'testvoice') return playItems([{ t: 'Hello! I am your English friend. Let us learn together.', lang: 'en', key: '' }, { t: 'ہیلو! میں آپ کا انگریزی کا دوست ہوں۔', lang: 'ur', key: '' }]);
  if (a === 'scale') { var cur = +getp(S, b.dataset.path) === +b.dataset.v; setp(S, b.dataset.path, cur ? 0 : +b.dataset.v); save(); $$('[data-path="' + b.dataset.path + '"]').forEach(function (x) { x.classList.toggle('on', +x.dataset.v === +getp(S, b.dataset.path)); }); return; }
  if (a === 'setv') { setp(S, b.dataset.path, b.dataset.v); save(); $$('[data-path="' + b.dataset.path + '"]').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); return; }
  if (a === 'tier') { setp(S, 'unit.' + b.dataset.u + '.tier', b.dataset.v); save(); $$('[data-act=tier]').forEach(function (x) { x.classList.toggle('on', x.dataset.v === b.dataset.v); }); return; }
  if (a === 'color') { S.profile.color = b.dataset.v; save(); root.style.setProperty(KIDS ? '--epp-me' : '--a', b.dataset.v); $$('.epp-colors button').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'track') { S.profile.track = b.dataset.v; $$('[data-act=track]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'track2') { S.profile.track = b.dataset.v; U = {}; save(); $$('[data-act=track2]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (a === 'setup') { var n = $('#s-name').value.trim(); if (!n) { $('#s-name').focus(); return; } S.profile.name = n; S.profile.start = $('#s-start').value || today(); if (!KIDS) S.profile.mins = +($('#s-mins').value) || 20; if (KIDS && !S.profile.track) S.profile.track = 'a1'; save(); return go(S.pledge ? 'home' : 'pledge'); }
  if (a === 'sign') { var sg = (S.pledge && S.pledge.sign || '').trim(); if (!sg) { alert('Please type your name to sign.'); return; } S.pledge.date = today(); save(); return route(); }
  if (a === 'tick') { var kn = todayN(), kd; if (!isOpen(kn)) return go('day/' + kn); kd = D(kn); kd.tk = kd.tk || {}; var row = b.closest('.epp-ck'), was = row.classList.contains('on'); kd.tk[b.dataset.v] = was ? 2 : 1; save(); row.classList.toggle('on', !was); b.setAttribute('aria-checked', was ? 'false' : 'true'); if (!was && row.parentNode.querySelectorAll('.epp-ck:not(.on)').length === 0 && !kd.done) toast('All Ticked. Now Mark The Day As Done'); return; }
  if (a === 'info') { var gh = b.closest('.gh'), nx = gh.nextElementSibling; if (nx && nx.className === 'qinfo') { nx.remove(); b.setAttribute('aria-expanded', 'false'); return; } var inf = INFO[b.dataset.v], dv = document.createElement('div'); dv.className = 'qinfo'; dv.innerHTML = '<p>' + esc(inf[0]) + '</p><p class="epp-ur">' + esc(inf[1]) + '</p>'; gh.parentNode.insertBefore(dv, gh.nextSibling); b.setAttribute('aria-expanded', 'true'); return; }
  if (a === 'finish') {
    var n2 = +b.dataset.n, d = D(n2), auto = 0;
    if (d.done) { if (!confirm('Remove the Done mark from Day ' + n2 + '? Your writing stays.')) return; d.was = d.dt; d.done = 0; d.dt = ''; save(); return route(); }
    if (TM.n === n2 && TM.left < TM.total) tmAdd(false, true);
    if (!+d.mins) { d.mins = goalMins(); auto = 1; } d.done = 1; d.dt = d.was || today(); d.was = ''; save();
    var st = stats(); if (KIDS) stickerPop(n2); else toast('Day ' + n2 + ' Done. ' + (auto ? d.mins + ' Minutes Added' : 'Well Done!'));
    return go(st.complete ? 'cert' : (dayIn(n2) === UD ? 'unit/' + unitOf(n2) : 'home'));
  }
  if (a === 'rec-start') return recStart(b.closest('.epp-rec'));
  if (a === 'rec-stop') return recStop(b.closest('.epp-rec'));
  if (a === 'install' && installEv) { installEv.prompt(); installEv = null; return; }
  if (a === 'verify') { var c = ($('#codein').value || '').trim().toUpperCase(); b.disabled = true; fetch(C.rest + 'verify', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-EPP-Dev': DEV, 'X-EPP-Key': C.key || '' }, body: JSON.stringify({ type: C.type, code: c }) }).then(function (r) { return r.json(); }).then(function (j) { b.disabled = false; if (j.ok) { S.code = j.code; lockMsg = ''; U = {}; LIB = null; store(); pull(function (r) { go('home'); toast(r === 2 && stats().done ? 'Welcome Back. Your Pages Are Here' : 'Your Planner Is Open'); }, true); } else { lockMsg = j.msg || 'This code is not valid.'; $('#codemsg').textContent = lockMsg; } }).catch(function () { b.disabled = false; $('#codemsg').textContent = 'Could not reach the server. Please check your internet.'; }); return; }
  if (a === 'backup') { b.disabled = true; push().then(function (j) { b.disabled = false; toast(j.ok ? 'Backed Up' : 'Could Not Back Up. Check Your Internet'); }); return; }
  if (a === 'restore') { if (!confirm('Bring back your online backup? It replaces the pages on this phone.')) return; api('state?type=' + C.type).then(function (j) { if (j.ok && j.state) { adopt(j.state, j.at, false); toast('Backup Restored'); route(); } else toast('No Online Backup Found'); }, function () { toast('Could Not Reach The Backup. Check Your Internet'); }); return; }
  if (a === 'export') { var bl = new Blob([JSON.stringify(S)], { type: 'application/json' }), l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'english-planner-' + C.type + '-' + today() + '.json'; l.click(); return; }
  if (a === 'reset') { if (confirm('This erases all your pages and recordings on this phone.' + (hasCode() ? ' Your online backup stays: enter your code again to bring the pages back.' : ' There is no online backup, so they cannot come back.') + ' Continue?')) { clearTimeout(saveT); saveT = 0; clearTimeout(syncT); localStorage.removeItem(KEY); recWipe(); S = null; load(); go('setup'); } return; }
});
var STK_CH = ['peasy', 'minty', 'blu', 'honey', 'kiki', 'leo'], STK_EX = ['happy', 'smile', 'wow', 'wave'];
function dayStickerHtml(n) {
  if (M.stickers && M.stickers.length) return '<img class="stk-img" src="' + esc(M.stickers[(n - 1) % M.stickers.length]) + '" alt="">';
  return '<span class="stk-ch">' + (window.EPPChars ? window.EPPChars.svg(STK_CH[(n - 1) % 6], STK_EX[Math.floor((n - 1) / 6) % 4]) : '') + '</span>';
}
function stickerPop(n) { var ss = SAY.sticker || []; playItems([{ t: ss[0], lang: 'en', key: 'say-sticker-en' }, { t: ss[1], lang: 'ur', key: 'say-sticker-ur' }]); var d = document.createElement('div'); d.className = 'epp-pop'; d.innerHTML = '<div><div class="stk-big">' + dayStickerHtml(n || 1) + '</div><b>New Sticker!</b></div>'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }

/* ---------- boot ---------- */
load();
root.classList.add('epp-glass'); applyTheme();
if ('serviceWorker' in navigator) navigator.serviceWorker.register(C.sw, { scope: C.swscope }).catch(function () {});
if (S.code) pull(function (r) { if (r === 2) reroute(); });
else if (C.owner) api('verify', { method: 'POST', body: { type: C.type, code: C.owner } }).then(function (j) { if (j.ok) { S.code = C.owner; store(); pull(route, true); } }).catch(function () {}); /* site owner: everything open */
if (!location.hash) location.hash = S.profile.name ? 'home' : 'setup'; else route();
})();
