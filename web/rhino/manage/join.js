/* Rhino's Gym: membership / renewal form the client fills on their own phone.
   Demo version: the form is saved in this browser and shows up in the Manager under "Client forms".
   Live version: it is sent to the gym's online database. */
(function(){
"use strict";
const KEY = "rgm_v2", $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inr = n => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const D = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const fmt = d => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2600); }
const API = (() => { let a = window.RGM_API || ""; try { a = a || localStorage.getItem("rgm_api") || ""; } catch (e) {} return a; })();
const call = (action, body) => fetch(API, { method: "POST", body: JSON.stringify({ action, ...body }) }).then(r => r.json());
let S; const today = new Date(); today.setHours(0, 0, 0, 0);
let plans, PT, trainers, shot = "", ex = null;
function init(){ plans = S.plans.filter(p => !p.pt && !p.upgrade && p.active !== false); PT = S.plans.find(p => p.pt && p.active !== false); trainers = S.staff.filter(s => s.active !== false && s.role === "Trainer"); render(); }

function render(){
  $("j").innerHTML = `<div class="jh"><img src="../img/logo.png" alt=""><div><b>Rhino's Gym</b><span>Membership form${S.demo ? ' · <span class="demo-tag">DEMO</span>' : ""}</span></div></div>
  <div class="card"><h3>Your phone number</h3><p style="font-size:13px;color:var(--soft)">Already a member? We'll fill in your details.</p>
    <label class="f"><input id="ph" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" autocomplete="tel"></label><div id="phs"></div></div>
  <div class="card"><h3>Your details</h3>
    <label class="f">Full name<input id="nm" autocomplete="name"></label>
    <div class="two"><label class="f">Date of birth<input id="dob" type="date" max="${iso(today)}"></label><label class="f">Gender<select id="gd"><option value="">Choose</option><option value="M">Male</option><option value="F">Female</option></select></label></div>
    <label class="f">Address<input id="ad" placeholder="House no., area, city"></label>
    <label class="f">Emergency contact (family member's number)<input id="em" inputmode="numeric" maxlength="10"></label>
    <div class="two"><label class="f">Wedding anniversary (optional)<input id="an" type="date"></label><label class="f">Who told you about us? (optional)<input id="rf" placeholder="Friend's name or phone"></label></div>
    <div class="two"><label class="f">Your goal<select id="go"><option value="">Choose</option><option>Weight loss</option><option>Muscle gain</option><option>General fitness</option><option>Strength</option><option>Sports</option></select></label><label class="f">Any health issue?<input id="he" placeholder="e.g. knee pain, BP, none"></label></div></div>
  <div class="card"><h3>Choose your plan</h3><p style="font-size:13px;color:var(--soft)">The price is fixed for each plan.</p>
    <div class="plans">${plans.map((p, i) => `<label><input type="radio" name="pl" value="${p.id}" ${i === 0 ? "checked" : ""}><b>${esc(p.name)}</b><span>${inr(p.price)} · ${esc(p.dur || (p.days && p.days < 28 ? p.days + " days" : p.months + " month" + (p.months > 1 ? "s" : "")))}</span>${(p.gifts || []).length || p.freeze || p.deposit ? `<small style="display:block;font-size:11.5px;opacity:.75;margin-top:2px">${esc([...(p.gifts || []), ...(p.freeze ? [p.freeze + " days freeze"] : []), ...(p.extras || []), ...(p.deposit ? ["₹" + p.deposit + " back after " + (p.target || 70) + " days"] : [])].join(" · "))}</small>` : ""}</label>`).join("")}</div>
    ${PT ? `<label class="f" style="margin-top:12px">Trainer<select id="pt"><option value="">General trainer (included)</option>${trainers.map(t => `<option value="${t.id}">Personal trainer: ${esc(t.name)} (+${inr(PT.price)}/month)</option>`).join("")}</select></label>` : ""}
    <div class="sumbox" id="sum"></div></div>
  <div class="card"><h3>Payment</h3>
    <div class="seg" id="pm" style="margin-top:8px"><button data-m="UPI" class="on">UPI / scan</button><button data-m="Cash at desk">Cash at desk</button><button data-m="Card at desk">Card at desk</button></div>
    <div id="upiBox"><div class="qr" id="qr"></div>
      <label class="f">UPI reference no. (UTR, 12 digits)<input id="utr" inputmode="numeric" placeholder="From your payment app"></label>
      <label class="f">Payment screenshot<input id="sh" type="file" accept="image/*"><small>Optional, but it helps the gym confirm your payment faster</small></label></div>
    <label class="chk"><input type="checkbox" id="ok1"><span>I confirm my details are correct and I am medically fit to exercise. I will follow the gym's rules.</span></label>
    <button class="btn acc" id="send" style="width:100%;height:50px;margin-top:14px;font-size:16px">Submit form</button></div>`;
  let mode = "UPI";
  const cur = () => { const p = S.plans.find(x => x.id === document.querySelector("[name=pl]:checked").value), pt = $("pt") ? $("pt").value : "";
    const from = ex && ex.end && D(ex.end) >= today ? new Date(D(ex.end).getTime() + 864e5) : today, to = p.days ? new Date(from.getTime() + (p.days - 1) * 864e5) : new Date(addM(from, p.months).getTime() - 864e5);
    return { p, pt, total: p.price + (pt ? PT.price : 0), from, to }; };
  const upd = () => { const c = cur();
    $("sum").innerHTML = `<div><span>${esc(c.p.name)}</span><b>${inr(c.p.price)}</b></div>${c.pt ? `<div><span>Personal trainer</span><b>${inr(PT.price)}</b></div>` : ""}<div><span>Valid</span><b>${fmt(c.from)} → ${fmt(c.to)}</b></div><div class="big"><span>To pay</span><b>${inr(c.total)}</b></div>`;
    $("upiBox").hidden = mode !== "UPI";
    if (mode === "UPI") { if (S.gym.upi && window.qrcode) { const q = qrcode(0, "M"); q.addData(`upi://pay?pa=${encodeURIComponent(S.gym.upi)}&pn=${encodeURIComponent("Rhino's Gym")}&am=${c.total}&cu=INR&tn=${encodeURIComponent("Membership " + c.p.name)}`); q.make();
        $("qr").innerHTML = q.createImgTag(6, 8) + `<div style="margin-top:6px">Scan with any UPI app · <b style="color:var(--ink)">${inr(c.total)}</b> is filled in</div>`; }
      else $("qr").innerHTML = "The gym's UPI QR will appear here once the gym adds its UPI ID.<br>For now, pay at the desk."; } };
  document.querySelectorAll("[name=pl]").forEach(r => r.onchange = upd); if ($("pt")) $("pt").onchange = upd;
  $("pm").onclick = e => { const b = e.target.closest("button"); if (!b) return; mode = b.dataset.m; $("pm").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); upd(); };
  $("sh").onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); let q = .7; shot = c.toDataURL("image/jpeg", q); while (shot.length > 44000 && q > .2) { q -= .1; shot = c.toDataURL("image/jpeg", q); } if (shot.length > 44000) { const c2 = document.createElement("canvas"); c2.width = c.width / 2; c2.height = c.height / 2; c2.getContext("2d").drawImage(c, 0, 0, c2.width, c2.height); shot = c2.toDataURL("image/jpeg", .5); } toast("Screenshot added"); }; im.src = r.result; }; r.readAsDataURL(f); };
  const welcome = () => { $("phs").innerHTML = `<div class="status ok" style="margin-top:8px"><div><b>Welcome back, ${esc(ex.name.split(" ")[0])}!</b><span>Your membership ${ex.end && D(ex.end) >= today ? "is valid till" : "ended on"} ${ex.end ? fmt(D(ex.end)) : "—"}. This form will renew it.</span></div></div>`; };
  $("ph").oninput = () => { const v = $("ph").value.replace(/\D/g, ""); $("ph").value = v;
    if (API) { ex = null; $("phs").innerHTML = ""; upd(); if (v.length === 10) call("lookup", { phone: v }).then(j => { if (j.found && $("ph").value === v) { ex = { name: j.firstName, end: j.end }; welcome(); upd(); } }).catch(() => {}); return; }
    ex = v.length === 10 ? S.members.find(m => m.phone === v) : null;
    if (ex) { $("phs").innerHTML = `<div class="status ok" style="margin-top:8px"><div><b>Welcome back, ${esc(ex.name.split(" ")[0])}!</b><span>Your membership ${ex.end && D(ex.end) >= today ? "is valid till" : "ended on"} ${ex.end ? fmt(D(ex.end)) : "—"}. This form will renew it.</span></div></div>`;
      $("nm").value = ex.name; $("dob").value = ex.dob || ""; $("gd").value = ex.gender || ""; $("ad").value = ex.address || ""; $("em").value = ex.emergency || ""; $("go").value = ex.goal || ""; $("he").value = ex.health || ""; }
    else $("phs").innerHTML = ""; upd(); };
  $("send").onclick = () => { const c = cur(), v = id => $(id).value.trim(), phone = v("ph"), dob = v("dob");
    if (!/^[6-9]\d{9}$/.test(phone)) return toast("Enter a valid 10-digit mobile number");
    if (v("nm").length < 3) return toast("Enter your full name");
    if (!dob) return toast("Enter your date of birth"); const age = (today - D(dob)) / 3.156e10; if (age < 12 || age > 90) return toast("Check your date of birth");
    if (!v("gd")) return toast("Choose gender"); if (v("ad").length < 5) return toast("Enter your address");
    if (!/^\d{10}$/.test(v("em")) || v("em") === phone) return toast("Enter a family member's 10-digit number");
    if (mode === "UPI" && S.gym.upi && !/^\d{12}$/.test(v("utr").replace(/\s/g, "")) && !shot) return toast("Enter the 12-digit UPI reference no. or add the screenshot");
    if (!$("ok1").checked) return toast("Please tick the confirmation box");
    const a = { id: "f" + Date.now().toString(36), ts: Date.now(), kind: ex ? "renew" : "new", name: v("nm"), phone, dob, gender: v("gd"), address: v("ad"), emergency: v("em"), goal: v("go"), health: v("he"), anniv: v("an"), ref: v("rf"), plan: c.p.id, pt: c.pt, payMode: mode === "UPI" && !S.gym.upi ? "Cash at desk" : mode, utr: v("utr"), shot, status: "pending" };
    const doneScreen = () => { $("j").innerHTML = `<div class="card done"><div class="tick">✓</div><h2>Form sent</h2><p style="color:var(--soft);margin-top:6px">Thank you, ${esc(a.name.split(" ")[0])}! The gym will confirm your payment and send your receipt on WhatsApp.</p>
      <div class="sumbox" style="text-align:left"><div><span>Plan</span><b>${esc(c.p.name)}${c.pt ? " + personal trainer" : ""}</b></div><div><span>Valid</span><b>${fmt(c.from)} → ${fmt(c.to)}</b></div><div class="big"><span>Amount</span><b>${inr(c.total)}</b></div></div>
      ${a.payMode !== "UPI" ? `<p style="font-size:13.5px;margin-top:10px">Please pay <b>${inr(c.total)}</b> at the desk and ask for your receipt.</p>` : ""}</div>`; };
    if (API) { $("send").disabled = true; $("send").textContent = "Sending…";
      call("apply", { form: a }).then(j => { if (!j.ok) throw new Error(j.error); doneScreen(); })
        .catch(e => { toast(e.message && e.message !== "Failed to fetch" ? e.message : "Could not send. Check your internet."); $("send").disabled = false; $("send").textContent = "Submit form"; }); return; }
    let cur2; try { cur2 = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!cur2 || !cur2.v) cur2 = S;
    (cur2.applications = cur2.applications || []).push(a); cur2.audit.push({ id: "l" + Date.now().toString(36), ts: Date.now(), who: a.name, role: "client", action: "Form submitted", detail: `${a.kind === "renew" ? "Renewal" : "New member"} · ${c.p.name} · ${inr(c.total)} · ${a.payMode}` });
    try { localStorage.setItem(KEY, JSON.stringify(cur2)); } catch (e) { return toast("Could not save. Try a smaller screenshot."); }
    doneScreen(); };
  upd();
}
if (API) { $("j").innerHTML = '<div class="card" style="text-align:center;padding:40px">Loading…</div>';
  call("public", {}).then(j => { if (!j.ok) throw 0; S = { demo: false, gym: j.gym || {}, plans: j.plans || [], staff: (j.trainers || []).map(t => ({ ...t, role: "Trainer", active: true })), members: [] }; init(); })
    .catch(() => { $("j").innerHTML = '<div class="card" style="text-align:center;padding:40px">Could not load the form. Check your internet and try again.</div>'; }); }
else { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!S || !S.v) S = makeDemo(); init(); }
})();
