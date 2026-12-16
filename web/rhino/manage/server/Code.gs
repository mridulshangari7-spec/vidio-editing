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
var COLS = ["members", "payments", "visits", "expenses", "salaryPays", "advances", "closings", "applications", "staff", "plans", "audit", "staffAtt", "requests", "songs", "queue", "comps", "scores", "enquiries"];
var KV = ["settings", "gym", "offers", "notify", "device"];
var STAFF_COLS = { members: 1, payments: 1, visits: 1, expenses: 1, closings: 1, applications: 1, audit: 1, staffAtt: 1, requests: 1, queue: 1, scores: 1, enquiries: 1 };
var ADD_ONLY = { visits: 1, closings: 1, audit: 1, scores: 1 };
var VOID_FIELDS = ["void", "voidReason", "voidBy", "voidAt"];
var MAX_CELL = 49000;
var SHEET_ID = "";   // filled in when the script is not created from inside the Sheet
function book_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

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
  KVC_ = null;
  switch (r.action) {
    case "public": return publicInfo_();
    case "lookup": return lookup_(r.phone);
    case "apply": return apply_(r.form);
    case "login": return login_(r.role, r.pin);
    case "hub": return hub_();
    case "request": return request_(r.req);
    case "queueAdd": return queueAdd_(r.songId, r.name, r.phone);
    case "device": return device_(r);
    case "deviceCmds": return deviceCmds_(r);
    case "deviceAck": return deviceAck_(r);
  }
  var u = auth_(r.token);
  switch (r.action) {
    case "pull": return pull_(u, +r.since || 0);
    case "push": return push_(u, r.ops || [], r.kv || {});
    case "notifyTest": if (u.role !== "owner") throw new Error("Owner only"); return { ok: true, result: notify_("✅ Rhino's Gym notifications are ON", "You will get a pop-up for every payment, cancelled receipt, cash count, expense, form and complaint.", { priority: 4, tags: "tada" }) };
    case "verifyOwnerPin": return { ok: String(r.pin) === String(kvGet_("settings").ownerPin) };
    case "import": return import_(u, r.data);
    case "fixMachine": if (u.role !== "owner") throw new Error("Owner only"); return fixMachine_();
    case "machineResync": if (u.role !== "owner") throw new Error("Owner only"); return deviceResync_(r.which);
    case "machineQueue": if (u.role !== "owner") throw new Error("Owner only"); return deviceQueue_();
    case "tgSetup": if (u.role !== "owner") throw new Error("Owner only"); return tgSetup_(r.bot);
    case "logout": CacheService.getScriptCache().remove("t_" + r.token); return { ok: true };
  }
  throw new Error("Unknown action");
}

/* ---------------- eSSL face machine (via the attendance relay) ----------------
   The relay sends { action:"device", key, sn, logs:[{ pin, ts:"YYYY-MM-DD HH:MM:SS" }] }.
   Members are matched by member code (same as the machine user ID); staff by staff.deviceId.
   One visit per member per day; staff get first punch = in, last punch = out. */
