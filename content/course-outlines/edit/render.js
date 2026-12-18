const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const jobs = [['pre', 'COURSE_OUTLINE_PRE_A1_3-5_YEARS_NEW.pdf'], ['a1', 'COURSE_OUTLINE_A1_6-9_YEARS_NEW.pdf'], ['a2', 'COURSE_OUTLINE_A2_10-13_YEARS_NEW.pdf']];
  for (const [k, out] of jobs) {
    const p = await b.newPage({ viewport: { width: 952, height: 1232 }, deviceScaleFactor: 1 });
    await p.goto('file://' + path.resolve(k + '.html'));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    if (process.env.PREV) {
      if (k !== 'pre') {
        const n = await p.$$('.pg');
        for (let i = 0; i < n.length; i++) await n[i].screenshot({ path: `${process.env.PREV}/e-${k}-${i + 1}.png` });
      }
    } else {
      await p.pdf({ path: path.join('..', out), width: '952px', height: '1232px', printBackground: true });
    }
    await p.close();
  }
  await b.close();
})();
