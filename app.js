const MODELS = [
  { id: "cedar", en: "Cedar", th: "เหลืองซีดาร์", body: "#E3A920", bg: "#F2E8D0" },
  { id: "forest", en: "Forest", th: "เขียวป่าสน", body: "#2F5D46", bg: "#DFE6DA" },
  { id: "vermilion", en: "Vermilion", th: "แดงชาด", body: "#C4432C", bg: "#F2E0D6" },
  { id: "ink", en: "Ink", th: "น้ำเงินหมึก", body: "#22305A", bg: "#DEE2EA" },
  { id: "sumi", en: "Sumi", th: "ดำด้าน", body: "#26241F", bg: "#E6E2DA" },
  { id: "sakura", en: "Sakura", th: "ชมพูซากุระ", body: "#E4A1A8", bg: "#F6E8E5" },
];

const GRADES = [
  { id: "2H", tip: "#8E8E8E", width: 1.4, note: "2H เส้นบางและจาง เหมาะกับร่างโครงก่อนลงเส้นจริง" },
  { id: "HB", tip: "#4E4E4E", width: 2.4, note: "HB เข้มกลาง ใช้ได้ทั้งเขียนและร่าง" },
  { id: "2B", tip: "#363636", width: 3.2, note: "2B นุ่มขึ้น ข้อสอบฝนคำตอบชอบตัวนี้" },
  { id: "4B", tip: "#242424", width: 4.2, note: "4B เข้มและนุ่ม ลงเงาได้ในไม่กี่ครั้ง" },
  { id: "6B", tip: "#141414", width: 5.4, note: "6B เข้มที่สุด สำหรับงานแรเงาเต็มหน้า" },
];

const PACKS = [
  { id: 1, label: "1 แท่ง", unit: "/ แท่ง", price: 45 },
  { id: 12, label: "กล่อง 12", unit: "/ กล่อง", price: 490 },
  { id: 24, label: "กล่อง 24", unit: "/ กล่อง", price: 920 },
];

const state = { model: 0, grade: 1, pack: 0, cart: [], busy: false };
const $ = (s) => document.querySelector(s);
const baht = (n) => "฿" + n.toLocaleString("th-TH");
const hasGsap = typeof window.gsap !== "undefined";
let reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mix(hex, target, amount) {
  const a = hex.match(/\w\w/g).map((h) => parseInt(h, 16));
  const t = target === "white" ? 255 : 0;
  return "#" + a.map((v) => Math.round(v + (t - v) * amount).toString(16).padStart(2, "0")).join("");
}

const el = {
  root: document.documentElement,
  bigword: $("#bigword"),
  idx: $("#idx"),
  modelTh: $("#modelTh"),
  gradeLabel: $("#gradeLabel"),
  stamp: $("#stamp"),
  tip: $("#tip"),
  wrap: $("#pencilWrap"),
  pencil: $("#pencil"),
  stage: $("#stage"),
  shavings: $("#shavings"),
  price: $("#price"),
  priceUnit: $("#priceUnit"),
  sample: $("#sampleStroke"),
  sampleCap: $("#sampleCap"),
  cartBtn: $("#cartBtn"),
  cartCount: $("#cartCount"),
  drawer: $("#drawer"),
  lines: $("#lines"),
  empty: $("#empty"),
  total: $("#total"),
  checkout: $("#checkout"),
  toast: $("#toast"),
};

/* ---------- radio groups (roving tabindex + arrow keys) ---------- */
function buildGroup(container, items, render, current, onPick) {
  container.innerHTML = "";
  items.forEach((item, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "radio");
    render(b, item);
    b.addEventListener("click", () => onPick(i));
    container.appendChild(b);
  });
  container.addEventListener("keydown", (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const btns = [...container.children];
    const now = btns.findIndex((b) => b.getAttribute("aria-checked") === "true");
    const next = (now + keys[e.key] + btns.length) % btns.length;
    onPick(next);
    (btns.find((b) => b.getAttribute("aria-checked") === "true") || btns[next]).focus();
  });
  markGroup(container, current);
}

function markGroup(container, active) {
  [...container.children].forEach((b, i) => {
    b.setAttribute("aria-checked", String(i === active));
    b.tabIndex = i === active ? 0 : -1;
  });
}

const swatches = $("#swatches");
const gradesEl = $("#grades");
const packsEl = $("#packs");

buildGroup(swatches, MODELS, (b, m) => {
  b.className = "swatch";
  b.style.setProperty("--c", m.body);
  b.innerHTML = `<i></i><span>${m.th}</span>`;
}, state.model, (i) => selectModel(i));

buildGroup(gradesEl, GRADES, (b, g) => { b.textContent = g.id; }, state.grade, (i) => selectGrade(i));
buildGroup(packsEl, PACKS, (b, p) => { b.textContent = p.label; }, state.pack, (i) => selectPack(i));

