const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { doc } = require('./common.js');

const levels = {
  preA1: { mod: './preA1.js', title: 'Course Outline - Pre A1 (Ages 3-5)', out: 'COURSE_OUTLINE_PRE_A1_3-5_YEARS_NEW.pdf' },
  a1: { mod: './a1.js', title: 'Course Outline - A1 (Ages 6-9)', out: 'COURSE_OUTLINE_A1_6-9_YEARS_NEW.pdf' },
  a2: { mod: './a2.js', title: 'Course Outline - A2 (Ages 10-13)', out: 'COURSE_OUTLINE_A2_10-13_YEARS_NEW.pdf' },
};

(async () => {
  const want = process.argv.slice(2).filter(a => levels[a]);
  const run = want.length ? want : Object.keys(levels);
  const prev = process.env.PREV;
  const browser = await chromium.launch();
  for (const k of run) {
    const L = levels[k];
    const html = doc(require(L.mod)(), L.title);
    const hp = path.join(__dirname, `${k}.html`);
    fs.writeFileSync(hp, html);
    const p = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: prev ? 1.4 : 1 });
    await p.goto('file://' + hp);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    if (prev) {
      const n = await p.$$('.page');
      for (let i = 0; i < n.length; i++) await n[i].screenshot({ path: path.join(prev, `${k}-${String(i + 1).padStart(2, '0')}.png`) });
    } else {
      await p.pdf({ path: path.join(__dirname, '..', L.out), width: '816px', height: '1056px', printBackground: true, preferCSSPageSize: true });
    }
    await p.close();
    console.log('built', k);
  }
  await browser.close();
})();