function device_(r) {
  var d = kvGet_("device") || {}; if (!d.key || String(r.key) !== String(d.key)) throw new Error("Bad machine key");
  var logs = (r.logs || []).filter(function (l) { return l && l.pin && /^\d{4}-\d\d-\d\d \d\d:\d\d/.test(String(l.ts)); });
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var now = Date.now(), byCode = {}, byDev = {}, unknown = {}, events = [], vIdx = indexOf_("visits"), aIdx = indexOf_("staffAtt"), newV = [], att = {}, warn = [];
    readAll_("members", 0).forEach(function (m) { if (m.code != null) byCode[String(m.code).replace(/^0+/, "")] = m; });
    readAll_("staff", 0).forEach(function (s) { if (s.deviceId) byDev[String(s.deviceId).replace(/^0+/, "")] = s; });
    logs.sort(function (a, b) { return String(a.ts).localeCompare(String(b.ts)); }).forEach(function (l) {
      var pin = String(l.pin).replace(/^0+/, ""), date = String(l.ts).slice(0, 10), time = String(l.ts).slice(11, 16), s = byDev[pin], m = byCode[pin];
      if (s) { var id = "da-" + s.id + "-" + date, cur = att[id] || (aIdx[id] ? aIdx[id].rec : null);
        if (!cur) { cur = { id: id, staffId: s.id, date: date, "in": time, by: "device" }; events.push({ col: "staffAtt", rec: cur, old: null }); }
        else if (time > cur["in"]) cur.out = time;
        att[id] = cur; return; }
      if (m) { var vid = "dv-" + m.id + "-" + date; if (vIdx[vid]) return; var v = { id: vid, memberId: m.id, date: date, time: time, by: "device" }; vIdx[vid] = { rec: v }; newV.push(v);
        if (date === day_(0) && m.end && m.end < date) warn.push(m); return; }
      unknown[pin] = 1;
    });
    if (newV.length) upsertMany_("visits", newV, now);
    var attRecs = Object.keys(att).map(function (k) { return att[k]; }); if (attRecs.length) upsertMany_("staffAtt", attRecs, now);
    var unk = (d.unknown || []).concat(Object.keys(unknown)).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(-30);
    if (logs.length) kvPut_("device", Object.assign({}, d, { seen: now, sn: r.sn || d.sn || "", unknown: unk }), now);
  } finally { lock.releaseLock(); }
  warn.forEach(function (m) { try { notify_("🚫 " + m.name + " came in · fee not paid", "Membership ended " + m.end + ". Collect the fee at the desk.", { kind: "nopay", priority: 4, tags: "no_entry" }); } catch (e) {} });
  try { notifyEvents_({ role: "device", staffId: "device" }, events); } catch (e) {}
  return { ok: true, visits: newV.length, staff: attRecs.length, unknown: Object.keys(unknown).length };
}

/* ---------------- portal → machine: names and valid-till dates ----------------
   When a member is added, renamed or renews, a command is queued in the "devq" sheet.
   The relay asks for waiting commands when the machine checks in, and reports back the result.
   The face itself is still scanned at the machine once. */
