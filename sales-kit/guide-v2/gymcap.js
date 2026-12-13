const { chromium, devices } = require('playwright'); const fs = require('fs');
const OUT = __dirname + '/shots', MF = __dirname + '/meta.json', META = JSON.parse(fs.readFileSync(MF));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await ctx.newPage(); p.on('dialog', d => d.dismiss()); const W = ms => p.waitForTimeout(ms);
  const go = async v => { await p.evaluate(v => { const e = [...document.querySelectorAll(`[data-v="${v}"]`)].find(x => x.offsetParent); if (e) e.click(); else { document.getElementById('moreB').click(); document.querySelector(`[data-go2="${v}"]`).click(); } }, v); await W(1800); await p.evaluate(() => scrollTo(0, 0)); await W(300); };
  const box = async (loc) => { try { const l = loc.first(); if (!(await l.count())) return null; return await l.boundingBox(); } catch (e) { return null; } };
  async function shot(id, hls) { const hl = []; for (const [n, loc] of hls) { const r = await box(typeof loc === 'string' ? p.locator(loc) : loc); if (r && r.y < 844 && r.y + r.height > 0) hl.push({ n, x: r.x, y: r.y, w: r.width, h: r.height }); else console.log('MISS', id, n); }
    await p.screenshot({ path: `${OUT}/${id}.png` }); META[id] = hl; console.log('shot', id); }
  const T = t => p.locator(`text=${t} >> visible=true`);
  await p.goto('http://localhost:8775/rhino/demo/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('rgm_theme', 'day'); localStorage.setItem('rgm_easy2', '1'); }); await p.reload(); await W(1500);
  await p.fill('#pin', '0000'); await shot('g_login', [[1, T('Owner')], [2, '#pin'], [3, '#go']]);
  await p.click('#go'); await W(2600);
  await shot('g_home', [[1, T('Money today')], [2, T('Collect fee')], [3, T('This month')]]);
  await p.evaluate(() => { localStorage.setItem('rgm_easy2', '0'); });
  await go('payments'); await shot('g_fees', [[1, T("Close today")], [2, T('This month')], [3, T('Cash')]]);
  await p.evaluate(() => document.querySelectorAll('tr.click')[0]?.click()); await W(900);
  await shot('g_receipt', [[1, T('Received by')], [2, T('Send to member')], [3, T('Cancel receipt')]]); await p.evaluate(() => document.querySelectorAll('.sheet').forEach(s => s.remove()));
  await go('members'); await shot('g_members', [[1, 'input[type="search"], input[placeholder*="Search"]'], [2, T('Expiring')], [3, T('New member')]]);
  await p.evaluate(() => document.querySelector('tr[data-m]').click()); await W(900);
  await shot('g_member', [[1, T('Membership active')], [2, T('Total paid')], [3, p.getByRole('button', { name: 'Renew' })]]); await p.evaluate(() => document.querySelectorAll('.sheet').forEach(s => s.remove()));
  await go('follow'); await shot('g_follow', [[1, T('Stopped coming')], [2, T('Birthdays')], [3, p.locator('button:has-text("WhatsApp") >> visible=true')]]);
  await go('dues'); await shot('g_dues', [[1, T('Total pending')], [2, T('Balance collected')]]);
  await go('enq'); await shot('g_enq', [[1, T('Call today')], [2, T('New enquiry')], [3, T('Trials booked')]]);
  await go('attend'); await shot('g_attend', [[1, T('Today')], [2, p.locator('text=Mark out >> visible=true')]]);
  await go('staff'); await shot('g_staff', [[1, T('Monthly salary bill')], [2, T('Give advance')], [3, T('Advances given')]]);
  await go('reports'); await shot('g_reports', [[1, T('This month')], [2, T('Payments CSV')], [3, T('Fees collected')]]);
  await go('dash'); await p.evaluate(() => document.getElementById('moreB').click()); await W(800);
  await shot('g_more', [[1, T('Pending payments')], [2, T('Shop (POS)')], [3, T('Personal training')]]); await p.evaluate(() => document.querySelectorAll('.sheet').forEach(s => s.remove()));
  await p.evaluate(() => document.getElementById('bellB').click()); await W(800);
  await shot('g_bell', [[1, T('New form')], [2, T('received from')]]); await p.evaluate(() => document.querySelectorAll('.sheet').forEach(s => s.remove()));
  fs.writeFileSync(MF, JSON.stringify(META)); await b.close();
})();
