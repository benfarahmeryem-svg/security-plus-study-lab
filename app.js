{
const { esc, shuffle } = LabKit;
const v = document.getElementById("v"), $ = id => document.getElementById(id);
const T = Object.fromEntries(TRACKS.map(t => [t.id, t]));
const EXAM = TRACKS.filter(t => t.w[0]);
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return day(d); };
const nice = s => parse(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const Q = {}; for (const t in QUESTIONS) QUESTIONS[t].forEach((q, i) => Q[`${t}-${i}`] = { id: `${t}-${i}`, t, q: q[0], o: q[1], why: q[2], n: q[3] || 1 });
const L = TRACKS.flatMap(t => LESSONS[t.id].map(l => ({ t: t.id, id: l[0], name: l[1], intro: l[2], terms: l[3], trap: l[4], task: l[5] })));

/* ---------- saved progress: this browser first, then the private database ---------- */
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, x) { try { x == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(x)); } catch {} } };
const blank = () => ({ q: {}, l: {}, c: {}, labs: {}, ex: [], days: {}, date: "", ver: 0, t: 0, r: 0 });
let S = Object.assign(blank(), store.get("secplus")), run = store.get("secplus-run"), ref = null, sync = "local";
function merge(a, b) {
  a = Object.assign(blank(), a); b = Object.assign(blank(), b);
  if (a.r !== b.r) return a.r > b.r ? a : b;
  const nu = a.t >= b.t ? a : b, o = Object.assign({}, nu, { q: { ...a.q }, l: { ...a.l, ...b.l }, labs: { ...a.labs, ...b.labs }, days: { ...a.days, ...b.days }, c: { ...a.c } });
  for (const k in b.q) if (!o.q[k] || b.q[k][0] + b.q[k][1] > o.q[k][0] + o.q[k][1]) o.q[k] = b.q[k];
  for (const k in b.c) if (!o.c[k] || b.c[k][1] > o.c[k][1]) o.c[k] = b.c[k];
  o.ex = [...new Map([...a.ex, ...b.ex].map(e => [e.d, e])).values()].sort((x, y) => x.d - y.d).slice(-60);
  return o;
}
let timer, busy = false, again = false;
async function push() {
  if (!ref) return; if (busy) { again = true; return; } busy = true;
  try { const s = await ref.get(); if (s.exists) S = merge(S, JSON.parse(JSON.stringify(s.data()))); await ref.set(JSON.parse(JSON.stringify(S))); store.set("secplus", S); sync = "account"; }
  catch { sync = "error"; }
  busy = false; showSync(); if (again) { again = false; push(); }
}
function save(study) { S.t = Date.now(); if (study) S.days[day()] = 1; store.set("secplus", S); clearTimeout(timer); timer = setTimeout(push, 1200); }
const syncText = () => ({ local: "Progress is saved in this browser.", account: "Progress is saved to your Claude account and follows you to other devices.", error: "Could not reach your account just now. Progress is still saved in this browser." })[sync];
const showSync = () => { const e = $("sync"); if (e) e.textContent = syncText(); };
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use("db"), window.claude?.use("user")]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    ref = db.doc(`data/users/${id}/progress`); await push();
    if (["home", "learn", "plan"].includes(where()[0])) route(true);
  } catch { sync = "local"; }
})();

