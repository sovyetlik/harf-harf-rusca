"use strict";
const $ = s => document.querySelector(s);
const app = $("#app"), sheet = $("#sheet");
const POINT = 10, WRONG = 5, DAY = 864e5, STEPS = [1, 3, 7];
const ROWS = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбюё"];
const isLetter = c => /[а-яё]/i.test(c);
const norm = s => s.toLowerCase().replace(/ё/g, "е");
const stressed = ru => ru.replace(/'/g, "́");

// --- Kayıt ---
const KEY = "harf-harf-1";
let save = { lang: "", kb: "own", sound: true, points: 0, stars: {}, review: {} };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// --- Telefonun kendi klavyesi ---
// Görünmez bir giriş alanı odakta tutulur; yazılanlar kutulara aktarılır. Baştaki boşluklar silme tuşunu algılamak içindir.
const kbd = $("#kbd"), PAD = " ".repeat(12);
let before = PAD;
const KB_ICON = `<svg class="kbi" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 12.5h.01M18 12.5h.01M10 12.5h.01M14 12.5h.01M8 15.5h8"/></svg>`;
const sndIcon = () => `<svg class="kbi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>${save.sound === false ? '<path d="M3 3l18 18"/>' : ""}</svg>`;
const ownKb = () => save.kb !== "game";
function resetKb() { kbd.value = before = PAD; kbd.setSelectionRange(PAD.length, PAD.length); }
function focusKb() { if (ownKb() && q && !q.done) { resetKb(); kbd.focus({ preventScroll: true }); } }
kbd.addEventListener("input", e => {
  const now = kbd.value;
  let same = 0;
  while (same < before.length && before[same] === now[same]) same++;
  const removed = before.length - same, added = now.slice(same);
  before = now;
  if (!q || q.done) return;
  for (let i = 0; i < removed; i++) erase();
  for (const c of added.toLowerCase()) if (isLetter(c)) type(c);
  if (/\p{L}/u.test(added) && !/[а-яё]/i.test(added)) { q.msg = t("kbRu"); renderPlay(); }
  if (now.length < 4 && !e.isComposing) resetKb();
});
$("#kbform").addEventListener("submit", e => { e.preventDefault(); if (q && !q.done) check(); });
// Klavye açılınca oyun, kalan görünür alana sığsın
function fit() {
  const v = window.visualViewport;
  if (!v || v.scale > 1.05) return;
  app.style.setProperty("--vh", v.height + "px");
  app.style.setProperty("--vt", v.offsetTop + "px");
  app.classList.toggle("compact", app.classList.contains("play") && v.height < 500);
  const now = $(".slot.cur");
  if (now) now.scrollIntoView({ block: "nearest" });
}
if (window.visualViewport) for (const ev of ["resize", "scroll"]) visualViewport.addEventListener(ev, fit);

// --- Sorular ---
const ALL = UNITS.flatMap((u, ui) => u.levels.flatMap((l, li) => l.map(([tr, ru, tip]) => ({ tr, ru, tip, ui, li })))).map((x, n) => ({ ...x, n }));
const byRu = new Map(ALL.map(q => [q.ru, q]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const due = () => Object.keys(save.review).filter(k => byRu.has(k) && save.review[k].at <= Date.now()).map(k => byRu.get(k));
const starsOf = (ui, li) => save.stars[UNITS[ui].id + li] || 0;
const isOpen = (ui, li) => (!ui && !li) || (li ? starsOf(ui, li - 1) : starsOf(ui - 1, 2)) > 0;

let game = null; // { list, i, ui, li, review, got, max, streak, missed }
let q = null;    // etkin soru

function start(list, extra) {
  game = { list: shuffle(list), i: 0, got: 0, max: 0, earned: 0, streak: 0, missed: [], ...extra };
  load();
}
function load() {
  const item = game.list[game.i];
  const cells = [], words = [];
  item.ru.replace(/'/g, "").split(" ").forEach(w => {
    const word = { parts: [], cells: [], text: "" };
    for (const c of w) {
      if (isLetter(c)) { word.parts.push(cells.length); word.cells.push(cells.length); word.text += c; cells.push({ want: c.toLowerCase(), val: "", st: "" }); }
      else word.parts.push(c);
    }
    words.push(word);
  });
  q = { item, cells, words, cur: 0, wrong: 0, hints: 0, why: {}, msg: "", done: false };
  playSound("new");
  renderPlay(); focusKb();
}
const locked = c => c.st === "ok" || c.st === "hint";
function move(from, step, pred = () => true) {
  for (let i = from + step; i >= 0 && i < q.cells.length; i += step) if (!locked(q.cells[i]) && pred(q.cells[i])) return i;
  return -1;
}
const needs = c => !c.val || c.st === "bad";
function advance() {
  let n = move(q.cur, 1, needs);
  if (n < 0) n = move(-1, 1, needs);
  if (n >= 0) q.cur = n;
}
function type(ch) {
  const c = q.cells[q.cur];
  if (q.done || !c || locked(c)) return;
  c.val = ch; c.st = ""; q.msg = "";
  advance(); renderPlay();
}
function erase() {
  if (q.done) return;
  let c = q.cells[q.cur];
  if (locked(c) || !c.val) {
    const p = move(q.cur, -1);
    if (p < 0) return;
    q.cur = p; c = q.cells[p];
  }
  c.val = ""; c.st = "";
  renderPlay();
}
function reveal() {
  const c = q.cells[q.cur];
  if (q.done || locked(c)) return;
  c.val = c.want; c.st = "hint"; q.hints++; q.msg = "";
  advance();
  if (q.cells.every(locked)) return finish();
  playSound("reveal");
  renderPlay();
}
function check() {
  if (q.done || q.cells.some(c => !c.val)) return;
  q.why = {};
  let bad = 0;
  for (const w of q.words) {
    const typed = w.cells.map(i => q.cells[i].val).join("");
    let wrongHere = false;
    for (const i of w.cells) {
      const c = q.cells[i];
      if (c.st === "hint") continue;
      if (norm(c.val) === norm(c.want)) { c.val = c.want; c.st = "ok"; }
      else { c.st = "bad"; bad++; wrongHere = true; }
    }
    if (wrongHere) q.why[q.words.indexOf(w)] = typed;
  }
  if (!bad) return finish();
  q.wrong += bad;
  playSound("wrong");
  q.cur = q.cells.findIndex(c => c.st === "bad");
  q.msg = t("wrongMsg", { n: bad });
  $("#live").textContent = q.msg;
  renderPlay();
}
function finish() {
  const n = q.cells.length, clean = !q.wrong && !q.hints;
  const base = Math.max(0, (n - q.hints) * POINT - q.wrong * WRONG);
  game.streak = clean ? game.streak + 1 : 0;
  q.mult = game.streak >= 5 ? 2 : game.streak >= 3 ? 1.5 : 1;
  q.pts = Math.round(base * q.mult);
  q.done = true;
  kbd.blur();
  game.got += base; game.max += n * POINT; game.earned += q.pts;
  save.points += q.pts;
  const r = save.review, k = q.item.ru;
  if (!clean) { r[k] = { step: 0, at: Date.now() + STEPS[0] * DAY }; game.missed.push(q.item); }
  else if (r[k] && r[k].at <= Date.now()) {
    const step = r[k].step + 1;
    if (step >= STEPS.length) delete r[k]; else r[k] = { step, at: Date.now() + STEPS[step] * DAY };
  }
  store();
  $("#live").textContent = t("answer") + ": " + k.replace(/'/g, "");
  renderPlay();
  const sound = !q.pts ? "solved" : q.mult > 1 ? "streak" : "right";
  playSound(sound);
  // Önce efekt, ardından kelimenin okunuşu
  if (save.sound !== false) speechTimer = setTimeout(speak, soundLength(sound) * 1000 + 80);
}
function next() {
  hush();
  if (++game.i < game.list.length) return load();
  const ratio = game.got / game.max;
  game.stars = ratio >= .85 ? 3 : ratio >= .6 ? 2 : ratio >= .3 ? 1 : 0;
  if (!game.review) {
    const id = UNITS[game.ui].id + game.li;
    save.stars[id] = Math.max(save.stars[id] || 0, game.stars);
    store();
  }
  playSound(game.review || game.stars ? "win" : "lose");
  renderEnd();
}
let speechTimer = 0;
function hush() { clearTimeout(speechTimer); if ("speechSynthesis" in window) speechSynthesis.cancel(); }
// iPhone okumaya yalnızca dokunuş sırasında izin verir; ilk dokunuşta sessizce aç
document.addEventListener("click", () => {
  if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); }
}, { once: true, capture: true });
function speak() {
  clearTimeout(speechTimer);
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(q.item.ru.replace(/'/g, ""));
  u.lang = "ru-RU"; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang.startsWith("ru"));
  if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

// --- Dil ---
const LANGS = ["tr", "en", "ko", "zh", "ar", "fa", "my", "fr", "hi"];
let L = L10N[save.lang] || null;
const t = (k, v = {}) => L.t[k].replace(/\{(\w+)\}/g, (m, n) => v[n] ?? m);
const num = s => `<bdi dir="ltr">${s}</bdi>`;
const unitName = ui => L.units ? L.units[ui][0] : UNITS[ui].name;
const unitTopic = ui => L.units ? L.units[ui][1] : UNITS[ui].topic;
const prompt = item => L.q ? L.q[item.n] : item.tr;
// Sondaki parantezli notu küçült, Fransızca noktalama satır başına düşmesin
const promptHtml = item => prompt(item).replace(/« /g, "«\u00a0").replace(/ ([»?!:])/g, "\u00a0$1").replace(/\s*([(（][^()（）]*[)）])$/, " <small>$1</small>");
// Sağdan sola dillerde Rusça parçaların yönünü koru
const wrapRu = s => L.rtl ? s.replace(/-?[а-яё\u0301…]+(?:(?: → | = |, | )-?[а-яё\u0301…]+)*\??/gi, m => /[а-яё]/i.test(m) ? `<bdi dir="ltr" lang="ru">${m}</bdi>` : m) : s;
function applyLang() {
  document.documentElement.lang = L ? L.code : "ru";
  document.documentElement.dir = L && L.rtl ? "rtl" : "ltr";
  if (L) document.title = t("app");
}

// --- Açıklamalar ---
const hideIn = (s, hide) => hide ? s.replace(/[а-яё\u0301]+/gi, m => hide.has(norm(m.replace(/\u0301/g, ""))) ? "…" : m).replace(/…\.$/, "…") : s;
function tipLine([code, ...a]) {
  if (code[0] === "c" && code.length === 2) return `${CASE_RU[code[1]]} (${t(code)}): ${a[0]} → ${a[1]}`;
  return code === "agree" ? t(code, { 0: a[0], g: t(a[1]), 1: a[2] }) : t(code, a);
}
// hide: henüz çözülmemiş kelimeler, tüyoda cevap görünmesin
function tipHtml(item, hide) {
  const lines = L.q ? TIPS[item.n].map(tipLine) : [item.tip];
  return lines.map(s => `<span class="line">${wrapRu(hideIn(s, hide))}</span>`).join("");
}
function ruleHtml(ui) {
  const u = UNITS[ui];
  if (!L.units) return `<p>${u.rule}</p>`;
  const rows = RULES[u.id].map(([who, noun, adj]) => `<tr><th>${who.split(" ").map(k => t(k)).join(" / ")}</th><td lang="ru" dir="ltr">${noun}</td><td lang="ru" dir="ltr">${adj}</td></tr>`).join("");
  return `<p>${wrapRu(L.units[ui][2])}</p><table>${rows}</table>${u.id === "cogul" ? `<p>${wrapRu(t("spell7"))}</p>` : ""}`;
}
function formLabel(k) {
  const g = k[0], c = k[1];
  if (k === "c6") return `${t("pl")}, ${t("c0")}`;
  if (g === "c") return t(k);
  const who = g === "a" ? `${t("m")}/${t("n")}` : t(g === "p" ? "pl" : g);
  return `${who}, ${c === "x" ? ["c1", "c2", "c4", "c5"].map(x => t(x)).join("/") : t("c" + c)}`;
}
function diagnose(typed, right) {
  const a = norm(typed), r = norm(right);
  for (const p of PARADIGMS) {
    if (!p.some(([w]) => norm(w) === r)) continue;
    const labels = p.filter(([w]) => norm(w) === a).map(x => formLabel(x[1]));
    if (labels.length) return t("d_form", { x: [...new Set(labels)].join("; ") });
  }
  const out = [];
  let count = 0;
  for (let i = 0; i < r.length; i++) if (a[i] !== r[i]) {
    count++;
    const pair = [a[i], r[i]].sort().join("");
    const rule = L.pairs ? L.pairs[pair] : PAIR_TIPS[pair] && tipLine(PAIR_TIPS[pair]);
    if (rule && !out.includes(rule)) out.push(rule);
  }
  if (out.length && count <= 2) return out.join(" ");
  const stem = Math.max(1, r.length - 2);
  if (r.length > 3 && a.slice(0, stem) === r.slice(0, stem)) return t("d_end");
  return t(count > r.length / 2 ? "d_other" : "d_green");
}

// --- Ekranlar ---
const starText = n => `<span class="stars" aria-label="${n} / 3"><b>${"★".repeat(n)}</b>${"★".repeat(3 - n)}</span>`;
function renderLang() {
  game = q = null;
  app.className = "langs";
  app.innerHTML = `${L ? `<button class="round" data-a="home" aria-label="${t("exit")}">✕</button>` : ""}
  <h1 lang="ru">Выберите язык</h1><p class="sub" lang="en" dir="ltr">Choose your language</p>
  <div class="langlist">${LANGS.map(c => { const l = L10N[c]; return `<button data-a="setlang" data-c="${c}" lang="${c}" dir="${l.rtl ? "rtl" : "ltr"}" ${L === l ? 'aria-current="true"' : ""}><b>${l.name}</b>${l.sub ? `<small>${l.sub}</small>` : ""}</button>`; }).join("")}</div>`;
  scrollTo(0, 0);
}
function renderHome() {
  kbd.blur(); hush();
  if (!L) return renderLang();
  game = q = null;
  app.className = "";
  const d = due().length, waiting = Object.keys(save.review).length;
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  app.innerHTML = `
  <header class="top"><div><h1>${t("app")}</h1><button class="langbtn" data-a="lang" aria-label="${t("lang")}: ${L.name}">🌐 ${L.name}</button><button class="langbtn" data-a="kb">${KB_ICON} ${t(ownKb() ? "kbOwn" : "kbGame")}</button><button class="langbtn" data-a="sound">${sndIcon()} ${t(save.sound !== false ? "sndOn" : "sndOff")}</button></div><div class="score">${t("pts", { n: num(save.points.toLocaleString(L.code + "-u-nu-latn")) })}<small>${t("stars", { a: total, b: UNITS.length * 9 })}</small></div></header>
  ${waiting ? `<section class="review"><div><b>${d ? t("revReady", { n: d }) : t("revNone")}</b><p>${d ? t("revReadySub") : t("revWait", { n: waiting })}</p></div>${d ? `<button class="btn" data-a="review">${t("revBtn")}</button>` : ""}</section>` : ""}
  <main>${UNITS.map((u, ui) => `
    <section class="stop ${starsOf(ui, 2) ? "done" : ""}" style="--unit:${u.color}">
      <div class="stophead"><div><h2>${unitName(ui)}</h2><p class="sub"><bdi lang="ru">${u.ru}</bdi>: ${unitTopic(ui)}</p></div>
      <button class="rulebtn" data-a="rule" data-u="${ui}" aria-label="${t("rule")}: ${unitName(ui)}">${t("rule")}</button></div>
      <div class="levels">${[0, 1, 2].map(li => {
        const open = isOpen(ui, li), s = starsOf(ui, li);
        return `<button class="lvl ${open && !s ? "next" : ""}" data-a="level" data-u="${ui}" data-l="${li}" ${open ? "" : "disabled"}>${t("l" + li)}${s ? starText(s) : `<span class="stars">${t(open ? "start" : "locked")}</span>`}</button>`;
      }).join("")}</div>
    </section>`).join("")}</main>
  <button class="btn alt" data-a="share">${t("share")}</button>`;
}
function renderPlay() {
  const { item } = q, u = UNITS[item.ui];
  app.className = "play";
  app.style.setProperty("--unit", u.color);
  const longest = Math.max(...q.words.map(w => w.parts.length));
  const width = Math.min(innerWidth, 520) - 40;
  const s = Math.min(38, Math.floor((width - 36 - (longest - 1) * 4) / longest)); // 36: "?" için yer
  const full = q.cells.every(c => c.val), cur = q.cells[q.cur];
  const scroll = $(".q") && $(".q").scrollTop;
  app.innerHTML = `
  <header class="bar"><button class="round" data-a="home" aria-label="${t("exit")}">✕</button>
    <div class="track" role="progressbar" aria-label="${t("progress")}" aria-valuenow="${game.i}" aria-valuemax="${game.list.length}"><i style="width:${(game.i + (q.done ? 1 : 0)) / game.list.length * 100}%"></i></div>
    <div class="score">${game.earned}${game.streak >= 3 ? `<small>${t("streak", { n: game.streak })}, ${num("×" + (game.streak >= 5 ? 2 : "1,5"))}</small>` : ""}</div><button class="round" data-a="sound" aria-label="${t(save.sound !== false ? "sndOn" : "sndOff")}">${sndIcon()}</button><button class="round" data-a="kb" aria-pressed="${!ownKb()}" aria-label="${t("kbGame")}">${KB_ICON}</button></header>
  <main class="q"><div class="qin">
    <p class="kind">${game.review ? t("review") + ": " : ""}${unitName(item.ui)}</p>
    <h1 class="tr">${promptHtml(item)}</h1>
    <div class="words" dir="ltr" style="--s:${s}px">${q.words.map((w, wi) => `<div class="word">${w.parts.map(p => {
      if (typeof p === "string") return `<span class="punct">${p}</span>`;
      const c = q.cells[p];
      return `<button class="slot ${c.st} ${p === q.cur && !q.done ? "cur" : ""}" data-a="slot" data-i="${p}" aria-label="${t("letter", { n: p + 1 })}: ${c.val || t("empty")}${c.st === "bad" ? " ✗" : ""}" ${q.done ? "disabled" : ""}>${c.val}</button>`;
    }).join("")}${q.why[wi] !== undefined && !q.done ? `<button class="why" data-a="why" data-w="${wi}" aria-label="${t("why")}"><i>?</i></button>` : ""}</div>`).join("")}</div>
    ${q.done ? "" : `<p class="msg ${q.msg ? "bad" : ""}">${q.msg || t(ownKb() ? "kbHint" : "hintMsg")}</p>`}
  </div></main>
  ${q.done ? `<section class="result"><div class="head"><div><p class="pts">${q.pts ? t("pts", { n: num("+" + q.pts) }) + (q.mult > 1 ? ` ${num("×" + String(q.mult).replace(".", ","))}` : "") : t("noPts")}</p><p class="ru" lang="ru" dir="ltr">${stressed(item.ru)}</p></div><button class="round" data-a="speak" aria-label="${t("listen")}">🔊</button></div>
    <p class="tip">${tipHtml(item)}</p><button class="btn" data-a="next">${t("next")}</button></section>`
  : `<div class="tools"><button class="btn alt" data-a="reveal" ${locked(cur) ? "disabled" : ""}>${t("reveal")} ${num(`(−${POINT})`)}</button><button class="btn" data-a="check" ${full ? "" : "disabled"}>${t("check")}</button></div>
    ${ownKb() ? "" : `<div class="kb" lang="ru" dir="ltr">${ROWS.map((r, i) => `<div>${[...r].map(k => `<button data-a="key" data-k="${k}">${k}</button>`).join("")}${i === 2 ? `<button class="del" data-a="del" aria-label="${t("del")}">⌫</button>` : ""}</div>`).join("")}</div>`}`}`;
  fit();
  if (scroll) $(".q").scrollTop = scroll;
  const now = $(".slot.cur");
  if (now) now.scrollIntoView({ block: "nearest" });
}
function renderEnd() {
  app.className = "end";
  const g = game;
  app.innerHTML = `
  ${g.review ? `<h1>${t("revDone")}</h1>` : starText(g.stars)}
  <p class="big">${t("pts", { n: num(g.earned) })}</p>
  <p class="sub">${t(g.review ? "revDoneSub" : g.stars === 3 ? "end3" : g.stars ? "end2" : "end0")}</p>
  ${g.missed.length ? `<section class="missed"><b>${t("tomorrow")}</b><ul>${g.missed.map(m => `<li><bdi lang="ru"><b>${stressed(m.ru)}</b></bdi><br><span class="sub">${prompt(m)}</span></li>`).join("")}</ul></section>` : ""}
  ${g.review ? "" : `<button class="btn ${g.stars ? "alt" : ""}" data-a="level" data-u="${g.ui}" data-l="${g.li}">${t("again")}</button>`}
  <button class="btn ${!g.review && !g.stars ? "alt" : ""}" data-a="home">${t("home")}</button>`;
  scrollTo(0, 0);
}
let sheetOk = null;
function openSheet(title, body, btn, ok) {
  sheetOk = ok;
  sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${body}<button class="btn" data-a="sheetok">${btn}</button></div>`;
  sheet.hidden = false;
  sheet.querySelector(".btn").focus({ preventScroll: true });
}
function closeSheet(run) { sheet.hidden = true; const f = sheetOk; sheetOk = null; if (run && f) f(); else focusKb(); }

const actions = {
  home: renderHome, lang: renderLang,
  setlang(d) { save.lang = d.c; L = L10N[d.c]; store(); applyLang(); renderHome(); scrollTo(0, 0); },
  level(d) {
    const ui = +d.u, li = +d.l;
    const go = () => start(ALL.filter(x => x.ui === ui && x.li === li), { ui, li });
    if (!li && !starsOf(ui, 0)) openSheet(unitName(ui), ruleHtml(ui), t("start"), go); else go();
  },
  rule(d) { openSheet(unitName(+d.u), ruleHtml(+d.u), t("gotit")); },
  review() { start(due().slice(0, 12), { review: true }); },
  slot(d) { if (!locked(q.cells[+d.i])) { q.cur = +d.i; renderPlay(); } focusKb(); },
  sound() {
    save.sound = save.sound === false; store();
    if (save.sound) playSound("right"); else hush();
    q ? renderPlay() : renderHome();
  },
  kb() {
    save.kb = ownKb() ? "game" : "own"; store();
    if (!q) return renderHome();
    renderPlay();
    if (ownKb()) focusKb(); else kbd.blur();
  },
  key: d => type(d.k), del: erase, reveal, check, next, speak,
  why(d) {
    playSound("why");
    const w = q.words[+d.w];
    const text = diagnose(q.why[+d.w], w.text);
    const hide = new Set(q.words.filter((w, i) => q.why[i] !== undefined && w.text.length > 1).map(w => norm(w.text)));
    openSheet(t("why"), `<p class="diag"><bdi lang="ru"><b>${q.why[+d.w]}</b></bdi><br>${wrapRu(text)}</p><p>${tipHtml(q.item, hide)}</p>`, t("retry"));
  },
  async share() {
    const data = { title: t("app"), text: t("shareText"), url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); openSheet(t("copied"), `<p>${t("copiedSub")}</p>`, t("ok")); }
    } catch (e) { if (e.name !== "AbortError") openSheet(t("shareFail"), `<p>${t("shareFailSub")}</p>`, t("ok")); }
  },
  sheetok: () => closeSheet(true)
};
document.addEventListener("click", e => {
  if (e.target === sheet) return closeSheet(false);
  const b = e.target.closest("[data-a]");
  if (b && !b.disabled) actions[b.dataset.a](b.dataset);
  else if (e.target.closest(".play")) focusKb();
});
// Düğmeye dokunmak klavyeyi kapatmasın
document.addEventListener("mousedown", e => { if (ownKb() && e.target.closest(".play")) e.preventDefault(); });
document.addEventListener("keydown", e => {
  if (!sheet.hidden) { if (e.key === "Escape") closeSheet(false); return; }
  if (!q || !game || !app.classList.contains("play") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, own = e.target === kbd; // own: harf, silme ve Enter giriş alanından gelir
  if (own && !k.startsWith("Arrow")) return;
  if (k === "Enter") { if (document.activeElement.tagName === "BUTTON") return; e.preventDefault(); q.done ? next() : check(); }
  else if (q.done) return;
  else if (k === "Backspace") { e.preventDefault(); erase(); }
  else if (k === "ArrowLeft" || k === "ArrowRight") { const n = move(q.cur, k === "ArrowLeft" ? -1 : 1); if (n >= 0) { q.cur = n; renderPlay(); } }
  else if (k.length === 1 && isLetter(k)) type(k.toLowerCase());
});
addEventListener("resize", () => { if (app.classList.contains("play")) renderPlay(); });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
applyLang();
renderHome();
