const { chromium } = require('playwright'); const path = require('path');
const names = ['00-Infinity-Cover', '01-NFC-Smart-Card', '02-QR-Tap-Stand', '03-All-in-One', '04-Table-Ordering', '05-Hotel-Room-Card', '06-Gym-Software', '07-Website', '08-Link-Page', '09-Digital-Visiting-Card', '10-Contact-Infinity'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto('file://' + path.resolve('kit/posters.html')); await p.waitForTimeout(1500);
  const els = await p.locator('.pg').all();
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `kit/posters/${names[i] || i}.jpg`, type: 'jpeg', quality: 90 });
  await p.pdf({ path: 'kit/Infinity-Catalog.pdf', width: '1080px', height: '1350px', printBackground: true });
  console.log(els.length); await b.close();
})();
