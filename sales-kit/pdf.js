const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [, , src, out, pre] = process.argv; const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(src)); await p.waitForTimeout(1500);
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (pre) {
    await p.setViewportSize({ width: 794, height: 1123 });
    const els = await p.locator('.pg').all();
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `${pre}-${String(i + 1).padStart(2, '0')}.png` });
  }
  const ov = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((e, i) => {
    let m = -999; const R = e.getBoundingClientRect();
    e.querySelectorAll('*').forEach(c => { const r = c.getBoundingClientRect(); if (r.height) m = Math.max(m, r.bottom - R.bottom); });
    return [i + 1, Math.round(m)];
  }).filter(x => x[1] > -40));
  console.log('near/over bottom (px):', JSON.stringify(ov)); await b.close();
})();
