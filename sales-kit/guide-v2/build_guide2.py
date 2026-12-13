import json, os, re, html
K = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(K)
META = json.load(open(f"{S}/g2/meta.json"))
old = open(f"{K}/guide.html").read()
CSS = old[old.index("<style>") + 7:old.index("</style>")]
QRJS = '<script src="qrcode.js"></script><script>document.querySelectorAll(".q[data-u]").forEach(e=>{const q=qrcode(0,"M");q.addData(e.dataset.u);q.make();e.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});});</script>'
CSS += """
.pg{padding:15mm 14mm 13mm}
.toc{display:grid;grid-template-columns:1fr 1fr;gap:3mm 8mm;margin-top:4mm}
.toc div{display:flex;gap:3mm;align-items:baseline;border-bottom:1px dotted #d6cdbb;padding:1.6mm 0;font-size:10pt}
.toc b{width:9mm;color:var(--gold);font-size:10pt}.toc span{margin-left:auto;color:var(--mut);font-size:9pt}
.part{display:inline-block;font-size:8pt;letter-spacing:.2em;color:#8a6410;background:var(--gold2);border-radius:99px;padding:1mm 4mm;margin-bottom:2mm;font-weight:600}
.srow{display:grid;gap:4mm;margin-top:3mm}
.sx{display:flex;flex-direction:column}
.ph{position:relative;border-radius:4.5mm;overflow:hidden;border:1.4mm solid #121212;box-shadow:0 2.5mm 6mm rgba(0,0,0,.18);background:#111}
.ph img{display:block;width:100%}
.hl{position:absolute;border:2px solid #ffb020;border-radius:2mm;box-shadow:0 0 0 2px rgba(255,176,32,.25)}
.bd{position:absolute;width:6.5mm;height:6.5mm;margin:-3.2mm 0 0 -3.2mm;border-radius:50%;background:#ffb020;color:#1a1408;font:700 9.5pt/6.5mm P;text-align:center;box-shadow:0 1mm 2.5mm rgba(0,0,0,.35);z-index:2}
.cap{margin-top:2.2mm;font-size:9pt;line-height:1.4}
.cap i{font-style:normal;display:inline-grid;place-items:center;width:5mm;height:5mm;border-radius:50%;background:#ffb020;color:#1a1408;font-weight:700;font-size:8pt;margin-right:1.2mm;vertical-align:1px}
.cap b{font-size:9.5pt}
.wide{border-radius:3mm;border:1.2mm solid #121212;box-shadow:0 2.5mm 6mm rgba(0,0,0,.18);width:100%;display:block}
.kv{display:grid;grid-template-columns:auto 1fr;gap:1.4mm 3mm;font-size:9.5pt;margin-top:2mm}.kv b{white-space:nowrap}
.mini{font-size:9pt;color:var(--mut)}
.twocol{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
"""
pages = []; n = [1]
HOW = {
 "1": ["Owner ke phone pe card tap karwao. Page khulte hi 'Review us on Google' dikhao.", "5 star dabao: 'Post on Google' button aata hai. Asli card pe yahin Google khulta hai.", "Ab 2 star dabao: owner ko message ka box aata hai. Batao: gussa customer pehle owner ke paas aata hai.", "Order ke time: business ka Google pe naam likho. Review link hum nikaal lenge."],
 "2": ["Instagram row pe tap karo: saare pages ki list aati hai.", "Follow dabao: asli card pe Instagram app khulti hai, seedha profile pe.", "WhatsApp row: customer ka message pehle se likha hota hai, bas Send.", "Order ke time: Instagram ID (@...) aur WhatsApp number likho."],
 "3": ["Menu row kholo. Upar category, neeche photo aur rate.", "2–3 cheezein ADD karo, + se quantity badhao.", "Send to kitchen dabao: status chalta hai (received, preparing, ready).", "Order ke time: menu ki photo / rate list, table kitne hain, kitchen mein tablet hai ya nahi."],
 "3b": ["Laptop ya tablet pe kitchen.html kholo, PIN 1234.", "Upar T4 dabao (table khulta hai).", "Phone pe tables.html se table 4 ka QR kholo, order bhejo.", "Kitchen pe Accept, phir Mark ready: customer ke phone pe turant update."],
 "4": ["Wi-Fi row: QR aur password dikhta hai. 'Copy password' dabao.", "Doosre phone ke camera se QR scan karwao: Wi-Fi join ka option aata hai.", "Pay row: amount likho, Pay dabao (demo mein paisa nahi jaata).", "Order ke time: Wi-Fi naam + password, aur UPI ID likho."],
 "5": ["Kulhad card kholo. 'Tap card at the counter' 3 baar dabao: 3 stamp.", "6 poore karo: 'Reward ready' dikhta hai.", "Spin & win: Spin dabao, wheel ghoomta hai, inaam aata hai.", "Scratch card: ungli se ghiso. Owner ko batao: inaam wo khud set karega."],
 "6": ["Book an appointment kholo, naam likho.", "Service, stylist, date, time chuno, 'Book my slot'.", "Hotel page pe 'Tell the manager': stars + problem likho, Send.", "Batao: booking aur shikayat dono owner/manager ke WhatsApp pe aate hain."],
 "🍽️": ["Pehle page upar se neeche scroll karo: photos badalti hain (animation).", "Menu & order se order bhejo, status dikhao.", "Instagram, Wi-Fi, game ek ek karke dikhao.", "Batao: Elgin hamara client hai, ye unke photos ke saath bana hai."],
 "☕": ["Kulhad se bhaap uthti dikhti hai: theme business ke hisaab se.", "Order from your table, phir Wi-Fi QR.", "Kulhad card mein stamps lagao.", "Batao: har café ke liye uske rang aur logo mein banega."],
 "🏨": ["Link ke end mein ?room=104: har kamre ka card apna number bhejta hai.", "In-room dining: 2 cheezein add karke bhejo.", "Housekeeping: towel + paani chuno, Send request.", "Explore Amritsar aur spa booking dikhao. Batao: menu folder ki zaroorat khatam."],
 "💇": ["Book an appointment sabse upar: service aur time chuno.", "Services & prices: rate list (sample).", "Bridal makeup enquiry: shaadi ki date ke saath.", "Glow card: 5 visit = free hair spa."],
 "🏋️": ["Membership plans: asli plans aur rate.", "Nutrition Treat café: protein shake order.", "BMI: height/weight likho, Check.", "Batao: Rhino's Gym mein asli chal raha hai."],
 "7": ["rhino/demo/ kholo, Owner chuno, PIN 0000.", "Home pe aaj ka paisa aur is mahine ka total dikhao.", "Collect fee dabake dikhao: member chuno, plan, amount, receipt.", "Batao: Hindi/Punjabi mein bhi chalta hai."],
 "7b": ["Fees tab kholo: aaj / 7 din / mahina.", "Kisi receipt pe tap: poori detail, 'Send to member' WhatsApp pe.", "'Cancel receipt' dikhao: wajah likhni padti hai, owner ko alert jaata hai.", "Pending payments: aadhi fees wale members."],
 "7c": ["Members: search karo naam ya phone se.", "Expiring filter: kiski fees khatam hone wali hai.", "Member pe tap: details, Renew, WhatsApp.", "Follow-ups: aana band walon ko ek tap mein offer message."],
 "7d": ["Staff attendance: face machine se apne aap.", "Staff & salary: salary bill, advance.", "Enquiries: call list, trial booked.", "Batao: staff ki attendance aur salary ka jhagda khatam."],
 "7e": ["Reports: date chuno, fees aur kharcha.", "CSV se Excel mein le jao, ya Print.", "More menu mein POS shop, PT, check-in.", "Bell: har naya form, har payment. Owner ko Telegram pe bhi."],
 "8": ["Rhino's website kholo, poster ko ungli se kheencho (3D).", "Elgin link page: har brand ka Follow.", "Visiting card: 'Save contact' dabao, number phone mein.", "Batao: ye teeno card/stand se bhi khulte hain."],
}
SAYX = {
 "7": ("Sir, gym mein na hote hue bhi aapko pata hoga aaj kitna paisa aaya.", "Owner ko fayda", ["Har payment ka record, kisne liya ke saath", "Staff ka alag PIN, owner sab dekhta hai", "Phone aur laptop dono pe chalta hai"]),
 "7b": ("Sir, receipt koi badal nahi sakta. Cancel karega to aapke phone pe message aayega.", "Chori kaise rukti hai", ["Receipt edit nahi hoti, sirf cancel, wajah ke saath", "Discount ki limit owner set karta hai", "Shaam ko cash count: kam hua to owner ko message"]),
 "7c": ("Sir, jo member aana band kar de, use ek tap mein offer bhejo. Wapas aayega.", "Paisa kaise badhta hai", ["Renewal miss nahi hota", "Birthday wish, comeback offer: WhatsApp pe ready", "Expired members ki list, call karke wapas laao"]),
 "7d": ("Sir, staff kab aaya, kab gaya, salary kitni: sab machine aur software se.", "Staff ka jhagda khatam", ["Face machine se attendance, koi proxy nahi", "Advance ka hisaab, salary se apne aap kate", "Enquiry miss nahi: aaj kisko call karna hai"]),
 "7e": ("Sir, subah uthte hi kal ka poora hisaab aapke phone pe.", "Owner ke phone pe kya aata hai", ["Subah ka summary: kal kitna, cash, UPI", "Har payment, har cancel receipt", "Cash short ho to turant alert"]),
}
def howbox(k):
    extra = ""
    if k in SAYX:
        q, t, b = SAYX[k]
        extra = f'<div class="cols" style="margin-top:4mm"><div class="box"><b>{t}</b><ul>' + "".join(f"<li>{x}</li>" for x in b) + f'</ul></div><div>{say(q)}</div></div>'
    return extra + _howbox(k)
