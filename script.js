/* ==========================================================================
   Birthday Golf Site — linear chapter flow, no persistence
   ========================================================================== */
const CHAPTER_ORDER = ["password", "cake", "swing", "birthday", "quiz", "sokoban", "bottle", "gallery"];

const CAT_FACE =
  '<svg viewBox="0 0 40 40" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 16 L7 5 L16 11"/><path d="M31 16 L33 5 L24 11"/>' +
      '<path d="M6 21 q0 -10 14 -10 t14 10 q0 9 -14 9 t-14 -9Z"/>' +
      '<path d="M15 20 h.01M25 20 h.01"/><path d="M20 23 v2M17 27 q3 3 6 0"/>' +
      '<path d="M6 22 L1 20M6 26 L2 27M34 22 L39 20M34 26 L38 27"/>' +
    '</g>' +
  '</svg>';

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Falls 24 confetti slips over the viewport; no-op under reduced motion. */
function burstConfetti() {
  if (prefersReducedMotion()) return;

  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");

  const colors = ["#f2c14e", "#ef9aa8", "#4f7d4a", "#cfe8a9", "#2f5d3a"];

  for (let i = 0; i < 24; i += 1) {
    const slip = document.createElement("span");
    slip.className = "confetti";
    slip.style.left = `${Math.random() * 100}%`;
    slip.style.background = colors[i % colors.length];
    slip.style.animationDelay = `${Math.random() * 320}ms`;
    slip.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.append(slip);
  }

  document.body.append(layer);
  window.setTimeout(() => layer.remove(), 1600);
}

/** Shows one chapter as a full slide, hides the rest and focuses its heading. */
function unlockChapter(id) {
  if (!CHAPTER_ORDER.includes(id)) return;

  for (const chapterId of CHAPTER_ORDER) {
    if (chapterId !== id) document.getElementById(chapterId).hidden = true;
  }

  const section = document.getElementById(id);
  section.hidden = false;
  document.getElementById("app").scrollTop = 0;
  section.classList.remove("chapter--enter");
  // Force the entrance animation to restart when a chapter is shown again.
  void section.offsetWidth;
  section.classList.add("chapter--enter");

  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    section.querySelector("h2")?.focus({ preventScroll: true });
  });
}

function shake(node) {
  node.classList.remove("shake");
  void node.offsetWidth;
  node.classList.add("shake");
  window.setTimeout(() => node.classList.remove("shake"), 400);
}

/* ==========================================================================
   1. Password
   ========================================================================== */
function initPassword() {
  const card = document.getElementById("gate-card");
  const form = document.getElementById("password-form");
  const input = document.getElementById("password-input");
  const status = document.getElementById("password-status");

  input.focus();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = input.value.trim().toLowerCase();

    if (answer === "jungle") {
      status.classList.remove("is-error");
      status.textContent = "The door is open. Welcome, Pizzakeju.";
      input.disabled = true;
      form.querySelector("button").disabled = true;
      burstConfetti();
      unlockChapter("cake");
      return;
    }

    status.classList.add("is-error");
    status.textContent = "Hmm, that's not it. Try again.";
    shake(card);
    input.select();
  });
}

/* ==========================================================================
   2. Cake — candle-blowing mechanic ported from happycake.html
   ========================================================================== */
function initCake() {
  const cake = document.getElementById("cake-photo");
  if (!cake) return;

  const status = document.getElementById("cake-status");
  const relightBtn = document.getElementById("cake-relight");
  const nextBtn = document.getElementById("cake-next");

  const W = 1241;
  const H = 1268;
  const CANDLES = [
    { x: 500, y: 388, c: "#ff8fb1" },
    { x: 640, y: 468, c: "#ffd23f" },
    { x: 820, y: 452, c: "#b388ff" },
  ];

  const FLAME =
    '<svg class="cake-flame" viewBox="0 0 20 34" aria-hidden="true">' +
      '<path d="M10 0C12 8 20 14 20 23A10 10 0 0 1 0 23C0 14 8 8 10 0Z" fill="url(#cake-flame)"/>' +
      '<path d="M10 14C11.5 18 15 20 15 25A5 5 0 0 1 5 25C5 20 8.5 18 10 14Z" fill="#fffbe0"/>' +
    '</svg>';

  const candles = [];
  let celebrated = false;

  CANDLES.forEach((data, index) => {
    const candle = document.createElement("button");
    candle.type = "button";
    candle.className = "cake-candle";
    candle.setAttribute("aria-label", `Candle ${index + 1} is lit. Click to blow it out.`);
    candle.style.left = `${(data.x / W) * 100}%`;
    candle.style.top = `${(data.y / H) * 100}%`;
    candle.style.setProperty("--c", data.c);
    candle.style.setProperty("--d", `${index * 0.17}s`);
    candle.innerHTML =
      '<span class="cake-stick"></span><span class="cake-wick"></span>' +
      '<span class="cake-halo"></span>' + FLAME +
      '<span class="cake-smoke"><i></i><i></i><i></i></span>';
    candle.addEventListener("click", (event) => {
      event.stopPropagation();
      blow(index);
    });
    cake.append(candle);
    candles.push(candle);
  });

  cake.addEventListener("click", blowAll);
  relightBtn.addEventListener("click", relight);
  nextBtn.addEventListener("click", () => unlockChapter("swing"));

  function litCount() {
    return candles.filter((candle) => !candle.classList.contains("out")).length;
  }

  function blow(index) {
    const candle = candles[index];
    if (candle.classList.contains("out")) return;
    candle.classList.add("out");
    candle.setAttribute("aria-label", `Candle ${index + 1} is out.`);
    update();
  }

  function blowAll() {
    candles.forEach((candle, index) => {
      window.setTimeout(() => blow(index), index * 140);
    });
  }

  function relight() {
    candles.forEach((candle, index) => {
      candle.classList.remove("out");
      candle.setAttribute("aria-label", `Candle ${index + 1} is lit. Click to blow it out.`);
      const flame = candle.querySelector(".cake-flame");
      flame.style.animation = "none";
      void flame.getBoundingClientRect();
      flame.style.animation = "";
    });
    update();
  }

  function update() {
    const left = litCount();
    const any = left < candles.length;

    relightBtn.hidden = !any;

    if (left === 0) {
      status.textContent = "Alhamdulillah! Happy birthday. May every wish come true.";
      if (!celebrated) {
        celebrated = true;
        nextBtn.hidden = false;
        burstConfetti();
      }
      return;
    }

    nextBtn.hidden = !celebrated;
    status.textContent = any
      ? `${left} candle${left === 1 ? "" : "s"} still lit — blow again.`
      : "Click a candle to blow it out.";
  }

  update();
}

