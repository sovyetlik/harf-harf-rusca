"use strict";
const $ = s => document.querySelector(s);
const app = $("#app"), sheet = $("#sheet");
const LEVELS = ["Kelime", "Tamlama", "Cümle"];
const POINT = 10, WRONG = 5, DAY = 864e5, STEPS = [1, 3, 7];
const ROWS = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбюё"];
const isLetter = c => /[а-яё]/i.test(c);
const norm = s => s.toLowerCase().replace(/ё/g, "е");
const stressed = ru => ru.replace(/'/g, "́");

// --- Kayıt ---
const KEY = "harf-harf-1";
let save = { points: 0, stars: {}, review: {} };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// --- Sorular ---
const ALL = UNITS.flatMap((u, ui) => u.levels.flatMap((l, li) => l.map(([tr, ru, tip]) => ({ tr, ru, tip, ui, li }))));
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
  renderPlay();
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
  q.cur = q.cells.findIndex(c => c.st === "bad");
  q.msg = `${bad} harf yanlış. Nedenini görmek için ? işaretine dokun.`;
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
  game.got += base; game.max += n * POINT; game.earned += q.pts;
  save.points += q.pts;
  const r = save.review, k = q.item.ru;
  if (!clean) { r[k] = { step: 0, at: Date.now() + STEPS[0] * DAY }; game.missed.push(q.item); }
  else if (r[k] && r[k].at <= Date.now()) {
    const step = r[k].step + 1;
    if (step >= STEPS.length) delete r[k]; else r[k] = { step, at: Date.now() + STEPS[step] * DAY };
  }
  store();
  $("#live").textContent = "Doğru cevap: " + k.replace(/'/g, "");
  renderPlay(); speak();
}
function next() {
  if (++game.i < game.list.length) return load();
  const ratio = game.got / game.max;
  game.stars = ratio >= .85 ? 3 : ratio >= .6 ? 2 : ratio >= .3 ? 1 : 0;
  if (!game.review) {
    const id = UNITS[game.ui].id + game.li;
    save.stars[id] = Math.max(save.stars[id] || 0, game.stars);
    store();
  }
  renderEnd();
}
function speak() {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(q.item.ru.replace(/'/g, ""));
  u.lang = "ru-RU"; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang.startsWith("ru"));
  if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

// --- Hata açıklaması ---
const PAIRS = {
  "ао": "Vurgusuz о, «a» gibi duyulur. Kulağa а gelse de о yazılıyor olabilir, yazılışını ezberle.",
  "еи": "Vurgusuz е, «i» gibi duyulur. Duyduğunla yazılan farklı olabilir.",
  "иы": "и ince «i», ы kalın «ı» sesidir. Г, к, х, ж, ш, ч, щ harflerinden sonra ы değil и yazılır.",
  "шщ": "ш kalın «ş», щ ise ince ve uzun «şş» sesidir.",
  "ъь": "ь önceki harfi inceltir, ъ ise sadece ayırır ve çok az kelimede bulunur.",
  "еэ": "э «e», е ise «ye» sesidir. э çoğunlukla kelime başında olur.",
  "ий": "и ünlüdür, й ise kısa «y» sesidir ve ünlüden sonra gelir.",
  "ую": "ю, «yu» sesidir ya da önceki sessizi inceltir; у düz «u» sesidir.",
  "ая": "я, «ya» sesidir ya da önceki sessizi inceltir; а düz «a» sesidir.",
  "дт": "Kelime sonunda д, «t» gibi okunur ama д yazılır.",
  "гк": "Kelime sonunda г, «k» gibi okunur ama г yazılır.",
  "жш": "Kelime sonunda ve sert sessizden önce ж, «ş» gibi okunur ama ж yazılır.",
  "сц": "ц tek harfle «ts» sesidir, с ise «s»."
};
function diagnose(typed, right) {
  const t = norm(typed), r = norm(right);
  for (const p of PARADIGMS) {
    if (!p.some(([w]) => norm(w) === r)) continue;
    const labels = p.filter(([w]) => norm(w) === t).map(x => x[1]);
    if (labels.length) return `Kelime doğru ama biçimi farklı. Yazdığın: ${labels.join(" / ")}. Burada başka bir ek gerekiyor.`;
  }
  const out = [];
  let count = 0;
  for (let i = 0; i < r.length; i++) if (t[i] !== r[i]) {
    count++;
    const rule = PAIRS[[t[i], r[i]].sort().join("")];
    if (rule && !out.includes(rule)) out.push(rule);
  }
  if (out.length && count <= 2) return out.join(" ");
  const stem = Math.max(1, r.length - 2);
  if (r.length > 3 && t.slice(0, stem) === r.slice(0, stem)) return "Kelimenin kökü doğru, hata sonundaki ekte. Cinsiyetine ve haline bak.";
  return count > r.length / 2 ? "Burada başka bir kelime bekleniyor. Bir iki harf açmak yardımcı olabilir." : "Yeşil harfler doğru yerde. Sadece kırmızı olanları değiştir.";
}
// Tüyo cevabı içeriyorsa çözülmeden önce cevabın kelimelerini gizle
function maskTip(tip) {
  const hide = new Set(q.words.filter((w, i) => q.why[i] !== undefined).map(w => norm(w.text)));
  return tip.replace(/[а-яё́]+/gi, m => hide.has(norm(m.replace(/́/g, ""))) ? "…" : m).replace(/[:,]?\s*(…\s*)+\.?$/, ".");
}

// --- Ekranlar ---
const starText = n => `<span class="stars" aria-label="${n} yıldız"><b>${"★".repeat(n)}</b>${"★".repeat(3 - n)}</span>`;
function renderHome() {
  game = q = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  app.className = "";
  const d = due().length, waiting = Object.keys(save.review).length;
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  app.innerHTML = `
  <header class="top"><h1>Harf Harf Rusça</h1><div class="score">${save.points.toLocaleString("tr")} puan<small>${total} / ${UNITS.length * 9} yıldız</small></div></header>
  ${waiting ? `<section class="review"><div><b>${d ? `${d} tekrar hazır` : "Bugün tekrar yok"}</b><p>${d ? "Zorlandıkların geri geldi." : `${waiting} soru sonraki günler için sırada.`}</p></div>${d ? `<button class="btn" data-a="review">Tekrar et</button>` : ""}</section>` : ""}
  <main>${UNITS.map((u, ui) => `
    <section class="stop ${starsOf(ui, 2) ? "done" : ""}" style="--unit:${u.color}">
      <div class="stophead"><div><h2>${u.name}</h2><p class="sub"><span lang="ru">${u.ru}</span>, ${u.topic.toLocaleLowerCase("tr")}</p></div>
      <button class="rulebtn" data-a="rule" data-u="${ui}" aria-label="${u.name} kuralı">Kural</button></div>
      <div class="levels">${LEVELS.map((n, li) => {
        const open = isOpen(ui, li), s = starsOf(ui, li);
        return `<button class="lvl ${open && !s ? "next" : ""}" data-a="level" data-u="${ui}" data-l="${li}" ${open ? "" : "disabled"}>${n}${s ? starText(s) : `<span class="stars">${open ? "Başla" : "Kilitli"}</span>`}</button>`;
      }).join("")}</div>
    </section>`).join("")}</main>
  <button class="btn alt" data-a="share">Oyunu paylaş</button>`;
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
  <header class="bar"><button class="round" data-a="home" aria-label="Çık">✕</button>
    <div class="track" role="progressbar" aria-label="İlerleme" aria-valuenow="${game.i}" aria-valuemax="${game.list.length}"><i style="width:${(game.i + (q.done ? 1 : 0)) / game.list.length * 100}%"></i></div>
    <div class="score">${game.earned}${game.streak >= 3 ? `<small>seri ${game.streak}, x${game.streak >= 5 ? 2 : "1,5"}</small>` : ""}</div></header>
  <main class="q"><div class="qin">
    <p class="kind">${game.review ? "Tekrar: " : ""}${u.name}</p>
    <h1 class="tr">${item.tr}</h1>
    <div class="words" style="--s:${s}px">${q.words.map((w, wi) => `<div class="word">${w.parts.map(p => {
      if (typeof p === "string") return `<span class="punct">${p}</span>`;
      const c = q.cells[p];
      return `<button class="slot ${c.st} ${p === q.cur && !q.done ? "cur" : ""}" data-a="slot" data-i="${p}" aria-label="${p + 1}. harf ${c.val || "boş"}${c.st === "bad" ? ", yanlış" : ""}" ${q.done ? "disabled" : ""}>${c.val}</button>`;
    }).join("")}${q.why[wi] !== undefined && !q.done ? `<button class="why" data-a="why" data-w="${wi}" aria-label="Neden yanlış?"><i>?</i></button>` : ""}</div>`).join("")}</div>
    ${q.done ? "" : `<p class="msg ${q.msg ? "bad" : ""}">${q.msg || "Açmak istediğin kutuya dokunup harf alabilirsin."}</p>`}
  </div></main>
  ${q.done ? `<section class="result"><div class="head"><div><p class="pts">${q.pts ? `+${q.pts} puan${q.mult > 1 ? ` (seri x${String(q.mult).replace(".", ",")})` : ""}` : "Bu sefer puan yok"}</p><p class="ru" lang="ru">${stressed(item.ru)}</p></div><button class="round" data-a="speak" aria-label="Dinle">🔊</button></div>
    <p class="tip">${item.tip}</p><button class="btn" data-a="next">Devam</button></section>`
  : `<div class="tools"><button class="btn alt" data-a="reveal" ${locked(cur) ? "disabled" : ""}>Harf aç (−${POINT})</button><button class="btn" data-a="check" ${full ? "" : "disabled"}>Onayla</button></div>
    <div class="kb" lang="ru">${ROWS.map((r, i) => `<div>${[...r].map(k => `<button data-a="key" data-k="${k}">${k}</button>`).join("")}${i === 2 ? `<button class="del" data-a="del" aria-label="Sil">⌫</button>` : ""}</div>`).join("")}</div>`}`;
  if (scroll) $(".q").scrollTop = scroll;
}
function renderEnd() {
  app.className = "end";
  const g = game;
  app.innerHTML = `
  ${g.review ? `<h1>Tekrar bitti</h1>` : starText(g.stars)}
  <p class="big">${g.earned} puan</p>
  <p class="sub">${g.review ? "Temiz bildiklerin daha seyrek sorulacak." : g.stars ? (g.stars === 3 ? "Harika, neredeyse hatasız." : "Daha az harf açarak yıldızını artırabilirsin.") : "Sonraki bölümü açmak için en az bir yıldız gerekiyor. Bir daha dene."}</p>
  ${g.missed.length ? `<section class="missed"><b>Yarın tekrar sorulacaklar</b><ul>${g.missed.map(m => `<li><b lang="ru">${stressed(m.ru)}</b><br><span class="sub">${m.tr}</span></li>`).join("")}</ul></section>` : ""}
  ${g.review ? "" : `<button class="btn ${g.stars ? "alt" : ""}" data-a="level" data-u="${g.ui}" data-l="${g.li}">Yeniden oyna</button>`}
  <button class="btn ${!g.review && !g.stars ? "alt" : ""}" data-a="home">Hatta dön</button>`;
  scrollTo(0, 0);
}
let sheetOk = null;
function openSheet(title, body, btn, ok) {
  sheetOk = ok;
  sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${body}<button class="btn" data-a="sheetok">${btn}</button></div>`;
  sheet.hidden = false;
  sheet.querySelector(".btn").focus({ preventScroll: true });
}
function closeSheet(run) { sheet.hidden = true; const f = sheetOk; sheetOk = null; if (run && f) f(); }

const actions = {
  home: renderHome,
  level(d) {
    const ui = +d.u, li = +d.l, u = UNITS[ui];
    const go = () => start(ALL.filter(x => x.ui === ui && x.li === li), { ui, li });
    if (!li && !starsOf(ui, 0)) openSheet(u.name, `<p>${u.rule}</p>`, "Başla", go); else go();
  },
  rule(d) { const u = UNITS[+d.u]; openSheet(u.name, `<p>${u.rule}</p>`, "Anladım"); },
  review() { start(due().slice(0, 12), { review: true }); },
  slot(d) { if (!locked(q.cells[+d.i])) { q.cur = +d.i; renderPlay(); } },
  key: d => type(d.k), del: erase, reveal, check, next, speak,
  why(d) {
    const w = q.words[+d.w];
    const text = diagnose(q.why[+d.w], w.text);
    openSheet("Neden yanlış?", `<p class="diag">«<span lang="ru">${q.why[+d.w]}</span>»: ${text}</p><p>${maskTip(q.item.tip)}</p>`, "Tekrar deneyeyim");
  },
  async share() {
    const data = { title: "Harf Harf Rusça", text: "Rusçayı harf harf yazarak çalışıyorum, sen de dene:", url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); openSheet("Bağlantı kopyalandı", "<p>İstediğin kişiye yapıştırıp gönderebilirsin.</p>", "Tamam"); }
    } catch (e) { if (e.name !== "AbortError") openSheet("Paylaşılamadı", "<p>Tarayıcının adres çubuğundaki bağlantıyı kopyalayabilirsin.</p>", "Tamam"); }
  },
  sheetok: () => closeSheet(true)
};
document.addEventListener("click", e => {
  if (e.target === sheet) return closeSheet(false);
  const b = e.target.closest("[data-a]");
  if (b && !b.disabled) actions[b.dataset.a](b.dataset);
});
document.addEventListener("keydown", e => {
  if (!sheet.hidden) { if (e.key === "Escape") closeSheet(false); return; }
  if (!q || !game || !app.classList.contains("play") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === "Enter") { if (document.activeElement.tagName === "BUTTON") return; e.preventDefault(); q.done ? next() : check(); }
  else if (q.done) return;
  else if (k === "Backspace") { e.preventDefault(); erase(); }
  else if (k === "ArrowLeft" || k === "ArrowRight") { const n = move(q.cur, k === "ArrowLeft" ? -1 : 1); if (n >= 0) { q.cur = n; renderPlay(); } }
  else if (k.length === 1 && isLetter(k)) type(k.toLowerCase());
});
addEventListener("resize", () => { if (app.classList.contains("play")) renderPlay(); });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
renderHome();