function devName_(n) { return String(n || "").replace(/[\t\r\n=]/g, " ").replace(/\s+/g, " ").trim().slice(0, 24); }
function devEnd_(m, grace) { if (!m.end) return ""; var d = new Date(m.end + "T00:00:00"); d.setDate(d.getDate() + (grace || 0)); return Utilities.formatDate(d, "Asia/Kolkata", "yyyy-MM-dd") + " 23:59:59"; }
function devLine_(m, d) {
  var parts = ["PIN=" + String(m.code).replace(/^0+/, ""), "Name=" + devName_(m.name), "Pri=0"];
  if (d.block) parts.push("StartDatetime=0", "EndDatetime=" + (devEnd_(m, +d.grace || 0) || "0"));
  return "DATA UPDATE USERINFO " + parts.join("\t");
}
function queueMembers_(recs, olds, now) {
  var d = kvGet_("device") || {}; if (!d.key || d.sync === false) return;
  var staffIds = {}; readAll_("staff", 0).forEach(function (x) { if (x.deviceId) staffIds[String(x.deviceId).replace(/^0+/, "")] = 1; });
  var q = [];
  recs.forEach(function (m, i) { var o = olds[i];
    if (!m.code || !/^\d{1,9}$/.test(String(m.code)) || m.deleted || staffIds[String(m.code).replace(/^0+/, "")]) return;
    if (o && devName_(o.name) === devName_(m.name) && String(o.code) === String(m.code) && (!d.block || o.end === m.end)) return;
    q.push({ id: "u" + String(m.code).replace(/^0+/, ""), memberId: m.id, line: devLine_(m, d), cid: 0, sent: 0, done: 0 });
  });
  if (q.length) upsertMany_("devq", q, now);
}
/* Staff (managers, trainers, front desk) go to the machine by their "Face-machine ID". Staff who leave are removed from the machine. */
function queueStaff_(recs, olds, now) {
  var d = kvGet_("device") || {}; if (!d.key || d.sync === false) return;
  var q = [];
  recs.forEach(function (x, i) { var o = olds[i], pin = String(x.deviceId || "").replace(/^0+/, ""), opin = o ? String(o.deviceId || "").replace(/^0+/, "") : "";
    if (o && opin && opin !== pin) q.push({ id: "s" + opin, line: "DATA DELETE USERINFO PIN=" + opin, cid: 0, sent: 0, done: 0 });   // machine ID changed: remove the old one
    if (!/^\d{1,9}$/.test(pin)) return;
    if (x.active === false) { if (!o || o.active !== false) q.push({ id: "s" + pin, line: "DATA DELETE USERINFO PIN=" + pin, cid: 0, sent: 0, done: 0 }); return; }
    if (o && o.active !== false && opin === pin && devName_(o.name) === devName_(x.name)) return;
    q.push({ id: "s" + pin, line: "DATA UPDATE USERINFO PIN=" + pin + "\tName=" + devName_(x.name) + "\tPri=0", cid: 0, sent: 0, done: 0 });
  });
  if (q.length) upsertMany_("devq", q, now);
}
function deviceCmds_(r) {
  var d = kvGet_("device") || {}; if (!d.key || String(r.key) !== String(d.key)) throw new Error("Bad machine key");
  var s = sheet_("devq"), n = s.getLastRow(); if (n < 2) return { ok: true, lines: [] };
  var now = Date.now(), rows = s.getRange(2, 1, n - 1, 3).getValues(), out = [], upd = [];
  for (var i = 0; i < rows.length && out.length < 20; i++) { if (rows[i][0] === "") continue; var c = JSON.parse(rows[i][2]);
    if (c.done || (c.sent && now - c.sent < 5 * 60000) || (c.tries || 0) >= 5) continue;
    c.cid = (Math.floor(now / 1000) % 10000000) * 100 + out.length; c.sent = now; c.tries = (c.tries || 0) + 1;
    out.push("C:" + c.cid + ":" + c.line); upd.push(c); }
  if (upd.length) upsertMany_("devq", upd, now);
  return { ok: true, lines: out };
}
function deviceAck_(r) {
  var d = kvGet_("device") || {}; if (!d.key || String(r.key) !== String(d.key)) throw new Error("Bad machine key");
  var acks = (r.acks || []).filter(function (a) { return a && a.id; }); if (!acks.length) return { ok: true };
  var idx = indexOf_("devq"), byCid = {}, now = Date.now(), upd = [], bad = 0;
  Object.keys(idx).forEach(function (k) { var c = idx[k].rec; if (c.cid) byCid[String(c.cid)] = c; });
  acks.forEach(function (a) { var c = byCid[String(a.id)]; if (!c) return; c.ret = String(a.ret); if (+a.ret >= 0) c.done = now; else bad++; upd.push(c); });
  if (upd.length) upsertMany_("devq", upd, now, idx);
  var last = { ts: now, ok: upd.length - bad, bad: bad, ret: acks.map(function (a) { return a.ret; }).slice(0, 5).join(",") };
  kvPut_("device", Object.assign({}, kvGet_("device"), { lastSync: last }), now);
  return { ok: true, matched: upd.length };
}
/* Owner: send every member who has used the machine (or all active members) again, e.g. after turning on blocking. */
function deviceResync_(which) {
  var d = kvGet_("device") || {}; if (!d.key) throw new Error("Machine not connected");
  var used = {}; readAll_("visits", 0).forEach(function (v) { if (v.by === "device") used[v.memberId] = 1; });
  var today = day_(0), staffIds = {}; readAll_("staff", 0).forEach(function (x) { if (x.deviceId) staffIds[String(x.deviceId).replace(/^0+/, "")] = 1; });
  var q = readAll_("members", 0).filter(function (m) { return m.code && /^\d{1,9}$/.test(String(m.code)) && !m.deleted && !staffIds[String(m.code).replace(/^0+/, "")] && (used[m.id] || (which === "active" && m.end >= today)); })
    .map(function (m) { return { id: "u" + String(m.code).replace(/^0+/, ""), memberId: m.id, line: devLine_(m, d), cid: 0, sent: 0, done: 0 }; });
  if (q.length) upsertMany_("devq", q, Date.now());
  return { ok: true, queued: q.length };
}
function deviceQueue_() { var w = 0, done = 0, failed = 0; readAll_("devq", 0).forEach(function (c) { if (c.done) done++; else if ((c.tries || 0) >= 5) failed++; else w++; }); return { ok: true, waiting: w, done: done, failed: failed }; }

