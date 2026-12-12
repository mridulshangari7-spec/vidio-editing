const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const D = __dirname, train = process.argv[2] === '1', out = process.argv[3] || 'rec';
const dur = JSON.parse(fs.readFileSync(D + '/dur.json')); const cap = {}; for (const s of JSON.parse(fs.readFileSync(D + '/script.json'))) cap[s.id] = s.cap;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  fs.rmSync(D + '/' + out, { recursive: true, force: true });
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, recordVideo: { dir: D + '/' + out, size: { width: 1080, height: 1920 } } });
  const p = await ctx.newPage(); const T0 = Date.now(); const ev = [];
  p.on('console', m => { const t = m.text(); if (/^(SCENE|END|MISS)/.test(t)) { ev.push(t); console.log(t); } });
  p.on('pageerror', e => console.log('ERR', e.message));
  const img = encodeURIComponent(JSON.stringify({ card: 'card.png', stand: 'stand.png', aio: 'aio.png' }));
  await p.goto(`http://localhost:8775/_v2/stage.html?train=${train ? 1 : 0}&dur=${encodeURIComponent(JSON.stringify(dur))}&cap=${encodeURIComponent(JSON.stringify(cap))}&img=${img}`);
  await p.waitForEvent('console', { predicate: m => m.text().startsWith('END'), timeout: 600000 });
  await p.waitForTimeout(1500);
  const vpath = await p.video().path(); await ctx.close(); await b.close();
  const scenes = ev.filter(e => e.startsWith('SCENE')).map(e => { const [, id, t] = e.split(' '); return { id, at: (+t - T0) / 1000 }; });
  const end = (+ev.find(e => e.startsWith('END')).split(' ')[1] - T0) / 1000;
  fs.writeFileSync(D + `/${out}.json`, JSON.stringify({ video: vpath, scenes, end }, null, 1)); console.log('saved', vpath);
})();
