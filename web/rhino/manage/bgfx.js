/* Rhino's Gym: animated background taken from the gym banner.
   Teal → navy gradient with slow flowing light waves and thin light lines, like the poster.
   Light on the phone: low resolution, ~30 fps, pauses when the tab is hidden, still for "reduce motion". */
(function(){
"use strict";
try { if (!document.documentElement.dataset.theme) { const t = localStorage.getItem("rgm_theme"); const h = new Date().getHours(); document.documentElement.dataset.theme = t || (h >= 19 || h < 6 ? "night" : "day"); } } catch (e) {}
const cv = document.createElement("canvas"); cv.id = "bgfx"; cv.setAttribute("aria-hidden", "true");
document.addEventListener("DOMContentLoaded", () => document.body.prepend(cv));
const ctx = cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W = 0, H = 0, last = 0, t0 = performance.now();
const theme = () => document.documentElement.dataset.theme === "night" ? "night" : "day";
const PAL = {
  day:   { a: "#4fb6cf", b: "#1f7f99", c: "#2b4f8f", glow: "rgba(255,255,255,", line: "rgba(255,255,255,.22)" },
  night: { a: "#0b2a36", b: "#081a27", c: "#0d1230", glow: "rgba(120,220,245,", line: "rgba(140,220,255,.12)" } };
function size(){ const s = Math.min(1, 1500 / Math.max(innerWidth, innerHeight)) * Math.min(devicePixelRatio || 1, 2);
  W = cv.width = Math.round(innerWidth * s); H = cv.height = Math.round(innerHeight * s); }
addEventListener("resize", size); size();
function ribbon(y0, amp, len, speed, phase, width, alpha, p, t){
  ctx.beginPath();
  for (let x = -20; x <= W + 20; x += 14) {
    const y = y0 * H + Math.sin(x / (len * W) * Math.PI * 2 + t * speed + phase) * amp * H + Math.sin(x / (len * 0.47 * W) + t * speed * 1.7 + phase * 2) * amp * 0.35 * H;
    x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.lineCap = "round";   // glow = wide faint stroke + thin bright core (no shadowBlur: much faster)
  ctx.strokeStyle = p.glow + (alpha * .18) + ")"; ctx.lineWidth = width * H * 5; ctx.stroke();
  ctx.strokeStyle = p.glow + (alpha * .35) + ")"; ctx.lineWidth = width * H * 2.2; ctx.stroke();
  ctx.strokeStyle = p.glow + alpha + ")"; ctx.lineWidth = width * H; ctx.stroke(); }
function draw(now){
  const t = (now - t0) / 1000, p = PAL[theme()];
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, p.a); g.addColorStop(.5, p.b); g.addColorStop(1, p.c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft glows that drift
  [[.2, .25, .55], [.85, .7, .5]].forEach(([x, y, r], i) => { const gx = (x + Math.sin(t * .05 + i * 2) * .06) * W, gy = (y + Math.cos(t * .04 + i) * .06) * H;
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, r * Math.max(W, H)); rg.addColorStop(0, p.glow + (theme() === "day" ? ".28)" : ".10)")); rg.addColorStop(1, p.glow + "0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); });
  // flowing light waves (like the banner)
  ctx.globalCompositeOperation = "lighter";
  const d = theme() === "day";
  ribbon(.36, .045, 1.3, .22, 0, .012, d ? .34 : .3, p, t);
  ribbon(.42, .03, .9, .16, 1.7, .004, d ? .3 : .4, p, t);
  ribbon(.74, .05, 1.1, .19, 3.1, .016, d ? .3 : .24, p, t);
  ribbon(.80, .035, .8, .25, 4.4, .005, d ? .28 : .36, p, t);
  ctx.globalCompositeOperation = "source-over";
  // thin vertical light lines
  ctx.strokeStyle = p.line; ctx.lineWidth = Math.max(1, W / 900);
  [.13, .86].forEach((x, i) => { ctx.beginPath(); for (let y = 0; y <= H; y += 12) { const xx = (x + Math.sin(y / H * 3 + t * .1 + i) * .015) * W; y ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); } ctx.stroke(); });
}
function loop(now){ if (!document.hidden && now - last > 40) { last = now; draw(now); } if (!still) requestAnimationFrame(loop); }
requestAnimationFrame(now => { draw(now); if (!still) requestAnimationFrame(loop); });
window.RGM_BG = { redraw: () => draw(performance.now()) };
/* Lenis smooth scrolling (same feel as the website) */
document.addEventListener("DOMContentLoaded", () => { if (!window.Lenis || still) return;
  const lenis = new Lenis({ lerp: .11, smoothWheel: true }); window.RGM_LENIS = lenis; (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now()); });
})();
