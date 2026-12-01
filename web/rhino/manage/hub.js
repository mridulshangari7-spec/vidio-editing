/* Rhino's Gym Member corner: song requests, leaderboard, broken machines, complaints, feedback.
   Demo: uses this browser's demo data. Live: talks to the gym's Google Sheet. */
(function(){
"use strict";
const KEY = "rgm_v2", $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const API = (() => { let a = window.RGM_API || ""; try { a = a || localStorage.getItem("rgm_api") || ""; } catch (e) {} return a; })();
const call = (action, body) => fetch(API, { method: "POST", body: JSON.stringify({ action, ...body }) }).then(r => r.json());
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2800); }
const short = n => { const p = String(n).split(" "); return p[0] + (p[1] ? " " + p[1][0] + "." : ""); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const me = () => { try { return JSON.parse(localStorage.getItem("rgm_me")) || {}; } catch (e) { return {}; } };
const setMe = o => { try { localStorage.setItem("rgm_me", JSON.stringify(o)); } catch (e) {} };
let H = null, S = null;

/* ----- data: demo (this browser) or live (server) ----- */
function demoLoad(){ try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!S || !S.v) { S = makeDemo(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} } }
function demoSave(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function hubFromState(){
  const mem = id => S.members.find(m => m.id === id) || { name: "Member" }, ym = iso(new Date()).slice(0, 7);
  const board = c => { const best = {}; (S.scores || []).filter(x => x.compId === c.id).forEach(x => { const b = best[x.memberId]; if (!b || (c.better === "low" ? x.value < b.value : x.value > b.value)) best[x.memberId] = x; });
    return Object.values(best).sort((a, b) => c.better === "low" ? a.value - b.value : b.value - a.value).slice(0, 10).map(x => ({ name: short(mem(x.memberId).name), value: x.value })); };
  const since = iso(new Date(Date.now() - 29 * 864e5)), vis = {}; S.visits.filter(v => v.date >= since).forEach(v => vis[v.memberId] = (vis[v.memberId] || 0) + 1);
  return { gym: S.gym, songs: S.songs || [], queue: (S.queue || []).filter(q => q.status === "playing" || q.status === "queued").sort((a, b) => a.ts - b.ts).map(q => ({ songId: q.songId, name: q.name, status: q.status })),
    comps: (S.comps || []).filter(c => c.status === "active").map(c => ({ name: c.name, unit: c.unit, prize: c.prize, board: board(c) })),
    past: (S.comps || []).filter(c => c.status !== "active").slice(-3).map(c => ({ name: c.name, winners: (c.winners || []).map(short) })),
    regulars: Object.entries(vis).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => ({ name: short(mem(id).name), n })) }; }
async function load(){ if (API) { const j = await call("hub", {}); if (!j.ok) throw new Error(j.error); H = j; } else { demoLoad(); H = hubFromState(); $("dm").innerHTML = '· <span class="demo-tag">DEMO</span>'; } }
async function addSong(songId, name, phone){
  if (API) { const j = await call("queueAdd", { songId, name, phone }); if (!j.ok) throw new Error(j.error); return; }
  const Q = S.queue = S.queue || [], live = Q.filter(q => q.status === "queued" || q.status === "playing");
  if (live.some(q => q.songId === songId)) throw new Error("This song is already in the line");
  if (live.filter(q => q.phone === phone).length >= 2) throw new Error("You already have 2 songs in the line");
  if (live.length >= 20) throw new Error("The line is full. Try in a few minutes");
  Q.push({ id: "q" + Date.now().toString(36), songId, name, phone, ts: Date.now(), status: "queued" }); demoSave(); }
async function sendReq(r){
  if (API) { const j = await call("request", { req: r }); if (!j.ok) throw new Error(j.error); return; }
  (S.requests = S.requests || []).push({ id: "r" + Date.now().toString(36), ts: Date.now(), status: r.type === "feedback" ? "done" : "open", ...r });
  S.audit.push({ id: "l" + Date.now().toString(36), ts: Date.now(), who: r.name, role: "member", action: "Request sent", detail: r.type + ": " + r.text }); demoSave(); }

