/* Rhino's Gym Manager
   Members, fees, receipts, check-ins, staff salaries, expenses, daily cash closing, reports and a full audit trail.
   Demo version: data lives in this browser (localStorage). The live version keeps it on a shared server. */
(function(){
"use strict";
const KEY = "rgm_v2";
const $ = id => document.getElementById(id), app = $("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inr = n => (n < 0 ? "−₹" : "₹") + Math.abs(Math.round(n || 0)).toLocaleString("en-IN");
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TODAY = iso(today());
const D = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const F1 = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }), F2 = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }), FC1 = new Map(), FC2 = new Map();   // dates are formatted once, then reused
const fmt = s => { if (!s) return "—"; let r = FC1.get(s); if (r === undefined) { r = F1.format(D(s)); FC1.set(s, r); } return r; };
const fmtS = s => { if (!s) return "—"; let r = FC2.get(s); if (r === undefined) { r = F2.format(D(s)); FC2.set(s, r); } return r; };
const daysBetween = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const COLORS = ["#1f6f86", "#7c3aed", "#db2777", "#ea580c", "#059669", "#2563eb", "#b45309", "#0f766e"];
const avatar = (name, i) => `<span class="av" style="background:${COLORS[(i ?? [...name].reduce((a, c) => a + c.charCodeAt(0), 0)) % COLORS.length]}">${esc(name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase())}</span>`;
const ICON = {
  dash: '<path d="M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-3H4zM14 4v3h6V4z"/>',
  members: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6"/>',
  pay: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
  staff: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  exp: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  rep: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  audit: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  form: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8 19Z"/>', print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'
};
const ic = (k, st = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${st}>${ICON[k]}</svg>`;

/* ---------- data ---------- */
let S = null;
const nextNo = () => "RG-" + String(S.payments.reduce((m, p) => Math.max(m, +(/^RG-(\d+)$/.exec(p.no) || [0, 0])[1]), 0) + 1).padStart(4, "0");
/* Online mode: the gym's Google Sheet database (Apps Script). Without it, this is the demo that keeps data in this browser. */
const API = (() => { let a = window.RGM_API || ""; try { a = a || localStorage.getItem("rgm_api") || ""; } catch (e) {} return a; })();
const LIVE = "rgm_live", SNAP = "rgm_snap", SYNC_COLS = ["members", "payments", "visits", "expenses", "salaryPays", "advances", "closings", "applications", "staff", "plans", "audit", "staffAtt", "requests", "songs", "queue", "comps", "scores", "enquiries"], SYNC_KV = ["settings", "gym", "offers", "notify", "device"];
let snap = { c: {}, kv: {} }, lastPull = 0, busy = false, syncErr = "", pullT = null;
const emptyState = () => ({ v: 1, demo: false, gym: { name: "Rhino's Gym", phone: "" }, settings: { discountLimit: 500, currency: "₹" }, plans: [], staff: [], members: [], payments: [], visits: [], expenses: [], salaryPays: [], advances: [], closings: [], audit: [], applications: [], offers: [], staffAtt: [], requests: [], songs: [], queue: [], comps: [], scores: [], enquiries: [] });
async function api(action, body = {}){
  const r = await fetch(API, { method: "POST", body: JSON.stringify({ action, token: sessionStorage.getItem("rgm_tok"), ...body }) });
  const j = await r.json(); if (j.error === "SESSION_EXPIRED") { endSession(); toast("Please sign in again"); throw new Error(j.error); } return j; }
/* The sync copy keeps a short fingerprint of each saved record (not the whole record), so the phone's storage never fills up. */
const hsh = str => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0, c; i < str.length; i++) { c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36); };
const fp = r => hsh(JSON.stringify(r));
let needFull = false;
function load(){
  if (API) { try { S = JSON.parse(localStorage.getItem(LIVE)); snap = JSON.parse(localStorage.getItem(SNAP)) || snap; } catch (e) {} if (!S || !S.v) S = emptyState(); lastPull = S._pulled || 0;
    Object.values(snap.c || {}).forEach(o => Object.keys(o).forEach(id => { if (o[id] && o[id].length > 24) o[id] = hsh(o[id]); }));   // old format: whole records
    Object.keys(snap.kv || {}).forEach(k => { if (snap.kv[k] && snap.kv[k].length > 24) snap.kv[k] = hsh(snap.kv[k]); });
    if (lastPull && !Object.keys(snap.c || {}).length) { needFull = true; lastPull = 0; }   // sync copy lost: download again instead of re-sending everything
    return; }
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || !S.v) { S = makeDemo(); save(); } }
let DV = 0;   // data version: bumps on every change so cached lookups refresh
function store(){ clearTimeout(store.t); store.t = 0;
  try { if (API) { localStorage.setItem(SNAP, JSON.stringify(snap)); localStorage.setItem(LIVE, JSON.stringify(S)); } else localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { if (API) { try { localStorage.removeItem(LIVE); } catch (x) {} } else toast("Could not save on this device"); } }
addEventListener("pagehide", () => { if (store.t) store(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && store.t) store(); });
function save(noSync){ DV++;
  clearTimeout(store.t); store.t = setTimeout(store, 300);   // write to the phone's storage once, after a burst of changes
  if (API && !noSync && U) { clearTimeout(save.t); save.t = setTimeout(flush, 400); } }
function pendingOps(){ return memo("ops", pendingOps0); }
function pendingOps0(){ const ops = []; SYNC_COLS.forEach(c => { const sc = snap.c[c] || {}; (S[c] || []).forEach(r => { if (r && r.id && sc[r.id] !== fp(r)) ops.push({ col: c, rec: r }); }); });
  const kv = {}; if (isOwner()) SYNC_KV.forEach(k => { if (S[k] !== undefined && snap.kv[k] !== fp(S[k])) kv[k] = S[k]; }); return { ops, kv }; }
function putRec(c, rec, at){ const a = S[c] = S[c] || [], i = at ? (at.has(rec.id) ? at.get(rec.id) : -1) : a.findIndex(x => x.id === rec.id); if (i >= 0) a[i] = rec; else { a.push(rec); if (at) at.set(rec.id, a.length - 1); } (snap.c[c] = snap.c[c] || {})[rec.id] = fp(rec); }
async function flush(){
  if (!API || !U || busy) return; const { ops, kv } = pendingOps(); if (!ops.length && !Object.keys(kv).length) { syncPill(); return; }
  busy = true; syncPill();
  try { const part = ops.slice(0, 80), j = await api("push", { ops: part, kv });
    if (!j.ok) throw new Error(j.error || "Save failed");
    part.forEach(o => (snap.c[o.col] = snap.c[o.col] || {})[o.rec.id] = fp(o.rec));
    Object.keys(kv).forEach(k => snap.kv[k] = fp(kv[k]));
    let redraw = false; (j.fixes || []).forEach(f => { putRec(f.col, f.rec); redraw = true; });
    (j.rejected || []).forEach(x => { if (x.rec) putRec(x.col, x.rec); redraw = true; toast(x.why); });
    syncErr = ""; busy = false; save(true); if (redraw && !document.querySelector(".sheet")) shell();
    if (ops.length > part.length) return flush();
  } catch (e) { busy = false; syncErr = navigator.onLine === false ? "offline" : "error"; clearTimeout(flush.t); flush.t = setTimeout(flush, 15000); }
  syncPill(); }
async function pull(full){
  if (!API || !U) return; try { const j = await api("pull", { since: full ? 0 : Math.max(0, lastPull - 60000) }); if (!j.ok) throw new Error(j.error);
    const { ops } = pendingOps(), mine = new Set(ops.map(o => o.col + ":" + o.rec.id)); let changed = false;
    if (full) { S = emptyState(); snap = { c: {}, kv: {} }; mine.clear(); changed = true; }
    Object.entries(j.data || {}).forEach(([c, rows]) => { if (!rows.length) return; const a = S[c] = S[c] || [], at = new Map(a.map((x, i) => [x.id, i]));
      rows.forEach(r => { if (mine.has(c + ":" + r.id)) return; const i = at.get(r.id); if (i === undefined || JSON.stringify(a[i]) !== JSON.stringify(r)) changed = true; putRec(c, r, at); }); });
    Object.entries(j.kv || {}).forEach(([k, v]) => { if (JSON.stringify(S[k]) !== JSON.stringify(v)) changed = true; S[k] = v; snap.kv[k] = fp(v); });
    lastPull = S._pulled = j.now; syncErr = ""; if (changed) save(true); else { clearTimeout(store.t); store.t = setTimeout(store, 300); } syncPill(); if (changed) notifyNew();
    if (changed && !document.querySelector(".sheet") && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) shell();
  } catch (e) { if (e.message !== "SESSION_EXPIRED") { syncErr = "offline"; syncPill(); } } }
function syncPill(){ const el = $("syncpill"); if (!el) return; if (!API) { el.hidden = true; return; }
  const n = pendingOps().ops.length; el.hidden = false;
  el.className = "syncpill " + (syncErr ? "bad" : n || busy ? "warn" : "ok");
  el.textContent = syncErr ? `Offline · ${n} change${n === 1 ? "" : "s"} waiting` : n || busy ? "Saving…" : "Saved online"; }
function endSession(){ U = null; sessionStorage.removeItem("rgm_user"); sessionStorage.removeItem("rgm_tok"); clearInterval(pullT);
  if (API) { try { localStorage.removeItem(LIVE); localStorage.removeItem(SNAP); } catch (e) {} S = emptyState(); snap = { c: {}, kv: {} }; lastPull = 0; } login(); }
function startSync(){ clearInterval(pullT); pullT = setInterval(() => { pull(); flush(); }, 20000); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && U && API) { pull(); flush(); } });
addEventListener("online", () => { if (U && API) flush(); });
let U = null;   // signed-in user: {role, staffId, name}
const isOwner = () => U && U.role === "owner";
const canPrice = () => U && (U.role === "owner" || U.role === "manager");   // owner and managers decide the final price
const NKIND = { "Fee collected": ["payment", "💰 Fee collected", 3], "Receipt cancelled": ["cancel", "❌ Receipt cancelled", 5], "Cash closed": ["cash", "🧾 Cash counted", 4], "Expense added": ["expense", "💸 Expense", 3],
  "Request added": ["request", "🛠️ New request", 4], "Form approved": ["form", "📝 Form approved", 2], "Salary paid": ["expense", "🧾 Salary paid", 2], "Staff in": ["staff", "🕘 Staff came in", 2] };
function sendNtfy(title, message, priority){ const n = S.notify || {}; if (!n.topic || n.off) return Promise.resolve(false);
  return fetch("https://ntfy.sh/", { method: "POST", body: JSON.stringify({ topic: n.topic, title, message, priority: priority || 3 }) }).then(r => r.ok).catch(() => false); }
function log(action, detail){ const k = NKIND[action]; if (k && !API && !(S.notify && S.notify.mute && S.notify.mute[k[0]])) sendNtfy(k[1], `${detail}\nby ${U ? U.name : "—"}`, k[2]);
  S.audit.push({ id: uid("l"), ts: Date.now(), who: U ? U.name : "System", role: U ? U.role : "", action, detail }); }
/* fast lookups, rebuilt only when data changes */
let IX = null, IXV = -1, IXS = null;
function ix(){ if (IX && IXV === DV && IXS === S) return IX;
  const mem = new Map(), pl = new Map(), st = new Map(), byMem = new Map(), paid = new Map(), lastV = new Map(), lv = [];
  S.members.forEach(m => mem.set(m.id, m)); S.plans.forEach(p => pl.set(p.id, p)); S.staff.forEach(x => st.set(x.id, x));
  S.payments.forEach(p => { let a = byMem.get(p.memberId); if (!a) byMem.set(p.memberId, a = []); a.push(p); if (!p.void) { lv.push(p); paid.set(p.memberId, (paid.get(p.memberId) || 0) + (+p.amount || 0)); } });
  S.visits.forEach(v => { const c = lastV.get(v.memberId); if (!c || v.date > c) lastV.set(v.memberId, v.date); });
  IX = { mem, pl, st, byMem, paid, lastV, live: lv, memo: {} }; IXV = DV; IXS = S; return IX; }
const memo = (k, fn) => { const m = ix().memo; return k in m ? m[k] : (m[k] = fn()); };
const staffName = id => id === "owner" ? "Owner" : id === "device" ? "fingerprint machine" : id === "manager" ? "Manager (shared PIN)" : id === "desk" ? "Front desk (shared PIN)" : (ix().st.get(id) || {}).name || "—";
const newCode = () => { const nums = S.members.map(m => String(m.code || "")).filter(c => /^\d+$/.test(c)).map(Number); return nums.length ? String(Math.max(...nums) + 1) : "RG" + String(101 + S.members.length).padStart(3, "0"); };
const member = id => ix().mem.get(id) || { name: "Deleted member", phone: "" };
const plan = id => ix().pl.get(id) || { name: id, price: 0, months: 1 };
const live = () => ix().live;
const planTo = (from, p) => p.days ? addD(from, p.days - 1) : addD(addM(from, p.months), -1);
const activePlans = () => S.plans.filter(p => p.active !== false).sort((a, b) => (!!a.pt - !!b.pt) || (!!a.upgrade - !!b.upgrade) || ((a.order || 999) - (b.order || 999)));
/* plan extras: gifts (shaker, bag, café credit), freeze days, comeback deposit, upgrade */
const benefitPlan = pay => plan(pay && pay.upgradeTo ? pay.upgradeTo : pay && pay.planId);
const planLines = p => [...(p.gifts || []), ...(p.freeze ? [`${p.freeze} days freeze`] : []), ...(p.extras || []), ...(p.deposit ? [`₹${p.deposit.toLocaleString("en-IN")} back after ${p.target || 70} days of regular attendance`] : [])];
const curPay = m => { const ps = (ix().byMem.get(m.id) || []).filter(p => !p.void && !p.kind && !plan(p.planId).pt && p.to).sort((a, b) => b.to.localeCompare(a.to)); return ps.find(p => p.from <= TODAY && p.to >= TODAY) || ps[0] || null; };
const visitDays = (m, a, b) => new Set(S.visits.filter(v => v.memberId === m.id && v.kind !== "pt" && v.date >= a && v.date <= b).map(v => v.date)).size;
function comebackDue(){ return S.members.map(m => { const p = curPay(m), bp = benefitPlan(p); if (!p || !bp.deposit || (m.refunds || {})[p.id]) return null; const n = visitDays(m, p.from, p.to); return n >= (bp.target || 70) ? { m, p, bp, n } : null; }).filter(Boolean); }
const statusOf = m => { const c = ix().stat || (ix().stat = new Map()); let r = c.get(m); if (!r) { r = status0(m); c.set(m, r); } return r; };
const status0 = m => { if (!m.end) return { k: "none", t: "No plan", c: "" };
  const left = daysBetween(TODAY, m.end);
  if (left < 0) return { k: "expired", t: `Expired ${fmtS(m.end)}`, c: "bad", left };
  if (left <= 7) return { k: "expiring", t: left === 0 ? "Ends today" : `${left} day${left > 1 ? "s" : ""} left`, c: "warn", left };
  return { k: "active", t: `Till ${fmtS(m.end)}`, c: "ok", left }; };
const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
const inRange = (d, a, b) => d >= a && d <= b;
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2600); }
const waLink = (phone, text) => `https://wa.me/${String(phone).replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(text)}`;

const lastVisit = id => ix().lastV.get(id) || "";
const nextBday = dob => { if (!dob) return null; const t = today(), [, mo, d] = dob.split("-").map(Number); let b = new Date(t.getFullYear(), mo - 1, d); if (b < t) b = new Date(t.getFullYear() + 1, mo - 1, d); return Math.round((b - t) / 864e5); };
const ageOf = dob => { if (!dob) return ""; const b = D(dob), t = today(); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
function birthdays(within){ const out = [];
  S.members.forEach(m => { const n = nextBday(m.dob); if (n !== null && n <= within) out.push({ who: m, kind: "member", n }); });
  S.staff.filter(s => s.active).forEach(s => { const n = nextBday(s.dob); if (n !== null && n <= within) out.push({ who: s, kind: "staff", n }); });
  return out.sort((a, b) => a.n - b.n); }
function anniversaries(within){ const out = [], t = today();
  S.members.forEach(m => { if (!["active", "expiring", "expired"].includes(statusOf(m).k)) return;
    const n = nextBday(m.joined), yrs = m.joined ? t.getFullYear() - D(m.joined).getFullYear() + (n > 0 && D(m.joined).getMonth() < t.getMonth() ? 1 : 0) : 0;
    if (m.joined && n !== null && n <= within && n !== 365 && D(m.joined) < addD(t, -300)) out.push({ who: m, kind: "gym", n, yrs: Math.max(1, Math.round((addD(t, n) - D(m.joined)) / 3.156e10)) });
    const a = nextBday(m.anniv); if (a !== null && a <= within) out.push({ who: m, kind: "wedding", n: a }); });
  return out.sort((a, b) => a.n - b.n); }
function notComing(){ return memo("gone", notComing0); }
function notComing0(){ const cut = iso(addD(today(), -7));
  return S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).map(m => ({ m, last: lastVisit(m.id) || m.start })).filter(x => x.last && x.last < cut).sort((a, b) => a.last.localeCompare(b.last)); }

/* ---------- alerts: what the owner should look at ---------- */
function alerts(){ return memo("alerts", alerts0); }
function alerts0(){
  const out = [], since = iso(addD(today(), -30));
  S.payments.filter(p => p.void && (p.voidAt || p.date) >= since).forEach(p => out.push({ lvl: "bad", t: `Receipt ${p.no} cancelled by ${staffName(p.voidBy)}`, s: `${inr(p.amount)} ${p.mode} from ${member(p.memberId).name}. Reason: “${p.voidReason}”`, d: p.voidAt || p.date }));
  S.payments.filter(p => !p.void && p.discount > S.settings.discountLimit && p.date >= since).forEach(p => out.push({ lvl: "warn", t: `Big discount ${inr(p.discount)} by ${staffName(p.by)}`, s: `${member(p.memberId).name}, ${plan(p.planId).name}. Reason: “${p.discReason || "none"}”`, d: p.date }));
  S.closings.filter(c => c.diff && c.date >= since).forEach(c => out.push({ lvl: c.diff < 0 ? "bad" : "warn", t: `Cash ${c.diff < 0 ? "short" : "extra"} ${inr(Math.abs(c.diff))} on ${fmtS(c.date)}`, s: `Should be ${inr(c.expected)}, counted ${inr(c.counted)} by ${staffName(c.by)}${c.note ? ". “" + c.note + "”" : ""}`, d: c.date }));
  for (let i = 1; i <= 10; i++) { const d = iso(addD(today(), -i)); const cashIn = sum(S.payments.filter(p => p.date === d && p.mode === "Cash" && !p.void), p => p.amount);
    if (cashIn && !S.closings.some(c => c.date === d) && d >= (S.settings.liveSince || "")) out.push({ lvl: "warn", t: `Cash not closed on ${fmtS(d)}`, s: `${inr(cashIn)} cash came in, nobody counted it at day end`, d }); }
  const bad = {}; S.visits.filter(v => v.date >= since).forEach(v => { const m = member(v.memberId); const paid = (ix().byMem.get(m.id) || []).some(p => !p.void && !plan(p.planId).pt && p.planId !== "PT" && inRange(v.date, p.from, p.to)) || (m.periods || []).some(x => inRange(v.date, x[0], x[1]));
    if (!paid) (bad[m.id] = bad[m.id] || []).push(v); });
  Object.entries(bad).forEach(([id, vs]) => { const m = member(id); vs.sort((a, b) => b.date.localeCompare(a.date)); const by = [...new Set(vs.map(v => staffName(v.by)))].join(", ");
    out.push({ lvl: "bad", t: `${m.name} trained ${vs.length} time${vs.length > 1 ? "s" : ""} without a paid membership`, s: `Last on ${fmtS(vs[0].date)}, checked in by ${by}. No paid plan covers ${vs.length > 1 ? "these days" : "this day"}. Fee may have been taken and not entered`, d: vs[0].date }); });
  return out.sort((a, b) => b.d.localeCompare(a.d));
}

/* ---------- login ---------- */
function login(){
  app.innerHTML = `<div class="login"><div class="lposter" aria-hidden="true"><img src="../site/poster.jpg" alt=""></div><div class="box">
    <div class="brand"><img src="../img/logo.png" alt=""><div><b>Rhino's Gym Manager</b><small>Fees · members · staff · cash</small></div></div>
    <h1>Sign in</h1>
    <div class="seg" id="role"><button data-r="owner" class="on">Owner</button><button data-r="manager">Manager</button><button data-r="desk">Front desk</button></div>
    <input class="pin" id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" aria-label="PIN">
    <button class="btn acc" id="go" style="width:100%;height:48px;margin-top:12px">Sign in</button>
    <p class="hint">${API ? "Managers and front desk: type your own PIN" : "Demo PINs: Owner 0000 · Manager 1111 · Front desk 2222"}</p></div></div>`;
  let role = "owner";
  $("role").onclick = e => { const b = e.target.closest("button"); if (!b) return; role = b.dataset.r; $("role").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); $("pin").focus(); };
  const go = async () => { const pin = $("pin").value, st = S.settings;
    if (API) { $("go").disabled = true; $("go").textContent = "Signing in…";
      try { const j = await api("login", { role, pin }); if (!j.ok) { toast(j.error || "Wrong PIN"); $("pin").value = ""; return; }
        sessionStorage.setItem("rgm_tok", j.token); U = j.user; sessionStorage.setItem("rgm_user", JSON.stringify(U));
        app.innerHTML = '<div class="login"><div class="box"><h1>Loading the gym&#39;s data…</h1></div></div>'; await pull(true); startSync(); view = isOwner() ? "dash" : "check"; shell(); }
      catch (e) { toast("No internet. Try again."); } finally { if ($("go")) { $("go").disabled = false; $("go").textContent = "Sign in"; } } return; }
    const want = role === "manager" ? "Manager" : "Front desk", own = role !== "owner" && /^\d{4}$/.test(pin) && S.staff.find(s => s.role === want && s.active !== false && s.pin === pin);
    const ok = own || (role === "owner" ? pin === st.ownerPin : role === "manager" ? pin === st.managerPin : pin === st.deskPin);
    if (!ok) { toast("Wrong PIN"); $("pin").value = ""; return; }
    const sid = role === "owner" ? "owner" : own ? own.id : role;
    U = { role, staffId: sid, name: role === "owner" ? "Owner" : own ? own.name : want + " (shared PIN)" };
    sessionStorage.setItem("rgm_user", JSON.stringify(U)); log("Signed in", U.name); save(); view = isOwner() ? "dash" : "check"; shell(); };
  $("go").onclick = go; $("pin").addEventListener("keydown", e => { if (e.key === "Enter") go(); }); $("pin").focus();
}

/* ---------- shell ---------- */
let view = "dash";
const TABS = [["dash", "Home", "dash"], ["members", "Members", "members"], ["enq", "Enquiries", "phone"], ["payments", "Fees & receipts", "pay"], ["dues", "Pending payments", "clock"], ["pt", "Personal training", "trophy"], ["shop", "Shop (POS)", "cash"], ["check", "Check-in", "check"], ["follow", "Follow-ups", "heart"], ["forms", "Client forms", "form"],
  ["requests", "Requests", "wrench"], ["attend", "Staff attendance", "clock"], ["staff", "Staff & salary", "staff", 1], ["expenses", "Expenses", "exp"], ["analytics", "Analytics", "trend", 1], ["reports", "Reports", "rep", 1],
  ["compete", "Competitions", "trophy"], ["music", "Music", "music"], ["grow", "Grow (social media)", "spark", 2], ["audit", "Audit log", "audit", 1], ["settings", "Settings", "set", 1]];
