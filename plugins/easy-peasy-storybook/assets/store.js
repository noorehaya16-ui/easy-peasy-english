/* Easy Peasy Story Book: keeps books on the device first, then on the website when the writer is logged in.
   Nothing the writer types waits for the internet. */
(function () {
'use strict';
var CFG = JSON.parse(document.getElementById('app').getAttribute('data-cfg'));
var X = window.EPSB_STORE = { cfg: CFG, user: null, nonce: '', free: 3, max: 200, freeBooks: 1, maxBooks: 60, price: '', whatsapp: '', online: navigator.onLine !== false, state: 'saved' };
var db = null, listeners = [];

X.on = function (f) { listeners.push(f); };
function tell(k) { listeners.forEach(function (f) { f(k); }); }
X.id = function (n) { var a = new Uint8Array(n || 12), s = '', i; crypto.getRandomValues(a); for (i = 0; i < a.length; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'[a[i] % 36]; return s; };

/* ---------- device storage (IndexedDB; memory if the browser blocks it) ---------- */
var mem = { books: {}, images: {} };
function open() {
	return new Promise(function (ok) {
		try {
			var q = indexedDB.open('epsb', 1);
			q.onupgradeneeded = function () { q.result.createObjectStore('books', { keyPath: 'uid' }); q.result.createObjectStore('images', { keyPath: 'id' }); };
			q.onsuccess = function () { db = q.result; db.onversionchange = function () { db.close(); }; ok(); };
			q.onerror = q.onblocked = function () { ok(); };
		} catch (e) { ok(); }
	});
}
function tx(store, mode, fn) {
	return new Promise(function (ok, no) {
		var t = db.transaction(store, mode), r = fn(t.objectStore(store));
		t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { no(t.error); };
	});
}
function put(s, v) { if (!db) { mem[s][v.uid || v.id] = v; return Promise.resolve(); } return tx(s, 'readwrite', function (o) { return o.put(v); }); }
function get(s, k) { return db ? tx(s, 'readonly', function (o) { return o.get(k); }) : Promise.resolve(mem[s][k]); }
function all(s) { return db ? tx(s, 'readonly', function (o) { return o.getAll(); }) : Promise.resolve(Object.keys(mem[s]).map(function (k) { return mem[s][k]; })); }
function del(s, k) { if (!db) { delete mem[s][k]; return Promise.resolve(); } return tx(s, 'readwrite', function (o) { return o.delete(k); }); }

/* ---------- website ---------- */
function NetErr() { var e = new Error('No internet'); e.net = 1; return e; }
X.api = function (path, method, body, again) {
	var o = { method: method || 'GET', credentials: 'same-origin', headers: {} };
	if (X.nonce) o.headers['X-WP-Nonce'] = X.nonce;
	if (body instanceof FormData) o.body = body; else if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
	return fetch(CFG.rest + path, o).catch(function () { X.online = false; throw NetErr(); }).then(function (r) {
		X.online = true;
		return r.json().catch(function () { return {}; }).then(function (j) {
			if (r.ok) return j;
			if (!again && (j.code === 'rest_cookie_invalid_nonce' || (r.status === 401 && X.user && j.code === 'rest_forbidden'))) return X.session().then(function () { return X.api(path, method, body, 1); });
			var e = new Error(j.message || 'Something went wrong. Please try again.'); e.code = j.code; e.status = r.status; throw e;
		});
	});
};
/* Who is logged in. Without internet the last known writer stays, so the shelf still opens. */
X.session = function () {
	return fetch(CFG.home + '?epsb=session', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (s) {
		X.online = true; X.user = s.user; X.nonce = s.nonce; X.free = s.free; X.max = s.max; X.freeBooks = s.books || 1; X.maxBooks = s.maxBooks || 60; X.price = s.price; X.whatsapp = s.whatsapp;
		try { localStorage.setItem('epsb-session', JSON.stringify({ user: s.user, free: s.free, max: s.max, books: s.books, maxBooks: s.maxBooks, price: s.price, whatsapp: s.whatsapp })); } catch (e) {}
	}).catch(function () {
		X.online = false;
		try { var s = JSON.parse(localStorage.getItem('epsb-session') || 'null'); if (s) { X.user = s.user; X.free = s.free; X.max = s.max; X.freeBooks = s.books || 1; X.maxBooks = s.maxBooks || 60; X.price = s.price; X.whatsapp = s.whatsapp; } } catch (e) {}
	});
};
X.owner = function () { return X.user ? 'u' + X.user.id : 'guest'; };
X.full = function () { var u = X.user; return !!(u && u.full && (!u.until || u.until >= new Date().toISOString().slice(0, 10))); };
X.limit = function () { return X.full() ? X.max : X.free; };
X.bookLimit = function () { return X.full() ? X.maxBooks : X.freeBooks; };
/* How many more books fit on the shelf (deleted books do not count). */
X.room = function () { return X.books().then(function (l) { return Math.max(0, X.bookLimit() - l.filter(function (b) { return !b.deleted; }).length); }); };

/* ---------- books on the device ----------
   { uid, owner, meta, order[], pages{ id: { rev, dirty, d } }, gone[], dirty, updated, deleted, share, stub } */
X.books = function () { return all('books').then(function (l) { var o = X.owner(); return l.filter(function (b) { return b.owner === o; }).sort(function (a, b) { return b.updated - a.updated; }); }); };
X.words = function (b) { var n = 0; b.order.forEach(function (i) { var p = b.pages[i]; if (p) n += X.count(p.d.text); }); return n; };
X.count = function (t) { var m = String(t || '').match(/[A-Za-z0-9\u00c0-\u024f\u0600-\u06ff]+(?:['’-][A-Za-z\u00c0-\u024f]+)*/g); return m ? m.length : 0; };
X.saveLocal = function (b) { b.updated = Date.now(); b.dirty = 1; b.seq = (b.seq || 0) + 1; return put('books', b).catch(function () { tell('full'); }); };

var cur = null, timer = null, busy = {};
X.setCurrent = function (b) { cur = b; };
X.changed = function (b, pid) {
	if (pid && b.pages[pid]) b.pages[pid].dirty = (b.pages[pid].dirty || 0) + 1;
	X.state = 'saving'; tell('state');
	clearTimeout(timer);
	timer = setTimeout(function () { X.flush(b); }, 700);
};
X.flush = function (b) {
	clearTimeout(timer);
	return X.saveLocal(b).then(function () { X.state = X.user ? (X.online ? 'saving' : 'device') : 'device'; tell('state'); return X.sync(b); });
};

/* Sends what changed. If the same page was changed on another device, both versions are kept. */
X.sync = function (b) {
	if (!X.user || b.owner !== X.owner() || b.stub) return Promise.resolve();
	if (busy[b.uid]) { busy[b.uid] = 2; return Promise.resolve(); }
	busy[b.uid] = 1;
	return step().then(function () { X.state = 'saved'; }, function (e) { X.state = e.net ? 'device' : 'error'; X.error = e.message; if (e.status === 410) X.state = 'device'; if (e.code === 'epsb_books') { X.state = 'device'; if (!b.over) { b.over = 1; put('books', b); tell('books'); } } }).then(function () { var more = busy[b.uid] === 2; busy[b.uid] = 0; tell('state'); if (more && X.state === 'saved') return X.sync(b); });

	function step() {
		var ids = b.order.filter(function (i) { return b.pages[i] && b.pages[i].dirty && !b.pages[i].wait; }).slice(0, 40), marks = {}, gone = b.gone.slice(), seq = b.seq;
		ids.forEach(function (i) { marks[i] = b.pages[i].dirty; });
		return X.api('book/' + b.uid, 'POST', { meta: b.meta, order: b.order, deleted: gone, words: X.words(b), pages: ids.map(function (i) { return { id: i, rev: b.pages[i].rev || 0, data: b.pages[i].d }; }) }).then(function (r) {
			b.gone = b.gone.filter(function (g) { return gone.indexOf(g) < 0; });
			Object.keys(r.revs || {}).forEach(function (i) { var p = b.pages[i]; if (!p) return; p.rev = r.revs[i]; if (p.dirty === marks[i]) p.dirty = 0; });
			(r.conflicts || []).forEach(function (c) { var p = b.pages[c.id]; if (!p) return; p.rev = c.rev; if (c.data.text && c.data.text !== p.d.text) p.d.other = c.data.text; });
			(r.refused || []).forEach(function (i) { if (b.pages[i]) b.pages[i].wait = 1; });
			var unknown = (r.order || []).some(function (i) { return !b.pages[i] && b.gone.indexOf(i) < 0; });
			if (b.seq === seq) b.dirty = 0;
			b.over = 0;
			return X.pushImages(b).then(function () { return put('books', b); }).then(function () {
				if (unknown) return X.api('book/' + b.uid).then(function (s) { merge(b, s); return put('books', b); }).then(function () { tell('merged'); });
			}).then(function () {
				if ((r.refused || []).length) tell('refused');
				if (b.order.some(function (i) { return b.pages[i] && b.pages[i].dirty && !b.pages[i].wait; })) return step();
			});
		});
	}
};
function merge(b, s) {
	s.list.forEach(function (p) {
		var m = b.pages[p.id];
		if (b.gone.indexOf(p.id) >= 0) return;
		if (!m) b.pages[p.id] = { rev: p.rev, dirty: 0, d: p.data }; else if (!m.dirty && p.rev !== m.rev) { m.rev = p.rev; m.d = p.data; }
	});
	var seen = {}; s.list.forEach(function (p) { seen[p.id] = 1; });
	var loc = b.order.filter(function (i) { return b.pages[i] && !seen[i] && b.pages[i].dirty; });
	Object.keys(b.pages).forEach(function (i) { if (!seen[i] && !b.pages[i].dirty) delete b.pages[i]; });
	var order = s.order.filter(function (i) { return b.pages[i]; });
	if (b.dirty) { order = b.order.filter(function (i) { return b.pages[i]; }); s.order.forEach(function (i, k) { if (b.pages[i] && order.indexOf(i) < 0) order.splice(order.indexOf(s.order[k - 1]) + 1, 0, i); }); } else loc.forEach(function (i) { var at = b.order.indexOf(i), before = order.indexOf(b.order[at - 1]); order.splice(before < 0 && at > 0 ? order.length : before + 1, 0, i); });
	b.order = order;
	if (!b.dirty) b.meta = fix(s.meta);
	b.share = s.share; b.stub = 0;
}
function fix(m) { m = m || {}; if (!m.plan || Array.isArray(m.plan)) m.plan = {}; m.cast = m.cast || []; m.words = m.words || []; return m; }

/* The shelf: what is on the website and what is on the device. */
X.pull = function () {
	if (!X.user) return Promise.resolve();
	return X.api('books').then(function (r) {
		return X.books().then(function (loc) {
			var by = {}, jobs = []; loc.forEach(function (b) { by[b.uid] = b; });
			var onWeb = {};
			r.books.forEach(function (s) {
				onWeb[s.uid] = 1;
				var b = by[s.uid], t = Date.parse(s.updated.replace(' ', 'T') + 'Z') || 0;
				if (!b) { b = { uid: s.uid, owner: X.owner(), order: [], pages: {}, gone: [], dirty: 0, updated: t }; b.stub = 1; }
				b.count = s.pages; b.wordsWeb = s.words; b.share = s.share; b.deleted = s.deleted ? 1 : 0;
				if (!b.dirty) b.meta = fix(s.meta);
				if (b.webTime !== s.updated && !b.dirty) b.fresh = 0;
				b.webTime = s.updated;
				jobs.push(put('books', b));
			});
			loc.forEach(function (b) { if (!onWeb[b.uid] && !b.dirty && !b.stub && b.webTime) jobs.push(del('books', b.uid)); else if (!b.deleted && (b.dirty || !onWeb[b.uid]) && (!cur || cur.uid !== b.uid)) jobs.push(X.sync(b)); });
			return Promise.all(jobs);
		});
	});
};
/* Opens one book; gets the newest pages first when there is internet. */
X.open = function (uid) {
	return get('books', uid).then(function (b) {
		if (b && b.owner !== X.owner()) b = null;
		if (!X.user) return b;
		if (b && !b.stub && !b.webTime && !Object.keys(b.pages).some(function (i) { return b.pages[i].rev; })) return b; // new here, not on the website yet
		if (b) { fix(b.meta); if (X.full()) Object.keys(b.pages).forEach(function (i) { delete b.pages[i].wait; }); }
		return X.api('book/' + uid).then(function (s) {
			if (!b) b = { uid: uid, owner: X.owner(), meta: fix(s.meta), order: [], pages: {}, gone: [], dirty: 0, updated: Date.now() };
			merge(b, s); return put('books', b).then(function () { return b; });
		}, function (e) { if (b && !b.stub) return b; if (e.net) throw e; return null; });
	});
};
X.create = function (meta, pages) {
	var b = { uid: 'b' + X.id(20), owner: X.owner(), meta: fix(meta), order: [], pages: {}, gone: [], dirty: 1, seq: 1, updated: Date.now(), created: Date.now() };
	pages.forEach(function (d) { var i = X.id(10); b.order.push(i); b.pages[i] = { rev: 0, dirty: 1, d: d }; });
	return put('books', b).then(function () { X.sync(b); return b; });
};
X.remove = function (b) {
	if (!X.user) return del('books', b.uid);
	if (!b.webTime && !Object.keys(b.pages).some(function (i) { return b.pages[i].rev; })) return X.api('book/' + b.uid, 'DELETE').catch(function () {}).then(function () { return del('books', b.uid); });
	return X.api('book/' + b.uid, 'DELETE').then(function () { b.deleted = 1; b.dirty = 0; return put('books', b); });
};
X.restore = function (b) { return X.api('book/' + b.uid + '/restore', 'POST').then(function () { b.deleted = 0; return put('books', b); }); };

/* Books written before logging in move to the account, as many as fit. The others stay on this device. */
X.guestBooks = function () { return all('books').then(function (l) { return l.filter(function (b) { return b.owner === 'guest'; }); }); };
X.adopt = function () {
	return X.guestBooks().then(function (g) { return g.length ? X.pull() : null; }).then(function () { return Promise.all([X.guestBooks(), X.room()]); }).then(function (r) { var l = r[0].sort(function (a, b) { return b.updated - a.updated; }).slice(0, r[1]); X.left = r[0].length - l.length; return Promise.all(l.map(function (b) { b.owner = X.owner(); b.dirty = 1; Object.keys(b.pages).forEach(function (i) { b.pages[i].dirty = 1; b.pages[i].rev = 0; }); return put('books', b).then(function () { return X.sync(b); }); })).then(function () { return l.length; }); });
};
/* Log out: books that are safe on the website leave this device. */
X.logout = function () {
	return X.books().then(function (l) { return Promise.all(l.filter(function (b) { return b.dirty; }).map(X.sync)); }).then(X.books).then(function (l) {
		// A book that did not fit in the account stays on this device.
		return Promise.all(l.filter(function (b) { return b.over; }).map(function (b) { b.owner = 'guest'; b.over = 0; return put('books', b); }));
	}).then(X.books).then(function (l) {
		if (l.some(function (b) { return b.dirty && !b.stub; })) throw new Error('Some pages are not on the website yet. Please connect to the internet and try again.');
		return X.api('logout', 'POST').then(function () { return all('images'); }).then(function (im) {
			var ids = {}; l.forEach(function (b) { ids[b.uid] = 1; });
			return Promise.all(l.map(function (b) { return del('books', b.uid); }).concat(im.filter(function (i) { return ids[i.book]; }).map(function (i) { return del('images', i.id); })));
		});
	}).then(function () { try { localStorage.removeItem('epsb-session'); } catch (e) {} urls = {}; X.user = null; X.nonce = ''; });
};

/* ---------- pictures ---------- */
var urls = {};
X.addImage = function (book, blob) {
	var id = 'i' + X.id(20);
	urls[id] = URL.createObjectURL(blob);
	return put('images', { id: id, book: book, blob: blob, sent: 0 }).then(function () { return id; });
};
X.imageUrl = function (id, token) {
	id = String(id || '').replace(/[^a-z0-9-]/g, '');
	if (urls[id]) return Promise.resolve(urls[id]);
	var web = CFG.home + '?epsb=img&i=' + id + (token ? '&t=' + encodeURIComponent(token) : '');
	if (token) return Promise.resolve(web);
	return get('images', id).then(function (r) {
		if (r) return (urls[id] = URL.createObjectURL(r.blob));
		return fetch(web, { credentials: 'same-origin' }).then(function (x) { if (!x.ok) throw 0; return x.blob(); }).then(function (blob) { put('images', { id: id, book: cur ? cur.uid : '', blob: blob, sent: 1 }).catch(function () {}); return (urls[id] = URL.createObjectURL(blob)); }).catch(function () { return ''; });
	});
};
X.imageBlob = function (id, token) { return X.imageUrl(id, token).then(function (u) { if (!u) return null; return fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.blob() : null; }); }).catch(function () { return null; }); };
X.usedImages = function (b) { var o = {}; function a(p) { if (p && p.img) o[p.img] = 1; } a(b.meta.pic); b.order.forEach(function (i) { var p = b.pages[i]; if (p) { a(p.d.pic); a(p.d.pic2); } }); return Object.keys(o); };
X.pushImages = function (b) {
	return X.usedImages(b).reduce(function (p, id) {
		return p.then(function () { return get('images', id); }).then(function (r) {
			if (!r || r.sent) return;
			var f = new FormData(); f.append('id', id); f.append('book', b.uid); f.append('file', r.blob, 'picture');
			return X.api('image', 'POST', f).then(function () { r.sent = 1; return put('images', r); }, function (e) { if (e.net) throw e; X.error = e.message; tell('imgerror'); });
		});
	}, Promise.resolve());
};

window.addEventListener('online', function () { X.online = true; X.session().then(function () { if (cur) X.sync(cur); tell('state'); }); });
window.addEventListener('offline', function () { X.online = false; X.state = 'device'; tell('state'); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && cur && X.state === 'saving') X.flush(cur); });

X.start = function () { return open().then(X.session); };
})();
