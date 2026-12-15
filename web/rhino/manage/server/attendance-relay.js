/* Rhino's Gym – eSSL / ZKTeco face machine relay (Cloudflare Worker, free plan).
   The machine's "Cloud Server / ADMS" setting points here. It speaks the machine's
   iclock push protocol and forwards every punch to the gym's Google Apps Script.
   Settings → Variables and Secrets:
     GAS_URL     text    the gym's Apps Script web-app link (…/exec)
     DEVICE_KEY  secret  the key shown in the gym software: Settings → Face / fingerprint machine */
const OK = (t = "OK") => new Response(t, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
const MAX_AGE_H = 48;   // ignore old punches the machine may re-send (history stays on the machine)

function options(sn){
  return [`GET OPTION FROM: ${sn}`, "ATTLOGStamp=None", "OPERLOGStamp=9999", "ATTPHOTOStamp=None", "ErrorDelay=30", "Delay=10",
    "TransTimes=00:00;14:05", "TransInterval=1", "TransFlag=TransData AttLog", "TimeZone=5.5", "Realtime=1", "Encrypt=None", "ServerVer=2.4.1", "PushProtocolVer=2.4.1"].join("\n");
}
function parseAttlog(body){
  // Handles both formats: classic "PIN<TAB>2026-12-09 21:10:05<TAB>…" and newer "time=…<TAB>pin=…<TAB>…"
  const now = Date.now(), out = [];
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    let pin = "", ts = "";
    if (/(^|\t)\s*(pin|PIN|time|TIME)=/.test(line)) {
      const o = {}; line.split("\t").forEach(kv => { const i = kv.indexOf("="); if (i > 0) o[kv.slice(0, i).trim().toLowerCase()] = kv.slice(i + 1).trim(); });
      pin = o.pin || o.userid || o.user_id || ""; ts = o.time || o.checktime || o.datetime || "";
    } else { const f = line.split("\t"); pin = (f[0] || "").replace(/^PIN=/i, "").trim(); ts = (f[1] || "").trim(); }
    if (!/^\w+$/.test(pin) || pin === "0" || !/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(ts)) continue;
    const t = Date.parse(ts.replace(" ", "T").slice(0, 19) + "+05:30"); if (isNaN(t) || now - t > MAX_AGE_H * 3600e3) continue;
    out.push({ pin, ts: ts.slice(0, 19) });
  }
  return out;
}
async function forward(env, sn, logs){
  const r = await fetch(env.GAS_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "device", key: env.DEVICE_KEY, sn, logs }) });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.error || "Apps Script error " + r.status); return j;
}
async function gas(env, body){
  const r = await fetch(env.GAS_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ key: env.DEVICE_KEY, ...body }) });
  return r.json().catch(() => ({}));
}
/* Portal → machine: new members, name changes, valid-till dates. Asks the portal at most once a minute when nothing is waiting. */
async function commands(env, sn){
  const ck = new Request("https://relay.local/idle/" + encodeURIComponent(sn || "x"));
  if (await caches.default.match(ck)) return "OK";
  const j = await gas(env, { action: "deviceCmds", sn });
  const lines = (j && j.ok && j.lines) || [];
  if (!lines.length) { await caches.default.put(ck, new Response("1", { headers: { "Cache-Control": "max-age=60" } })); return "OK"; }
  console.log("to machine:", lines.length, lines[0]);
  return lines.join("\n") + "\n";
}
function parseAcks(body){
  return body.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const o = {}; l.split("&").forEach(kv => { const i = kv.indexOf("="); if (i > 0) o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); return { id: o.ID, ret: o.Return, cmd: o.CMD }; }).filter(a => a.id);
}
export default {
  async fetch(req, env){
    const url = new URL(req.url), sn = url.searchParams.get("SN") || "", p = url.pathname.replace(/\/+$/, "").replace(/\.aspx$/i, "");   // some eSSL models add .aspx
    const body = req.method === "POST" ? await req.text() : "";
    if (p.includes("iclock") && !p.endsWith("/getrequest")) console.log(req.method, url.pathname + url.search, body.slice(0, 400).replace(/\t/g, " | "));
    if (p === "" || p === "/") return OK("Rhino's Gym attendance relay is running ✓");
    if (p.endsWith("/iclock/registry")) return OK("RegistryCode=RHINOS01");
    if (p.endsWith("/iclock/cdata") && req.method === "GET") return OK(options(sn));
    if (p.endsWith("/iclock/push")) return OK(options(sn));
    if (p.endsWith("/iclock/getrequest")) { try { return OK(await commands(env, sn)); } catch (e) { console.log("commands failed", e.message); return OK("OK"); } }
    if (p.endsWith("/iclock/devicecmd")) { const acks = parseAcks(body); console.log("machine replied:", JSON.stringify(acks)); if (acks.length) { try { await gas(env, { action: "deviceAck", sn, acks }); } catch (e) {} } return OK("OK"); }
    if (p.endsWith("/iclock/ping")) return OK("OK");
    if (p.endsWith("/iclock/cdata") && req.method === "POST") {
      const table = (url.searchParams.get("table") || "").toUpperCase();
      if (table === "ATTLOG" || table === "RTLOG" || /(^|\t)\s*(time|pin)=/i.test(body) && !/^(USER|USERINFO|BIODATA|OPERLOG|ATTPHOTO|USERPIC|BIOPHOTO)/i.test(table)) {
        const logs = parseAttlog(body), lines = body.split(/\r?\n/).filter(Boolean).length;
        console.log("punches found:", JSON.stringify(logs));
        if (logs.length) { try { const j = await forward(env, sn, logs); console.log("saved:", JSON.stringify(j)); } catch (e) { console.log("forward failed", e.message); return new Response("ERROR", { status: 500 }); } }   // machine retries later
        return OK("OK: " + lines);
      }
      return OK("OK: " + body.split(/\r?\n/).filter(Boolean).length);   // users, photos, operation logs: accept and ignore
    }
    return OK("OK");
  }
};
