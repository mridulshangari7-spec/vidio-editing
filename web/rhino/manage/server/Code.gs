/**
 * Rhino's Gym Manager: online database (Google Apps Script + Google Sheet)
 * ----------------------------------------------------------------------
 * Paste this whole file into Extensions → Apps Script of a NEW Google Sheet
 * owned by the gym owner, run setup() once, then Deploy → New deployment →
 * Web app (Execute as: Me, Who has access: Anyone). Give the /exec URL to Infinity.
 *
 * Rules enforced here (the browser can't bypass them):
 *  - Receipts (payments) can never be deleted or edited. They can only be cancelled with a reason.
 *  - Staff can't change plans, prices, PINs, staff, salaries or advances. Only the owner can.
 *  - Visits, cash closings and the audit log are add-only.
 *  - Every change is stamped with who made it and the server time.
 */
var COLS = ["members", "payments", "visits", "expenses", "salaryPays", "advances", "closings", "applications", "staff", "plans", "audit", "staffAtt", "requests", "songs", "queue", "comps", "scores"];
var KV = ["settings", "gym", "offers"];
var STAFF_COLS = { members: 1, payments: 1, visits: 1, expenses: 1, closings: 1, applications: 1, audit: 1, staffAtt: 1, requests: 1, queue: 1, scores: 1 };
var ADD_ONLY = { visits: 1, closings: 1, audit: 1, scores: 1 };
var VOID_FIELDS = ["void", "voidReason", "voidBy", "voidAt"];
var MAX_CELL = 49000;

function setup() {
  COLS.forEach(sheet_);
  sheet_("_kv");
  if (!kvGet_("settings")) {
    kvPut_("settings", { ownerPin: "0000", managerPin: "1111", deskPin: "2222", discountLimit: 500, currency: "₹" }, Date.now());
    kvPut_("gym", { name: "Rhino's Gym", phone: "", address: "", upi: "" }, Date.now());
    kvPut_("offers", ["Come back this week and get 10% off your next plan"], Date.now());
  }
  var def = [["P1", "Monthly", 1, 1500], ["P3", "Quarterly", 3, 4000], ["P6", "Half-yearly", 6, 7500], ["P12", "Yearly", 12, 13000]];
  if (readAll_("plans", 0).length === 0) {
    var now = Date.now();
    def.forEach(function (d) { upsertMany_("plans", [{ id: d[0], name: d[1], months: d[2], price: d[3], pt: false }], now); });
    upsertMany_("plans", [{ id: "PT", name: "Personal training (1 month)", months: 1, price: 5000, pt: true }], now);
  }
  Logger.log("Setup done. Now change the PINs from the app's Settings after the first login.");
}

/* ---------------- web entry points ---------------- */
function doGet() { return out_({ ok: true, app: "Rhino's Gym Manager API" }); }
function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: "Bad request" }); }
  try { return out_(handle_(req)); } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function handle_(r) {
  switch (r.action) {
    case "public": return publicInfo_();
    case "lookup": return lookup_(r.phone);
    case "apply": return apply_(r.form);
    case "login": return login_(r.role, r.pin);
    case "hub": return hub_();
    case "request": return request_(r.req);
    case "queueAdd": return queueAdd_(r.songId, r.name, r.phone);
  }
  var u = auth_(r.token);
  switch (r.action) {
    case "pull": return pull_(u, +r.since || 0);
    case "push": return push_(u, r.ops || [], r.kv || {});
    case "verifyOwnerPin": return { ok: String(r.pin) === String(kvGet_("settings").ownerPin) };
    case "import": return import_(u, r.data);
    case "logout": CacheService.getScriptCache().remove("t_" + r.token); return { ok: true };
  }
  throw new Error("Unknown action");
}

/* ---------------- auth ---------------- */
function login_(role, pin) {
  var st = kvGet_("settings"); if (!st) throw new Error("Run setup() first");
  var key = { owner: "ownerPin", manager: "managerPin", desk: "deskPin" }[role];
  if (!key || String(pin) !== String(st[key])) { Utilities.sleep(800); return { ok: false, error: "Wrong PIN" }; }
  var staffId = "owner", name = "Owner";
  if (role !== "owner") {
    var want = role === "manager" ? "Manager" : "Front desk";
    var s = readAll_("staff", 0).filter(function (x) { return x.role === want && x.active !== false; })[0];
    staffId = s ? s.id : role; name = s ? s.name : (role === "manager" ? "Manager" : "Front desk");
  }
  var u = { role: role, staffId: staffId, name: name }, token = Utilities.getUuid();
  CacheService.getScriptCache().put("t_" + token, JSON.stringify(u), 21600);
  appendAudit_(u, "Signed in", name, Date.now());
  return { ok: true, token: token, user: u };
}
function auth_(token) {
  var v = token && CacheService.getScriptCache().get("t_" + token);
  if (!v) throw new Error("SESSION_EXPIRED");
  CacheService.getScriptCache().put("t_" + token, v, 21600);   // keep the session alive while in use
  return JSON.parse(v);
}