/* ----- screens ----- */
const who = () => `<div class="two"><label class="f">Your name<input id="wn" value="${esc(me().name || "")}" autocomplete="name"></label><label class="f">Mobile number<input id="wp" inputmode="numeric" maxlength="10" value="${esc(me().phone || "")}"></label></div>`;
const readWho = () => { const name = $("wn").value.trim(), phone = $("wp").value.replace(/\D/g, ""); if (name.length < 2) { toast("Enter your name"); return null; } if (!/^[6-9]\d{9}$/.test(phone)) { toast("Enter your 10-digit mobile number"); return null; } setMe({ name, phone }); return { name, phone }; };
function show(sec){
  document.querySelectorAll("#tiles [data-s]").forEach(b => b.classList.toggle("on", b.dataset.s === sec)); history.replaceState(null, "", "#" + sec); const el = $("sec");
  const songT = id => (H.songs.find(s => s.id === id) || { title: "Song" }).title;
  if (sec === "music") { const now = H.queue.find(q => q.status === "playing"), next = H.queue.filter(q => q.status === "queued");
    el.innerHTML = `<div class="card"><h3>🎵 Now playing</h3>${now ? `<div class="np"><span class="disc">🎵</span><div><b>${esc(songT(now.songId))}</b><span>asked by ${esc(now.name)}</span></div></div>` : '<p class="empty">Nothing playing right now</p>'}
      <h3 style="margin-top:14px">Up next <small>${next.length} in line</small></h3>${next.map((q, i) => `<div class="mrow"><span>${i + 1}. ${esc(songT(q.songId))}</span><b>${esc(q.name)}</b></div>`).join("") || '<p class="empty">Line is empty: your song plays next!</p>'}</div>
      <div class="card"><h3>Pick a song <small>from the gym's playlist</small></h3>${who()}<p style="font-size:12.5px;color:var(--soft);margin-top:8px">Your song joins the line. The song playing now is not stopped. Max 2 songs per person.</p>
        ${H.songs.map(s => `<div class="song"><div><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div><button class="btn sm acc" data-add="${s.id}">+ Add</button></div>`).join("")}</div>`;
    el.querySelectorAll("[data-add]").forEach(b => b.onclick = async () => { const w = readWho(); if (!w) return; b.disabled = true;
      try { await addSong(b.dataset.add, w.name.split(" ")[0], w.phone); toast("Added to the line 🎶"); await load(); show("music"); } catch (e) { toast(e.message); b.disabled = false; } }); }
  if (sec === "board") {
    el.innerHTML = H.comps.map(c => `<div class="card lb"><h3>🏆 ${esc(c.name)} <small>prize: ${esc(c.prize || "—")}</small></h3>
        ${c.board.length >= 3 ? `<div class="top3"><div class="p2"><i>🥈</i>${esc(c.board[1].name)}<br>${c.board[1].value} ${esc(c.unit)}</div><div class="p1"><i>🥇</i>${esc(c.board[0].name)}<br>${c.board[0].value} ${esc(c.unit)}</div><div class="p3"><i>🥉</i>${esc(c.board[2].name)}<br>${c.board[2].value} ${esc(c.unit)}</div></div>` : ""}
        ${c.board.slice(c.board.length >= 3 ? 3 : 0).map((x, i) => `<div class="mrow"><span>${i + (c.board.length >= 3 ? 4 : 1)}. ${esc(x.name)}</span><b>${x.value} ${esc(c.unit)}</b></div>`).join("") || (c.board.length ? "" : '<p class="empty">No scores yet. Ask a trainer to record yours!</p>')}</div>`).join("") +
      `<div class="card lb"><h3>🔥 Most regular, last 30 days</h3>${H.regulars.map((x, i) => `<div class="mrow"><span>${["🥇", "🥈", "🥉"][i] || i + 1 + "."} ${esc(x.name)}</span><b>${x.n} visit${x.n > 1 ? "s" : ""}</b></div>`).join("") || '<p class="empty">—</p>'}</div>
      ${H.past.length ? `<div class="card"><h3>Past winners</h3>${H.past.map(p => `<div class="mrow"><span>${esc(p.name)}</span><b>${p.winners.map((w, i) => ["🥇", "🥈", "🥉"][i] + " " + esc(w)).join(" ")}</b></div>`).join("")}</div>` : ""}
      <p style="font-size:12.5px;color:var(--soft);text-align:center">Want to compete? Ask a trainer at the gym to record your score.</p>`; }
  if (["repair", "complaint", "feedback"].includes(sec)) { let stars = 0;
    el.innerHTML = `<div class="card"><h3>${sec === "repair" ? "🛠️ Report a broken machine" : sec === "complaint" ? "😟 Complaint or suggestion" : "⭐ Rate Rhino's Gym"}</h3>
      ${sec === "repair" ? `<label class="f">Which machine?<select id="mc">${["Treadmill", "Cross trainer", "Cycle", "Bench press", "Smith machine", "Cable machine", "Leg press", "Dumbbells", "AC / fan", "Music system", "Washroom", "Other"].map(x => `<option>${x}</option>`).join("")}</select></label>` : ""}
      ${sec === "complaint" ? `<div class="seg" id="ct" style="margin-top:10px"><button data-t="complaint" class="on">😟 Complaint</button><button data-t="suggestion">💡 Suggestion</button></div>` : ""}
      ${sec === "feedback" ? `<div class="stars" id="st">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}">⭐</button>`).join("")}</div>` : ""}
      <label class="f">${sec === "feedback" ? "What do you like? What can we do better?" : "Tell us what happened"}<textarea id="tx" rows="4"></textarea></label>${who()}
      <button class="btn acc" id="snd" style="width:100%;height:48px;margin-top:14px">Send to the owner</button><p style="font-size:12.5px;color:var(--soft);margin-top:8px;text-align:center">It goes straight to the gym owner.</p></div>`;
    let ctype = "complaint"; if ($("ct")) $("ct").onclick = e => { const b = e.target.closest("button"); if (!b) return; ctype = b.dataset.t; $("ct").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
    if ($("st")) $("st").onclick = e => { const b = e.target.closest("button"); if (!b) return; stars = +b.dataset.n; $("st").querySelectorAll("button").forEach(x => x.classList.toggle("on", +x.dataset.n <= stars)); };
    $("snd").onclick = async () => { const text = $("tx").value.trim(); if (sec === "feedback" && !stars) return toast("Tap the stars to rate"); if (text.length < 3 && sec !== "feedback") return toast("Write a few words");
      const w = readWho(); if (!w) return; $("snd").disabled = true;
      try { await sendReq({ type: sec === "complaint" ? ctype : sec, name: w.name, phone: w.phone, machine: $("mc") ? $("mc").value : "", text: text || "(no comment)", rating: stars || undefined });
        el.innerHTML = `<div class="card" style="text-align:center;padding:30px"><div style="font-size:46px">🙏</div><h2>Thank you!</h2><p style="color:var(--soft);margin-top:6px">${sec === "feedback" ? "Your rating helps us improve." : "The owner has been told. We will fix it soon."}</p></div>`; }
      catch (e) { toast(e.message || "Could not send. Check your internet."); $("snd").disabled = false; } }; }
}
$("tiles").onclick = e => { const b = e.target.closest("[data-s]"); if (b) show(b.dataset.s); };
load().then(() => show((location.hash || "#music").slice(1))).catch(() => { $("sec").innerHTML = '<div class="card" style="text-align:center;padding:30px">Could not load. Check your internet and try again.</div>'; });
})();
