# Infinity WhatsApp AI bot – setup (all free)

Customer messages on WhatsApp → Meta sends it to our Cloudflare Worker → Gemini writes the answer (English) using the company facts in `worker.js` → reply goes back on WhatsApp.
Leads and "I want to talk to a person" requests come to your phone as ntfy alerts.

## 1. Gemini key (2 min)
1. Open https://aistudio.google.com/apikey → sign in → **Create API key** → copy it.
2. Free tier is enough for a small business. Note: on the free tier Google may use the chats to improve its products – don't use the bot for private data.

## 2. Cloudflare Worker (5 min)
1. https://dash.cloudflare.com → sign up (free) → **Workers & Pages → Create → Create Worker** → name `infinity-bot` → Deploy.
2. **Edit code** → delete everything → paste all of `worker.js` → **Deploy**.
3. **Storage & Databases → KV → Create** a namespace `infinity-bot`. Then Worker → **Settings → Bindings → Add → KV namespace**, variable name `BOT`, pick `infinity-bot`.
4. Worker → **Settings → Variables and Secrets → Add**:
   | Name | Type | Value |
   |---|---|---|
   | GEMINI_KEY | Secret | key from step 1 |
   | VERIFY_TOKEN | Text | any word, e.g. `infinity2026` |
   | NTFY_TOPIC | Text | a long secret topic name (install the ntfy app and subscribe to it) |
   | WA_TOKEN, WA_PHONE_ID, WA_APP_SECRET | from step 3 below |
5. Your bot address is shown at the top, like `https://infinity-bot.<name>.workers.dev`. Opening it should say **"Infinity WhatsApp bot is running ✓"**.

## 3. Meta WhatsApp Cloud API (15 min)
1. https://developers.facebook.com → **My Apps → Create app** → type **Business** → add product **WhatsApp**.
2. **WhatsApp → API Setup**: Meta gives a free **test number**. Copy the **Phone number ID** → `WA_PHONE_ID`. Add your own phone as a test recipient.
3. **App settings → Basic → App secret** → `WA_APP_SECRET`.
4. Permanent token: **business.facebook.com → Settings → Users → System users → Add** (Admin) → **Add assets** (your app, full control) → **Generate token** with `whatsapp_business_messaging` and `whatsapp_business_management` → `WA_TOKEN`.
5. **WhatsApp → Configuration → Webhook → Edit**: Callback URL = your worker address, Verify token = your VERIFY_TOKEN → **Verify and save**. Then **Manage** → subscribe to **messages**.
6. Send "hi" from your phone to the test number → the bot answers. 🎉

## 4. Use your real number
The Cloud API number cannot be used in the normal WhatsApp app at the same time. Choose one:
- **New SIM for the bot (recommended)**: keep 98158 03736 in your phone; put the new number on Instagram/website as "Chat with us 24×7".
- **Move 98158 03736 to the API**: delete its WhatsApp account first, then add it in **WhatsApp → API Setup → Add phone number**. After this you can't open those chats in the WhatsApp app.

## Everyday use
- Change prices / services: edit the `KNOWLEDGE` text at the top of `worker.js` in Cloudflare → Deploy.
- See all leads: open `https://<your-worker>/leads?key=<VERIFY_TOKEN>`.
- When a customer asks for a person, the bot goes quiet in that chat for 12 hours and you get an alert. Call them from your own phone. If the customer types **bot on**, it starts again.
- Cost: Meta charges nothing for replies to customers who message you first (24-hour window). Cloudflare free plan = 100,000 requests/day.
