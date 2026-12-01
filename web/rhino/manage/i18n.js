/* Language switch for Rhino's Gym Manager: English · Hinglish · ਪੰਜਾਬੀ · Punglish.
   Visible labels are swapped by exact text. Names, numbers and amounts are never changed. */
(function(){
"use strict";
// key: [Hinglish, Punjabi (Gurmukhi), Punglish]
const T = {
  "Home": ["Home", "ਹੋਮ", "Home"], "Sat Sri Akal 🙏": ["Sat Sri Akal 🙏", "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ 🙏", "Sat Sri Akal 🙏"], "Members": ["Members", "ਮੈਂਬਰ", "Member"], "Fees & receipts": ["Fees aur raseed", "ਫੀਸ ਤੇ ਰਸੀਦਾਂ", "Fees te raseedan"], "Fees": ["Fees", "ਫੀਸ", "Fees"],
  "Check-in": ["Haazri", "ਹਾਜ਼ਰੀ", "Haazri"], "Follow-ups": ["Follow-up", "ਫਾਲੋ-ਅੱਪ", "Follow-up"], "Client forms": ["Client form", "ਕਲਾਇੰਟ ਫਾਰਮ", "Client form"],
  "Requests": ["Shikayat / Repair", "ਸ਼ਿਕਾਇਤਾਂ / ਮੁਰੰਮਤ", "Shikayatan / Repair"], "Staff attendance": ["Staff haazri", "ਸਟਾਫ ਹਾਜ਼ਰੀ", "Staff haazri"],
  "Staff & salary": ["Staff aur tankhah", "ਸਟਾਫ ਤੇ ਤਨਖਾਹ", "Staff te tankhah"], "Expenses": ["Kharche", "ਖਰਚੇ", "Kharche"], "Analytics": ["Kamai ka hisaab", "ਕਮਾਈ ਦਾ ਹਿਸਾਬ", "Kamai da hisaab"],
  "Reports": ["Report", "ਰਿਪੋਰਟਾਂ", "Reportan"], "Competitions": ["Muqabla", "ਮੁਕਾਬਲੇ", "Mukable"], "Music": ["Gaane", "ਗਾਣੇ", "Gaane"], "Grow (social media)": ["Social media", "ਸੋਸ਼ਲ ਮੀਡੀਆ", "Social media"],
  "Audit log": ["Poora record", "ਪੂਰਾ ਰਿਕਾਰਡ", "Poora record"], "Settings": ["Settings", "ਸੈਟਿੰਗਾਂ", "Settingan"], "Sign out": ["Logout", "ਲੌਗ ਆਊਟ", "Logout"], "More": ["Aur", "ਹੋਰ", "Hor"],
  "All sections": ["Saare hisse", "ਸਾਰੇ ਹਿੱਸੇ", "Saare hisse"], "Help": ["Madad", "ਮਦਦ", "Madad"], "Need help?": ["Madad chahiye?", "ਮਦਦ ਚਾਹੀਦੀ ਹੈ?", "Madad chahidi?"], "Call": ["Call karo", "ਕਾਲ ਕਰੋ", "Call karo"],
  "Collect fee": ["Fees lo", "ਫੀਸ ਲਓ", "Fees lao"], "Full view": ["Poora dikhao", "ਪੂਰਾ ਵੇਖੋ", "Poora vekho"], "😊 Easy view": ["😊 Aasaan view", "😊 ਸੌਖਾ ਵੇਖੋ", "😊 Saukha vekho"],
  "Money today": ["Aaj ke paise", "ਅੱਜ ਦੇ ਪੈਸੇ", "Ajj de paise"], "This month": ["Is mahine", "ਇਸ ਮਹੀਨੇ", "Is mahine"], "Profit this month": ["Is mahine ka munafa", "ਇਸ ਮਹੀਨੇ ਦਾ ਮੁਨਾਫ਼ਾ", "Is mahine da munafa"],
  "Problems to check": ["Gadbad check karo", "ਗੜਬੜ ਚੈੱਕ ਕਰੋ", "Gadbad check karo"], "Active members": ["Chalu members", "ਚਾਲੂ ਮੈਂਬਰ", "Chaalu member"], "Renewals due": ["Renewal baaki", "ਰੀਨਿਊ ਬਾਕੀ", "Renew baaki"],
  "Not coming": ["Nahi aa rahe", "ਨਹੀਂ ਆ ਰਹੇ", "Nahi aa rahe"], "Birthdays today": ["Aaj janamdin", "ਅੱਜ ਜਨਮਦਿਨ", "Ajj janamdin"], "Salary due": ["Tankhah deni hai", "ਤਨਖਾਹ ਦੇਣੀ ਹੈ", "Tankhah deni hai"],
  "Repairs & complaints": ["Repair aur shikayat", "ਮੁਰੰਮਤ ਤੇ ਸ਼ਿਕਾਇਤਾਂ", "Repair te shikayatan"], "New forms": ["Naye form", "ਨਵੇਂ ਫਾਰਮ", "Nave form"],
  "Collected today": ["Aaj aaye paise", "ਅੱਜ ਆਏ ਪੈਸੇ", "Ajj aaye paise"], "Alerts": ["Gadbad", "ਗੜਬੜ", "Gadbad"], "Reminders": ["Yaad rakho", "ਯਾਦ ਰੱਖੋ", "Yaad rakho"],
  "Notifications": ["Suchnayein", "ਸੂਚਨਾਵਾਂ", "Suchnavan"], "Today": ["Aaj", "ਅੱਜ", "Ajj"], "Save": ["Save karo", "ਸੇਵ ਕਰੋ", "Save karo"], "Cancel": ["Rehne do", "ਰਹਿਣ ਦਿਓ", "Rehn deo"],
  "New member": ["Naya member", "ਨਵਾਂ ਮੈਂਬਰ", "Nava member"], "Sign in": ["Login karo", "ਲੌਗਇਨ ਕਰੋ", "Login karo"], "Owner": ["Malik", "ਮਾਲਕ", "Maalik"], "Front desk": ["Reception", "ਰਿਸੈਪਸ਼ਨ", "Reception"],
  "Last 6 months": ["Pichhle 6 mahine", "ਪਿਛਲੇ 6 ਮਹੀਨੇ", "Pichhle 6 mahine"], "Money in": ["Aaye paise", "ਆਏ ਪੈਸੇ", "Aaye paise"], "Money out": ["Gaye paise", "ਗਏ ਪੈਸੇ", "Gaye paise"],
  "Now playing": ["Abhi chal raha", "ਹੁਣ ਚੱਲ ਰਿਹਾ", "Hun chal reha"], "Up next": ["Agle gaane", "ਅਗਲੇ ਗਾਣੇ", "Agle gaane"], "Stopped coming": ["Aana band", "ਆਉਣਾ ਬੰਦ", "Auna band"],
  "Birthdays": ["Janamdin", "ਜਨਮਦਿਨ", "Janamdin"], "Anniversaries": ["Saalgirah", "ਵਰ੍ਹੇਗੰਢ", "Varhegandh"], "Expired": ["Khatam", "ਖ਼ਤਮ", "Khatam"], "Open": ["Baaki", "ਬਾਕੀ", "Baaki"],
  "Mark in": ["Aa gaya", "ਆ ਗਿਆ", "Aa gaya"], "Mark out": ["Chala gaya", "ਚਲਾ ਗਿਆ", "Chala gaya"], "Add score": ["Score likho", "ਸਕੋਰ ਲਿਖੋ", "Score likho"],
  "Expiring": ["Khatam hone wale", "ਖ਼ਤਮ ਹੋਣ ਵਾਲੇ", "Khatam hon wale"], "Active": ["Chalu", "ਚਾਲੂ", "Chaalu"], "All": ["Sab", "ਸਾਰੇ", "Saare"],
  "Who collected": ["Kisne paise liye", "ਕਿਸਨੇ ਪੈਸੇ ਲਏ", "Kisne paise laye"], "Salary schedule": ["Tankhah kab deni", "ਤਨਖਾਹ ਕਦੋਂ ਦੇਣੀ", "Tankhah kado deni"],
  "Renewals in 7 days": ["7 din mein renewal", "7 ਦਿਨਾਂ ਵਿੱਚ ਰੀਨਿਊ", "7 dinan vich renew"], "Fees overdue": ["Fees baaki", "ਫੀਸ ਬਾਕੀ", "Fees baaki"], "Salary due next": ["Agli tankhah", "ਅਗਲੀ ਤਨਖਾਹ", "Agli tankhah"],
  "Profit this month so far": ["Is mahine ab tak munafa", "ਇਸ ਮਹੀਨੇ ਹੁਣ ਤੱਕ ਮੁਨਾਫ਼ਾ", "Is mahine hun tak munafa"], "Add request": ["Request likho", "ਬੇਨਤੀ ਲਿਖੋ", "Request likho"],
  "Fixed ✓": ["Theek ho gaya ✓", "ਠੀਕ ਹੋ ਗਿਆ ✓", "Theek ho gaya ✓"], "Working on it": ["Kaam chal raha", "ਕੰਮ ਚੱਲ ਰਿਹਾ", "Kamm chal reha"], "Reply": ["Jawab do", "ਜਵਾਬ ਦਿਓ", "Jawab deo"]
};
const IDX = { hi: 0, pa: 1, pe: 2 };
function walk(root, li){ const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const k = n.nodeValue.trim(); if (!k || k.length > 60) continue; const v = T[k]; if (v) n.nodeValue = n.nodeValue.replace(k, v[li]); } }
let cur = "en", obs = null;
window.I18N = { apply(root, lang){ cur = lang || "en"; document.documentElement.lang = cur === "pa" ? "pa" : cur === "en" ? "en" : "hi";
    if (cur === "en") return; const li = IDX[cur]; walk(root, li);
    if (!obs) { obs = new MutationObserver(ms => { if (cur === "en") return; ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) walk(n, IDX[cur]); else if (n.nodeType === 3 && T[n.nodeValue.trim()]) n.nodeValue = T[n.nodeValue.trim()][IDX[cur]]; })); });
      obs.observe(document.body, { childList: true, subtree: true }); } } };
})();
