// Captures step-by-step screenshots of every demo with numbered highlight boxes (saved as JSON, drawn in the guide).
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'http://localhost:8775/', OUT = __dirname + '/shots', META = {};
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const W = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => console.log('ERR', e.message));
  const rect = async (sel, nth = 0) => { const l = p.locator(sel).nth(nth); await l.scrollIntoViewIfNeeded().catch(() => {}); const r = await l.boundingBox(); return r; };
  async function shot(id, hls = []) { const hl = []; for (const h of hls) { const r = await rect(h[1], h[2] || 0); if (r) hl.push({ n: h[0], x: r.x, y: r.y, w: r.width, h: r.height }); else console.log('MISS', id, h[1]); }
    await p.screenshot({ path: `${OUT}/${id}.png` }); META[id] = hl; console.log('shot', id); }
  const go = async (u, w = 1800) => { await p.goto(B + u); await W(w); };
  const tap = async (sel, w = 600, nth = 0) => { await p.locator(sel).nth(nth).click(); await W(w); };
  const closeSh = async () => { if (await p.locator('#sh.on .x').count()) { await p.locator('#sh.on .x').click(); await W(300); } };

  // REVIEW (gym)
  await go('demo/rhinos/'); await p.evaluate(() => scrollTo(0, 260)); await W(400);
  await shot('rev1', [[1, '[data-s="1"]']]);
  await tap('[data-s="1"]'); await shot('rev2', [[2, '#st']]);
  await tap('#st button:nth-child(5)'); await shot('rev3', [[3, '#g']]);
  await tap('#st button:nth-child(2)'); await shot('rev4', [[4, '#pane textarea'], [5, '#f']]);
  await closeSh();
  // PLANS + BMI + CAFE (gym)
  await tap('[data-s="0"]'); await shot('gym_plans', [[1, '#pane .lst']]); await closeSh();
  const bmiIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.k === 'bmi'));
  await tap(`[data-s="${bmiIdx}"]`); await tap('#bc'); await shot('gym_bmi', [[1, '#pane .two'], [2, '#br']]); await closeSh();
  await p.evaluate(() => scrollTo(0, 0)); await W(500); await shot('gym_home', [[1, '.hero'], [2, '.offer'], [3, '.svc li:first-child']]);
  // INSTAGRAM + WHATSAPP (restaurant)
  await go('demo/grain/'); await shot('grain_home', [[1, '.hero h1'], [2, '.offer'], [3, '[data-s="0"]']]);
  await p.evaluate(() => scrollTo(0, 300)); await W(400); await shot('ig1', [[1, '[data-s="2"]'], [2, '[data-s="3"]']]);
  await tap('[data-s="2"]'); await shot('ig2', [[3, '.igr .btn', 0]]); await closeSh();
  // MENU + ORDER
  await p.evaluate(() => scrollTo(0, 0)); await W(300);
  await tap('[data-s="0"]', 800); await shot('menu1', [[1, '#pane .cats'], [2, '#pane .q .add', 0]]);
  await p.locator('#pane .q .add').nth(1).click(); await W(200); await p.locator('#pane .q .add').nth(3).click(); await W(200);
  await p.locator('#pane [data-m="1"]:not(.add)').first().click(); await W(400);
  await shot('menu2', [[3, '#pane .q', 1], [4, '#cb']]);
  await tap('#go', 5800); await shot('menu3', [[5, '#tk']]); await closeSh();
  // GAMES
  const gIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.k === 'game'));
  await tap(`[data-s="${gIdx}"]`); await tap('#sp', 4500); await shot('game1', [[1, '.wheel'], [2, '#wn']]);
  await tap('.gtabs button:nth-child(2)', 500);
  const c = await p.locator('#sc').boundingBox(); await p.mouse.move(c.x + 40, c.y + 40); await p.mouse.down();
  for (let i = 0; i < 14; i++) await p.mouse.move(c.x + 30 + i * 18, c.y + 50 + (i % 2) * 60, { steps: 3 }); await p.mouse.up(); await W(300);
  await shot('game2', [[3, '.scr']]); await closeSh();
  // WIFI + PAY + STAMP (café)
  await go('demo/chai-sutta-bar/'); await shot('cafe_home', [[1, '.hero h1'], [2, '[data-s="0"]']]);
  await tap('[data-s="1"]'); await shot('wifi1', [[1, '#wq'], [2, '#cp']]); await closeSh();
  const pIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.k === 'pay'));
  await tap(`[data-s="${pIdx}"]`); await p.fill('#am', '240'); await shot('pay1', [[1, '#am'], [2, '#pg']]); await closeSh();
  await p.evaluate(() => localStorage.clear());
  const sIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.k === 'stamp'));
  await tap(`[data-s="${sIdx}"]`); for (let i = 0; i < 3; i++) await tap('#ad', 250); await shot('stamp1', [[1, '#sg'], [2, '#ad']]);
  for (let i = 0; i < 3; i++) await tap('#ad', 250); await shot('stamp2', [[3, '#sm']]); await closeSh();
  // HOTEL
  await go('demo/svaasa/?room=104'); await shot('hotel_home', [[1, '.hero .sub'], [2, '[data-s="0"]']]);
  await tap('[data-s="0"]', 800); await p.locator('#pane .q .add').nth(0).click(); await W(200); await p.locator('#pane .q .add').nth(5).click(); await W(300);
  await shot('hotel_food', [[1, '#pane .lead'], [2, '#cb']]); await closeSh();
  await tap('[data-s="1"]'); await p.locator('.chips button').nth(0).click(); await p.locator('.chips button').nth(2).click(); await W(300);
  await shot('hotel_hk', [[3, '.chips'], [4, '#rq']]); await closeSh();
  const exIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.title === 'Explore Amritsar'));
  await tap(`[data-s="${exIdx}"]`); await shot('hotel_explore', [[5, '#pane .lst']]); await closeSh();
  const spaIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.title === 'Spa & wellness'));
  await tap(`[data-s="${spaIdx}"]`); await p.fill('#bn', 'Mr. Kapoor'); await shot('hotel_spa', [[6, '#pane select'], [7, '#bk']]); await closeSh();
  const fbIdx = await p.evaluate(() => DEMO.services.findIndex(s => s.k === 'feedback'));
  await tap(`[data-s="${fbIdx}"]`); await p.locator('#fs button').nth(1).click(); await p.fill('#pane textarea', 'AC in room 104 is not cooling'); await W(200);
  await shot('fb1', [[1, '#fs'], [2, '#pane textarea'], [3, '#fb']]); await closeSh();
  // SALON
  await go('demo/bridal-villa/'); await shot('salon_home', [[1, '[data-s="0"]'], [2, '[data-s="1"]']]);
  await tap('[data-s="2"]'); await shot('salon_prices', [[1, '#pane .lst']]); await closeSh();
  await tap('[data-s="0"]'); await p.fill('#bn', 'Simran'); await p.locator('#pane select').nth(0).selectOption({ index: 2 }); await W(200);
  await shot('salon_book', [[1, '#bn'], [2, '#pane select'], [3, '#bk']]); await closeSh();
  // VISITING CARD, LINK PAGE, WEBSITE, SERVICES
  await go('card-demo/'); await shot('vcard', [[1, '#vcf'], [2, '.grid']]);
  await go('elgin/', 2500); await shot('linkpage', [[1, 'li.site'], [2, 'ul li:nth-child(2)']]);
  await go('rhino/', 4000); await shot('web1', []);
  await go('services/', 1500); await shot('svc1', [[1, '.fmt'], [2, '.s:first-child']]);
  await p.locator('.s>button').nth(2).click(); await W(600); await shot('svc2', [[3, '.s.on .acts']]);
  // KITCHEN SCREEN (tablet) with a live order
  const k = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1.5 }); const kp = await k.newPage();
  const tp = await k.newPage(); await tp.setViewportSize({ width: 390, height: 844 });
  await kp.goto(B + 'order-demo/kitchen.html?local'); await kp.waitForTimeout(800); await kp.fill('#pin', '1234'); await kp.click('#go'); await kp.waitForTimeout(800);
  await tp.goto(B + 'order-demo/?t=4&k=r2h6vd&local'); await tp.waitForTimeout(1500);
  const adds = tp.locator('[data-q] button, .add'); const n = await adds.count(); if (n) { await adds.nth(0).click(); await tp.waitForTimeout(200); if (n > 2) await adds.nth(2).click(); }
  await tp.waitForTimeout(500); const send = tp.locator('#send, button:has-text("Send to kitchen")'); if (await send.count()) { await send.first().click().catch(() => {}); await tp.waitForTimeout(500); const conf = tp.locator('button:has-text("Send"), button:has-text("Confirm")'); if (await conf.count()) await conf.last().click().catch(() => {}); }
  await kp.waitForTimeout(2500); await kp.screenshot({ path: `${OUT}/kitchen.png` }); console.log('shot kitchen');
  fs.writeFileSync(__dirname + '/meta.json', JSON.stringify(META, null, 0)); await b.close();
})();