/* Telegram setup: the owner (and partner) open the bot and press Start, then this saves their chats. */
function tgSetup_(bot) {
  var n = kvGet_("notify") || {}; bot = String(bot || (n.tg && n.tg.bot) || "").trim(); if (!/^\d+:[\w-]+$/.test(bot)) throw new Error("Bad bot token");
  var j = JSON.parse(UrlFetchApp.fetch("https://api.telegram.org/bot" + bot + "/getUpdates", { muteHttpExceptions: true }).getContentText());
  if (!j.ok) throw new Error("Telegram: " + (j.description || "error"));
  var chats = (n.tg && n.tg.bot === bot && n.tg.chats) || [], names = {};
  (j.result || []).forEach(function (u) { var m = u.message || u.my_chat_member || {}, c = m.chat; if (c && c.type === "private") { if (chats.indexOf(c.id) < 0) chats.push(c.id); names[c.id] = ((c.first_name || "") + " " + (c.last_name || "")).trim(); } });
  n.tg = { bot: bot, chats: chats }; kvPut_("notify", n, Date.now());
  var res = chats.length ? notify_("✅ Rhino's Gym alerts are ON in Telegram", "You will get every payment, cancelled receipt, unpaid entry, cash count and the daily summary here.") : null;
  return { ok: true, chats: chats.length, names: Object.keys(names).map(function (k) { return names[k]; }), test: res };
}

/* Staff punches that were saved as member check-ins (before the staff got their machine ID)
   are moved to staff attendance. Run once from the app after filling the staff machine IDs. */
function fixMachine_() {
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var now = Date.now(), byDev = {}, memCode = {}, moved = 0, att = {};
    readAll_("staff", 0).forEach(function (s) { if (s.deviceId) byDev[String(s.deviceId).replace(/^0+/, "")] = s; });
    readAll_("members", 0).forEach(function (m) { memCode[m.id] = String(m.code || "").replace(/^0+/, ""); });
    var vs = sheet_("visits"), vIdx = indexOf_("visits"), aIdx = indexOf_("staffAtt"), rows = [];
    Object.keys(vIdx).forEach(function (id) { if (id.indexOf("dv-") !== 0) return; var v = vIdx[id].rec, s = byDev[memCode[v.memberId]]; if (!s) return;
      var aid = "da-" + s.id + "-" + v.date, cur = att[aid] || (aIdx[aid] ? aIdx[aid].rec : null);
      if (!cur) cur = { id: aid, staffId: s.id, date: v.date, "in": v.time, by: "device" }; else if (v.time < cur["in"]) { cur.out = cur.out || cur["in"]; cur["in"] = v.time; } else if (v.time > cur["in"]) cur.out = v.time;
      att[aid] = cur; rows.push(vIdx[id].row); moved++; });
    var recs = Object.keys(att).map(function (k) { return att[k]; }); if (recs.length) upsertMany_("staffAtt", recs, now);
    rows.sort(function (a, b) { return b - a; }).forEach(function (r) { vs.deleteRow(r); });
    return { ok: true, moved: moved, staffDays: recs.length };
  } finally { lock.releaseLock(); }
}

/* ---------------- auth ---------------- */
function login_(role, pin) {
  var st = kvGet_("settings"); if (!st) throw new Error("Run setup() first");
  var key = { owner: "ownerPin", manager: "managerPin", desk: "deskPin" }[role];
  var cache = CacheService.getScriptCache(), fk = "fail_" + role, fails = +(cache.get(fk) || 0);
  if (fails >= 5) return { ok: false, error: "Too many wrong PINs. This login is locked for 15 minutes." };
  var own = null;   // each manager / front desk person can have their own PIN (Staff → Edit → Own login PIN)
  if (role !== "owner" && key && /^\d{4}$/.test(String(pin))) {
    var want = role === "manager" ? "Manager" : "Front desk";
    own = readAll_("staff", 0).filter(function (x) { return x.role === want && x.active !== false && x.pin && String(x.pin) === String(pin); })[0] || null;
  }
  if (!key || (!own && String(pin) !== String(st[key]))) { Utilities.sleep(800); cache.put(fk, String(fails + 1), 900);
    if (fails + 1 === 5) try { notify_("🔒 5 wrong PINs: " + role + " login locked", "Someone typed a wrong " + role + " PIN 5 times. Login locked for 15 minutes.", { priority: 5, tags: "lock" }); } catch (e) {}
    return { ok: false, error: "Wrong PIN" }; }
  cache.remove(fk);
  var staffId = "owner", name = "Owner";
  if (own) { staffId = own.id; name = own.name; }
  else if (role !== "owner") { staffId = role; name = role === "manager" ? "Manager (shared PIN)" : "Front desk (shared PIN)"; }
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
  if (kv.settings && !owner) kv.settings = { discountLimit: kv.settings.discountLimit, currency: kv.settings.currency, liveSince: kv.settings.liveSince, products: kv.settings.products || [] };   // shop items are needed at the desk
  if (!owner) { delete kv.notify; delete kv.device; }
  return { ok: true, now: now, data: data, kv: kv };
}