/* ---------- measures ---------- */
const ids = t => Object.keys(Q).filter(k => Q[k].t === t);
const known = t => ids(t).filter(k => S.q[k]?.[2]).length;
const mastery = t => Math.round(100 * (.35 * LESSONS[t].filter(l => S.l[l[0]]).length / LESSONS[t].length + .65 * known(t) / ids(t).length));
const ready = () => Math.round(EXAM.reduce((s, t) => s + t.w[S.ver] * mastery(t.id), 0) / 100);
const due = () => CARDS.map((c, i) => i).filter(i => { const x = S.c[ck(i)]; return x && x[1] <= day(); });
const ck = i => (CARDS[i][0] + ":" + CARDS[i][1]).replace(/[.$#[\]/]/g, "_");
const missed = () => Object.keys(S.q).filter(k => Q[k] && !S.q[k][2]);
const streak = () => { let d = day(), n = 0; if (!S.days[d]) d = addDays(d, -1); while (S.days[d]) { n++; d = addDays(d, -1); } return n; };
const weakest = () => EXAM.slice().sort((a, b) => mastery(a.id) - mastery(b.id) || b.w[S.ver] - a.w[S.ver])[0];
const bar = (n, p) => `<div class="bar ${p < 50 ? "low" : ""}"><span>${n}</span><div><div style="width:${p}%"></div></div><b>${p}%</b></div>`;

/* ---------- home ---------- */
const ICON = {
  net: '<rect x="3" y="12" width="26" height="9" rx="2"/><path d="M8 16.500h.1M13 16.500h.1M20 16.500h5M10 12V6M22 12V6"/>', sys: '<rect x="6" y="3" width="20" height="11" rx="2"/><rect x="6" y="18" width="20" height="11" rx="2"/><path d="M10 8.500h.1M10 23.500h.1M16 8.500h6M16 23.500h6"/>',
  d1: '<rect x="6" y="14" width="20" height="14" rx="2"/><path d="M10 14v-4a6 6 0 0 1 12 0v4M16 20v3"/>', d2: '<ellipse cx="16" cy="18" rx="7" ry="9"/><path d="M16 9v18M9 14 4 10M9 19H3M10 24l-5 4M23 14l5-4M23 19h6M22 24l5 4M12 10l-2-5M20 10l2-5"/>',
  d3: '<path d="M9 25a6 6 0 0 1-.5-12A8 8 0 0 1 24 12a6.500 6.500 0 0 1 0 13z"/>', d4: '<rect x="3" y="5" width="26" height="17" rx="2"/><path d="M7 14h4l3-5 4 8 2-3h5M12 28h8M16 22v6"/>', d5: '<rect x="7" y="5" width="18" height="24" rx="2"/><path d="M12 3h8v5h-8zM11 15l2 2 3-4M19 16h3M11 23h10"/>', goal: '<path d="M8 29V4M8 5h17l-4 6 4 6H8"/>' };
const svg = k => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const POS = { w: { net: [8, 24], sys: [8, 76], d1: [28, 50], d2: [49, 24], d3: [49, 76], d4: [70, 50], d5: [92, 24], goal: [92, 76] }, n: { net: [24, 10], sys: [76, 10], d1: [50, 30], d2: [24, 50], d3: [76, 50], d4: [50, 70], d5: [24, 90], goal: [76, 90] } };
const EDGE = [["net", "d1"], ["sys", "d1"], ["d1", "d2"], ["d1", "d3"], ["d2", "d4"], ["d3", "d4"], ["d4", "d5"], ["d5", "goal"], ["d4", "goal"]];
function drawMap() {
  const m = $("map"); if (!m) return; const p = m.clientWidth < 600 ? POS.n : POS.w;
  m.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${EDGE.map(([a, b]) => `<line x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}" stroke="${mastery(a) >= 70 ? "#e6f5c8" : "#ffffff55"}" stroke-width="${mastery(a) >= 70 ? 4 : 2}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>` +
    TRACKS.map(t => `<a href="#learn-${t.id}" style="left:${p[t.id][0]}%;top:${p[t.id][1]}%">${svg(t.id)}<b>${t.name}</b>${mastery(t.id)}% learned<i style="width:${mastery(t.id)}%"></i></a>`).join("") + `<a class="goal" href="#exam" style="left:${p.goal[0]}%;top:${p.goal[1]}%">${svg("goal")}<b>Exam day</b>${S.date ? nice(S.date) : "Set a date"}</a>`;
}
function todo() {
  const out = [], nl = L.find(l => !S.l[l.id]), d = due().length, m = missed().length, lab = LABS.find(l => !S.labs[l.id]);
  if (nl) out.push([`#lesson-${nl.id}`, `Read: ${nl.name}`, T[nl.t].name]);
  if (d) out.push(["#cards", `Review ${d} flashcard${d > 1 ? "s" : ""} due today`, "Flashcards"]);
  if (m) out.push(["#practice", `Retry ${m} question${m > 1 ? "s" : ""} you missed`, "Practice"]);
  if (lab) out.push([`#lab-${lab.id}`, `Lab: ${lab.name}`, lab.tag]);
  if (!nl) out.push(["#exam", "Take a mock exam", "90 minutes"]);
  return out;
}
function home() {
  const r = ready(), left = S.date ? Math.round((parse(S.date) - parse(day())) / 864e5) : null;
  v.innerHTML = `<div class="band deep"><div class="row sp"><div><h1>Your route to Security+</h1><p>Start with networking and systems, then follow the links through the five exam domains.</p></div>
    <div class="row"><button class="btn" data-a="quick">10 quick questions</button>${run ? `<a class="btn alt" href="#run">Resume ${run.mode === "exam" ? "exam" : "practice"}</a>` : ""}</div></div><div id="map"></div></div>
    <div class="band"><div class="figs"><div><b>${r}%</b>exam content learned</div><div><b>${left == null ? "–" : left < 0 ? "Past" : left}</b>${left == null ? '<a href="#plan">Set your exam date</a>' : "days to the exam"}</div><div><b>${streak()}</b>day study streak</div><div><b>${Object.keys(S.labs).length}/${LABS.length}</b>labs completed</div></div></div>
    <div class="band" style="padding-top:0"><div class="cols"><section><h2>Do this next</h2><ul class="list">${todo().map(t => `<li><a href="${t[0]}"><span>${t[1]}</span><span>${t[2]}</span></a></li>`).join("")}</ul></section>
    <section><h2>By exam domain</h2>${EXAM.map(t => bar(t.name, mastery(t.id))).join("")}<p class="sm soft">Lessons read count for 35% and questions you last answered correctly for 65%. This measures progress in this app and does not predict your exam score.</p></section></div><p class="sm soft" id="sync" style="margin-top:20px">${syncText()}</p></div>`;
  drawMap();
}

/* ---------- learn ---------- */
const learn = () => v.innerHTML = `<div class="band"><h1>Learn</h1><p>${L.length} short lessons. Each ends with a common exam trap and something to do on a real computer.</p><p><label class="f" for="find">Search lessons and terms<input id="find" type="search" placeholder="Try: salt, VLAN, prompt injection" style="width:min(100%,420px)"></label></p><ul class="list" id="hits"></ul>
  <div class="cols" id="tracks">${TRACKS.map(t => `<section><h2><a href="#learn-${t.id}">${t.long}</a></h2><p class="soft">${t.about}${t.w[0] ? ` Worth ${t.w[S.ver]}% of the exam.` : " Not a separate exam domain, but every domain depends on it."}</p>${bar("Learned", mastery(t.id))}<ul class="list">${LESSONS[t.id].map(l => `<li><a href="#lesson-${l[0]}"><span>${l[1]}</span><span>${S.l[l[0]] ? "Read" : ""}</span></a></li>`).join("")}</ul></section>`).join("")}</div></div>`;
function track(id) {
  const t = T[id]; if (!t) return learn();
  v.innerHTML = `<div class="band"><p><a href="#learn">All lessons</a></p><h1>${t.long}</h1><p>${t.about}${t.w[0] ? ` This domain is ${t.w[S.ver]}% of the exam.` : ""}</p>${bar("Learned", mastery(id))}<ul class="list" style="margin-bottom:20px">${LESSONS[id].map(l => `<li><a href="#lesson-${l[0]}"><span>${l[1]}</span><span>${S.l[l[0]] ? "Read" : "To read"}</span></a></li>`).join("")}</ul><button data-a="track" data-t="${id}">Practice this topic</button></div>`;
}
function lesson(id) {
  const i = L.findIndex(l => l.id === id), l = L[i]; if (!l) return learn(); const nx = L[i + 1];
  v.innerHTML = `<div class="band"><article class="read"><p><a href="#learn-${l.t}">${T[l.t].long}</a></p><h1>${l.name}</h1><p class="q">${l.intro}</p><dl>${l.terms.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
    <div class="note bad"><h3>Exam trap</h3><p>${l.trap}</p></div><div class="note"><h3>Do it yourself</h3><p>${l.task}</p></div>
    <div class="row"><button data-a="read" data-l="${l.id}" data-n="${nx ? nx.id : ""}">${S.l[l.id] ? (nx ? "Next lesson" : "Back to lessons") : nx ? "Mark as read, next lesson" : "Mark as read"}</button><button class="alt" data-a="track" data-t="${l.t}">Practice this topic</button><button class="alt" data-a="ask" data-q="Explain &quot;${esc(l.name)}&quot; to me as a beginner with one real-world example, then ask me one question to check I understood.">Ask the tutor</button></div></article></div>`;
}

/* ---------- questions: practice and exam share one screen ---------- */
function begin(mode, list, mins, back) {
  if (!list.length) return;
  run = { mode, back: back || "#practice", i: 0, end: mins ? Date.now() + mins * 6e4 : 0, mins, items: list.map(id => ({ id, o: shuffle(Q[id].o.map((_, i) => i)), p: [], d: 0, f: 0 })) };
  store.set("secplus-run", run); go("#run");
}
const right = it => { const q = Q[it.id]; return it.p.length === q.n && it.p.every(x => x < q.n); };
function pick(ts, n, src) {
  let pool = ts.flatMap(ids);
  if (src === "missed") pool = pool.filter(k => S.q[k] && !S.q[k][2]); else if (src === "new") pool = pool.filter(k => !S.q[k]);
  pool = shuffle(pool); if (src === "mix") { const rank = k => !S.q[k] ? 1 : S.q[k][2] ? 2 : 0; pool.sort((a, b) => rank(a) - rank(b)); }
  return shuffle(pool.slice(0, n));
}
const tries = k => S.q[k] ? S.q[k][0] + S.q[k][1] : 0;
// Mock exams take the least-attempted questions first, so repeat exams overlap as little as possible.
function examSet(n) {
  const raw = EXAM.map(t => [t.id, t.w[S.ver] * n / 100]), c = raw.map(([t, x]) => [t, Math.floor(x), x % 1]);
  let rest = n - c.reduce((s, x) => s + x[1], 0); c.slice().sort((a, b) => b[2] - a[2]).forEach(x => { if (rest-- > 0) x[1]++; });
  return shuffle(c.flatMap(([t, k]) => shuffle(ids(t)).sort((a, b) => tries(a) - tries(b)).slice(0, k)));
}
const practice = () => v.innerHTML = `<div class="band"><div class="read"><h1>Practice</h1><p>You see the explanation after each answer. Read it even when you were right.</p>${run ? `<div class="note"><p>You have ${run.mode === "exam" ? "a mock exam" : "a practice set"} in progress. Starting a new one replaces it.</p><a class="btn" href="#run">Resume</a></div>` : ""}
  <form id="pf"><div class="row" style="align-items:end;margin-bottom:18px"><label class="f" for="pt">Topic<select id="pt"><option value="exam">All exam domains</option><option value="all">Everything</option>${TRACKS.map(t => `<option value="${t.id}">${t.long}</option>`).join("")}</select></label>
  <label class="f" for="ps">Questions<select id="ps"><option value="mix">Missed and new first</option><option value="new">Only new</option><option value="missed">Only missed (${missed().length})</option></select></label>
  <label class="f" for="pn">How many<select id="pn"><option>10</option><option>20</option><option>40</option></select></label><button>Start practice</button></div><p id="pe" class="sm" aria-live="polite"></p></form>
  <h2>Questions you know</h2>${TRACKS.map(t => bar(t.name, Math.round(100 * known(t.id) / ids(t.id).length))).join("")}<p class="sm soft">${Object.keys(Q).length} original questions written for this app. They are not real exam questions. Avoid "brain dump" sites that sell those: using them breaks CompTIA's rules and can cost you the certification.</p></div></div>`;

let tick;
function runView() {
  clearInterval(tick); if (!run || run.items.some(it => !Q[it.id])) { run = null; return practice(); }
  if (run.score) return result();
  const it = run.items[run.i], q = Q[it.id], ex = run.mode === "exam", n = run.items.length, ans = run.items.filter(x => ex ? x.p.length : x.d).length;
  v.innerHTML = `<div class="band"><div class="read"><div class="row sp"><b>Question ${run.i + 1} of ${n}</b><span id="clock" class="soft">${ex ? "" : T[q.t].long}</span></div>
    <p class="q" style="margin-top:18px">${q.q}</p><div>${it.o.map((o, k) => { const on = it.p.includes(o), sh = it.d && !ex; return `<button class="opt ${sh && o < q.n ? "r" : sh && on ? "x" : ""}" data-a="opt" data-o="${o}" aria-pressed="${on}" ${sh ? "disabled" : ""}><span>${k + 1}</span><span>${q.o[o]}</span>${sh && o < q.n ? "<em>Correct</em>" : sh && on ? "<em>Your answer</em>" : ""}</button>`; }).join("")}</div>
    ${!ex && it.d ? `<div class="note ${right(it) ? "ok" : "bad"}" role="status"><p><b>${right(it) ? "Correct." : "Not quite."}</b> ${q.why}</p></div>` : ""}
    <div class="row">${ex ? `<button class="alt" data-a="prev" ${run.i ? "" : "disabled"}>Previous</button><button data-a="next" ${run.i < n - 1 ? "" : "disabled"}>Next</button><button class="alt" data-a="flag" aria-pressed="${!!it.f}">${it.f ? "Remove flag" : "Flag for review"}</button><button class="alt" data-a="fin">Finish exam</button>` :
      it.d ? `<button data-a="next" id="nxt">${run.i < n - 1 ? "Next question" : "See results"}</button><button class="alt" data-a="why">Ask the tutor about this</button>` : `<button data-a="check" ${it.p.length === q.n ? "" : "disabled"}>Check answer</button>`}</div>
    <div id="cf" aria-live="polite"></div>
    ${ex ? `<p class="sm soft" style="margin:18px 0 0">${ans} of ${n} answered. A coral edge marks a flagged question.</p><div class="grid">${run.items.map((x, i) => `<button data-a="jump" data-i="${i}" aria-label="Question ${i + 1}${x.p.length ? ", answered" : ""}${x.f ? ", flagged" : ""}" class="${x.p.length ? "a" : ""} ${x.f ? "g" : ""} ${i === run.i ? "c" : ""}">${i + 1}</button>`).join("")}</div>` : ""}</div></div>`;
  if (ex) { const c = () => { const s = Math.max(0, Math.round((run.end - Date.now()) / 1000)); if ($("clock")) $("clock").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} left`; if (!s) finish(); }; tick = setInterval(c, 1000); c(); }
}
function grade(it) { const o = S.q[it.id] || [0, 0, 0], ok = right(it); S.q[it.id] = [o[0] + (ok ? 1 : 0), o[1] + (ok ? 0 : 1), ok ? 1 : 0]; }
function finish() {
  clearInterval(tick); if (!run || run.score) return;
  if (run.mode === "exam") run.items.filter(it => it.p.length).forEach(grade);
  const n = run.items.length, ok = run.items.filter(right).length, by = {};
  run.items.forEach(it => { const t = Q[it.id].t; by[t] = by[t] || [0, 0]; by[t][1]++; if (right(it)) by[t][0]++; });
  run.score = { ok, n, by }; if (run.mode === "exam") S.ex.push({ d: Date.now(), ok, n, by });
  save(1); store.set("secplus-run", run); result();
}
function result() {
  const { ok, n, by } = run.score, p = Math.round(100 * ok / n), wrong = run.items.filter(it => !right(it)), ex = run.mode === "exam";
  v.innerHTML = `<div class="band deep"><h1>${ok} of ${n} correct, ${p}%</h1><p>${ex ? (p >= 85 ? "Strong result. Repeat this on two more fresh attempts before you book." : p >= 75 ? "Close. Review the weakest domain below, then try again in a few days." : "Not ready yet, and now you know where to work. Go back to the lessons for the lowest domains.") : p >= 80 ? "Good work. Missed questions will come back in your next practice set." : "Read the explanations below, then try the missed questions again."}</p><div class="row"><button class="btn" data-a="done">Done</button>${wrong.length ? '<button class="btn alt" data-a="retry">Retry the missed ones</button>' : ""}</div></div>
    <div class="band"><div class="read"><h2>By topic</h2>${TRACKS.filter(t => by[t.id]).map(t => bar(t.name, Math.round(100 * by[t.id][0] / by[t.id][1]))).join("")}${ex ? '<p class="sm soft">The real exam needs 750 on a 100 to 900 scale. CompTIA does not publish how answers convert to that score, so aim for at least 85% here.</p>' : ""}
    ${wrong.length ? `<h2 style="margin-top:26px">Review ${wrong.length} missed</h2>${wrong.map(it => { const q = Q[it.id]; return `<details><summary>${q.q}</summary><p style="margin-top:10px"><b>Answer:</b> ${q.o.slice(0, q.n).join("; ")}<br><b>You chose:</b> ${it.p.length ? it.p.map(x => q.o[x]).join("; ") : "nothing"}</p><p>${q.why}</p></details>`; }).join("")}` : ""}</div></div>`;
}
const exam = () => v.innerHTML = `<div class="band"><div class="read"><h1>Mock exam</h1><p>Timed, with no explanations until the end. Each exam picks the questions you have answered least from a bank of ${EXAM.reduce((s, t) => s + ids(t.id).length, 0)}, and follows the ${S.ver ? "SY0-701" : "SY0-801"} domain weights.</p>${run && !run.score ? `<div class="note"><p>You have ${run.mode === "exam" ? "a mock exam" : "a practice set"} in progress. Starting an exam replaces it.</p><a class="btn" href="#run">Resume</a></div>` : ""}
  <div class="row" style="margin:18px 0 26px"><button data-a="exam" data-n="90">Full exam: 90 questions, 90 minutes</button><button class="alt" data-a="exam" data-n="30">Short exam: 30 questions, 30 minutes</button></div>
  <h2>Your results</h2>${S.ex.length ? S.ex.slice(-8).reverse().map(e => bar(new Date(e.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${e.n} q`, Math.round(100 * e.ok / e.n))).join("") : "<p>No exams yet. Take a short one early to find your weak domains.</p>"}
  <h2 style="margin-top:26px">On exam day</h2><dl>${[["Performance-based questions", "These simulations usually come first and take longest. Flag them, answer the multiple choice, then return. The labs here train the same skills."], ["Pace", "You have about one minute per question. If you are stuck after 90 seconds, choose, flag and move on."], ["Never leave a blank", "A guess can score and an empty answer cannot."], ["Read the last line first", "Look for BEST, FIRST, MOST and LEAST. Several answers can be true, but only one fits that word."]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></div>`;

/* ---------- labs ---------- */
const LABTAGS = [["Network", "Networking"], ["Systems", "Linux and Windows"], ["Threats", "Threats"], ["Operations", "Security operations"], ["Architecture", "Architecture"], ["Concepts", "Security concepts"], ["Governance", "Governance"]];
const labs = () => v.innerHTML = `<div class="band"><h1>Labs</h1><p>Practise what the performance-based questions ask for: configure, investigate, calculate and put things in order. You have completed ${LABS.filter(l => S.labs[l.id]).length} of ${LABS.length}.</p><div class="cols">${LABTAGS.map(([t, n]) => `<section><h2>${n}</h2><ul class="list">${LABS.filter(l => l.tag === t).map(l => `<li><a href="#lab-${l.id}"><span><b>${l.name}</b><br><span class="soft">${l.blurb}</span></span><span>${S.labs[l.id] ? "Completed" : ""}</span></a></li>`).join("")}</ul></section>`).join("")}</div></div>`;
function lab(id) {
  const l = LABS.find(x => x.id === id); if (!l) return labs();
  v.innerHTML = `<div class="band"><div class="read"><p><a href="#labs">All labs</a></p><h1>${l.name}</h1><p>${l.blurb}</p><div id="lab"></div></div></div>`;
  LabKit.run[l.type]($("lab"), l, () => { S.labs[id] = 1; save(1); });
}

/* ---------- flashcards: five boxes, longer gaps as you improve ---------- */
const GAP = [0, 1, 3, 7, 16, 35], DECK = { a: "Acronyms", p: "Ports", c: "Commands", t: "Attacks", k: "Key ideas", e: "Event IDs and codes" };
let deck = "all", queue = [], shown = false;
function build() { const inD = i => deck === "all" || CARDS[i][0] === deck; queue = shuffle(due().filter(inD)).concat(shuffle(CARDS.map((_, i) => i).filter(i => inD(i) && !S.c[ck(i)])).slice(0, 15)); shown = false; }
function cards(keep) {
  if (!keep) build(); const i = queue[0], c = CARDS[i];
  v.innerHTML = `<div class="band"><div class="read"><h1>Flashcards</h1><div class="row" style="margin-bottom:16px"><label for="dk">Deck</label><select id="dk"><option value="all">All cards</option>${Object.entries(DECK).map(([k, n]) => `<option value="${k}" ${deck === k ? "selected" : ""}>${n}</option>`).join("")}</select><span class="soft">${queue.length} left in this session</span></div>
  ${c ? `<div id="card" aria-live="polite"><b>${c[1]}</b>${shown ? `<p>${c[2]}</p>` : ""}</div><div class="row">${shown ? '<button data-a="got">I knew it</button><button class="alt" data-a="miss">I missed it</button>' : '<button data-a="show">Show answer</button>'}</div><p class="sm soft" style="margin-top:14px">Known cards return after 1, 3, 7, 16 and then 35 days. Missed cards return in this session.</p>` : '<div class="note ok"><p><b>Session finished.</b> Due cards will be here tomorrow.</p><button data-a="more">Learn 15 more</button></div>'}
  <details><summary>Browse all ${CARDS.length} cards</summary><p style="margin-top:10px"><label class="f" for="cs">Filter<input id="cs" type="search"></label></p><dl id="cl">${CARDS.map(c => `<div><dt>${c[1]}</dt><dd>${c[2]}</dd></div>`).join("")}</dl></details></div></div>`;
}
function answer(ok) { const i = queue.shift(), k = ck(i), b = ok ? Math.min(5, (S.c[k]?.[0] || 0) + 1) : 0; S.c[k] = [b, addDays(day(), GAP[b])]; if (!ok) queue.splice(Math.min(4, queue.length), 0, i); shown = false; save(1); cards(true); v.querySelector("[data-a=show],[data-a=more]")?.focus(); }

/* ---------- plan ---------- */
function weeks() {
  if (!S.date || S.date <= day()) return [];
  const n = Math.max(1, Math.ceil((parse(S.date) - parse(day())) / 6048e5)), left = L.filter(l => !S.l[l.id]), study = Math.max(1, Math.round(n * .7)), per = Math.ceil(left.length / study), lb = LABS.filter(l => !S.labs[l.id]), lp = Math.ceil(lb.length / study);
  return Array.from({ length: n }, (_, w) => ({ from: addDays(day(), w * 7), les: left.slice(w * per, w * per + per), lab: lb.slice(w * lp, w * lp + lp), end: w >= study || n === 1, last: w === n - 1 }));
}
function plan() {
  const w = weeks(), late = !S.ver ? "" : S.date > "2027-06-11" ? '<div class="note bad"><p>Your date is after June 11, 2027, when the English SY0-701 exam retires. Choose SY0-801 or an earlier date.</p></div>' : "";
  v.innerHTML = `<div class="band"><div class="read"><h1>Your plan</h1><div class="row" style="align-items:end;margin-bottom:18px"><label class="f" for="ed">Exam date<input id="ed" type="date" min="${day()}" value="${S.date}"></label><label class="f" for="ev">Exam version<select id="ev"><option value="0">SY0-801 (current)</option><option value="1" ${S.ver ? "selected" : ""}>SY0-701 (retiring)</option></select></label>${S.date ? "" : '<button data-a="eight">Use 10 weeks from today</button>'}</div>${late}
  ${w.length ? `<h2>${w.length} week${w.length > 1 ? "s" : ""} to go</h2><p>Aim for 45 to 60 minutes on five days a week. Each study day: ${w[0].les.length > 5 ? `${Math.floor(w[0].les.length / 5)}${w[0].les.length % 5 ? " or " + Math.ceil(w[0].les.length / 5) : ""} lessons` : w[0].les.length ? "one lesson" : "a mock exam or lab"}, ten questions, then the flashcards that are due.</p>${w.map((x, i) => `<details ${i ? "" : "open"}><summary>Week ${i + 1}, from ${nice(x.from)}${x.last ? ": final review" : x.end ? ": mock exams" : ""}</summary><ul>${x.les.map(l => `<li><a href="#lesson-${l.id}">${l.name}</a></li>`).join("")}${x.lab.map(l => `<li><a href="#lab-${l.id}">Lab: ${l.name}</a></li>`).join("")}${x.end ? '<li><a href="#exam">Two full mock exams</a>, on different days</li><li><a href="#practice">Retry every missed question</a></li>' : '<li><a href="#practice">50 practice questions</a></li>'}${x.last ? "<li>Sleep well and stop new topics the day before</li>" : ""}</ul></details>`).join("")}` : "<p>Set a date and your lessons, labs and mock exams will be spread over the weeks you have. Ten weeks suits most beginners who can study an hour a day.</p>"}
  <h2 style="margin-top:30px">Exam and voucher facts</h2><dl>${[["Which version", "SY0-801 launched on November 17, 2026 and is offered in English. The English SY0-701 retires on June 11, 2027; its Japanese, Portuguese, Spanish and Thai versions retire on August 13, 2027. Starting now, choose SY0-801 unless you already have SY0-701 materials and can test before then."], ["Format", "Up to 90 questions in 90 minutes, multiple choice and performance-based. You need 750 on a 100 to 900 scale."], ["Voucher", "A voucher is a prepaid code you enter when booking with Pearson VUE. CompTIA's US store listed it at about $439 in December 2026, and prices differ by region. It is valid for 12 months and tied to a version, so check that it says SY0-801."], ["Paying less", "Look for CompTIA's academic store if you are a student, and ask employers, colleges and workforce programs. Avoid resellers with prices that look too good."], ["When to buy", "Wait until you score 85% or more on three full mock exams here and have also passed practice tests from another source."], ["Experience", "CompTIA recommends about two years of hands-on security administration. It is not required, but it is why the labs matter."]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
  <p><a href="https://www.comptia.org/en/certifications/security/v8/">CompTIA's SY0-801 page</a> has the official objectives. Download them and tick off each line. <a href="https://www.comptia.org/en-us/certifications/exam-vouchers/">Check current voucher prices</a> before you buy.</p>
  <h2 style="margin-top:30px">After you pass</h2><p>A certificate opens interviews, and evidence of skill wins them. Build a home lab with VirtualBox, a Windows Server domain, a Linux server and a SIEM such as Wazuh. Attack only your own machines, detect it, and write up what you found. Those write-ups become your portfolio for a help desk, network or SOC analyst job.</p>
  <details><summary>Reset progress</summary><p style="margin-top:10px">This erases lessons, answers, cards, labs and exam results. It cannot be undone.</p><button class="alt" data-a="reset">Erase all my progress</button></details><p class="sm soft" id="sync">${syncText()}</p></div></div>`;
}

/* ---------- tutor ---------- */
let chat = [], draft = "", ctl = null, live = null;
const HINT = ["Quiz me on Zero Trust, one question at a time", "Explain subnetting with a /26 example", "Give me an incident response scenario and grade my answer", "How do I prepare for a SOC analyst interview?"];
function tutor() {
  v.innerHTML = `<div class="band"><div class="read"><h1>Tutor</h1><p>Claude explains, quizzes and corrects you. It can make mistakes, so check important facts against the official objectives.</p><div id="log" aria-live="polite"></div><div class="row" id="hints" style="margin-bottom:14px">${chat.length ? "" : HINT.map(h => `<button class="alt" data-a="hint">${h}</button>`).join("")}</div>
  <form id="cf2"><label class="f" for="cq">Your question<textarea id="cq"></textarea></label><p class="row" style="margin-top:10px"><button id="cb">Send</button><button type="button" class="alt" data-a="stop" id="cs2" hidden>Stop</button>${chat.length ? '<button type="button" class="alt" data-a="newchat">New conversation</button>' : ""}</p></form></div></div>`;
  $("cq").value = draft; chat.forEach(m => bubble(m)); busyUi();
}
function bubble(m) { const d = document.createElement("div"); d.className = "msg" + (m.role === "user" ? " u" : ""); d.textContent = m.content; $("log").append(d); if (m === live) d.id = "live"; return d; }
const busyUi = () => { if ($("cb")) { $("cb").disabled = !!ctl; $("cs2").hidden = !ctl; } };
async function send(text) {
  text = text.trim(); if (!text || ctl) return;
  chat.push({ role: "user", content: text }); draft = ""; const me = live = { role: "assistant", content: "Thinking..." }; const past = chat.slice(-13); chat.push(me); const c = ctl = new AbortController(); tutor();
  const put = s => { me.content = s; const e = $("live"); if (e) e.textContent = s; };
  try {
    const sample = await window.claude?.use("sample"); if (!sample) { put("The tutor works only when this page is open on claude.ai and you are signed in. Lessons, practice and labs work without it."); return; }
    const sys = `You are a patient, accurate tutor for the CompTIA Security+ exam (${S.ver ? "SY0-701" : "SY0-801"}), networking and Linux/Windows systems. The learner is a beginner. Their weakest domain in the app is ${weakest().long}. Use short plain sentences and concrete examples. Write plain text without Markdown symbols. When quizzing, ask one question and wait. Teach defensive and authorized, lab-only practice. Never claim to have real exam questions.\n\nConversation follows.\n\n`;
    const msgs = past.map(m => ({ role: m.role, content: m.content })); while (msgs[0].role !== "user") msgs.shift(); msgs[0].content = sys + msgs[0].content;
    const r = await sample(msgs, { onText: ({ text }) => put(text), signal: c.signal, cache: false }); put(r.text + (r.truncated ? "\n\n(The answer was cut short. Ask me to continue.)" : "")); S.days[day()] = 1; save(1);
  } catch (e) { put(c.signal.aborted ? (e?.text || "Stopped.") : e?.code === "rate_limited" ? "You have reached a usage limit. Please wait a little and try again." : e?.code === "not_granted" ? "The tutor needs your permission to use Claude. Send again and choose Allow." : "The tutor could not answer. Please try again."); }
  finally { ctl = null; live = null; busyUi(); }
}

/* ---------- actions and routing ---------- */
const go = h => location.hash === h ? route() : location.hash = h;
const act = {
  quick: () => begin("practice", pick([weakest().id], 10, "mix"), 0, "#home"), track: b => begin("practice", pick([b.dataset.t], 10, "mix"), 0, "#learn-" + b.dataset.t),
  read: b => { S.l[b.dataset.l] = 1; save(1); go(b.dataset.n ? "#lesson-" + b.dataset.n : "#learn"); }, ask: b => { draft = b.dataset.q; go("#tutor"); },
  opt: b => { const it = run.items[run.i], o = +b.dataset.o, n = Q[it.id].n; it.p = it.p.includes(o) ? it.p.filter(x => x !== o) : n === 1 ? [o] : it.p.length < n ? [...it.p, o] : it.p; keep(); v.querySelector(`[data-o="${o}"]`)?.focus(); },
  check: () => { const it = run.items[run.i]; if (it.d) return; it.d = 1; grade(it); save(1); keep(); $("nxt")?.focus(); },
  next: () => { if (run.i < run.items.length - 1) { run.i++; keep(); scrollTo(0, 0); } else if (run.mode !== "exam") finish(); }, prev: () => { if (run.i) run.i--; keep(); }, jump: b => { run.i = +b.dataset.i; keep(); scrollTo(0, 0); }, flag: () => { const it = run.items[run.i]; it.f = it.f ? 0 : 1; keep(); },
  fin: () => { const n = run.items.filter(x => !x.p.length).length; $("cf").innerHTML = `<div class="note" style="margin-top:14px"><p>${n ? `${n} question${n > 1 ? "s are" : " is"} unanswered.` : "Every question is answered."} Finish and see your score?</p><button data-a="finish">Finish now</button></div>`; $("cf").querySelector("button").focus(); }, finish,
  why: () => { const it = run.items[run.i], q = Q[it.id], plain = s => new DOMParser().parseFromString(s, "text/html").body.textContent; draft = plain(`Question: ${q.q}\nCorrect answer: ${q.o.slice(0, q.n).join("; ")}\nI chose: ${it.p.map(x => q.o[x]).join("; ")}\nExplain why the correct answer fits and why each other option does not: ${q.o.slice(q.n).join("; ")}`); go("#tutor"); },
  done: () => { const b = run.back; run = null; store.set("secplus-run", null); go(b); }, retry: () => begin("practice", run.items.filter(it => !right(it)).map(it => it.id), 0, run.back),
  exam: b => begin("exam", examSet(+b.dataset.n), +b.dataset.n, "#exam"),
  show: () => { shown = true; cards(true); v.querySelector("[data-a=got]").focus(); }, got: () => answer(true), miss: () => answer(false), more: () => cards(),
  eight: () => { S.date = addDays(day(), 70); save(); plan(); }, reset: () => { S = blank(); S.r = Date.now(); run = null; store.set("secplus-run", null); save(); go("#home"); },
  hint: b => send(b.textContent), stop: () => ctl?.abort(), newchat: () => { ctl?.abort(); chat = []; tutor(); }
};
const keep = () => { store.set("secplus-run", run); runView(); };
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) act[b.dataset.a](b); });
document.addEventListener("submit", e => {
  if (e.target.id === "pf") { e.preventDefault(); const t = $("pt").value, l = pick(t === "exam" ? EXAM.map(x => x.id) : t === "all" ? TRACKS.map(x => x.id) : [t], +$("pn").value, $("ps").value); l.length ? begin("practice", l) : $("pe").textContent = $("ps").value === "missed" ? "You have no missed questions in this topic." : "You have seen every question in this topic. Choose “Missed and new first”."; }
  if (e.target.id === "cf2") { e.preventDefault(); send($("cq").value); }
});
document.addEventListener("change", e => { const x = e.target; if (x.id === "ed" && (!x.value || x.value >= day())) { S.date = x.value; save(); plan(); } if (x.id === "ev") { S.ver = +x.value; save(); plan(); } if (x.id === "dk") { deck = x.value; cards(); } });
document.addEventListener("input", e => {
  const x = e.target, s = x.value?.trim().toLowerCase();
  if (x.id === "cq") draft = x.value;
  if (x.id === "cs") [...$("cl").children].forEach(d => d.hidden = !d.textContent.toLowerCase().includes(s));
  if (x.id === "find") { $("tracks").hidden = !!s; const h = s ? L.filter(l => [l.name, l.intro, l.trap, ...l.terms.flat()].join(" ").toLowerCase().includes(s)) : []; $("hits").innerHTML = h.map(l => `<li><a href="#lesson-${l.id}"><span>${l.name}</span><span>${T[l.t].name}</span></a></li>`).join("") || (s ? '<li style="padding:12px 0">No lesson mentions that. Try a shorter word, or ask the tutor.</li>' : ""); }
});
document.addEventListener("keydown", e => { if (where()[0] !== "run" || !run || run.score || e.ctrlKey || e.metaKey || e.altKey) return; const b = v.querySelectorAll(".opt")[+e.key - 1]; if (b && !b.disabled) b.click(); });
const where = () => { const h = location.hash.slice(1) || "home", i = h.indexOf("-"); return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]; };
const VIEW = { home, learn: a => a ? track(a) : learn(), lesson, practice, run: runView, labs, lab, cards: () => cards(), exam, plan, tutor };
function route(same) {
  clearInterval(tick); const [p, a] = where(); (VIEW[p] || home)(a);
  const tab = { lesson: "learn", lab: "labs", run: run?.mode === "exam" ? "exam" : "practice" }[p] || p;
  document.querySelectorAll("nav a").forEach(x => { const on = x.hash === "#" + tab; on ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"); });
  if (same !== true) { scrollTo(0, 0); v.focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => route());
const ro = new ResizeObserver(drawMap); ro.observe(v);
route(true);
}
