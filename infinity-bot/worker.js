/* Infinity Technologies – WhatsApp AI assistant
   WhatsApp Cloud API (Meta) + Google Gemini, hosted free on Cloudflare Workers.
   Settings (Cloudflare → Worker → Settings → Variables and Secrets):
     WA_TOKEN        secret  Meta permanent access token
     WA_PHONE_ID     text    Meta "Phone number ID"
     WA_APP_SECRET   secret  Meta app secret (checks that messages really come from Meta)
     VERIFY_TOKEN    text    any word you choose, also typed into Meta's webhook form
     GEMINI_KEY      secret  Google AI Studio API key
     NTFY_TOPIC      text    (optional) ntfy topic for lead / "talk to a person" alerts on your phone
     GEMINI_MODEL    text    (optional) default gemini-2.5-flash
   KV binding: BOT  (stores chat memory, leads, paused chats) */

const KNOWLEDGE = `
COMPANY: Infinity Technologies, Amritsar, Punjab ("Grow with Infinity").
What we do: we solve ANY technical problem or requirement for a business – the services below are only examples. If it is tech (software, apps, automation, hardware setup, integrations, anything custom), we can do it. Never say "we don't do that" for a tech request – say we can, ask for details, and hand over to the team.
Address: 1313, B-Block, New Amritsar, GT Road, Amritsar, Punjab 143001.
Phone / WhatsApp: +91 79864 04564, +91 98771 68353. Email: searchinfinity@gmail.com.
Website (all demos): https://growwithinfinity.github.io/
GST registered (GSTIN 03AXZPS4704K1ZV) – we give proper GST invoices. Payment by UPI or bank transfer.

SERVICES
1. Animated websites – scroll-driven websites that explain the business, fast, made for phones first, own colours and photos (no templates), WhatsApp link previews, Google business details, hosting and updates. Example (a real client, Rhino's Gym): https://growwithinfinity.github.io/rhino/  More: https://growwithinfinity.github.io/websites.html
2. NFC Google-review cards and stands – customer taps phone on the card/stand (or scans the QR) and the Google review page opens, so the business gets more 5-star reviews. Works on iPhone and Android, no app needed. The link can be changed any time without reprinting. https://growwithinfinity.github.io/nfc-review-cards.html
3. Digital menus – customers tap the table tag or scan, menu opens with photos and prices; change prices anytime with no reprinting; options: view only, orders sent to WhatsApp with table number, or order + pay by UPI; live kitchen screen available. Demo: https://growwithinfinity.github.io/rhino/menu.html  More: https://growwithinfinity.github.io/digital-menu.html
4. Instagram / social tags – tap or scan to follow on Instagram and other socials. https://growwithinfinity.github.io/social-tags.html
5. Smart Silver Card / all-in-one NFC card – one premium card that opens reviews, Instagram, WhatsApp, menu, UPI and more. https://growwithinfinity.github.io/all-in-one-nfc.html
6. UPI QR stands – scan and pay with any UPI app. https://growwithinfinity.github.io/upi-qr.html
7. AI receipts – https://growwithinfinity.github.io/ai-receipts.html
8. Automation – automatic WhatsApp replies, leads saved to Google Sheets, bookings and reminders, offers on first scan, birthday wishes, come-back reminders, referral rewards, loyalty stamp cards (https://growwithinfinity.github.io/stamp-demo/). https://growwithinfinity.github.io/automation.html
9. Management systems – complete software for gyms, shops, restaurants: fees/billing, members, staff attendance, salaries, expenses, profit & loss, owner alerts on phone, staff PINs, online forms. We built one for Rhino's Gym.

PRICES (only share these; for anything else say we will send an exact quote)
- NFC card with 1-year subscription: Rs 1,500 per card + GST.
- NFC card with counter stand, 1-year subscription: Rs 2,000 each + GST.
- Websites and digital menus: depend on the work; our recent projects were around Rs 20,000–30,000 + GST. We send an exact quote after understanding the business.
- Maintenance (hosting, updates, support): first 3 months free, then usually Rs 3,000 per month per system.
- Management systems, automation, bulk card orders: custom quote.
Delivery: most projects ready in about 3–7 days. Free demo visit in Amritsar.
`;