/* ==========================================================================
   3. Swing — full golf scene ported from golf.html
   ========================================================================== */
function initGolf() {
  const root = document.getElementById("golf");
  if (!root) return;

  const $ = (id) => root.querySelector("#" + id);
  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = prefersReducedMotion();

  /* ---------- Util ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - (1 - t) * (1 - t);
  const add = (p, q) => ({ x: p.x + q.x, y: p.y + q.y });
  const rot = (p, deg) => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
  };
  const f = (n) => n.toFixed(1);
  const P = (p) => f(p.x) + " " + f(p.y);
  const attr = (el, k, v) => el.setAttribute(k, v);

  /* ---------- Elemen ---------- */
  const el = {
    stage: $("stage"), scene: $("scene"),
    torso: $("torso"), neck: $("neck"), head: $("head"), cap: $("cap"),
    armL: $("armL"), armR: $("armR"), hands: $("hands"), club: $("club"),
    legL: $("legL"), legR: $("legR"), shoeL: $("shoeL"), shoeR: $("shoeR"),
    ball: $("ball"), ballShadow: $("ballShadow"), ring: $("ring"),
    trail: $("trail"), swoosh: $("swoosh"), confetti: $("confetti"), flag: $("flag"),
    live: $("live"),
    continueBtn: $("continueBtn"),
  };

  /* ---------- Pohon latar (acak tapi selalu sama) ---------- */
  (() => {
    const g = $("trees");
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = -20; x < 1230; x += 22 + rnd() * 30) {
      const h = 26 + rnd() * 40;
      const w = h * 0.46;
      const p = document.createElementNS(NS, "path");
      attr(p, "d", `M${f(x - w / 2)} 478L${f(x)} ${f(478 - h)}L${f(x + w / 2)} 478Z`);
      g.appendChild(p);
    }
  })();

  /* ---------- Pose golfer ----------
     a = sudut ayunan (derajat). 0 = tongkat lurus ke bawah (saat impact),
     positif = backswing, negatif = follow-through. */
  const GROUND = 470;
  const HIP0 = { x: 306, y: 336 };
  const FOOT_L = { x: 268, y: GROUND };
  const FOOT_R = { x: 366, y: GROUND };

  function pose(a) {
    const t = -0.05 * a;                                     // badan sedikit memutar
    const hip = { x: HIP0.x - a * 0.06, y: HIP0.y };         // geser berat badan
    const piv = add(hip, rot({ x: 14, y: -90 }, t));         // titik pusat bahu
    const shL = add(piv, rot({ x: -26, y: 0 }, t));
    const shR = add(piv, rot({ x: 26, y: 0 }, t));
    const hL = { x: hip.x - 18, y: hip.y };
    const hR = { x: hip.x + 18, y: hip.y };
    const hands = add(piv, rot({ x: 0, y: 80 }, a));         // lengan
    const clubAngle = a * 1.28;                              // wrist hinge
    const tip = add(hands, rot({ x: 0, y: 144 }, clubAngle));
    const headC = add(hip, rot({ x: 16, y: -136 }, t));

    const lean = clamp(-a / 140);
    const kneeL = { x: (hL.x + FOOT_L.x) / 2 - 8 - lean * 5, y: 405 };
    const kneeR = { x: (hR.x + FOOT_R.x) / 2 + 8 * (1 - lean * 0.7), y: 405 };

    attr(el.torso, "d", `M${P(shL)}L${P(shR)}L${P(hR)}L${P(hL)}Z`);
    attr(el.neck, "d", `M${P(piv)}L${P(headC)}`);
    attr(el.head, "cx", f(headC.x));
    attr(el.head, "cy", f(headC.y));
    attr(el.cap, "transform", `translate(${P(headC)}) rotate(${f(t)})`);
    attr(el.armL, "d", `M${P(shL)}L${P(hands)}`);
    attr(el.armR, "d", `M${P(shR)}L${P(hands)}`);
    attr(el.hands, "cx", f(hands.x));
    attr(el.hands, "cy", f(hands.y));
    attr(el.club, "transform", `translate(${P(hands)}) rotate(${f(clubAngle)})`);
    attr(el.legL, "d", `M${P(hL)}L${P(kneeL)}L${P(FOOT_L)}`);
    attr(el.legR, "d", `M${P(hR)}L${P(kneeR)}L${P(FOOT_R)}`);
    attr(el.shoeL, "cx", FOOT_L.x - 5);
    attr(el.shoeL, "cy", GROUND - 4);
    attr(el.shoeR, "cx", FOOT_R.x + 5);
    attr(el.shoeR, "cy", GROUND - 4);
    return tip;
  }

  /* ---------- Lintasan bola ----------
     Beberapa segmen berurutan: terbang -> pantul -> pantul -> gelinding -> jatuh ke cup.
     Semuanya sudah dihitung agar SELALU masuk lubang. */
  const BALL0 = { x: 334, y: 458.5 };
  const SEGS = [
    { d: 1650, fn: (u) => ({ x: lerp(334, 1000, u), y: lerp(458.5, 462, u) - 1200 * u * (1 - u) }) },
    { d: 380, fn: (u) => ({ x: lerp(1000, 1036, u), y: 462 - 168 * u * (1 - u) }) },
    { d: 260, fn: (u) => ({ x: lerp(1036, 1056, u), y: 462 - 64 * u * (1 - u) }) },
    { d: 360, fn: (u) => ({ x: lerp(1056, 1070, easeOut(u)), y: 462 }) },
    { d: 340, fn: (u) => ({ x: lerp(1070, 1080, easeOut(u)), y: 462 + 46 * u * u }) },
    { d: 200, fn: (u) => ({ x: 1080, y: 508 - 28 * u * (1 - u) }) },
  ];
  const LAST_AIR_SEG = 3;

  function ballAt(ms) {
    let t = ms;
    for (let i = 0; i < SEGS.length; i += 1) {
      const s = SEGS[i];
      if (t <= s.d) return Object.assign({ seg: i }, s.fn(clamp(t / s.d)));
      t -= s.d;
    }
    return Object.assign({ seg: SEGS.length - 1, end: true }, SEGS[SEGS.length - 1].fn(1));
  }

  function setBall(b) {
    attr(el.ball, "cx", f(b.x));
    attr(el.ball, "cy", f(b.y));
    const height = Math.max(0, 462 - b.y);
    const inCup = b.x > 1064;
    attr(el.ballShadow, "cx", f(b.x));
    attr(el.ballShadow, "rx", f(9 * (1 - 0.45 * clamp(height / 300))));
    el.ballShadow.style.opacity = inCup ? 0 : 1 - clamp(height / 320) * 0.7;
  }

  /* ---------- Efek ---------- */
  function dust() {
    if (reduceMotion) return;
    const colors = ["#cfe8b6", "#f6efe2", "#a9d68d"];
    for (let i = 0; i < 9; i += 1) {
      const c = document.createElementNS(NS, "circle");
      attr(c, "cx", 330);
      attr(c, "cy", 467);
      attr(c, "r", 2 + Math.random() * 3);
      attr(c, "fill", colors[i % colors.length]);
      el.confetti.appendChild(c);
      const dx = (Math.random() * 1.6 - 0.2) * 60;
      const up = 8 + Math.random() * 34;
      const anim = c.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: `translate(${dx}px,${-up}px)`, opacity: 0 },
        ],
        { duration: 450 + Math.random() * 350, easing: "ease-out", fill: "forwards" }
      );
      anim.onfinish = () => c.remove();
    }
  }

  function confettiBurst() {
    if (reduceMotion) return;
    const colors = ["#ffb703", "#f3f6fa", "#86d878", "#6ec6ff", "#f7d6a1"];
    for (let i = 0; i < 36; i += 1) {
      const r = document.createElementNS(NS, "rect");
      const w = 4 + Math.random() * 5;
      const h = 7 + Math.random() * 7;
      attr(r, "x", 1080 - w / 2);
      attr(r, "y", 466);
      attr(r, "width", w);
      attr(r, "height", h);
      attr(r, "rx", 1);
      attr(r, "fill", colors[i % colors.length]);
      r.style.transformBox = "fill-box";
      r.style.transformOrigin = "center";
      el.confetti.appendChild(r);
      const dx = (Math.random() - 0.5) * 360;
      const up = 120 + Math.random() * 200;
      const fall = Math.random() * 10;
      const spin = (Math.random() - 0.5) * 900;
      const anim = r.animate(
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1, offset: 0 },
          { transform: `translate(${dx * 0.55}px,${-up}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
          { transform: `translate(${dx}px,${fall}px) rotate(${spin}deg)`, opacity: 0, offset: 1 },
        ],
        { duration: 1400 + Math.random() * 700, easing: "ease-out", fill: "forwards", delay: Math.random() * 120 }
      );
      anim.onfinish = () => r.remove();
    }
  }

  /* ---------- State & timeline ---------- */
  const TL = { back: 950, hold: 240, down: 780, idle: 1.5, top: 150, end: -138, launch: 0.8 };
  let state = "idle";           // idle | swinging | done
  let raf = 0;
  const trailPts = [];

  function reset() {
    cancelAnimationFrame(raf);
    state = "idle";
    trailPts.length = 0;
    attr(el.trail, "points", "");
    el.trail.style.opacity = 0.75;
    attr(el.swoosh, "points", "");
    el.swoosh.style.opacity = 0.55;
    el.confetti.replaceChildren();
    pose(TL.idle);
    setBall(BALL0);
    applyCamera(BALL0.x);
    el.ring.style.display = "";
    el.flag.classList.remove("cheer");
    el.continueBtn.hidden = true;
    el.stage.classList.add("is-idle");
    el.live.textContent = "";
  }

  function holed() {
    state = "done";
    el.flag.classList.add("cheer");
    el.live.textContent = "The ball is in the hole.";
    el.trail.style.opacity = 0.3;
    confettiBurst();
    el.continueBtn.hidden = false;
    el.continueBtn.focus({ preventScroll: true });
  }

  function swing() {
    if (state !== "idle") return;
    state = "swinging";
    el.stage.classList.remove("is-idle");
    el.ring.style.display = "none";

    const T1 = TL.back;
    const T2 = T1 + TL.hold;
    const T3 = T2 + TL.down;
    let t0 = null;
    let launchAt = null;
    let finished = false;
    const swooshPts = [];

    const tick = (now) => {
      if (t0 === null) t0 = now;
      const t = now - t0;

      let a;
      if (t < T1) a = lerp(TL.idle, TL.top, easeInOutQuad(t / T1));
      else if (t < T2) a = TL.top + Math.sin(((t - T1) / TL.hold) * Math.PI) * 2.5;
      else if (t < T3) a = lerp(TL.top, TL.end, easeInOutCubic((t - T2) / TL.down));
      else a = TL.end;

      const tip = pose(a);

      // jejak ayunan (hanya saat downswing)
      if (!reduceMotion) {
        if (t >= T2 && a > -95) {
          swooshPts.push(tip);
          if (swooshPts.length > 16) swooshPts.shift();
          attr(el.swoosh, "points", swooshPts.map((p) => f(p.x) + "," + f(p.y)).join(" "));
          el.swoosh.style.opacity = 0.55;
        } else if (t >= T2) {
          el.swoosh.style.opacity = 0;
        }
      }

      // impact -> bola meluncur
      if (launchAt === null && t >= T2 && a <= TL.launch) {
        launchAt = now;
        dust();
      }

      if (launchAt !== null) {
        const b = ballAt(now - launchAt);
        setBall(b);
        applyCamera(b.x);
        if (b.seg <= LAST_AIR_SEG) {
          trailPts.push(f(b.x) + "," + f(b.y));
          attr(el.trail, "points", trailPts.join(" "));
        }
        if (b.end && !finished) {
          finished = true;
          holed();
        }
      }

      if (!finished) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- Event ---------- */
  root.addEventListener("click", swing);

  el.stage.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    swing();
  });

  el.continueBtn.addEventListener("click", () => {
    root.dispatchEvent(new CustomEvent("golf:continue", { bubbles: true }));
    unlockChapter("birthday");
  });

  // Parallax tipis mengikuti pointer
  if (!reduceMotion) {
    el.stage.addEventListener("pointermove", (e) => {
      const r = el.stage.getBoundingClientRect();
      el.scene.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    });
    el.stage.addEventListener("pointerleave", () => el.scene.style.setProperty("--mx", 0));
  }

  /* ---------- Kamera scene ----------
     Lebar: crop vertikal. Sedang: scene utuh. Sempit: kamera ikut bola. */
  const VB_W = 1200;
  const VB_H = 600;
  const FULL_SCENE_RATIO = 1.4;
  let viewW = VB_W;
  let viewH = VB_H;
  let viewY = 0;

  function applyCamera(focusX) {
    const x = viewW < VB_W ? clamp(focusX - viewW / 2, 0, VB_W - viewW) : 0;
    attr(el.scene, "viewBox", `${f(x)} ${f(viewY)} ${f(viewW)} ${f(viewH)}`);
  }

  function fitScene() {
    const ratio = el.stage.clientWidth / el.stage.clientHeight;
    if (!Number.isFinite(ratio) || ratio <= 0) return;

    if (ratio >= VB_W / VB_H) {
      viewW = VB_W;
      viewH = VB_W / ratio;
      viewY = (VB_H - viewH) / 2;
    } else if (ratio >= FULL_SCENE_RATIO) {
      viewW = VB_W;
      viewH = VB_H;
      viewY = 0;
    } else {
      viewW = VB_H * ratio;
      viewH = VB_H;
      viewY = 0;
    }
    applyCamera(BALL0.x);
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(fitScene).observe(el.stage);
  } else {
    window.addEventListener("resize", fitScene);
  }

  reset();
}

/* ==========================================================================
   3. Birthday
   ========================================================================== */
const CAT_ACTS = [
  { c: "cat-shake", d: 1300, m: ["Nggak mau!", "Gak, gak, gak!", "Nggak ah~"] },
  { c: "cat-nod", d: 1200, m: ["Iya, iya!", "Setuju!", "Oke deh!"] },
  { c: "cat-tilt", d: 2000, m: ["Hmm?", "Apa tuh?", "Kamu ngomong apa?"] },
  { c: "cat-jump", d: 900, m: ["Meong!", "Selamat ulang tahun!", "Mana kuenya?"], h: 1 },
  { c: "cat-wiggle", d: 1000, m: ["Prrrr...", "Miaw~", "Senangnya!"], h: 1 },
];

function initBirthdayCat() {
  const section = document.getElementById("birthday");
  const cat = document.getElementById("bday-cat");
  const msg = document.getElementById("bday-cat-msg");
  if (!section || !cat || !msg) return;

  let last = -1;
  let wi = 0;
  let busy = false;

  function hearts() {
    const r = cat.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const h = document.createElement("div");
      h.className = "bday-heart";
      h.textContent = "\u{1F497}";
      h.style.left = (r.left + r.width * (0.3 + Math.random() * 0.4)) + "px";
      h.style.top = (r.top + r.height * 0.3) + "px";
      h.style.setProperty("--dx", ((Math.random() - 0.5) * 140) + "px");
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    }
  }

  function pick() {
    let i;
    do {
      i = Math.floor(Math.random() * CAT_ACTS.length);
    } while (i === last);
    last = i;
    return i;
  }

  function run(i) {
    if (busy) return;
    busy = true;
    const a = CAT_ACTS[i];
    cat.classList.add(a.c);
    msg.textContent = a.m[wi++ % a.m.length];
    msg.classList.add("on");
    if (a.h) hearts();
    setTimeout(() => {
      cat.classList.remove(a.c);
      msg.classList.remove("on");
      busy = false;
    }, a.d);
  }

  function next() {
    if (section.hidden) {
      setTimeout(next, 1000);
      return;
    }
    const i = pick();
    run(i);
    setTimeout(next, CAT_ACTS[i].d + 1200 + Math.random() * 1200);
  }

  setTimeout(next, 900);
  cat.addEventListener("click", () => run(pick()));
}

function initBirthday() {
  initBirthdayCat();
  document.getElementById("birthday-next").addEventListener("click", () => {
    unlockChapter("quiz");
  });
}

/* ==========================================================================
   4a. Quiz
   ========================================================================== */
function initQuiz() {
  const card = document.getElementById("quiz-card");
  const form = document.getElementById("quiz-form");
  const input = document.getElementById("quiz-input");
  const status = document.getElementById("quiz-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = input.value.trim().toLowerCase().replace(/\s+/g, " ");

    if (answer === "titleist v1") {
      status.classList.remove("is-error");
      status.textContent = "Correct! Now help the cat push the boxes.";
      input.disabled = true;
      form.querySelector("button").disabled = true;
      unlockChapter("sokoban");
      return;
    }

    status.classList.add("is-error");
    status.textContent = "Not quite. Think again.";
    shake(card);
    input.select();
  });
}

/* ==========================================================================
   4b. Sokoban — papan acak dengan obstacle, selalu bisa diselesaikan
   ========================================================================== */
const GRID_SIZE = 7;
const INNER_MAX = GRID_SIZE - 2;
const BOX_COUNT = 2;
const OBSTACLE_COUNT = 4;
const GENERATION_ATTEMPTS = 200;

function initSokoban() {
  const board = document.getElementById("sokoban-board");
  const section = document.getElementById("sokoban");
  const status = document.getElementById("sokoban-status");
  const nextBtn = document.getElementById("sokoban-next");
  const resetBtn = document.getElementById("sokoban-reset");

  let grid;
  let player;
  let solved;

  const cellKey = (cell) => `${cell.r},${cell.c}`;
  const inInner = (cell) => cell.r >= 1 && cell.r <= INNER_MAX && cell.c >= 1 && cell.c <= INNER_MAX;

  /* BFS: apakah kedua kotak bisa didorong ke goal dari posisi ini? */
  function isSolvable(startPlayer, boxes, goals, walls) {
    const blocked = new Set(walls.map(cellKey));
    const goalKey = goals.map(cellKey).sort().join("|");
    const seen = new Set();
    const queue = [{ p: startPlayer, b: boxes.map(cellKey).sort().join("|") }];
    seen.add(`${cellKey(startPlayer)}/${queue[0].b}`);

    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur.b === goalKey) return true;

      const boxKeys = cur.b.split("|");
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const next = { r: cur.p.r + dr, c: cur.p.c + dc };
        if (!inInner(next) || blocked.has(cellKey(next))) continue;

        let nextBoxes = boxKeys.join("|");
        if (boxKeys.includes(cellKey(next))) {
          const beyond = { r: next.r + dr, c: next.c + dc };
          if (!inInner(beyond) || blocked.has(cellKey(beyond)) || boxKeys.includes(cellKey(beyond))) continue;
          nextBoxes = boxKeys
            .map((k) => (k === cellKey(next) ? cellKey(beyond) : k))
            .sort()
            .join("|");
        }

        const stateKey = `${cellKey(next)}/${nextBoxes}`;
        if (seen.has(stateKey)) continue;
        seen.add(stateKey);
        queue.push({ p: next, b: nextBoxes });
      }
    }
    return false;
  }

  function generateLayout() {
    const cells = [];
    for (let r = 1; r <= INNER_MAX; r += 1) {
      for (let c = 1; c <= INNER_MAX; c += 1) cells.push({ r, c });
    }
    const take = (pool) => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];

    for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt += 1) {
      const pool = cells.slice();
      const player = take(pool);
      const boxes = Array.from({ length: BOX_COUNT }, () => take(pool));
      const goals = [take(pool), take(pool)];
      const walls = Array.from({ length: OBSTACLE_COUNT }, () => take(pool));

      const alreadySolved = boxes.every((box) => goals.some((goal) => cellKey(goal) === cellKey(box)));
      if (alreadySolved) continue;
      if (isSolvable(player, boxes, goals, walls)) return { player, boxes, goals, walls };
    }

    // Layout klasik sebagai jaring pengaman kalau random macet.
    return {
      player: { r: 3, c: 3 },
      boxes: [{ r: 2, c: 2 }, { r: 4, c: 4 }],
      goals: [{ r: 2, c: 4 }, { r: 4, c: 2 }],
      walls: [],
    };
  }

  const reset = () => {
    const layout = generateLayout();

    grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(" "));
    for (let i = 0; i < GRID_SIZE; i += 1) {
      grid[0][i] = "#";
      grid[GRID_SIZE - 1][i] = "#";
      grid[i][0] = "#";
      grid[i][GRID_SIZE - 1] = "#";
    }
    for (const wall of layout.walls) grid[wall.r][wall.c] = "#";
    for (const goal of layout.goals) grid[goal.r][goal.c] = ".";
    for (const box of layout.boxes) grid[box.r][box.c] = "$";
    player = { r: layout.player.r, c: layout.player.c };
    solved = false;
    status.textContent = "";
    status.classList.remove("is-error");
    nextBtn.hidden = true;
    render();
  };

  const isBox = (ch) => ch === "$" || ch === "*";
  const boxesDone = () => {
    let done = 0;
    for (const row of grid) for (const ch of row) if (ch === "*") done += 1;
    return done;
  };

  function render() {
    board.textContent = "";

    for (let r = 0; r < grid.length; r += 1) {
      for (let c = 0; c < grid[r].length; c += 1) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.setAttribute("role", "gridcell");
        const ch = grid[r][c];

        if (ch === "#") {
          cell.classList.add("cell--wall");
        } else {
          cell.classList.add("cell--floor");
        }

        if (ch === "." || ch === "*") {
          cell.classList.add("cell--goal");
          const ring = document.createElement("span");
          ring.className = "goal-ring";
          cell.append(ring);
        }

        if (isBox(ch)) {
          const box = document.createElement("span");
          box.className = ch === "*" ? "box box--done" : "box";
          cell.append(box);
        }

        if (player.r === r && player.c === c) {
          cell.classList.add("player");
          cell.insertAdjacentHTML("beforeend", CAT_FACE);
        }

        board.append(cell);
      }
    }
  }

  const checkWin = () => {
    if (boxesDone() !== 2) return;
    solved = true;
    burstConfetti();
    nextBtn.hidden = false;
  };

  function move(dr, dc) {
    if (solved) return;

    const nr = player.r + dr;
    const nc = player.c + dc;
    const target = grid[nr]?.[nc];
    if (target === undefined || target === "#") return;

    if (isBox(target)) {
      const br = nr + dr;
      const bc = nc + dc;
      const beyond = grid[br]?.[bc];
      if (beyond === undefined || beyond === "#" || isBox(beyond)) return;

      grid[br][bc] = beyond === "." ? "*" : "$";
      grid[nr][nc] = target === "*" ? "." : " ";
    }

    player = { r: nr, c: nc };
    render();
    checkWin();
  }

  document.querySelectorAll(".dpad__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [dr, dc] = btn.dataset.dir.split(",").map(Number);
      move(dr, dc);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (section.hidden || solved) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;

    const KEYMAP = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      w: [-1, 0],
      s: [1, 0],
      a: [0, -1],
      d: [0, 1],
      W: [-1, 0],
      S: [1, 0],
      A: [0, -1],
      D: [0, 1],
    };

    const delta = KEYMAP[event.key];
    if (!delta) return;
    event.preventDefault();
    move(delta[0], delta[1]);
  });

  resetBtn.addEventListener("click", reset);
  nextBtn.addEventListener("click", () => unlockChapter("bottle"));

  reset();
}

/* ==========================================================================
   5. Bottle — mekanik botol dari mini-bottle-shake-pvstore
   ========================================================================== */
const WISH_ICONS = {
  health: '<path d="M16 28C5 20 3 12 8 8c4-3 7 0 8 3 1-3 4-6 8-3 5 4 3 12-8 20z" fill="#ff5d7a"/><path d="M16 12v8M12 16h8" fill="none" stroke-width="2.6"/>',
  smile: '<circle cx="16" cy="16" r="12" fill="#ffd166"/><path d="M11.5 12v2.5M20.5 12v2.5" fill="none" stroke-width="2.4"/><path d="M10 19c2 4.5 10 4.5 12 0" fill="none"/>',
  cap: '<path d="M8 16v6c3 4 13 4 16 0v-6l-8 4z" fill="#fff"/><path d="M16 5L2 12l14 7 14-7z" fill="#ff5d7a"/><path d="M28 13.5v8" fill="none"/>',
  friends: '<circle cx="10" cy="9" r="4" fill="#ff5d7a"/><circle cx="22" cy="9" r="4" fill="#fff"/><path d="M3 27v-3a7 7 0 0 1 14 0v3z" fill="#ff5d7a"/><path d="M15 27v-3a7 7 0 0 1 14 0v3z" fill="#fff"/>',
  moon: '<path d="M19 3A13 13 0 1 0 29 22 11 11 0 0 1 19 3z" fill="#ffd166"/><polygon points="25,5 26.4,8.4 30,8.7 27.3,11 28.1,14.5 25,12.6 21.9,14.5 22.7,11 20,8.7 23.6,8.4" fill="#fff"/>',
  camera: '<rect x="3" y="9" width="26" height="18" rx="4" fill="#fff"/><path d="M11 9l2-4h6l2 4z" fill="#ff5d7a"/><circle cx="16" cy="18" r="5.5" fill="#ff5d7a"/><circle cx="16" cy="18" r="1.8" fill="#fff"/>',
  crown: '<path d="M4 25L3 9l8 7 5-10 5 10 8-7-1 16z" fill="#ffd166"/><circle cx="16" cy="19" r="2" fill="#fff"/>',
  compass: '<circle cx="16" cy="16" r="12.5" fill="#fff"/><polygon points="22,10 18.5,18.5 10,22 13.5,13.5" fill="#ff5d7a"/><circle cx="16" cy="16" r="1.6" fill="#fff"/>',
  clover: '<circle cx="11" cy="11" r="6" fill="#5cb85c"/><circle cx="21" cy="11" r="6" fill="#5cb85c"/><circle cx="11" cy="20" r="6" fill="#5cb85c"/><circle cx="21" cy="20" r="6" fill="#5cb85c"/><path d="M16 17c1 5 3 8 6 11" fill="none"/>',
  wish: '<polygon points="21,3 24,10 31,10.5 25.5,15 27.5,22 21,18 14.5,22 16.5,15 11,10.5 18,10" fill="#ffd166"/><path d="M12 21L3 30M15 26l-5 5M8 16l-5 5" fill="none"/>',
};

const WISH_ACCENTS = new Set(["#ff5d7a", "#ff5d5d", "#ff6b6b", "#ffe066", "#5cb85c", "#ffd166", "#3ba3e0"]);
const WISH_TONES = ["#2f5d3a", "#f2c14e"];

const WISHES = [
  {
    icon: "health",
    title: "Stay Healthy",
    text: "May this year be full of energy: strong enough to wake up early, never miss your favorite meal, and always have enough strength to play.",
  },
  {
    icon: "smile",
    title: "Always Happy",
    text: "May your days be as sweet as birthday cake and as warm as the morning sun.",
  },
  {
    icon: "cap",
    title: "Dreams Come True",
    text: "May every plan postponed last year finally come true this year.",
  },
  {
    icon: "friends",
    title: "Always Together",
    text: "Yuki loves you more and more",
  },
  {
    icon: "moon",
    title: "Quiet Night",
    text: "May your sleep be sound, your dreams beautiful, and tomorrow always feel a little lighter.",
  },
  {
    icon: "camera",
    title: "Sweet Memories",
    text: "May this year be full of little moments that make you happy, like a golf shot that lands right on target.",
  },
  {
    icon: "crown",
    title: "Confident",
    text: "May you dare to try new things, including the ones that used to make you hesitate.",
  },
  {
    icon: "compass",
    title: "New Adventure",
    text: "May your blessings flow freely, faster than a golf ball dropping into the hole.",
  },
  {
    icon: "clover",
    title: "Lucky Day",
    text: "May you always have a reason to smile, even on an ordinary day.",
  },
  {
    icon: "wish",
    title: "All Wishes",
    text: "You can travel around Indonesia just to play golf",
  },
];

WISHES.forEach((wish, index) => {
  wish.tone = index % 2;
  wish.color = WISH_TONES[wish.tone];
});

/** Recolours the shared icon set for the two bottle tones. */
function wishIcon(key, tone) {
  const accent = tone ? "#2f5d3a" : "#ef9aa8";
  const secondary = tone ? "#ef9aa8" : "#fffdf7";
  const line = tone ? "#23301f" : "#d9edc9";
  const shape = WISH_ICONS[key].replace(/(fill|stroke)="(#[0-9a-fA-F]+)"/g, (match, prop, color) =>
    `${prop}="${WISH_ACCENTS.has(color.toLowerCase()) ? accent : secondary}"`);
  return `<svg viewBox="0 0 32 32" stroke="${line}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shape}</svg>`;
}

function initBottle() {
  const section = document.getElementById("bottle");
  const bottle = document.getElementById("pv-bottle");
  const body = document.getElementById("pv-bottle-body");
  const button = document.getElementById("shake-btn");
  const counter = document.getElementById("bottle-count");
  const nextBtn = document.getElementById("bottle-next");
  const overlay = document.getElementById("wish-overlay");
  const iconBox = document.getElementById("wish-icon");
  const title = document.getElementById("wish-title");
  const text = document.getElementById("wish-text");
  const again = document.getElementById("wish-again");
  const close = document.getElementById("wish-close");

  if (!section || !body || !button || !overlay) return;

  const read = new Set();
  let busy = false;
  let lastFocus = null;

  const allRead = () => read.size >= WISHES.length;

  const items = WISHES.map((wish, index) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "pvbottle__item";
    el.style.setProperty("--c", wish.color);
    el.innerHTML = wishIcon(wish.icon, wish.tone);
    el.setAttribute("aria-label", "Open wish: " + wish.title);
    el.addEventListener("click", () => openWish(index));
    body.append(el);
    return el;
  });

  function scatter(settle) {
    items.forEach((el) => {
      const x = 4 + Math.random() * 72;
      const y = settle ? 52 + Math.random() * 34 : 8 + Math.random() * 78;
      const rot = `${Math.random() * 60 - 30}deg`;
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.setProperty("--r", rot);
      el.style.transform = `rotate(${rot})`;
    });
  }

  function updateCount() {
    counter.textContent = `${read.size} / ${WISHES.length} wishes opened`;
  }

  function syncDone() {
    if (!allRead()) return;
    button.hidden = true;
    nextBtn.hidden = false;
  }

  function openWish(index) {
    const wish = WISHES[index];
    read.add(index);
    items[index].classList.add("is-read");

    iconBox.innerHTML = wishIcon(wish.icon, wish.tone);
    iconBox.style.setProperty("--c", wish.color);
    title.textContent = wish.title;
    text.textContent = wish.text;

    lastFocus = document.activeElement;
    overlay.classList.add("open");
    again.textContent = allRead() ? "Continue" : "Shake again!";
    close.focus();
    updateCount();
    syncDone();
  }

  function closeOverlay() {
    overlay.classList.remove("open");
    lastFocus?.focus({ preventScroll: true });
  }

  function pickAndOpen(instant) {
    const unread = WISHES.map((_, i) => i).filter((i) => !read.has(i));
    const pool = unread.length ? unread : WISHES.map((_, i) => i);
    const index = pool[Math.floor(Math.random() * pool.length)];

    const settle = () => {
      items[index].classList.remove("pick");
      busy = false;
      button.disabled = false;
      openWish(index);
    };

    if (instant) {
      settle();
      return;
    }

    items[index].classList.add("pick");
    window.setTimeout(settle, 650);
  }

  function shakeBottle() {
    if (busy || allRead() || overlay.classList.contains("open")) return;

    busy = true;
    button.disabled = true;

    bottle.classList.add("pvbottle--shaking");
    const tick = window.setInterval(() => scatter(false), 160);
    window.setTimeout(() => {
      window.clearInterval(tick);
      bottle.classList.remove("pvbottle--shaking");
      scatter(true);
      pickAndOpen(false);
    }, 1100);
  }

  button.addEventListener("click", shakeBottle);
  bottle.addEventListener("dblclick", shakeBottle);

  again.addEventListener("click", () => {
    const done = allRead();
    closeOverlay();
    if (!done) window.setTimeout(shakeBottle, 150);
  });

  close.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeOverlay();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("open")) closeOverlay();
  });

  nextBtn.addEventListener("click", () => unlockChapter("gallery"));

  // Kocok HP betulan (Android / browser yang mengizinkan).
  let lastMotion = 0;
  window.addEventListener("devicemotion", (event) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;
    const force = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
    const now = Date.now();
    if (force > 38 && now - lastMotion > 2500 && section.hidden === false) {
      lastMotion = now;
      shakeBottle();
    }
  });

  scatter(true);
  updateCount();
}