/* ---------------- read ---------------- */
function pull_(u, since) {
  var now = Date.now(), data = {}, owner = u.role === "owner";
  COLS.forEach(function (c) {
    if (!owner && (c === "salaryPays" || c === "advances")) return;
    if (!owner && c === "audit") return;
    var rows = readAll_(c, since);
    if (!owner && c === "staff") rows = rows.map(function (s) { return { id: s.id, name: s.name, role: s.role, phone: s.phone, active: s.active, dob: s.dob }; });
    data[c] = rows;
  });
  var kv = {};
  KV.forEach(function (k) { var v = kvGet_(k, since); if (v !== null) kv[k] = v; });
  if (kv.settings && !owner) kv.settings = { discountLimit: kv.settings.discountLimit, currency: kv.settings.currency };
  return { ok: true, now: now, data: data, kv: kv };
}

/* ---------------- write ---------------- */
function push_(u, ops, kv) {
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var now = Date.now(), owner = u.role === "owner", fixes = [], rejected = [], byCol = {};
    ops.forEach(function (op) { if (COLS.indexOf(op.col) >= 0 && op.rec && op.rec.id) (byCol[op.col] = byCol[op.col] || []).push(op.rec); });
    Object.keys(byCol).forEach(function (col) {
      if (!owner && !STAFF_COLS[col]) { byCol[col].forEach(function (r) { rejected.push({ col: col, id: r.id, why: "Only the owner can change this" }); }); return; }
      var existing = indexOf_(col), keep = [];
      var usedNos = col === "payments" ? paymentNos_() : null;
      byCol[col].forEach(function (rec) {
        var old = existing[rec.id] ? existing[rec.id].rec : null;
        if (JSON.stringify(rec).length > MAX_CELL) { rejected.push({ col: col, id: rec.id, why: "Too large (screenshot?)" }); return; }
        if (old && ADD_ONLY[col]) return;                                  // add-only: ignore edits
        if (col === "audit") { rec.who = u.name; rec.role = u.role; rec.srvTs = now; }
        if (col === "payments") {
          if (old) {                                                       // only cancelling is allowed, never editing
            if (old.void || !rec.void) { if (JSON.stringify(old) !== JSON.stringify(rec)) rejected.push({ col: col, id: rec.id, why: "Receipts can't be edited", rec: old }); return; }
            var merged = JSON.parse(JSON.stringify(old)); VOID_FIELDS.forEach(function (f) { merged[f] = rec[f]; }); merged.voidBy = u.staffId; rec = merged;
            if (!String(rec.voidReason || "").trim()) { rejected.push({ col: col, id: rec.id, why: "A reason is needed", rec: old }); return; }
          } else {
            rec.by = u.staffId; rec.srvTs = now; rec.void = false;
            if (!rec.no || usedNos[rec.no]) { rec.no = nextNo_(usedNos); fixes.push({ col: col, rec: rec }); }
            usedNos[rec.no] = 1;
          }
        }
        if (!old && (col === "visits" || col === "expenses" || col === "closings")) rec.by = owner ? (rec.by || "owner") : u.staffId;
        keep.push(rec);
      });
      if (keep.length) upsertMany_(col, keep, now, existing);
    });
    if (owner) KV.forEach(function (k) {
      if (kv[k] === undefined) return; var v = kv[k];
      if (k === "settings") { var cur = kvGet_("settings") || {}; ["ownerPin", "managerPin", "deskPin"].forEach(function (p) { if (!/^\d{4}$/.test(String(v[p] || ""))) v[p] = cur[p]; }); }
      kvPut_(k, v, now);
    });
    return { ok: true, now: now, fixes: fixes, rejected: rejected };
  } finally { lock.releaseLock(); }
}

/* the owner loads a full backup / first data (replaces everything except settings PINs) */
function import_(u, data) {
  if (u.role !== "owner") throw new Error("Only the owner can do this");
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var now = Date.now();
    COLS.forEach(function (c) {
      var s = sheet_(c); if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, 3).clearContent();
      var rows = (data[c] || []).filter(function (r) { return r && r.id; }).map(function (r) { return [String(r.id), now, JSON.stringify(r)]; })
        .filter(function (r) { return r[2].length <= MAX_CELL; });
      if (rows.length) s.getRange(2, 1, rows.length, 3).setValues(rows);
    });
    ["gym", "offers"].forEach(function (k) { if (data[k]) kvPut_(k, data[k], now); });
    if (data.settings) { var cur = kvGet_("settings"); data.settings.ownerPin = cur.ownerPin; data.settings.managerPin = cur.managerPin; data.settings.deskPin = cur.deskPin; kvPut_("settings", data.settings, now); }
    appendAudit_(u, "Data uploaded", "Full data replaced from a backup", now);
    return { ok: true, now: now };
  } finally { lock.releaseLock(); }
}

