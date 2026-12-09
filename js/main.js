/* ==========================================================
   MAIN.JS
   nav, reveal-on-scroll, pinned process steps, contact form, plus:
   text scramble, live availability, scroll-triggered "hover" on
   phones, phone project stacking + scroll tilt, custom cursor,
   magnetic buttons, project tilt, services glow and a
   scroll-speed marquee.
   Only transform/opacity are animated. Reduced-motion respected.
   ========================================================== */
(() => {
  "use strict";

  /* ==========================================================
       FILL YOUR LINKS HERE (the only place you need to edit links)
       Leave a value empty ("") and that link just does nothing.
       ========================================================== */
  const LINKS = {
    "ruhi-live": "https://ruhi-bakehouse.bykalpa.workers.dev/",
    "kelvaro-live": "https://kelvaro-h1.bykalpa.workers.dev/",
    "nova-live": "https://nova.bykalpa.workers.dev/",
    "soundwave-live": "https://spotify-clone-eta-mocha.vercel.app/",
    "studymate-live": "https://study-mate-ai-pearl.vercel.app/",
    youtube: "https://youtube.com/@kalpajyotibaruah-g7b?si=VeQaPU1capL9uLNb",
    whatsapp: "", // https://wa.me/91XXXXXXXXXX
    email: "", // you@example.com (no "mailto:" needed)
  };

  /* ==========================================================
       LIVE AVAILABILITY (hero line under the buttons)
       showTime: false  -> hides the clock completely (no time zone shown)
       onlineFrom / onlineTo -> your working hours, 24h clock, in the time zone below
       ========================================================== */
  const AVAILABILITY = {
    showTime: true,
    timeZone: "Asia/Kolkata",
    label: "IST",
    onlineFrom: 10, // 10:00
    onlineTo: 21, // 21:00
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches; // laptop / desktop with a mouse
  const touchLike = window.matchMedia("(hover: none)").matches; // phones / tablets

  /* ---------- Text scramble (hero eyebrow) ---------- */
  function scramble(el, duration = 1000) {
    const finalText = el.textContent;
    const glyphs = "!<>-_/[]{}=+*^?#ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
    const keep = new Set([" ", "·", "&", "-"]);
    const start = performance.now();

    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        const settleAt = (i / finalText.length) * 0.7 + 0.2;
        out +=
          keep.has(ch) || p >= settleAt
            ? ch
            : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = finalText;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Intro: let the hero animate in after first paint ---------- */
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.body.classList.add("is-ready");
      if (!reduceMotion) $$("[data-scramble]").forEach((el) => scramble(el));
    }),
  );

  /* ---------- Apply links from the LINKS list ---------- */
  $$("[data-fill]").forEach((a) => {
    const key = a.dataset.fill;
    const value = (LINKS[key] || "").trim();
    if (value) {
      a.href =
        key === "email" && !value.startsWith("mailto:")
          ? "mailto:" + value
          : value;
    } else {
      a.addEventListener("click", (e) => e.preventDefault()); // not filled yet: don't jump to top
      a.removeAttribute("target");
    }
  });

  /* ---------- Year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Live availability ---------- */
  const availBox = $("#availability");
  const availText = $("#avail-text");
  const availTime = $("#avail-time");

  function updateAvailability() {
    if (!availBox) return;
    const now = new Date();
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: AVAILABILITY.timeZone,
        hour: "numeric",
        hourCycle: "h23",
      }).format(now),
    );
    const online =
      hour >= AVAILABILITY.onlineFrom && hour < AVAILABILITY.onlineTo;
    availBox.dataset.state = online ? "online" : "offline";

    const from = new Date(
      2000,
      0,
      1,
      AVAILABILITY.onlineFrom,
    ).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    availText.textContent = online
      ? "Open for new projects · online now"
      : "Open for new projects · back at " + from;

    if (AVAILABILITY.showTime) {
      availTime.textContent =
        new Intl.DateTimeFormat("en-US", {
          timeZone: AVAILABILITY.timeZone,
          hour: "numeric",
          minute: "2-digit",
        }).format(now) +
        " " +
        AVAILABILITY.label;
    } else {
      availTime.textContent = "";
    }
  }
  updateAvailability();
  setInterval(updateAvailability, 30000);

  /* ---------- Shared page parts ---------- */
  const header = $(".site-header");
  const progress = $("#scroll-progress");

  /* ---------- PHONE: projects stack like on laptop + tilt while scrolling ----------
     .can-stack is added only when the tallest card fits on the screen,
     otherwise its bottom (the button) would be cut off. */
  const stack = $(".project-stack");
  const projects = stack ? $$(".project", stack) : [];
  const wideMQ = window.matchMedia("(min-width: 900px)");
  const scrollTilt = !finePointer && !reduceMotion; // touch devices: tilt follows your scrolling
  let stackWidth = 0;

  function checkStack(force) {
    if (!stack) return;
    // Only re-check when the width changes (the phone's URL bar moving must not toggle stacking)
    if (!force && window.innerWidth === stackWidth) return;
    stackWidth = window.innerWidth;
    if (wideMQ.matches) {
      stack.classList.remove("can-stack"); // laptop/desktop: CSS handles it
      return;
    }
    const tallest = Math.max(0, ...projects.map((p) => p.offsetHeight));
    const need = tallest + header.offsetHeight + 10 + 28 + 12;
    stack.classList.toggle(
      "can-stack",
      !reduceMotion && need <= window.innerHeight,
    );
  }

  if (scrollTilt) {
    $$(".project-visual .pair").forEach((p) => p.classList.add("is-tilting"));
  }

  function updateProjectFx() {
    if (!projects.length || reduceMotion) return;
    const vh = window.innerHeight;
    const headerH = header.offsetHeight;
    const stacking = stack.classList.contains("can-stack");

    projects.forEach((card, i) => {
      const r = card.getBoundingClientRect();

      // Tilt: strongest while the card enters from below, flat once it is in place
      if (scrollTilt) {
        const pair = $(".pair", card);
        if (pair) {
          const stickTop = headerH + 10 + i * 14;
          const enter = clamp((r.top - stickTop) / (vh * 0.55), 0, 1);
          const dir = i % 2 ? -1 : 1;
          pair.style.setProperty("--ry", (enter * 12 * dir).toFixed(2) + "deg");
          pair.style.setProperty("--rx", (enter * -8).toFixed(2) + "deg");
        }
      }

      // Depth: the card slightly shrinks when the next one slides over it
      if (stacking && projects[i + 1]) {
        const rn = projects[i + 1].getBoundingClientRect();
        const k = clamp((r.bottom - rn.top) / (r.height * 0.9), 0, 1);
        card.style.setProperty("--cover", k.toFixed(3));
      }
    });
  }

  checkStack(true);
  window.addEventListener("resize", () => checkStack(false));
  window.addEventListener("load", () => checkStack(true));
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => checkStack(true));

  /* ---------- Process: pinned, current step is bright ---------- */
  const processTrack = $("#process-track");
  const processList = $("#process-list");
  const processNow = $("#process-now");
  const processSteps = processList ? $$("[data-step]", processList) : [];
  let processIdx = -1;

  // Reduced motion: no pinning, all steps fully visible
  if (processTrack && reduceMotion) processTrack.classList.add("is-static");

  function updateProcess() {
    if (!processTrack || reduceMotion || !processSteps.length) return;
    const pin = processTrack.firstElementChild;
    const r = processTrack.getBoundingClientRect();
    const dist = r.height - pin.offsetHeight; // how far you scroll while it is pinned
    const p = dist > 0 ? clamp((header.offsetHeight - r.top) / dist, 0, 1) : 0;
    const idx = Math.min(
      processSteps.length - 1,
      Math.floor(p * processSteps.length),
    );
    if (idx === processIdx) return;
    processIdx = idx;
    processSteps.forEach((step, i) => {
      step.classList.toggle("is-active", i === idx);
      step.classList.toggle("is-past", i < idx);
    });
    if (processNow) processNow.textContent = String(idx + 1).padStart(2, "0");
  }

  /* ---------- Header state + scroll progress ---------- */
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 8);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0)
      progress.style.transform = `scaleX(${Math.min(y / max, 1)})`;

    updateProcess();
    updateProjectFx();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $("#nav-toggle");
  const links = $("#nav-links");

  function setMenu(open) {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", () =>
    setMenu(toggle.getAttribute("aria-expanded") !== "true"),
  );
  $$("a", links).forEach((a) =>
    a.addEventListener("click", () => setMenu(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  window.matchMedia("(min-width: 880px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- Reveal on scroll ----------
     .is-in  = the reveal animation plays
     .is-done = added after the animation finished, so hover / focus lifts work without the stagger delay */
  const revealEls = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in", "is-done"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("is-in");
            const delay = parseFloat(el.style.getPropertyValue("--d")) || 0;
            setTimeout(() => el.classList.add("is-done"), 1300 + delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Active nav link while scrolling ---------- */
  const navAnchors = $$("a", links);
  const sections = navAnchors
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((a) =>
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === "#" + entry.target.id,
            ),
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- PHONE: "hover" effect while scrolling ----------
     Phones have no cursor, so the card that sits in the middle band of the
     screen gets the class .is-focus, which the CSS styles exactly like :hover. */
  if (touchLike && "IntersectionObserver" in window) {
    const focusIO = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle("is-focus", e.isIntersecting),
        ),
      { rootMargin: "-38% 0px -38% 0px" },
    );
    $$(
      ".project, .service-card, .app-card, .problem-item, .about-photo",
    ).forEach((el) => focusIO.observe(el));
  }

  /* ---------- DESKTOP: custom cursor ---------- */
  const cursor = $("#cursor");
  const cursorDot = $("#cursor-dot");
  let cursorOn = false; // switched off while the contact dialog is open
  let cursorSeen = false;
  const cursorState = { x: 0, y: 0, rx: 0, ry: 0 };

  function showCursor(show) {
    const root = document.documentElement;
    const visible = show && cursorOn && cursorSeen;
    root.classList.toggle("has-cursor", visible);
    cursor.classList.toggle("is-visible", visible);
    cursorDot.classList.toggle("is-visible", visible);
  }

  if (finePointer && !reduceMotion && cursor && cursorDot) {
    cursorOn = true;
    const interactive =
      "a, button, [data-open-contact], .project-visual, .app-card, .service-card";

    document.addEventListener("pointermove", (e) => {
      cursorState.x = e.clientX;
      cursorState.y = e.clientY;
      if (!cursorSeen) {
        cursorSeen = true;
        cursorState.rx = e.clientX;
        cursorState.ry = e.clientY;
      }
      showCursor(true);
      cursor.classList.toggle("is-hover", !!e.target.closest(interactive));
    });
    document.addEventListener("pointerdown", () =>
      cursor.classList.add("is-down"),
    );
    document.addEventListener("pointerup", () =>
      cursor.classList.remove("is-down"),
    );
    document.documentElement.addEventListener("mouseleave", () =>
      showCursor(false),
    );
    document.documentElement.addEventListener("mouseenter", () =>
      showCursor(true),
    );

    (function loop() {
      cursorState.rx += (cursorState.x - cursorState.rx) * 0.18;
      cursorState.ry += (cursorState.y - cursorState.ry) * 0.18;
      cursor.style.transform = `translate3d(${cursorState.rx}px, ${cursorState.ry}px, 0)`;
      cursorDot.style.transform = `translate3d(${cursorState.x}px, ${cursorState.y}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- DESKTOP: magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    const magnets = $$(".btn");
    let mouse = null;
    let ticking = false;

    function pull() {
      ticking = false;
      if (!mouse) return;
      magnets.forEach((btn) => {
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = mouse.x - cx;
        const dy = mouse.y - cy;
        const reach = 48; // px outside the button where the pull starts
        const inside =
          Math.abs(dx) < r.width / 2 + reach &&
          Math.abs(dy) < r.height / 2 + reach;
        const k = btn.classList.contains("btn-sm") ? 0.22 : 0.3;
        btn.style.setProperty(
          "--mx",
          inside ? (dx * k).toFixed(1) + "px" : "0px",
        );
        btn.style.setProperty(
          "--my",
          inside ? (dy * k).toFixed(1) + "px" : "0px",
        );
      });
    }
    document.addEventListener(
      "pointermove",
      (e) => {
        mouse = { x: e.clientX, y: e.clientY };
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(pull);
        }
      },
      { passive: true },
    );
    document.documentElement.addEventListener("mouseleave", () => {
      mouse = null;
      magnets.forEach((b) => {
        b.style.setProperty("--mx", "0px");
        b.style.setProperty("--my", "0px");
      });
    });
  }

  /* ---------- DESKTOP: project card tilt ---------- */
  if (finePointer && !reduceMotion) {
    $$(".project-visual").forEach((box) => {
      const pair = $(".pair", box);
      if (!pair) return;
      box.addEventListener("pointermove", (e) => {
        const r = box.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        pair.classList.add("is-tilting");
        pair.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
        pair.style.setProperty("--rx", (py * -8).toFixed(2) + "deg");
      });
      box.addEventListener("pointerleave", () => {
        pair.classList.remove("is-tilting");
        pair.style.setProperty("--ry", "0deg");
        pair.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ---------- DESKTOP: services card glow follows the mouse ---------- */
  if (finePointer && !reduceMotion) {
    $$(".service-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--gx", e.clientX - r.left + "px");
        card.style.setProperty("--gy", e.clientY - r.top + "px");
      });
    });
  }

  /* ---------- Marquee that follows scroll speed ----------
     Drifts slowly by itself, speeds up while you scroll, and
     flips direction when you scroll back up. */
  const track = $(".marquee-track");
  if (track && !reduceMotion) {
    let loop = 0;
    let x = 0;
    let dir = -1;
    let vel = 0;
    let lastY = window.scrollY;
    let running = true;

    const measure = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 40;
      loop = (track.scrollWidth + gap) / 2;
    };
    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(measure);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        running = entries[0].isIntersecting;
      }).observe(track.parentElement);
    }

    (function tick() {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      vel += (Math.abs(dy) - vel) * 0.12;
      if (Math.abs(dy) > 1) dir = dy > 0 ? -1 : 1;

      if (running && loop > 0) {
        x += dir * (0.55 + Math.min(vel, 40) * 0.4);
        if (x <= -loop) x += loop;
        if (x > 0) x -= loop;
        track.style.transform = `translate3d(${x}px, 0, 0)`;
      }
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- Contact dialog ---------- */
  const dialog = $("#contact-dialog");
  const form = $("#contact-form");
  const success = $("#form-success");
  const status = $("#form-status");
  const submitBtn = $("#form-submit");

  function openDialog() {
    setMenu(false);
    // The dialog sits above everything, so give the visitor their normal cursor back
    cursorOn = false;
    showCursor(false);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    $("#f-name").focus();
  }
  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  $$("[data-open-contact]").forEach((btn) =>
    btn.addEventListener("click", openDialog),
  );
  $$("[data-close-contact]").forEach((btn) =>
    btn.addEventListener("click", closeDialog),
  );

  // Click on the dark backdrop closes it (the dialog has no padding, so target === dialog only on the backdrop)
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeDialog();
  });

  dialog.addEventListener("close", () => {
    // Reset so the form is ready next time
    form.hidden = false;
    success.hidden = true;
    status.textContent = "";
    if (success.dataset.sent === "1") {
      form.reset();
      success.dataset.sent = "";
    }
    // Custom cursor comes back on the next mouse move
    if (finePointer && !reduceMotion) cursorOn = true;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const key = form.elements.access_key.value.trim();
    if (!key) {
      console.warn(
        'Contact form: add your Web3Forms access key in index.html (name="access_key").',
      );
      status.textContent =
        "The form isn't connected yet. Please message me on WhatsApp instead.";
      return;
    }

    submitBtn.disabled = true;
    status.textContent = "Sending…";

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.message || "Request failed");

      form.hidden = true;
      success.hidden = false;
      success.dataset.sent = "1";
      status.textContent = "";
    } catch (err) {
      status.textContent =
        "Something went wrong. Please try again, or message me on WhatsApp.";
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