/* ==========================================================================
   6. Gallery
   ========================================================================== */
function initGallery() {
  document.getElementById("restart-btn").addEventListener("click", () => {
    window.location.reload();
  });
}

/* ==========================================================================
   Music
   ========================================================================== */
function initMusic() {
  const audio = document.getElementById("bgm");
  const toggle = document.getElementById("music-toggle");
  if (!audio || !toggle) return;

  audio.volume = 0.55;

  const events = ["pointerdown", "keydown", "touchstart"];

  const sync = () => {
    const playing = !audio.paused;
    toggle.classList.toggle("is-off", !playing);
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  };

  const stopListening = () => {
    events.forEach((type) => window.removeEventListener(type, unlock));
  };

  function unlock(event) {
    if (event.target instanceof Element && event.target.closest("#music-toggle")) return;
    stopListening();
    audio.play().catch(() => {});
  }

  audio.addEventListener("play", () => {
    stopListening();
    sync();
  });
  audio.addEventListener("pause", sync);

  // Browsers block audible autoplay until the first gesture, so try right away
  // and fall back to the first pointer/key/touch interaction.
  audio.play().catch(() => {
    events.forEach((type) => window.addEventListener(type, unlock));
  });

  toggle.addEventListener("click", () => {
    stopListening();
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  sync();
}

/* ==========================================================================
   Ambient golf-ball rain
   ========================================================================== */
function initBallRain() {
  const canvas = document.getElementById("ball-rain");
  if (!canvas) return;

  // Keep the decorative layer visible even if an older cached stylesheet
  // still hides #ball-rain (e.g. under reduced-motion).
  canvas.style.cssText =
    "position:fixed;top:0;right:0;bottom:0;left:0;z-index:1;" +
    "width:100%;height:100%;pointer-events:none;display:block";

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const TAU = Math.PI * 2;
  const pointer = { x: 0, y: 0, active: false };
  let balls = [];
  let width = 0;
  let height = 0;
  let raf = 0;
  let last = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  function makeBall(spawnAnywhere) {
    const radius = random(9, 19);
    const dimples = Array.from({ length: 8 }, (_, index) => {
      const distance = 0.62 * Math.sqrt((index + 0.5) / 8);
      const angle = index * 2.399963 + random(-0.18, 0.18);
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        r: random(0.05, 0.09),
      };
    });

    return {
      x: random(0, width),
      y: spawnAnywhere ? random(-height * 0.3, height) : -height * 0.2 - radius * 2,
      r: radius,
      vx: 0,
      vy: 0,
      fall: random(26, 40) + (radius - 9) * 2.2,
      sway: random(3, 11),
      swayPhase: random(0, TAU),
      swaySpeed: random(0.35, 0.9),
      rot: random(0, TAU),
      spin: random(-0.28, 0.28),
      scale: 1,
      targetScale: 1,
      dimples,
    };
  }

  function resize() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    width = window.innerWidth || document.documentElement.clientWidth || 1;
    height = window.innerHeight || document.documentElement.clientHeight || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(12, Math.min(36, Math.round((width * height) / 36000)));
    balls = Array.from({ length: count }, () => makeBall(true));
    last = 0;
  }

  /** Pushes every ball near the press away from it. */
  function burst(x, y) {
    const reach = 210;

    for (const ball of balls) {
      let dx = ball.x - x;
      let dy = ball.y - y;
      let distance = Math.hypot(dx, dy);
      if (distance > reach) continue;

      if (distance < 0.5) {
        const angle = Math.random() * TAU;
        dx = Math.cos(angle);
        dy = Math.sin(angle);
        distance = 1;
      }

      const force = (1 - distance / reach) * 280;
      ball.vx += (dx / distance) * force;
      ball.vy += (dy / distance) * force;
      ball.scale = Math.min(ball.scale, 1 - (1 - distance / reach) * 0.35);
    }
  }

  function update(dt) {
    for (const ball of balls) {
      ball.swayPhase += ball.swaySpeed * dt;
      ball.targetScale = 1;

      if (pointer.active) {
        const dx = ball.x - pointer.x;
        const dy = ball.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const reach = 150 + ball.r;

        if (distance < reach && distance > 0.01) {
          const force = 1 - distance / reach;
          ball.vx += (dx / distance) * force * 700 * dt;
          ball.vy += (dy / distance) * force * 240 * dt;
          ball.targetScale = 1 - force * 0.6;
        }
      }

      ball.vx *= Math.max(0, 1 - 2.6 * dt);
      ball.vy *= Math.max(0, 1 - 2.1 * dt);
      ball.scale += (ball.targetScale - ball.scale) * Math.min(1, 9 * dt);
      ball.x += (ball.vx + Math.sin(ball.swayPhase) * ball.sway) * dt;
      ball.y += (ball.fall + ball.vy) * dt;
      ball.rot += ball.spin * dt;

      const margin = ball.r * 2;
      if (ball.y - margin > height || ball.x < -margin * 2 || ball.x > width + margin * 2) {
        const fresh = makeBall(false);
        fresh.y = -fresh.r * 2 - Math.random() * height * 0.3;
        Object.assign(ball, fresh);
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const ball of balls) {
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.rotate(ball.rot);
      ctx.scale(ball.scale, ball.scale);

      ctx.beginPath();
      ctx.arc(0, 0, ball.r, 0, TAU);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(31, 64, 36, 0.35)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "#4f7d4a";
      ctx.stroke();

      ctx.fillStyle = "#b3c7a6";
      for (const dimple of ball.dimples) {
        ctx.beginPath();
        ctx.arc(dimple.x * ball.r, dimple.y * ball.r, dimple.r * ball.r, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function frame(now) {
    if (last === 0) last = now;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("pointerdown", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    burst(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") pointer.active = false;
  }, { passive: true });

  window.addEventListener("blur", () => { pointer.active = false; });
  document.documentElement.addEventListener("pointerleave", () => { pointer.active = false; });

  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resize);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    if (raf === 0) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  });

  resize();
  raf = requestAnimationFrame(frame);
}

/* ==========================================================================
   Boot
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initBallRain();
  initPassword();
  initCake();
  initGolf();
  initBirthday();
  initQuiz();
  initSokoban();
  initBottle();
  initGallery();
  initMusic();
});
