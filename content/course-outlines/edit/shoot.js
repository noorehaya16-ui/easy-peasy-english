// node shoot.js <outdir> [page...]  -> png preview + letter-size pdf of each edited page
const { chromium } = require('playwright'); const path = require('path');
const all = ['a1-2','a1-3','a1-4','a1-5','a2-2','a2-3','a2-4','a2-6','intl-pre','intl-a1','intl-a2','why-pre','why-a1','why-a2'];
(async () => { const [out, ...w] = process.argv.slice(2); const b = await chromium.launch();
  for (const k of (w.length ? w : all)) { const p = await b.newPage({ viewport: { width: 952, height: 1232 }, deviceScaleFactor: 1.5 });
    await p.goto('file://' + path.resolve(k + '.html')); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/${k}.png`, clip: { x: 125, y: 125, width: 755, height: 1020 } });
    await p.pdf({ path: `${out}/${k}.pdf`, width: '8.5in', height: '11in', scale: 816 / 952, printBackground: true, pageRanges: '1' }); await p.close(); }
  await b.close(); })();
