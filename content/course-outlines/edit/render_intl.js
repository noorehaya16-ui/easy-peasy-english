const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const out = process.argv[2];
  for (const k of ['pre', 'a1', 'a2']) {
    const p = await b.newPage({ viewport: { width: 952, height: 1232 } });
    await p.goto('file://' + path.resolve(`intl-${k}.html`));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/s-${k}.png` });
    await p.pdf({ path: `${out}/intl-${k}.pdf`, width: '952px', height: '1232px', printBackground: true });
    await p.close();
  }
  await b.close();
})();