/* ---------------- write ---------------- */
function push_(u, ops, kv) {
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var now = Date.now(), owner = u.role === "owner", fixes = [], rejected = [], byCol = {}, events = [];
    ops.forEach(function (op) { if (COLS.indexOf(op.col) >= 0 && op.rec && op.rec.id) (byCol[op.col] = byCol[op.col] || []).push(op.rec); });
    Object.keys(byCol).forEach(function (col) {
      if (!owner && !STAFF_COLS[col]) { byCol[col].forEach(function (r) { rejected.push({ col: col, id: r.id, why: "Only the owner can change this" }); }); return; }
      var existing = indexOf_(col), keep = [];
      var usedNos = null; if (col === "payments") { usedNos = {}; Object.keys(existing).forEach(function (id) { usedNos[existing[id].rec.no] = 1; }); }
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
      if (keep.length) { var olds = keep.map(function (r) { return existing[r.id] ? existing[r.id].rec : null; }); upsertMany_(col, keep, now, existing);
        if (col === "members") try { queueMembers_(keep, olds, now); } catch (e) { Logger.log("machine queue failed: " + e); }
        if (col === "staff") try { queueStaff_(keep, olds, now); } catch (e) { Logger.log("machine queue failed: " + e); } keep.forEach(function (r, i) { events.push({ col: col, rec: r, old: olds[i] }); }); }
    });
    if (owner) KV.forEach(function (k) {
      if (kv[k] === undefined) return; var v = kv[k];
      if (k === "settings") { var cur = kvGet_("settings") || {}; ["ownerPin", "managerPin", "deskPin"].forEach(function (p) { if (!/^\d{4}$/.test(String(v[p] || ""))) v[p] = cur[p]; }); }
      kvPut_(k, v, now);
    });
    try { notifyEvents_(u, events); } catch (e) { Logger.log("notify failed: " + e); }
    return { ok: true, now: now, fixes: fixes, rejected: rejected };
  } finally { lock.releaseLock(); }
}

/* ---------------- phone notifications (ntfy app, free) ----------------
   The owner installs the free "ntfy" app and subscribes to the private topic shown in Settings.
   Every important event pops up on the phone instantly, even when the gym app is closed. */
