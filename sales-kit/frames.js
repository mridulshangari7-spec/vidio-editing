const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const V = JSON.parse(fs.readFileSync(__dirname + '/vid.json', 'utf8'));
const font = n => 'file://' + path.resolve(__dirname, `Poppins-${n}.ttf`);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = `@font-face{font-family:P;src:url(${font(400)});font-weight:400}@font-face{font-family:P;src:url(${font(600)});font-weight:600}@font-face{font-family:P;src:url(${font(700)});font-weight:700}
*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1920px;font-family:P;color:#fff;overflow:hidden;
background:radial-gradient(80% 45% at 90% 5%,#4a3713 0%,transparent 60%),linear-gradient(170deg,#18150f,#0b0a08)}
.top{position:absolute;left:60px;right:60px;top:70px;display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;gap:14px;align-items:center;font-size:24px;letter-spacing:.26em;color:#e9d6a6;font-weight:600}.brand svg{width:60px}
.ch{font-size:26px;font-weight:600;background:#f0cf86;color:#1a1408;padding:10px 24px;border-radius:99px}
.mid{position:absolute;left:60px;right:60px;top:190px;height:1250px;display:flex;align-items:center;justify-content:center}
.mid img{max-width:100%;max-height:100%;border-radius:28px;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.cap{position:absolute;left:50px;right:50px;bottom:110px;min-height:300px;background:#fff;color:#14120f;border-radius:36px;padding:36px 44px;font-size:42px;line-height:1.32;font-weight:600;display:flex;align-items:center}
.ico{font-size:170px;line-height:1;text-align:center}.t1{font:700 78px/1.1 P;text-align:center;margin-top:40px}.t1 em{font-style:normal;color:#f0cf86}
.s1{font-size:36px;color:#ddd3c0;text-align:center;margin-top:26px;line-height:1.4}
.li{display:grid;gap:26px;width:100%}.li div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:28px;padding:30px 36px;font-size:40px;font-weight:600}
.q{background:#fff8e6;color:#3a2c0c;border-left:12px solid #f0cf86;border-radius:0 30px 30px 0;padding:44px 48px;font-size:48px;line-height:1.4;font-weight:600}`;
const inf = `<svg viewBox="0 0 64 64"><path d="M20 22c-6 0-10 4.5-10 10s4 10 10 10c8 0 16-20 24-20 6 0 10 4.5 10 10s-4 10-10 10c-8 0-16-20-24-20z" fill="none" stroke="#f0cf86" stroke-width="4.5"/></svg>`;
function html(v) {
  let mid = '';
  if (v.t === 'img') mid = `<img src="file://${path.resolve(__dirname, v.img)}">`;
  else if (v.t === 'text') mid = `<div><div class="ico">${v.icon === '∞' ? inf.replace('<svg', '<svg style="width:260px"') : v.icon}</div><div class="t1">${esc(v.title)}</div><div class="s1">${esc(v.sub)}</div></div>`;
  else if (v.t === 'list') mid = `<div style="width:100%"><div class="t1" style="margin:0 0 50px;text-align:left;font-size:66px">${esc(v.title)}</div><div class="li">${v.items.map(x => `<div>${esc(x)}</div>`).join('')}</div></div>`;
  else if (v.t === 'quote') mid = `<div style="width:100%"><div class="t1" style="margin:0 0 50px;text-align:left;font-size:66px">${esc(v.title)}</div><div class="q">“${esc(v.q)}”</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top"><div class="brand">${inf}INFINITY</div><div class="ch">${esc(v.ch)}</div></div><div class="mid">${mid}</div><div class="cap">${esc(v.cap)}</div></body></html>`;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.mkdirSync(__dirname + '/frames', { recursive: true });
  for (const v of V) { fs.writeFileSync(__dirname + `/frames/${v.id}.html`, html(v)); await p.goto('file://' + path.resolve(__dirname, `frames/${v.id}.html`)); await p.waitForTimeout(300); await p.screenshot({ path: __dirname + `/frames/${v.id}.png` }); }
  await b.close(); console.log(V.length, 'frames');
})();