def _howbox(k): return '<div class="box" style="margin-top:4mm"><b>Step by step: demo kaise dikhayein</b><ol style="padding-left:5mm;margin-top:1mm">' + "".join(f"<li>{x}</li>" for x in HOW[k]) + "</ol></div>"
def page(body, cover=False):
    mm = re.search(r'<div class="num">(.*?)</div>', body)
    if mm and mm.group(1) in HOW and "Step by step" not in body: body += howbox(mm.group(1))
    n[0] += 1; pages.append(f'<section class="pg{" cover" if cover else ""}" data-n="{n[0]}">{body}</section>')
def top(num, title, sub, part=None):
    return (f'<div class="part">{part}</div>' if part else "") + f'<div class="top"><div class="num">{num}</div><div><h1>{title}</h1><p>{sub}</p></div></div>'
def ph(img, shot=None, src="g2"):
    path = f"../g2/shots/{img}.png" if src == "g2" else img
    ov = ""
    for h in META.get(shot or img, []) if src == "g2" else []:
        VH = 664 if (shot or img).startswith("g_") else 844
        L, T, Wd, Ht = h["x"] / 390 * 100, h["y"] / VH * 100, h["w"] / 390 * 100, h["h"] / VH * 100
        T2 = max(T, 0); Ht = min(Ht, 100 - T2)
        ov += f'<div class="hl" style="left:{L:.2f}%;top:{T2:.2f}%;width:{Wd:.2f}%;height:{Ht:.2f}%"></div><div class="bd" style="left:{L:.2f}%;top:{T2:.2f}%">{h["n"]}</div>'
    return f'<div class="ph"><img src="{path}">{ov}</div>'