function inr_(n) { n = Math.round(+n || 0); var s = String(Math.abs(n)), last = s.slice(-3), rest = s.slice(0, -3); if (rest) last = "," + last; rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ","); return (n < 0 ? "-" : "") + "₹" + rest + last; }
function notify_(title, body, opts) {
  var n = kvGet_("notify"); if (!n || n.off || (!n.topic && !(n.tg && n.tg.bot))) return { skipped: true }; opts = opts || {};
  if (opts.kind && n.mute && n.mute[opts.kind]) return { skipped: true };
  var out = {};
  if (n.tg && n.tg.bot && (n.tg.chats || []).length) {   // Telegram: free and reliable from Google servers
    out.tg = n.tg.chats.map(function (c) { try { return UrlFetchApp.fetch("https://api.telegram.org/bot" + n.tg.bot + "/sendMessage", { method: "post", contentType: "application/json", muteHttpExceptions: true,
      payload: JSON.stringify({ chat_id: c, text: title + "\n" + body, disable_notification: (opts.priority || 3) < 3 }) }).getResponseCode(); } catch (e) { return "ERR " + e; } });
  }
  if (n.topic) {   // ntfy (may hit the shared daily limit on Google servers)
    var auth = n.token ? { Authorization: "Bearer " + n.token } : {};
    try { var r = UrlFetchApp.fetch("https://ntfy.sh/", { method: "post", contentType: "application/json", muteHttpExceptions: true, followRedirects: true, headers: auth,
        payload: JSON.stringify({ topic: n.topic, title: title, message: body, priority: opts.priority || 3, tags: opts.tags ? String(opts.tags).split(",") : [] }) });
      out.json = r.getResponseCode(); out.jsonBody = r.getContentText().slice(0, 200); } catch (e) { out.json = "ERR " + e; }
    if (out.json !== 200) {
      try { var r2 = UrlFetchApp.fetch("https://ntfy.sh/" + encodeURIComponent(n.topic), { method: "post", payload: title + "\n" + body, muteHttpExceptions: true,
          headers: Object.assign({ "X-Priority": String(opts.priority || 3) }, auth) });
        out.plain = r2.getResponseCode(); out.plainBody = r2.getContentText().slice(0, 200); } catch (e) { out.plain = "ERR " + e; } }
  }
  CacheService.getScriptCache().put("ntfy_last", JSON.stringify(out), 21600);
  return out;
}
function notifyEvents_(u, events) {
  if (!events.length) return;
  var mem = null, sm = null, plans = null;
  var M = function (id) { if (!mem) { mem = {}; readAll_("members", 0).forEach(function (m) { mem[m.id] = m; }); } return mem[id] || { name: "Member" }; };
  var SN = function (id) { if (id === "owner") return "Owner"; if (!sm) { sm = {}; readAll_("staff", 0).forEach(function (s) { sm[s.id] = s; }); } return (sm[id] || {}).name || id || "—"; };
  var P = function (id) { if (!plans) { plans = {}; readAll_("plans", 0).forEach(function (p) { plans[p.id] = p; }); } return plans[id] || { name: id }; };
  var lim = (kvGet_("settings") || {}).discountLimit || 500;
  events.forEach(function (e) { var r = e.rec;
    if (e.col === "payments" && !e.old && !r.void) notify_("💰 " + inr_(r.amount) + " received", M(r.memberId).name + " · " + P(r.planId).name + "\n" + r.mode + " · collected by " + SN(r.by) + (r.discount ? "\nDiscount " + inr_(r.discount) + (r.discReason ? " (" + r.discReason + ")" : "") : ""), { kind: "payment", priority: r.discount > lim ? 4 : 3, tags: r.discount > lim ? "warning" : "moneybag" });
    if (e.col === "payments" && e.old && !e.old.void && r.void) notify_("❌ Receipt " + r.no + " cancelled", inr_(r.amount) + " from " + M(r.memberId).name + "\nCancelled by " + SN(r.voidBy) + ": " + (r.voidReason || ""), { kind: "cancel", priority: 5, tags: "rotating_light" });
    if (e.col === "enquiries" && !e.old) notify_("📞 New enquiry: " + ((r.first || "") + " " + (r.last || "")).trim() + (r.heat ? " (" + r.heat + ")" : ""), "Wants " + (r.wants || "—") + " · from " + (r.source || "—") + "\nAttended by " + SN(r.by) + (r.next ? " · call on " + r.next : ""), { kind: "enquiry", priority: r.heat === "Hot" ? 4 : 3, tags: "telephone_receiver" });
    if (e.col === "closings" && !e.old) notify_(r.diff < 0 ? "🚨 Cash SHORT " + inr_(-r.diff) : "🧾 Cash counted", "Should be " + inr_(r.expected) + ", counted " + inr_(r.counted) + " by " + SN(r.by) + (r.note ? "\n“" + r.note + "”" : ""), { kind: "cash", priority: r.diff < 0 ? 5 : 2, tags: r.diff < 0 ? "rotating_light" : "white_check_mark" });
    if (e.col === "expenses" && !e.old) notify_("💸 Expense " + inr_(r.amount), r.cat + " · " + (r.note || "") + "\n" + r.mode + " · by " + SN(r.by), { kind: "expense", priority: 3, tags: "money_with_wings" });
    if (e.col === "requests" && !e.old) notify_("🛠️ " + (r.type === "repair" ? "Machine broken" : r.type), (r.machine ? r.machine + ": " : "") + r.text + "\nFrom " + r.name, { kind: "request", priority: 4, tags: "wrench" });
    if (e.col === "requests" && e.old && e.old.status !== "done" && r.status === "done") notify_("✅ Fixed: " + (r.machine || r.type), r.text + (r.cost ? "\nCost " + inr_(r.cost) : ""), { kind: "request", priority: 2, tags: "white_check_mark" });
    if (e.col === "applications" && e.old && e.old.status === "pending" && r.status !== "pending") notify_((r.status === "approved" ? "✅ Form approved: " : "✖ Form rejected: ") + r.name, (r.note || "") + " · by " + SN(r.by), { kind: "form", priority: 2 });
    if (e.col === "staffAtt" && !e.old) { var st = sm || (function () { SN("x"); return sm; })(), s = st[r.staffId] || {}; var late = s.shiftIn ? (function (a, b) { a = a.split(":"); b = b.split(":"); return (+a[0] * 60 + +a[1]) - (+b[0] * 60 + +b[1]); })(r["in"], s.shiftIn) : 0;
      if (late > 10) notify_("⏰ " + (s.name || "Staff") + " late " + late + " min", "Came in at " + r["in"] + " (shift " + s.shiftIn + ")", { kind: "staff", priority: 3, tags: "alarm_clock" }); }
  });
}
/* daily summaries: run setupDailyNotifications() once from the editor */
function setupDailyNotifications() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (["morningSummary", "nightSummary"].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("morningSummary").timeBased().atHour(9).everyDays(1).inTimezone("Asia/Kolkata").create();
  ScriptApp.newTrigger("nightSummary").timeBased().atHour(22).everyDays(1).inTimezone("Asia/Kolkata").create();
  Logger.log("Daily 9 AM and 10 PM summaries are on.");
}
function day_(offset) { return Utilities.formatDate(new Date(Date.now() + offset * 864e5), "Asia/Kolkata", "yyyy-MM-dd"); }
function morningSummary() {
  var y = day_(-1), t = day_(0), in7 = day_(7), md = t.slice(5), pays = readAll_("payments", 0).filter(function (p) { return p.date === y && !p.void; });
  var mem = readAll_("members", 0), due = mem.filter(function (m) { return m.end && m.end >= t && m.end <= in7; }), endToday = due.filter(function (m) { return m.end === t; });
  var bd = mem.filter(function (m) { return m.dob && m.dob.slice(5) === md; }), open = readAll_("requests", 0).filter(function (r) { return r.status !== "done" && r.type !== "feedback"; });
  var forms = readAll_("applications", 0).filter(function (a) { return a.status === "pending"; });
  var mph = {}; mem.forEach(function (m) { mph[m.phone] = 1; });
  var calls = readAll_("enquiries", 0).filter(function (q) { return q.status !== "lost" && q.next && q.next <= t && !mph[q.phone]; });
  var by = {}; pays.forEach(function (p) { by[p.mode] = (by[p.mode] || 0) + p.amount; });
  notify_("☀️ Good morning: Rhino's Gym", "Yesterday: " + inr_(pays.reduce(function (a, p) { return a + p.amount; }, 0)) + " (" + pays.length + " receipts)" + (Object.keys(by).length ? "\n" + Object.keys(by).map(function (k) { return k + " " + inr_(by[k]); }).join(" · ") : "") +
    "\n🔁 Renewals: " + endToday.length + " end today, " + due.length + " this week" + (bd.length ? "\n🎂 Birthdays: " + bd.map(function (m) { return m.name; }).join(", ") : "") +
    (open.length ? "\n🛠️ Open repairs/complaints: " + open.length : "") + (forms.length ? "\n📝 Forms to approve: " + forms.length : "") + (calls.length ? "\n📞 Enquiries to call today: " + calls.length : ""), { kind: "daily", priority: 3, tags: "sunny" });
}
function nightSummary() {
  var t = day_(0), pays = readAll_("payments", 0).filter(function (p) { return p.date === t && !p.void; }), cash = pays.filter(function (p) { return p.mode === "Cash"; }).reduce(function (a, p) { return a + p.amount; }, 0);
  var exp = readAll_("expenses", 0).filter(function (e) { return e.date === t; }), closed = readAll_("closings", 0).filter(function (c) { return c.date === t; })[0];
  var voids = readAll_("payments", 0).filter(function (p) { return p.void && p.voidAt === t; });
  notify_("🌙 Today at Rhino's Gym", "Collected " + inr_(pays.reduce(function (a, p) { return a + p.amount; }, 0)) + " (" + pays.length + " receipts), cash " + inr_(cash) +
    "\nExpenses " + inr_(exp.reduce(function (a, e) { return a + e.amount; }, 0)) + (voids.length ? "\n❌ Cancelled receipts: " + voids.length : "") +
    "\n" + (closed ? (closed.diff < 0 ? "🚨 Cash short " + inr_(-closed.diff) : "✅ Cash counted and matches") : "⚠️ Cash NOT counted today"), { kind: "daily", priority: closed && closed.diff >= 0 && !voids.length ? 2 : 4, tags: "crescent_moon" });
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
  try { upsertMany_("applications", [rec], rec.ts); try { notify_("📝 New form: " + rec.name, (rec.kind === "renew" ? "Renewal" : "New member") + " · " + plan.name + " · " + rec.payMode + (rec.utr ? "\nUPI ref " + rec.utr : ""), { kind: "form", priority: 4, tags: "memo" }); } catch (x) {} appendAudit_({ name: rec.name, role: "client" }, "Form submitted", (rec.kind === "renew" ? "Renewal" : "New member") + " · " + plan.name + " · " + rec.payMode, rec.ts); }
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
  try { upsertMany_("requests", [rec], now); try { notify_({ repair: "🛠️ Machine broken", complaint: "😟 Complaint", suggestion: "💡 Suggestion", feedback: "⭐ Feedback " + (rec.rating || "") + "/5" }[rec.type], (rec.machine ? rec.machine + ": " : "") + rec.text + "\nFrom " + rec.name + " · " + rec.phone, { kind: "request", priority: rec.type === "feedback" ? 2 : 4, tags: "bell" }); } catch (x) {} appendAudit_({ name: rec.name, role: "member" }, "Request sent", rec.type + ": " + rec.text, now); } finally { lock.releaseLock(); }
  return { ok: true };
}

