const { chromium } = require('playwright'); const B = 'http://localhost:8775/order-demo/', O = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch(); const k = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1.5, permissions: ['geolocation'], geolocation: { latitude: 31.65, longitude: 74.86 } });
  const kp = await k.newPage(); await kp.goto(B + 'kitchen.html?local'); await kp.waitForTimeout(700); await kp.fill('#pin', '1234'); await kp.click('#go'); await kp.waitForTimeout(600);
  await kp.click('[data-t="4"]'); await kp.click('[data-t="2"]'); await kp.waitForTimeout(400);
  const order = async (t, key, picks) => { const tp = await k.newPage(); await tp.setViewportSize({ width: 390, height: 844 });
    await tp.goto(B + `?t=${t}&k=${key}&local`); await tp.waitForTimeout(1200);
    for (const i of picks) { await tp.locator('[data-q] .add').nth(i).click(); await tp.waitForTimeout(150); }
    await tp.click('#cartBtn'); await tp.waitForTimeout(400); await tp.screenshot({ path: O + `table_cart_${t}.png` });
    await tp.click('#send'); await tp.waitForTimeout(1500); return tp; };
  const t4 = await order(4, 'r2h6vd', [0, 2, 5]); const t2 = await order(2, 'm3x9tp', [1, 3]);
  await kp.waitForTimeout(1200); await kp.screenshot({ path: O + 'kitchen1.png' });
  const acc = kp.locator('[data-a="accepted"]'); if (await acc.count()) { await acc.first().click(); await kp.waitForTimeout(600); }
  const prep = kp.locator('[data-a="preparing"]'); if (await prep.count()) { await prep.first().click(); await kp.waitForTimeout(800); }
  await kp.screenshot({ path: O + 'kitchen2.png' });
  await t4.bringToFront(); await t4.waitForTimeout(1500); await t4.evaluate(() => scrollTo(0, 0)); await t4.screenshot({ path: O + 'table_status.png' });
  console.log('ok'); await b.close();
})();