def steps(items, cols=None):
    cols = cols or len(items)
    cells = "".join(f'<div class="sx">{ph(*it[0]) if isinstance(it[0], tuple) else ph(it[0])}<div class="cap">{it[1]}</div></div>' for it in items)
    return f'<div class="srow" style="grid-template-columns:repeat({cols},1fr)">{cells}</div>'
def say(t): return f'<div class="say"><b>Bolo aise:</b> "{t}"</div>'
def qr(u, t, d): return f'<div class="qrw"><div class="q" data-u="{u}"></div><div><b>{t}</b>{d}</div></div>'
c = lambda k, t: f"<i>{k}</i>{t}"
G = "https://growwithinfinity.github.io/"
gym = lambda f: (f"../man/shots/{f}.png", None, "file")

# ---- cover
page(f"""<svg viewBox="0 0 64 64" style="width:22mm"><path d="M20 22c-6 0-10 4.5-10 10s4 10 10 10c8 0 16-20 24-20 6 0 10 4.5 10 10s-4 10-10 10c-8 0-16-20-24-20z" fill="none" stroke="#f3e3bd" stroke-width="4.5"/></svg>
<p style="letter-spacing:.3em;font-size:9pt;color:#c9b27a;margin-top:8mm">INFINITY TECHNOLOGIES · AMRITSAR</p>
<div class="big" style="margin-top:6mm;font-size:40pt">Sales Guide</div>
<p style="font-size:15pt;color:#e6dcc4;margin-top:3mm;line-height:1.35">Har product, har software,<br>step by step, screenshots ke saath.</p>
<div style="display:flex;gap:4mm;margin-top:12mm">{"".join(f'<img src="../g2/shots/{x}.png" style="width:36mm;border-radius:4mm;border:1.2mm solid #000;box-shadow:0 4mm 10mm rgba(0,0,0,.5);transform:rotate({r}deg)">' for x, r in [("grain_home", -4), ("hotel_home", 2), ("cafe_home", -2), ("salon_home", 4)])}</div>
<div style="position:absolute;left:18mm;right:18mm;bottom:20mm;display:flex;justify-content:space-between;align-items:flex-end;color:#c9c0ad;font-size:9.5pt">
<div>Customer ke liye number<br><b style="color:#fff;font-size:15pt">98158 03736</b></div><div style="text-align:right">Rates is guide mein nahi hain.<br>Rate hamesha owner (Sir) batayenge.</div></div>""", cover=True)
pages[0] = pages[0].replace('data-n="2"', 'data-n="1"'); n[0] = 1