function badge(v, nA){ const n = v === "dash" ? nA : v === "enq" ? enqDue().length : v === "dues" ? memberDues().length : v === "forms" ? pendingForms().length : v === "follow" ? birthdays(0).length : v === "requests" ? (S.requests || []).filter(r => r.status === "open" && r.type !== "feedback").length : 0; return n ? `<span class="badge">${n}</span>` : ""; }
const pendingForms = () => (S.applications || []).filter(a => a.status === "pending");
const tabsFor = () => TABS.filter(t => !t[3] || isOwner() || (t[3] === 2 && U.role === "manager"));
function shell(){
  const tabs = tabsFor(), nA = isOwner() ? alerts().length : 0, dockV = ["dash", "members", "payments", "check"], f = feed(), unread = f.filter(x => x.ts > seenAt()).length, night = theme() === "night";
  const latest = f[0];
  app.innerHTML = `<header class="topbar">
      <div class="tb-l"><a class="gp brandp" href="../" title="Rhino's Gym website"><img src="../img/logo.png" alt=""><b>Rhino's Gym</b>${S.demo ? '<span class="demo-tag">DEMO</span>' : ""}</a>
        <button class="sw ${night ? "on" : ""}" id="thB" aria-label="Day or night"><i>${night ? "🌙" : "☀️"}</i></button></div>
      <button class="gp ticker" id="tkB">${latest ? `<span class="tk-ic">${latest.ic}</span><span class="tk-t">${esc(latest.t)}</span><span class="tk-time">${new Date(latest.ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</span>` : '<span class="tk-t">All quiet today</span>'}</button>
      <button class="gp tsearch" id="srchB">${ic("search")}<span>Search members, receipts…</span><kbd>/</kbd></button>
      <div class="tb-r"><select id="lang" class="gp" aria-label="Language">${[["en", "English"], ["hi", "Hinglish"], ["pa", "ਪੰਜਾਬੀ"], ["pe", "Punglish"]].map(([k, t]) => `<option value="${k}" ${lang() === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        <button class="gp gc" id="helpB" aria-label="Help">${ic("phone")}</button>
        <button class="gp gc bell" id="bellB" aria-label="Notifications">${ic("bell")}${unread ? `<span class="badge">${unread > 99 ? "99+" : unread}</span>` : ""}</button>
        <button class="gp me" id="meB">${avatar(U.name)}<span>${esc(U.name.split(" ")[0])}</span></button></div>
    </header>
    ${sideNav(tabs, nA)}
    <main class="main"><div id="main"></div></main><div id="syncpill" class="syncpill" hidden></div>
    <nav class="dock">${tabs.filter(t => dockV.includes(t[0])).map(t => `<button data-v="${t[0]}" class="${view === t[0] ? "on" : ""}">${ic(t[2])}<span>${t[1].split(" ")[0]}</span>${badge(t[0], nA)}</button>`).join("")}<button id="moreB" class="${dockV.includes(view) ? "" : "on"}">${ic("grid")}<span>More</span>${tabs.some(t => !dockV.includes(t[0]) && badge(t[0], nA)) ? '<span class="badge dot"></span>' : ""}</button></nav>`;
  app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => go(b.dataset.v));
  $("moreB").onclick = () => { const el = sheet(`<h2>Everything<button class="x" data-x>✕</button></h2>
      <div class="langrow">${[["en", "English"], ["hi", "Hinglish"], ["pa", "ਪੰਜਾਬੀ"], ["pe", "Punglish"]].map(([k, t]) => `<button data-lg="${k}" class="${lang() === k ? "on" : ""}">${t}</button>`).join("")}</div><div class="tiles">${tabs.map(t => `<button class="tile" data-go2="${t[0]}"><span class="ti">${ic(t[2])}</span><b>${t[1]}</b>${badge(t[0], nA)}</button>`).join("")}</div>`, "center");
    el.querySelectorAll("[data-go2]").forEach(b => b.onclick = () => { el.remove(); go(b.dataset.go2); });
    el.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => { try { localStorage.setItem("rgm_lang", b.dataset.lg); } catch (x) {} el.remove(); shell(); }); };
  $("meB").onclick = () => { const el = sheet(`<h2><span class="person">${avatar(U.name)}<span>${esc(U.name)}<small style="display:block;font-size:12.5px;color:var(--soft);font-weight:500">${U.role === "owner" ? "Owner" : U.role === "manager" ? "Manager" : "Front desk"}</small></span></span><button class="x" data-x>✕</button></h2>
      <div class="foot-acts"><button class="btn ghost" id="meHelp">${ic("phone")}Help</button><a class="btn ghost" href="../">← Website</a><button class="btn bad" id="out">Sign out</button></div>`, "center");
    $("meHelp").onclick = () => { el.remove(); helpSheet(); };
    $("out").onclick = async () => { el.remove(); if (API) { if (pendingOps().ops.length) { await flush(); if (pendingOps().ops.length && !confirm("Some changes are not saved online yet (no internet). Sign out anyway? They will be lost.")) return; } api("logout").catch(() => {}); endSession(); return; }
      log("Signed out", U.name); save(); U = null; sessionStorage.removeItem("rgm_user"); login(); }; };
  $("thB").onclick = () => { setTheme(night ? "day" : "night"); shell(); };
  $("lang").onchange = e => { try { localStorage.setItem("rgm_lang", e.target.value); } catch (x) {} shell(); };
  $("srchB").onclick = openSearch;
  $("helpB").onclick = helpSheet; $("bellB").onclick = bellSheet; $("tkB").onclick = bellSheet;
  syncPill();
  if (!tabs.some(t => t[0] === view)) view = tabs[0][0];
  ({ dash, members, enq, payments, dues, pt, shop, check, follow, forms, requests, attend, staff, expenses, analytics, reports, compete, music, grow, audit, settings })[view]();
  if (window.I18N) I18N.apply(document.body, lang());
  if (animNext) { animNext = false; enter($("main")); }
}
/* ---------- desktop sidebar (like a pro admin panel) ---------- */
const SIDE = [["Dashboard", ["dash", "analytics", "reports"]], ["People", ["members", "enq", "check", "follow", "forms", "attend", "staff"]], ["Business", ["payments", "dues", "pt", "shop", "expenses", "requests", "compete", "music", "grow"]], ["System", ["audit", "settings"]]];
function sideNav(tabs, nA){ const T = Object.fromEntries(tabs.map(t => [t[0], t]));
  return `<aside class="rside"><div class="rs-brand"><img src="../img/logo.png" alt=""><span><b>Rhino's Gym</b><small>${U.role === "owner" ? "Owner panel" : U.role === "manager" ? "Manager panel" : "Front desk"}</small></span></div>
    ${SIDE.map(([h, ids]) => { const its = ids.filter(i => T[i]); return its.length ? `<div class="rs-h">${h}</div>${its.map(i => `<button data-v="${i}" class="${view === i ? "on" : ""}">${ic(T[i][2])}<span>${T[i][1]}</span>${badge(i, nA)}</button>`).join("")}` : ""; }).join("")}
    <div class="rs-foot"><button data-v="${isOwner() ? "settings" : "check"}">${avatar(U.name)}<span><b>${esc(U.name)}</b><small>${S.demo ? "Demo data" : API ? "Live · saved online" : "This device"}</small></span></button></div></aside>`; }
function openSearch(){ go("members"); setTimeout(() => { const q = $("mq"); if (q) q.focus(); }, 60); }
document.addEventListener("keydown", e => { if (e.key === "/" && U && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "") && !document.querySelector(".sheet")) { e.preventDefault(); openSearch(); } });
/* ---------- motion: blur-in pages, count-up numbers ---------- */
let animNext = true;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function enter(M){ if (!M || still) return;
  M.querySelectorAll(".top,.ehead,.kpi,.card,.etile,.pstat,.phero>*").forEach((el, i) => el.style.setProperty("--d", Math.min(i, 16) * 55 + "ms"));
  M.classList.remove("enter"); void M.offsetWidth; M.classList.add("enter"); clearTimeout(enter.t); enter.t = setTimeout(() => M.classList.remove("enter"), 2200);
  countUp(M); }
function countUp(root){ const els = [...root.querySelectorAll(".kpi b,.etile b,.pstat b,[data-cu]")].slice(0, 40), t0 = performance.now(), dur = 450, jobs = [];
  els.forEach(el => { if (el.children.length) return; const m = el.textContent.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/); if (!m) return; const dec = (m[2].split(".")[1] || "").length, v = parseFloat(m[2].replace(/,/g, "")); if (!v) return;
    const fmt = x => m[1] + x.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; jobs.push([el, v, fmt]); el.textContent = fmt(0); });
  if (!jobs.length) return;
  (function f(now){ const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(2, -10 * k); jobs.forEach(([el, v, fmt]) => el.textContent = fmt(k >= 1 ? v : Math.round(v * e * (v % 1 ? 10 : 1)) / (v % 1 ? 10 : 1))); if (k < 1) requestAnimationFrame(f); })(t0); }
const theme = () => { try { return localStorage.getItem("rgm_theme") || (new Date().getHours() >= 19 || new Date().getHours() < 6 ? "night" : "day"); } catch (e) { return "day"; } };
function setTheme(t){ try { localStorage.setItem("rgm_theme", t); } catch (e) {} document.documentElement.dataset.theme = t; if (window.RGM_BG) RGM_BG.redraw(); }
document.documentElement.dataset.theme = theme();
function go(v){ view = v; animNext = true; shell(); if (window.RGM_LENIS) RGM_LENIS.scrollTo(0, { immediate: true }); else scrollTo(0, 0); }
const lang = () => { try { return localStorage.getItem("rgm_lang") || "en"; } catch (e) { return "en"; } };
const top = (t, sub, acts = "") => `<div class="top"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div class="acts">${acts}</div></div>`;

/* ---------- DASHBOARD ---------- */
function dash(){
  const M = $("main"), ms = TODAY.slice(0, 7), lp = live();
  const todayIn = sum(lp.filter(p => p.date === TODAY), p => p.amount), monthIn = sum(lp.filter(p => p.date.slice(0, 7) === ms), p => p.amount);
  const lastMs = iso(addM(today(), -1)).slice(0, 7), lastIn = sum(lp.filter(p => p.date.slice(0, 7) === lastMs), p => p.amount);
  const act = S.members.filter(m => statusOf(m).k === "active" || statusOf(m).k === "expiring");
  const expiring = S.members.filter(m => statusOf(m).k === "expiring"), expired = S.members.filter(m => { const s = statusOf(m); return s.k === "expired" && s.left > -60; });
  const expM = sum(S.expenses.filter(e => e.date.slice(0, 7) === ms), e => e.amount), salPaidM = sum(S.salaryPays.filter(p => p.paidOn.slice(0, 7) === ms), p => p.net);
  const due = salaryDue(ms);
  if (!isOwner()) return deskDash(M);
  if (easyOn()) return easyHome(M);
  const A = alerts();
  const days = [...Array(30)].map((_, i) => { const d = iso(addD(today(), i - 29)); return [d, sum(lp.filter(p => p.date === d), p => p.amount)]; }), mx = Math.max(1, ...days.map(x => x[1]));
  const byCol = {}; lp.filter(p => p.date.slice(0, 7) === ms).forEach(p => byCol[p.by] = (byCol[p.by] || 0) + p.amount);
  const byMode = { Cash: 0, UPI: 0, Card: 0 }; lp.filter(p => p.date.slice(0, 7) === ms).forEach(p => byMode[p.mode] = (byMode[p.mode] || 0) + p.amount);
  const net = monthIn - expM - salPaidM;
  const hr = new Date().getHours(), lmS = monthStats(iso(addM(today(), -1)).slice(0, 7)), dDay = today().getDate();
  const lmSame = sum(lp.filter(p => p.date.slice(0, 7) === lmS.ym && D(p.date).getDate() <= dDay), p => p.amount), pct = lmSame ? Math.round((monthIn - lmSame) / lmSame * 100) : null;
  const visitsT = S.visits.filter(v => v.date === TODAY).length, rcT = lp.filter(p => p.date === TODAY).length;
  const trend = (v, good = true) => v == null ? "" : `<em class="tr ${(v >= 0) === good ? "up" : "dn"}">${v >= 0 ? "▲" : "▼"} ${Math.abs(v)}%</em>`;
  const PS = (icn, label, val, sub, goTo, tone = "", tr = "") => `<button class="pstat ${tone}" data-go="${goTo}"><span class="pi">${ic(icn)}</span><span class="pl">${label}</span><b class="num">${val}</b><small>${tr}${sub}</small></button>`;
  M.innerHTML = `<div class="top phead"><div><h1>Good ${hr < 12 ? "morning" : hr < 17 ? "afternoon" : "evening"}, ${esc(U.name.split(" ")[0])}</h1><p>${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} · ${A.length ? `${A.length} things need your attention` : "everything looks fine"}${S.demo ? ' <span class="demo-tag">DEMO DATA</span>' : ""}</p></div>
    <div class="acts"><button class="btn ghost" id="easyV">😊 Easy view</button><button class="btn ghost" data-go="audit">${ic("audit")}Activity log</button><button class="btn dark" id="qCollect">${ic("plus")}Collect fee</button></div></div>
  <div class="phero">
    <div class="card pcol"><div class="ph"><div><h3>Fee collection</h3><p class="psub" id="pcSub"></p></div><div class="seg2" id="pcSeg">${[["30d", "30 days"], ["6m", "6 months"], ["12m", "12 months"]].map(([k, t]) => `<button data-r="${k}" class="${dashRange === k ? "on" : ""}">${t}</button>`).join("")}</div></div><div class="pchart" id="pcChart"></div></div>
    <div class="card pdon"><h3>Money by mode <small>this month</small></h3>${donut([["Cash", byMode.Cash, "#1f6f86"], ["UPI", byMode.UPI, "#5fc3d9"], ["Card", byMode.Card || 0, "#f2a93b"]], monthIn)}</div>
  </div>
  <div class="pstats">
    ${PS("members", "Active members", act.length, `${S.members.length} on record`, "members")}
    ${PS("pay", "Collected today", inr(todayIn), `${rcT} receipt${rcT === 1 ? "" : "s"}`, "payments", "hi")}
    ${PS("trend", "This month", inr(monthIn), "vs same days last month", "analytics", "", trend(pct))}
    ${PS("spark", "Profit so far", inr(net), `after ${inr(expM + salPaidM)} costs`, "reports", net < 0 ? "bad" : "good")}
    ${PS("heart", "Renewals in 7 days", expiring.length, `${inr(sum(expiring, m => plan(m.plan).price))} expected`, "follow")}
    ${PS("clock", "Fees overdue", expired.length, "expired, not renewed", "follow", expired.length ? "bad" : "")}
    ${PS("staff", "Salary due next", inr(sum(due, x => x.net)), `${due.length} staff${due[0] ? " · " + fmtS(due[0].payOn) : ""}`, "staff")}
    ${PS("check", "Visits today", visitsT, `${A.length} alert${A.length === 1 ? "" : "s"} to check`, "check", A.length ? "warn" : "")}
  </div>
  <div class="grid g2">
    <div class="card"><h3>Alerts: check these <small>money that may have gone missing</small></h3>${A.slice(0, 7).map(a => `<div class="al ${a.lvl}"><i>${a.lvl === "bad" ? "!" : "?"}</i><div><b>${esc(a.t)}</b><span>${esc(a.s)}</span></div><small>${fmtS(a.d)}</small></div>`).join("") || '<p class="empty">All clear ✓</p>'}${A.length > 7 ? `<button class="btn ghost sm" data-go="reports" style="margin-top:8px">See all ${A.length}</button>` : ""}</div>
    <div class="grid">
      <div class="card"><h3>Collections, last 30 days <small>${inr(sum(days, d => d[1]))}</small></h3><div class="chart">${days.map(([d, v], i) => `<div title="${fmtS(d)}: ${inr(v)}"><i class="${d === TODAY ? "today" : ""}" style="height:${v / mx * 100}%"></i><span>${i % 5 === 4 || d === TODAY ? D(d).getDate() : ""}</span></div>`).join("")}</div></div>
      <div class="grid g2">
        <div class="card"><h3>Who collected <small>this month</small></h3><div class="bars">${Object.entries(byCol).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="row"><span>${esc(staffName(k))}</span><span class="t"><i style="width:${v / monthIn * 100}%"></i></span><b class="num">${inr(v)}</b></div>`).join("") || '<p class="empty">No fees yet</p>'}</div></div>
        <div class="card"><h3>Cash / UPI / Card</h3><div class="bars">${Object.entries(byMode).map(([k, v]) => `<div class="row"><span>${k}</span><span class="t"><i style="width:${monthIn ? v / monthIn * 100 : 0}%;background:${k === "Cash" ? "#b45309" : k === "UPI" ? "#1f6f86" : "#7c3aed"}"></i></span><b class="num">${inr(v)}</b></div>`).join("")}</div></div>
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:14px"><h3>Reminders <small>today</small></h3>${reminders().map(r => `<div class="al ${r.lvl}" ${r.go ? `data-go="${r.go}" style="cursor:pointer"` : ""}><i>${r.i}</i><div><b>${esc(r.t)}</b><span>${esc(r.s)}</span></div></div>`).join("") || '<p class="empty">Nothing pending ✓</p>'}</div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>Renewals due <small>next 7 days</small></h3>${memberRows(expiring.sort((a, b) => a.end.localeCompare(b.end)).slice(0, 8), true)}</div>
    <div class="card"><h3>Salary schedule <small>upcoming payouts</small></h3>${due.map(x => `<div class="mrow"><span>${esc(x.s.name)} · ${esc(x.s.role)}</span><b class="num">${inr(x.net)} on ${fmtS(x.payOn)}</b></div>`).join("") || '<p class="empty">Nothing due</p>'}</div>
  </div>`;
  bindCommon(M); $("qCollect").onclick = () => collect(); $("easyV").onclick = () => { try { localStorage.setItem("rgm_easy2", "1"); } catch (e) {} go("dash"); };
  const draw = () => { const rows = dashRange === "30d" ? days.map(([d, v]) => [D(d).getDate() + "", v, d === TODAY, fmtS(d)]) : [...Array(dashRange === "6m" ? 6 : 12)].map((_, k, a) => { const st = monthStats(ymBack(a.length - 1 - k)); return [mName(st.ym), st.inc, k === a.length - 1, mName(st.ym) + " " + st.ym.slice(0, 4)]; });
    const tot = sum(rows, r => r[1]); $("pcSub").textContent = `${inr(tot)} collected in the last ${dashRange === "30d" ? "30 days" : dashRange === "6m" ? "6 months" : "12 months"}`;
    $("pcChart").innerHTML = pChart(rows); };
  draw(); M.querySelectorAll("#pcSeg button").forEach(b => b.onclick = () => { dashRange = b.dataset.r; M.querySelectorAll("#pcSeg button").forEach(x => x.classList.toggle("on", x === b)); draw(); const c = $("pcChart"); c.classList.remove("grow"); void c.offsetWidth; c.classList.add("grow"); });
}
let dashRange = "6m";
function pChart(rows){ const mx = Math.max(1, ...rows.map(r => r[1])), step = Math.pow(10, Math.floor(Math.log10(mx))), top = Math.ceil(mx / step) * step, many = rows.length > 14;
  const lab = v => v >= 1e5 ? "₹" + (v / 1e5).toFixed(v % 1e5 ? 1 : 0) + "L" : v >= 1000 ? "₹" + Math.round(v / 1000) + "k" : "₹" + v;
  return `<div class="pc-y">${[1, .5, 0].map(f => `<span style="bottom:${f * 100}%"><i>${lab(Math.round(top * f))}</i></span>`).join("")}</div>
  <div class="pc-b ${many ? "many" : ""}">${rows.map(([l, v, hi, full], i) => `<div class="pcb ${hi ? "hi" : ""}" title="${full}: ${inr(v)}" style="--i:${i}"><div class="pcw"><i style="height:${Math.max(v ? 2 : 0, v / top * 100)}%">${hi && v ? `<em>${inr(v)}</em>` : ""}</i></div><span>${!many || i % 5 === 4 || hi ? l : ""}</span></div>`).join("")}</div>`; }
function donut(parts, total){ const R = 54, C = 2 * Math.PI * R; let off = 0;
  const segs = parts.filter(p => p[1] > 0).map(([k, v, col]) => { const len = total ? v / total * C : 0, gap = parts.filter(p => p[1] > 0).length > 1 ? 3 : 0, el = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-off}" style="--len:${C}"/>`; off += len; return el; }).join("");
  return `<div class="dn"><svg viewBox="0 0 140 140"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--field)" stroke-width="16"/><g transform="rotate(-90 70 70)">${segs}</g></svg><div class="dn-c"><b class="num" data-cu>${inr(total)}</b><small>this month</small></div></div>
    <div class="dn-l">${parts.map(([k, v, col]) => `<div><i style="background:${col}"></i><span>${k}</span><b class="num">${inr(v)}</b><small>${total ? Math.round(v / total * 100) : 0}%</small></div>`).join("")}</div>`; }
function reminders(){ const out = [], f = pendingForms(), b = birthdays(0), nc = notComing();
  if (f.length) out.push({ lvl: "warn", i: "✎", t: `${f.length} new client form${f.length > 1 ? "s" : ""} to check`, s: f.map(a => a.name).join(", ") + ". Check the payment, then approve", go: "forms" });
  if (b.length) out.push({ lvl: "ok", i: "🎂", t: `Birthday today: ${b.map(x => x.who.name).join(", ")}`, s: "Send a wish on WhatsApp from Follow-ups", go: "follow" });
  if (isOwner()) salaryDue().filter(x => x.payOn <= iso(addD(today(), 3))).forEach(x => out.push({ lvl: x.payOn < TODAY ? "bad" : "warn", i: "₹", t: `Salary ${x.payOn < TODAY ? "overdue" : x.payOn === TODAY ? "due today" : "due " + fmtS(x.payOn)}: ${x.s.name} ${inr(x.net)}`, s: `${x.s.role} · for ${new Date(x.ym + "-01").toLocaleDateString("en-IN", { month: "long" })}`, go: "staff" }));
  const cb = comebackDue(); if (cb.length) out.push({ lvl: "ok", i: "🏁", t: `Comeback deal: give money back to ${cb.length} member${cb.length > 1 ? "s" : ""}`, s: cb.map(x => `${x.m.name} (${x.n} days)`).join(", "), go: "members" });
  const dd = memberDues(); if (dd.length) out.push({ lvl: "warn", i: "₹", t: `${inr(sum(dd, x => x.left))} pending from ${dd.length} member${dd.length > 1 ? "s" : ""}`, s: dd.slice(0, 3).map(x => x.m.name).join(", ") + (dd.length > 3 ? "…" : ""), go: "dues" });
  const eq = enqDue(); if (eq.length) out.push({ lvl: "warn", i: "📞", t: `${eq.length} enquir${eq.length > 1 ? "ies" : "y"} to call today`, s: eq.slice(0, 4).map(e => enqName(e)).join(", ") + (eq.length > 4 ? "…" : ""), go: "enq" });
  if (nc.length) out.push({ lvl: "warn", i: "↺", t: `${nc.length} paid members have not come for 7+ days`, s: "Message them with an offer to bring them back", go: "follow" });
  const cashToday = sum(S.payments.filter(p => p.date === TODAY && p.mode === "Cash" && !p.void), p => p.amount);
  if (cashToday && !S.closings.some(c => c.date === TODAY)) out.push({ lvl: "warn", i: "₹", t: `Close today's cash (${inr(cashToday)} cash today)`, s: "Count the drawer at the end of the day", go: "payments" });
  return out; }
function deskDash(M){
  const mine = live().filter(p => p.date === TODAY && p.by === U.staffId), exp = S.members.filter(m => statusOf(m).k === "expiring").sort((a, b) => a.end.localeCompare(b.end));
  M.innerHTML = top(`Hi ${esc(U.name.split(" ")[0])}`, "Today at the desk", `<button class="btn acc" id="qc">${ic("plus")}Collect fee</button>`) +
  `<div class="kpis"><div class="kpi dark"><span>You collected today</span><b class="num">${inr(sum(mine, p => p.amount))}</b><small>${mine.length} receipts</small></div><div class="kpi"><span>Cash with you</span><b class="num">${inr(sum(mine.filter(p => p.mode === "Cash"), p => p.amount))}</b><small>count at day end</small></div><div class="kpi"><span>Visits today</span><b>${S.visits.filter(v => v.date === TODAY).length}</b></div><div class="kpi"><span>Renewals due</span><b>${exp.length}</b><small>next 7 days</small></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Reminders</h3>${reminders().map(r => `<div class="al ${r.lvl}" ${r.go ? `data-go="${r.go}" style="cursor:pointer"` : ""}><i>${r.i}</i><div><b>${esc(r.t)}</b><span>${esc(r.s)}</span></div></div>`).join("") || '<p class="empty">Nothing pending ✓</p>'}</div>
  <div class="card"><h3>Call these members <small>membership ending soon</small></h3>${memberRows(exp, true)}</div>`;
  bindCommon(M); $("qc").onclick = () => collect();
}
function bindCommon(root){
  root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  root.querySelectorAll("[data-m]").forEach(r => r.onclick = () => memberSheet(r.dataset.m));
  root.querySelectorAll("[data-p]").forEach(r => r.onclick = () => receiptSheet(r.dataset.p));
}
function memberRows(list, mini){
  if (!list.length) return '<p class="empty">Nobody here</p>';
  return `<div class="tw"><table><tbody>${list.map(m => { const s = statusOf(m); return `<tr class="click" data-m="${m.id}"><td><div class="person">${avatar(m.name)}<div><b>${esc(m.name)}</b><span>${esc(m.code)} · ${esc(plan(m.plan).name)}</span></div></div></td><td class="r"><span class="tag ${s.c}">${s.t}</span></td>${mini ? "" : `<td class="r hide-m">${esc(m.phone)}</td>`}</tr>`; }).join("")}</tbody></table></div>`;
}

/* ---------- salary helpers ---------- */
function commissionFor(s, ym){ return Math.round(sum(live().filter(p => p.planId === "PT" && (p.trainer || member(p.memberId).trainer) === s.id && p.date.slice(0, 7) === ym), p => p.amount) * (s.ptShare || 0) / 100); }
function salaryDue(){ const out = [];
  S.staff.filter(s => s.active && s.salary > 0).forEach(s => {
    for (let k = 1; k >= 0; k--) { const mo = addM(today(), -k), ym = iso(mo).slice(0, 7);
      if (S.salaryPays.some(p => p.staffId === s.id && p.month === ym)) continue;
      if (D(s.joined) > new Date(mo.getFullYear(), mo.getMonth() + 1, 0)) continue;
      const payOn = iso(new Date(mo.getFullYear(), mo.getMonth() + 1, s.payDay));
      if (payOn > iso(addD(today(), 10))) continue;   // only payouts coming up in the next 10 days
      const adv = sum(S.advances.filter(a => a.staffId === s.id && !a.recovered), a => a.amount), comm = commissionFor(s, ym);
      out.push({ s, ym, payOn, base: s.salary, comm, adv, net: s.salary + comm - adv }); } });
  return out.sort((a, b) => a.payOn.localeCompare(b.payOn)); }

/* ---------- MEMBERS ---------- */
let mFilter = "all", mQ = "", mLimit = 60;
function members(){
  const M = $("main");
  const counts = { all: S.members.length }; S.members.forEach(m => { const k = statusOf(m).k; counts[k] = (counts[k] || 0) + 1; });
  M.innerHTML = top("Members", `${counts.all} members · ${(counts.active || 0) + (counts.expiring || 0)} active`, `<button class="btn ghost" id="qrAll">🪪 Print QR cards</button><button class="btn acc" id="addM">${ic("plus")}New member</button>`) +
    `<div class="bar"><label class="search">${ic("search")}<input id="mq" placeholder="Search name, phone or ID" value="${esc(mQ)}"></label>
    <div class="chips" id="mf">${[["all", "All"], ["active", "Active"], ["expiring", "Expiring"], ["expired", "Expired"]].map(([k, t]) => `<button data-f="${k}" class="${mFilter === k ? "on" : ""}">${t} ${counts[k] || 0}</button>`).join("")}</div></div>
    <div class="card" id="mlist"></div>`;
  const RANK = { expiring: 0, active: 1, expired: 2, none: 3 };
  const draw = () => { const q = mQ.toLowerCase(); const all = S.members.filter(m => (mFilter === "all" || statusOf(m).k === mFilter) && (!q || (m.name + m.phone + m.code).toLowerCase().includes(q)))
      .sort((a, b) => { const x = statusOf(a), y = statusOf(b); return RANK[x.k] - RANK[y.k] || (x.k === "expired" ? (y.left ?? 0) - (x.left ?? 0) : (x.left ?? 9999) - (y.left ?? 9999)); });
    const list = all.slice(0, mLimit);
    $("mlist").innerHTML = list.length ? `<div class="tw"><table><thead><tr><th>Member</th><th>Plan</th><th>Valid till</th><th class="r">Paid total</th><th class="hide-m">Phone</th><th>Trainer</th></tr></thead><tbody>${list.map(m => { const s = statusOf(m);
      return `<tr class="click" data-m="${m.id}"><td><div class="person">${avatar(m.name)}<div><b>${esc(m.name)}</b><span>${esc(m.code)} · since ${fmtS(m.joined)}</span></div></div></td><td>${esc(plan(m.plan).name)}</td><td><span class="tag ${s.c}">${s.t}</span></td><td class="r num">${inr((ix().paid.get(m.id) || 0))}</td><td class="hide-m">${esc(m.phone)}</td><td>${m.trainer ? esc(staffName(m.trainer).split(" ")[0]) : "—"}</td></tr>`; }).join("")}</tbody></table></div>` : '<p class="empty">No members match</p>';
    if (all.length > list.length) $("mlist").insertAdjacentHTML("beforeend", `<button class="btn ghost more" id="mMore">Show more (${all.length - list.length} left)</button>`);
    bindCommon($("mlist")); if ($("mMore")) $("mMore").onclick = () => { mLimit += 150; draw(); }; };
  $("mq").oninput = e => { mQ = e.target.value; mLimit = 60; clearTimeout(draw.t); draw.t = setTimeout(draw, 120); };
  $("mf").onclick = e => { const b = e.target.closest("button"); if (!b) return; mFilter = b.dataset.f; mLimit = 60; members(); };
  $("addM").onclick = () => memberForm(); draw();
  $("qrAll").onclick = () => { const act = S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).sort((a, b) => a.name.localeCompare(b.name)); if (!act.length) return toast("No active members"); if (confirm(`Print QR cards for ${act.length} active members? (12 per A4 page)`)) printCards(act); };
}
function sheet(html, mode){ const el = document.createElement("div"); el.className = "sheet" + (mode ? " " + mode : ""); el.setAttribute("data-lenis-prevent", ""); el.innerHTML = `<div class="in">${html}</div>`; document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-x]")) el.remove(); }); return el; }
function memberSheet(id){
  const m = S.members.find(x => x.id === id); if (!m) return; const s = statusOf(m);
  const pays = S.payments.filter(p => p.memberId === id).sort((a, b) => b.date.localeCompare(a.date)), vis = S.visits.filter(v => v.memberId === id);
  const el = sheet(`<h2><span class="person">${avatar(m.name)}<span>${esc(m.name)}<small style="display:block;font-size:12.5px;color:var(--faint);font-weight:500">${esc(m.code)} · ${esc(m.phone)}</small></span></span><button class="x" data-x>✕</button></h2>
    <div class="status ${s.c || "warn"}"><div><b>${s.k === "expired" ? "Membership expired" : s.k === "none" ? "No membership" : "Membership active"}</b><span>${esc(plan(m.plan).name)} · ${fmt(m.start)} → ${fmt(m.end)}</span></div></div>
    <div id="mBen">${benefitsCard(m)}</div>
    <div class="card" style="margin-top:12px"><div class="mrow"><span>Joined</span><b>${fmt(m.joined)}</b></div>${m.dob ? `<div class="mrow"><span>Birthday</span><b>${D(m.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · age ${ageOf(m.dob)}${nextBday(m.dob) === 0 ? " 🎂 today" : ""}</b></div>` : ""}<div class="mrow"><span>Last visit</span><b>${lastVisit(m.id) ? fmt(lastVisit(m.id)) : "—"}</b></div>${m.goal ? `<div class="mrow"><span>Goal</span><b>${esc(m.goal)}</b></div>` : ""}${m.health ? `<div class="mrow"><span>Health</span><b style="color:var(--bad)">${esc(m.health)}</b></div>` : ""}${m.address ? `<div class="mrow"><span>Address</span><b>${esc(m.address)}</b></div>` : ""}${m.emergency ? `<div class="mrow"><span>Emergency contact</span><b>${esc(m.emergency)}</b></div>` : ""}<div class="mrow"><span>Total paid</span><b class="num">${inr(sum(pays.filter(p => !p.void), p => p.amount))}</b></div>
      <div class="mrow"><span>Visits (last 14 days)</span><b>${vis.filter(v => v.date >= iso(addD(today(), -14))).length}</b></div><div class="mrow"><span>Personal trainer</span><b>${m.trainer ? esc(staffName(m.trainer)) : "—"}</b></div>${m.notes ? `<div class="mrow"><span>Notes</span><b>${esc(m.notes)}</b></div>` : ""}</div>
    <div class="card" style="margin-top:12px"><h3>Payment history <small>${pays.length} receipts</small></h3>${pays.length ? `<div class="tw"><table><tbody>${pays.map(p => `<tr class="click ${p.void ? "void" : ""}" data-p="${p.id}"><td>${esc(p.no)}<br><span style="font-size:12px;color:var(--faint)">${fmt(p.date)} · ${esc(staffName(p.by))}</span></td><td>${esc(plan(p.planId).name)}<br><span style="font-size:12px;color:var(--faint)">${fmt(p.from)} → ${fmt(p.to)}</span></td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">No payments yet</p>'}</div>
    ${(m.periods || []).length > 1 ? `<div class="card" style="margin-top:12px"><h3>Old memberships <small>from the old software</small></h3>${m.periods.slice().sort((a, b) => String(b[1]).localeCompare(String(a[1]))).map(r => `<div class="mrow"><span>${fmt(r[0])} → ${fmt(r[1])}</span><b>${daysBetween(r[0], r[1]) + 1} days</b></div>`).join("")}</div>` : ""}
    ${vis.length ? `<div class="card" style="margin-top:12px"><h3>Visits <small>${vis.length} in total</small></h3><p style="font-size:13px;color:var(--soft)">First ${fmt(vis.reduce((a, v) => v.date < a ? v.date : a, vis[0].date))} · last ${fmt(lastVisit(m.id))}</p></div>` : ""}
    <div class="foot-acts"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(m.phone, s.k === "expired" ? `Hi ${m.name.split(" ")[0]}, your Rhino's Gym membership ended on ${fmt(m.end)}. Renew today and keep your streak going! 💪` : `Hi ${m.name.split(" ")[0]}, your Rhino's Gym membership is valid till ${fmt(m.end)}. See you at the gym! 💪`)}">${ic("wa")}WhatsApp</a>
      <button class="btn ghost" id="mQR">QR card</button><button class="btn ghost" id="mEdit">Edit</button><button class="btn acc" id="mPay">${s.k === "active" ? "Add payment" : "Renew"}</button></div>`);
  bindCommon(el); $("mPay").onclick = () => { el.remove(); collect(id); }; $("mEdit").onclick = () => { el.remove(); memberForm(id); };
  if ($("mQR")) $("mQR").onclick = () => printCards([m]);
  bindBenefits(m);
}
function benefitsCard(m){ const p = curPay(m); if (!p) return ""; const bp = benefitPlan(p), gifts = bp.gifts || [], G = m.gifts || {}, used = sum((m.freezes || []).filter(f => f.pay === p.id), f => f.days), left = (bp.freeze || 0) - used;
  if (!gifts.length && !bp.freeze && !bp.deposit && !(bp.extras || []).length) return "";
  const n = bp.deposit ? visitDays(m, p.from, p.to) : 0, tgt = bp.target || 70, refund = (m.refunds || {})[p.id];
  return `<div class="card" style="margin-top:12px"><h3>Plan benefits <small>${esc(bp.name)} · ${esc(p.no)}</small></h3>
    ${gifts.map(g => { const k = p.id + "|" + g, x = G[k]; return `<div class="mrow"><span>🎁 ${esc(g)}</span>${x ? `<b style="color:var(--ok)">✓ Given ${fmtS(x.d)} · ${esc(staffName(x.by).split(" ")[0])}</b>` : `<button class="btn sm ghost" data-gift="${esc(g)}">Mark given</button>`}</div>`; }).join("")}
    ${(bp.extras || []).map(x => `<div class="mrow"><span>✨ ${esc(x)}</span><b>included</b></div>`).join("")}
    ${bp.freeze ? `<div class="mrow"><span>❄️ Freeze: ${bp.freeze} days · used ${used}${(m.freezes || []).filter(f => f.pay === p.id).map(f => ` (${fmtS(f.from)}, ${f.days}d)`).join("")}</span>${left > 0 && statusOf(m).k !== "expired" ? `<button class="btn sm ghost" id="frz">Freeze</button>` : "<b>—</b>"}</div>` : ""}
    ${bp.deposit ? `<div class="mrow"><span>🏁 Comeback: <b>${n} / ${tgt}</b> days attended</span>${refund ? `<b style="color:var(--ok)">✓ ₹${bp.deposit.toLocaleString("en-IN")} refunded ${fmtS(refund.d)}</b>` : n >= tgt ? `<button class="btn sm ok" id="cbRef">Give ₹${bp.deposit.toLocaleString("en-IN")} back</button>` : p.to < TODAY ? `<b style="color:var(--soft)">Deposit kept</b>` : `<b>${tgt - n} to go</b>`}</div>` : ""}
  </div>`; }
function bindBenefits(m){ const box = $("mBen"); if (!box) return; const p = curPay(m); if (!p) return; const bp = benefitPlan(p), redraw = () => { box.innerHTML = benefitsCard(m); bindBenefits(m); };
  box.querySelectorAll("[data-gift]").forEach(b => b.onclick = () => { const g = b.dataset.gift; (m.gifts = m.gifts || {})[p.id + "|" + g] = { d: TODAY, by: U.staffId }; log("Benefit given", `${m.name}: ${g} (${p.no})`); save(); redraw(); });
  if ($("frz")) $("frz").onclick = () => { const used = sum((m.freezes || []).filter(f => f.pay === p.id), f => f.days), left = bp.freeze - used;
    const d = Math.round(+prompt(`Freeze ${m.name}'s membership for how many days? (up to ${left})`, String(left)) || 0); if (!d) return; if (d < 1 || d > left) return toast("Choose 1 to " + left + " days");
    (m.freezes = m.freezes || []).push({ pay: p.id, from: TODAY, days: d, by: U.staffId }); const old = m.end; m.end = iso(addD(D(m.end), d)); log("Membership frozen", `${m.name}: ${d} days · end ${fmt(old)} → ${fmt(m.end)}`); save(); toast(`Frozen ${d} days. New end ${fmt(m.end)}`); redraw(); };
  if ($("cbRef")) $("cbRef").onclick = () => { if (!confirm(`Give ₹${bp.deposit} back to ${m.name}? It will be saved as an expense.`)) return;
    (m.refunds = m.refunds || {})[p.id] = { d: TODAY, by: U.staffId }; S.expenses.push({ id: uid("e"), date: TODAY, cat: "Comeback refund", amount: bp.deposit, mode: "Cash", note: `${m.name} · ${p.no} · ${visitDays(m, p.from, p.to)} days attended`, by: U.staffId });
    log("Comeback refund", `${m.name} ₹${bp.deposit} (${p.no})`); save(); toast("Refund saved ✓"); redraw(); }; }
function memberForm(id, pre){
  const m = id ? S.members.find(x => x.id === id) : (pre || null);
  const el = sheet(`<h2>${m?.id ? "Edit member" : "New member"}<button class="x" data-x>✕</button></h2>
    <label class="f">Full name<input id="fn" value="${esc(m?.name || "")}" autocomplete="off"></label>
    <div class="two"><label class="f">Phone<input id="fp" inputmode="tel" value="${esc(m?.phone || "")}"></label><label class="f">Gender<select id="fg"><option value="M">Male</option><option value="F" ${m?.gender === "F" ? "selected" : ""}>Female</option></select></label></div>
    <label class="f">Personal trainer (optional)<select id="ft"><option value="">None</option>${S.staff.filter(s => s.role === "Trainer").map(s => `<option value="${s.id}" ${m?.trainer === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
    <div class="two"><label class="f">Date of birth<input id="fdob" type="date" value="${esc(m?.dob || "")}"></label><label class="f">Emergency contact<input id="fem" inputmode="tel" value="${esc(m?.emergency || "")}"></label></div>
    <div class="two"><label class="f">Address<input id="fad" value="${esc(m?.address || "")}"></label><label class="f">Wedding anniversary (optional)<input id="fan" type="date" value="${esc(m?.anniv || "")}"></label></div>
    <div class="two"><label class="f">Goal<select id="fgo">${["", "Weight loss", "Muscle gain", "General fitness", "Strength", "Sports"].map(g => `<option ${m?.goal === g ? "selected" : ""}>${g}</option>`).join("")}</select></label><label class="f">Health issues<input id="fhe" value="${esc(m?.health || "")}" placeholder="e.g. knee pain, BP"></label></div>
    <label class="f">Notes<textarea id="fnote">${esc(m?.notes || "")}</textarea></label>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="fsave">${m?.id ? "Save" : "Save & collect fee"}</button></div>`);
  $("fsave").onclick = () => { const name = $("fn").value.trim(), phone = $("fp").value.replace(/\D/g, "").slice(-10);
    const extra = () => ({ dob: $("fdob").value, emergency: $("fem").value.trim(), address: $("fad").value.trim(), anniv: $("fan").value, goal: $("fgo").value, health: $("fhe").value.trim() });
    if (!name) return toast("Enter the name"); if (phone.length !== 10) return toast("Enter a 10-digit phone number");
    if (!(m && m.id) && S.members.some(x => x.phone === phone)) return toast("A member with this phone already exists");
    if (m && m.id) { const before = `${m.name}, ${m.phone}`; Object.assign(m, { name, phone, gender: $("fg").value, trainer: $("ft").value || null, notes: $("fnote").value.trim(), ...extra() }); log("Member edited", `${before} → ${name}, ${phone}`); save(); el.remove(); toast("Saved"); shell(); return; }
    const code = newCode();
    const nm = { id: uid("m"), code, name, phone, gender: $("fg").value, joined: TODAY, plan: "", start: "", end: "", trainer: $("ft").value || null, notes: $("fnote").value.trim(), ...extra() };
    S.members.push(nm); log("Member added", `${code} ${name}`); save(); el.remove(); collect(nm.id); };
}

/* ---------- COLLECT FEE ---------- */
function collect(memberId, planId){
  const lim = S.settings.discountLimit;
  const el = sheet(`<h2>Collect fee<button class="x" data-x>✕</button></h2>
    <label class="f">Member<select id="cm"><option value="">Choose a member…</option>${S.members.slice().sort((a, b) => a.name.localeCompare(b.name)).map(m => `<option value="${m.id}" ${m.id === memberId ? "selected" : ""}>${esc(m.name)} · ${esc(m.code)} · ${esc(m.phone)}</option>`).join("")}</select></label>
    <div id="cst"></div>
    <label class="f">Plan<select id="cp">${activePlans().map(p => `<option value="${p.id}">${esc(p.name)} · ${inr(p.price)}</option>`).join("")}</select><small>The price comes from the plan. Only the owner can change plan prices.</small></label>
    <div id="cinc"></div>
    <label class="f" id="ctrw" hidden>Personal trainer<select id="ctr">${S.staff.filter(x => x.role === "Trainer" && x.active !== false).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select></label>
    <div class="two"><label class="f">From<input id="cf" type="date"></label><label class="f">Till<input id="ct" type="date" readonly></label></div>
    <div class="two"><label class="f">Discount (₹)<input id="cd" inputmode="numeric" value="0"><small>${canPrice() ? "Or type the final price on the right" : `Above ${inr(lim)} needs the owner's PIN`}</small></label><label class="f">Final price after discount (₹)<input id="cfin" inputmode="numeric"><small>e.g. plan ₹17,000 → type 15000</small></label></div>
    <label class="f">Payment mode<select id="cmode"><option>UPI</option><option>Cash</option><option>Card</option></select></label>
    <label class="f" id="crw" hidden>Reason for discount<input id="cr" placeholder="e.g. Festival offer, student"></label>
    <label class="f" id="cow" hidden>Owner PIN (discount above ${inr(lim)})<input id="cop" type="password" inputmode="numeric" maxlength="4"></label>
    <label class="f">Note (optional)<input id="cn" placeholder="e.g. UPI ref no."></label>
    <label class="f" id="shw">Payment screenshot (optional)<input id="csh" type="file" accept="image/*"><small>Attach the UPI screenshot so the owner can match it with the bank</small></label>
    <div class="sumbox"><div><span>Plan price</span><b id="s1"></b></div><div><span>Discount</span><b id="s2"></b></div><div class="big"><span>Total</span><b id="s3"></b></div></div>
    <label class="f">Paying now (₹)<input id="cpd" inputmode="numeric"><small id="cdue">Less than the total? The rest goes to <b>Pending payments</b>.</small></label>
    <label class="f" id="cddw" hidden>Balance to be paid by<input id="cdd" type="date"></label>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="csave">Save & make receipt</button></div>`);
  const upd = () => { const m = S.members.find(x => x.id === $("cm").value), p = plan($("cp").value);
    if (m) { const s = statusOf(m); $("cst").innerHTML = `<div class="status ${s.c || "warn"}" style="margin-top:10px"><div><b>${esc(m.name)}</b><span>${m.end ? `${esc(plan(m.plan).name)} ${s.k === "expired" ? "ended" : "valid till"} ${fmt(m.end)}` : "No plan yet"}</span></div></div>`; }
    else $("cst").innerHTML = "";
    if (!$("cf").dataset.touched) { const from = m && m.end && D(m.end) >= today() && !p.pt ? addD(D(m.end), 1) : today(); $("cf").value = iso(from); }
    $("ct").value = iso(planTo(D($("cf").value), p));
    const pl = planLines(p.upgrade ? plan(p.upgrade.to) : p); $("cinc").innerHTML = pl.length ? `<div class="al ok" style="margin-top:6px"><i>🎁</i><div><b>Includes</b><span>${pl.map(esc).join(" · ")}</span></div></div>` : "";
    el._up = null; $("csave").disabled = false;
    if (p.upgrade) { const prev = m && (ix().byMem.get(m.id) || []).filter(x => !x.void && x.planId === p.upgrade.from).sort((a, b) => b.date.localeCompare(a.date))[0];
      const ok = prev && prev.date >= iso(addD(today(), -(p.upgrade.within || 15)));
      if (ok) { el._up = prev; $("cf").value = prev.from; $("ct").value = iso(planTo(D(prev.from), plan(p.upgrade.to))); $("cinc").innerHTML += `<div class="al ok"><i>⬆</i><div><b>Upgrade: ${esc(plan(prev.planId).name)} → ${esc(plan(p.upgrade.to).name)}</b><span>Bought on ${fmt(prev.date)} (${esc(prev.no)}). New end date ${fmt($("ct").value)}.</span></div></div>`; }
      else { $("csave").disabled = true; $("cinc").innerHTML = `<div class="al bad"><i>!</i><div><b>Upgrade not allowed</b><span>Only for members who bought ${esc(plan(p.upgrade.from).name)} in the last ${p.upgrade.within || 15} days.</span></div></div>`; } }
    const d = Math.max(0, Math.min(p.price, +$("cd").value || 0));
    $("crw").hidden = !d; $("cow").hidden = !(d > lim && !canPrice()); if (document.activeElement !== $("cfin")) $("cfin").value = p.price - d;
    $("s1").textContent = inr(p.price); $("s2").textContent = d ? "− " + inr(d) : "—"; $("s3").textContent = inr(p.price - d);
    $("ctrw").hidden = !p.pt || !$("ctr").options.length; if (p.pt && m && m.trainer && [...$("ctr").options].some(o => o.value === m.trainer) && !$("ctr").dataset.touched) $("ctr").value = m.trainer;
    if (!$("cpd").dataset.touched) $("cpd").value = p.price - d;
    const due = (p.price - d) - Math.max(0, +$("cpd").value || 0); $("cddw").hidden = !(due > 0); if (due > 0 && !$("cdd").value) $("cdd").value = iso(addD(today(), 7));
    $("cdue").innerHTML = due > 0 ? `<b style="color:var(--bad)">Balance due ${inr(due)}</b> – it will show in Pending payments` : "Less than the total? The rest goes to <b>Pending payments</b>."; };
  ["cm", "cp", "cd"].forEach(i => $(i).addEventListener("input", upd));
  $("cfin").addEventListener("input", () => { const p = plan($("cp").value), v = $("cfin").value.replace(/\D/g, ""); if (v === "") return; $("cd").value = Math.max(0, p.price - Math.min(p.price, +v)); upd(); }); $("cpd").addEventListener("input", () => { $("cpd").dataset.touched = 1; upd(); }); $("ctr").addEventListener("input", () => { $("ctr").dataset.touched = 1; });
  $("csh").onchange = e => shrink(e.target.files[0]).then(d => { el._shot = d; toast("Screenshot attached"); });
  $("cmode").onchange = () => $("shw").hidden = $("cmode").value === "Cash"; $("cf").addEventListener("input", () => { $("cf").dataset.touched = 1; upd(); });
  const pick = id => { if (id && [...$("cp").options].some(o => o.value === id)) $("cp").value = id; };   // only plans still on sale; otherwise the first plan stays selected
  if (memberId) { const m = S.members.find(x => x.id === memberId); if (m && m.plan) pick(m.plan); }
  if (planId) pick(planId);
  upd();
  $("csave").onclick = async () => { const m = S.members.find(x => x.id === $("cm").value), p = plan($("cp").value), d = Math.max(0, Math.min(p.price, +$("cd").value || 0));
    if (!m) return toast("Choose a member");
    const paid = Math.round(+$("cpd").value), total = p.price - d; if (!(paid >= 0) || paid > total) return toast("Paying now must be between ₹0 and " + inr(total));
    if (d && !$("cr").value.trim()) return toast("Write the reason for the discount");
    if (d > lim && !canPrice()) { const pin = $("cop").value; let ok = false;
      if (API) { try { ok = (await api("verifyOwnerPin", { pin })).ok; } catch (e) { return toast("No internet: can't check the owner PIN"); } } else ok = pin === S.settings.ownerPin;
      if (!ok) return toast("Owner PIN needed for this discount"); }
    const pay = { id: uid("p"), no: nextNo(), date: TODAY, memberId: m.id, planId: p.id, from: $("cf").value, to: $("ct").value, list: p.price, discount: d, discReason: $("cr").value.trim(), amount: paid, due: total - paid || undefined, dueBy: total - paid > 0 ? $("cdd").value || undefined : undefined,
      mode: $("cmode").value, by: U.staffId, note: $("cn").value.trim(), shot: el._shot || "", void: false, trainer: p.pt ? ($("ctr").value || m.trainer) : undefined, ts: Date.now() };
    if (p.pt && pay.trainer) m.trainer = pay.trainer;
    if (p.upgrade && el._up) { pay.upgradeOf = el._up.id; pay.upgradeTo = p.upgrade.to; pay.from = el._up.from; pay.to = $("ct").value; }
    S.payments.push(pay);
    if (pay.upgradeTo) { m.end = pay.to; m.plan = pay.upgradeTo; }
    else if (!p.pt) { if (!m.start || D(pay.from) <= D(m.end || TODAY) || statusOf(m).k === "expired") m.start = m.start && statusOf(m).k !== "expired" ? m.start : pay.from; m.end = pay.to; m.plan = p.id; }
    log("Fee collected", `${pay.no} · ${m.name} · ${inr(pay.amount)} ${pay.mode}${d ? ` · discount ${inr(d)} (${pay.discReason})` : ""}${pay.due ? ` · balance due ${inr(pay.due)}` : ""}`);
    save(); el.remove(); receiptSheet(pay.id, true); if (view !== "check") shell(); };
}
function shrink(file){ return new Promise(res => { if (!file) return res(""); const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); let q = .7, d = c.toDataURL("image/jpeg", q); while (d.length > 44000 && q > .2) { q -= .1; d = c.toDataURL("image/jpeg", q); } if (d.length > 44000) { const c2 = document.createElement("canvas"); c2.width = c.width / 2; c2.height = c.height / 2; c2.getContext("2d").drawImage(c, 0, 0, c2.width, c2.height); d = c2.toDataURL("image/jpeg", .5); } res(d); }; im.src = r.result; }; r.readAsDataURL(file); }); }
function receiptText(p){ const m = member(p.memberId);
  const what = p.kind === "pos" ? `Items: ${(p.items || []).map(i => `${i.name} × ${i.qty}`).join(", ")}` : p.kind === "due" ? `For: balance of receipt ${(S.payments.find(x => x.id === p.dueFor) || {}).no || ""}` : `Plan: ${plan(p.planId).name}\nValid: ${fmt(p.from)} to ${fmt(p.to)}${planLines(benefitPlan(p)).length ? `\nIncludes: ${planLines(benefitPlan(p)).join(", ")}` : ""}`;
  return `*Rhino's Gym: payment receipt*\nReceipt: ${p.no}\nDate: ${fmt(p.date)}\n${p.memberId ? `Member: ${m.name} (${m.code || ""})` : `Customer: ${p.walkin || "Walk-in"}`}\n${what}\nAmount paid: ${inr(p.amount)} (${p.mode})${p.discount ? `\nDiscount: ${inr(p.discount)}` : ""}${p.due ? `\nBalance due: ${inr(dueLeft(p))}` : ""}\nReceived by: ${staffName(p.by)}\n\nIf this does not match what you paid, please call the owner: ${S.gym.phone}`; }
/* ---------- printed bill (A4 and small receipt printer) ---------- */
const GYMD = { legal: "M/s Baba Deep Singh Ji Enterprise", address: "4th Floor, SCO 54-55, Divine Plaza, D-Block, Ranjit Avenue, Amritsar, Punjab", gstin: "03CXWPK7003A1ZR",
  phone: "+91 75288 18080", phone2: "+91 98887 34269", email: "rhinosgym05@gmail.com", web: "rhinosgym.in/amritsar-punjab",
  terms: ["Membership is non-refundable. It can be transferred to a blood relative only.", "The gym is not responsible for your belongings.",
    "Freezing: 30 days on yearly, 15 days on 6-month and 7 days on 3-month plans. No freezing on personal training packages.", "Verbal promises are not valid. Only what is written on this bill counts.",
    "The gym can cancel or suspend any membership for any reason.", "No receipt, no membership. All amounts include GST."] };
const gymInfo = () => { const g = S.gym || {}; return { name: g.name || "Rhino's Gym", legal: g.legal || GYMD.legal, address: g.billAddress || GYMD.address, gstin: g.gstin || GYMD.gstin, phone: g.billPhone || GYMD.phone, phone2: g.phone2 || GYMD.phone2, email: g.email || GYMD.email, web: g.web || GYMD.web, terms: (g.terms && g.terms.length ? g.terms : GYMD.terms) }; };
function inWords(n){ n = Math.round(Math.abs(+n || 0)); if (!n) return "Zero";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"], t = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = x => x < 20 ? a[x] : t[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""), three = x => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") + (x % 100 ? two(x % 100) : "");
  const parts = []; const cr = Math.floor(n / 1e7), la = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1e3) % 100, rest = n % 1000;
  if (cr) parts.push(three(cr) + " Crore"); if (la) parts.push(two(la) + " Lakh"); if (th) parts.push(two(th) + " Thousand"); if (rest) parts.push(three(rest)); return parts.join(" "); }
async function printReceipt(p){
  const w = window.open("", "_blank"); if (!w) return toast("Allow pop-ups to print");
  const m = member(p.memberId), G = gymInfo(), pos = p.kind === "pos", due = p.kind === "due", mem = !pos && !due;
  const list = +p.list || (+p.amount + (+p.discount || 0) + (+p.due || 0)), disc = +p.discount || 0, other = +p.other || 0, total = list + other - disc;
  const later = S.payments.filter(x => !x.void && x.kind === "due" && x.dueFor === p.id), left = dueLeft(p);
  const status = p.void ? ["CANCELLED", "#b42318", "#fde8e6"] : left > 0 ? ["PART PAID", "#9a6700", "#ffefc2"] : ["PAID", "#067647", "#d1fadf"];
  const days = mem && p.from && p.to ? daysBetween(p.from, p.to) + 1 : 0;
  const qrOf = (txt, cs) => { try { const q = qrcode(0, "M"); q.addData(txt); q.make(); return q.createSvgTag({ cellSize: cs, margin: 0, scalable: true }); } catch (e) { return ""; } };
  try { await loadQR(); } catch (e) {}
  const qrRev = qrOf(new URL("../review.html", location.href).href, 3), qrMem = p.memberId && m.code ? qrOf(String(m.code), 3) : "";
  const PL = mem ? plan(p.planId).name : "", inc = mem ? planLines(benefitPlan(p)) : [];
  const rows = pos ? (p.items || []).map(i => `<tr><td>${esc(i.name)}</td><td class="c">${i.qty} × ${inr(i.price)}</td><td class="r">${inr(i.qty * i.price)}</td></tr>`).join("")
    : due ? `<tr><td>Balance payment for bill <b>${esc((S.payments.find(x => x.id === p.dueFor) || {}).no || "")}</b></td><td class="c">—</td><td class="r">${inr(p.amount)}</td></tr>`
    : `<tr><td><b>${esc(PL)}</b>${inc.length ? `<div class="inc">Includes: ${inc.map(esc).join(" · ")}</div>` : ""}</td><td class="c">${fmt(p.from)} → ${fmt(p.to)}</td><td class="r">${inr(list)}</td></tr>`;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bill ${esc(p.no)} · ${esc(m.name || p.walkin || "")}</title><base href="${location.href}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--n:#08243a;--n2:#0d3c5c;--t:#1f8fae;--ice:#7fdcf2;--ink:#0c1620;--soft:#5a6875;--line:#e1e8ee;--bg:#f3f7fa}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#cfd9e1;font-family:Inter,Arial,sans-serif;color:var(--ink);font-size:12.3px}
.bar{position:sticky;top:0;z-index:9;display:flex;gap:8px;justify-content:center;padding:10px;background:#08131c}.bar button{border:0;border-radius:10px;padding:10px 16px;font:600 14px Inter,Arial;cursor:pointer;background:#fff}.bar button.on{background:#f2a93b}
.D{font-family:"Bebas Neue",Impact,"Arial Narrow",sans-serif;font-weight:400;letter-spacing:.04em}
.pg{width:210mm;min-height:297mm;margin:14px auto;background:#fff;position:relative;overflow:hidden;box-shadow:0 14px 50px rgba(0,0,0,.25);display:flex;flex-direction:column}
.wm{position:absolute;left:50%;top:56%;width:150mm;transform:translate(-50%,-50%);opacity:.045;pointer-events:none;z-index:0}
.pg>*:not(.wm){position:relative;z-index:1}
/* header in the gym's poster style */
.hd{position:relative;overflow:hidden;color:#fff;padding:24px 30px 26px;background:radial-gradient(120% 140% at 85% -20%,#2aa6c8 0%,rgba(42,166,200,0) 55%),linear-gradient(120deg,#062033 0%,#0b3a58 45%,#11618a 100%)}
.hd svg.waves{position:absolute;inset:0;width:100%;height:100%;opacity:.9}
.hd .in{position:relative;display:flex;justify-content:space-between;align-items:center;gap:20px}
.brand{display:flex;align-items:center;gap:18px}.logo{width:112px;height:112px;border-radius:26px;background:#fff;padding:8px;box-shadow:0 0 0 4px rgba(127,220,242,.35),0 14px 34px rgba(0,0,0,.35)}.logo img{width:100%;height:100%;object-fit:contain}
.brand h2{margin:0;font-size:52px;line-height:.9;letter-spacing:.05em}.brand h2 span{color:var(--ice)}.brand small{display:block;margin-top:8px;font-size:10.5px;letter-spacing:.32em;color:#cdeff8;font-weight:600}
.brand em{display:inline-block;margin-top:8px;font-style:normal;font-size:10.5px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:3px 10px}
.ttl{text-align:right}.ttl .D{font-size:44px;line-height:.95}.ttl .no{font-size:15px;font-weight:700;margin-top:2px}.ttl .dt{font-size:12.5px;opacity:.85;margin-top:2px}
.st{display:inline-block;margin-top:9px;padding:5px 14px;border-radius:999px;font-weight:800;font-size:11.5px;letter-spacing:.14em;background:${status[2]};color:${status[1]}}
.stripe{height:6px;background:linear-gradient(90deg,var(--ice),var(--t) 40%,var(--n))}
.body{padding:20px 30px 8px;flex:1}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.box{border:1px solid var(--line);border-radius:16px;padding:13px 16px;background:rgba(243,247,250,.92)}.box h4{margin:0 0 6px;font-size:10px;letter-spacing:.2em;color:var(--t);text-transform:uppercase}.box .big{font-size:15.5px;font-weight:800}.box p{margin:2px 0;color:var(--soft);line-height:1.45}.box p b{color:var(--ink);font-weight:600}
/* member pass ticket */
.pass{margin-top:16px;display:grid;grid-template-columns:1fr 150px;border-radius:20px;overflow:hidden;color:#fff;background:radial-gradient(90% 160% at 0% 0%,#1f8fae 0%,rgba(31,143,174,0) 60%),linear-gradient(120deg,#0b3a58,#062033);position:relative;box-shadow:0 10px 26px rgba(8,36,58,.25)}
.pass:before,.pass:after{content:"";position:absolute;right:139px;width:22px;height:22px;border-radius:50%;background:#fff}.pass:before{top:-11px}.pass:after{bottom:-11px}
.pm{padding:16px 20px;display:flex;gap:16px;align-items:center}.pm img{width:64px;height:64px;opacity:.95;filter:drop-shadow(0 4px 10px rgba(0,0,0,.4))}
.pm .lab{font-size:10px;letter-spacing:.3em;color:var(--ice);font-weight:700}.pm .nm{font-size:30px;line-height:1;margin:3px 0 6px}.pm .row{display:flex;gap:18px;flex-wrap:wrap;font-size:11.5px;color:#d6eef6}.pm .row b{display:block;color:#fff;font-size:13.5px;font-weight:700;margin-top:1px}
.stub{border-left:2px dashed rgba(255,255,255,.35);padding:12px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:9.5px;color:#cdeff8}
.stub .q{background:#fff;padding:6px;border-radius:10px}.stub .q svg{width:84px;height:84px;display:block}.stub b{font-size:22px;color:#fff;line-height:1}
table{width:100%;border-collapse:collapse;margin-top:16px}th{color:var(--soft);font-size:10px;letter-spacing:.18em;text-transform:uppercase;padding:0 4px 8px;text-align:left;border-bottom:2px solid var(--ink)}th:last-child{text-align:right}
td{padding:12px 4px;border-bottom:1px solid var(--line);vertical-align:top}.c{text-align:center;color:var(--soft)}.r{text-align:right;white-space:nowrap;font-weight:700}.inc{font-size:11px;color:var(--soft);margin-top:3px;font-weight:400}
.sum{display:grid;grid-template-columns:1fr 300px;gap:20px;margin-top:14px;align-items:start}
.words{border-left:4px solid var(--ice);padding:4px 0 4px 12px;color:var(--soft);line-height:1.55}.words b{color:var(--ink)}.hist{margin-top:8px;font-size:11px}
.tot div{display:flex;justify-content:space-between;padding:6px 2px;border-bottom:1px dashed var(--line)}.neg{color:#067647}
.grand{border:0!important;margin-top:8px;padding:12px 16px!important;border-radius:14px;color:#fff;background:linear-gradient(120deg,#0b3a58,#1f8fae);align-items:center}.grand span{font-size:12px;letter-spacing:.12em;font-weight:700;opacity:.9}.grand .D{font-size:34px;opacity:1;letter-spacing:.03em}
.dueb{border:0!important;margin-top:7px;padding:9px 16px!important;border-radius:12px;background:#fff4d6;color:#8a5a00;font-weight:700}
.foot{display:grid;grid-template-columns:1fr auto;gap:20px;padding:14px 30px 6px;align-items:end}
.terms h4{margin:0 0 6px;font-size:10px;letter-spacing:.2em;color:var(--t);text-transform:uppercase}.terms ol{margin:0;padding-left:16px;color:var(--soft);font-size:10.6px;line-height:1.55}
.rev{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:9px 12px;background:#fff;font-size:10.5px;color:var(--soft);max-width:210px}.rev svg{width:70px;height:70px;flex:none}.rev b{display:block;color:var(--ink);font-size:12px}.rev .s{color:#f2a93b;letter-spacing:2px;font-size:12px}
.sign{display:grid;grid-template-columns:1fr 1fr;gap:50px;padding:24px 30px 10px}.sign div{border-top:1.5px solid #8b98a5;padding-top:6px;font-size:10.8px;color:var(--soft);text-align:center}
.bot{position:relative;overflow:hidden;color:#cdeff8;text-align:center;padding:12px 20px;font-size:11px;background:linear-gradient(120deg,#062033,#0b3a58 60%,#11618a)}.bot b{color:#fff}
.void{position:absolute;top:46%;left:50%;transform:translate(-50%,-50%) rotate(-18deg);font-size:96px;color:rgba(180,35,24,.18);border:9px solid rgba(180,35,24,.18);padding:4px 34px;border-radius:20px;pointer-events:none;z-index:5!important}
/* small receipt printer (80 mm) */
body.sm .pg{width:78mm;min-height:0}body.sm .hd{padding:16px 12px}body.sm .hd .in{flex-direction:column;text-align:center}body.sm .brand{flex-direction:column;gap:8px}body.sm .logo{width:84px;height:84px;border-radius:20px}body.sm .brand h2{font-size:38px}body.sm .ttl{text-align:center}body.sm .ttl .D{font-size:32px}
body.sm .body{padding:12px 10px}body.sm .two,body.sm .sum,body.sm .foot{grid-template-columns:1fr}body.sm .pass{grid-template-columns:1fr}body.sm .pass:before,body.sm .pass:after{display:none}body.sm .stub{border-left:0;border-top:2px dashed rgba(255,255,255,.35)}
body.sm .pm{flex-direction:column;text-align:center;padding:14px 10px}body.sm .pm .row{justify-content:center}body.sm .foot{padding:10px}body.sm .rev{max-width:none}body.sm .sign{padding:18px 10px 6px;gap:14px}body.sm table.mb th:nth-child(2),body.sm table.mb td.c{display:none}body.sm .void{font-size:44px}body.sm .bar{position:static}body.sm .wm{width:70mm}
body:not(.sm) .hd{padding:18px 28px 18px}body:not(.sm) .logo{width:100px;height:100px}body:not(.sm) .body{padding:16px 28px 4px}.pass{margin-top:12px!important}table{margin-top:12px!important}td{padding:9px 4px!important}.sum{margin-top:10px!important}body:not(.sm) .foot{padding:10px 28px 2px}body:not(.sm) .sign{padding:20px 28px 8px}.bot{padding:9px 20px!important}
@media print{body{background:#fff}.bar{display:none}.pg{margin:0;box-shadow:none;min-height:294mm}body.sm .pg{min-height:0}@page{margin:0}}
</style></head><body>
<div class="bar"><button id="bA" class="on" onclick="document.body.classList.remove('sm');this.classList.add('on');bS.classList.remove('on')">A4 bill</button><button id="bS" onclick="document.body.classList.add('sm');this.classList.add('on');bA.classList.remove('on')">Small printer</button><button onclick="print()">🖨 Print</button></div>
<div class="pg"><img class="wm" src="../img/logo.png" alt="">${p.void ? '<div class="void D">CANCELLED</div>' : ""}
<div class="hd"><svg class="waves" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g1" x1="0" x2="1"><stop offset="0" stop-color="#7fdcf2" stop-opacity="0"/><stop offset=".5" stop-color="#bff1fb" stop-opacity=".9"/><stop offset="1" stop-color="#7fdcf2" stop-opacity="0"/></linearGradient></defs>
<path d="M0 150 C 160 100, 300 190, 460 130 S 700 80, 800 120" stroke="url(#g1)" stroke-width="3" fill="none"/><path d="M0 165 C 180 125, 320 200, 480 150 S 690 105, 800 140" stroke="url(#g1)" stroke-width="1.2" fill="none" opacity=".7"/>
<path d="M0 60 C 200 20, 380 100, 560 50 S 760 20, 800 40" stroke="url(#g1)" stroke-width="1.6" fill="none" opacity=".45"/><line x1="96" y1="0" x2="104" y2="200" stroke="#bff1fb" stroke-opacity=".18"/><line x1="700" y1="0" x2="694" y2="200" stroke="#bff1fb" stroke-opacity=".18"/></svg>
<div class="in"><div class="brand"><div class="logo"><img src="../img/logo.png" alt="Rhino's Gym"></div><div><h2 class="D">RHINO'S <span>GYM</span></h2><small>STRENGTH · MUSCLE · TRANSFORMATION</small><em>★ D-Block, Ranjit Avenue, Amritsar</em></div></div>
<div class="ttl"><div class="D">${pos ? "SALE RECEIPT" : "INVOICE"}</div><div class="no">No. ${esc(p.no)}</div><div class="dt">${fmt(p.date)}</div><span class="st">${status[0]}</span></div></div></div>
<div class="stripe"></div>
<div class="body"><div class="two">
<div class="box"><h4>From</h4><div class="big">${esc(G.legal)}</div><p>${esc(G.address)}</p><p><b>GSTIN</b> ${esc(G.gstin)}</p><p>📞 ${esc(G.phone)}${G.phone2 ? " · " + esc(G.phone2) : ""}</p><p>✉ ${esc(G.email)}</p><p>🌐 ${esc(G.web)}</p></div>
<div class="box"><h4>Billed to</h4><div class="big">${esc(p.memberId ? m.name : p.walkin || "Walk-in customer")}</div>${p.memberId ? `<p><b>Member ID</b> ${esc(m.code || "")}</p><p><b>Phone</b> ${esc(m.phone || "")}</p>${m.address ? `<p><b>Address</b> ${esc(m.address)}</p>` : ""}` : ""}<p><b>Billed by</b> ${esc(staffName(p.by))}</p><p><b>Payment</b> ${esc(p.mode)}</p></div></div>
${mem && p.memberId ? `<div class="pass"><div class="pm"><img src="../img/logo.png" alt=""><div><div class="lab">MEMBER PASS</div><div class="nm D">${esc(m.name)}</div><div class="row"><span>Plan<b>${esc(PL)}</b></span><span>Valid from<b>${fmt(p.from)}</b></span><span>Valid till<b>${fmt(p.to)}</b></span><span>Duration<b>${days} days</b></span></div></div></div>
<div class="stub">${qrMem ? `<div class="q">${qrMem}</div>` : ""}<span>MEMBER ID</span><b class="D">${esc(m.code || "")}</b><span>Scan at the desk to check in</span></div></div>` : ""}
<table class="${pos ? "" : "mb"}"><thead><tr><th>${pos ? "Item" : "Description"}</th><th class="c">${pos ? "Qty × rate" : due ? "" : "Period"}</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sum"><div class="words">Amount paid in words<br><b>Rupees ${inWords(p.amount)} Only</b>${p.note && !/^Imported/.test(p.note) ? `<br>Note: ${esc(p.note)}` : ""}
${later.length ? `<div class="hist">Balance received: ${later.map(x => `${fmt(x.date)} · ${inr(x.amount)} (${esc(x.mode)}, ${esc(x.no)})`).join(" · ")}</div>` : ""}</div>
<div class="tot">${pos || due ? "" : `<div><span>Package fees</span><b>${inr(list)}</b></div>${other ? `<div><span>Other charges</span><b>${inr(other)}</b></div>` : ""}${disc ? `<div><span>Discount${p.discReason ? ` <small>(${esc(p.discReason)})</small>` : ""}</span><b class="neg">− ${inr(disc)}</b></div>` : ""}<div><span>Total (incl. GST)</span><b>${inr(total)}</b></div>`}
<div class="grand"><span>PAID · ${esc(String(p.mode).toUpperCase())}</span><span class="D">${inr(p.amount)}</span></div>${left > 0 && !p.void ? `<div class="dueb"><span>Balance due</span><span>${inr(left)}${p.dueBy ? ` · by ${fmt(p.dueBy)}` : ""}</span></div>` : ""}</div></div></div>
<div class="foot"><div class="terms"><h4>Terms & conditions</h4><ol>${G.terms.map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>${qrRev ? `<div class="rev">${qrRev}<div><span class="s">★★★★★</span><b>Enjoying Rhino's?</b>Scan & rate us on Google</div></div>` : ""}</div>
<div class="sign"><div>Member's signature</div><div>For ${esc(G.legal)} · Authorised signatory</div></div>
<div class="bot">Train hard. Stay strong. 💪 &nbsp;·&nbsp; <b>Thank you for choosing Rhino's Gym</b> &nbsp;·&nbsp; Computer-generated bill</div></div>
<script>onload=()=>{(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(()=>print(),300))}<\/script></body></html>`;
  w.document.open(); w.document.write(doc); w.document.close();
  log("Receipt printed", `${p.no} · ${m.name || p.walkin || ""}`); save(); }
function receiptSheet(id, fresh){
  const p = S.payments.find(x => x.id === id); if (!p) return; const m = member(p.memberId);
  const el = sheet(`<h2>${fresh ? "Payment saved ✓" : "Receipt"}<button class="x" data-x>✕</button></h2>
    <div class="receipt">${p.void ? '<span class="stamp">CANCELLED</span>' : ""}<div class="rn">${esc(p.no)} · ${fmt(p.date)}</div><div class="amt num">${inr(p.amount)}</div><div>${p.memberId ? `${esc(m.name)} <span style="color:var(--faint)">· ${esc(m.code || "")}</span>` : esc(p.walkin || "Walk-in customer")}</div>
      <dl>${p.kind === "pos" ? `<dt>Items</dt><dd>${(p.items || []).map(i => `${esc(i.name)} × ${i.qty} = ${inr(i.qty * i.price)}`).join("<br>")}</dd>` : p.kind === "due" ? `<dt>For</dt><dd>Balance of ${esc((S.payments.find(x => x.id === p.dueFor) || {}).no || "")}</dd>` : `<dt>Plan</dt><dd>${esc(plan(p.planId).name)}</dd><dt>Valid</dt><dd>${fmt(p.from)} → ${fmt(p.to)}</dd>${planLines(benefitPlan(p)).length ? `<dt>Includes</dt><dd>${planLines(benefitPlan(p)).map(esc).join("<br>")}</dd>` : ""}`}${p.due ? `<dt>Balance due</dt><dd style="color:var(--bad);font-weight:600">${inr(dueLeft(p))} of ${inr(p.due)}</dd>` : ""}<dt>Mode</dt><dd>${esc(p.mode)}</dd>${p.discount ? `<dt>Discount</dt><dd>${inr(p.discount)} · ${esc(p.discReason)}</dd>` : ""}<dt>Received by</dt><dd>${esc(staffName(p.by))}</dd>${p.note ? `<dt>Note</dt><dd>${esc(p.note)}</dd>` : ""}${p.shot ? `<dt>Screenshot</dt><dd><a href="${p.shot}" target="_blank"><img src="${p.shot}" alt="Payment screenshot" style="max-width:120px;border-radius:8px;border:1px solid var(--hair)"></a></dd>` : ""}
      ${p.void ? `<dt>Cancelled by</dt><dd>${esc(staffName(p.voidBy))}</dd><dt>Reason</dt><dd>${esc(p.voidReason)}</dd>` : ""}</dl></div>
    ${fresh ? `<p style="margin-top:14px;font-size:13px;color:var(--soft)">Send the receipt to the member now. It has the owner's number, so the member can check that the payment reached the gym.</p>` : ""}
    <div class="foot-acts"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(m.phone, receiptText(p))}">${ic("wa")}Send to member</a><button class="btn ghost" id="rpr">${ic("print")}Print</button>${!p.void ? `<button class="btn ghost" id="rv">Cancel receipt</button>` : ""}</div>`);
  $("rpr").onclick = () => printReceipt(p);
  const rv = $("rv"); if (rv) rv.onclick = () => { const why = prompt("Why are you cancelling this receipt? The owner will see this."); if (!why || !why.trim()) return;
    Object.assign(p, { void: true, voidReason: why.trim(), voidBy: U.staffId, voidAt: TODAY }); log("Receipt cancelled", `${p.no} · ${m.name} · ${inr(p.amount)} · “${why.trim()}”`); save(); el.remove(); toast("Receipt cancelled. The owner can see it."); shell(); };
}

/* ---------- PAYMENTS ---------- */
let pRange = "month", pMode = "all", pBy = "all", pQ = "", pLimit = 150;
function rangeOf(k){ const t = today();
  if (k === "today") return [TODAY, TODAY];
  if (k === "week") return [iso(addD(t, -6)), TODAY];
  if (k === "month") return [TODAY.slice(0, 8) + "01", TODAY];
  if (k === "last") { const a = addM(new Date(t.getFullYear(), t.getMonth(), 1), -1); return [iso(a), iso(new Date(t.getFullYear(), t.getMonth(), 0))]; }
  return ["2000-01-01", TODAY]; }
function payments(){
  const M = $("main"); const [a, b] = rangeOf(pRange);
  const list = S.payments.filter(p => inRange(p.date, a, b) && (pMode === "all" || p.mode === pMode) && (pBy === "all" || p.by === pBy) && (!pQ || (member(p.memberId).name + p.no).toLowerCase().includes(pQ.toLowerCase()))).sort((x, y) => y.date.localeCompare(x.date) || y.no.localeCompare(x.no));
  const ok = list.filter(p => !p.void), cash = sum(ok.filter(p => p.mode === "Cash"), p => p.amount);
  const closedToday = S.closings.find(c => c.date === TODAY);
  M.innerHTML = top("Fees & receipts", `Every payment gets a numbered receipt. Receipts can't be deleted, only cancelled with a reason.`,
    `<button class="btn ghost" id="close">${ic("cash")}${closedToday ? "Cash closed ✓" : "Close today's cash"}</button><button class="btn acc" id="pc">${ic("plus")}Collect fee</button>`) +
  `<div class="bar"><div class="chips" id="pr">${[["today", "Today"], ["week", "7 days"], ["month", "This month"], ["last", "Last month"], ["all", "All"]].map(([k, t]) => `<button data-r="${k}" class="${pRange === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <select id="pm" class="btn ghost sm"><option value="all">All modes</option>${["Cash", "UPI", "Card"].map(x => `<option ${pMode === x ? "selected" : ""}>${x}</option>`).join("")}</select>
    <select id="pb" class="btn ghost sm"><option value="all">Everyone</option>${["owner", ...S.staff.filter(s => ["Manager", "Front desk"].includes(s.role)).map(s => s.id)].map(x => `<option value="${x}" ${pBy === x ? "selected" : ""}>${esc(staffName(x))}</option>`).join("")}</select>
    <label class="search" style="min-width:180px">${ic("search")}<input id="pq" placeholder="Member or receipt no." value="${esc(pQ)}"></label></div>
  <div class="kpis"><div class="kpi dark"><span>Total</span><b class="num">${inr(sum(ok, p => p.amount))}</b><small>${ok.length} receipts</small></div><div class="kpi"><span>Cash</span><b class="num">${inr(cash)}</b></div><div class="kpi"><span>UPI + Card</span><b class="num">${inr(sum(ok, p => p.amount) - cash)}</b></div><div class="kpi ${list.length - ok.length ? "bad" : ""}"><span>Cancelled</span><b>${list.length - ok.length}</b><small>${inr(sum(list.filter(p => p.void), p => p.amount))}</small></div></div>
  <div class="card">${list.length ? `<div class="tw"><table><thead><tr><th>Receipt</th><th>Date</th><th>Member</th><th>Plan & period</th><th>Mode</th><th>By</th><th class="r">Amount</th></tr></thead><tbody>${list.slice(0, pLimit).map(p => `<tr class="click ${p.void ? "void" : ""}" data-p="${p.id}"><td>${esc(p.no)}</td><td>${fmtS(p.date)}</td><td>${esc(member(p.memberId).name)}</td><td>${esc(plan(p.planId).name)}<br><span style="font-size:12px;color:var(--faint)">${fmtS(p.from)} → ${fmtS(p.to)}</span></td><td>${esc(p.mode)}</td><td>${esc(staffName(p.by).split(" ")[0])}</td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount) + (p.discount ? `<br><span class="tag warn">−${inr(p.discount)}</span>` : "")}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">No receipts in this range</p>'}${list.length > pLimit ? `<button class="btn ghost more" id="pMore">Show more (${list.length - pLimit} left)</button>` : ""}</div>`;
  bindCommon(M); if ($("pMore")) $("pMore").onclick = () => { pLimit += 200; payments(); };
  $("pr").onclick = e => { const x = e.target.closest("button"); if (!x) return; pRange = x.dataset.r; pLimit = 150; payments(); };
  $("pm").onchange = e => { pMode = e.target.value; payments(); }; $("pb").onchange = e => { pBy = e.target.value; payments(); };
  $("pq").oninput = e => { pQ = e.target.value; clearTimeout(payments.t); payments.t = setTimeout(() => { payments(); const i = $("pq"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
  $("pc").onclick = () => collect(); $("close").onclick = () => cashClose();
}
function cashClose(){
  const cashIn = sum(S.payments.filter(p => p.date === TODAY && p.mode === "Cash" && !p.void), p => p.amount), cashOut = sum(S.expenses.filter(e => e.date === TODAY && e.mode === "Cash"), e => e.amount), exp = cashIn - cashOut;
  const done = S.closings.find(c => c.date === TODAY);
  const el = sheet(`<h2>Close today's cash<button class="x" data-x>✕</button></h2>
    <p style="margin-top:6px;color:var(--soft);font-size:13.5px">Count the cash in the drawer at the end of the day. Any difference goes straight to the owner.</p>
    <div class="sumbox"><div><span>Cash fees today</span><b>${inr(cashIn)}</b></div><div><span>Cash expenses today</span><b>− ${inr(cashOut)}</b></div><div class="big"><span>Should be in drawer</span><b>${inr(exp)}</b></div></div>
    ${done ? `<div class="status ${done.diff ? "bad" : "ok"}"><div><b>Already closed by ${esc(staffName(done.by))}</b><span>Counted ${inr(done.counted)} · difference ${inr(done.diff)}</span></div></div>` : `
    <label class="f">Cash counted (₹)<input id="cc" inputmode="numeric" placeholder="${exp}"></label>
    <label class="f">Note (if there's a difference)<input id="cnt"></label>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="csv">Close the day</button></div>`}`);
  if (!done) $("csv").onclick = () => { const c = +$("cc").value; if ($("cc").value === "") return toast("Enter the cash you counted"); const diff = c - exp;
    if (diff && !$("cnt").value.trim()) return toast("Write why there's a difference");
    S.closings.push({ id: uid("c"), date: TODAY, expected: exp, counted: c, diff, by: U.staffId, note: $("cnt").value.trim() }); log("Cash closed", `Expected ${inr(exp)}, counted ${inr(c)}, difference ${inr(diff)}`); save(); el.remove(); toast(diff ? "Saved. The owner will see the difference." : "Cash matches ✓"); shell(); };
}

/* ---------- CHECK-IN ---------- */
function check(){
  const M = $("main"); const tv = S.visits.filter(v => v.date === TODAY && v.kind !== "pt").sort((a, b) => b.time.localeCompare(a.time));
  M.innerHTML = top("Check-in", `${tv.length} visits today. Scan the member's QR card, or search their name.`, `<button class="btn ghost" id="camB">📷 Scan QR</button>` + (isOwner() ? "" : `<button class="btn acc" id="pc">${ic("plus")}Collect fee</button>`)) +
  `<div class="grid g2"><div class="card"><label class="search" style="height:52px">${ic("search")}<input id="cq" placeholder="Name, phone or member ID" autocomplete="off" style="font-size:16px"></label><div id="cres"></div><div id="cout"></div></div>
   <div class="card"><h3>Today <small>${tv.length} in</small></h3>${tv.length ? `<div class="tw"><table><tbody>${tv.map(v => { const m = member(v.memberId), s = statusOf(m); return `<tr class="click" data-m="${m.id}"><td><div class="person">${avatar(m.name)}<div><b>${esc(m.name)}</b><span>${esc(v.time)} · by ${esc(staffName(v.by).split(" ")[0])}</span></div></div></td><td class="r"><span class="tag ${s.c}">${s.k === "expired" ? "Not paid" : "OK"}</span></td></tr>`; }).join("")}</tbody></table></div>` : '<p class="empty">Nobody yet</p>'}</div></div>`;
  bindCommon(M); if ($("pc")) $("pc").onclick = () => collect();
  $("cq").oninput = e => { const q = e.target.value.trim().toLowerCase(); if (q.length < 2) { $("cres").innerHTML = ""; return; }
    const list = S.members.filter(m => (m.name + m.phone + m.code).toLowerCase().includes(q)).slice(0, 6);
    $("cres").innerHTML = list.map(m => { const s = statusOf(m); return `<div class="mrow" style="cursor:pointer;align-items:center" data-ci="${m.id}"><span class="person">${avatar(m.name)}<span><b style="color:var(--ink)">${esc(m.name)}</b><span>${esc(m.code)} · ${esc(m.phone)}</span></span></span><span class="tag ${s.c}">${s.t}</span></div>`; }).join("") || '<p class="empty">No member found</p>';
    $("cres").querySelectorAll("[data-ci]").forEach(r => r.onclick = () => doCheck(r.dataset.ci)); };
  // USB / Bluetooth QR scanners type the member ID and press Enter
  $("cq").onkeydown = e => { if (e.key !== "Enter") return; const m = findByScan(e.target.value); if (m) doCheck(m.id); else if (e.target.value.trim()) $("cout").innerHTML = `<div class="checkres" style="background:var(--badbg);color:var(--bad)">✕ No member with ID “${esc(e.target.value.trim())}”</div>`; e.target.value = ""; };
  $("camB").onclick = camScan;
  $("cq").focus();
}
function findByScan(v){ v = String(v || "").trim(); if (!v) return null; const m1 = v.match(/[?&]m=([^&]+)/); if (m1) v = decodeURIComponent(m1[1]);
  const up = v.toUpperCase(), dg = v.replace(/\D/g, "").slice(-10);
  return S.members.find(m => String(m.code || "").toUpperCase() === up) || (dg.length === 10 ? S.members.find(m => String(m.phone || "").replace(/\D/g, "").slice(-10) === dg) : null); }
async function camScan(){
  const el = sheet(`<h2>Scan member QR<button class="x" data-x>✕</button></h2><video id="camV" playsinline muted style="width:100%;border-radius:20px;background:#000;aspect-ratio:3/4;object-fit:cover"></video><p class="hint" id="camT">Point the camera at the member's QR card</p>`, "center");
  let stream, stop = false; const close = () => { stop = true; if (stream) stream.getTracks().forEach(t => t.stop()); };
  el.querySelector("[data-x]").addEventListener("click", close);
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); } catch (e) { $("camT").textContent = "Camera not allowed. Allow camera access, or use the search box."; return; }
  const v = $("camV"); v.srcObject = stream; await v.play();
  let detect;
  if ("BarcodeDetector" in window) { const bd = new BarcodeDetector({ formats: ["qr_code"] }); detect = async () => ((await bd.detect(v))[0] || {}).rawValue; }
  else { await new Promise((ok, no) => { if (window.jsQR) return ok(); const sc = document.createElement("script"); sc.src = "jsqr.js"; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }).catch(() => {});
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    detect = async () => { if (!window.jsQR || !v.videoWidth) return; c.width = v.videoWidth; c.height = v.videoHeight; x.drawImage(v, 0, 0); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r && r.data; }; }
  (async function loop(){ if (stop || !document.body.contains(el)) return close(); try { const val = await detect(); if (val) { const m = findByScan(val); if (m) { close(); el.remove(); doCheck(m.id); return; } $("camT").textContent = "Not a Rhino's member QR"; } } catch (e) {} setTimeout(loop, 250); })(); }
/* ---------- member QR cards (print) ---------- */
function loadQR(){ return window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "qrcode.js"; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); }
async function printCards(list){
  const w = window.open("", "_blank"); if (!w) { toast("Allow pop-ups to print cards"); return; }   // open first, so the browser allows it
  w.document.write("<p style='font-family:Arial;padding:20px'>Making cards…</p>");
  try { await loadQR(); } catch (e) { w.close(); toast("Could not make QR codes"); return; }
  const card = m => { const q = qrcode(0, "M"); q.addData(String(m.code)); q.make(); return `<div class="c"><div class="t"><img src="../img/logo.png"><div><b>RHINO'S GYM</b><span>Member card</span></div></div><div class="q">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><b class="n">${esc(m.name)}</b><span class="i">${esc(m.code)}</span><small>Show this at the desk to check in</small></div>`; };
  w.document.open(); w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Rhino's Gym member cards</title><base href="${location.href}"><style>@page{size:A4;margin:10mm}body{font-family:Arial,sans-serif;margin:0}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}.c{border:1px dashed #999;border-radius:4mm;padding:4mm;text-align:center;break-inside:avoid;height:82mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.t{display:flex;gap:2mm;align-items:center;text-align:left}.t img{width:10mm;height:10mm;border-radius:50%}.t b{display:block;font-size:11pt;letter-spacing:.05em}.t span{font-size:8pt;color:#666}.q{width:38mm;height:38mm}.q svg{width:100%;height:100%}.n{font-size:11pt}.i{font-size:13pt;font-weight:700;letter-spacing:.08em}small{font-size:7pt;color:#666}</style></head><body><div class="g">${list.map(card).join("")}</div><script>onload=()=>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close(); }
function doCheck(id){
  const m = member(id), s = statusOf(m), t = new Date();
  S.visits.push({ id: uid("v"), memberId: id, date: TODAY, time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`, by: U.staffId });
  log("Check-in", `${m.name}${s.k === "expired" ? " (membership expired)" : ""}`); save();
  check();
  $("cout").innerHTML = s.k === "expired" || s.k === "none" ? `<div class="checkres" style="background:var(--badbg);color:var(--bad)">✕ ${esc(m.name)}: fee not paid<br><span style="font-size:13px;font-weight:500;color:var(--soft)">Membership ended ${fmt(m.end)}. Collect the fee before training. The owner can see this visit.</span><br><button class="btn bad" id="cfee" style="margin-top:10px">Collect fee now</button></div>`
    : `<div class="checkres" style="background:var(--okbg);color:var(--ok)">✓ Welcome, ${esc(m.name.split(" ")[0])}!<br><span style="font-size:13px;font-weight:500;color:var(--soft)">${s.t}</span></div>`;
  if ($("cfee")) $("cfee").onclick = () => collect(id);
}

/* ---------- PENDING PAYMENTS (part payments) ---------- */
const dueLeft = p => !p || p.void || !p.due ? 0 : Math.max(0, p.due - sum(S.payments.filter(x => !x.void && x.kind === "due" && x.dueFor === p.id), x => x.amount));
function memberDues(){ const by = new Map();
  S.payments.forEach(p => { const left = dueLeft(p); if (!left) return; const o = by.get(p.memberId) || { m: member(p.memberId), left: 0, items: [] }; o.left += left; o.items.push(p); by.set(p.memberId, o); });
  return [...by.values()].sort((a, b) => b.left - a.left); }
function dues(){
  const M = $("main"), L = memberDues(), paidBack = S.payments.filter(p => !p.void && p.kind === "due" && p.date.slice(0, 7) === TODAY.slice(0, 7));
  M.innerHTML = top("Pending payments", "Members who paid part of the fee. Collect the balance and it is cleared here automatically.", "") +
  `<div class="kpis"><div class="kpi dark"><span>Total pending</span><b class="num">${inr(sum(L, x => x.left))}</b><small>${L.length} member${L.length === 1 ? "" : "s"}</small></div>
    <div class="kpi ok"><span>Balance collected this month</span><b class="num">${inr(sum(paidBack, p => p.amount))}</b><small>${paidBack.length} payments</small></div></div>
  <div class="card">${L.length ? `<div class="tw"><table><thead><tr><th>Member</th><th>For</th><th class="r">Pending</th><th></th></tr></thead><tbody>${L.map(x => `<tr><td><div class="person click" data-m="${x.m.id}">${avatar(x.m.name)}<div><b>${esc(x.m.name)}</b><span>${esc(x.m.code || "")} · ${esc(x.m.phone)}</span></div></div></td>
      <td>${x.items.map(p => `${esc(plan(p.planId).name)} <small style="color:var(--soft)">· ${esc(p.no)} · ${fmtS(p.date)}</small>`).join("<br>")}</td><td class="r num"><b style="color:var(--bad)">${inr(x.left)}</b></td>
      <td class="r" style="white-space:nowrap"><a class="btn ghost sm" target="_blank" rel="noopener" href="${waLink(x.m.phone, `Hi ${first(x.m.name)}, a gentle reminder from Rhino's Gym: ${inr(x.left)} of your fee is still pending. You can pay at the desk or by UPI. Thank you! 🙏`)}">${ic("wa")}Remind</a> <button class="btn acc sm" data-due="${x.m.id}">Collect</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">No pending payments ✓</p>'}</div>`;
  bindCommon(M); M.querySelectorAll("[data-m]").forEach(r => r.onclick = () => memberSheet(r.dataset.m));
  M.querySelectorAll("[data-due]").forEach(b => b.onclick = () => collectDue(b.dataset.due));
}
function collectDue(memberId){
  const x = memberDues().find(d => d.m.id === memberId); if (!x) return toast("Nothing pending");
  const el = sheet(`<h2>Collect balance<button class="x" data-x>✕</button></h2><p style="color:var(--soft);margin:-6px 0 10px">${esc(x.m.name)} · pending <b style="color:var(--bad)">${inr(x.left)}</b></p>
    <label class="f">Amount (₹)<input id="da" inputmode="numeric" value="${x.left}"></label><label class="f">Payment mode<select id="dm"><option>UPI</option><option>Cash</option><option>Card</option></select></label>
    <label class="f">Note (optional)<input id="dn" placeholder="e.g. UPI ref no."></label>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="dsave">Save & make receipt</button></div>`, "center");
  $("dsave").onclick = () => { let amt = Math.round(+$("da").value || 0); if (amt <= 0 || amt > x.left) return toast("Amount must be between ₹1 and " + inr(x.left));
    let firstId = null;
    x.items.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(p => { const left = dueLeft(p); if (!amt || !left) return; const part = Math.min(left, amt); amt -= part;
      const pay = { id: uid("p"), no: nextNo(), date: TODAY, kind: "due", dueFor: p.id, memberId: memberId, planId: "Balance payment", from: "", to: "", list: part, discount: 0, discReason: "", amount: part, mode: $("dm").value, by: U.staffId, note: $("dn").value.trim(), void: false, ts: Date.now() };
      S.payments.push(pay); firstId = firstId || pay.id; log("Balance collected", `${pay.no} · ${x.m.name} · ${inr(part)} ${pay.mode} (for ${p.no})`); });
    save(); el.remove(); if (firstId) receiptSheet(firstId, true); if (view === "dues") dues(); };
}
/* ---------- PERSONAL TRAINING (packages + sessions) ---------- */
const ptPlans = () => activePlans().filter(p => p.pt);
function ptActive(){ const out = [];
  S.members.forEach(m => { const ps = (ix().byMem.get(m.id) || []).filter(p => !p.void && plan(p.planId).pt && p.to && p.to >= TODAY).sort((a, b) => b.to.localeCompare(a.to)); const p = ps[0]; if (!p) return;
    const pl = plan(p.planId), used = S.visits.filter(v => v.kind === "pt" && v.memberId === m.id && v.date >= p.from && v.date <= p.to).length;
    out.push({ m, p, pl, used, total: pl.sessions || 0, trainer: p.trainer || m.trainer, doneToday: S.visits.some(v => v.kind === "pt" && v.memberId === m.id && v.date === TODAY) }); });
  return out.sort((a, b) => staffName(a.trainer).localeCompare(staffName(b.trainer)) || a.m.name.localeCompare(b.m.name)); }
let ptBy = "";
function pt(){
  const M = $("main"), all = ptActive(), L = all.filter(x => !ptBy || x.trainer === ptBy), trainers = S.staff.filter(x => x.role === "Trainer" && x.active !== false);
  const ending = all.filter(x => x.p.to <= iso(addD(today(), 7)) || (x.total && x.total - x.used <= 3));
  const ms = TODAY.slice(0, 7), ptMoney = sum(live().filter(p => p.date.slice(0, 7) === ms && plan(p.planId).pt), p => p.amount);
  M.innerHTML = top("Personal training", "PT clients, sessions left and trainer. Tap “Session done” after every PT class.", `<button class="btn acc" id="ptSell">${ic("plus")}Sell PT package</button>`) +
  `<div class="kpis"><div class="kpi dark"><span>Active PT clients</span><b>${all.length}</b><small>${trainers.length} trainers</small></div><div class="kpi"><span>Sessions done today</span><b>${S.visits.filter(v => v.kind === "pt" && v.date === TODAY).length}</b></div>
    <div class="kpi ${ending.length ? "warn" : ""}"><span>Ending soon</span><b>${ending.length}</b><small>≤ 7 days or ≤ 3 sessions left</small></div><div class="kpi"><span>PT money this month</span><b class="num">${inr(ptMoney)}</b></div></div>
  ${trainers.length ? `<div class="bar"><div class="chips" id="ptT"><button data-t="" class="${ptBy ? "" : "on"}">All trainers</button>${trainers.map(t => `<button data-t="${t.id}" class="${ptBy === t.id ? "on" : ""}">${esc(t.name.split(" ")[0])} <small>${all.filter(x => x.trainer === t.id).length}</small></button>`).join("")}</div></div>` : ""}
  <div class="card">${L.length ? `<div class="tw"><table><thead><tr><th>Client</th><th>Package</th><th>Sessions</th><th class="hide-m">Trainer</th><th></th></tr></thead><tbody>${L.map(x => { const left = x.total ? x.total - x.used : null;
      return `<tr><td><div class="person click" data-m="${x.m.id}">${avatar(x.m.name)}<div><b>${esc(x.m.name)}</b><span>${esc(x.m.code || "")} · till ${fmtS(x.p.to)}</span></div></div></td><td>${esc(x.pl.name)}</td>
      <td><b>${x.used}</b>${x.total ? ` / ${x.total}` : ""} ${left !== null ? `<span class="tag ${left <= 0 ? "bad" : left <= 3 ? "warn" : "ok"}">${left <= 0 ? "Finished" : left + " left"}</span>` : ""}</td><td class="hide-m">${esc(staffName(x.trainer))}</td>
      <td class="r">${x.doneToday ? '<span class="tag ok">Done today ✓</span>' : `<button class="btn acc sm" data-ses="${x.m.id}">✓ Session done</button>`}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="empty">No active PT clients${ptPlans().length ? "" : ". Add PT packages in Settings → Membership plans (+ PT package)."}</p>`}</div>
  <div class="card" style="margin-top:14px"><h3>PT packages <small>owner sets these in Settings</small></h3>${ptPlans().map(p => `<div class="mrow"><span>${esc(p.name)} · ${p.months} month${p.months > 1 ? "s" : ""}${p.sessions ? ` · ${p.sessions} sessions` : ""}</span><b class="num">${inr(p.price)}</b></div>`).join("") || '<p class="empty">No PT packages yet</p>'}</div>`;
  bindCommon(M); M.querySelectorAll("[data-m]").forEach(r => r.onclick = () => memberSheet(r.dataset.m));
  $("ptSell").onclick = () => { if (!ptPlans().length) return toast("Add a PT package in Settings first"); collect(null, ptPlans()[0].id); };
  M.querySelectorAll("#ptT [data-t]").forEach(b => b.onclick = () => { ptBy = b.dataset.t; pt(); });
  M.querySelectorAll("[data-ses]").forEach(b => b.onclick = () => { const x = all.find(y => y.m.id === b.dataset.ses); if (!x) return;
    if (x.total && x.used >= x.total && !confirm(`${x.m.name} has used all ${x.total} sessions. Mark one more anyway?`)) return;
    const t = new Date(); S.visits.push({ id: uid("v"), kind: "pt", memberId: x.m.id, trainer: x.trainer, date: TODAY, time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`, by: U.staffId });
    log("PT session", `${x.m.name} with ${staffName(x.trainer)} (${x.used + 1}${x.total ? "/" + x.total : ""})`); save(); toast("Session saved ✓"); pt(); });
}
/* ---------- SHOP / POS (protein, shakes, water…) ---------- */
/* Shop items: kept in settings (owner) and copied to the gym info, which every staff login receives. */
const products = () => { const a = S.settings.products, b = S.gym && S.gym.products; return (a && a.length ? a : b) || []; };
const soldOf = pr => sum(S.payments.filter(p => !p.void && p.kind === "pos" && (p.ts || 0) > (pr.stockAt || 0)), p => sum((p.items || []).filter(i => i.pid === pr.id), i => i.qty));
const stockLeft = pr => pr.stock == null || pr.stock === "" ? null : pr.stock - soldOf(pr);
let cart = {};
function shop(){
  const M = $("main"), P = products().filter(p => p.active !== false), today_ = live().filter(p => p.kind === "pos" && p.date === TODAY), ms = TODAY.slice(0, 7);
  const tot = Object.entries(cart).reduce((a, [id, q]) => a + q * ((P.find(p => p.id === id) || {}).price || 0), 0);
  M.innerHTML = top("Shop", "Sell protein, shakes, water and other items. Every sale gets a receipt and comes to the owner's phone.", isOwner() ? `<button class="btn ghost" id="prods">${ic("set")}Products & stock</button>` : "") +
  `<div class="kpis"><div class="kpi dark"><span>Shop sales today</span><b class="num">${inr(sum(today_, p => p.amount))}</b><small>${today_.length} bills</small></div><div class="kpi"><span>This month</span><b class="num">${inr(sum(live().filter(p => p.kind === "pos" && p.date.slice(0, 7) === ms), p => p.amount))}</b></div>
    <div class="kpi ${P.some(p => (stockLeft(p) ?? 99) <= 3) ? "warn" : ""}"><span>Low stock</span><b>${P.filter(p => (stockLeft(p) ?? 99) <= 3).length}</b><small>3 or fewer left</small></div></div>
  <div class="grid g2"><div class="card"><h3>Tap to add</h3>${P.length ? `<div class="tiles">${P.map(p => { const sl = stockLeft(p); return `<button class="tile" data-add="${p.id}" ${sl !== null && sl <= 0 ? "disabled style='opacity:.45'" : ""}><b>${esc(p.name)}</b><span class="num">${inr(p.price)}</span>${sl !== null ? `<small style="color:${sl <= 3 ? "var(--bad)" : "var(--soft)"}">${sl} left</small>` : ""}${cart[p.id] ? `<span class="badge">${cart[p.id]}</span>` : ""}</button>`; }).join("")}</div>` : `<p class="empty">${isOwner() ? "No products yet. Tap “Products & stock” to add them." : "The owner hasn't added products yet."}</p>`}</div>
    <div class="card"><h3>Bill <small>${Object.values(cart).reduce((a, b) => a + b, 0)} items</small></h3>${Object.keys(cart).length ? Object.entries(cart).map(([id, q]) => { const p = P.find(x => x.id === id) || { name: "?", price: 0 }; return `<div class="mrow"><span>${esc(p.name)} <button class="btn ghost sm" data-dec="${id}">−</button> ${q} <button class="btn ghost sm" data-add="${id}">+</button></span><b class="num">${inr(q * p.price)}</b></div>`; }).join("") +
      `<div class="sumbox" style="margin-top:10px"><div class="big"><span>Total</span><b>${inr(tot)}</b></div></div>
      <label class="f">Member (optional)<select id="sm"><option value="">Walk-in customer</option>${S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).sort((a, b) => a.name.localeCompare(b.name)).map(m => `<option value="${m.id}">${esc(m.name)} · ${esc(m.code)}</option>`).join("")}</select></label>
      <label class="f">Payment mode<select id="smode"><option>UPI</option><option>Cash</option><option>Card</option></select></label>
      <div class="foot-acts"><button class="btn ghost" id="sclr">Clear</button><button class="btn acc" id="ssell">Sell & make receipt</button></div>` : '<p class="empty">Tap products to add them to the bill</p>'}</div></div>
  <div class="card" style="margin-top:14px"><h3>Today's shop bills</h3>${today_.length ? today_.slice().reverse().map(p => `<div class="mrow click" data-r="${p.id}"><span>${esc(p.no)} · ${(p.items || []).map(i => `${esc(i.name)} × ${i.qty}`).join(", ")} <small style="color:var(--soft)">· ${p.memberId ? esc(member(p.memberId).name) : "Walk-in"} · ${esc(staffName(p.by))}</small></span><b class="num">${inr(p.amount)} ${esc(p.mode)}</b></div>`).join("") : '<p class="empty">No sales yet today</p>'}</div>`;
  bindCommon(M);
  M.querySelectorAll("[data-add]").forEach(b => b.onclick = () => { const p = P.find(x => x.id === b.dataset.add), sl = stockLeft(p); if (sl !== null && (cart[p.id] || 0) >= sl) return toast("Only " + sl + " left in stock"); cart[p.id] = (cart[p.id] || 0) + 1; shop(); });
  M.querySelectorAll("[data-dec]").forEach(b => b.onclick = () => { const id = b.dataset.dec; if (--cart[id] <= 0) delete cart[id]; shop(); });
  M.querySelectorAll("[data-r]").forEach(r => r.onclick = () => receiptSheet(r.dataset.r));
  if ($("sclr")) $("sclr").onclick = () => { cart = {}; shop(); };
  if ($("ssell")) $("ssell").onclick = () => { const items = Object.entries(cart).map(([pid, qty]) => { const p = P.find(x => x.id === pid); return { pid, name: p.name, qty, price: p.price }; }), amount = sum(items, i => i.qty * i.price);
    const pay = { id: uid("p"), no: nextNo(), date: TODAY, kind: "pos", memberId: $("sm").value || "", planId: "Shop: " + items.map(i => `${i.name} × ${i.qty}`).join(", "), items, from: "", to: "", list: amount, discount: 0, discReason: "", amount, mode: $("smode").value, by: U.staffId, note: "", void: false, ts: Date.now() };
    S.payments.push(pay); log("Shop sale", `${pay.no} · ${items.map(i => `${i.name} × ${i.qty}`).join(", ")} · ${inr(amount)} ${pay.mode}`); cart = {}; save(); receiptSheet(pay.id, true); shop(); };
  if ($("prods")) $("prods").onclick = productsSheet;
}
function productsSheet(){
  const L = (S.settings.products = S.settings.products || []);
  const el = sheet(`<h2>Products & stock<button class="x" data-x>✕</button></h2><p style="color:var(--soft);font-size:13.5px;margin:-4px 0 10px">Stock = how many you have right now. It goes down by itself with every sale.</p>
    <div class="tw"><table><thead><tr><th>Name</th><th class="r">Price ₹</th><th class="r">Stock now</th><th></th></tr></thead><tbody>${L.map((p, i) => p.active === false ? "" : `<tr><td><input data-n="${i}" value="${esc(p.name)}" style="border:0;font-weight:600;width:100%;background:none"></td><td class="r"><input data-p="${i}" value="${p.price}" inputmode="numeric" style="width:70px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px"></td><td class="r"><input data-s="${i}" value="${stockLeft(p) ?? ""}" placeholder="—" inputmode="numeric" style="width:60px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px"></td><td class="r"><button class="btn ghost sm" data-del="${i}">✕</button></td></tr>`).join("")}</tbody></table></div>
    <div class="acts" style="margin-top:10px"><button class="btn ghost sm" id="padd">${ic("plus")}Add product</button></div>
    <div class="foot-acts"><button class="btn ghost" data-x>Close</button><button class="btn acc" id="psave">Save</button></div>`, "center");
  const read = () => L.forEach((p, i) => { const n = el.querySelector(`[data-n="${i}"]`); if (!n) return; const st = el.querySelector(`[data-s="${i}"]`).value.trim(), now = stockLeft(p);
    p.name = n.value.trim() || p.name; p.price = Math.max(0, +el.querySelector(`[data-p="${i}"]`).value || 0);
    if (st === "") { p.stock = null; } else if (+st !== now) { p.stock = +st; p.stockAt = Date.now(); } });
  $("padd").onclick = () => { read(); L.push({ id: uid("pr"), name: "New item", price: 100, stock: null }); save(); el.remove(); productsSheet(); };
  el.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { read(); L[+b.dataset.del].active = false; save(); el.remove(); productsSheet(); });
  $("psave").onclick = () => { read(); S.gym = S.gym || {}; S.gym.products = JSON.parse(JSON.stringify(L)); log("Products changed", L.filter(p => p.active !== false).map(p => p.name).join(", ")); save(); el.remove(); toast("Saved ✓"); if (view === "shop") shop(); };
}

/* ---------- ENQUIRIES (walk-ins & calls → follow-ups → members) ---------- */
const ENQ_SRC = ["Walk-in", "Friend / reference", "Instagram", "Facebook ad", "Google", "Flex / banner", "Flyer", "Cold calling", "Campaign / offer", "Website", "Other"];
const ENQ_TAGS = ["Follow up again", "Successful follow-up", "Coming for trial", "Rate too high", "Will join later", "Wrong number", "Not interested", "Other"];
const ENQ_HEAT = { Hot: "bad", Warm: "warn", Cold: "" };
const enqList = () => S.enquiries || (S.enquiries = []);
const enqName = e => (e.first + " " + (e.last || "")).trim();
const enqMember = e => S.members.find(m => m.phone === e.phone && (m.joined || "") >= (e.date || ""));
const enqState = e => enqMember(e) ? "joined" : e.status === "lost" ? "lost" : "open";
const enqDue = () => enqList().filter(e => enqState(e) === "open" && e.next && e.next <= TODAY);
let eTab = "due", eQ = "", eHeat = "", eSrc = "", eBy = "";
function enq(){
  const M = $("main"), L = enqList(), ms = TODAY.slice(0, 7);
  const mon = L.filter(e => (e.date || "").slice(0, 7) === ms), monJoined = mon.filter(e => enqState(e) === "joined");
  const trials = L.filter(e => enqState(e) === "open" && e.trial && e.trial >= TODAY);
  const sets = { due: enqDue(), open: L.filter(e => enqState(e) === "open"), trial: trials, joined: L.filter(e => enqState(e) === "joined"), lost: L.filter(e => enqState(e) === "lost"), all: L };
  let list = sets[eTab] || L; const q = eQ.toLowerCase().trim();
  list = list.filter(e => (!q || (enqName(e) + e.phone).toLowerCase().includes(q)) && (!eHeat || e.heat === eHeat) && (!eSrc || e.source === eSrc) && (!eBy || e.by === eBy))
    .sort((a, b) => eTab === "due" || eTab === "open" ? (a.next || "9").localeCompare(b.next || "9") : eTab === "trial" ? a.trial.localeCompare(b.trial) : (b.date || "").localeCompare(a.date || ""));
  const srcs = [...new Set([...ENQ_SRC, ...L.map(e => e.source).filter(Boolean)])];
  const bySrc = {}; L.forEach(e => { const k = e.source || "—", o = bySrc[k] = bySrc[k] || [0, 0]; o[0]++; if (enqState(e) === "joined") o[1]++; });
  M.innerHTML = top("Enquiries", "People who asked about the gym. Call them on time and turn them into members.", `${isOwner() ? `<button class="btn ghost" id="eCsv">${ic("down")}Export</button>` : ""}<button class="btn acc" id="eNew">${ic("plus")}New enquiry</button>`) +
  `<div class="kpis"><div class="kpi dark"><span>Call today</span><b>${sets.due.length}</b><small>follow-ups due</small></div>
    <div class="kpi"><span>Enquiries this month</span><b>${mon.length}</b><small>${L.length} in total</small></div>
    <div class="kpi ok"><span>Joined this month</span><b>${monJoined.length}</b><small>${mon.length ? Math.round(monJoined.length / mon.length * 100) : 0}% became members</small></div>
    <div class="kpi"><span>Trials booked</span><b>${trials.length}</b><small>${trials[0] ? "next " + fmtS(trials[0].trial) : "none upcoming"}</small></div></div>
  <div class="bar"><div class="chips" id="eT">${[["due", "📞 Call today"], ["open", "All open"], ["trial", "Trials"], ["joined", "Joined ✓"], ["lost", "Not joining"], ["all", "All"]].map(([k, t]) => `<button data-t="${k}" class="${eTab === k ? "on" : ""}">${t} <small>${sets[k].length}</small></button>`).join("")}</div></div>
  <div class="bar" style="flex-wrap:wrap;gap:8px"><label class="search" style="flex:1;min-width:200px">${ic("search")}<input id="eQ" placeholder="Search name or phone" value="${esc(eQ)}"></label>
    <select id="eH" class="search" style="width:auto;padding:0 14px"><option value="">Hot / Warm / Cold</option>${Object.keys(ENQ_HEAT).map(h => `<option ${eHeat === h ? "selected" : ""}>${h}</option>`).join("")}</select>
    <select id="eS" class="search" style="width:auto;padding:0 14px"><option value="">All sources</option>${srcs.map(x => `<option ${eSrc === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
    <select id="eB" class="search" style="width:auto;padding:0 14px"><option value="">Attended by: all</option>${S.staff.filter(x => x.active !== false).map(x => `<option value="${x.id}" ${eBy === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}<option value="owner" ${eBy === "owner" ? "selected" : ""}>Owner</option></select></div>
  <div class="card">${list.length ? `<div class="tw"><table><thead><tr><th>Name</th><th>Interested in</th><th>Next call</th><th class="hide-m">Source</th><th class="hide-m">Attended by</th><th></th></tr></thead><tbody>${list.slice(0, 200).map(e => { const st = enqState(e), late = st === "open" && e.next && e.next < TODAY, last = (e.log || [])[e.log.length - 1];
      return `<tr class="click" data-e="${e.id}"><td><div class="person">${avatar(enqName(e))}<div><b>${esc(enqName(e))} ${e.heat ? `<span class="tag ${ENQ_HEAT[e.heat]}">${e.heat}</span>` : ""}</b><span>${esc(e.phone)}${last ? " · " + esc(last.text).slice(0, 40) : ""}</span></div></div></td>
        <td>${esc(e.wants || "—")}${e.trial ? `<br><small style="color:var(--soft)">Trial ${fmtS(e.trial)}</small>` : ""}</td>
        <td>${st === "joined" ? '<span class="tag ok">Joined</span>' : st === "lost" ? '<span class="tag">Not joining</span>' : e.next ? `<span class="tag ${late ? "bad" : e.next === TODAY ? "warn" : ""}">${late ? "Late · " : ""}${e.next === TODAY ? "Today" : fmtS(e.next)}${e.time ? " " + esc(e.time) : ""}</span>` : "—"}</td>
        <td class="hide-m">${esc(e.source || "—")}</td><td class="hide-m">${esc(staffName(e.by))}</td>
        <td class="r" style="white-space:nowrap"><a class="btn ghost sm" href="tel:${esc(e.phone)}" data-stop>📞</a> <button class="btn ghost sm" data-resp="${e.id}" data-stop>Response</button></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="empty">${eTab === "due" ? "Nobody to call today ✓" : "No enquiries here"}</p>`}</div>
  ${Object.keys(bySrc).length ? `<div class="card" style="margin-top:14px"><h3>Which source brings members <small>all time</small></h3><div class="bars">${Object.entries(bySrc).sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, j]]) => `<div class="row"><span>${esc(k)}</span><span class="t"><i style="width:${n ? j / n * 100 : 0}%"></i></span><b class="num">${j}/${n} joined</b></div>`).join("")}</div></div>` : ""}`;
  bindCommon(M);
  $("eNew").onclick = () => enqForm();
  if ($("eCsv")) $("eCsv").onclick = () => { const rows = [["Date", "Name", "Phone", "Gender", "Area", "Source", "Hot/Warm/Cold", "Interested in", "Trial", "Next call", "Attended by", "Status", "Last response"]].concat(L.map(e => [e.date, enqName(e), e.phone, e.gender, e.area, e.source, e.heat, e.wants, e.trial, e.next, staffName(e.by), enqState(e), ((e.log || []).slice(-1)[0] || {}).text || ""]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" })); a.download = `Rhinos-Gym-Enquiries-${TODAY}.csv`; a.click(); };
  M.querySelectorAll("#eT [data-t]").forEach(b => b.onclick = () => { eTab = b.dataset.t; enq(); });
  $("eQ").oninput = e => { eQ = e.target.value; clearTimeout(enq.t); enq.t = setTimeout(() => { enq(); const i = $("eQ"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
  $("eH").onchange = e => { eHeat = e.target.value; enq(); }; $("eS").onchange = e => { eSrc = e.target.value; enq(); }; $("eB").onchange = e => { eBy = e.target.value; enq(); };
  M.querySelectorAll("[data-stop]").forEach(b => b.addEventListener("click", ev => ev.stopPropagation()));
  M.querySelectorAll("[data-resp]").forEach(b => b.onclick = () => enqResponse(b.dataset.resp));
  M.querySelectorAll("[data-e]").forEach(r => r.onclick = () => enqSheet(r.dataset.e));
}
function enqForm(id){
  const e = id ? enqList().find(x => x.id === id) : null, tmr = iso(addD(today(), 1));
  const srcs = [...new Set([...ENQ_SRC, ...enqList().map(x => x.source).filter(Boolean)])], wants = [...activePlans().map(p => p.name), "Personal training", "Not decided"];
  const staffOpts = [...S.staff.filter(x => x.active !== false).map(x => [x.id, x.name]), ["owner", "Owner"]];
  const el = sheet(`<h2>${e ? "Edit enquiry" : "New enquiry"}<button class="x" data-x>✕</button></h2>
    <div class="two"><label class="f">First name *<input id="q1" value="${esc(e?.first || "")}" autocomplete="off"></label><label class="f">Last name<input id="q2" value="${esc(e?.last || "")}" autocomplete="off"></label></div>
    <div class="two"><label class="f">Phone *<input id="q3" inputmode="tel" value="${esc(e?.phone || "")}"></label><label class="f">Other phone<input id="q4" inputmode="tel" value="${esc(e?.alt || "")}"></label></div>
    <div id="qdup"></div>
    <div class="two"><label class="f">Gender *<select id="q5"><option value="M">Male</option><option value="F" ${e?.gender === "F" ? "selected" : ""}>Female</option></select></label><label class="f">Area / address<input id="q6" value="${esc(e?.area || "")}"></label></div>
    <div class="two"><label class="f">How did they hear about us? *<select id="q7">${srcs.map(x => `<option ${e?.source === x ? "selected" : ""}>${esc(x)}</option>`).join("")}<option value="__new">+ Add new source…</option></select></label>
      <label class="f">Hot / Warm / Cold *<select id="q8">${Object.keys(ENQ_HEAT).map(h => `<option ${(e?.heat || "Warm") === h ? "selected" : ""}>${h}</option>`).join("")}</select><small>Hot = will join soon · Cold = just asking</small></label></div>
    <label class="f" id="q7nw" hidden>New source name<input id="q7n" placeholder="e.g. 15 August offer"></label>
    <div class="two"><label class="f">Interested in *<select id="q9">${wants.map(w => `<option ${e?.wants === w ? "selected" : ""}>${esc(w)}</option>`).join("")}</select></label><label class="f">Trial date (optional)<input id="q10" type="date" value="${esc(e?.trial || "")}"></label></div>
    <div class="two"><label class="f">Next call date *<input id="q11" type="date" value="${esc(e?.next || tmr)}"></label><label class="f">Time (optional)<input id="q12" type="time" value="${esc(e?.time || "")}"></label></div>
    <div class="two"><label class="f">Attended by *<select id="q13">${staffOpts.map(([k, n]) => `<option value="${k}" ${(e?.by || U.staffId) === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label><label class="f">Email (optional)<input id="q14" type="email" value="${esc(e?.email || "")}"></label></div>
    ${e ? "" : `<label class="f">What did they say? (optional)<textarea id="q15" placeholder="e.g. Asked for 3-month price, will come with a friend"></textarea></label>`}
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="qsave">${e ? "Save" : "Save enquiry"}</button></div>`);
  $("q7").onchange = () => { $("q7nw").hidden = $("q7").value !== "__new"; if (!$("q7nw").hidden) $("q7n").focus(); };
  $("q3").oninput = () => { const ph = $("q3").value.replace(/\D/g, "").slice(-10); if (ph.length !== 10) return ($("qdup").innerHTML = "");
    const m = S.members.find(x => x.phone === ph), o = enqList().find(x => x.phone === ph && x.id !== id);
    $("qdup").innerHTML = m ? `<div class="al warn"><i>!</i><div><b>Already a member: ${esc(m.name)} (${esc(m.code)})</b><span>${esc(statusOf(m).t)}</span></div></div>` : o ? `<div class="al warn"><i>!</i><div><b>Already enquired on ${fmtS(o.date)}</b><span>${esc(enqName(o))} · ${esc(staffName(o.by))}. Open that one instead.</span></div></div>` : ""; };
  if (e) $("q3").oninput();
  $("qsave").onclick = () => { const first = $("q1").value.trim(), phone = $("q3").value.replace(/\D/g, "").slice(-10);
    let source = $("q7").value; if (source === "__new") source = $("q7n").value.trim();
    if (!first) return toast("Enter the first name"); if (phone.length !== 10) return toast("Enter a 10-digit phone number"); if (!source) return toast("Type the new source name"); if (!$("q11").value) return toast("Pick the next call date");
    const data = { first, last: $("q2").value.trim(), phone, alt: $("q4").value.replace(/\D/g, "").slice(-10), gender: $("q5").value, area: $("q6").value.trim(), source, heat: $("q8").value, wants: $("q9").value, trial: $("q10").value, next: $("q11").value, time: $("q12").value, by: $("q13").value, email: $("q14").value.trim() };
    if (e) { Object.assign(e, data); log("Enquiry edited", enqName(e)); }
    else { const n = { id: uid("q"), date: TODAY, ts: Date.now(), status: "open", log: [], ...data }; const t = $("q15").value.trim(); if (t) n.log.push({ ts: Date.now(), by: U.staffId, text: t, tag: "First visit" }); enqList().push(n); log("New enquiry", `${enqName(n)} · ${n.heat} · ${n.source}`); eTab = n.next <= TODAY ? "due" : "open"; }
    save(); el.remove(); toast(e ? "Saved" : "Enquiry saved ✓"); if (view === "enq") enq(); else go("enq"); };
}
function enqResponse(id){
  const e = enqList().find(x => x.id === id); if (!e) return;
  const trainers = S.staff.filter(x => x.role === "Trainer" && x.active !== false);
  const el = sheet(`<h2>Call response<button class="x" data-x>✕</button></h2><p style="color:var(--soft);margin:-6px 0 12px">${esc(enqName(e))} · <a href="tel:${esc(e.phone)}" style="color:var(--acc);font-weight:600">${esc(e.phone)}</a></p>
    <div class="chips" id="rt" style="flex-wrap:wrap">${ENQ_TAGS.map((t, i) => `<button data-tag="${t}" class="${i ? "" : "on"}">${t}</button>`).join("")}</div>
    <label class="f" style="margin-top:12px">What did they say? *<textarea id="r1" placeholder="e.g. Will come on Sunday with brother"></textarea></label>
    <div class="two"><label class="f">Next call date<input id="r2" type="date" value="${iso(addD(today(), 2))}"></label><label class="f">Time<input id="r3" type="time" value="${esc(e.time || "")}"></label></div>
    <div class="two"><label class="f">Hot / Warm / Cold<select id="r4">${Object.keys(ENQ_HEAT).map(h => `<option ${e.heat === h ? "selected" : ""}>${h}</option>`).join("")}</select></label><label class="f">Book a trial (optional)<input id="r5" type="date" value="${esc(e.trial || "")}"></label></div>
    ${trainers.length ? `<label class="f">Trial with trainer<select id="r6"><option value="">Any trainer</option>${trainers.map(t => `<option value="${t.id}" ${e.trialBy === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>` : ""}
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="rsave">Save response</button></div>`, "center");
  let tag = ENQ_TAGS[0];
  el.querySelectorAll("[data-tag]").forEach(b => b.onclick = () => { tag = b.dataset.tag; el.querySelectorAll("[data-tag]").forEach(x => x.classList.toggle("on", x === b));
    const closed = /Wrong number|Not interested/.test(tag); $("r2").disabled = closed; if (!$("r1").value.trim() || ENQ_TAGS.includes($("r1").value)) $("r1").value = tag === "Other" ? "" : tag; });
  $("rsave").onclick = () => { const text = $("r1").value.trim() || tag; const closed = /Wrong number|Not interested/.test(tag);
    if (!closed && !$("r2").value) return toast("Pick the next call date");
    (e.log = e.log || []).push({ ts: Date.now(), by: U.staffId, text, tag });
    Object.assign(e, { heat: $("r4").value, trial: $("r5").value, time: $("r3").value, ...(closed ? { status: "lost", next: "" } : { status: "open", next: $("r2").value }) });
    if ($("r6")) e.trialBy = $("r6").value;
    log("Enquiry follow-up", `${enqName(e)}: ${tag}`); save(); el.remove(); toast("Saved ✓"); if (view === "enq") enq(); };
}
function enqSheet(id){
  const e = enqList().find(x => x.id === id); if (!e) return; const st = enqState(e), m = enqMember(e);
  const el = sheet(`<h2><span class="person">${avatar(enqName(e))}<span>${esc(enqName(e))}<small style="display:block;font-size:12.5px;color:var(--faint);font-weight:500">${esc(e.phone)}${e.alt ? " · " + esc(e.alt) : ""}</small></span></span><button class="x" data-x>✕</button></h2>
    <div class="status ${st === "joined" ? "ok" : st === "lost" ? "" : ENQ_HEAT[e.heat] || "warn"}"><div><b>${st === "joined" ? `Joined ✓ ${esc(m.name)} (${esc(m.code)})` : st === "lost" ? "Not joining" : `${esc(e.heat || "")} enquiry · next call ${e.next ? fmt(e.next) : "—"}`}</b><span>Interested in ${esc(e.wants || "—")}${e.trial ? ` · trial ${fmt(e.trial)}` : ""}</span></div></div>
    <div class="card" style="margin-top:12px"><div class="mrow"><span>Enquiry date</span><b>${fmt(e.date)}</b></div><div class="mrow"><span>Source</span><b>${esc(e.source || "—")}</b></div><div class="mrow"><span>Attended by</span><b>${esc(staffName(e.by))}</b></div>
      ${e.gender ? `<div class="mrow"><span>Gender</span><b>${e.gender === "F" ? "Female" : "Male"}</b></div>` : ""}${e.area ? `<div class="mrow"><span>Area</span><b>${esc(e.area)}</b></div>` : ""}${e.email ? `<div class="mrow"><span>Email</span><b>${esc(e.email)}</b></div>` : ""}</div>
    <div class="card" style="margin-top:12px"><h3>Call history <small>${(e.log || []).length}</small></h3>${(e.log || []).slice().reverse().map(r => `<div class="al"><i>${r.tag === "First visit" ? "★" : "📞"}</i><div><b>${esc(r.text)}</b><span>${esc(r.tag || "")} · ${esc(staffName(r.by))}</span></div><small>${new Date(r.ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small></div>`).join("") || '<p class="empty">No calls yet</p>'}</div>
    <div class="foot-acts"><a class="btn ghost" href="tel:${esc(e.phone)}">📞 Call</a><a class="btn wa" target="_blank" rel="noopener" href="${waLink(e.phone, `Hi ${e.first}, thanks for visiting Rhino's Gym! 💪 Come for your free trial session any day this week. Any questions, just reply here.`)}">${ic("wa")}WhatsApp</a>
      <button class="btn ghost" id="qe">Edit</button>${st === "open" ? `<button class="btn ghost" id="qr">Response</button><button class="btn acc" id="qj">Join → member</button>` : ""}</div>`);
  $("qe").onclick = () => { el.remove(); enqForm(id); };
  if ($("qr")) $("qr").onclick = () => { el.remove(); enqResponse(id); };
  if ($("qj")) $("qj").onclick = () => { el.remove(); memberForm(null, { name: enqName(e), phone: e.phone, gender: e.gender, address: e.area, notes: `Enquiry ${fmt(e.date)} · ${e.source}` }); };
}

/* ---------- FOLLOW-UPS: birthdays, members who stopped coming, expired, renewals ---------- */
let fTab = "gone";
const apiKey = () => (/\/macros\/s\/([^/]+)\/exec/.exec(API) || [])[1] || "";
const pubLink = page => location.href.replace(/[^/]*([?#].*)?$/, "") + page + (API && !window.RGM_API && apiKey() ? "?k=" + apiKey() : "");
const formLink = () => pubLink("join.html");
const first = n => String(n).split(" ")[0];
let fLim = 60;
function follow(){
  fLim = 60;
  const M = $("main"), gone = notComing(), bd = birthdays(7), exp = S.members.filter(m => { const s = statusOf(m); return s.k === "expired" && s.left > -60; }).sort((a, b) => b.end.localeCompare(a.end)), ren = S.members.filter(m => statusOf(m).k === "expiring").sort((a, b) => a.end.localeCompare(b.end));
  const offers = S.offers && S.offers.length ? S.offers : ["Come back this week and get a special discount"];
  M.innerHTML = top("Follow-ups", "Bring members back, wish birthdays, remind renewals. One tap opens WhatsApp with the message ready.") +
  `<div class="bar"><div class="chips" id="ft">${[["gone", "Stopped coming", gone.length], ["bday", "Birthdays", bd.length], ["anniv", "Anniversaries", anniversaries(7).length], ["exp", "Expired", exp.length], ["ren", "Renewals due", ren.length]].map(([k, t, n]) => `<button data-f="${k}" class="${fTab === k ? "on" : ""}">${t} ${n}</button>`).join("")}</div>
    ${["gone", "exp", "anniv"].includes(fTab) ? `<select id="off" class="btn ghost sm" style="max-width:100%">${offers.map((o, i) => `<option value="${i}">Offer: ${esc(o)}</option>`).join("")}</select>` : ""}</div>
  <div class="card" id="flist"></div>`;
  const off = () => offers[$("off") ? +$("off").value : 0];
  const msg = (kind, m, extra) => kind === "gone" ? `Hi ${first(m.name)}, we missed you at Rhino's Gym! 💔 You haven't come since ${fmt(extra)} and your streak is broken.\n\nSpecial offer for you: ${off()}.\n\nSee you at the gym! 💪`
    : kind === "bday" ? `Happy birthday ${first(m.name)}! 🎂🎉\nWishing you a strong, healthy year ahead.\n\nFrom all of us at Rhino's Gym 💪`
    : kind === "gymanniv" ? `Hi ${first(m.name)}! 🎉 Today you complete ${extra} year${extra > 1 ? "s" : ""} with Rhino's Gym. Thank you for being part of our family!

Anniversary gift for you: ${off()}. 💪`
    : kind === "wedanniv" ? `Happy anniversary ${first(m.name)}! 💑 Wishing you both lots of happiness.

Special gift: a couple's offer at Rhino's Gym: ${off()}. 💪`
    : kind === "exp" ? `Hi ${first(m.name)}, your Rhino's Gym membership ended on ${fmt(m.end)}.\n\n${off()}.\n\nRenew today and get back on track! 💪`
    : `Hi ${first(m.name)}, your Rhino's Gym membership ends on ${fmt(m.end)}. Renew before it ends so your training doesn't break. 💪`;
  const row = (m, sub, kind, extra, isStaff) => { const c = m.contacted && m.contacted.kind === kind && m.contacted.date >= iso(addD(today(), -7)) ? m.contacted.date : "";
    return `<tr><td><div class="person ${isStaff ? "" : "click"}" ${isStaff ? "" : `data-m="${m.id}"`}>${avatar(m.name)}<div><b>${esc(m.name)}${isStaff ? ' <span class="tag">Staff</span>' : ""}</b><span>${sub}</span></div></div></td>
      <td class="r">${c ? `<span class="tag ok">Sent ${fmtS(c)}</span> ` : ""}<a class="btn sm wa" target="_blank" rel="noopener" data-k="${kind}" data-id="${m.id}" data-x2="${esc(extra || "")}" href="#">${ic("wa")}WhatsApp</a></td></tr>`; };
  const draw = () => { if (!$("flist")) return; let rows = "";
    let total = 0; const cut = l => { total = l.length; return l.slice(0, fLim); };
    if (fTab === "gone") rows = cut(gone).map(x => row(x.m, `${lastVisit(x.m.id) ? "Last came " + fmtS(x.last) : "No visit since " + fmtS(x.last)} · ${daysBetween(x.last, TODAY)} days ago · paid till ${fmt(x.m.end)}`, "gone", x.last)).join("");
    if (fTab === "bday") rows = cut(bd).map(x => row(x.who, `${x.n === 0 ? "🎂 Today" : x.n === 1 ? "Tomorrow" : "In " + x.n + " days"} · turns ${ageOf(x.who.dob) + (x.n === 0 ? 0 : 1)}`, "bday", "", x.kind === "staff")).join("");
    if (fTab === "anniv") rows = cut(anniversaries(7)).map(x => row(x.who, `${x.n === 0 ? "🎉 Today" : "In " + x.n + " day" + (x.n > 1 ? "s" : "")} · ${x.kind === "gym" ? x.yrs + " year" + (x.yrs > 1 ? "s" : "") + " with the gym" : "wedding anniversary"}`, x.kind === "gym" ? "gymanniv" : "wedanniv", x.kind === "gym" ? x.yrs : "")).join("");
    if (fTab === "exp") rows = cut(exp).map(m => row(m, `Ended ${fmtS(m.end)} · ${esc(plan(m.plan).name)} · last came ${lastVisit(m.id) ? fmtS(lastVisit(m.id)) : "—"}`, "exp")).join("");
    if (fTab === "ren") rows = cut(ren).map(m => row(m, `Ends ${fmtS(m.end)} · ${esc(plan(m.plan).name)}`, "ren")).join("");
    $("flist").innerHTML = (fTab === "gone" ? `<p style="font-size:13px;color:var(--soft);margin-bottom:8px">Members who have paid but not come for 7 days or more. A message with an offer often brings them back before they quit.</p>` : "") +
      (rows ? `<div class="tw"><table><tbody>${rows}</tbody></table></div>` : '<p class="empty">Nobody here ✓</p>') +
      (total > fLim ? `<button class="btn ghost more" id="fMore">Show more (${total - fLim} left)</button>` : "");
    bindCommon($("flist")); if ($("fMore")) $("fMore").onclick = () => { fLim += 150; draw(); };
    $("flist").querySelectorAll("[data-k]").forEach(a => a.onclick = e => { const k = a.dataset.k, m = S.members.find(x => x.id === a.dataset.id) || S.staff.find(x => x.id === a.dataset.id);
      a.href = waLink(m.phone, msg(k, m, a.dataset.x2)); m.contacted = { date: TODAY, kind: k }; log("Follow-up sent", `${m.name} · ${{ gone: "stopped coming", bday: "birthday wish", exp: "expired", ren: "renewal reminder", gymanniv: "gym anniversary", wedanniv: "wedding anniversary" }[k]}`); save(); setTimeout(draw, 300); }); };
  $("ft").onclick = e => { const b = e.target.closest("button"); if (!b) return; fTab = b.dataset.f; follow(); };
  draw();
}

/* ---------- CLIENT FORMS (filled by the client on their phone) ---------- */
function forms(){
  const M = $("main"), A = (S.applications || []).slice().sort((a, b) => b.ts - a.ts), pend = A.filter(a => a.status === "pending"), done = A.filter(a => a.status !== "pending").slice(0, 20);
  M.innerHTML = top("Client forms", "New members and renewals fill the form on their own phone. Check the payment, then approve. The receipt is made automatically.",
    `<a class="btn ghost" target="_blank" rel="noopener" href="${waLink("", "Fill the Rhino's Gym membership form here: " + formLink())}">${ic("wa")}Share form link</a><a class="btn acc" href="join.html" target="_blank">${ic("form")}Open form</a>`) +
  `<div class="card"><h3>Waiting for approval <small>${pend.length}</small></h3>${pend.length ? `<div class="tw"><table><tbody>${pend.map(a => formRow(a)).join("")}</tbody></table></div>` : '<p class="empty">No new forms</p>'}</div>
   <div class="card" style="margin-top:14px"><h3>Recently handled</h3>${done.length ? `<div class="tw"><table><tbody>${done.map(a => formRow(a)).join("")}</tbody></table></div>` : '<p class="empty">None yet</p>'}</div>`;
  M.querySelectorAll("[data-fa]").forEach(r => r.onclick = () => formSheet(r.dataset.fa));
}
const formTotal = a => plan(a.plan).price + (a.pt ? plan("PT").price : 0);
const formRow = a => `<tr class="click" data-fa="${a.id}"><td><div class="person">${avatar(a.name)}<div><b>${esc(a.name)}</b><span>${a.kind === "renew" ? "Renewal" : "New member"} · ${esc(plan(a.plan).name)}${a.pt ? " + personal trainer" : ""} · ${new Date(a.ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span></div></div></td>
  <td class="r num">${inr(formTotal(a))}<br><span class="tag ${a.status === "pending" ? "warn" : a.status === "approved" ? "ok" : "bad"}">${a.status === "pending" ? esc(a.payMode) : a.status === "approved" ? "Approved" : "Rejected"}</span></td></tr>`;
function formSheet(id){
  const a = S.applications.find(x => x.id === id); if (!a) return; const p = plan(a.plan), ex = S.members.find(m => m.phone === a.phone);
  const el = sheet(`<h2>${a.kind === "renew" || ex ? "Renewal form" : "New member form"}<button class="x" data-x>✕</button></h2>
    <div class="card" style="margin-top:10px">${[["Name", a.name], ["Phone", a.phone], ["Date of birth", a.dob ? fmt(a.dob) + " · age " + ageOf(a.dob) : "—"], ["Gender", a.gender === "F" ? "Female" : "Male"], ["Address", a.address], ["Emergency contact", a.emergency], ["Goal", a.goal], ["Health issues", a.health || "None"], ["Wedding anniversary", a.anniv ? fmt(a.anniv) : ""], ["Referred by", a.ref]].map(([k, v]) => `<div class="mrow"><span>${k}</span><b>${esc(v || "—")}</b></div>`).join("")}</div>
    <div class="sumbox"><div><span>${esc(p.name)} (${p.months} month${p.months > 1 ? "s" : ""})</span><b>${inr(p.price)}</b></div>${a.pt ? `<div><span>Personal trainer: ${esc(staffName(a.pt))}</span><b>${inr(plan("PT").price)}</b></div>` : ""}<div class="big"><span>Total</span><b>${inr(formTotal(a))}</b></div></div>
    <div class="card"><div class="mrow"><span>Payment</span><b>${esc(a.payMode)}</b></div>${a.utr ? `<div class="mrow"><span>UPI ref / UTR</span><b>${esc(a.utr)}</b></div>` : ""}${a.shot ? `<div class="mrow"><span>Screenshot</span><b><a href="${a.shot}" target="_blank"><img src="${a.shot}" style="max-width:140px;border-radius:8px"></a></b></div>` : ""}
      ${ex ? `<div class="mrow"><span>Already a member</span><b>${esc(ex.code)} · ${statusOf(ex).t}</b></div>` : ""}</div>
    ${a.status === "pending" ? `<label class="f">Payment received as<select id="am"><option ${a.payMode === "UPI" ? "selected" : ""}>UPI</option><option ${/Cash/.test(a.payMode) ? "selected" : ""}>Cash</option><option>Card</option></select><small>${a.payMode === "UPI" ? "Check the bank / UPI app that this amount really came in before approving." : "Collect the cash first, then approve."}</small></label>
    <div class="foot-acts"><button class="btn ghost" id="arj">Reject</button><button class="btn ok" id="aok">Payment received: approve</button></div>`
    : `<div class="status ${a.status === "approved" ? "ok" : "bad"}" style="margin-top:12px"><div><b>${a.status === "approved" ? "Approved" : "Rejected"} by ${esc(staffName(a.by))}</b><span>${a.note ? esc(a.note) : ""}</span></div></div>`}`);
  if (a.status !== "pending") return;
  $("arj").onclick = () => { const why = prompt("Why are you rejecting this form?"); if (!why) return; Object.assign(a, { status: "rejected", by: U.staffId, note: why }); log("Form rejected", `${a.name} · ${why}`); save(); el.remove(); shell(); };
  $("aok").onclick = () => { let m = ex; const rq = String(a.ref || "").toLowerCase().trim(), rdig = rq.replace(/\D/g, "").slice(-10), refM = rq ? S.members.find(x => (rdig.length === 10 && x.phone === rdig) || x.name.toLowerCase() === rq) : null;
    const info = { name: a.name, dob: a.dob, gender: a.gender, address: a.address, emergency: a.emergency, goal: a.goal, health: a.health, anniv: a.anniv || "", ...(refM ? { ref: refM.id } : {}) };
    if (m) Object.assign(m, info); else { m = { id: uid("m"), code: newCode(), phone: a.phone, joined: TODAY, plan: p.id, start: "", end: "", trainer: null, notes: "Joined by online form", ...info }; S.members.push(m); }
    if (a.pt) m.trainer = a.pt;
    const from = m.end && D(m.end) >= today() ? iso(addD(D(m.end), 1)) : TODAY, mode = $("am").value, made = [];
    const mk = (pp, f) => { const r = { id: uid("p"), no: nextNo(), date: TODAY, memberId: m.id, planId: pp.id, from: f, to: iso(planTo(D(f), pp)), list: pp.price, discount: 0, discReason: "", amount: pp.price, mode, by: U.staffId, note: "Online form" + (a.utr ? " · UTR " + a.utr : ""), shot: a.shot || "", void: false, trainer: pp.pt ? a.pt : undefined, ts: Date.now() }; S.payments.push(r); made.push(r); return r; };
    const r = mk(p, from); if (!m.start || statusOf(m).k === "expired" || !m.end) m.start = r.from; m.end = r.to; m.plan = p.id;
    if (a.pt) mk(plan("PT"), TODAY);
    Object.assign(a, { status: "approved", by: U.staffId, note: made.map(x => x.no).join(", ") });
    log("Form approved", `${m.name} · ${made.map(x => x.no + " " + inr(x.amount)).join(", ")} ${mode}`); save(); el.remove(); receiptSheet(r.id, true); shell(); };
}

/* ---------- STAFF & SALARY ---------- */
function staff(){
  const M = $("main"), ym = TODAY.slice(0, 7), due = salaryDue();
  M.innerHTML = top("Staff & salary", "Salaries, PT commission, advances and payout dates", `<button class="btn ghost" id="adv">Give advance</button><button class="btn acc" id="addS">${ic("plus")}Add staff</button>`) +
  `<div class="kpis"><div class="kpi dark"><span>Monthly salary bill</span><b class="num">${inr(sum(S.staff.filter(s => s.active), s => s.salary))}</b><small>${S.staff.filter(s => s.active).length} staff</small></div>
    <div class="kpi"><span>Due next</span><b class="num">${inr(sum(due, x => x.net))}</b><small>${due.length} payouts</small></div>
    <div class="kpi"><span>Paid this month</span><b class="num">${inr(sum(S.salaryPays.filter(p => p.paidOn.slice(0, 7) === ym), p => p.net))}</b></div>
    <div class="kpi"><span>Advances given</span><b class="num">${inr(sum(S.advances.filter(a => !a.recovered), a => a.amount))}</b><small>cut from next salary</small></div></div>
  <div class="card"><h3>Payouts due <small>pay on the date shown</small></h3>${due.length ? `<div class="tw"><table><thead><tr><th>Staff</th><th>For month</th><th>Pay on</th><th class="r">Salary</th><th class="r">PT commission</th><th class="r">Advance cut</th><th class="r">To pay</th><th></th></tr></thead><tbody>${due.map((x, i) => `<tr><td><div class="person">${avatar(x.s.name)}<div><b>${esc(x.s.name)}</b><span>${esc(x.s.role)}</span></div></div></td><td>${new Date(x.ym + "-01").toLocaleDateString("en-IN", { month: "long" })}</td><td><span class="tag ${x.payOn < TODAY ? "bad" : x.payOn <= iso(addD(today(), 3)) ? "warn" : ""}">${fmtS(x.payOn)}</span></td><td class="r num">${inr(x.base)}</td><td class="r num">${x.comm ? "+" + inr(x.comm) : "—"}</td><td class="r num">${x.adv ? "−" + inr(x.adv) : "—"}</td><td class="r num"><b>${inr(x.net)}</b></td><td class="r"><button class="btn sm ok" data-pay="${i}">Pay</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">All salaries paid ✓</p>'}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Team</h3><div class="tw"><table><thead><tr><th>Name</th><th class="r">Salary</th><th>Pay day</th><th class="r">PT share</th></tr></thead><tbody>${S.staff.slice().sort((a, b) => (b.active !== false) - (a.active !== false) || (!!b.pin) - (!!a.pin)).map(s => `<tr class="click ${s.active === false ? "void" : ""}" data-s="${s.id}"><td><div class="person">${avatar(s.name)}<div><b>${esc(s.name)} ${s.pin && s.active !== false ? '<span class="tag ok" title="Has own login">🔑 Login</span>' : ""}</b><span>${esc(s.role)}${s.phone ? " · " + esc(s.phone) : ""}${s.active === false ? " · left" : ""}</span></div></div></td><td class="r num">${inr(s.salary)}</td><td>${s.payDay}${["st", "nd", "rd"][((s.payDay + 90) % 100 - 10) % 10 - 1] || "th"}</td><td class="r">${s.ptShare ? s.ptShare + "%" : "—"}</td></tr>`).join("")}</tbody></table></div></div>
  <div class="card"><h3>Salary paid <small>history</small></h3>${S.salaryPays.length ? `<div class="tw"><table><tbody>${S.salaryPays.slice().sort((a, b) => b.paidOn.localeCompare(a.paidOn)).slice(0, 14).map(p => `<tr><td>${esc(staffName(p.staffId))}<br><span style="font-size:12px;color:var(--faint)">${new Date(p.month + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" })} · ${esc(p.mode)}</span></td><td>${fmtS(p.paidOn)}</td><td class="r num">${inr(p.net)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">None yet</p>'}</div></div>`;
  M.querySelectorAll("[data-pay]").forEach(b => b.onclick = () => { const x = due[+b.dataset.pay]; paySalary(x); });
  M.querySelectorAll("[data-s]").forEach(r => r.onclick = () => staffForm(r.dataset.s));
  $("addS").onclick = () => staffForm(); $("adv").onclick = () => advanceForm();
}
function paySalary(x){
  const el = sheet(`<h2>Pay ${esc(x.s.name.split(" ")[0])}<button class="x" data-x>✕</button></h2>
    <div class="sumbox"><div><span>Salary (${new Date(x.ym + "-01").toLocaleDateString("en-IN", { month: "long" })})</span><b>${inr(x.base)}</b></div><div><span>PT commission</span><b>+ ${inr(x.comm)}</b></div><div><span>Advance to cut</span><b>− ${inr(x.adv)}</b></div></div>
    <label class="f">Other deduction (₹)<input id="sd" inputmode="numeric" value="0"><small>e.g. unpaid leave</small></label>
    <label class="f">Reason for deduction<input id="sdr"></label>
    <div class="two"><label class="f">Paid on<input id="sdate" type="date" value="${TODAY}"></label><label class="f">Mode<select id="sm"><option>Bank</option><option>UPI</option><option>Cash</option></select></label></div>
    <div class="sumbox"><div class="big"><span>Net pay</span><b id="snet">${inr(x.net)}</b></div></div>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn ok" id="spay">Mark as paid</button></div>`);
  const upd = () => $("snet").textContent = inr(x.net - (+$("sd").value || 0)); $("sd").oninput = upd;
  $("spay").onclick = () => { const ded = +$("sd").value || 0; if (ded && !$("sdr").value.trim()) return toast("Write the reason for the deduction");
    S.salaryPays.push({ id: uid("sp"), staffId: x.s.id, month: x.ym, base: x.base, commission: x.comm, advance: x.adv, deduction: ded, dedReason: $("sdr").value.trim(), net: x.net - ded, paidOn: $("sdate").value, mode: $("sm").value, by: "owner" });
    S.advances.filter(a => a.staffId === x.s.id && !a.recovered).forEach(a => a.recovered = x.ym);
    log("Salary paid", `${x.s.name} · ${x.ym} · ${inr(x.net - ded)} ${$("sm").value}`); save(); el.remove(); toast("Salary recorded ✓"); shell(); };
}
function staffForm(id){
  const s = id ? S.staff.find(x => x.id === id) : null;
  const el = sheet(`<h2>${s ? "Edit staff" : "Add staff"}<button class="x" data-x>✕</button></h2>
    <label class="f">Name<input id="sn" value="${esc(s?.name || "")}"></label>
    <div class="two"><label class="f">Role<select id="sr">${["Manager", "Front desk", "Trainer", "Housekeeping", "Other"].map(r => `<option ${s?.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></label><label class="f">Phone<input id="sph" inputmode="tel" value="${esc(s?.phone || "")}"></label></div>
    <div class="two"><label class="f">Monthly salary (₹)<input id="ss" inputmode="numeric" value="${s?.salary || ""}"></label><label class="f">Pay day (1–28)<input id="spd" inputmode="numeric" value="${s?.payDay || 1}"></label></div>
    <div class="two"><label class="f">PT commission %<input id="spt" inputmode="numeric" value="${s?.ptShare || 0}"><small>Share of personal-training fees</small></label><label class="f">Joined<input id="sj" type="date" value="${s?.joined || TODAY}"></label></div>
    <label class="f" id="spinw">Own login PIN (4 digits)<input id="spin" inputmode="numeric" maxlength="4" value="${esc(s?.pin || "")}" placeholder="e.g. 4821" autocomplete="off"><small>This person signs in with this PIN. Every receipt and change shows their name. Leave empty for no login.</small></label>
    <div class="two"><label class="f">Shift starts (for late alerts)<input id="ssh" type="time" value="${esc(s?.shiftIn || "")}"></label><label class="f">Face-machine ID<input id="sdv" inputmode="numeric" value="${esc(s?.deviceId || "")}" placeholder="e.g. 9001"><small>${s ? "Their user ID on the machine. Changing it sends them to the machine." : "Leave empty: a number like 9001 is given by itself and sent to the machine"}</small></label></div>
    ${s ? `<label class="f"><input type="checkbox" id="sa" ${s.active ? "checked" : ""} style="width:auto;height:auto;display:inline;margin-right:8px">Still working here</label>` : ""}
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="ssave">Save</button></div>`);
  const pw = () => $("spinw").hidden = !/Manager|Front desk/.test($("sr").value); $("sr").onchange = pw; pw();
  $("ssave").onclick = () => { const o = { name: $("sn").value.trim(), role: $("sr").value, pin: /Manager|Front desk/.test($("sr").value) ? $("spin").value.trim() : "", phone: $("sph").value.trim(), salary: +$("ss").value || 0, payDay: Math.min(28, Math.max(1, +$("spd").value || 1)), ptShare: +$("spt").value || 0, joined: $("sj").value, active: s ? $("sa").checked : true, shiftIn: $("ssh").value, deviceId: $("sdv").value.trim() };
    if (!o.name) return toast("Name is needed");
    if (o.deviceId && !/^\d{1,9}$/.test(o.deviceId)) return toast("Face-machine ID must be a number");
    if (o.deviceId && S.staff.some(x => x !== s && String(x.deviceId || "") === o.deviceId)) return toast("This face-machine ID is already used by another staff member");
    if (o.deviceId && S.members.some(m => String(m.code) === o.deviceId)) return toast("This face-machine ID is a member's ID. Choose another (e.g. 9001).");
    if (!s && !o.deviceId) { let n = 9001; const used = new Set(S.staff.map(x => String(x.deviceId || ""))); while (used.has(String(n))) n++; o.deviceId = String(n); }   // every staff gets a machine ID
    if (o.pin && !/^\d{4}$/.test(o.pin)) return toast("Login PIN must be 4 digits");
    if (o.pin && (o.pin === S.settings.ownerPin || S.staff.some(x => x !== s && x.active !== false && x.pin === o.pin))) return toast("This PIN is already used. Choose another.");
    if (s && (s.pin || "") !== o.pin) log("Login PIN changed", `${o.name}: ${o.pin ? "new PIN set" : "login removed"}`); else if (!s && o.pin) log("Login PIN changed", `${o.name}: new PIN set`);
    if (s) { log("Staff edited", `${s.name}: salary ${inr(s.salary)} → ${inr(o.salary)}`); Object.assign(s, o); } else { S.staff.push({ id: uid("s"), ...o }); log("Staff added", `${o.name}, ${o.role}, ${inr(o.salary)}`); }
    save(); el.remove(); shell(); };
}
function advanceForm(){
  const el = sheet(`<h2>Give advance<button class="x" data-x>✕</button></h2>
    <label class="f">Staff<select id="as">${S.staff.filter(s => s.active).map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></label>
    <div class="two"><label class="f">Amount (₹)<input id="aa" inputmode="numeric"></label><label class="f">Date<input id="ad" type="date" value="${TODAY}"></label></div>
    <label class="f">Reason<input id="an"></label><p style="margin-top:10px;font-size:13px;color:var(--soft)">It is cut from their next salary automatically.</p>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="asave">Save</button></div>`);
  $("asave").onclick = () => { const a = +$("aa").value; if (!a) return toast("Enter the amount");
    S.advances.push({ id: uid("a"), staffId: $("as").value, date: $("ad").value, amount: a, note: $("an").value.trim() }); log("Advance given", `${staffName($("as").value)} · ${inr(a)}`); save(); el.remove(); shell(); };
}

/* ---------- EXPENSES ---------- */
const CATS = ["Rent", "Electricity", "Water", "Cleaning & supplies", "Equipment repair", "New equipment", "Marketing", "Staff food & tea", "Other"];
let eRange = "month";
function expenses(){
  const M = $("main"), [a, b] = rangeOf(eRange), list = S.expenses.filter(e => inRange(e.date, a, b)).sort((x, y) => y.date.localeCompare(x.date));
  const byCat = {}; list.forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + e.amount); const tot = sum(list, e => e.amount);
  M.innerHTML = top("Expenses", "Every rupee that goes out, with who spent it", `<button class="btn acc" id="addE">${ic("plus")}Add expense</button>`) +
  `<div class="bar"><div class="chips" id="er">${[["today", "Today"], ["week", "7 days"], ["month", "This month"], ["last", "Last month"], ["all", "All"]].map(([k, t]) => `<button data-r="${k}" class="${eRange === k ? "on" : ""}">${t}</button>`).join("")}</div></div>
  <div class="grid g2"><div class="card"><h3>By category <small>${inr(tot)}</small></h3><div class="bars">${Object.entries(byCat).sort((x, y) => y[1] - x[1]).map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span class="t"><i style="width:${v / tot * 100}%"></i></span><b class="num">${inr(v)}</b></div>`).join("") || '<p class="empty">No expenses</p>'}</div></div>
  <div class="card"><h3>All expenses</h3>${list.length ? `<div class="tw"><table><tbody>${list.map(e => `<tr><td><b style="font-weight:600">${esc(e.cat)}</b><br><span style="font-size:12px;color:var(--faint)">${esc(e.note || "")}</span></td><td>${fmtS(e.date)}<br><span style="font-size:12px;color:var(--faint)">${esc(e.mode)} · ${esc(staffName(e.by).split(" ")[0])}</span></td><td class="r num">${inr(e.amount)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">None</p>'}</div></div>`;
  $("er").onclick = e => { const x = e.target.closest("button"); if (!x) return; eRange = x.dataset.r; expenses(); };
  $("addE").onclick = () => { const el = sheet(`<h2>Add expense<button class="x" data-x>✕</button></h2>
      <label class="f">Category<select id="ec">${CATS.map(c => `<option>${c}</option>`).join("")}</select></label>
      <div class="two"><label class="f">Amount (₹)<input id="ea" inputmode="numeric"></label><label class="f">Paid by<select id="em"><option>Cash</option><option>UPI</option><option>Bank</option><option>Card</option></select></label></div>
      <div class="two"><label class="f">Date<input id="ed" type="date" value="${TODAY}"></label><label class="f">Bill / note<input id="en" placeholder="What was it for?"></label></div>
      <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="esave">Save</button></div>`);
    $("esave").onclick = () => { const a = +$("ea").value; if (!a) return toast("Enter the amount"); if (!$("en").value.trim()) return toast("Write what it was for");
      S.expenses.push({ id: uid("e"), date: $("ed").value, cat: $("ec").value, amount: a, mode: $("em").value, note: $("en").value.trim(), by: U.staffId }); log("Expense added", `${$("ec").value} · ${inr(a)} · ${$("en").value.trim()}`); save(); el.remove(); shell(); }; };
}

/* ---------- REPORTS ---------- */
let rFrom = TODAY.slice(0, 8) + "01", rTo = TODAY;
function reports(){
  const M = $("main"), lp = live().filter(p => inRange(p.date, rFrom, rTo)), all = S.payments.filter(p => inRange(p.date, rFrom, rTo));
  const tot = sum(lp, p => p.amount), ex = sum(S.expenses.filter(e => inRange(e.date, rFrom, rTo)), e => e.amount), sal = sum(S.salaryPays.filter(p => inRange(p.paidOn, rFrom, rTo)), p => p.net);
  const grp = (arr, k) => { const o = {}; arr.forEach(x => o[k(x)] = (o[k(x)] || 0) + x.amount); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const A = alerts();
  M.innerHTML = top("Reports", `${fmt(rFrom)} to ${fmt(rTo)}`, `<button class="btn ghost" onclick="print()">${ic("print")}Print</button><button class="btn ghost" id="csvP">${ic("down")}Payments CSV</button><button class="btn ghost" id="csvM">${ic("down")}Members CSV</button>`) +
  `<div class="bar"><div class="chips" id="rr">${[["today", "Today"], ["week", "7 days"], ["month", "This month"], ["last", "Last month"], ["all", "All time"]].map(([k, t]) => `<button data-r="${k}">${t}</button>`).join("")}</div>
    <label class="f" style="margin:0">From <input id="rf" type="date" value="${rFrom}" style="display:inline-block;width:auto;height:34px;margin:0 0 0 6px"></label><label class="f" style="margin:0">To <input id="rt" type="date" value="${rTo}" style="display:inline-block;width:auto;height:34px;margin:0 0 0 6px"></label></div>
  <div class="kpis"><div class="kpi dark"><span>Fees collected</span><b class="num">${inr(tot)}</b><small>${lp.length} receipts</small></div><div class="kpi"><span>Expenses</span><b class="num">${inr(ex)}</b></div><div class="kpi"><span>Salaries paid</span><b class="num">${inr(sal)}</b></div><div class="kpi ${tot - ex - sal < 0 ? "bad" : "ok"}"><span>Profit</span><b class="num">${inr(tot - ex - sal)}</b></div></div>
  <div class="grid g3">
    <div class="card"><h3>By collector</h3><div class="bars">${grp(lp, p => staffName(p.by)).map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span class="t"><i style="width:${v / tot * 100}%"></i></span><b class="num">${inr(v)}</b></div>`).join("") || '<p class="empty">—</p>'}</div></div>
    <div class="card"><h3>By plan</h3><div class="bars">${grp(lp, p => plan(p.planId).name).map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span class="t"><i style="width:${v / tot * 100}%"></i></span><b class="num">${inr(v)}</b></div>`).join("") || '<p class="empty">—</p>'}</div></div>
    <div class="card"><h3>Discounts & cancels</h3><div class="mrow"><span>Discounts given</span><b>${inr(sum(lp, p => p.discount || 0))}</b></div><div class="mrow"><span>Receipts cancelled</span><b>${all.filter(p => p.void).length} · ${inr(sum(all.filter(p => p.void), p => p.amount))}</b></div><div class="mrow"><span>Cash short (closings)</span><b>${inr(sum(S.closings.filter(c => inRange(c.date, rFrom, rTo) && c.diff < 0), c => c.diff))}</b></div><div class="mrow"><span>Visits without a valid fee</span><b>${A.filter(a => /without a paid/.test(a.t) && inRange(a.d, rFrom, rTo)).length}</b></div></div>
  </div>
  <div class="card" style="margin-top:14px"><h3>Profit & loss <small>month by month</small></h3>${plTable()}</div>
  <div class="card" style="margin-top:14px"><h3>Member ledger <small>who paid what, for which dates</small></h3><div class="tw"><table><thead><tr><th>Member</th><th>Receipt</th><th>Paid on</th><th>Plan</th><th>Period</th><th>Mode</th><th>Collected by</th><th class="r">Amount</th></tr></thead><tbody>${all.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 300).map(p => `<tr class="${p.void ? "void" : ""}"><td>${esc(member(p.memberId).name)}</td><td>${esc(p.no)}</td><td>${fmtS(p.date)}</td><td>${esc(plan(p.planId).name)}</td><td>${fmtS(p.from)} → ${fmtS(p.to)}</td><td>${esc(p.mode)}</td><td>${esc(staffName(p.by))}</td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount)}</td></tr>`).join("") || '<tr><td colspan="8" class="empty">No payments</td></tr>'}</tbody></table></div>${all.length > 300 ? `<p class="empty">Showing the latest 300 of ${all.length}. Use “Payments CSV” to get all.</p>` : ""}</div>
  <div class="card" style="margin-top:14px"><h3>All alerts <small>${A.length}</small></h3>${A.map(a => `<div class="al ${a.lvl}"><i>${a.lvl === "bad" ? "!" : "?"}</i><div><b>${esc(a.t)}</b><span>${esc(a.s)}</span></div><small>${fmtS(a.d)}</small></div>`).join("") || '<p class="empty">All clear</p>'}</div>`;
  $("rr").onclick = e => { const x = e.target.closest("button"); if (!x) return; [rFrom, rTo] = rangeOf(x.dataset.r); reports(); };
  $("rf").onchange = e => { rFrom = e.target.value; reports(); }; $("rt").onchange = e => { rTo = e.target.value; reports(); };
  $("csvP").onclick = () => csv(`rhinos-payments-${rFrom}-to-${rTo}.csv`, [["Receipt", "Date", "Member", "Member ID", "Phone", "Plan", "From", "To", "Plan price", "Discount", "Discount reason", "Amount", "Mode", "Collected by", "Cancelled", "Cancel reason"],
    ...all.map(p => { const m = member(p.memberId); return [p.no, p.date, m.name, m.code, m.phone, plan(p.planId).name, p.from, p.to, p.list, p.discount, p.discReason, p.amount, p.mode, staffName(p.by), p.void ? "Yes" : "", p.voidReason || ""]; })]);
  $("csvM").onclick = () => csv("rhinos-members.csv", [["Member ID", "Name", "Phone", "Joined", "Plan", "Start", "End", "Status", "Trainer", "Total paid"], ...S.members.map(m => [m.code, m.name, m.phone, m.joined, plan(m.plan).name, m.start, m.end, statusOf(m).t, m.trainer ? staffName(m.trainer) : "", (ix().paid.get(m.id) || 0)])]);
}
function plTable(){ const rows = [];
  for (let k = 5; k >= 0; k--) { const ym = iso(addM(new Date(today().getFullYear(), today().getMonth(), 1), -k)).slice(0, 7), lp = live().filter(p => p.date.slice(0, 7) === ym);
    const mem = sum(lp.filter(p => !plan(p.planId).pt), p => p.amount), pt = sum(lp.filter(p => plan(p.planId).pt), p => p.amount), ex = sum(S.expenses.filter(e => e.date.slice(0, 7) === ym), e => e.amount), sal = sum(S.salaryPays.filter(p => p.paidOn.slice(0, 7) === ym), p => p.net);
    if (mem + pt + ex + sal) rows.push([ym, mem, pt, ex, sal, mem + pt - ex - sal]); }
  if (!rows.length) return '<p class="empty">No data yet</p>';
  const tr = (c, r, b) => `<tr${b ? ' style="font-weight:700"' : ""}><td>${c}</td>${r.map((v, i) => `<td class="r num" ${i === 4 ? `style="color:var(--${v < 0 ? "bad" : "ok"})"` : ""}>${inr(v)}</td>`).join("")}</tr>`;
  const T = [1, 2, 3, 4, 5].map(i => sum(rows, r => r[i]));
  return `<div class="tw"><table><thead><tr><th>Month</th><th class="r">Membership fees</th><th class="r">Personal training</th><th class="r">Expenses</th><th class="r">Salaries</th><th class="r">Profit / loss</th></tr></thead><tbody>${rows.map(r => tr(new Date(r[0] + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" }), r.slice(1))).join("")}${tr("Total", T, 1)}</tbody></table></div>`; }
function csv(name, rows){ const t = rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + t], { type: "text/csv" })); a.download = name; a.click(); log("Exported", name); save(); }

/* ---------- AUDIT ---------- */
function audit(){
  const M = $("main"), list = S.audit.slice().reverse().slice(0, 300);
  M.innerHTML = top("Audit log", "Every action, by whom and when. Nobody can edit or delete this list.") +
  `<div class="card"><div class="tw"><table><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead><tbody>${list.map(a => `<tr><td>${new Date(a.ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td><td>${esc(a.who)}</td><td><span class="tag ${/cancel|discount/i.test(a.action) ? "bad" : /Signed/.test(a.action) ? "" : "acc"}">${esc(a.action)}</span></td><td style="white-space:normal">${esc(a.detail)}</td></tr>`).join("")}</tbody></table></div></div>`;
}

/* ---------- SETTINGS ---------- */
function settings(){
  const M = $("main"), st = S.settings;
  M.innerHTML = top("Settings", "Plans and prices, PINs, backup and importing real data") +
  `<div class="grid g2"><div class="card"><h3>Membership plans <small>only the owner can change prices</small></h3><div class="tw"><table><tbody>${S.plans.map((p, i) => p.active === false ? "" : `<tr><td><input data-pn="${i}" value="${esc(p.name)}" style="border:0;font-weight:600;width:100%;background:none"></td><td class="r" style="width:90px"><input data-pm="${i}" value="${p.months}" inputmode="numeric" style="width:40px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px"> mo</td><td class="r" style="width:120px">₹<input data-pp="${i}" value="${p.price}" inputmode="numeric" style="width:80px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px">${p.pt ? `<br><small style="color:var(--soft)"><input data-ps="${i}" value="${p.sessions || 0}" inputmode="numeric" style="width:40px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:2px"> sessions</small>` : ""}</td></tr>`).join("")}</tbody></table></div>
      <div class="acts" style="margin-top:10px"><button class="btn sm ghost" id="addP">${ic("plus")}Add plan</button><button class="btn sm ghost" id="addPT">+ PT package</button><button class="btn sm acc" id="saveP">Save plans</button></div></div>
    <div class="card"><h3>Security</h3><div class="two"><label class="f">Owner PIN<input id="p0" value="${st.ownerPin}" maxlength="4" inputmode="numeric"></label><label class="f">Manager PIN<input id="p1" value="${st.managerPin}" maxlength="4" inputmode="numeric"></label></div>
      <div class="two"><label class="f">Front desk PIN<input id="p2" value="${st.deskPin}" maxlength="4" inputmode="numeric"></label><label class="f">Front desk discount limit (₹)<input id="dl" value="${st.discountLimit}" inputmode="numeric"><small>Managers and the owner can give any discount</small></label></div>
      <button class="btn sm acc" id="saveS" style="margin-top:12px">Save</button></div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Come-back offers <small>sent to members who stop coming</small></h3><label class="f">One offer per line<textarea id="offs" rows="5">${esc((S.offers || []).join("\n"))}</textarea></label><button class="btn sm acc" id="saveO" style="margin-top:10px">Save offers</button></div>
    <div class="card"><h3>Client form & UPI</h3><label class="f">Gym's UPI ID (for the QR on the client form)<input id="upi" value="${esc(S.gym.upi || "")}" placeholder="e.g. rhinosgym@okaxis"><small>Leave empty until the owner gives the real UPI ID</small></label>
      <label class="f">Client form link<input readonly value="${formLink()}" onclick="this.select()"></label><div class="acts" style="margin-top:10px"><button class="btn sm acc" id="saveU">Save</button><a class="btn sm ghost" href="join.html" target="_blank">Open form</a></div></div></div>
  ${notifyCard()}
  ${machineCard()}
  <div class="card" style="margin-top:14px"><h3>Data</h3><p style="color:var(--soft);font-size:13.5px">${S.demo ? "You are looking at <b>demo data</b>. When the gym's real records arrive, import them here (members CSV) or we load them for you." : "Real data."}</p>
    <div class="acts" style="margin-top:12px"><button class="btn ghost" id="bk">${ic("down")}Download backup</button>${API ? `<label class="btn ghost">Upload backup to online database<input id="rsLive" type="file" accept=".json" hidden></label>` : `<label class="btn ghost">Restore backup<input id="rs" type="file" accept=".json" hidden></label>`}<button class="btn ghost" id="tpl">${ic("down")}Members CSV template</button><label class="btn ghost">Import members CSV<input id="imp" type="file" accept=".csv" hidden></label>${API ? "" : S.demo ? '<button class="btn bad" id="clr">Start fresh (remove demo data)</button>' : '<button class="btn ghost" id="dem">Load demo data</button>'}</div></div>
  <div class="card" style="margin-top:14px"><h3>Online database <small>${API ? "connected" : "not connected"}</small></h3>
    ${API ? `<p style="color:var(--soft);font-size:13.5px">Data is saved in the gym's own Google Sheet and is the same on every phone and computer. Receipts can't be edited or deleted there, and staff can't change prices, PINs or salaries.</p>
      <div class="mrow"><span>Last synced</span><b>${lastPull ? new Date(lastPull).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "—"}</b></div><div class="mrow"><span>Changes waiting to upload</span><b>${pendingOps().ops.length}</b></div>
      <div class="acts" style="margin-top:12px"><button class="btn ghost" id="syncNow">Sync now</button><button class="btn ghost" id="demoUp">Fill with demo data (testing only)</button>${window.RGM_API ? "" : '<button class="btn ghost" id="disc">Disconnect this device</button>'}</div>`
    : `<p style="color:var(--soft);font-size:13.5px">Paste the gym's Apps Script web-app link to switch this device from demo to the real online database.</p><label class="f">Web-app link<input id="apiu" placeholder="https://script.google.com/macros/s/…/exec"></label><button class="btn sm acc" id="conn" style="margin-top:10px">Connect</button>`}</div>`;
  M.querySelectorAll("[data-pp],[data-pm],[data-pn]").forEach(i => i.oninput = () => {});
  $("saveP").onclick = () => { S.plans.forEach((p, i) => { if (!M.querySelector(`[data-pp="${i}"]`)) return; const np = +M.querySelector(`[data-pp="${i}"]`).value || p.price, nm = +M.querySelector(`[data-pm="${i}"]`).value || p.months, nn = M.querySelector(`[data-pn="${i}"]`).value.trim() || p.name;
      if (np !== p.price || nm !== p.months || nn !== p.name) log("Plan changed", `${p.name} ${inr(p.price)}/${p.months}mo → ${nn} ${inr(np)}/${nm}mo`); Object.assign(p, { price: np, months: nm, name: nn }); }); save(); toast("Plans saved"); };
  $("addP").onclick = () => { S.plans.push({ id: uid("P"), name: "New plan", months: 1, price: 1000, pt: false }); save(); settings(); };
  if ($("addPT")) $("addPT").onclick = () => { S.plans.push({ id: uid("P"), name: "New PT package", months: 1, price: 5000, pt: true, sessions: 26 }); save(); settings(); };
  M.querySelectorAll("[data-ps]").forEach(i => i.onchange = () => { const p = S.plans[+i.dataset.ps]; p.sessions = Math.max(0, +i.value || 0); log("PT sessions changed", `${p.name}: ${p.sessions}`); save(); toast("Saved"); });
  $("saveS").onclick = () => { const v = [$("p0").value, $("p1").value, $("p2").value]; if (v.some(x => !/^\d{4}$/.test(x))) return toast("PINs must be 4 digits");
    Object.assign(st, { ownerPin: v[0], managerPin: v[1], deskPin: v[2], discountLimit: +$("dl").value || 0 }); log("Settings changed", "PINs / discount limit"); save(); toast("Saved"); };
  $("saveO").onclick = () => { S.offers = $("offs").value.split("\n").map(x => x.trim()).filter(Boolean); log("Offers changed", S.offers.length + " offers"); save(); toast("Offers saved"); };
  $("saveU").onclick = () => { S.gym.upi = $("upi").value.trim(); log("UPI ID changed", S.gym.upi || "(removed)"); save(); toast("Saved"); };
  $("bk").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `rhinos-backup-${TODAY}.json`; a.click(); log("Backup downloaded", ""); save(); };
  bindNotify(); bindMachine();
  if ($("conn")) $("conn").onclick = () => { const u = $("apiu").value.trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)) return toast("Paste the full /exec link");
    localStorage.setItem("rgm_api", u); sessionStorage.clear(); location.reload(); };
  if ($("disc")) $("disc").onclick = () => { if (!confirm("Disconnect this device from the online database?")) return; localStorage.removeItem("rgm_api"); localStorage.removeItem(LIVE); localStorage.removeItem(SNAP); sessionStorage.clear(); location.reload(); };
  if ($("syncNow")) $("syncNow").onclick = async () => { await flush(); await pull(); toast("Synced"); settings(); };
  const upload = async d => { if (!confirm("This REPLACES all data in the online database. Continue?")) return; (d.audit || []).forEach(a => a.id = a.id || uid("l"));
    toast("Uploading…"); try { const j = await api("import", { data: d }); if (!j.ok) return toast(j.error || "Upload failed"); await pull(true); toast("Uploaded ✓"); shell(); } catch (e) { toast("Upload failed: " + e.message); } };
  if ($("demoUp")) $("demoUp").onclick = () => upload(makeDemo());
  if ($("rsLive")) $("rsLive").onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => { try { const d = JSON.parse(t); if (!d.v) throw 0; upload(d); } catch (_) { toast("Not a valid backup file"); } }); };
  if ($("rs")) $("rs").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.v) throw 0; S = d; log("Backup restored", f.name); save(); toast("Restored"); shell(); } catch (_) { toast("Not a valid backup file"); } }); };
  $("tpl").onclick = () => csv("rhinos-members-template.csv", [["Name", "Phone", "Joined (YYYY-MM-DD)", "Plan name", "Valid from (YYYY-MM-DD)", "Valid till (YYYY-MM-DD)", "Amount paid", "Payment mode", "Paid on (YYYY-MM-DD)"], ["Aman Singh", "9876543210", "2026-01-15", "Monthly", "2026-11-15", "2026-12-14", "1500", "UPI", "2026-11-15"]]);
  $("imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(importCSV); };
  if ($("clr")) $("clr").onclick = () => { if (!confirm("Remove all demo data and start with an empty system?")) return; const keep = { settings: S.settings, plans: S.plans };
    S = { v: 1, demo: false, gym: S.gym, settings: keep.settings, plans: keep.plans, staff: [], members: [], payments: [], visits: [], expenses: [], salaryPays: [], advances: [], closings: [], audit: [], seq: 0 }; log("Started fresh", "Demo data removed"); save(); shell(); };
  if ($("dem")) $("dem").onclick = () => { if (!confirm("Replace everything with demo data?")) return; S = makeDemo(); save(); shell(); };
}
function importCSV(text){
  const rows = text.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean).map(l => { const out = []; let cur = "", q = false; for (const c of l) { if (c === '"') q = !q; else if (c === "," && !q) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out.map(x => x.trim()); });
  let added = 0, pays = 0; rows.slice(1).forEach(r => { const [name, phone, joined, planName, from, to, amt, mode, paidOn] = r; if (!name) return;
    const ph = String(phone || "").replace(/\D/g, "").slice(-10); let m = S.members.find(x => x.phone === ph && ph);
    const p = S.plans.find(x => x.name.toLowerCase() === String(planName || "").toLowerCase()) || S.plans[0];
    if (!m) { m = { id: uid("m"), code: newCode(), name, phone: ph, gender: "M", joined: joined || TODAY, plan: p.id, start: from || "", end: to || "", trainer: null, notes: "Imported" }; S.members.push(m); added++; }
    if (+amt) { S.payments.push({ id: uid("p"), no: nextNo(), date: paidOn || from || TODAY, memberId: m.id, planId: p.id, from: from || "", to: to || "", list: +amt, discount: 0, discReason: "", amount: +amt, mode: mode || "Cash", by: "owner", note: "Imported", void: false }); pays++;
      if (!m.end || (to && to > m.end)) { m.end = to; m.start = from; m.plan = p.id; } } });
  log("Imported CSV", `${added} members, ${pays} payments`); save(); toast(`Imported ${added} members and ${pays} payments`); shell();
}

/* ---------- HELP (Infinity support) ---------- */
const SUPPORT = [["+91 79864 04564", "917986404564"], ["+91 98771 68353", "919877168353"]];
function helpSheet(){
  sheet(`<h2>Need help?<button class="x" data-x>✕</button></h2>
    <p style="color:var(--soft);font-size:14px;margin-top:6px">Call or WhatsApp <b>Infinity Technologies</b>, the team that runs this system. For the owner and management.</p>
    ${SUPPORT.map(([t, n]) => `<div class="card" style="margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:18px;flex:1">${t}</b><a class="btn acc" href="tel:+${n}">${ic("phone")}Call</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent("Hi Infinity, I need help with the Rhino's Gym system.")}">${ic("wa")}WhatsApp</a></div>`).join("")}
    <p style="font-size:12.5px;color:var(--faint);margin-top:12px">Tell us which screen you are on and what happened. A screenshot helps.</p>`);
}

/* ---------- NOTIFICATIONS ---------- */
const seenKey = () => "rgm_seen_" + (U ? U.role : "");
const seenAt = () => { try { return +localStorage.getItem(seenKey()) || 0; } catch (e) { return 0; } };
const tsOf = (d, h = 10) => D(d).getTime() + h * 3600e3;
function feed(){ return memo("feed", feed0); }
function feed0(){
  const out = [], since = iso(addD(today(), -7)), own = isOwner();
  S.payments.filter(p => p.date >= since).forEach(p => { const m = member(p.memberId);
    out.push(p.void ? { ic: "❌", t: `Receipt ${p.no} cancelled`, s: `${inr(p.amount)} from ${m.name}. Cancelled by ${staffName(p.voidBy)}: “${p.voidReason}”`, ts: p.ts ? p.ts + 1 : tsOf(p.voidAt || p.date, 20), go: "payments", lvl: "bad" }
      : { ic: "💰", t: `${inr(p.amount)} received from ${m.name}`, s: `${plan(p.planId).name} · ${p.mode} · collected by ${staffName(p.by)}${p.discount ? ` · discount ${inr(p.discount)}` : ""}`, ts: p.ts || tsOf(p.date), go: "payments" }); });
  pendingForms().forEach(a => out.push({ ic: "📝", t: `New form: ${a.name}`, s: `${plan(a.plan).name} · ${a.payMode}`, ts: a.ts, go: "forms", lvl: "warn" }));
  (S.requests || []).filter(r => r.ts >= tsOf(since, 0)).forEach(r => out.push({ ic: RTYPE[r.type][0], t: `${RTYPE[r.type][1]}: ${r.machine ? r.machine + " · " : ""}${r.text}`, s: `From ${r.name}${r.rating ? " · " + "⭐".repeat(r.rating) : ""}`, ts: r.ts, go: "requests", lvl: r.type === "feedback" ? "" : "warn" }));
  if (own) { salaryDue().filter(x => x.payOn <= iso(addD(today(), 3))).forEach(x => out.push({ ic: "🧾", t: `Salary ${x.payOn < TODAY ? "overdue" : "due " + fmtS(x.payOn)}: ${x.s.name}`, s: `${inr(x.net)} for ${new Date(x.ym + "-01").toLocaleDateString("en-IN", { month: "long" })}`, ts: tsOf(TODAY, 8), go: "staff", lvl: "warn" }));
    S.closings.filter(c => c.diff < 0 && c.date >= since).forEach(c => out.push({ ic: "🚨", t: `Cash short ${inr(-c.diff)} on ${fmtS(c.date)}`, s: `Counted by ${staffName(c.by)}`, ts: tsOf(c.date, 22), go: "payments", lvl: "bad" })); }
  birthdays(0).forEach(b => out.push({ ic: "🎂", t: `Birthday today: ${b.who.name}`, s: "Send a wish from Follow-ups", ts: tsOf(TODAY, 7), go: "follow" }));
  return out.sort((a, b) => b.ts - a.ts).slice(0, 80);
}
function bellSheet(){
  const f = feed(), seen = seenAt();
  const el = sheet(`<h2>Notifications<button class="x" data-x>✕</button></h2>
    ${"Notification" in window && Notification.permission !== "granted" ? `<button class="btn ghost sm" id="npB" style="margin-top:8px">${ic("bell")}Turn on phone notifications</button>` : ""}
    <div style="margin-top:10px">${f.map(x => `<div class="al ${x.lvl || ""} ${x.ts > seen ? "unread" : ""}" data-gn="${x.go}" style="cursor:pointer"><i>${x.ic}</i><div><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div><small>${new Date(x.ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small></div>`).join("") || '<p class="empty">Nothing new</p>'}</div>`);
  try { localStorage.setItem(seenKey(), Date.now()); } catch (e) {}
  el.querySelectorAll("[data-gn]").forEach(r => r.onclick = () => { el.remove(); go(r.dataset.gn); });
  if ($("npB")) $("npB").onclick = () => Notification.requestPermission().then(p => toast(p === "granted" ? "Notifications on ✓" : "Notifications blocked in the browser"));
  setTimeout(() => { const b = document.querySelector(".bell .badge"); if (b) b.remove(); }, 50);
}
let notifiedAt = Date.now();
function notifyNew(){ if (!("Notification" in window) || Notification.permission !== "granted" || !U) return;
  feed().filter(x => x.ts > notifiedAt && x.ts <= Date.now() + 6e4).slice(0, 3).forEach(x => { try { new Notification(x.t, { body: x.s, icon: "../img/logo.png", tag: x.t }); } catch (e) {} }); notifiedAt = Date.now(); }

/* ---------- EASY HOME (big picture tiles) ---------- */
const easyOn = () => { try { return localStorage.getItem("rgm_easy2") === "1"; } catch (e) { return false; } };
function easyHome(M){
  const ms = TODAY.slice(0, 7), lp = live(), st = monthStats(ms), lm = monthStats(iso(addM(today(), -1)).slice(0, 7));
  const day = today().getDate(), lmSame = sum(lp.filter(p => p.date.slice(0, 7) === lm.ym && D(p.date).getDate() <= day), p => p.amount), pct = lmSame ? Math.round((st.inc - lmSame) / lmSame * 100) : 0;
  const A = alerts(), openReq = (S.requests || []).filter(r => r.status !== "done" && r.type !== "feedback").length, gone = notComing().length, due = salaryDue();
  const T = (emo, label, val, sub, goTo, color, big) => `<button class="etile ${big ? "big" : ""}" style="--c:${color}" data-go="${goTo}"><span class="emo">${emo}</span><span class="el">${label}</span><b class="num">${val}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
  M.innerHTML = `<div class="ehead"><div><h1>Sat Sri Akal 🙏</h1><p>${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}${S.demo ? ' <span class="demo-tag">DEMO DATA</span>' : ""}</p></div>
    <div class="acts"><button class="btn ghost sm" id="fullV">Full view</button><button class="btn acc" id="qCollect">${ic("plus")}Collect fee</button></div></div>
    <div class="etiles">
      ${T("💰", "Money today", inr(sum(lp.filter(p => p.date === TODAY), p => p.amount)), `${lp.filter(p => p.date === TODAY).length} receipts`, "payments", "#16a34a", 1)}
      ${T("📅", "This month", inr(st.inc), `${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct)}% vs same days last month`, "analytics", pct >= 0 ? "#0891b2" : "#dc2626", 1)}
      ${T("📈", "Profit this month", inr(st.prof), "so far, after expenses & salary", "analytics", st.prof >= 0 ? "#7c3aed" : "#dc2626")}
      ${T("🚨", "Problems to check", A.length, A.length ? "tap to see" : "all good", "dash-full", A.length ? "#dc2626" : "#16a34a")}
      ${T("👥", "Active members", S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).length, `${S.members.length} total`, "members", "#2563eb")}
      ${T("🔁", "Renewals due", S.members.filter(m => statusOf(m).k === "expiring").length, "next 7 days", "follow", "#ea580c")}
      ${T("😴", "Not coming", gone, "7+ days, send offer", "follow", "#db2777")}
      ${T("🎂", "Birthdays today", birthdays(0).length, "send wishes", "follow", "#f59e0b")}
      ${T("🧾", "Salary due", inr(sum(due, x => x.net)), due[0] ? `${due.length} staff · from ${fmtS(due[0].payOn)}` : "nothing due", "staff", "#475569")}
      ${T("🛠️", "Repairs & complaints", openReq, "open", "requests", openReq ? "#b45309" : "#16a34a")}
      ${T("📝", "New forms", pendingForms().length, "to approve", "forms", "#0d9488")}
      ${T("📞", "Enquiries to call", enqDue().length, "follow-ups today", "enq", enqDue().length ? "#ea580c" : "#16a34a")}
      ${T("🏆", "Competitions", (S.comps || []).filter(c => c.status === "active").length, "running now", "compete", "#ca8a04")}
    </div>
    <div class="card" style="margin-top:16px"><h3>Last 6 months <small>money in vs money out</small></h3>${barChart(last6())}</div>`;
  bindCommon(M); $("qCollect").onclick = () => collect(); $("fullV").onclick = () => { try { localStorage.setItem("rgm_easy2", "0"); } catch (e) {} go("dash"); };
  M.querySelectorAll('[data-go="dash-full"]').forEach(b => b.onclick = () => { try { localStorage.setItem("rgm_easy2", "0"); } catch (e) {} go("dash"); });
}

/* ---------- ANALYTICS ---------- */
function monthStats(ym){ const lp = live().filter(p => p.date.slice(0, 7) === ym);
  const inc = sum(lp, p => p.amount), exp = sum(S.expenses.filter(e => e.date.slice(0, 7) === ym), e => e.amount), sal = sum(S.salaryPays.filter(p => p.paidOn.slice(0, 7) === ym), p => p.net);
  return { ym, inc, exp, sal, out: exp + sal, prof: inc - exp - sal, newM: S.members.filter(m => (m.joined || "").slice(0, 7) === ym).length, rc: lp.length }; }
const ymBack = k => iso(addM(new Date(today().getFullYear(), today().getMonth(), 1), -k)).slice(0, 7);
const mName = ym => new Date(ym + "-01").toLocaleDateString("en-IN", { month: "short" });
function last6(){ return [5, 4, 3, 2, 1, 0].map(k => monthStats(ymBack(k))); }
function barChart(rows){ const mx = Math.max(1, ...rows.map(r => Math.max(r.inc, r.out)));
  return `<div class="bchart">${rows.map(r => `<div class="bc"><div class="bars2"><i style="height:${r.inc / mx * 100}%" title="In ${inr(r.inc)}"></i><i class="o" style="height:${r.out / mx * 100}%" title="Out ${inr(r.out)}"></i></div><b class="num ${r.prof < 0 ? "neg" : ""}">${r.prof < 0 ? "−" : ""}${Math.abs(Math.round(r.prof / 1000))}k</b><span>${mName(r.ym)}</span></div>`).join("")}</div>
  <div class="legend"><span><i></i>Money in</span><span><i class="o"></i>Money out</span><span>Number = profit</span></div>`; }
function cmp(label, a, b, aL, bL, noHist){ if (noHist) return `<div class="kpi"><span>${label}</span><b class="num">${inr(a)}</b><small>Not enough data from ${bL} to compare</small></div>`; const d = b ? Math.round((a - b) / b * 100) : 0;
  return `<div class="kpi"><span>${label}</span><b class="num">${inr(a)}</b><small><span class="tag ${d >= 0 ? "ok" : "bad"}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d)}%</span> ${aL} vs ${bL} ${inr(b)}</small></div>`; }
function analytics(){
  const M = $("main"), t = today(), day = t.getDate(), lp = live();
  const cur = monthStats(ymBack(0)), lm = monthStats(ymBack(1)), lmSame = sum(lp.filter(p => p.date.slice(0, 7) === lm.ym && D(p.date).getDate() <= day), p => p.amount);
  const qStart = k => { const q = Math.floor(t.getMonth() / 3) - k; return new Date(t.getFullYear(), q * 3, 1); };
  const qSum = (a, b) => sum(lp.filter(p => p.date >= iso(a) && p.date < iso(b)), p => p.amount);
  const thisQ = qSum(qStart(0), addD(t, 1)), lastQ = qSum(qStart(1), qStart(0)), prevQ = qSum(qStart(2), qStart(1));
  const qName = d => "Q" + (Math.floor(d.getMonth() / 3) + 1) + " " + String(d.getFullYear()).slice(2);
  const y = t.getFullYear(), ytd = sum(lp.filter(p => p.date >= y + "-01-01"), p => p.amount), lytd = sum(lp.filter(p => p.date >= (y - 1) + "-01-01" && p.date <= (y - 1) + TODAY.slice(4)), p => p.amount);
  const months12 = [...Array(12)].map((_, k) => monthStats(ymBack(11 - k)));
  const hrs = Array(24).fill(0); S.visits.filter(v => v.date >= iso(addD(t, -30))).forEach(v => hrs[+String(v.time).split(":")[0]]++); const hm = Math.max(1, ...hrs);
  const byPlan = {}; lp.filter(p => p.date >= iso(addM(t, -6))).forEach(p => byPlan[plan(p.planId).name] = (byPlan[plan(p.planId).name] || 0) + p.amount); const bpT = sum(Object.values(byPlan));
  const nm6 = months12.slice(-6), nmx = Math.max(1, ...nm6.map(r => r.newM));
  M.innerHTML = top("Analytics", "How the gym is doing, compared with before") +
  `<div class="kpis">${cmp("This month so far", cur.inc, lmSame, `1–${day} ${mName(cur.ym)}`, `1–${day} ${mName(lm.ym)}`)}${cmp("Last month", lm.inc, monthStats(ymBack(2)).inc, mName(lm.ym), mName(ymBack(2)))}
    ${cmp("Last quarter", lastQ, prevQ, qName(qStart(1)), qName(qStart(2)), !lp.some(p => p.date <= iso(addD(qStart(2), 15))))}${cmp("This year so far", ytd, lytd, String(y), String(y - 1) + " same dates", !lp.some(p => p.date <= (y - 1) + "-01-31"))}</div>
  <div class="card" style="margin-bottom:14px"><h3>Last 6 months <small>money in, money out, profit</small></h3>${barChart(last6())}</div>
  <div class="card" style="margin-bottom:14px"><h3>Last 12 months <small>fees collected</small></h3><div class="chart" style="height:150px">${months12.map(r => `<div title="${mName(r.ym)}: ${inr(r.inc)}"><i style="height:${r.inc / Math.max(1, ...months12.map(x => x.inc)) * 100}%"></i><span>${mName(r.ym)}</span></div>`).join("")}</div>
    <div class="tw" style="margin-top:10px"><table><thead><tr><th>Month</th><th class="r">Fees</th><th class="r">Expenses</th><th class="r">Salaries</th><th class="r">Profit</th><th class="r">New members</th></tr></thead><tbody>${months12.slice().reverse().map(r => `<tr><td>${new Date(r.ym + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</td><td class="r num">${inr(r.inc)}</td><td class="r num">${inr(r.exp)}</td><td class="r num">${inr(r.sal)}</td><td class="r num" style="color:var(--${r.prof < 0 ? "bad" : "ok"})">${inr(r.prof)}</td><td class="r">${r.newM}</td></tr>`).join("")}</tbody></table></div></div>
  <div class="grid g3"><div class="card"><h3>Busiest hours <small>last 30 days</small></h3><div class="chart" style="height:120px">${hrs.map((v, h) => `<div title="${h}:00 – ${v} visits"><i style="height:${v / hm * 100}%;background:${v / hm > .7 ? "#dc2626" : v / hm > .4 ? "#f59e0b" : "var(--acc)"}"></i><span>${h % 3 === 0 ? h : ""}</span></div>`).join("")}</div><p style="font-size:12.5px;color:var(--soft);margin-top:6px">Red = most crowded. Good time for more trainers on the floor.</p></div>
    <div class="card"><h3>New members <small>per month</small></h3><div class="bars">${nm6.map(r => `<div class="row"><span>${mName(r.ym)}</span><span class="t"><i style="width:${r.newM / nmx * 100}%"></i></span><b>${r.newM}</b></div>`).join("")}</div></div>
    <div class="card"><h3>Money by plan <small>last 6 months</small></h3><div class="bars">${Object.entries(byPlan).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span class="t"><i style="width:${v / bpT * 100}%"></i></span><b class="num">${Math.round(v / bpT * 100)}%</b></div>`).join("")}</div></div></div>`;
}

/* ---------- STAFF ATTENDANCE ---------- */
const nowHM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const mins = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + m; };
function attend(){
  const M = $("main"), A = S.staffAtt = S.staffAtt || [], st = S.staff.filter(s => s.active !== false), tdy = A.filter(a => a.date === TODAY);
  const rowToday = s => { const a = tdy.find(x => x.staffId === s.id), late = a && s.shiftIn ? mins(a.in) - mins(s.shiftIn) : 0;
    return `<tr><td><div class="person">${avatar(s.name)}<div><b>${esc(s.name)}</b><span>${esc(s.role)}${s.shiftIn ? " · shift " + s.shiftIn : ""}</span></div></div></td>
      <td>${a ? `<span class="tag ${late > 10 ? "warn" : "ok"}">In ${a.in}${late > 10 ? ` · ${late} min late` : ""}</span>${a.out ? ` <span class="tag">Out ${a.out}</span>` : ""}` : '<span class="tag bad">Not in yet</span>'}</td>
      <td class="r">${!a ? `<button class="btn sm ok" data-in="${s.id}">Mark in</button>` : !a.out ? `<button class="btn sm ghost" data-outt="${a.id}">Mark out</button>` : "✓"}</td></tr>`; };
  const ym = TODAY.slice(0, 7), days = [...new Set(S.visits.filter(v => v.date.slice(0, 7) === ym).map(v => v.date))].length || today().getDate();
  M.innerHTML = top("Staff attendance", "Who came on time today. When the fingerprint / face machine is connected, this fills in by itself.") +
  `<div class="card"><h3>Today <small>${tdy.length} of ${st.length} in</small></h3><div class="tw"><table><tbody>${st.map(rowToday).join("")}</tbody></table></div></div>
  ${isOwner() || U.role === "manager" ? `<div class="card" style="margin-top:14px"><h3>This month <small>${days} working days so far</small></h3><div class="tw"><table><thead><tr><th>Staff</th><th class="r">Present</th><th class="r">Absent</th><th class="r">Late (10+ min)</th><th class="r">Avg. in time</th>${isOwner() ? '<th class="r">Pay cut if absent</th>' : ""}</tr></thead><tbody>${st.map(s => { const r = A.filter(a => a.staffId === s.id && a.date.slice(0, 7) === ym), late = r.filter(a => s.shiftIn && mins(a.in) - mins(s.shiftIn) > 10).length, avg = r.length ? Math.round(sum(r, a => mins(a.in)) / r.length) : 0, abs = Math.max(0, days - r.length);
    return `<tr><td>${esc(s.name)}</td><td class="r">${r.length}</td><td class="r"><span class="tag ${abs > 2 ? "bad" : ""}">${abs}</span></td><td class="r"><span class="tag ${late > 3 ? "warn" : ""}">${late}</span></td><td class="r">${r.length ? `${String(Math.floor(avg / 60)).padStart(2, "0")}:${String(avg % 60).padStart(2, "0")}` : "—"}</td>${isOwner() ? `<td class="r num">${abs && s.salary ? inr(Math.round(s.salary / 30 * abs)) : "—"}</td>` : ""}</tr>`; }).join("")}</tbody></table></div>
    ${isOwner() ? '<p style="font-size:12.5px;color:var(--soft);margin-top:8px">“Pay cut if absent” is only a suggestion (salary ÷ 30 × absent days). You decide when paying the salary.</p>' : ""}</div>` : ""}`;
  M.querySelectorAll("[data-in]").forEach(b => b.onclick = () => { const s = S.staff.find(x => x.id === b.dataset.in); A.push({ id: uid("t"), staffId: s.id, date: TODAY, in: nowHM(), out: "", by: U.staffId }); log("Staff in", `${s.name} at ${nowHM()}`); save(); attend(); });
  M.querySelectorAll("[data-outt]").forEach(b => b.onclick = () => { const a = A.find(x => x.id === b.dataset.outt); a.out = nowHM(); log("Staff out", `${staffName(a.staffId)} at ${a.out}`); save(); attend(); });
}

/* ---------- REQUESTS: broken machines, complaints, suggestions, feedback ---------- */
const RTYPE = { repair: ["🛠️", "Machine broken"], complaint: ["😟", "Complaint"], suggestion: ["💡", "Suggestion"], feedback: ["⭐", "Feedback"] };
let rqTab = "open";
function requests(){
  const M = $("main"), R = (S.requests = S.requests || []).slice().sort((a, b) => b.ts - a.ts), fb = R.filter(r => r.type === "feedback" && r.rating), avg = fb.length ? (sum(fb, r => r.rating) / fb.length).toFixed(1) : "—";
  const list = R.filter(r => rqTab === "feedback" ? r.type === "feedback" : r.type !== "feedback" && (rqTab === "open" ? r.status !== "done" : r.status === "done"));
  M.innerHTML = top("Requests", "Broken machines, complaints and suggestions from members (sent from the gym website) and staff", `<button class="btn acc" id="addR">${ic("plus")}Add request</button>`) +
  `<div class="kpis"><div class="kpi ${R.filter(r => r.type === "repair" && r.status !== "done").length ? "bad" : "ok"}"><span>🛠️ Machines to fix</span><b>${R.filter(r => r.type === "repair" && r.status !== "done").length}</b></div><div class="kpi"><span>😟 Open complaints</span><b>${R.filter(r => r.type === "complaint" && r.status !== "done").length}</b></div><div class="kpi"><span>⭐ Member rating</span><b>${avg}</b><small>${fb.length} reviews</small></div><div class="kpi"><span>Repair cost this month</span><b class="num">${inr(sum(R.filter(r => r.cost && (r.closedAt || "").slice(0, 7) === TODAY.slice(0, 7)), r => r.cost))}</b></div></div>
  <div class="bar"><div class="chips" id="rqt">${[["open", "Open"], ["done", "Fixed / closed"], ["feedback", "Feedback"]].map(([k, t]) => `<button data-f="${k}" class="${rqTab === k ? "on" : ""}">${t}</button>`).join("")}</div></div>
  <div class="card">${list.map(r => `<div class="al ${r.status === "open" && r.type !== "feedback" ? "warn" : ""}" data-rq="${r.id}" style="cursor:pointer"><i>${RTYPE[r.type][0]}</i><div><b>${r.machine ? esc(r.machine) + ": " : ""}${esc(r.text)}${r.rating ? " " + "⭐".repeat(r.rating) : ""}</b><span>${RTYPE[r.type][1]} · ${esc(r.name)}${r.status !== "done" && r.type !== "feedback" ? ` · <b style="color:var(--${r.status === "open" ? "bad" : "warn"})">${r.status === "open" ? "Not started" : "Being fixed"}</b>` : r.cost ? ` · cost ${inr(r.cost)}` : ""}</span></div><small>${new Date(r.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></div>`).join("") || '<p class="empty">Nothing here ✓</p>'}</div>`;
  $("rqt").onclick = e => { const b = e.target.closest("button"); if (b) { rqTab = b.dataset.f; requests(); } };
  M.querySelectorAll("[data-rq]").forEach(x => x.onclick = () => reqSheet(x.dataset.rq));
  $("addR").onclick = () => { const el = sheet(`<h2>Add request<button class="x" data-x>✕</button></h2>
      <label class="f">Type<select id="rt">${Object.entries(RTYPE).filter(([k]) => k !== "feedback").map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join("")}</select></label>
      <label class="f">Machine / place (for repairs)<input id="rm" placeholder="e.g. Treadmill 2"></label><label class="f">What happened?<textarea id="rx"></textarea></label>
      <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="rs2">Save</button></div>`);
    $("rs2").onclick = () => { if (!$("rx").value.trim()) return toast("Write what happened"); S.requests.push({ id: uid("r"), ts: Date.now(), type: $("rt").value, name: U.name, phone: "", machine: $("rm").value.trim(), text: $("rx").value.trim(), status: "open" });
      log("Request added", `${RTYPE[$("rt").value][1]}: ${$("rx").value.trim()}`); save(); el.remove(); requests(); }; };
}
function reqSheet(id){
  const r = S.requests.find(x => x.id === id); if (!r) return;
  const el = sheet(`<h2>${RTYPE[r.type][0]} ${RTYPE[r.type][1]}<button class="x" data-x>✕</button></h2>
    <div class="card" style="margin-top:10px">${r.machine ? `<div class="mrow"><span>Machine</span><b>${esc(r.machine)}</b></div>` : ""}<div class="mrow"><span>Details</span><b style="white-space:normal">${esc(r.text)}</b></div>${r.rating ? `<div class="mrow"><span>Rating</span><b>${"⭐".repeat(r.rating)}</b></div>` : ""}
      <div class="mrow"><span>From</span><b>${esc(r.name)} ${r.phone ? "· " + esc(r.phone) : ""}</b></div><div class="mrow"><span>When</span><b>${new Date(r.ts).toLocaleString("en-IN")}</b></div>${r.note ? `<div class="mrow"><span>Note</span><b>${esc(r.note)}</b></div>` : ""}${r.cost ? `<div class="mrow"><span>Cost</span><b>${inr(r.cost)}</b></div>` : ""}</div>
    ${r.status !== "done" && r.type !== "feedback" ? `${r.type === "repair" ? `<div class="two"><label class="f">Repair cost (₹)<input id="rc" inputmode="numeric" placeholder="0"><small>Saved as an expense automatically</small></label><label class="f">Paid by<select id="rpm"><option>Cash</option><option>UPI</option><option>Bank</option></select></label></div>` : ""}<label class="f">Note<input id="rn" value="${esc(r.note || "")}" placeholder="e.g. technician coming tomorrow"></label>` : ""}
    <div class="foot-acts">${r.phone ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(r.phone, `Hi ${first(r.name)}, thank you for telling us. ${r.status === "done" || r.type === "feedback" ? "We have taken care of it. 🙏" : "We are working on it and will fix it soon. 🙏"} – Rhino's Gym`)}">${ic("wa")}Reply</a>` : ""}
      ${r.status === "open" && r.type !== "feedback" ? '<button class="btn ghost" id="rwork">Working on it</button>' : ""}${r.status !== "done" && r.type !== "feedback" ? `<button class="btn ok" id="rdone">${r.type === "repair" ? "Fixed ✓" : "Solved ✓"}</button>` : ""}</div>`);
  const upd = st => { r.note = $("rn") ? $("rn").value.trim() : r.note; r.status = st;
    if (st === "done") { r.closedAt = TODAY; const c = $("rc") ? +$("rc").value || 0 : 0;
      if (c) { r.cost = c; S.expenses.push({ id: uid("e"), date: TODAY, cat: "Equipment repair", amount: c, mode: $("rpm").value, note: `${r.machine || "Repair"}: ${r.text}`, by: U.staffId }); } }
    log("Request " + (st === "done" ? "closed" : "in progress"), `${RTYPE[r.type][1]}: ${r.machine ? r.machine + " · " : ""}${r.text}${r.cost ? " · cost " + inr(r.cost) : ""}`); save(); el.remove(); requests(); };
  if ($("rwork")) $("rwork").onclick = () => upd("working"); if ($("rdone")) $("rdone").onclick = () => upd("done");
}

/* ---------- COMPETITIONS & LEADERBOARD ---------- */
function board(c){ const best = {}; (S.scores || []).filter(x => x.compId === c.id).forEach(x => { const b = best[x.memberId]; if (!b || (c.better === "low" ? x.value < b.value : x.value > b.value)) best[x.memberId] = x; });
  return Object.values(best).sort((a, b) => c.better === "low" ? a.value - b.value : b.value - a.value); }
function visitBoard(){ const since = iso(addD(today(), -29)), n = {}; S.visits.filter(v => v.date >= since).forEach(v => n[v.memberId] = (n[v.memberId] || 0) + 1); return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 10); }
const medal = i => ["🥇", "🥈", "🥉"][i] || `<span class="rk">${i + 1}</span>`;
const shortName = n => { const p = String(n).split(" "); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); };
function compete(){
  const M = $("main"), C = (S.comps = S.comps || []), act = C.filter(c => c.status === "active"), done = C.filter(c => c.status !== "active").slice(-4).reverse();
  M.innerHTML = top("Competitions", "Members compete, the leaderboard shows on the gym website. Top members win prizes set by the owner.", `${isOwner() ? `<button class="btn ghost" id="newC">${ic("plus")}New competition</button>` : ""}<a class="btn acc" href="${pubLink("hub.html")}#board" target="_blank">${ic("trophy")}Open public leaderboard</a>`) +
  `<div class="grid g2">${act.map(c => { const b = board(c); return `<div class="card"><h3>${esc(c.name)} <small>prize: ${esc(c.prize || "—")}</small></h3>
      ${b.slice(0, 10).map((x, i) => `<div class="mrow"><span>${medal(i)} ${esc(member(x.memberId).name)}</span><b class="num">${x.value} ${esc(c.unit)}</b></div>`).join("") || '<p class="empty">No scores yet</p>'}
      <div class="acts" style="margin-top:10px"><button class="btn sm acc" data-sc="${c.id}">${ic("plus")}Add score</button>${isOwner() ? `<button class="btn sm ghost" data-end="${c.id}">Close & announce winners</button>` : ""}</div></div>`; }).join("")}
    <div class="card"><h3>🔥 Attendance champions <small>most visits, last 30 days</small></h3>${visitBoard().map(([id, n], i) => `<div class="mrow"><span>${medal(i)} ${esc(member(id).name)}</span><b>${n} visit${n > 1 ? "s" : ""}</b></div>`).join("") || '<p class="empty">No visits yet</p>'}</div></div>
  ${done.length ? `<div class="card" style="margin-top:14px"><h3>Past winners</h3>${done.map(c => `<div class="mrow"><span>${esc(c.name)} · ${mName(c.month)}</span><b>${(c.winners || []).map((w, i) => ["🥇", "🥈", "🥉"][i] + " " + esc(w)).join("  ")}</b></div>`).join("")}</div>` : ""}`;
  M.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => { const c = C.find(x => x.id === b.dataset.sc);
    const el = sheet(`<h2>Add score: ${esc(c.name)}<button class="x" data-x>✕</button></h2><label class="f">Member<select id="scm">${S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).sort((a, b) => a.name.localeCompare(b.name)).map(m => `<option value="${m.id}">${esc(m.name)} · ${esc(m.code)}</option>`).join("")}</select></label>
      <label class="f">Result (${esc(c.unit)})<input id="scv" inputmode="decimal"></label><p style="font-size:12.5px;color:var(--soft);margin-top:8px">A trainer should watch and count. Your name is saved with the score.</p><div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="scs">Save</button></div>`);
    $("scs").onclick = () => { const v = +$("scv").value; if (!v) return toast("Enter the result"); S.scores.push({ id: uid("sc"), compId: c.id, memberId: $("scm").value, value: v, date: TODAY, by: U.staffId }); log("Score added", `${c.name}: ${member($("scm").value).name} ${v} ${c.unit}`); save(); el.remove(); compete(); }; });
  M.querySelectorAll("[data-end]").forEach(b => b.onclick = () => { const c = C.find(x => x.id === b.dataset.end), w = board(c).slice(0, 3).map(x => member(x.memberId).name); if (!w.length) return toast("No scores yet");
    if (!confirm(`Close "${c.name}"? Winners: ${w.join(", ")}`)) return; c.status = "closed"; c.winners = w; log("Competition closed", `${c.name}: ${w.join(", ")}`); save(); compete();
    const txt = `🏆 ${c.name}: winners at Rhino's Gym!\n\n🥇 ${w[0] || ""}${w[1] ? "\n🥈 " + w[1] : ""}${w[2] ? "\n🥉 " + w[2] : ""}\n\nPrize: ${c.prize}. Congratulations! 💪\n#RhinosGym #Amritsar`;
    sheet(`<h2>Announce the winners<button class="x" data-x>✕</button></h2><textarea class="cap" readonly>${esc(txt)}</textarea><div class="foot-acts"><button class="btn ghost" onclick="navigator.clipboard.writeText(this.closest('.in').querySelector('textarea').value);this.textContent='Copied ✓'">Copy</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ic("wa")}Share</a></div>`); });
  if ($("newC")) $("newC").onclick = () => { const el = sheet(`<h2>New competition<button class="x" data-x>✕</button></h2><label class="f">Name<input id="cn2" placeholder="e.g. Pull-ups (max)"></label>
      <div class="two"><label class="f">Unit<select id="cu"><option>reps</option><option>kg</option><option>sec</option><option>min</option><option>km</option></select></label><label class="f">Winner is<select id="cb"><option value="high">Highest</option><option value="low">Lowest (e.g. fastest time)</option></select></label></div>
      <label class="f">Prize<input id="cpz" placeholder="e.g. 1 month free"></label><div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="cs2">Start</button></div>`);
    $("cs2").onclick = () => { if (!$("cn2").value.trim()) return toast("Enter a name"); C.push({ id: uid("c"), name: $("cn2").value.trim(), unit: $("cu").value, better: $("cb").value, month: TODAY.slice(0, 7), prize: $("cpz").value.trim(), status: "active" }); log("Competition started", $("cn2").value.trim()); save(); el.remove(); compete(); }; };
}

/* ---------- MUSIC: members request songs from the gym's playlist ---------- */
const song = id => (S.songs || []).find(x => x.id === id) || { title: "Unknown song", artist: "" };
function music(){
  const M = $("main"), Q = (S.queue = S.queue || []), now = Q.find(q => q.status === "playing"), next = Q.filter(q => q.status === "queued").sort((a, b) => a.ts - b.ts);
  M.innerHTML = top("Music", "Members pick songs from YOUR playlist on the gym website. Songs go in the line; the current song is never cut.", `<button class="btn acc" id="plB">${ic("music")}Start player on this device</button>`) +
  `<div class="grid g2"><div class="card"><h3>Now playing</h3>${now ? `<div class="np"><span class="disc">🎵</span><div><b>${esc(song(now.songId).title)}</b><span>${esc(song(now.songId).artist)} · asked by ${esc(now.name)}</span></div></div>` : '<p class="empty">Nothing playing</p>'}
      <h3 style="margin-top:16px">Up next <small>${next.length} in line</small></h3>${next.map((q, i) => `<div class="mrow"><span>${i + 1}. ${esc(song(q.songId).title)} <small style="color:var(--faint)">· ${esc(q.name)}</small></span><button class="btn sm ghost" data-rmq="${q.id}">Remove</button></div>`).join("") || '<p class="empty">Line is empty: the player plays the playlist in order</p>'}</div>
    <div class="card"><h3>Gym playlist <small>${(S.songs || []).length} songs</small></h3>${(S.songs || []).map(x => `<div class="mrow"><span>${esc(x.title)} <small style="color:var(--faint)">· ${esc(x.artist)}</small> ${x.yt ? "" : '<span class="tag warn">no link</span>'}</span>${isOwner() ? `<button class="btn sm ghost" data-rms="${x.id}">✕</button>` : ""}</div>`).join("")}
      ${isOwner() ? `<div class="two" style="margin-top:10px"><label class="f">Song name<input id="sgt"></label><label class="f">Singer<input id="sga"></label></div><label class="f">YouTube link (to play it)<input id="sgy" placeholder="https://youtu.be/…"></label><button class="btn sm acc" id="sgs" style="margin-top:10px">${ic("plus")}Add song</button>` : ""}
      <p style="font-size:12.5px;color:var(--soft);margin-top:10px">Rules: max 2 songs per person in the line, the same song can't be added twice, 20 songs max. Playing music in a gym needs a music licence (PPL/IPRS in India), which is the owner's responsibility.</p></div></div>`;
  $("plB").onclick = playerMode;
  M.querySelectorAll("[data-rmq]").forEach(b => b.onclick = () => { const q = Q.find(x => x.id === b.dataset.rmq); q.status = "removed"; log("Song removed", song(q.songId).title); save(); music(); });
  M.querySelectorAll("[data-rms]").forEach(b => b.onclick = () => { S.songs = S.songs.filter(x => x.id !== b.dataset.rms); save(); music(); });
  if ($("sgs")) $("sgs").onclick = () => { const t = $("sgt").value.trim(); if (!t) return toast("Enter the song name"); S.songs.push({ id: uid("so"), title: t, artist: $("sga").value.trim(), yt: $("sgy").value.trim() }); log("Song added", t); save(); music(); };
}

/* the gym speaker: plays the line in order; a new request never cuts the current song */
const ytId = u => (/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/.exec(u || "") || [])[1] || "";
function playerMode(){
  const el = document.createElement("div"); el.className = "player"; document.body.appendChild(el); let timer = null, yt = null, ytReady = false, stopped = false, pullT2 = setInterval(() => API && pull(), 8000);
  const Q = () => (S.queue = S.queue || []);
  const close = () => { stopped = true; clearInterval(timer); clearInterval(pullT2); try { yt && yt.destroy(); } catch (e) {} el.remove(); if (view === "music") music(); };
  function startNext(){
    let cur = Q().find(q => q.status === "playing");
    if (cur) { cur.status = "played"; cur.ended = Date.now(); }
    const nxt = Q().filter(q => q.status === "queued").sort((a, b) => a.ts - b.ts)[0];
    if (nxt) { nxt.status = "playing"; nxt.started = Date.now(); }
    else if ((S.songs || []).length) { const lastId = cur ? cur.songId : null, i = S.songs.findIndex(x => x.id === lastId); Q().push({ id: uid("q"), songId: S.songs[(i + 1) % S.songs.length].id, name: "Gym playlist", ts: Date.now(), status: "playing", started: Date.now() }); }
    save(); draw(true); }
  function draw(fresh){
    if (stopped) return; const cur = Q().find(q => q.status === "playing"), next = Q().filter(q => q.status === "queued").sort((a, b) => a.ts - b.ts), sg = cur ? song(cur.songId) : null, id = sg ? ytId(sg.yt) : "";
    el.innerHTML = `<button class="px" id="pxB">✕ Close player</button><div class="pin2"><div class="pl"><span class="disc big2">🎵</span><small>NOW PLAYING</small><h1>${sg ? esc(sg.title) : "—"}</h1><p>${sg ? esc(sg.artist) : ""}${cur ? " · asked by " + esc(cur.name) : ""}</p>
      <div id="ytbox"></div>${!id && sg ? '<div class="pbar"><i id="pbi"></i></div><p class="pdemo">Demo: no sound. Add a YouTube link to this song in the playlist to play it.</p>' : ""}<button class="btn ghost" id="skipB" style="margin-top:14px">Skip ⏭</button></div>
      <div class="pq"><h3>UP NEXT</h3>${next.slice(0, 8).map((q, i) => `<div><b>${i + 1}</b><span>${esc(song(q.songId).title)}<small>${esc(q.name)}</small></span></div>`).join("") || "<p>Playlist continues</p>"}<div class="preq">🎶 Request your song:<br><b>${esc(pubLink("hub.html"))}#music</b></div></div></div>`;
    $("pxB").onclick = close; $("skipB").onclick = () => { log("Song skipped", sg ? sg.title : ""); startNext(); };
    clearInterval(timer);
    if (!cur) { startNext(); return; }
    if (id) { const mk = () => { yt = new YT.Player("ytbox", { height: "200", width: "356", videoId: id, playerVars: { autoplay: 1, controls: 0 }, events: { onStateChange: e => { if (e.data === 0) startNext(); } } }); };
      if (window.YT && YT.Player) mk(); else { window.onYouTubeIframeAPIReady = mk; if (!ytReady) { ytReady = true; const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(sc); } } }
    else { const LEN = 40e3; timer = setInterval(() => { const p = (Date.now() - (cur.started || Date.now())) / LEN; const bi = $("pbi"); if (bi) bi.style.width = Math.min(100, p * 100) + "%"; if (p >= 1) startNext(); }, 500); } }
  draw(true);
  const qHtml = () => { const next = Q().filter(q => q.status === "queued").sort((a, b) => a.ts - b.ts); return `<h3>UP NEXT</h3>${next.slice(0, 8).map((q, i) => `<div><b>${i + 1}</b><span>${esc(song(q.songId).title)}<small>${esc(q.name)}</small></span></div>`).join("") || "<p>Playlist continues</p>"}<div class="preq">🎶 Request your song:<br><b>${esc(pubLink("hub.html"))}#music</b></div>`; };
  const watch = setInterval(() => { if (stopped) return clearInterval(watch); const pq = el.querySelector(".pq"); if (pq) { const h = qHtml(); if (pq.innerHTML !== h) pq.innerHTML = h; } }, 3000);
}

/* ---------- GROW: ready-made social media posts from the gym's own data ---------- */
const TIPS = ["Drink 3–4 litres of water a day. Your muscles are 75% water! 💧", "Sleep 7–8 hours. Muscles grow when you rest, not when you lift. 😴", "Warm up for 5–10 minutes before lifting heavy. It saves you from injury. 🔥", "Protein in every meal: dal, paneer, eggs, chicken, soya. 🥗", "Consistency beats intensity. 4 days a week, every week. 📅", "Form first, weight later. Ask our trainers to check your form. ✅"];
const TAGS = "#RhinosGym #Amritsar #AmritsarGym #FitnessAmritsar #GymLife #Punjab";
function grow(){
  const M = $("main"), wk = Math.floor(Date.now() / 6048e5), C = (S.comps || []).filter(c => c.status === "active"), vb = visitBoard(), bd = birthdays(7).filter(b => b.kind === "member"), five = (S.requests || []).filter(r => r.type === "feedback" && r.rating === 5);
  const newThisMonth = S.members.filter(m => (m.joined || "").slice(0, 7) === TODAY.slice(0, 7)).length, offer = (S.offers || [])[wk % Math.max(1, (S.offers || []).length)] || "Join this week and get a special price";
  const refs = {}; S.members.filter(m => m.ref).forEach(m => refs[m.ref] = (refs[m.ref] || 0) + 1); const topRef = Object.entries(refs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const posts = [
    ["Mon", "💪 Motivation Monday", `New week, new goals! 💪\nCome train at Rhino's Gym, Amritsar.\n\n${offer}.\n📞 ${S.gym.phone || "Call us"}\n${TAGS}`],
    ["Tue", "🏆 Leaderboard", C[0] && board(C[0])[0] ? `🏆 ${C[0].name}: this month's leaders at Rhino's Gym!\n\n${board(C[0]).slice(0, 3).map((x, i) => ["🥇", "🥈", "🥉"][i] + " " + shortName(member(x.memberId).name) + " – " + x.value + " " + C[0].unit).join("\n")}\n\nThink you can beat them? Prize: ${C[0].prize} 🔥\n${TAGS}` : ""],
    ["Wed", "📚 Fitness tip", `Tip of the week from our trainers:\n\n${TIPS[wk % TIPS.length]}\n\n${TAGS}`],
    ["Thu", "🔥 Most regular member", vb[0] ? `🔥 Most regular member of the last 30 days: ${shortName(member(vb[0][0]).name)} with ${vb[0][1]} visits!\nConsistency is the real secret. 👏\n${TAGS}` : ""],
    ["Fri", "⭐ What members say", five[0] ? `⭐⭐⭐⭐⭐ “${five[0].text}”\n– ${shortName(five[0].name)}, Rhino's Gym member\n\nCome see for yourself! 💪\n${TAGS}` : ""],
    ["Sat", "🎉 Offer of the week", `🎉 This week at Rhino's Gym:\n\n${offer}!\n\nWalk in or WhatsApp us. Limited time.\n${TAGS}`],
    ["Sun", "🙌 Welcome new members", `🙌 ${newThisMonth} new members joined the Rhino's Gym family this month. Welcome!\n${bd.length ? "🎂 Happy birthday this week to " + bd.slice(0, 3).map(b => first(b.who.name)).join(", ") + "!\n" : ""}${TAGS}`]
  ].filter(p => p[2]);
  M.innerHTML = top("Grow", "Ready-made posts written from your gym's own data: leaders, regular members, reviews, offers. Copy and post on Instagram, Facebook or WhatsApp Status.") +
  `<div class="kpis"><div class="kpi dark"><span>New members this month</span><b>${newThisMonth}</b></div><div class="kpi"><span>Active members</span><b>${S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).length}</b></div><div class="kpi"><span>Brought by referrals</span><b>${S.members.filter(m => m.ref).length}</b><small>members who came through a friend</small></div><div class="kpi"><span>Member rating</span><b>${(() => { const f = (S.requests || []).filter(r => r.rating); return f.length ? (sum(f, r => r.rating) / f.length).toFixed(1) + " ⭐" : "—"; })()}</b></div></div>
  <div class="grid g2">${posts.map(([d, t, cap]) => `<div class="card post"><h3>${t} <small>${d}</small></h3><textarea class="cap" readonly>${esc(cap)}</textarea><div class="acts" style="margin-top:8px"><button class="btn sm ghost" data-copy>Copy</button><a class="btn sm wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(cap)}">${ic("wa")}WhatsApp</a><a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.instagram.com/rhinosgym.amritsar/">Instagram</a></div></div>`).join("")}</div>
  <div class="card" style="margin-top:14px"><h3>🤝 Top referrers <small>reward them: free week, T-shirt</small></h3>${topRef.map(([id, n], i) => `<div class="mrow"><span>${medal(i)} ${esc(member(id).name)}</span><b>${n} friend${n > 1 ? "s" : ""} joined</b></div>`).join("") || '<p class="empty">No referrals yet. The client form asks “Who told you about us?”</p>'}</div>
  <p style="font-size:12.5px;color:var(--soft);margin-top:12px">These posts are filled in automatically from the gym's data. They are not AI. An AI version that writes new posts and replies to DMs every day can be added later (it has a monthly cost).</p>`;
  M.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => { const t = b.closest(".post").querySelector("textarea").value; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copied ✓")).catch(() => { b.closest(".post").querySelector("textarea").select(); document.execCommand("copy"); toast("Copied ✓"); }); });
}

/* ---------- phone notifications (free ntfy app) ---------- */
const NOTE_KINDS = [["payment", "💰 Every payment (amount, member, mode, who collected)"], ["cancel", "❌ Cancelled receipts"], ["cash", "🧾 Daily cash count / cash short"], ["expense", "💸 Expenses and salary paid"],
  ["request", "🛠️ Broken machines, complaints, feedback"], ["form", "📝 New client forms"], ["staff", "⏰ Staff coming late"], ["daily", "☀️ 9 AM and 🌙 10 PM daily summary"]];
/* ---------- eSSL face machine connection ---------- */
function machineCard(){ const d = S.device || {};
  return `<div class="card" style="margin-top:14px"><h3>Face / fingerprint machine <small>${d.seen ? "connected" : d.key ? "waiting for the first punch" : "not connected"}</small></h3>
    ${d.key ? `<div class="mrow"><span>Last punch received</span><b>${d.seen ? new Date(d.seen).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—"}</b></div>
      ${d.sn ? `<div class="mrow"><span>Machine serial no.</span><b>${esc(d.sn)}</b></div>` : ""}
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--hair)"><b style="font-size:14px">Portal → machine</b>
        <p style="color:var(--soft);font-size:13px;margin:4px 0 8px">New members and name changes go to the machine by themselves (ID + name). The member then scans their face at the machine once: Menu → User → find the ID → Face.</p>
        <label class="chk2"><input type="checkbox" id="dvSync" ${d.sync === false ? "" : "checked"}> Send new members and names to the machine</label>
        <label class="chk2"><input type="checkbox" id="dvBlock" ${d.block ? "checked" : ""}> Stop members at the machine after their fee ends</label>
        <label class="f" style="max-width:240px">Extra days allowed after the end date<input id="dvGrace" inputmode="numeric" value="${+d.grace || 0}"></label>
        ${d.lastSync ? `<div class="mrow"><span>Last reply from machine</span><b>${new Date(d.lastSync.ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })} · ${d.lastSync.ok} done${d.lastSync.bad ? ` · ${d.lastSync.bad} failed (code ${esc(d.lastSync.ret)})` : ""}</b></div>` : ""}
        <div class="mrow"><span>Waiting to go to the machine</span><b id="dvQ">—</b></div>
        <div class="acts" style="margin-top:8px"><button class="btn sm acc" id="dvSave">Save</button>${API ? '<button class="btn sm ghost" id="dvAll">Send all machine users again</button>' : ""}</div></div>
      ${(d.unknown || []).length ? `<div class="al warn"><i>?</i><div><b>Machine IDs not found in members or staff</b><span>${d.unknown.map(esc).join(", ")}. Give staff their machine ID in Staff → edit.</span></div></div>` : ""}
      <p style="color:var(--soft);font-size:13px;margin-top:8px">Members are matched by their member ID (same as on the machine). Staff are matched by the “Face-machine ID” in their staff profile.</p>
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Setup key (for Infinity)</summary><code style="user-select:all;font-size:13px;word-break:break-all">${esc(d.key)}</code></details>`
    : `<p style="color:var(--soft);font-size:13.5px">Connect the eSSL machine so member check-ins and staff in/out times come in by themselves.</p><button class="btn acc sm" id="devOn">Turn on machine connection</button>`}</div>`; }
function bindMachine(){ const d = S.device || {};
  if ($("dvSave")) $("dvSave").onclick = () => { const was = !!d.block; Object.assign(d, { sync: $("dvSync").checked, block: $("dvBlock").checked, grace: Math.max(0, Math.min(60, +$("dvGrace").value || 0)) }); S.device = d;
    log("Machine settings changed", `names ${d.sync ? "on" : "off"} · stop after fee ends ${d.block ? "on" : "off"} · ${d.grace} extra days`); save(); toast("Saved");
    if (API && d.block !== was) toast("Saved. Tap “Send all machine users again” so the machine gets the end dates."); };
  if (API && $("dvQ")) api("machineQueue").then(j => { if (j.ok && $("dvQ")) $("dvQ").textContent = `${j.waiting} waiting · ${j.done} sent${j.failed ? ` · ${j.failed} failed` : ""}`; }).catch(() => {});
  if ($("dvAll")) $("dvAll").onclick = async () => { if (!confirm("Send every member who has used the machine again (names and end dates)?")) return; await flush();
    try { const j = await api("machineResync", { which: "used" }); toast(j.ok ? `${j.queued} members will go to the machine in the next few minutes` : (j.error || "Failed")); } catch (e) { toast("No internet"); } };
if ($("devOn")) $("devOn").onclick = () => { S.device = { key: [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, "0")).join("") }; log("Machine connection turned on", ""); save(); settings(); }; }
function notifyCard(){ const n = S.notify = S.notify || {}; if (!n.topic) { n.topic = "rhinos-" + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8); save(); }
  return `<div class="card" style="margin-top:14px"><h3>📲 Phone notifications <small>${n.off ? "off" : "on"}</small></h3>
    <p style="color:var(--soft);font-size:13.5px">Every important thing pops up on the owner's phone instantly, even when this app is closed. Free, no monthly cost.</p>
    <ol style="font-size:13.5px;margin:10px 0 0 18px;line-height:1.7"><li>Install the free <b>ntfy</b> app: <a href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Android</a> · <a href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">iPhone</a></li>
      <li>Open it, tap <b>+</b>, type this private name and tap Subscribe:<br><code style="font-size:15px;background:var(--bg);padding:4px 8px;border-radius:6px;user-select:all">${esc(n.topic)}</code></li><li>Tap “Send test” below. Your phone should ring.</li></ol>
    <div class="acts" style="margin-top:10px"><button class="btn acc sm" id="ntTest">Send test</button><button class="btn ghost sm" id="ntOff">${n.off ? "Turn on" : "Turn off"}</button><button class="btn ghost sm" id="ntNew">New private name</button></div>
    <div style="margin-top:12px">${NOTE_KINDS.map(([k, t]) => `<label class="chk2"><input type="checkbox" data-nk="${k}" ${n.mute && n.mute[k] ? "" : "checked"}> ${t}</label>`).join("")}</div>
    <p style="font-size:12px;color:var(--faint);margin-top:8px">Keep the private name secret. Anyone who knows it can read these alerts.</p></div>`; }
function bindNotify(){ const n = S.notify;
  $("ntTest").onclick = async () => { let ok;
    if (API) { try { await flush(); ok = (await api("notifyTest")).ok; } catch (e) { ok = false; } }
    else ok = await sendNtfy("✅ Rhino's Gym notifications are ON", "You will get a pop-up for every payment, cancelled receipt, cash count, expense, form and complaint.", 4);
    toast(ok ? "Sent. Check the phone 📲" : "Could not send. Check the internet"); };
  $("ntOff").onclick = () => { n.off = !n.off; log("Notifications " + (n.off ? "off" : "on"), ""); save(); settings(); };
  $("ntNew").onclick = () => { if (!confirm("Make a new private name? The phone must subscribe again.")) return; n.topic = ""; save(); settings(); };
  document.querySelectorAll("[data-nk]").forEach(c => c.onchange = () => { n.mute = n.mute || {}; n.mute[c.dataset.nk] = !c.checked; save(); }); }

/* ---------- start ---------- */
load();
try { U = JSON.parse(sessionStorage.getItem("rgm_user")); } catch (e) {}
if (U && API && !sessionStorage.getItem("rgm_tok")) U = null;
if (U) { view = isOwner() ? "dash" : "check"; shell(); if (API) { startSync(); if (needFull) pull(true); else { pull(); flush(); } } } else login();
})();