/* ---------------- client form (public, no login) ---------------- */
function publicInfo_() {
  var gym = kvGet_("gym") || {};
  return { ok: true, gym: { name: gym.name, phone: gym.phone, upi: gym.upi }, plans: readAll_("plans", 0),
    trainers: readAll_("staff", 0).filter(function (s) { return s.role === "Trainer" && s.active !== false; }).map(function (s) { return { id: s.id, name: s.name }; }) };
}
function lookup_(phone) {
  phone = String(phone || "").replace(/\D/g, "").slice(-10); if (phone.length !== 10) return { ok: true, found: false };
  var m = readAll_("members", 0).filter(function (x) { return x.phone === phone; })[0];
  return m ? { ok: true, found: true, firstName: String(m.name).split(" ")[0], end: m.end || "" } : { ok: true, found: false };   // nothing private is returned
}
function apply_(f) {
  if (!f || !/^[6-9]\d{9}$/.test(String(f.phone)) || String(f.name || "").length < 3) throw new Error("Please fill the form correctly");
  var cache = CacheService.getScriptCache(); if (cache.get("ap_" + f.phone)) throw new Error("Form already sent. Please wait a minute.");
  cache.put("ap_" + f.phone, "1", 60);
  var plan = readAll_("plans", 0).filter(function (p) { return p.id === f.plan && !p.pt; })[0]; if (!plan) throw new Error("Choose a plan");
  var keep = ["name", "phone", "dob", "gender", "address", "emergency", "goal", "health", "plan", "pt", "payMode", "utr", "shot", "kind"], rec = {};
  keep.forEach(function (k) { rec[k] = String(f[k] || "").slice(0, k === "shot" ? 46000 : 200); });
  rec.id = "f" + Utilities.getUuid().slice(0, 12); rec.ts = Date.now(); rec.status = "pending";
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { upsertMany_("applications", [rec], rec.ts); appendAudit_({ name: rec.name, role: "client" }, "Form submitted", (rec.kind === "renew" ? "Renewal" : "New member") + " · " + plan.name + " · " + rec.payMode, rec.ts); }
  finally { lock.releaseLock(); }
  return { ok: true };
}