# ---- contents
TOC = [("A", "Basics: card kaise chalta hai, card / stand / all-in-one", 3), ("1", "Google review", 5), ("2", "Instagram + WhatsApp", 6), ("3", "Digital menu + live ordering", 7), ("3b", "Kitchen screen", 8),
       ("4", "Wi-Fi + UPI payment", 9), ("5", "Loyalty card + games", 10), ("6", "Booking + owner ko shikayat", 11), ("B", "Business demos: restaurant, café, hotel, salon, gym", 12),
       ("7", "Gym software (owner app)", 17), ("8", "Website, link page, visiting card", 23), ("9", "Services page (sales phone)", 24), ("C", "Sales: kisko, kaise, kya bolna", 25)]
page(top("∞", "Is guide mein kya hai", "Pehle Part A padho. Phir har product ka page: upar screenshot, peele gol number, neeche usi number ka matlab.") +
     '<div class="toc">' + "".join(f"<div><b>{a}</b>{t}<span>page {p}</span></div>" for a, t, p in TOC) + "</div>" +
     '<h2><i>👀</i>Screenshot kaise padhein</h2><div class="cols" style="align-items:center"><div style="width:48mm">' + ph("rev3") +
     '</div><div><p>Har screenshot pe <b style="background:#ffb020;padding:0 2mm;border-radius:2mm">peela number</b> hai. Neeche likha hai us number pe kya hota hai.</p><p class="mini" style="margin-top:3mm">Saare screenshots asli demo pages ke hain. Business ka naam aur data sample hai. Customer ka page uske naam, logo aur photos ke saath banega.</p>' +
     qr(G + "services/", "Saari demos ek jagah", "growwithinfinity.github.io/services") + "</div></div>")

# ---- Part A (reuse old how-it-works page body)
m = re.search(r'<section class="pg" data-n="3">(.*?)</section>', old, re.S); page(m.group(1).replace('<div class="top">', '<div class="part">PART A · BASICS</div><div class="top">', 1))
page(top("A", "Card, stand ya all-in-one", "Ek hi cheez teen roop mein. Customer jitne kaam chahe, us hisaab se.", "PART A · BASICS") +
     f"""<div class="twocol"><div><h2 style="margin-top:0"><i>💳</i>NFC card: max 3 kaam</h2><img src="../stand/card-1.png" style="width:100%;border-radius:3mm"><img src="../stand/card-2.png" style="width:100%;border-radius:3mm;margin-top:2mm">
<p class="mini" style="margin-top:2mm">Aage: 1 tap (chip) + 1 QR. Peeche: 1 QR. Rhino's Gym ka asli card.</p></div>
<div><h2 style="margin-top:0"><i>🪧</i>A4 stand: max 4 kaam</h2><img src="../stand/a4-1.png" style="width:78%;border-radius:3mm;display:block;margin:auto"><p class="mini" style="margin-top:2mm">Har kaam ka apna QR, aur andar tap chip. Rhino's Gym ka asli stand.</p></div></div>
<h2><i>⭐</i>All-in-one: sab kuch ek page pe</h2><div class="cols" style="align-items:center"><div style="display:flex;gap:3mm"><div style="width:40mm">{ph("cafe_home")}</div><div style="width:40mm">{ph("grain_home")}</div></div>
<div><p>Card ya stand pe sirf <b>ek</b> link, aur woh khole business ka poora page: menu, review, Instagram, WhatsApp, Wi-Fi, payment, games, offers, booking.</p>
<p class="mini" style="margin-top:2mm"><i>1</i> business ka naam &nbsp; <i>2</i> aaj ka offer &nbsp; <i>3</i> pehli service (sabse zaroori)</p>{say("Sir, ek card table pe, aur customer ke phone pe aapki poori dukaan.")}</div></div>""")