/* ---------- painting ---------- */
function paintPencil(m) {
  $(".f-light").setAttribute("fill", mix(m.body, "white", 0.22));
  $(".f-base").setAttribute("fill", m.body);
  $(".f-dark").setAttribute("fill", mix(m.body, "black", 0.22));
  $(".lacquer-edge").setAttribute("fill", mix(m.body, "black", 0.08));
  el.stamp.setAttribute("fill", m.id === "sakura" || m.id === "cedar" ? "#5A4214" : "#E8D39A");
  el.stamp.textContent = `GRAIN · ${m.en.toUpperCase()} · ${GRADES[state.grade].id}`;
}

function setWord(text) {
  el.bigword.innerHTML = [...text].map((c) => `<span class="ch">${c}</span>`).join("");
  return el.bigword.querySelectorAll(".ch");
}

function setPrice() {
  const p = PACKS[state.pack];
  el.price.textContent = baht(p.price);
  el.priceUnit.textContent = p.unit;
}

function drawSample() {
  const g = GRADES[state.grade];
  el.sample.style.stroke = g.tip;
  el.sample.style.strokeWidth = g.width;
  el.sampleCap.textContent = g.note;
  if (!hasGsap || reduce) return;
  const len = el.sample.getTotalLength();
  gsap.fromTo(el.sample,
    { strokeDasharray: len, strokeDashoffset: len },
    { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", overwrite: true });
}

/* ---------- selection ---------- */
function selectModel(i) {
  if (i === state.model || state.busy) { markGroup(swatches, state.model); return; }
  const dir = i > state.model ? 1 : -1;
  state.model = i;
  markGroup(swatches, i);
  const m = MODELS[i];
  el.idx.textContent = String(i + 1).padStart(2, "0");
  el.modelTh.textContent = m.th;

  if (!hasGsap || reduce) {
    el.root.style.setProperty("--bg", m.bg);
    el.root.style.setProperty("--body", m.body);
    paintPencil(m);
    setWord(m.en);
    return;
  }

  state.busy = true;
  const tl = gsap.timeline({ onComplete: () => { state.busy = false; } });
  tl.to(el.root, { "--bg": m.bg, "--body": m.body, duration: 0.8, ease: "power2.inOut" }, 0)
    .to(el.bigword.querySelectorAll(".ch"), { yPercent: -110 * dir, opacity: 0, duration: 0.35, ease: "power2.in", stagger: 0.025 }, 0)
    .to(el.wrap, { xPercent: 70 * dir, rotation: 10 * dir, opacity: 0, duration: 0.38, ease: "power2.in" }, 0)
    .add(() => {
      paintPencil(m);
      const chars = setWord(m.en);
      gsap.fromTo(chars, { yPercent: 110 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.035 });
    })
    .fromTo(el.wrap,
      { xPercent: -70 * dir, rotation: -10 * dir, opacity: 0 },
      { xPercent: 0, rotation: 0, opacity: 1, duration: 0.9, ease: "back.out(1.15)" })
    .add(burstShavings, "-=0.45");
}

function selectGrade(i) {
  state.grade = i;
  markGroup(gradesEl, i);
  const g = GRADES[i];
  el.gradeLabel.textContent = g.id;
  el.tip.style.fill = g.tip;
  el.root.style.setProperty("--graphite", g.tip);
  el.stamp.textContent = `GRAIN · ${MODELS[state.model].en.toUpperCase()} · ${g.id}`;
  drawSample();
  if (hasGsap && !reduce) {
    gsap.fromTo(el.tip, { scale: 0.7, svgOrigin: "922 60" }, { scale: 1, duration: 0.5, ease: "back.out(2)" });
  }
}

function selectPack(i) {
  state.pack = i;
  markGroup(packsEl, i);
  setPrice();
  if (hasGsap && !reduce) gsap.fromTo(el.price, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "expo.out" });
}

/* ---------- shavings ---------- */
function burstShavings() {
  const t = el.tip.getBoundingClientRect();
  const s = el.stage.getBoundingClientRect();
  const x0 = t.right - s.left - 12;
  const y0 = t.top - s.top + t.height * 0.35;
  for (let n = 0; n < 7; n++) {
    const d = document.createElement("span");
    d.className = "shaving";
    d.style.left = x0 + "px";
    d.style.top = y0 + "px";
    el.shavings.appendChild(d);
    gsap.fromTo(d,
      { scale: gsap.utils.random(0.6, 1.1), rotation: gsap.utils.random(0, 360), opacity: 1 },
      {
        x: gsap.utils.random(-90, 30),
        y: gsap.utils.random(70, 150),
        rotation: "+=" + gsap.utils.random(-240, 240),
        opacity: 0,
        duration: gsap.utils.random(0.9, 1.4),
        ease: "power1.in",
        onComplete: () => d.remove(),
      });
  }
}

/* ---------- cart ---------- */
function addToCart() {
  const m = MODELS[state.model], g = GRADES[state.grade], p = PACKS[state.pack];
  const key = `${m.id}-${g.id}-${p.id}`;
  const found = state.cart.find((l) => l.key === key);
  if (found) found.qty += 1;
  else state.cart.push({ key, model: m, grade: g, pack: p, qty: 1 });
  flyToCart(m.body);
  renderCart();
  toast(`ใส่ ${m.th} ${g.id} (${p.label}) แล้ว`);
}

function renderCart() {
  const count = state.cart.reduce((a, l) => a + l.qty, 0);
  const sum = state.cart.reduce((a, l) => a + l.qty * l.pack.price, 0);
  el.cartCount.textContent = count;
  el.total.textContent = baht(sum);
  el.checkout.disabled = count === 0;
  el.empty.hidden = count > 0;
  el.lines.innerHTML = state.cart.map((l) => `
    <li class="line" style="--c:${l.model.body}">
      <i></i>
      <p>${l.model.th} · ${l.grade.id}<small>${l.pack.label} × ${l.qty}</small></p>
      <strong>${baht(l.qty * l.pack.price)}</strong>
      <button class="rm" data-key="${l.key}">เอาออก</button>
    </li>`).join("");
}

el.lines.addEventListener("click", (e) => {
  const key = e.target.dataset && e.target.dataset.key;
  if (!key) return;
  state.cart = state.cart.filter((l) => l.key !== key);
  renderCart();
});

function flyToCart(color) {
  if (!hasGsap || reduce) return;
  const a = $("#addBtn").getBoundingClientRect();
  const b = el.cartCount.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.className = "fly";
  dot.style.background = color;
  dot.style.left = a.left + a.width / 2 - 8 + "px";
  dot.style.top = a.top + a.height / 2 - 8 + "px";
  document.body.appendChild(dot);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => dot.remove() })
    .to(dot, { x: dx, duration: 0.7, ease: "power1.inOut" }, 0)
    .to(dot, { y: dy, duration: 0.7, ease: "back.in(1.6)" }, 0)
    .to(dot, { scale: 0.4, duration: 0.7, ease: "power2.in" }, 0)
    .fromTo(el.cartCount, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
}

