// Puts the text that the page script draws into the HTML itself, so Google can read it without running the script,
// and the page does not jump while it loads. The script draws the same parts again, so nothing changes for visitors.
// node prerender.js <data/course/*.php>   (build.py plugin runs it by itself, also for a new level)
const fs = require('fs'), { chromium } = require('playwright');
const EMPTY = [
	['#facts', '<div class="in" id="facts">'], ['#wk', '<div id="wk">'], ['#game', '<div id="game" aria-live="polite">'],
	['#can', '<div class="can" id="can">'], ['#p0 .ft', '<div class="ft">'], ['#p1 .ft', '<div class="ft">'], ['#bd', '<div class="bd" id="bd">'],
	['#gal', '<div class="gal" id="gal">'], ['#sg', '<div class="sg" id="sg">'], ['#faq', '<div id="faq">'],
];
(async () => {
	const b = await chromium.launch();
	for (const f of process.argv.slice(2)) {
		let t = fs.readFileSync(f, 'utf8');
		if (!t.includes('<div id="wk"></div>')) { console.log(f, 'already done'); continue; }
		const p = await b.newPage(), bad = [];
		p.on('pageerror', e => bad.push(e.message));
		await p.route('**/*', r => r.request().url() === 'https://build.invalid/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: t.replace(/^<\?php.*?\?>\n/, '') }) : r.abort());
		await p.goto('https://build.invalid/');
		const parts = await p.evaluate(s => s.map(x => { const e = document.querySelector(x); e.querySelectorAll('.rv,.on').forEach(n => n.classList.remove('rv', 'on')); return e.innerHTML; }), EMPTY.map(e => e[0]));
		if (bad.length) throw new Error(f + ': ' + bad[0]);
		EMPTY.forEach(([sel, open], i) => {
			const at = t.indexOf(open + '</div>');
			if (at < 0 || !parts[i].trim()) throw new Error(f + ': no place or no text for ' + sel);
			t = t.slice(0, at) + open + parts[i] + t.slice(at + open.length);
		});
		if (t.split('<?').length !== 2) throw new Error(f + ': PHP tag in the text');
		fs.writeFileSync(f, t);
		console.log(f, 'done');
		await p.close();
	}
	await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