# ---- Services
page(top("1", "Google review", "Sabse aasaan bikne wali service. Har dukaan ko 5★ reviews chahiye.", "SERVICE") +
     steps([("rev1", c(1, "<b>Card tap / QR scan</b> karte hi page khulta hai. Customer <b>Review us on Google</b> dabata hai.")),
            ("rev2", c(2, "<b>Stars</b> dikhte hain. Customer jitne star chahe de.")),
            ("rev3", c(3, "4–5 star: <b>Post on Google</b>. Seedha Google ka review page khulta hai.")),
            ("rev4", c(4, "1–3 star: pehle <b>owner ko message</b>. " + "<i>5</i> Bhejo, ya chahe to Google pe bhi."))]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Owner ko fayda</b><ul><li>Google pe zyada reviews, search mein upar</li><li>Naaraz customer pehle owner ko batata hai</li><li>Review link hum nikaalte hain, customer ko kuch nahi karna</li></ul></div><div>' +
     say("Sir, khush customer review dena chahta hai par Google dhoondhna mushkil hai. Card se 5 second mein.") + qr(G + "demo/rhinos/#review", "Demo kholo", "Rhino's Gym · review") + "</div></div>")
page(top("2", "Instagram + WhatsApp", "Ek tap mein follow. Ek tap mein chat.", "SERVICE") +
     steps([("ig1", c(1, "<b>Follow on Instagram</b> (Instagram logo). " + c(2, "<b>Chat on WhatsApp</b> (WhatsApp logo)."))),
            ("ig2", c(3, "Saare pages ek list mein. <b>Follow</b> dabao, Instagram app mein seedha profile khulti hai.")),
            ("linkpage", c(1, "Kai brands ho to <b>link page</b>: Elgin ke 10 pages, ek jagah. " + c(2, "Har page ka Follow button.")))]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Kahan kaam aata hai</b><ul><li>Café, salon, showroom: followers badhao</li><li>Hotel group, chain: saare pages ek card pe</li><li>WhatsApp: customer seedha owner ko message kare, message pehle se likha hua</li></ul></div><div>' +
     say("Sir, jo customer andar hai wahi aapka sabse achha follower hai. Ek tap mein follow.") + qr(G + "demo/grain/#insta", "Demo kholo", "Grain by Elgin · Instagram") + "</div></div>")
page(top("3", "Digital menu + live ordering", "Customer table se order karta hai. Order seedha kitchen ki screen pe.", "SERVICE") +
     steps([("menu1", c(1, "Category: Small plates, Mains, Drinks. " + c(2, "<b>ADD</b> se item judta hai."))),
            ("menu2", c(3, "<b>− / +</b> se quantity. " + c(4, "Neeche total aur <b>Send to kitchen</b>."))),
            ("menu3", c(5, "Customer ko <b>status</b> dikhta hai: received, preparing, ready.")),
            (("../g2/shots/table_cart_4.png", None, "file"), "<b>Asli ordering system</b> ka cart: note likh sakte hain (less spicy), total, Send to kitchen.")]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Restaurant ko fayda</b><ul><li>Rush time mein waiter ka wait nahi</li><li>Galat order kam, likha hua order</li><li>Rate phone se badlo, print ka kharcha nahi</li><li>Waiter bulao, paani, bill: ek button</li></ul></div><div>' +
     say("Sir, table se hi order seedha kitchen. Menu ka rate kabhi bhi phone se badlo.") + qr(G + "order-demo/tables.html", "Live demo", "Table QR + kitchen (PIN 1234)") + "</div></div>")
page(top("3b", "Kitchen screen", "Kitchen mein ek tablet ya laptop. Har order yahan aata hai, table number ke saath.", "SERVICE") +
     f'<img class="wide" src="../g2/shots/kitchen2.png" style="max-height:92mm;object-fit:cover;object-position:top">' +
     '<div class="cols" style="margin-top:4mm;align-items:start"><div><div class="kv"><b>⚠️ CHECK</b><span>Shaq wale orders (table band hai, ya galat QR). Staff dekh ke accept/reject kare.</span><b>🆕 NEW</b><span>Naya order. <b>Accept</b> dabao.</span><b>🔥 PREPARING</b><span>Ban raha hai. Ban jaaye to <b>Mark ready</b>.</span><b>✅ READY</b><span>Customer ke phone pe "Ready" aa jaata hai.</span><b>T1 … T8</b><span>Table khulna/band karna. Band table se order seedha CHECK mein jaata hai.</span></div></div>' +
     f'<div style="display:flex;gap:3mm"><div style="width:40mm">{ph("../g2/shots/table_status.png", None, "file")}</div><p class="mini" style="flex:1">Customer ke phone pe live: <b>Received → Preparing → Ready → Served</b>. Kitchen screen pe jo dabaya, yahan turant dikhta hai.</p></div></div>' +
     '')
page(top("4", "Wi-Fi + UPI payment", "Do chhoti cheezein jo har café, restaurant, hotel ko chahiye.", "SERVICE") +
     steps([("wifi1", c(1, "<b>Wi-Fi QR</b>: camera se scan karo, phone apne aap connect. " + c(2, "Ya password copy karo."))),
            ("pay1", c(1, "Customer <b>amount</b> likhta hai. " + c(2, "<b>Pay</b>: GPay/PhonePe/Paytm khulta hai, business ka naam pehle se bhara."))),
            ("cafe_home", c(1, "Ye dono all-in-one page mein bhi hote hain. " + c(2, "Order sabse upar.")))]) +
     '<div class="box" style="margin-top:4mm"><b>Yaad rakho</b><ul><li>iPhone + Android dono pe Wi-Fi QR se connect hota hai</li><li>Password badla? Card wahi, hum page pe naya password daal dete hain</li><li>UPI: business ki UPI ID chahiye (order lete waqt likho)</li></ul></div>' +
     say("Sir, staff baar baar Wi-Fi password batata hai. Ek scan, connect."))
page(top("5", "Loyalty card + games", "Customer khush, aur baar baar wapas.", "SERVICE") +
     steps([("stamp1", c(1, "<b>Stamp card</b>: har visit pe ek stamp. " + c(2, "Counter pe card tap = stamp."))),
            ("stamp2", c(3, "6 stamp poore: <b>Reward ready</b>. Customer counter pe screen dikhata hai.")),
            ("game1", c(1, "<b>Spin & win</b>: wait karte hue spin. " + c(2, "Inaam screen pe."))),
            ("game2", c(3, "<b>Scratch card</b>: ungli se ghiso, offer dikhe."))]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Kisko</b><ul><li>Café, juice bar, salon: loyalty card</li><li>Restaurant, café: games (wait time)</li><li>Inaam owner khud decide karta hai</li></ul></div><div>' +
     say("Sir, 6 chai pe 1 free. Customer doosri dukaan nahi jaayega.") + qr(G + "demo/chai-sutta-bar/#stamp", "Demo kholo", "Chai Sutta Bar · kulhad card") + "</div></div>")
page(top("6", "Booking + owner ko shikayat", "Customer khud slot book kare. Problem pehle owner tak aaye.", "SERVICE") +
     steps([("salon_book", c(1, "Naam. " + c(2, "Service, stylist, date, time chuno. ") + c(3, "<b>Book my slot</b>: salon ko WhatsApp pe."))),
            ("hotel_spa", c(6, "Hotel mein <b>spa</b> ya treatment chuno. " + c(7, "Book."))),
            ("fb1", c(1, "Stars. " + c(2, "Problem likho (jaise AC kharab). ") + c(3, "<b>Send</b>: seedha manager ke phone pe.")))]) +
     '<div class="box" style="margin-top:4mm"><b>Kahan</b><ul><li>Booking: salon, clinic, restaurant (table), gym (trainer), hotel (spa, cab, yoga)</li><li>Shikayat: hotel, restaurant, clinic. Gussa Google pe jaane se pehle owner sambhaal le.</li></ul></div>' +
     say("Ma'am, customer phone pe hi slot book karega. Aapko bas WhatsApp pe confirm karna hai."))

# ---- Part B business demos
def biz(num, title, sub, items, bullets, link, ltitle):
    return top(num, title, sub, "PART B · BUSINESS DEMO") + steps(items) + f'<div class="cols" style="margin-top:4mm"><div class="box"><b>Page mein kya hai</b><ul>{"".join(f"<li>{b}</li>" for b in bullets)}</ul></div><div>{qr(link, "Demo kholo", ltitle)}</div></div>'
page(biz("🍽️", "Restaurant: Grain by Elgin", "Elgin ke asli photos ke saath. Hamara client.",
         [("grain_home", c(1, "Naam aur photos (badalte rehte hain). " + c(2, "Aaj ka offer. ") + c(3, "Menu & order sabse upar."))), ("menu2", "Menu se order, seedha kitchen."), ("game1", "Wait karte hue game.")],
         ["Menu + order, Google review, Instagram (saare Elgin pages)", "WhatsApp, Wi-Fi, table booking, games", "Bill payment, manager ko shikayat, directions"], G + "demo/grain/", "growwithinfinity.github.io/demo/grain"))
page(biz("☕", "Café: Chai Sutta Bar", "Kulhad chai wala theme, chalti hui bhaap ka animation. Hamara client.",
         [("cafe_home", c(1, "Brand ka naam. " + c(2, "Table se order."))), ("wifi1", "Wi-Fi QR."), ("stamp2", "6 kulhad = 1 free.")],
         ["Order from table, Wi-Fi, spin & win", "Kulhad loyalty card, Google review, Instagram, WhatsApp", "UPI payment, owner ko shikayat, directions"], G + "demo/chai-sutta-bar/", "growwithinfinity.github.io/demo/chai-sutta-bar"))
page(top("🏨", "Hotel: Ranjit's Svaasa (concept)", "Kamre ka menu folder aur phone list hatao. Har room ka apna card.", "PART B · BUSINESS DEMO") +
     steps([("hotel_home", c(1, "Card ko <b>room number</b> pata hai (room 104). " + c(2, "In-room dining."))),
            ("hotel_food", c(1, "Order room 104 pe jaayega. " + c(2, "Total aur Send."))),
            ("hotel_hk", c(3, "<b>Housekeeping</b>: towel, paani, safai. " + c(4, "Ek tap."))),
            ("hotel_explore", c(5, "<b>Explore Amritsar</b>: Golden Temple, Wagah. Reception cab book kare."))]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Aur kya hai</b><ul><li>Wi-Fi, spa, morning yoga, cab, wake-up call, late checkout</li><li>Reception ko WhatsApp, call, rate your stay, manager ko shikayat</li></ul><p class="mini">Ye concept demo hai (Svaasa hamara client nahi). Page pe saaf likha hai. Unhe hi pitch karo.</p></div><div>' +
     qr(G + "demo/svaasa/?room=104", "Demo kholo", "Room 104") + "</div></div>")
page(biz("💇", "Salon: Bridal Villa (concept)", "Rose gold theme. Booking, bridal enquiry, glow card.",
         [("salon_home", c(1, "Appointment sabse upar. " + c(2, "WhatsApp chat."))), ("salon_prices", c(1, "Services aur rate list (sample).")), ("salon_book", "Booking form.")],
         ["Appointment, WhatsApp, services & prices, bridal makeup enquiry", "Instagram (kaam ki photos), glow card (5 visit = free hair spa)", "Google review, spin & win, Wi-Fi, UPI, shikayat"], G + "demo/bridal-villa/", "growwithinfinity.github.io/demo/bridal-villa"))
page(biz("🏋️", "Gym page: Rhino's Gym", "Member ke phone pe gym ka page. Asli plans aur asli Nutrition Treat menu.",
         [("gym_home", c(1, "Logo, timing. " + c(2, "Comeback offer. ") + c(3, "Membership plans."))), ("gym_plans", c(1, "Saare plans, asli rate.")), ("gym_bmi", c(1, "Height, weight. " + c(2, "BMI turant.")))],
         ["Plans, Google review, Instagram, WhatsApp", "Nutrition Treat café order, BMI, Wi-Fi", "Trainer booking, fees payment, spin & win, owner ko shikayat"], G + "demo/rhinos/", "growwithinfinity.github.io/demo/rhinos"))

# ---- Gym software
gp = lambda num, title, sub, items, extra="": page(top(num, title, sub, "PART · GYM SOFTWARE") + steps(items) + extra)
gp("7", "Gym software: login aur home", "Owner, manager aur front desk ka alag PIN. Owner sab dekhta hai.",
   [("g_login", c(1, "Kaun login kar raha hai: <b>Owner / Manager / Front desk</b>. ") + c(2, "4 number ka PIN. ") + c(3, "Sign in.")),
    ("g_home", c(1, "<b>Aaj kitna paisa</b> aaya. ") + c(2, "<b>Collect fee</b>: fees lo, receipt bane. ") + c(3, "Is mahine ka total.")),
    (gym("20-punjabi"), "Poora app <b>Punjabi, Hindi, English</b> mein.")])
gp("7b", "Fees aur receipt", "Har payment ka number wala receipt. Delete nahi hota, sirf wajah ke saath cancel.",
   [("g_fees", c(1, "<b>Close today's cash</b>: shaam ko cash gino. ") + c(2, "Mahine ka filter. ") + c(3, "Cash kitna aaya.")),
    ("g_receipt", c(1, "Kisne paisa liya. ") + c(2, "<b>Send to member</b> (WhatsApp). ") + c(3, "Cancel sirf wajah ke saath.")),
    ("g_dues", c(1, "<b>Pending</b>: aadhi fees wale. ") + c(2, "Baaki aaya to yahan dikhe."))])
gp("7c", "Members aur follow-up", "Kaun aa raha hai, kaun chhod raha hai, kiski fees khatam.",
   [("g_members", c(1, "Naam / phone se search. ") + c(2, "<b>Expiring</b>: fees khatam hone wali. ") + c(3, "New member.")),
    ("g_member", c(1, "Membership kab tak. ") + c(2, "Ab tak kitna diya. ") + c(3, "<b>Renew</b> ek tap.")),
    ("g_follow", c(1, "<b>Aana band</b> kiya. ") + c(2, "Aaj birthday. Har naam ke saath WhatsApp button, message ready."))])
gp("7d", "Staff, enquiry, attendance", "Face machine se apne aap attendance. Salary aur advance ka hisaab.",
   [("g_attend", c(1, "<b>Aaj</b> kaun kab aaya. Face machine se apne aap; jaate waqt Mark out.")),
    ("g_staff", c(1, "Mahine ka <b>salary bill</b>. ") + c(2, "Advance do. ") + c(3, "Kitna advance diya, agli salary se katega.")),
    ("g_enq", c(1, "<b>Aaj call</b> karne wale. ") + c(2, "New enquiry. ") + c(3, "Trial booked."))])
gp("7e", "Reports aur owner ke alerts", "Owner gym mein na ho, tab bhi sab pata.",
   [("g_reports", c(1, "Date chuno. ") + c(2, "Excel (CSV). ") + c(3, "Fees collected.")),
    ("g_more", c(1, "Pending payments. ") + c(2, "<b>Shop (POS)</b>: protein, shaker. ") + c(3, "Personal training.")),
    (gym("00-telegram"), "Owner ke <b>phone pe alert</b> (Telegram): subah ka hisaab, har payment, cancel receipt, cash short.")])
page(top("7f", "Gym software: kya bolna hai", "Owner ka dard: staff fees mein chori. Isi se shuru karo.", "PART · GYM SOFTWARE") +
     '<div class="twocol"><div class="box"><b>Software mein kya hai</b><ul><li>Members, plans, fees, receipt (WhatsApp)</li><li>Pending fees, renewals, follow-ups</li><li>Face machine attendance (eSSL)</li><li>Staff, salary, advance</li><li>Enquiries, trials, PT sessions, shop (POS)</li><li>Kharcha, munafa, reports</li><li>Owner ko Telegram alerts, subah ka hisaab</li><li>Punjabi / Hindi / English</li></ul></div><div class="box"><b>Kahan aur bik sakta hai</b><ul><li>Salon (clients, packages, staff)</li><li>Coaching centre (students, fees)</li><li>Clinic (patients, visits, fees)</li><li>Petrol pump (PumpWatch)</li></ul><p class="mini">Software ka demo hamesha Sir (owner) karwayenge.</p></div></div>' +
     say("Sir, aap gym mein nahi hote to kaise pata chalta hai kitni fees aayi? Is software mein har rupaye ka message aapke phone pe aata hai.") +
     qr(G + "rhino/demo/", "Software demo", "PIN 0000 · sample data"))

page(top("8", "Website, link page, visiting card", "Teen aur cheezein jo saath mein bikti hain.", "SERVICE") +
     steps([("web1", "<b>Website</b>: Rhino's Gym ki 3D website. Plans, BMI, calorie tracker, location."),
            ("linkpage", c(1, "<b>Link page</b>: Elgin website. " + c(2, "Har brand ka Instagram."))),
            ("vcard", c(1, "<b>Digital visiting card</b>: ek tap mein number save. " + c(2, "Call, WhatsApp, email, location.")))]) +
     '<div class="cols" style="margin-top:4mm"><div class="box"><b>Kisko</b><ul><li>Website: har business</li><li>Link page: hotel group, chain, influencer</li><li>Visiting card: owner, doctor, property agent, sales team</li></ul></div><div>' + qr(G + "card-demo/", "Visiting card demo", "growwithinfinity.github.io/card-demo") + "</div></div>")
page(top("9", "Services page: sales phone pe", "Sales wale bhai ka sabse zaroori page. Isse har service dikhao.", "SERVICE") +
     steps([("svc1", c(1, "Card / stand / all-in-one. " + c(2, "16 services, number aur logo ke saath."))), ("svc2", c(3, "Kisi pe tap: poori baat + <b>Demo</b> button."))], 3) +
     '<div class="box" style="margin-top:4mm"><b>Kaise use karein</b><ol style="padding-left:5mm"><li>Phone pe ye page home screen pe save karo (Add to Home Screen)</li><li>Dukaan dekho, us hisaab se 1–2 service kholo</li><li>Demo button dabao, customer ke haath mein phone do</li></ol></div>' + qr(G + "services/", "Services page", "growwithinfinity.github.io/services"))

# ---- Part C: sales pages from the old guide (target, visit, script, objections, order, links)
for num in range(12, 18):
    m = re.search(rf'<section class="pg" data-n="{num}">(.*?)</section>', old, re.S)
    body = m.group(1).replace('<div class="top">', '<div class="part">PART C · SALES</div><div class="top">', 1)
    if num == 17:
        body = body.replace("https://growwithinfinity.github.io/aio-demo/", G + "demo/chai-sutta-bar/").replace("<b>All-in-one</b>café page", "<b>Café</b>Chai Sutta Bar")
        body = body.replace("https://growwithinfinity.github.io/hotel-demo/?room=204", G + "demo/svaasa/?room=104")
        body = body.replace("https://growwithinfinity.github.io/review-demo/", G + "services/").replace("<b>Review page</b>stars + feedback", "<b>Services page</b>saari demos")
    page(body)

doc = f'<!doctype html><html><head><meta charset="utf-8"><title>Infinity – Sales Guide</title><style>{CSS}</style></head><body>{"".join(pages)}{QRJS}</body></html>'
open(f"{K}/guide2.html", "w").write(doc); print(len(pages), "pages")
