/* Rhino's Gym Manager
   Members, fees, receipts, check-ins, staff salaries, expenses, daily cash closing, reports and a full audit trail.
   Demo version: data lives in this browser (localStorage). The live version keeps it on a shared server. */
(function(){
"use strict";
const KEY = "rgm_v1";
const $ = id => document.getElementById(id), app = $("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inr = n => (n < 0 ? "−₹" : "₹") + Math.abs(Math.round(n || 0)).toLocaleString("en-IN");
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TODAY = iso(today());
const D = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const fmt = s => s ? D(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtS = s => s ? D(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—";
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
const LIVE = "rgm_live", SNAP = "rgm_snap", SYNC_COLS = ["members", "payments", "visits", "expenses", "salaryPays", "advances", "closings", "applications", "staff", "plans", "audit"], SYNC_KV = ["settings", "gym", "offers"];
let snap = { c: {}, kv: {} }, lastPull = 0, busy = false, syncErr = "", pullT = null;
const emptyState = () => ({ v: 1, demo: false, gym: { name: "Rhino's Gym", phone: "" }, settings: { discountLimit: 500, currency: "₹" }, plans: [], staff: [], members: [], payments: [], visits: [], expenses: [], salaryPays: [], advances: [], closings: [], audit: [], applications: [], offers: [] });
async function api(action, body = {}){
  const r = await fetch(API, { method: "POST", body: JSON.stringify({ action, token: sessionStorage.getItem("rgm_tok"), ...body }) });
  const j = await r.json(); if (j.error === "SESSION_EXPIRED") { endSession(); toast("Please sign in again"); throw new Error(j.error); } return j; }
function load(){
  if (API) { try { S = JSON.parse(localStorage.getItem(LIVE)); snap = JSON.parse(localStorage.getItem(SNAP)) || snap; } catch (e) {} if (!S || !S.v) S = emptyState(); lastPull = S._pulled || 0; return; }
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || !S.v) { S = makeDemo(); save(); } }
function save(noSync){
  try { if (API) { localStorage.setItem(LIVE, JSON.stringify(S)); localStorage.setItem(SNAP, JSON.stringify(snap)); } else localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Could not save on this device"); }
  if (API && !noSync && U) { clearTimeout(save.t); save.t = setTimeout(flush, 400); } }
function pendingOps(){ const ops = []; SYNC_COLS.forEach(c => { const sc = snap.c[c] || {}; (S[c] || []).forEach(r => { if (r && r.id && sc[r.id] !== JSON.stringify(r)) ops.push({ col: c, rec: r }); }); });
  const kv = {}; if (isOwner()) SYNC_KV.forEach(k => { if (S[k] !== undefined && snap.kv[k] !== JSON.stringify(S[k])) kv[k] = S[k]; }); return { ops, kv }; }
function putRec(c, rec){ const a = S[c] = S[c] || [], i = a.findIndex(x => x.id === rec.id); if (i >= 0) a[i] = rec; else a.push(rec); (snap.c[c] = snap.c[c] || {})[rec.id] = JSON.stringify(rec); }
async function flush(){
  if (!API || !U || busy) return; const { ops, kv } = pendingOps(); if (!ops.length && !Object.keys(kv).length) { syncPill(); return; }
  busy = true; syncPill();
  try { const part = ops.slice(0, 80), j = await api("push", { ops: part, kv });
    if (!j.ok) throw new Error(j.error || "Save failed");
    part.forEach(o => (snap.c[o.col] = snap.c[o.col] || {})[o.rec.id] = JSON.stringify(o.rec));
    Object.keys(kv).forEach(k => snap.kv[k] = JSON.stringify(kv[k]));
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
    Object.entries(j.data || {}).forEach(([c, rows]) => rows.forEach(r => { if (mine.has(c + ":" + r.id)) return; const cur = (S[c] || []).find(x => x.id === r.id); if (!cur || JSON.stringify(cur) !== JSON.stringify(r)) changed = true; putRec(c, r); }));
    Object.entries(j.kv || {}).forEach(([k, v]) => { if (JSON.stringify(S[k]) !== JSON.stringify(v)) changed = true; S[k] = v; snap.kv[k] = JSON.stringify(v); });
    lastPull = S._pulled = j.now; syncErr = ""; save(true); syncPill();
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
function log(action, detail){ S.audit.push({ id: uid("l"), ts: Date.now(), who: U ? U.name : "System", role: U ? U.role : "", action, detail }); }
const staffName = id => id === "owner" ? "Owner" : (S.staff.find(s => s.id === id) || {}).name || "—";
const member = id => S.members.find(m => m.id === id) || { name: "Deleted member", phone: "" };
const plan = id => S.plans.find(p => p.id === id) || { name: id, price: 0, months: 1 };
const live = () => S.payments.filter(p => !p.void);
const statusOf = m => { if (!m.end) return { k: "none", t: "No plan", c: "" };
  const left = daysBetween(TODAY, m.end);
  if (left < 0) return { k: "expired", t: `Expired ${fmtS(m.end)}`, c: "bad", left };
  if (left <= 7) return { k: "expiring", t: left === 0 ? "Ends today" : `${left} day${left > 1 ? "s" : ""} left`, c: "warn", left };
  return { k: "active", t: `Till ${fmtS(m.end)}`, c: "ok", left }; };
const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
const inRange = (d, a, b) => d >= a && d <= b;
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2600); }
const waLink = (phone, text) => `https://wa.me/${String(phone).replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(text)}`;

const lastVisit = id => S.visits.reduce((m, v) => v.memberId === id && v.date > m ? v.date : m, "");
const nextBday = dob => { if (!dob) return null; const t = today(), [, mo, d] = dob.split("-").map(Number); let b = new Date(t.getFullYear(), mo - 1, d); if (b < t) b = new Date(t.getFullYear() + 1, mo - 1, d); return Math.round((b - t) / 864e5); };
const ageOf = dob => { if (!dob) return ""; const b = D(dob), t = today(); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
function birthdays(within){ const out = [];
  S.members.forEach(m => { const n = nextBday(m.dob); if (n !== null && n <= within) out.push({ who: m, kind: "member", n }); });
  S.staff.filter(s => s.active).forEach(s => { const n = nextBday(s.dob); if (n !== null && n <= within) out.push({ who: s, kind: "staff", n }); });
  return out.sort((a, b) => a.n - b.n); }
function notComing(){ const cut = iso(addD(today(), -7));
  return S.members.filter(m => ["active", "expiring"].includes(statusOf(m).k)).map(m => ({ m, last: lastVisit(m.id) || m.start })).filter(x => x.last && x.last < cut).sort((a, b) => a.last.localeCompare(b.last)); }

/* ---------- alerts: what the owner should look at ---------- */
function alerts(){
  const out = [], since = iso(addD(today(), -30));
  S.payments.filter(p => p.void && (p.voidAt || p.date) >= since).forEach(p => out.push({ lvl: "bad", t: `Receipt ${p.no} cancelled by ${staffName(p.voidBy)}`, s: `${inr(p.amount)} ${p.mode} from ${member(p.memberId).name}. Reason: “${p.voidReason}”`, d: p.voidAt || p.date }));
  S.payments.filter(p => !p.void && p.discount > S.settings.discountLimit && p.date >= since).forEach(p => out.push({ lvl: "warn", t: `Big discount ${inr(p.discount)} by ${staffName(p.by)}`, s: `${member(p.memberId).name}, ${plan(p.planId).name}. Reason: “${p.discReason || "none"}”`, d: p.date }));
  S.closings.filter(c => c.diff && c.date >= since).forEach(c => out.push({ lvl: c.diff < 0 ? "bad" : "warn", t: `Cash ${c.diff < 0 ? "short" : "extra"} ${inr(Math.abs(c.diff))} on ${fmtS(c.date)}`, s: `Should be ${inr(c.expected)}, counted ${inr(c.counted)} by ${staffName(c.by)}${c.note ? ". “" + c.note + "”" : ""}`, d: c.date }));
  for (let i = 1; i <= 10; i++) { const d = iso(addD(today(), -i)); const cashIn = sum(S.payments.filter(p => p.date === d && p.mode === "Cash" && !p.void), p => p.amount);
    if (cashIn && !S.closings.some(c => c.date === d)) out.push({ lvl: "warn", t: `Cash not closed on ${fmtS(d)}`, s: `${inr(cashIn)} cash came in, nobody counted it at day end`, d }); }
  const bad = {}; S.visits.filter(v => v.date >= since).forEach(v => { const m = member(v.memberId); const paid = S.payments.some(p => !p.void && p.memberId === m.id && p.planId !== "PT" && inRange(v.date, p.from, p.to));
    if (!paid) (bad[m.id] = bad[m.id] || []).push(v); });
  Object.entries(bad).forEach(([id, vs]) => { const m = member(id); vs.sort((a, b) => b.date.localeCompare(a.date)); const by = [...new Set(vs.map(v => staffName(v.by)))].join(", ");
    out.push({ lvl: "bad", t: `${m.name} trained ${vs.length} time${vs.length > 1 ? "s" : ""} without a paid membership`, s: `Last on ${fmtS(vs[0].date)}, checked in by ${by}. No paid plan covers ${vs.length > 1 ? "these days" : "this day"}. Fee may have been taken and not entered`, d: vs[0].date }); });
  return out.sort((a, b) => b.d.localeCompare(a.d));
}

/* ---------- login ---------- */
function login(){
  app.innerHTML = `<div class="login"><div class="box">
    <div class="brand"><img src="../img/logo.png" alt=""><div><b>Rhino's Gym Manager</b><small>Fees · members · staff · cash</small></div></div>
    <h1>Sign in</h1>
    <div class="seg" id="role"><button data-r="owner" class="on">Owner</button><button data-r="manager">Manager</button><button data-r="desk">Front desk</button></div>
    <input class="pin" id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" aria-label="PIN">
    <button class="btn acc" id="go" style="width:100%;height:48px;margin-top:12px">Sign in</button>
    <p class="hint">${API ? "Online · data is saved in the gym's own Google Sheet" : "Demo PINs: Owner 0000 · Manager 1111 · Front desk 2222"}</p></div></div>`;
  let role = "owner";
  $("role").onclick = e => { const b = e.target.closest("button"); if (!b) return; role = b.dataset.r; $("role").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); $("pin").focus(); };
  const go = async () => { const pin = $("pin").value, st = S.settings;
    if (API) { $("go").disabled = true; $("go").textContent = "Signing in…";
      try { const j = await api("login", { role, pin }); if (!j.ok) { toast(j.error || "Wrong PIN"); $("pin").value = ""; return; }
        sessionStorage.setItem("rgm_tok", j.token); U = j.user; sessionStorage.setItem("rgm_user", JSON.stringify(U));
        app.innerHTML = '<div class="login"><div class="box"><h1>Loading the gym&#39;s data…</h1></div></div>'; await pull(true); startSync(); view = isOwner() ? "dash" : "check"; shell(); }
      catch (e) { toast("No internet. Try again."); } finally { if ($("go")) { $("go").disabled = false; $("go").textContent = "Sign in"; } } return; }
    const ok = role === "owner" ? pin === st.ownerPin : role === "manager" ? pin === st.managerPin : pin === st.deskPin;
    if (!ok) { toast("Wrong PIN"); $("pin").value = ""; return; }
    const sid = role === "owner" ? "owner" : (S.staff.find(s => s.role === (role === "manager" ? "Manager" : "Front desk")) || {}).id || role;
    U = { role, staffId: sid, name: role === "owner" ? "Owner" : staffName(sid) };
    sessionStorage.setItem("rgm_user", JSON.stringify(U)); log("Signed in", U.name); save(); view = isOwner() ? "dash" : "check"; shell(); };
  $("go").onclick = go; $("pin").addEventListener("keydown", e => { if (e.key === "Enter") go(); }); $("pin").focus();
}

/* ---------- shell ---------- */
let view = "dash";
const TABS = [["dash", "Home", "dash"], ["members", "Members", "members"], ["payments", "Fees & receipts", "pay"], ["check", "Check-in", "check"], ["follow", "Follow-ups", "heart"], ["forms", "Client forms", "form"],
  ["staff", "Staff & salary", "staff", 1], ["expenses", "Expenses", "exp"], ["reports", "Reports", "rep", 1], ["audit", "Audit log", "audit", 1], ["settings", "Settings", "set", 1]];
function badge(v, nA){ const n = v === "dash" ? nA : v === "forms" ? pendingForms().length : v === "follow" ? birthdays(0).length : 0; return n ? `<span class="badge">${n}</span>` : ""; }
const pendingForms = () => (S.applications || []).filter(a => a.status === "pending");
function shell(){
  const tabs = TABS.filter(t => !t[3] || isOwner()), nA = isOwner() ? alerts().length : 0;
  app.innerHTML = `<div class="shell"><aside class="side">
      <div class="brand"><img src="../img/logo.png" alt=""><div><b>Rhino's Gym</b><small>Manager${S.demo ? ' <span class="demo-tag">DEMO</span>' : ""}</small></div></div>
      <nav class="nav">${tabs.map(t => `<button data-v="${t[0]}" class="${view === t[0] ? "on" : ""}">${ic(t[2])}${t[1]}${badge(t[0], nA)}</button>`).join("")}</nav>
      <div class="who">${avatar(U.name)}<div><b>${esc(U.name)}</b><span>${U.role === "owner" ? "Owner" : U.role === "manager" ? "Manager" : "Front desk"}</span></div><button id="out">Sign out</button></div></aside>
    <main class="main" id="main"></main></div><div id="syncpill" class="syncpill" hidden></div>
    <nav class="tabbar">${tabs.map(t => `<button data-v="${t[0]}" class="${view === t[0] ? "on" : ""}">${ic(t[2])}${t[1].split(" ")[0]}${badge(t[0], nA)}</button>`).join("")}</nav>`;
  app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { view = b.dataset.v; shell(); scrollTo(0, 0); });
  $("out").onclick = async () => { if (API) { if (pendingOps().ops.length) { await flush(); if (pendingOps().ops.length && !confirm("Some changes are not saved online yet (no internet). Sign out anyway? They will be lost.")) return; } api("logout").catch(() => {}); endSession(); return; }
    log("Signed out", U.name); save(); U = null; sessionStorage.removeItem("rgm_user"); login(); };
  syncPill();
  ({ dash, members, payments, check, follow, forms, staff, expenses, reports, audit, settings })[view]();
}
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
  const A = alerts();
  const days = [...Array(30)].map((_, i) => { const d = iso(addD(today(), i - 29)); return [d, sum(lp.filter(p => p.date === d), p => p.amount)]; }), mx = Math.max(1, ...days.map(x => x[1]));
  const byCol = {}; lp.filter(p => p.date.slice(0, 7) === ms).forEach(p => byCol[p.by] = (byCol[p.by] || 0) + p.amount);
  const byMode = { Cash: 0, UPI: 0, Card: 0 }; lp.filter(p => p.date.slice(0, 7) === ms).forEach(p => byMode[p.mode] = (byMode[p.mode] || 0) + p.amount);
  const net = monthIn - expM - salPaidM;
  M.innerHTML = top(`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}`, new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (S.demo ? ' <span class="demo-tag">DEMO DATA</span>' : ""),
    `<button class="btn ghost" data-go="reports">${ic("rep")}Reports</button><button class="btn acc" id="qCollect">${ic("plus")}Collect fee</button>`) +
  `<div class="kpis">
    <div class="kpi dark"><span>Collected today</span><b class="num">${inr(todayIn)}</b><small>${lp.filter(p => p.date === TODAY).length} receipts</small></div>
    <div class="kpi"><span>This month</span><b class="num">${inr(monthIn)}</b><small>Last month ${inr(lastIn)}</small></div>
    <div class="kpi ${net < 0 ? "bad" : "ok"}"><span>Profit this month so far</span><b class="num">${inr(net)}</b><small>after ${inr(expM)} expenses, ${inr(salPaidM)} salary</small></div>
    <div class="kpi ${A.length ? "bad" : "ok"}"><span>Alerts</span><b>${A.length}</b><small>last 30 days</small></div>
    <div class="kpi"><span>Active members</span><b>${act.length}</b><small>${S.members.length} on record</small></div>
    <div class="kpi"><span>Renewals in 7 days</span><b>${expiring.length}</b><small>${inr(sum(expiring, m => plan(m.plan).price))} expected</small></div>
    <div class="kpi ${expired.length ? "bad" : ""}"><span>Fees overdue</span><b>${expired.length}</b><small>members expired, not renewed</small></div>
    <div class="kpi"><span>Salary due next</span><b class="num">${inr(sum(due, x => x.net))}</b><small>${due.length} staff · ${due[0] ? "from " + fmtS(due[0].payOn) : "—"}</small></div>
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
  bindCommon(M); $("qCollect").onclick = () => collect();
}
function reminders(){ const out = [], f = pendingForms(), b = birthdays(0), nc = notComing();
  if (f.length) out.push({ lvl: "warn", i: "✎", t: `${f.length} new client form${f.length > 1 ? "s" : ""} to check`, s: f.map(a => a.name).join(", ") + ". Check the payment, then approve", go: "forms" });
  if (b.length) out.push({ lvl: "ok", i: "🎂", t: `Birthday today: ${b.map(x => x.who.name).join(", ")}`, s: "Send a wish on WhatsApp from Follow-ups", go: "follow" });
  if (isOwner()) salaryDue().filter(x => x.payOn <= iso(addD(today(), 3))).forEach(x => out.push({ lvl: x.payOn < TODAY ? "bad" : "warn", i: "₹", t: `Salary ${x.payOn < TODAY ? "overdue" : x.payOn === TODAY ? "due today" : "due " + fmtS(x.payOn)}: ${x.s.name} ${inr(x.net)}`, s: `${x.s.role} · for ${new Date(x.ym + "-01").toLocaleDateString("en-IN", { month: "long" })}`, go: "staff" }));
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
  root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { view = b.dataset.go; shell(); });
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
  S.staff.filter(s => s.active).forEach(s => {
    for (let k = 1; k >= 0; k--) { const mo = addM(today(), -k), ym = iso(mo).slice(0, 7);
      if (S.salaryPays.some(p => p.staffId === s.id && p.month === ym)) continue;
      if (D(s.joined) > new Date(mo.getFullYear(), mo.getMonth() + 1, 0)) continue;
      const payOn = iso(new Date(mo.getFullYear(), mo.getMonth() + 1, s.payDay));
      if (payOn > iso(addD(today(), 10))) continue;   // only payouts coming up in the next 10 days
      const adv = sum(S.advances.filter(a => a.staffId === s.id && !a.recovered), a => a.amount), comm = commissionFor(s, ym);
      out.push({ s, ym, payOn, base: s.salary, comm, adv, net: s.salary + comm - adv }); } });
  return out.sort((a, b) => a.payOn.localeCompare(b.payOn)); }

/* ---------- MEMBERS ---------- */
let mFilter = "all", mQ = "";
function members(){
  const M = $("main");
  const counts = { all: S.members.length }; S.members.forEach(m => { const k = statusOf(m).k; counts[k] = (counts[k] || 0) + 1; });
  M.innerHTML = top("Members", `${counts.all} members · ${(counts.active || 0) + (counts.expiring || 0)} active`, `<button class="btn acc" id="addM">${ic("plus")}New member</button>`) +
    `<div class="bar"><label class="search">${ic("search")}<input id="mq" placeholder="Search name, phone or ID" value="${esc(mQ)}"></label>
    <div class="chips" id="mf">${[["all", "All"], ["active", "Active"], ["expiring", "Expiring"], ["expired", "Expired"]].map(([k, t]) => `<button data-f="${k}" class="${mFilter === k ? "on" : ""}">${t} ${counts[k] || 0}</button>`).join("")}</div></div>
    <div class="card" id="mlist"></div>`;
  const draw = () => { const q = mQ.toLowerCase(); const list = S.members.filter(m => (mFilter === "all" || statusOf(m).k === mFilter) && (!q || (m.name + m.phone + m.code).toLowerCase().includes(q)))
      .sort((a, b) => (statusOf(a).left ?? 9999) - (statusOf(b).left ?? 9999));
    $("mlist").innerHTML = list.length ? `<div class="tw"><table><thead><tr><th>Member</th><th>Plan</th><th>Valid till</th><th class="r">Paid total</th><th class="hide-m">Phone</th><th>Trainer</th></tr></thead><tbody>${list.map(m => { const s = statusOf(m);
      return `<tr class="click" data-m="${m.id}"><td><div class="person">${avatar(m.name)}<div><b>${esc(m.name)}</b><span>${esc(m.code)} · since ${fmtS(m.joined)}</span></div></div></td><td>${esc(plan(m.plan).name)}</td><td><span class="tag ${s.c}">${s.t}</span></td><td class="r num">${inr(sum(live().filter(p => p.memberId === m.id), p => p.amount))}</td><td class="hide-m">${esc(m.phone)}</td><td>${m.trainer ? esc(staffName(m.trainer).split(" ")[0]) : "—"}</td></tr>`; }).join("")}</tbody></table></div>` : '<p class="empty">No members match</p>';
    bindCommon($("mlist")); };
  $("mq").oninput = e => { mQ = e.target.value; draw(); };
  $("mf").onclick = e => { const b = e.target.closest("button"); if (!b) return; mFilter = b.dataset.f; members(); };
  $("addM").onclick = () => memberForm(); draw();
}
function sheet(html){ const el = document.createElement("div"); el.className = "sheet"; el.innerHTML = `<div class="in">${html}</div>`; document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-x]")) el.remove(); }); return el; }
function memberSheet(id){
  const m = S.members.find(x => x.id === id); if (!m) return; const s = statusOf(m);
  const pays = S.payments.filter(p => p.memberId === id).sort((a, b) => b.date.localeCompare(a.date)), vis = S.visits.filter(v => v.memberId === id);
  const el = sheet(`<h2><span class="person">${avatar(m.name)}<span>${esc(m.name)}<small style="display:block;font-size:12.5px;color:var(--faint);font-weight:500">${esc(m.code)} · ${esc(m.phone)}</small></span></span><button class="x" data-x>✕</button></h2>
    <div class="status ${s.c || "warn"}"><div><b>${s.k === "expired" ? "Membership expired" : s.k === "none" ? "No membership" : "Membership active"}</b><span>${esc(plan(m.plan).name)} · ${fmt(m.start)} → ${fmt(m.end)}</span></div></div>
    <div class="card" style="margin-top:12px"><div class="mrow"><span>Joined</span><b>${fmt(m.joined)}</b></div>${m.dob ? `<div class="mrow"><span>Birthday</span><b>${D(m.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · age ${ageOf(m.dob)}${nextBday(m.dob) === 0 ? " 🎂 today" : ""}</b></div>` : ""}<div class="mrow"><span>Last visit</span><b>${lastVisit(m.id) ? fmt(lastVisit(m.id)) : "—"}</b></div>${m.goal ? `<div class="mrow"><span>Goal</span><b>${esc(m.goal)}</b></div>` : ""}${m.health ? `<div class="mrow"><span>Health</span><b style="color:var(--bad)">${esc(m.health)}</b></div>` : ""}${m.address ? `<div class="mrow"><span>Address</span><b>${esc(m.address)}</b></div>` : ""}${m.emergency ? `<div class="mrow"><span>Emergency contact</span><b>${esc(m.emergency)}</b></div>` : ""}<div class="mrow"><span>Total paid</span><b class="num">${inr(sum(pays.filter(p => !p.void), p => p.amount))}</b></div>
      <div class="mrow"><span>Visits (last 14 days)</span><b>${vis.filter(v => v.date >= iso(addD(today(), -14))).length}</b></div><div class="mrow"><span>Personal trainer</span><b>${m.trainer ? esc(staffName(m.trainer)) : "—"}</b></div>${m.notes ? `<div class="mrow"><span>Notes</span><b>${esc(m.notes)}</b></div>` : ""}</div>
    <div class="card" style="margin-top:12px"><h3>Payment history <small>${pays.length} receipts</small></h3>${pays.length ? `<div class="tw"><table><tbody>${pays.map(p => `<tr class="click ${p.void ? "void" : ""}" data-p="${p.id}"><td>${esc(p.no)}<br><span style="font-size:12px;color:var(--faint)">${fmtS(p.date)} · ${esc(staffName(p.by))}</span></td><td>${esc(plan(p.planId).name)}<br><span style="font-size:12px;color:var(--faint)">${fmtS(p.from)} → ${fmtS(p.to)}</span></td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">No payments yet</p>'}</div>
    <div class="foot-acts"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(m.phone, s.k === "expired" ? `Hi ${m.name.split(" ")[0]}, your Rhino's Gym membership ended on ${fmt(m.end)}. Renew today and keep your streak going! 💪` : `Hi ${m.name.split(" ")[0]}, your Rhino's Gym membership is valid till ${fmt(m.end)}. See you at the gym! 💪`)}">${ic("wa")}WhatsApp</a>
      <button class="btn ghost" id="mEdit">Edit</button><button class="btn acc" id="mPay">${s.k === "active" ? "Add payment" : "Renew"}</button></div>`);
  bindCommon(el); $("mPay").onclick = () => { el.remove(); collect(id); }; $("mEdit").onclick = () => { el.remove(); memberForm(id); };
}
function memberForm(id){
  const m = id ? S.members.find(x => x.id === id) : null;
  const el = sheet(`<h2>${m ? "Edit member" : "New member"}<button class="x" data-x>✕</button></h2>
    <label class="f">Full name<input id="fn" value="${esc(m?.name || "")}" autocomplete="off"></label>
    <div class="two"><label class="f">Phone<input id="fp" inputmode="tel" value="${esc(m?.phone || "")}"></label><label class="f">Gender<select id="fg"><option value="M">Male</option><option value="F" ${m?.gender === "F" ? "selected" : ""}>Female</option></select></label></div>
    <label class="f">Personal trainer (optional)<select id="ft"><option value="">None</option>${S.staff.filter(s => s.role === "Trainer").map(s => `<option value="${s.id}" ${m?.trainer === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
    <div class="two"><label class="f">Date of birth<input id="fdob" type="date" value="${esc(m?.dob || "")}"></label><label class="f">Emergency contact<input id="fem" inputmode="tel" value="${esc(m?.emergency || "")}"></label></div>
    <label class="f">Address<input id="fad" value="${esc(m?.address || "")}"></label>
    <div class="two"><label class="f">Goal<select id="fgo">${["", "Weight loss", "Muscle gain", "General fitness", "Strength", "Sports"].map(g => `<option ${m?.goal === g ? "selected" : ""}>${g}</option>`).join("")}</select></label><label class="f">Health issues<input id="fhe" value="${esc(m?.health || "")}" placeholder="e.g. knee pain, BP"></label></div>
    <label class="f">Notes<textarea id="fnote">${esc(m?.notes || "")}</textarea></label>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="fsave">${m ? "Save" : "Save & collect fee"}</button></div>`);
  $("fsave").onclick = () => { const name = $("fn").value.trim(), phone = $("fp").value.replace(/\D/g, "").slice(-10);
    const extra = () => ({ dob: $("fdob").value, emergency: $("fem").value.trim(), address: $("fad").value.trim(), goal: $("fgo").value, health: $("fhe").value.trim() });
    if (!name) return toast("Enter the name"); if (phone.length !== 10) return toast("Enter a 10-digit phone number");
    if (!m && S.members.some(x => x.phone === phone)) return toast("A member with this phone already exists");
    if (m) { const before = `${m.name}, ${m.phone}`; Object.assign(m, { name, phone, gender: $("fg").value, trainer: $("ft").value || null, notes: $("fnote").value.trim(), ...extra() }); log("Member edited", `${before} → ${name}, ${phone}`); save(); el.remove(); toast("Saved"); shell(); return; }
    const code = "RG" + String(101 + S.members.length).padStart(3, "0");
    const nm = { id: uid("m"), code, name, phone, gender: $("fg").value, joined: TODAY, plan: "P1", start: "", end: "", trainer: $("ft").value || null, notes: $("fnote").value.trim(), ...extra() };
    S.members.push(nm); log("Member added", `${code} ${name}`); save(); el.remove(); collect(nm.id); };
}

/* ---------- COLLECT FEE ---------- */
function collect(memberId){
  const lim = S.settings.discountLimit;
  const el = sheet(`<h2>Collect fee<button class="x" data-x>✕</button></h2>
    <label class="f">Member<select id="cm"><option value="">Choose a member…</option>${S.members.slice().sort((a, b) => a.name.localeCompare(b.name)).map(m => `<option value="${m.id}" ${m.id === memberId ? "selected" : ""}>${esc(m.name)} · ${esc(m.code)} · ${esc(m.phone)}</option>`).join("")}</select></label>
    <div id="cst"></div>
    <label class="f">Plan<select id="cp">${S.plans.map(p => `<option value="${p.id}">${esc(p.name)} · ${inr(p.price)}</option>`).join("")}</select><small>The price comes from the plan. Only the owner can change plan prices.</small></label>
    <div class="two"><label class="f">From<input id="cf" type="date"></label><label class="f">Till<input id="ct" type="date" readonly></label></div>
    <div class="two"><label class="f">Discount (₹)<input id="cd" inputmode="numeric" value="0"><small>Above ${inr(lim)} needs the owner's PIN</small></label><label class="f">Payment mode<select id="cmode"><option>UPI</option><option>Cash</option><option>Card</option></select></label></div>
    <label class="f" id="crw" hidden>Reason for discount<input id="cr" placeholder="e.g. Festival offer, student"></label>
    <label class="f" id="cow" hidden>Owner PIN (discount above ${inr(lim)})<input id="cop" type="password" inputmode="numeric" maxlength="4"></label>
    <label class="f">Note (optional)<input id="cn" placeholder="e.g. UPI ref no."></label>
    <label class="f" id="shw">Payment screenshot (optional)<input id="csh" type="file" accept="image/*"><small>Attach the UPI screenshot so the owner can match it with the bank</small></label>
    <div class="sumbox"><div><span>Plan price</span><b id="s1"></b></div><div><span>Discount</span><b id="s2"></b></div><div class="big"><span>To collect</span><b id="s3"></b></div></div>
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="csave">Save & make receipt</button></div>`);
  const upd = () => { const m = S.members.find(x => x.id === $("cm").value), p = plan($("cp").value);
    if (m) { const s = statusOf(m); $("cst").innerHTML = `<div class="status ${s.c || "warn"}" style="margin-top:10px"><div><b>${esc(m.name)}</b><span>${m.end ? `${esc(plan(m.plan).name)} ${s.k === "expired" ? "ended" : "valid till"} ${fmt(m.end)}` : "No plan yet"}</span></div></div>`; }
    else $("cst").innerHTML = "";
    if (!$("cf").dataset.touched) { const from = m && m.end && D(m.end) >= today() && !p.pt ? addD(D(m.end), 1) : today(); $("cf").value = iso(from); }
    $("ct").value = iso(addD(addM(D($("cf").value), p.months), -1));
    const d = Math.max(0, Math.min(p.price, +$("cd").value || 0));
    $("crw").hidden = !d; $("cow").hidden = !(d > lim && !isOwner());
    $("s1").textContent = inr(p.price); $("s2").textContent = d ? "− " + inr(d) : "—"; $("s3").textContent = inr(p.price - d); };
  ["cm", "cp", "cd"].forEach(i => $(i).addEventListener("input", upd));
  $("csh").onchange = e => shrink(e.target.files[0]).then(d => { el._shot = d; toast("Screenshot attached"); });
  $("cmode").onchange = () => $("shw").hidden = $("cmode").value === "Cash"; $("cf").addEventListener("input", () => { $("cf").dataset.touched = 1; upd(); });
  if (memberId) { const m = S.members.find(x => x.id === memberId); if (m && m.plan) $("cp").value = m.plan; }
  upd();
  $("csave").onclick = async () => { const m = S.members.find(x => x.id === $("cm").value), p = plan($("cp").value), d = Math.max(0, Math.min(p.price, +$("cd").value || 0));
    if (!m) return toast("Choose a member");
    if (d && !$("cr").value.trim()) return toast("Write the reason for the discount");
    if (d > lim && !isOwner()) { const pin = $("cop").value; let ok = false;
      if (API) { try { ok = (await api("verifyOwnerPin", { pin })).ok; } catch (e) { return toast("No internet: can't check the owner PIN"); } } else ok = pin === S.settings.ownerPin;
      if (!ok) return toast("Owner PIN needed for this discount"); }
    const pay = { id: uid("p"), no: nextNo(), date: TODAY, memberId: m.id, planId: p.id, from: $("cf").value, to: $("ct").value, list: p.price, discount: d, discReason: $("cr").value.trim(), amount: p.price - d,
      mode: $("cmode").value, by: U.staffId, note: $("cn").value.trim(), shot: el._shot || "", void: false, trainer: p.pt ? m.trainer : undefined, ts: Date.now() };
    S.payments.push(pay);
    if (!p.pt) { if (!m.start || D(pay.from) <= D(m.end || TODAY) || statusOf(m).k === "expired") m.start = m.start && statusOf(m).k !== "expired" ? m.start : pay.from; m.end = pay.to; m.plan = p.id; }
    log("Fee collected", `${pay.no} · ${m.name} · ${inr(pay.amount)} ${pay.mode}${d ? ` · discount ${inr(d)} (${pay.discReason})` : ""}`);
    save(); el.remove(); receiptSheet(pay.id, true); if (view !== "check") shell(); };
}
function shrink(file){ return new Promise(res => { if (!file) return res(""); const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); let q = .7, d = c.toDataURL("image/jpeg", q); while (d.length > 44000 && q > .2) { q -= .1; d = c.toDataURL("image/jpeg", q); } if (d.length > 44000) { const c2 = document.createElement("canvas"); c2.width = c.width / 2; c2.height = c.height / 2; c2.getContext("2d").drawImage(c, 0, 0, c2.width, c2.height); d = c2.toDataURL("image/jpeg", .5); } res(d); }; im.src = r.result; }; r.readAsDataURL(file); }); }
function receiptText(p){ const m = member(p.memberId);
  return `*Rhino's Gym: payment receipt*\nReceipt: ${p.no}\nDate: ${fmt(p.date)}\nMember: ${m.name} (${m.code || ""})\nPlan: ${plan(p.planId).name}\nValid: ${fmt(p.from)} to ${fmt(p.to)}\nAmount paid: ${inr(p.amount)} (${p.mode})${p.discount ? `\nDiscount: ${inr(p.discount)}` : ""}\nReceived by: ${staffName(p.by)}\n\nIf this does not match what you paid, please call the owner: ${S.gym.phone}`; }
function receiptSheet(id, fresh){
  const p = S.payments.find(x => x.id === id); if (!p) return; const m = member(p.memberId);
  const el = sheet(`<h2>${fresh ? "Payment saved ✓" : "Receipt"}<button class="x" data-x>✕</button></h2>
    <div class="receipt">${p.void ? '<span class="stamp">CANCELLED</span>' : ""}<div class="rn">${esc(p.no)} · ${fmt(p.date)}</div><div class="amt num">${inr(p.amount)}</div><div>${esc(m.name)} <span style="color:var(--faint)">· ${esc(m.code || "")}</span></div>
      <dl><dt>Plan</dt><dd>${esc(plan(p.planId).name)}</dd><dt>Valid</dt><dd>${fmt(p.from)} → ${fmt(p.to)}</dd><dt>Mode</dt><dd>${esc(p.mode)}</dd>${p.discount ? `<dt>Discount</dt><dd>${inr(p.discount)} · ${esc(p.discReason)}</dd>` : ""}<dt>Received by</dt><dd>${esc(staffName(p.by))}</dd>${p.note ? `<dt>Note</dt><dd>${esc(p.note)}</dd>` : ""}${p.shot ? `<dt>Screenshot</dt><dd><a href="${p.shot}" target="_blank"><img src="${p.shot}" alt="Payment screenshot" style="max-width:120px;border-radius:8px;border:1px solid var(--hair)"></a></dd>` : ""}
      ${p.void ? `<dt>Cancelled by</dt><dd>${esc(staffName(p.voidBy))}</dd><dt>Reason</dt><dd>${esc(p.voidReason)}</dd>` : ""}</dl></div>
    ${fresh ? `<p style="margin-top:14px;font-size:13px;color:var(--soft)">Send the receipt to the member now. It has the owner's number, so the member can check that the payment reached the gym.</p>` : ""}
    <div class="foot-acts"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(m.phone, receiptText(p))}">${ic("wa")}Send to member</a>${!p.void ? `<button class="btn ghost" id="rv">Cancel receipt</button>` : ""}</div>`);
  const rv = $("rv"); if (rv) rv.onclick = () => { const why = prompt("Why are you cancelling this receipt? The owner will see this."); if (!why || !why.trim()) return;
    Object.assign(p, { void: true, voidReason: why.trim(), voidBy: U.staffId, voidAt: TODAY }); log("Receipt cancelled", `${p.no} · ${m.name} · ${inr(p.amount)} · “${why.trim()}”`); save(); el.remove(); toast("Receipt cancelled. The owner can see it."); shell(); };
}

/* ---------- PAYMENTS ---------- */
let pRange = "month", pMode = "all", pBy = "all", pQ = "";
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
  <div class="card">${list.length ? `<div class="tw"><table><thead><tr><th>Receipt</th><th>Date</th><th>Member</th><th>Plan & period</th><th>Mode</th><th>By</th><th class="r">Amount</th></tr></thead><tbody>${list.map(p => `<tr class="click ${p.void ? "void" : ""}" data-p="${p.id}"><td>${esc(p.no)}</td><td>${fmtS(p.date)}</td><td>${esc(member(p.memberId).name)}</td><td>${esc(plan(p.planId).name)}<br><span style="font-size:12px;color:var(--faint)">${fmtS(p.from)} → ${fmtS(p.to)}</span></td><td>${esc(p.mode)}</td><td>${esc(staffName(p.by).split(" ")[0])}</td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount) + (p.discount ? `<br><span class="tag warn">−${inr(p.discount)}</span>` : "")}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty">No receipts in this range</p>'}</div>`;
  bindCommon(M);
  $("pr").onclick = e => { const x = e.target.closest("button"); if (!x) return; pRange = x.dataset.r; payments(); };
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
  const M = $("main"); const tv = S.visits.filter(v => v.date === TODAY).sort((a, b) => b.time.localeCompare(a.time));
  M.innerHTML = top("Check-in", `${tv.length} visits today. Search the member when they walk in.`, isOwner() ? "" : `<button class="btn acc" id="pc">${ic("plus")}Collect fee</button>`) +
  `<div class="grid g2"><div class="card"><label class="search" style="height:52px">${ic("search")}<input id="cq" placeholder="Name, phone or member ID" autocomplete="off" style="font-size:16px"></label><div id="cres"></div><div id="cout"></div></div>
   <div class="card"><h3>Today <small>${tv.length} in</small></h3>${tv.length ? `<div class="tw"><table><tbody>${tv.map(v => { const m = member(v.memberId), s = statusOf(m); return `<tr class="click" data-m="${m.id}"><td><div class="person">${avatar(m.name)}<div><b>${esc(m.name)}</b><span>${esc(v.time)} · by ${esc(staffName(v.by).split(" ")[0])}</span></div></div></td><td class="r"><span class="tag ${s.c}">${s.k === "expired" ? "Not paid" : "OK"}</span></td></tr>`; }).join("")}</tbody></table></div>` : '<p class="empty">Nobody yet</p>'}</div></div>`;
  bindCommon(M); if ($("pc")) $("pc").onclick = () => collect();
  $("cq").oninput = e => { const q = e.target.value.trim().toLowerCase(); if (q.length < 2) { $("cres").innerHTML = ""; return; }
    const list = S.members.filter(m => (m.name + m.phone + m.code).toLowerCase().includes(q)).slice(0, 6);
    $("cres").innerHTML = list.map(m => { const s = statusOf(m); return `<div class="mrow" style="cursor:pointer;align-items:center" data-ci="${m.id}"><span class="person">${avatar(m.name)}<span><b style="color:var(--ink)">${esc(m.name)}</b><span>${esc(m.code)} · ${esc(m.phone)}</span></span></span><span class="tag ${s.c}">${s.t}</span></div>`; }).join("") || '<p class="empty">No member found</p>';
    $("cres").querySelectorAll("[data-ci]").forEach(r => r.onclick = () => doCheck(r.dataset.ci)); };
  $("cq").focus();
}
function doCheck(id){
  const m = member(id), s = statusOf(m), t = new Date();
  S.visits.push({ id: uid("v"), memberId: id, date: TODAY, time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`, by: U.staffId });
  log("Check-in", `${m.name}${s.k === "expired" ? " (membership expired)" : ""}`); save();
  check();
  $("cout").innerHTML = s.k === "expired" || s.k === "none" ? `<div class="checkres" style="background:var(--badbg);color:var(--bad)">✕ ${esc(m.name)}: fee not paid<br><span style="font-size:13px;font-weight:500;color:var(--soft)">Membership ended ${fmt(m.end)}. Collect the fee before training. The owner can see this visit.</span><br><button class="btn bad" id="cfee" style="margin-top:10px">Collect fee now</button></div>`
    : `<div class="checkres" style="background:var(--okbg);color:var(--ok)">✓ Welcome, ${esc(m.name.split(" ")[0])}!<br><span style="font-size:13px;font-weight:500;color:var(--soft)">${s.t}</span></div>`;
  if ($("cfee")) $("cfee").onclick = () => collect(id);
}

/* ---------- FOLLOW-UPS: birthdays, members who stopped coming, expired, renewals ---------- */
let fTab = "gone";
const apiKey = () => (/\/macros\/s\/([^/]+)\/exec/.exec(API) || [])[1] || "";
const formLink = () => location.href.replace(/[^/]*([?#].*)?$/, "") + "join.html" + (API && !window.RGM_API && apiKey() ? "?k=" + apiKey() : "");
const first = n => String(n).split(" ")[0];
function follow(){
  const M = $("main"), gone = notComing(), bd = birthdays(7), exp = S.members.filter(m => { const s = statusOf(m); return s.k === "expired" && s.left > -60; }).sort((a, b) => b.end.localeCompare(a.end)), ren = S.members.filter(m => statusOf(m).k === "expiring").sort((a, b) => a.end.localeCompare(b.end));
  const offers = S.offers && S.offers.length ? S.offers : ["Come back this week and get a special discount"];
  M.innerHTML = top("Follow-ups", "Bring members back, wish birthdays, remind renewals. One tap opens WhatsApp with the message ready.") +
  `<div class="bar"><div class="chips" id="ft">${[["gone", "Stopped coming", gone.length], ["bday", "Birthdays", bd.length], ["exp", "Expired", exp.length], ["ren", "Renewals due", ren.length]].map(([k, t, n]) => `<button data-f="${k}" class="${fTab === k ? "on" : ""}">${t} ${n}</button>`).join("")}</div>
    ${fTab === "gone" || fTab === "exp" ? `<select id="off" class="btn ghost sm" style="max-width:100%">${offers.map((o, i) => `<option value="${i}">Offer: ${esc(o)}</option>`).join("")}</select>` : ""}</div>
  <div class="card" id="flist"></div>`;
  const off = () => offers[$("off") ? +$("off").value : 0];
  const msg = (kind, m, extra) => kind === "gone" ? `Hi ${first(m.name)}, we missed you at Rhino's Gym! 💔 You haven't come since ${fmt(extra)} and your streak is broken.\n\nSpecial offer for you: ${off()}.\n\nSee you at the gym! 💪`
    : kind === "bday" ? `Happy birthday ${first(m.name)}! 🎂🎉\nWishing you a strong, healthy year ahead.\n\nFrom all of us at Rhino's Gym 💪`
    : kind === "exp" ? `Hi ${first(m.name)}, your Rhino's Gym membership ended on ${fmt(m.end)}.\n\n${off()}.\n\nRenew today and get back on track! 💪`
    : `Hi ${first(m.name)}, your Rhino's Gym membership ends on ${fmt(m.end)}. Renew before it ends so your training doesn't break. 💪`;
  const row = (m, sub, kind, extra, isStaff) => { const c = m.contacted && m.contacted.kind === kind && m.contacted.date >= iso(addD(today(), -7)) ? m.contacted.date : "";
    return `<tr><td><div class="person ${isStaff ? "" : "click"}" ${isStaff ? "" : `data-m="${m.id}"`}>${avatar(m.name)}<div><b>${esc(m.name)}${isStaff ? ' <span class="tag">Staff</span>' : ""}</b><span>${sub}</span></div></div></td>
      <td class="r">${c ? `<span class="tag ok">Sent ${fmtS(c)}</span> ` : ""}<a class="btn sm wa" target="_blank" rel="noopener" data-k="${kind}" data-id="${m.id}" data-x2="${esc(extra || "")}" href="#">${ic("wa")}WhatsApp</a></td></tr>`; };
  const draw = () => { if (!$("flist")) return; let rows = "";
    if (fTab === "gone") rows = gone.map(x => row(x.m, `${lastVisit(x.m.id) ? "Last came " + fmtS(x.last) : "No visit since " + fmtS(x.last)} · ${daysBetween(x.last, TODAY)} days ago · paid till ${fmt(x.m.end)}`, "gone", x.last)).join("");
    if (fTab === "bday") rows = bd.map(x => row(x.who, `${x.n === 0 ? "🎂 Today" : x.n === 1 ? "Tomorrow" : "In " + x.n + " days"} · turns ${ageOf(x.who.dob) + (x.n === 0 ? 0 : 1)}`, "bday", "", x.kind === "staff")).join("");
    if (fTab === "exp") rows = exp.map(m => row(m, `Ended ${fmtS(m.end)} · ${esc(plan(m.plan).name)} · last came ${lastVisit(m.id) ? fmtS(lastVisit(m.id)) : "—"}`, "exp")).join("");
    if (fTab === "ren") rows = ren.map(m => row(m, `Ends ${fmtS(m.end)} · ${esc(plan(m.plan).name)}`, "ren")).join("");
    $("flist").innerHTML = (fTab === "gone" ? `<p style="font-size:13px;color:var(--soft);margin-bottom:8px">Members who have paid but not come for 7 days or more. A message with an offer often brings them back before they quit.</p>` : "") +
      (rows ? `<div class="tw"><table><tbody>${rows}</tbody></table></div>` : '<p class="empty">Nobody here ✓</p>');
    bindCommon($("flist"));
    $("flist").querySelectorAll("[data-k]").forEach(a => a.onclick = e => { const k = a.dataset.k, m = S.members.find(x => x.id === a.dataset.id) || S.staff.find(x => x.id === a.dataset.id);
      a.href = waLink(m.phone, msg(k, m, a.dataset.x2)); m.contacted = { date: TODAY, kind: k }; log("Follow-up sent", `${m.name} · ${{ gone: "stopped coming", bday: "birthday wish", exp: "expired", ren: "renewal reminder" }[k]}`); save(); setTimeout(draw, 300); }); };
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
    <div class="card" style="margin-top:10px">${[["Name", a.name], ["Phone", a.phone], ["Date of birth", a.dob ? fmt(a.dob) + " · age " + ageOf(a.dob) : "—"], ["Gender", a.gender === "F" ? "Female" : "Male"], ["Address", a.address], ["Emergency contact", a.emergency], ["Goal", a.goal], ["Health issues", a.health || "None"]].map(([k, v]) => `<div class="mrow"><span>${k}</span><b>${esc(v || "—")}</b></div>`).join("")}</div>
    <div class="sumbox"><div><span>${esc(p.name)} (${p.months} month${p.months > 1 ? "s" : ""})</span><b>${inr(p.price)}</b></div>${a.pt ? `<div><span>Personal trainer: ${esc(staffName(a.pt))}</span><b>${inr(plan("PT").price)}</b></div>` : ""}<div class="big"><span>Total</span><b>${inr(formTotal(a))}</b></div></div>
    <div class="card"><div class="mrow"><span>Payment</span><b>${esc(a.payMode)}</b></div>${a.utr ? `<div class="mrow"><span>UPI ref / UTR</span><b>${esc(a.utr)}</b></div>` : ""}${a.shot ? `<div class="mrow"><span>Screenshot</span><b><a href="${a.shot}" target="_blank"><img src="${a.shot}" style="max-width:140px;border-radius:8px"></a></b></div>` : ""}
      ${ex ? `<div class="mrow"><span>Already a member</span><b>${esc(ex.code)} · ${statusOf(ex).t}</b></div>` : ""}</div>
    ${a.status === "pending" ? `<label class="f">Payment received as<select id="am"><option ${a.payMode === "UPI" ? "selected" : ""}>UPI</option><option ${/Cash/.test(a.payMode) ? "selected" : ""}>Cash</option><option>Card</option></select><small>${a.payMode === "UPI" ? "Check the bank / UPI app that this amount really came in before approving." : "Collect the cash first, then approve."}</small></label>
    <div class="foot-acts"><button class="btn ghost" id="arj">Reject</button><button class="btn ok" id="aok">Payment received: approve</button></div>`
    : `<div class="status ${a.status === "approved" ? "ok" : "bad"}" style="margin-top:12px"><div><b>${a.status === "approved" ? "Approved" : "Rejected"} by ${esc(staffName(a.by))}</b><span>${a.note ? esc(a.note) : ""}</span></div></div>`}`);
  if (a.status !== "pending") return;
  $("arj").onclick = () => { const why = prompt("Why are you rejecting this form?"); if (!why) return; Object.assign(a, { status: "rejected", by: U.staffId, note: why }); log("Form rejected", `${a.name} · ${why}`); save(); el.remove(); shell(); };
  $("aok").onclick = () => { let m = ex; const info = { name: a.name, dob: a.dob, gender: a.gender, address: a.address, emergency: a.emergency, goal: a.goal, health: a.health };
    if (m) Object.assign(m, info); else { m = { id: uid("m"), code: "RG" + String(101 + S.members.length).padStart(3, "0"), phone: a.phone, joined: TODAY, plan: p.id, start: "", end: "", trainer: null, notes: "Joined by online form", ...info }; S.members.push(m); }
    if (a.pt) m.trainer = a.pt;
    const from = m.end && D(m.end) >= today() ? iso(addD(D(m.end), 1)) : TODAY, mode = $("am").value, made = [];
    const mk = (pp, f) => { const r = { id: uid("p"), no: nextNo(), date: TODAY, memberId: m.id, planId: pp.id, from: f, to: iso(addD(addM(D(f), pp.months), -1)), list: pp.price, discount: 0, discReason: "", amount: pp.price, mode, by: U.staffId, note: "Online form" + (a.utr ? " · UTR " + a.utr : ""), shot: a.shot || "", void: false, trainer: pp.pt ? a.pt : undefined, ts: Date.now() }; S.payments.push(r); made.push(r); return r; };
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
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Team</h3><div class="tw"><table><thead><tr><th>Name</th><th class="r">Salary</th><th>Pay day</th><th class="r">PT share</th></tr></thead><tbody>${S.staff.map(s => `<tr class="click" data-s="${s.id}"><td><div class="person">${avatar(s.name)}<div><b>${esc(s.name)}</b><span>${esc(s.role)} · ${esc(s.phone)}</span></div></div></td><td class="r num">${inr(s.salary)}</td><td>${s.payDay}${["st", "nd", "rd"][((s.payDay + 90) % 100 - 10) % 10 - 1] || "th"}</td><td class="r">${s.ptShare ? s.ptShare + "%" : "—"}</td></tr>`).join("")}</tbody></table></div></div>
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
    ${s ? `<label class="f"><input type="checkbox" id="sa" ${s.active ? "checked" : ""} style="width:auto;height:auto;display:inline;margin-right:8px">Still working here</label>` : ""}
    <div class="foot-acts"><button class="btn ghost" data-x>Cancel</button><button class="btn acc" id="ssave">Save</button></div>`);
  $("ssave").onclick = () => { const o = { name: $("sn").value.trim(), role: $("sr").value, phone: $("sph").value.trim(), salary: +$("ss").value || 0, payDay: Math.min(28, Math.max(1, +$("spd").value || 1)), ptShare: +$("spt").value || 0, joined: $("sj").value, active: s ? $("sa").checked : true };
    if (!o.name || !o.salary) return toast("Name and salary are needed");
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
  <div class="card" style="margin-top:14px"><h3>Member ledger <small>who paid what, for which dates</small></h3><div class="tw"><table><thead><tr><th>Member</th><th>Receipt</th><th>Paid on</th><th>Plan</th><th>Period</th><th>Mode</th><th>Collected by</th><th class="r">Amount</th></tr></thead><tbody>${all.sort((a, b) => a.date.localeCompare(b.date)).map(p => `<tr class="${p.void ? "void" : ""}"><td>${esc(member(p.memberId).name)}</td><td>${esc(p.no)}</td><td>${fmtS(p.date)}</td><td>${esc(plan(p.planId).name)}</td><td>${fmtS(p.from)} → ${fmtS(p.to)}</td><td>${esc(p.mode)}</td><td>${esc(staffName(p.by))}</td><td class="r num keep">${p.void ? '<span class="tag bad">Cancelled</span>' : inr(p.amount)}</td></tr>`).join("") || '<tr><td colspan="8" class="empty">No payments</td></tr>'}</tbody></table></div></div>
  <div class="card" style="margin-top:14px"><h3>All alerts <small>${A.length}</small></h3>${A.map(a => `<div class="al ${a.lvl}"><i>${a.lvl === "bad" ? "!" : "?"}</i><div><b>${esc(a.t)}</b><span>${esc(a.s)}</span></div><small>${fmtS(a.d)}</small></div>`).join("") || '<p class="empty">All clear</p>'}</div>`;
  $("rr").onclick = e => { const x = e.target.closest("button"); if (!x) return; [rFrom, rTo] = rangeOf(x.dataset.r); reports(); };
  $("rf").onchange = e => { rFrom = e.target.value; reports(); }; $("rt").onchange = e => { rTo = e.target.value; reports(); };
  $("csvP").onclick = () => csv(`rhinos-payments-${rFrom}-to-${rTo}.csv`, [["Receipt", "Date", "Member", "Member ID", "Phone", "Plan", "From", "To", "Plan price", "Discount", "Discount reason", "Amount", "Mode", "Collected by", "Cancelled", "Cancel reason"],
    ...all.map(p => { const m = member(p.memberId); return [p.no, p.date, m.name, m.code, m.phone, plan(p.planId).name, p.from, p.to, p.list, p.discount, p.discReason, p.amount, p.mode, staffName(p.by), p.void ? "Yes" : "", p.voidReason || ""]; })]);
  $("csvM").onclick = () => csv("rhinos-members.csv", [["Member ID", "Name", "Phone", "Joined", "Plan", "Start", "End", "Status", "Trainer", "Total paid"], ...S.members.map(m => [m.code, m.name, m.phone, m.joined, plan(m.plan).name, m.start, m.end, statusOf(m).t, m.trainer ? staffName(m.trainer) : "", sum(live().filter(p => p.memberId === m.id), p => p.amount)])]);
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
  `<div class="grid g2"><div class="card"><h3>Membership plans <small>only the owner can change prices</small></h3><div class="tw"><table><tbody>${S.plans.map((p, i) => `<tr><td><input data-pn="${i}" value="${esc(p.name)}" style="border:0;font-weight:600;width:100%;background:none"></td><td class="r" style="width:90px"><input data-pm="${i}" value="${p.months}" inputmode="numeric" style="width:40px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px"> mo</td><td class="r" style="width:120px">₹<input data-pp="${i}" value="${p.price}" inputmode="numeric" style="width:80px;text-align:right;border:1px solid var(--hair);border-radius:6px;padding:4px"></td></tr>`).join("")}</tbody></table></div>
      <div class="acts" style="margin-top:10px"><button class="btn sm ghost" id="addP">${ic("plus")}Add plan</button><button class="btn sm acc" id="saveP">Save plans</button></div></div>
    <div class="card"><h3>Security</h3><div class="two"><label class="f">Owner PIN<input id="p0" value="${st.ownerPin}" maxlength="4" inputmode="numeric"></label><label class="f">Manager PIN<input id="p1" value="${st.managerPin}" maxlength="4" inputmode="numeric"></label></div>
      <div class="two"><label class="f">Front desk PIN<input id="p2" value="${st.deskPin}" maxlength="4" inputmode="numeric"></label><label class="f">Discount limit without owner (₹)<input id="dl" value="${st.discountLimit}" inputmode="numeric"></label></div>
      <button class="btn sm acc" id="saveS" style="margin-top:12px">Save</button></div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Come-back offers <small>sent to members who stop coming</small></h3><label class="f">One offer per line<textarea id="offs" rows="5">${esc((S.offers || []).join("\n"))}</textarea></label><button class="btn sm acc" id="saveO" style="margin-top:10px">Save offers</button></div>
    <div class="card"><h3>Client form & UPI</h3><label class="f">Gym's UPI ID (for the QR on the client form)<input id="upi" value="${esc(S.gym.upi || "")}" placeholder="e.g. rhinosgym@okaxis"><small>Leave empty until the owner gives the real UPI ID</small></label>
      <label class="f">Client form link<input readonly value="${formLink()}" onclick="this.select()"></label><div class="acts" style="margin-top:10px"><button class="btn sm acc" id="saveU">Save</button><a class="btn sm ghost" href="join.html" target="_blank">Open form</a></div></div></div>
  <div class="card" style="margin-top:14px"><h3>Data</h3><p style="color:var(--soft);font-size:13.5px">${S.demo ? "You are looking at <b>demo data</b>. When the gym's real records arrive, import them here (members CSV) or we load them for you." : "Real data."}</p>
    <div class="acts" style="margin-top:12px"><button class="btn ghost" id="bk">${ic("down")}Download backup</button>${API ? `<label class="btn ghost">Upload backup to online database<input id="rsLive" type="file" accept=".json" hidden></label>` : `<label class="btn ghost">Restore backup<input id="rs" type="file" accept=".json" hidden></label>`}<button class="btn ghost" id="tpl">${ic("down")}Members CSV template</button><label class="btn ghost">Import members CSV<input id="imp" type="file" accept=".csv" hidden></label>${API ? "" : S.demo ? '<button class="btn bad" id="clr">Start fresh (remove demo data)</button>' : '<button class="btn ghost" id="dem">Load demo data</button>'}</div></div>
  <div class="card" style="margin-top:14px"><h3>Online database <small>${API ? "connected" : "not connected"}</small></h3>
    ${API ? `<p style="color:var(--soft);font-size:13.5px">Data is saved in the gym's own Google Sheet and is the same on every phone and computer. Receipts can't be edited or deleted there, and staff can't change prices, PINs or salaries.</p>
      <div class="mrow"><span>Last synced</span><b>${lastPull ? new Date(lastPull).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "—"}</b></div><div class="mrow"><span>Changes waiting to upload</span><b>${pendingOps().ops.length}</b></div>
      <div class="acts" style="margin-top:12px"><button class="btn ghost" id="syncNow">Sync now</button><button class="btn ghost" id="demoUp">Fill with demo data (testing only)</button>${window.RGM_API ? "" : '<button class="btn ghost" id="disc">Disconnect this device</button>'}</div>`
    : `<p style="color:var(--soft);font-size:13.5px">Paste the gym's Apps Script web-app link to switch this device from demo to the real online database.</p><label class="f">Web-app link<input id="apiu" placeholder="https://script.google.com/macros/s/…/exec"></label><button class="btn sm acc" id="conn" style="margin-top:10px">Connect</button>`}</div>`;
  M.querySelectorAll("[data-pp],[data-pm],[data-pn]").forEach(i => i.oninput = () => {});
  $("saveP").onclick = () => { S.plans.forEach((p, i) => { const np = +M.querySelector(`[data-pp="${i}"]`).value || p.price, nm = +M.querySelector(`[data-pm="${i}"]`).value || p.months, nn = M.querySelector(`[data-pn="${i}"]`).value.trim() || p.name;
      if (np !== p.price || nm !== p.months || nn !== p.name) log("Plan changed", `${p.name} ${inr(p.price)}/${p.months}mo → ${nn} ${inr(np)}/${nm}mo`); Object.assign(p, { price: np, months: nm, name: nn }); }); save(); toast("Plans saved"); };
  $("addP").onclick = () => { S.plans.push({ id: uid("P"), name: "New plan", months: 1, price: 1000, pt: false }); save(); settings(); };
  $("saveS").onclick = () => { const v = [$("p0").value, $("p1").value, $("p2").value]; if (v.some(x => !/^\d{4}$/.test(x))) return toast("PINs must be 4 digits");
    Object.assign(st, { ownerPin: v[0], managerPin: v[1], deskPin: v[2], discountLimit: +$("dl").value || 0 }); log("Settings changed", "PINs / discount limit"); save(); toast("Saved"); };
  $("saveO").onclick = () => { S.offers = $("offs").value.split("\n").map(x => x.trim()).filter(Boolean); log("Offers changed", S.offers.length + " offers"); save(); toast("Offers saved"); };
  $("saveU").onclick = () => { S.gym.upi = $("upi").value.trim(); log("UPI ID changed", S.gym.upi || "(removed)"); save(); toast("Saved"); };
  $("bk").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `rhinos-backup-${TODAY}.json`; a.click(); log("Backup downloaded", ""); save(); };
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
    if (!m) { m = { id: uid("m"), code: "RG" + String(101 + S.members.length).padStart(3, "0"), name, phone: ph, gender: "M", joined: joined || TODAY, plan: p.id, start: from || "", end: to || "", trainer: null, notes: "Imported" }; S.members.push(m); added++; }
    if (+amt) { S.payments.push({ id: uid("p"), no: nextNo(), date: paidOn || from || TODAY, memberId: m.id, planId: p.id, from: from || "", to: to || "", list: +amt, discount: 0, discReason: "", amount: +amt, mode: mode || "Cash", by: "owner", note: "Imported", void: false }); pays++;
      if (!m.end || (to && to > m.end)) { m.end = to; m.start = from; m.plan = p.id; } } });
  log("Imported CSV", `${added} members, ${pays} payments`); save(); toast(`Imported ${added} members and ${pays} payments`); shell();
}

/* ---------- start ---------- */
load();
try { U = JSON.parse(sessionStorage.getItem("rgm_user")); } catch (e) {}
if (U && API && !sessionStorage.getItem("rgm_tok")) U = null;
if (U) { view = isOwner() ? "dash" : "check"; shell(); if (API) { startSync(); pull(); flush(); } } else login();
})();