/* ---------------- storage helpers ---------------- */
function sheet_(name) {
  var ss = book_(), s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, 3).setValues([["id", "updatedAt", "json"]]); s.setFrozenRows(1); }
  return s;
}
function readAll_(col, since) {
  var s = sheet_(col), n = s.getLastRow(); if (n < 2) return [];
  if (since > 0) {   // quick sync: look at the "updated" column only, then read just the rows that changed
    var ts = s.getRange(2, 2, n - 1, 1).getValues(), hit = [];
    for (var i = 0; i < ts.length; i++) if (+ts[i][0] > since) hit.push(i + 2);
    if (!hit.length) return [];
    if (hit.length <= 40) return hit.map(function (r) { return s.getRange(r, 1, 1, 3).getValues()[0]; }).filter(function (r) { return r[0] !== ""; }).map(function (r) { return JSON.parse(r[2]); });
    var a = hit[0], b = hit[hit.length - 1];
    return s.getRange(a, 1, b - a + 1, 3).getValues().filter(function (r) { return r[0] !== "" && +r[1] > since; }).map(function (r) { return JSON.parse(r[2]); });
  }
  return s.getRange(2, 1, n - 1, 3).getValues().filter(function (r) { return r[0] !== ""; }).map(function (r) { return JSON.parse(r[2]); });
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
var KVC_ = null;   // the small settings sheet is read once per request
function kvRows_() { if (KVC_) return KVC_; KVC_ = {}; var s = sheet_("_kv"), n = s.getLastRow(); if (n < 2) return KVC_;
  s.getRange(2, 1, n - 1, 3).getValues().forEach(function (r, i) { if (r[0] !== "") KVC_[String(r[0])] = { row: i + 2, ts: +r[1], rec: JSON.parse(r[2]) }; }); return KVC_; }
function kvGet_(k, since) {
  var i = kvRows_()[k]; if (!i) return null;
  if (since && i.ts <= since) return null;
  return i.rec.v;
}
function kvPut_(k, v, now) { upsertMany_("_kv", [{ id: k, v: v }], now); KVC_ = null; }
function appendAudit_(u, action, detail, now) { upsertMany_("audit", [{ id: "l" + Utilities.getUuid().slice(0, 12), ts: now, srvTs: now, who: u.name, role: u.role, action: action, detail: detail }], now); }
function paymentNos_() { var o = {}; readAll_("payments", 0).forEach(function (p) { o[p.no] = 1; }); return o; }
function nextNo_(used) { var max = 0; Object.keys(used).forEach(function (n) { var m = /^RG-(\d+)$/.exec(n); if (m) max = Math.max(max, +m[1]); }); return "RG-" + String(max + 1).padStart(4, "0"); }
