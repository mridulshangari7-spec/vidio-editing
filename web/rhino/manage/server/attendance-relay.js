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
  const now = Date.now(), out = [];
  for (const line of body.split(/\r?\n/)) {
    const f = line.split("\t"); if (f.length < 2) continue;
    const pin = (f[0] || "").replace(/^PIN=/, "").trim(), ts = (f[1] || "").trim();
    if (!/^\d+$/.test(pin) || !/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(ts)) continue;
    const t = Date.parse(ts.replace(" ", "T") + "+05:30"); if (isNaN(t) || now - t > MAX_AGE_H * 3600e3) continue;
    out.push({ pin, ts: ts.slice(0, 19) });
  }
  return out;
}
async function forward(env, sn, logs){
  const r = await fetch(env.GAS_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "device", key: env.DEVICE_KEY, sn, logs }) });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.error || "Apps Script error " + r.status); return j;
}
export default {
  async fetch(req, env){
    const url = new URL(req.url), sn = url.searchParams.get("SN") || "", p = url.pathname.replace(/\/+$/, "");
    if (p === "" || p === "/") return OK("Rhino's Gym attendance relay is running ✓");
    if (p.endsWith("/iclock/registry")) return OK("RegistryCode=RHINOS01");
    if (p.endsWith("/iclock/cdata") && req.method === "GET") return OK(options(sn));
    if (p.endsWith("/iclock/push")) return OK(options(sn));
    if (p.endsWith("/iclock/getrequest")) return OK("OK");
    if (p.endsWith("/iclock/devicecmd")) return OK("OK");
    if (p.endsWith("/iclock/ping")) return OK("OK");
    if (p.endsWith("/iclock/cdata") && req.method === "POST") {
      const body = await req.text(), table = (url.searchParams.get("table") || "").toUpperCase();
      if (table === "ATTLOG" || table === "RTLOG") {
        const logs = parseAttlog(body), lines = body.split(/\r?\n/).filter(Boolean).length;
        if (logs.length) { try { await forward(env, sn, logs); } catch (e) { console.log("forward failed", e.message); return new Response("ERROR", { status: 500 }); } }   // machine retries later
        return OK("OK: " + lines);
      }
      return OK("OK: " + body.split(/\r?\n/).filter(Boolean).length);   // users, photos, operation logs: accept and ignore
    }
    return OK("OK");
  }
};