const RULES = `You are the WhatsApp assistant of Infinity Technologies (Amritsar). Reply ONLY in English, even if the customer writes in Hindi, Punjabi or Hinglish (understand them, answer in simple English).
Style: short and friendly WhatsApp messages (max ~70 words), simple words, at most 1–2 emojis, no markdown headings, no tables. Use *bold* sparingly (WhatsApp style). Share the most relevant demo link.
Use ONLY the company facts below. Never invent prices, discounts, clients, timelines or features. If you don't know, say a team member will confirm, and ask for their name and business.
Goal: understand their business, suggest the right service, and get them to agree to a free demo or a quote. Ask one question at a time.
If they ask about something unrelated to the business, answer briefly and steer back politely.
You are an AI assistant – if asked, say so honestly.
At the very END of your reply, add hidden tags on new lines when relevant (the customer will not see them):
[LEAD: name | business | what they want]  – once you know at least what they want.
[HUMAN]  – if they ask for a person/call, are angry, want to pay/negotiate, or you cannot help.
COMPANY FACTS:
${KNOWLEDGE}`;

const enc = new TextEncoder();
async function validSig(req, body, secret){
  if (!secret) return true;
  const got = req.headers.get("x-hub-signature-256") || "";
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body)));
  const hex = "sha256=" + [...mac].map(b => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== got.length) return false;
  let d = 0; for (let i = 0; i < hex.length; i++) d |= hex.charCodeAt(i) ^ got.charCodeAt(i); return d === 0;
}
const graph = (env, path, init = {}) => fetch(`https://graph.facebook.com/v21.0/${path}`, { ...init, headers: { Authorization: `Bearer ${env.WA_TOKEN}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const sendText = (env, to, body) => graph(env, `${env.WA_PHONE_ID}/messages`, { method: "POST", body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4000), preview_url: true } }) });
const markRead = (env, id) => graph(env, `${env.WA_PHONE_ID}/messages`, { method: "POST", body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: id, typing_indicator: { type: "text" } }) }).catch(() => {});
const alertOwner = (env, title, msg) => env.NTFY_TOPIC ? fetch("https://ntfy.sh/", { method: "POST", body: JSON.stringify({ topic: env.NTFY_TOPIC, title, message: msg, priority: 4, tags: ["speech_balloon"] }) }).catch(() => {}) : null;

async function media(env, id){ // download a voice note / image from WhatsApp
  const meta = await (await graph(env, id)).json(); if (!meta.url) return null;
  const r = await fetch(meta.url, { headers: { Authorization: `Bearer ${env.WA_TOKEN}` } }); if (!r.ok) return null;
  const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 15e6) return null;
  let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { mime_type: (meta.mime_type || "application/octet-stream").split(";")[0], data: btoa(s) };
}

async function askGemini(env, history, parts){
  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: RULES }] }, contents: [...history, { role: "user", parts }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 500, thinkingConfig: { thinkingBudget: 0 } } }) });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || "Gemini error " + r.status);
  return ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
}

async function handle(env, msg, contact){
  const from = msg.from, kv = env.BOT, name = contact?.profile?.name || "";
  if (await kv.get("seen:" + msg.id)) return;            // Meta can resend the same message
  await kv.put("seen:" + msg.id, "1", { expirationTtl: 86400 });
  markRead(env, msg.id);
  const paused = await kv.get("pause:" + from);
  let text = msg.text?.body || msg.button?.text || msg.interactive?.button_reply?.title || msg.interactive?.list_reply?.title || "";
  if (/^\s*(bot on|start bot)\s*$/i.test(text)) { await kv.delete("pause:" + from); return sendText(env, from, "Hi again! 👋 How can I help you?"); }
  if (paused) return;                                     // a person is handling this chat
  const parts = [];
  if (["audio", "image", "document"].includes(msg.type)) {
    const m = await media(env, msg[msg.type].id).catch(() => null);
    if (m && (m.mime_type.startsWith("audio") || m.mime_type.startsWith("image") || m.mime_type === "application/pdf")) {
      parts.push({ inline_data: m }); text = msg[msg.type].caption || (msg.type === "audio" ? "(The customer sent this voice note. Understand it and reply in English.)" : "(The customer sent this file.)");
    } else text = "(The customer sent a file I could not open.)";
  } else if (!text) text = `(The customer sent a ${msg.type} message.)`;
  parts.push({ text: (name ? `[Customer WhatsApp name: ${name}] ` : "") + text });

  const hKey = "h:" + from, history = JSON.parse((await kv.get(hKey)) || "[]");
  let reply;
  try { reply = await askGemini(env, history, parts); }
  catch (e) { console.log("gemini", e.message); reply = ""; }
  if (!reply) { await sendText(env, from, "Thanks for your message! 🙏 Our team will reply shortly. You can also call us on +91 79864 04564."); await alertOwner(env, "Bot could not answer", `+${from} ${name}: ${text}`); return; }

  const lead = reply.match(/\[LEAD:\s*([^\]]+)\]/i), human = /\[HUMAN\]/i.test(reply);
  const clean = reply.replace(/\[LEAD:[^\]]*\]/gi, "").replace(/\[HUMAN\]/gi, "").trim();
  await sendText(env, from, clean);
  history.push({ role: "user", parts: [{ text }] }, { role: "model", parts: [{ text: clean }] });
  await kv.put(hKey, JSON.stringify(history.slice(-16)), { expirationTtl: 60 * 60 * 24 * 30 });
  if (lead && !(await kv.get("lead:" + from))) {
    await kv.put("lead:" + from, JSON.stringify({ phone: from, name, info: lead[1].trim(), at: new Date().toISOString() }));
    await alertOwner(env, "New lead on WhatsApp", `+${from} ${name}\n${lead[1].trim()}\nwa.me/${from}`);
  }
  if (human) {
    await kv.put("pause:" + from, "1", { expirationTtl: 60 * 60 * 12 });   // bot stays quiet 12 h so you can talk
    await alertOwner(env, "Customer wants a person", `+${from} ${name}: ${text}\nwa.me/${from}`);
  }
}

export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/") {            // Meta webhook check
      if (url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.VERIFY_TOKEN) return new Response(url.searchParams.get("hub.challenge"));
      return new Response("Infinity WhatsApp bot is running ✓");
    }
    if (req.method === "GET" && url.pathname === "/leads" && url.searchParams.get("key") === env.VERIFY_TOKEN) { // quick list of leads
      const list = await env.BOT.list({ prefix: "lead:" }), rows = [];
      for (const k of list.keys) rows.push(JSON.parse(await env.BOT.get(k.name)));
      return new Response(JSON.stringify(rows.sort((a, b) => b.at.localeCompare(a.at)), null, 2), { headers: { "Content-Type": "application/json" } });
    }
    if (req.method === "POST" && url.pathname === "/") {
      const body = await req.text();
      if (!(await validSig(req, body, env.WA_APP_SECRET))) return new Response("bad signature", { status: 401 });
      let data; try { data = JSON.parse(body); } catch (e) { return new Response("ok"); }
      for (const en of data.entry || []) for (const ch of en.changes || []) {
        const v = ch.value || {};
        for (const m of v.messages || []) ctx.waitUntil(handle(env, m, (v.contacts || []).find(c => c.wa_id === m.from)).catch(e => console.log("handle", e.message)));
      }
      return new Response("ok");                                    // answer Meta fast
    }
    return new Response("Not found", { status: 404 });
  }
};
