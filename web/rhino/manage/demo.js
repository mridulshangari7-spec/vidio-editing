/* Rhino's Gym Manager: DEMO data generator.
   Everything here is made-up sample data so the owner can see the system working.
   It is replaced by the gym's real data (import from Settings). */
window.makeDemo = function(){
  let seed = 20261130;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const wpick = (items, w) => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < items.length; i++) { r -= w[i]; if (r <= 0) return items[i]; } return items[0]; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
  const id = p => p + Math.random().toString(36).slice(2, 9);

  const plans = [
    { id: "P1", name: "Monthly", months: 1, price: 1500, pt: false },
    { id: "P3", name: "Quarterly", months: 3, price: 4000, pt: false },
    { id: "P6", name: "Half-yearly", months: 6, price: 7500, pt: false },
    { id: "P12", name: "Yearly", months: 12, price: 13000, pt: false },
    { id: "PT", name: "Personal training (1 month)", months: 1, price: 5000, pt: true, sessions: 26 },
    { id: "PT3", name: "PT 3+1 months", months: 4, price: 25000, pt: true, sessions: 52 }
  ];
  const staff = [
    { id: "s1", name: "Rohit Sharma", role: "Manager", phone: "9000000101", salary: 25000, payDay: 1, joined: iso(addM(today, -20)), active: true, ptShare: 0, dob: "1991-" + iso(addD(today, 3)).slice(5) },
    { id: "s2", name: "Simran Kaur", role: "Front desk", phone: "9000000102", salary: 14000, payDay: 1, joined: iso(addM(today, -14)), active: true, ptShare: 0 },
    { id: "s3", name: "Arjun Singh", role: "Trainer", phone: "9000000103", salary: 18000, payDay: 5, joined: iso(addM(today, -26)), active: true, ptShare: 40 },
    { id: "s4", name: "Harpreet Gill", role: "Trainer", phone: "9000000104", salary: 16000, payDay: 5, joined: iso(addM(today, -11)), active: true, ptShare: 40 },
    { id: "s5", name: "Vikram Mehta", role: "Trainer", phone: "9000000105", salary: 16000, payDay: 5, joined: iso(addM(today, -8)), active: true, ptShare: 40 },
    { id: "s6", name: "Raju", role: "Housekeeping", phone: "9000000106", salary: 9000, payDay: 7, joined: iso(addM(today, -30)), active: true, ptShare: 0 }
  ];
  const first = ["Aman", "Gurpreet", "Simranjit", "Harman", "Jaspreet", "Karan", "Navneet", "Rajveer", "Manpreet", "Sukhdeep", "Arshdeep", "Tanvir", "Ravneet", "Ishaan", "Kabir", "Mehak", "Prabh", "Gagandeep", "Rohan", "Sahil", "Nikhil", "Pooja", "Neha", "Ritika", "Jasleen", "Amrit", "Daljit", "Varun", "Yuvraj", "Ankit", "Kirat", "Diljot", "Ekam", "Mannat", "Sehaj", "Taran", "Vishal", "Anmol", "Harsh", "Lovepreet", "Ramandeep", "Shubham", "Akash", "Bhavna", "Chetan", "Deepak", "Gurleen", "Jatin"];
  const last = ["Singh", "Kaur", "Sharma", "Gill", "Sandhu", "Dhillon", "Bajwa", "Randhawa", "Arora", "Malhotra", "Kapoor", "Grewal", "Sidhu", "Mann", "Bedi", "Khanna"];
  const members = [], payments = [], visits = [], expenses = [], salaryPays = [], advances = [], closings = [], audit = [];
  const collectors = ["s2", "s2", "s2", "s1", "s1"];
  let pIdx = 0;
  const pay = (o) => { payments.push(Object.assign({ id: id("p"), void: false, discount: 0, discReason: "", note: "" }, o)); };

  const used = new Set();
  for (let i = 0; i < 150; i++) {
    let name; do { name = first[Math.floor(rnd() * first.length)] + " " + pick(last); } while (used.has(name)); used.add(name);
    const join = addD(today, -Math.floor(10 + rnd() * 370));
    const plan = wpick(plans.slice(0, 4), [45, 25, 15, 15]);
    const m = { id: id("m"), code: "RG" + String(101 + i).padStart(3, "0"), name, phone: "90000" + String(10000 + i * 37).slice(0, 5), gender: /Kaur|Simran|Pooja|Neha|Ritika|Jasleen|Mehak|Bhavna|Gurleen|Mannat|Simranjit/.test(name) ? "F" : "M",
      joined: iso(join), plan: plan.id, start: "", end: "", trainer: null, notes: "",
      dob: `${1975 + Math.floor(rnd() * 31)}-${String(1 + Math.floor(rnd() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`,
      address: pick(["Ranjit Avenue", "Green Avenue", "Lawrence Road", "Majitha Road", "Model Town", "Basant Avenue", "Court Road", "Mall Road", "Batala Road", "GT Road"]) + ", Amritsar",
      emergency: "90000" + String(60000 + i * 41).slice(0, 5), goal: pick(["Weight loss", "Muscle gain", "General fitness", "Strength", "Weight loss", "General fitness"]), health: rnd() < .12 ? pick(["Knee pain", "Back pain", "BP medicine", "Asthma"]) : "" };
    const quitAfter = rnd() < .16 ? Math.floor(1 + rnd() * 3) : 99;   // some members stop renewing
    let start = join, n = 0;
    while (start <= today && n < quitAfter) {
      const p = n === 0 ? plan : wpick(plans.slice(0, 4), [55, 25, 10, 10]);
      const end = addD(addM(start, p.months), -1);
      const paidOn = addD(start, rnd() < .25 ? Math.floor(rnd() * 4) : 0);
      if (paidOn > today) break;
      let disc = 0, why = "";
      if (rnd() < .08) { disc = pick([200, 300, 500]); why = pick(["Festival offer", "Student", "Couple discount"]); }
      pay({ date: iso(paidOn), memberId: m.id, planId: p.id, from: iso(start), to: iso(end), list: p.price, discount: disc, discReason: why, amount: p.price - disc,
        mode: wpick(["UPI", "Cash", "Card"], [55, 35, 10]), by: pick(collectors) });
      m.plan = p.id; m.start = iso(start); m.end = iso(end);
      start = addD(end, 1); n++;
    }
    members.push(m);
  }
  /* birthdays in the demo: 2 today, 3 this week */
  [0, 0, 2, 4, 6].forEach((d, k) => { const m = members[10 + k * 7]; m.dob = m.dob.slice(0, 5) + iso(addD(today, d)).slice(5); });
  /* personal training for some members */
  const ptTrainers = ["s3", "s4", "s5"];
  members.filter(m => new Date(m.end) >= today).slice(0, 15).forEach((m, i) => {
    m.trainer = ptTrainers[i % 3];
    for (let k = 5; k >= 0; k--) { const s = addM(today, -k); s.setDate(1 + i); if (s > today) continue;
      pay({ date: iso(s), memberId: m.id, planId: "PT", from: iso(s), to: iso(addD(addM(s, 1), -1)), list: 5000, amount: 5000, mode: wpick(["UPI", "Cash"], [70, 30]), by: pick(collectors), trainer: m.trainer }); }
  });
  /* the suspicious bits the system is built to catch */
  const recent = payments.filter(p => new Date(p.date) >= addD(today, -20) && p.planId !== "PT");
  if (recent[2]) { recent[2].discount = 2000; recent[2].amount = recent[2].list - 2000; recent[2].discReason = "Known person"; recent[2].by = "s1"; }
  if (recent[5]) { recent[5].void = true; recent[5].voidReason = "Wrong entry"; recent[5].voidBy = "s1"; recent[5].voidAt = recent[5].date; recent[5].mode = "Cash"; recent[5].by = "s1"; }
  if (recent[9]) { recent[9].void = true; recent[9].voidReason = "Member cancelled"; recent[9].voidBy = "s1"; recent[9].voidAt = recent[9].date; recent[9].mode = "Cash"; recent[9].by = "s1"; }

  payments.sort((a, b) => a.date.localeCompare(b.date));
  payments.forEach((p, i) => { p.no = "RG-" + String(i + 1).padStart(4, "0"); });

  /* visits for the last 45 days */
  for (let d = 44; d >= 0; d--) { const day = addD(today, -d);
    members.forEach(m => { if (new Date(m.end) >= day && m.joined <= iso(day) && rnd() < .55) visits.push({ id: id("v"), memberId: m.id, date: iso(day), time: `${pick([6, 7, 8, 9, 17, 18, 19, 20])}:${String(Math.floor(rnd() * 60)).padStart(2, "0")}`, by: pick(["s2", "s1"]) }); }); }
  const gone = members.filter(m => new Date(m.end) > addD(today, 20)).slice(20, 26);   // still paid, but stopped coming
  gone.forEach((m, k) => { const cut = iso(addD(today, -(8 + k * 2))); for (let j = visits.length - 1; j >= 0; j--) if (visits[j].memberId === m.id && visits[j].date > cut) visits.splice(j, 1); });
  members.filter(m => new Date(m.end) < addD(today, -5)).slice(0, 3).forEach((m, i) =>   // expired members still coming in
    visits.push({ id: id("v"), memberId: m.id, date: iso(addD(today, -i - 1)), time: "19:" + (10 + i * 7), by: "s1" }));

  /* expenses: last 12 months */
  for (let k = 11; k >= 0; k--) { const mo = addM(today, -k); const d = n => { const x = new Date(mo); x.setDate(n); return iso(x); };
    if (new Date(d(1)) > today) continue;
    expenses.push({ id: id("e"), date: d(1), cat: "Rent", amount: 45000, mode: "Bank", note: "Building rent", by: "owner" });
    if (new Date(d(10)) <= today) expenses.push({ id: id("e"), date: d(10), cat: "Electricity", amount: 16000 + Math.round(rnd() * 5000), mode: "Bank", note: "PSPCL bill", by: "owner" });
    if (new Date(d(12)) <= today) expenses.push({ id: id("e"), date: d(12), cat: "Cleaning & supplies", amount: 2400, mode: "Cash", note: "Phenyl, tissues, mops", by: "s1" });
    if (new Date(d(18)) <= today) expenses.push({ id: id("e"), date: d(18), cat: "Equipment repair", amount: 3500 + Math.round(rnd() * 4000), mode: "Cash", note: pick(["Treadmill belt", "Cable machine wire", "Bench upholstery"]), by: "s1" });
    if (new Date(d(20)) <= today) expenses.push({ id: id("e"), date: d(20), cat: "Water", amount: 1800, mode: "Cash", note: "Water cans", by: "s2" });
    if (new Date(d(22)) <= today) expenses.push({ id: id("e"), date: d(22), cat: "Marketing", amount: 5000, mode: "UPI", note: "Instagram promotion", by: "owner" });
  }
  /* salaries: previous months paid, this month due */
  for (let k = 12; k >= 1; k--) { const mo = addM(today, -k); const ym = iso(mo).slice(0, 7);
    staff.forEach(s => { const paid = addM(new Date(mo.getFullYear(), mo.getMonth(), s.payDay), 1);
      if (paid > today) return;
      const comm = payments.filter(p => p.planId === "PT" && p.trainer === s.id && p.date.slice(0, 7) === ym && !p.void).reduce((a, p) => a + p.amount, 0) * (s.ptShare / 100);
      salaryPays.push({ id: id("sp"), staffId: s.id, month: ym, base: s.salary, commission: Math.round(comm), advance: 0, deduction: 0, net: s.salary + Math.round(comm), paidOn: iso(paid), mode: "Bank", by: "owner" }); }); }
  advances.push({ id: id("a"), staffId: "s6", date: iso(addD(today, -9)), amount: 2000, note: "Family function" });
  advances.push({ id: id("a"), staffId: "s3", date: iso(addD(today, -4)), amount: 5000, note: "Bike repair" });

  /* daily cash closing for the last 10 days (one day missing, one day short) */
  for (let d = 10; d >= 1; d--) { const day = iso(addD(today, -d)); if (d === 6) continue;
    const exp = payments.filter(p => p.date === day && p.mode === "Cash" && !p.void).reduce((a, p) => a + p.amount, 0) - expenses.filter(e => e.date === day && e.mode === "Cash").reduce((a, e) => a + e.amount, 0);
    closings.push({ id: id("c"), date: day, expected: exp, counted: exp, diff: 0, by: "s2", note: "" }); }
  const sc = closings.filter(c => c.expected >= 4000).pop() || closings.find(c => c.expected >= 1500);   // one day the cash was short
  if (sc) Object.assign(sc, { counted: sc.expected - 1500, diff: -1500, by: "s1", note: "Change given" });

  /* staff attendance: last 30 days (6 = shift start hour) */
  const shift = { s1: "07:00", s2: "06:00", s3: "06:00", s4: "16:00", s5: "06:00", s6: "05:30" }, staffAtt = [];
  for (let d = 30; d >= 0; d--) { const day = addD(today, -d); if (day.getDay() === 0) continue;
    staff.forEach(st => { if (rnd() < .06 && d) return;   // absent
      const [h, m] = shift[st.id].split(":").map(Number), late = rnd() < (st.id === "s1" ? .3 : .1) ? 10 + Math.floor(rnd() * 40) : -Math.floor(rnd() * 10), t = h * 60 + m + late;
      staffAtt.push({ id: id("t"), staffId: st.id, date: iso(day), in: `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`, out: d ? `${String(Math.floor(t / 60) + 8).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}` : "", by: "manual" }); }); }
  staff.forEach(st => st.shiftIn = shift[st.id]);
  /* requests from members: broken machines, complaints, feedback */
  const mm = k => members[k], ago = h => Date.now() - h * 3600e3;
  const requests = [
    { id: id("r"), ts: ago(5), type: "repair", name: mm(12).name, phone: mm(12).phone, machine: "Treadmill 2", text: "Belt slips when running fast", status: "open" },
    { id: id("r"), ts: ago(30), type: "complaint", name: mm(33).name, phone: mm(33).phone, text: "AC in the cardio area is not cooling in the evening", status: "working", note: "Technician called" },
    { id: id("r"), ts: ago(26 * 24), type: "repair", name: "Front desk", phone: "", machine: "Cable crossover", text: "Cable wire frayed", status: "done", cost: 1800, closedAt: iso(addD(today, -20)) },
    { id: id("r"), ts: ago(50), type: "complaint", name: mm(40).name, phone: mm(40).phone, text: "Washroom not cleaned in the morning", status: "open" },
    { id: id("r"), ts: ago(8), type: "feedback", name: mm(51).name, phone: mm(51).phone, rating: 5, text: "Trainers are very helpful", status: "done" },
    { id: id("r"), ts: ago(40), type: "feedback", name: mm(64).name, phone: mm(64).phone, rating: 4, text: "Good gym, music could be better", status: "done" },
    { id: id("r"), ts: ago(70), type: "suggestion", name: mm(70).name, phone: mm(70).phone, text: "Please add more 10 kg dumbbells", status: "open" },
    { id: id("r"), ts: ago(100), type: "feedback", name: mm(80).name, phone: mm(80).phone, rating: 3, text: "Crowded at 7 pm", status: "done" }];
  /* music: sample playlist (real songs; the gym adds YouTube links to play them) */
  const songs = [["Brown Munde", "AP Dhillon"], ["Excuses", "AP Dhillon"], ["Insane", "AP Dhillon"], ["Lover", "Diljit Dosanjh"], ["Born to Shine", "Diljit Dosanjh"], ["Proper Patola", "Diljit Dosanjh, Badshah"],
    ["Zinda", "Siddharth Mahadevan"], ["Sultan", "Sukhwinder Singh"], ["Ziddi Dil", "Vishal Dadlani"], ["Dangal", "Daler Mehndi"], ["Eye of the Tiger", "Survivor"], ["Till I Collapse", "Eminem"],
    ["Lose Yourself", "Eminem"], ["Believer", "Imagine Dragons"], ["Thunder", "Imagine Dragons"], ["Stronger", "Kanye West"]].map(([t, a]) => ({ id: id("so"), title: t, artist: a, yt: "" }));
  const queue = [{ id: id("q"), songId: songs[0].id, name: first[3], ts: ago(.1), status: "playing", started: Date.now() - 10e3 }, { id: id("q"), songId: songs[10].id, name: first[8], ts: ago(.05), status: "queued" }, { id: id("q"), songId: songs[4].id, name: first[15], ts: ago(.02), status: "queued" }];
  /* competitions + scores */
  const ym = iso(today).slice(0, 7);
  const comps = [{ id: "c_push", name: "Push-ups in 1 minute", unit: "reps", better: "high", month: ym, prize: "1 month free", status: "active" },
    { id: "c_plank", name: "Plank hold", unit: "sec", better: "high", month: ym, prize: "Rhino's Gym T-shirt", status: "active" },
    { id: "c_dead", name: "Deadlift (max)", unit: "kg", better: "high", month: ym, prize: "Protein shaker + 15 days free", status: "active" }];
  const scores = []; const act = members.filter(m => new Date(m.end) >= today);
  comps.forEach(c => act.slice(0, 22).forEach((m, k) => { if (rnd() < .35) return; const base = c.id === "c_push" ? 25 + rnd() * 45 : c.id === "c_plank" ? 45 + rnd() * 200 : 60 + rnd() * 120;
    scores.push({ id: id("sc"), compId: c.id, memberId: m.id, value: Math.round(base), date: iso(addD(today, -Math.floor(rnd() * 20))), by: pick(["s3", "s4", "s5"]) }); }));
  /* marriage anniversaries for a few members (optional field) */
  [3, 9].forEach((d, k) => { members[20 + k * 11].anniv = "2015-" + iso(addD(today, d)).slice(5); });
  members.forEach((m, k) => { if (k % 9 === 0) m.ref = members[(k + 4) % members.length].id; });   // who referred them

  /* enquiries (walk-ins and calls) */
  const enquiries = []; const EF = ["Rohan", "Simran", "Gagan", "Neha", "Arjun", "Kirti", "Manpreet", "Sahil", "Jasleen", "Varun", "Ishaan", "Pooja", "Tanveer", "Ritika", "Harjot", "Mehak", "Kunal", "Navneet", "Yuvraj", "Sakshi", "Dilpreet", "Aditya", "Komal", "Rajat"];
  const EL = ["Sharma", "Gill", "Sandhu", "Kapoor", "Mehra", "Bajwa", "Arora", "Dhillon", "Khanna", "Malhotra"];
  const SRC = ["Walk-in", "Friend / reference", "Instagram", "Facebook ad", "Google", "Flex / banner", "Walk-in", "Friend / reference"];
  EF.forEach((f, k) => { const ago = Math.floor(rnd() * 40), d = iso(addD(today, -ago)), heat = pick(["Hot", "Warm", "Warm", "Cold"]), joined = k % 5 === 0;
    const e = { id: id("q"), date: d, ts: Date.now() - ago * 864e5, first: f, last: pick(EL), phone: "90000" + String(88000 + k).padStart(5, "0"), gender: /Simran|Neha|Kirti|Jasleen|Pooja|Ritika|Mehak|Sakshi|Komal|Navneet/.test(f) ? "F" : "M",
      area: pick(["Ranjit Avenue", "Green Avenue", "Lawrence Road", "Majitha Road", "Basant Avenue"]), source: pick(SRC), heat, wants: pick(plans).name, by: pick(["s1", "s2"]), status: k % 7 === 3 ? "lost" : "open",
      next: k % 7 === 3 ? "" : iso(addD(today, k < 6 ? 0 : k < 9 ? -1 : 1 + (k % 6))), time: k < 6 ? pick(["11:00", "17:30", "19:00", ""]) : "", trial: k % 4 === 1 ? iso(addD(today, 1 + (k % 3))) : "",
      log: [{ ts: Date.now() - ago * 864e5, by: "s1", text: pick(["Asked for 3-month price", "Came with a friend, liked the gym", "Wants evening batch", "Asked about personal training", "Called after seeing Instagram"]), tag: "First visit" }] };
    if (ago > 3) e.log.push({ ts: Date.now() - (ago - 2) * 864e5, by: "s2", text: pick(["Will come on Sunday", "Rate too high, wants discount", "Busy this week, call again", "Coming for trial"]), tag: pick(["Follow up again", "Rate too high", "Coming for trial"]) });
    if (k % 7 === 3) e.log.push({ ts: Date.now() - 864e5, by: "s1", text: "Joined another gym", tag: "Not interested" });
    enquiries.push(e);
    if (joined) { const jd = addD(today, -Math.max(0, ago - 3)), p = plans[0], end = addD(addM(jd, p.months), -1), m = { id: id("m"), code: "RG" + (900 + k), name: f + " " + e.last, phone: e.phone, gender: e.gender, plan: p.id, joined: iso(jd), start: iso(jd), end: iso(end), trainer: null };
      members.push(m); pay({ date: iso(jd), memberId: m.id, planId: p.id, from: iso(jd), to: iso(end), list: p.price, discount: 0, discReason: "", amount: p.price, mode: "UPI", by: pick(collectors) }); } });

  /* part payments (balance still due) and PT sessions */
  payments.filter(p => !p.void && p.date >= iso(addD(today, -20)) && !p.kind).slice(0, 4).forEach((p, k) => { const due = [500, 1000, 1500, 2000][k]; if (p.amount > due) { p.amount -= due; p.due = due; } });
  payments.filter(p => !p.void && p.planId === "PT" && p.to >= iso(today)).forEach(p => { const n = 3 + Math.floor(rnd() * 14); for (let i = 0; i < n; i++) { const d = iso(addD(new Date(p.from), i * 2)); if (d <= iso(today)) visits.push({ id: id("v"), kind: "pt", memberId: p.memberId, trainer: p.trainer || "s3", date: d, time: "07:00", by: "s3" }); } });
  audit.push({ id: "l0", ts: Date.now() - 60000, who: "System", action: "Demo data loaded", detail: "Sample members, payments, staff and expenses" });
  return { v: 1, demo: true, gym: { name: "Rhino's Gym", phone: "+91 75288 18080", address: "D-Block, Ranjit Avenue, Amritsar" },
    settings: { ownerPin: "0000", managerPin: "1111", deskPin: "2222", discountLimit: 500, currency: "₹", products: [
      { id: "pr1", name: "Whey protein scoop", price: 150, stock: 40, stockAt: 0 }, { id: "pr2", name: "Protein shake", price: 180, stock: null }, { id: "pr3", name: "Water bottle", price: 20, stock: 48, stockAt: 0 },
      { id: "pr4", name: "Energy drink", price: 120, stock: 2, stockAt: 0 }, { id: "pr5", name: "Pre-workout scoop", price: 100, stock: 25, stockAt: 0 }, { id: "pr6", name: "Gym towel", price: 250, stock: 10, stockAt: 0 }] },
    plans, staff, members, payments, visits, expenses, salaryPays, advances, closings, audit, seq: payments.length, staffAtt, requests, songs, queue, comps, scores, enquiries,
    offers: ["Come back this week and get 10% off your next plan", "Renew today: 1 extra week free on a Quarterly plan", "Bring a friend: both of you get ₹300 off"],
    applications: [
      { id: id("f"), ts: Date.now() - 3 * 3600e3, kind: "new", name: "Gurkirat Singh", phone: "9000077001", dob: "2001-04-12", gender: "M", address: "Ranjit Avenue, Amritsar", emergency: "9000077002", goal: "Muscle gain", health: "", plan: "P3", pt: "", payMode: "UPI", utr: "4521 8890 1123", shot: "", status: "pending" },
      { id: id("f"), ts: Date.now() - 50 * 60e3, kind: "new", name: "Harleen Kaur", phone: "9000077003", dob: "1998-09-30", gender: "F", address: "Green Avenue, Amritsar", emergency: "9000077004", goal: "Weight loss", health: "Back pain", plan: "P1", pt: "s4", payMode: "Cash at desk", utr: "", shot: "", status: "pending" }
    ] };
};