/* ---------------- member corner (public, no login) ---------------- */
function short_(n) { var p = String(n || "").split(" "); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); }
function hub_() {
  var mem = {}; readAll_("members", 0).forEach(function (m) { mem[m.id] = m; });
  var comps = readAll_("comps", 0), scores = readAll_("scores", 0), ym = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM");
  function board(c) { var best = {}; scores.filter(function (x) { return x.compId === c.id; }).forEach(function (x) { var b = best[x.memberId]; if (!b || (c.better === "low" ? x.value < b.value : x.value > b.value)) best[x.memberId] = x; });
    return Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return c.better === "low" ? a.value - b.value : b.value - a.value; }).slice(0, 10)
      .map(function (x) { return { name: short_((mem[x.memberId] || {}).name || "Member"), value: x.value }; }); }
  var since = Utilities.formatDate(new Date(Date.now() - 29 * 864e5), "Asia/Kolkata", "yyyy-MM-dd"), vis = {}; readAll_("visits", 0).forEach(function (v) { if (String(v.date) >= since) vis[v.memberId] = (vis[v.memberId] || 0) + 1; });
  var regulars = Object.keys(vis).sort(function (a, b) { return vis[b] - vis[a]; }).slice(0, 10).map(function (id) { return { name: short_((mem[id] || {}).name || "Member"), n: vis[id] }; });
  var gym = kvGet_("gym") || {};
  return { ok: true, gym: { name: gym.name, phone: gym.phone },
    songs: readAll_("songs", 0).map(function (x) { return { id: x.id, title: x.title, artist: x.artist }; }),
    queue: readAll_("queue", 0).filter(function (q) { return q.status === "playing" || q.status === "queued"; }).sort(function (a, b) { return a.ts - b.ts; }).map(function (q) { return { songId: q.songId, name: q.name, status: q.status }; }),
    comps: comps.filter(function (c) { return c.status === "active"; }).map(function (c) { return { name: c.name, unit: c.unit, prize: c.prize, board: board(c) }; }),
    past: comps.filter(function (c) { return c.status !== "active"; }).slice(-3).map(function (c) { return { name: c.name, winners: (c.winners || []).map(short_) }; }),
    regulars: regulars };
}
function memberByPhone_(phone) { phone = String(phone || "").replace(/\D/g, "").slice(-10); return readAll_("members", 0).filter(function (m) { return m.phone === phone; })[0] || null; }
function queueAdd_(songId, name, phone) {
  var m = memberByPhone_(phone); if (!m) throw new Error("Only gym members can request songs. Use the number you gave the gym.");
  var today = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd"); if (!m.end || m.end < today) throw new Error("Your membership has ended. Renew to request songs.");
  if (!readAll_("songs", 0).some(function (x) { return x.id === songId; })) throw new Error("Song not found");
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { var live = readAll_("queue", 0).filter(function (q) { return q.status === "queued" || q.status === "playing"; });
    if (live.some(function (q) { return q.songId === songId; })) throw new Error("This song is already in the line");
    if (live.filter(function (q) { return q.memberId === m.id; }).length >= 2) throw new Error("You already have 2 songs in the line");
    if (live.length >= 20) throw new Error("The line is full. Try in a few minutes");
    var now = Date.now(); upsertMany_("queue", [{ id: "q" + Utilities.getUuid().slice(0, 12), songId: songId, name: String(m.name).split(" ")[0], memberId: m.id, ts: now, status: "queued" }], now);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function request_(r) {
  if (!r || ["repair", "complaint", "suggestion", "feedback"].indexOf(r.type) < 0) throw new Error("Bad request");
  if (!/^[6-9]\d{9}$/.test(String(r.phone)) || String(r.name || "").length < 2) throw new Error("Enter your name and mobile number");
  var cache = CacheService.getScriptCache(); if (cache.get("rq_" + r.phone)) throw new Error("Please wait a minute before sending again");
  cache.put("rq_" + r.phone, "1", 60);
  var now = Date.now(), rec = { id: "r" + Utilities.getUuid().slice(0, 12), ts: now, type: r.type, name: String(r.name).slice(0, 60), phone: String(r.phone), machine: String(r.machine || "").slice(0, 60),
    text: String(r.text || "").slice(0, 600), rating: r.type === "feedback" ? Math.max(1, Math.min(5, +r.rating || 0)) : undefined, status: r.type === "feedback" ? "done" : "open", member: !!memberByPhone_(r.phone) };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { upsertMany_("requests", [rec], now); appendAudit_({ name: rec.name, role: "member" }, "Request sent", rec.type + ": " + rec.text, now); } finally { lock.releaseLock(); }
  return { ok: true };
}

/* ---------------- storage helpers ---------------- */
function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, 3).setValues([["id", "updatedAt", "json"]]); s.setFrozenRows(1); }
  return s;
}
function readAll_(col, since) {
  var s = sheet_(col), n = s.getLastRow(); if (n < 2) return [];
  return s.getRange(2, 1, n - 1, 3).getValues().filter(function (r) { return r[0] !== "" && +r[1] > since; }).map(function (r) { return JSON.parse(r[2]); });
}
function indexOf_(col) {
  var s = sheet_(col), n = s.getLastRow(), idx = {}; if (n < 2) return idx;
  s.getRange(2, 1, n - 1, 3).getValues().forEach(function (r, i) { if (r[0] !== "") idx[String(r[0])] = { row: i + 2, rec: JSON.parse(r[2]) }; });
  return idx;
}
function upsertMany_(col, recs, now, idx) {
  var s = sheet_(col); idx = idx || indexOf_(col); var add = [];
  recs.forEach(function (r) { var row = [String(r.id), now, JSON.stringify(r)];
    if (idx[r.id]) s.getRange(idx[r.id].row, 1, 1, 3).setValues([row]); else { add.push(row); idx[r.id] = { row: -1, rec: r }; } });
  if (add.length) s.getRange(s.getLastRow() + 1, 1, add.length, 3).setValues(add);
}
function kvGet_(k, since) {
  var i = indexOf_("_kv")[k]; if (!i) return null;
  if (since) { var s = sheet_("_kv"); if (+s.getRange(i.row, 2).getValue() <= since) return null; }
  return i.rec.v;
}
function kvPut_(k, v, now) { upsertMany_("_kv", [{ id: k, v: v }], now); }
function appendAudit_(u, action, detail, now) { upsertMany_("audit", [{ id: "l" + Utilities.getUuid().slice(0, 12), ts: now, srvTs: now, who: u.name, role: u.role, action: action, detail: detail }], now); }
function paymentNos_() { var o = {}; readAll_("payments", 0).forEach(function (p) { o[p.no] = 1; }); return o; }
function nextNo_(used) { var max = 0; Object.keys(used).forEach(function (n) { var m = /^RG-(\d+)$/.exec(n); if (m) max = Math.max(max, +m[1]); }); return "RG-" + String(max + 1).padStart(4, "0"); }