let toastTimer;
function toast(msg) {
  el.toast.textContent = msg;
  if (!hasGsap) return;
  clearTimeout(toastTimer);
  gsap.to(el.toast, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", startAt: { y: 12 } });
  toastTimer = setTimeout(() => gsap.to(el.toast, { opacity: 0, y: 8, duration: 0.3, ease: "power2.in" }), 2200);
}

/* ---------- drawer ---------- */
let lastFocus;
function openDrawer() {
  lastFocus = document.activeElement;
  el.drawer.classList.add("open");
  el.drawer.setAttribute("aria-hidden", "false");
  if (hasGsap) {
    gsap.to(".drawer-scrim", { opacity: 1, duration: 0.3 });
    gsap.to(".drawer-panel", { xPercent: 0, duration: reduce ? 0 : 0.55, ease: "expo.out" });
  }
  el.drawer.querySelector(".close").focus();
}
function closeDrawer() {
  const done = () => { el.drawer.classList.remove("open"); el.drawer.setAttribute("aria-hidden", "true"); lastFocus && lastFocus.focus(); };
  if (!hasGsap) return done();
  gsap.to(".drawer-scrim", { opacity: 0, duration: 0.25 });
  gsap.to(".drawer-panel", { xPercent: 100, duration: reduce ? 0 : 0.35, ease: "power2.in", onComplete: done });
}
el.cartBtn.addEventListener("click", openDrawer);
el.drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDrawer(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && el.drawer.classList.contains("open")) closeDrawer(); });
el.checkout.addEventListener("click", () => toast("หน้านี้เป็นตัวอย่าง ยังไม่ได้ต่อระบบชำระเงิน"));
$("#addBtn").addEventListener("click", addToCart);

/* ---------- boot ---------- */
paintPencil(MODELS[0]);
const firstChars = setWord(MODELS[0].en);
setPrice();
selectGrade(state.grade);
renderCart();
if (!hasGsap) el.drawer.querySelector(".drawer-panel").style.transform = "none";

if (hasGsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.set(".drawer-panel", { x: 0, xPercent: 100 });
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => { reduce = true; return () => { reduce = false; }; });

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
    intro
      .from(firstChars, { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.05 })
      .from(el.wrap, { xPercent: -80, rotation: -14, opacity: 0, duration: 1.2, ease: "back.out(1.1)" }, 0.15)
      .from(".intro > *", { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.3)
      .from(".buy > *", { y: 24, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.4)
      .from(".swatch", { y: 16, opacity: 0, duration: 0.6, stagger: 0.05 }, 0.6)
      .add(burstShavings, 0.9);

    gsap.to(el.pencil, { y: -10, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".shadow", { scaleX: 0.9, opacity: 0.7, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });

    gsap.to(el.bigword, {
      yPercent: -18, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });

    gsap.from(".craft h2", {
      y: 40, opacity: 0, duration: 1, ease: "expo.out",
      scrollTrigger: { trigger: ".craft", start: "top 75%" },
    });
    gsap.from(".parts li", {
      y: 48, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.12,
      scrollTrigger: { trigger: ".parts", start: "top 80%" },
    });
  });
}
