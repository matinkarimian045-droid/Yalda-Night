(function () {
  "use strict";

  const { pickFortune } = window.YaldaFortunes;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dialog = $("#reveal");
  const toastEl = $("#toast");
  const indicator = $(".cat-indicator");
  const radios = $$(".category");
  let selectedCategory = "hafez";
  let current = null;
  let toastTimer = null;

  /* ==========================================================
     Fortune selector + sliding glass indicator
     ========================================================== */
  function placeIndicator(animate = true) {
    const active = radios.find(r => r.getAttribute("aria-checked") === "true");
    if (!active) return;
    if (!animate) indicator.style.transition = "none";
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
    if (!animate) { void indicator.offsetWidth; indicator.style.transition = ""; }
  }

  function selectCategory(btn) {
    selectedCategory = btn.dataset.category;
    radios.forEach(r => {
      const on = r === btn;
      r.setAttribute("aria-checked", on ? "true" : "false");
      r.tabIndex = on ? 0 : -1;
    });
    placeIndicator(true);
  }

  radios.forEach((btn, i) => {
    btn.tabIndex = i === 0 ? 0 : -1;
    btn.addEventListener("click", () => selectCategory(btn));
  });

  $(".categories").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const idx = radios.findIndex(r => r.getAttribute("aria-checked") === "true");
    // In RTL, ArrowLeft moves toward the visual start (next item)
    const dir = e.key === "ArrowLeft" ? 1 : -1;
    const next = radios[(idx + dir + radios.length) % radios.length];
    e.preventDefault();
    selectCategory(next);
    next.focus();
  });

  window.addEventListener("resize", () => placeIndicator(false), { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeIndicator(false));
  placeIndicator(false);

  /* ==========================================================
     Pointer-driven environment light
     Eased with lerp in requestAnimationFrame; loop stops when settled.
     Fine pointers only. Touch devices keep the independent CSS drift.
     ========================================================== */
  if (finePointer && !reduceMotion) {
    const root = document.documentElement;
    let targetX = 0, targetY = 0, curX = 0, curY = 0, raf = null;

    const tick = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      root.style.setProperty("--px", curX.toFixed(4));
      root.style.setProperty("--py", curY.toFixed(4));
      const settled = Math.abs(targetX - curX) < 0.001 && Math.abs(targetY - curY) < 0.001;
      raf = settled ? null : requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ==========================================================
     Floating particles: sparse, varied, generated once
     ========================================================== */
  if (!reduceMotion) {
    const host = $("#particles");
    const count = window.innerWidth < 600 ? 10 : 18;
    const rand = (a, b) => a + Math.random() * (b - a);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      const kind = Math.random();
      p.className = "particle " + (kind < 0.3 ? "p-ruby" : kind < 0.65 ? "p-gold" : "p-dust");
      p.style.setProperty("--x", rand(0, 100).toFixed(1) + "%");
      p.style.setProperty("--s", rand(1.5, 4.5).toFixed(1) + "px");
      p.style.setProperty("--o", rand(0.25, 0.7).toFixed(2));
      p.style.setProperty("--dur", rand(20, 40).toFixed(1) + "s");
      p.style.setProperty("--delay", (-rand(0, 40)).toFixed(1) + "s");
      p.style.setProperty("--dx", rand(-50, 50).toFixed(0) + "px");
      frag.appendChild(p);
    }
    host.appendChild(frag);
  }

  /* ==========================================================
     Reveal flow
     ========================================================== */
  function showStage(name) {
    $$("[data-stage]").forEach(s => { s.hidden = s.dataset.stage !== name; });
  }

  function openReveal() {
    showStage("intention");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    $("#ready-btn").focus();
  }

  function closeReveal() {
    if (dialog.open) dialog.close();
  }

  function runReveal(delay) {
    showStage("anticipation");
    window.setTimeout(() => {
      current = (selectedCategory === "hafez" && window.HafezEngine)
        ? window.HafezEngine.pick()
        : pickFortune(selectedCategory);
      renderResult(current);
      showStage("result");
      $("#new-btn").focus();
    }, reduceMotion ? 300 : delay);
  }

  function renderResult(f) {
    if (!f) return;
    $("#result-category").textContent = f.label;
    $("#result-title").textContent = f.title;
    $("#result-body").textContent = f.text;
    $("#result-interpretation").textContent = f.interpretation;
    $("#result-closing").textContent = f.closing;
    // Restart entrance animations for the new text
    $$(".result-body, .result-interpretation").forEach(el => {
      el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
    });
  }

  $("#start-btn").addEventListener("click", openReveal);
  $("#ready-btn").addEventListener("click", () => runReveal(1600));
  $("#close-btn").addEventListener("click", closeReveal);
  $("#home-btn").addEventListener("click", closeReveal);
  $("#new-btn").addEventListener("click", () => runReveal(900));
  dialog.addEventListener("close", () => { current = null; });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) closeReveal(); });

  /* ==========================================================
     Toast
     ========================================================== */
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  /* ==========================================================
     Copy + share
     ========================================================== */
  function fortuneText(f) {
    return [f.label + " — " + f.title, "", f.text, "", "تفسیر: " + f.interpretation, "", f.closing].join("\n");
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* fall through */ }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }

  $("#copy-btn").addEventListener("click", async () => {
    if (!current) return;
    const ok = await copyText(fortuneText(current));
    toast(ok ? "متن فال کپی شد" : "کپی انجام نشد؛ متن را دستی انتخاب کنید");
  });

  $("#share-btn").addEventListener("click", async () => {
    if (!current) return;
    const data = { title: "یلدا گلس", text: fortuneText(current) };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(data.text);
    toast(ok ? "متن فال برای اشتراک کپی شد" : "اشتراک‌گذاری در این مرورگر در دسترس نیست");
  });
})();
