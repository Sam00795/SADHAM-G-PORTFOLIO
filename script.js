const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

/* THEME TOGGLE (DARK / LIGHT MODE) */

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const label = theme === "dark" ? "Dark Mode" : "Light Mode";
  if (themeIcon) themeIcon.textContent = theme === "dark" ? "🌙" : "☀️";
  if (themeLabel) themeLabel.textContent = label;
  if (themeToggle) {
    themeToggle.setAttribute("title", label);
    themeToggle.setAttribute("aria-label", label);
  }
  localStorage.setItem("sadham-portfolio-theme", theme);
}

const savedTheme = localStorage.getItem("sadham-portfolio-theme") || "dark";
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });
}

/* AMBIENT POINTER SPOTLIGHT */

const pointerGlow = document.getElementById("pointerGlow");
if (pointerGlow && !prefersReducedMotion) {
  window.addEventListener(
    "pointermove",
    (event) => {
      pointerGlow.style.setProperty("--mx", `${event.clientX}px`);
      pointerGlow.style.setProperty("--my", `${event.clientY}px`);
    },
    { passive: true }
  );
}

/* INTERACTIVE NETWORK CANVAS (YOKI-STYLE MOUSE-MOVE ARROWS) */

const bgNetworkCanvas = document.getElementById("bgNetworkCanvas");
if (bgNetworkCanvas && !prefersReducedMotion) {
  const ctx = bgNetworkCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let nodes = [];
  const mouse = { x: null, y: null };

  function resizeNetworkCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    bgNetworkCanvas.width = width * dpr;
    bgNetworkCanvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.floor((width * height) / 26000), 55);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45 + 0.15,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 1.4,
    }));
  }

  function drawArrow(x1, y1, x2, y2, color, lineWidth, headLen) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const tipX = x2 - Math.cos(angle) * 6;
    const tipY = y2 - Math.sin(angle) * 6;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(
      tipX - headLen * Math.cos(angle - Math.PI / 6),
      tipY - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      tipX - headLen * Math.cos(angle + Math.PI / 6),
      tipY - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  }

  function drawNetwork() {
    ctx.clearRect(0, 0, width, height);
    const isLight = root.getAttribute("data-theme") === "light";
    const nodeColor = isLight ? "rgba(5, 150, 105, 0.58)" : "rgba(52, 211, 153, 0.72)";
    const lineRGB = isLight ? "5, 150, 105" : "52, 211, 153";
    const maxDist = 155;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x > width + 20) a.x = -20;
      if (a.x < -20) a.x = width + 20;
      if (a.y > height + 20) a.y = -20;
      if (a.y < -20) a.y = height + 20;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        if (dist < maxDist && dist > 26) {
          const alpha = (1 - dist / maxDist) * (isLight ? 0.34 : 0.42);
          const color = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
          if (a.x <= b.x) {
            drawArrow(a.x, a.y, b.x, b.y, color, 1.35, 6);
          } else {
            drawArrow(b.x, b.y, a.x, a.y, color, 1.35, 6);
          }
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        const mdist = Math.hypot(mouse.x - a.x, mouse.y - a.y);
        if (mdist < 190 && mdist > 20) {
          const alpha = (1 - mdist / 190) * (isLight ? 0.55 : 0.65);
          const color = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
          drawArrow(a.x, a.y, mouse.x, mouse.y, color, 1.65, 7.5);
        }
      }

      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawNetwork);
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener("resize", resizeNetworkCanvas, { passive: true });
  resizeNetworkCanvas();
  requestAnimationFrame(drawNetwork);
}

/* SMOOTH BACK TO TOP */

document.querySelectorAll('.back-to-top, header .logo, a[href="#top"]').forEach((el) => {
  el.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
});

/* MOBILE NAVIGATION */

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function closeMenu() {
  if (!navLinks || !menuButton) return;
  navLinks.classList.remove("active");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
}

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "✕" : "☰";
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("active")) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      navLinks.classList.contains("active") &&
      !navLinks.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

/* HERO INTERACTIVE DESIGN STUDIO (MODE + ACCENT TOKEN SWITCHER) */

const inspectorCanvas = document.getElementById("inspectorCanvas");
const modeButtons = document.querySelectorAll(".mode-btn");
const swatchButtons = document.querySelectorAll(".swatch-btn");

if (inspectorCanvas && modeButtons.length) {
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-mode");
      if (!mode) return;

      inspectorCanvas.setAttribute("data-mode", mode);
      modeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });
}

const studioPresets = {
  emerald: {
    chip: "QUICK CARE",
    title: "Quick Care",
    sub: "Instant Slot Booking",
    s1v: "98%",
    s1l: "Task Ease",
    s2v: "1.4s",
    s2l: "Avg. Flow",
    cta: "Confirm Appointment →",
  },
  sky: {
    chip: "FITNESS UX",
    title: "Gym Shark",
    sub: "Workout & Nutrition",
    s1v: "92%",
    s1l: "Daily Streak",
    s2v: "45m",
    s2l: "Avg. Plan",
    cta: "Start Workout →",
  },
  orange: {
    chip: "RENTAL UX",
    title: "Rento Pay",
    sub: "Tech & Office Rentals",
    s1v: "20%",
    s1l: "Top Deals",
    s2v: "₹3.5K",
    s2l: "Starting/Mo",
    cta: "Explore Rentals →",
  },
  violet: {
    chip: "UI SYSTEM",
    title: "Design Kit",
    sub: "Tokens & Components",
    s1v: "100%",
    s1l: "Responsive",
    s2v: "7.2:1",
    s2l: "Contrast",
    cta: "Inspect System →",
  },
};

function applyStudioPreset(accent) {
  const preset = studioPresets[accent];
  if (!preset || !inspectorCanvas) return;

  inspectorCanvas.setAttribute("data-accent", accent);
  const phoneCard = inspectorCanvas.querySelector(".phone-card");
  const updateText = () => {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("phoneChip", preset.chip);
    setText("phoneTitle", preset.title);
    setText("phoneSub", preset.sub);
    setText("phoneStat1Val", preset.s1v);
    setText("phoneStat1Label", preset.s1l);
    setText("phoneStat2Val", preset.s2v);
    setText("phoneStat2Label", preset.s2l);
    setText("phoneCta", preset.cta);
  };

  if (phoneCard && !prefersReducedMotion) {
    phoneCard.classList.add("studio-animating");
    setTimeout(() => {
      updateText();
      phoneCard.classList.remove("studio-animating");
    }, 110);
  } else {
    updateText();
  }

  swatchButtons.forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-accent") === accent);
  });
}

if (inspectorCanvas && swatchButtons.length) {
  swatchButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const accent = btn.getAttribute("data-accent");
      if (!accent) return;
      applyStudioPreset(accent);
    });
  });
}

/* STACKED & SLIDING CASE STUDY DECK */

const caseSlides = Array.from(document.querySelectorAll(".case-slide"));
const deckTabs = Array.from(document.querySelectorAll(".deck-tab"));
const deckPrev = document.getElementById("deckPrev");
const deckNext = document.getElementById("deckNext");
const deckCounter = document.getElementById("deckCounter");
const caseDeck = document.getElementById("caseDeck");

if (caseSlides.length) {
  let activeIndex = 0;
  const total = caseSlides.length;

  function renderDeck(index) {
    activeIndex = (index + total) % total;
    const nextIndex = (activeIndex + 1) % total;
    const prevIndex = (activeIndex - 1 + total) % total;

    caseSlides.forEach((slide, i) => {
      slide.classList.remove("is-active", "is-next", "is-prev");
      if (i === activeIndex) slide.classList.add("is-active");
      else if (i === nextIndex) slide.classList.add("is-next");
      else if (i === prevIndex) slide.classList.add("is-prev");
    });

    deckTabs.forEach((tab, i) => {
      const isSelected = i === activeIndex;
      tab.classList.toggle("active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    if (deckCounter) {
      deckCounter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
  }

  deckTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = Number(tab.getAttribute("data-slide"));
      if (!Number.isNaN(target)) renderDeck(target);
    });
  });

  if (deckPrev) deckPrev.addEventListener("click", () => renderDeck(activeIndex - 1));
  if (deckNext) deckNext.addEventListener("click", () => renderDeck(activeIndex + 1));

  caseSlides.forEach((slide, i) => {
    slide.addEventListener("click", (event) => {
      if (i !== activeIndex) {
        event.preventDefault();
        renderDeck(i);
      }
    });
  });

  // Touch swipe support on mobile
  if (caseDeck) {
    let startX = 0;
    caseDeck.addEventListener(
      "touchstart",
      (event) => {
        startX = event.touches[0].clientX;
      },
      { passive: true }
    );
    caseDeck.addEventListener(
      "touchend",
      (event) => {
        const dx = event.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) {
          renderDeck(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      },
      { passive: true }
    );
  }

  renderDeck(0);
}

/* CONTACT MODAL */

const contactDialog = document.getElementById("contactPopup");
const openContactBtn = document.getElementById("openContactModal");
const closeContactBtn = document.getElementById("closeContactModal");
const closeContactFooterBtn = document.getElementById("closeContactModalBtn");

if (contactDialog && openContactBtn) {
  openContactBtn.addEventListener("click", () => contactDialog.showModal());

  const closeModal = () => contactDialog.close();
  if (closeContactBtn) closeContactBtn.addEventListener("click", closeModal);
  if (closeContactFooterBtn) closeContactFooterBtn.addEventListener("click", closeModal);

  contactDialog.addEventListener("click", (event) => {
    if (event.target === contactDialog) closeModal();
  });
}

/* COPY TO CLIPBOARD */

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy");
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      const original = button.textContent;
      button.textContent = "Copied!";
      setTimeout(() => {
        button.textContent = original;
      }, 1800);
    } catch {
      button.textContent = "Select & Copy";
      setTimeout(() => {
        button.textContent = "Copy";
      }, 1800);
    }
  });
});

/* 3D CARD TILT & MAGNETIC BUTTONS */

if (!prefersReducedMotion && hasFinePointer) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (event) => {
      const rect = btn.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.18;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  /* SUBTLE COVER PARALLAX MOTION (PORTRAIT KEPT CLEAN & STABLE) */

  document.querySelectorAll(".project-cover-wrap").forEach((wrap) => {
    const img = wrap.querySelector(".project-cover");
    if (!img) return;
    wrap.addEventListener("mousemove", (event) => {
      const rect = wrap.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      img.style.transform = `translate3d(${(-x * 12).toFixed(1)}px, ${(-y * 12).toFixed(1)}px, 0) scale(1.06)`;
    });
    wrap.addEventListener("mouseleave", () => {
      img.style.transform = "";
    });
  });
}

/* CUSTOM CURSOR FOLLOWER */

const customCursor = document.getElementById("customCursor");
const cursorDot = customCursor ? customCursor.querySelector(".cursor-dot") : null;
const cursorRing = customCursor ? customCursor.querySelector(".cursor-ring") : null;

if (!prefersReducedMotion && hasFinePointer && customCursor && cursorDot && cursorRing) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let ringX = targetX;
  let ringY = targetY;
  let active = false;

  const animateCursor = () => {
    const dx = targetX - ringX;
    const dy = targetY - ringY;
    ringX += dx * 0.14;
    ringY += dy * 0.14;

    cursorDot.style.left = `${targetX}px`;
    cursorDot.style.top = `${targetY}px`;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;

    requestAnimationFrame(animateCursor);
  };

  requestAnimationFrame(animateCursor);

  document.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!active) {
      ringX = targetX;
      ringY = targetY;
      active = true;
      customCursor.classList.add("is-visible");
    }
  });

  document.addEventListener("mouseleave", () => {
    active = false;
    customCursor.classList.remove("is-visible");
  });

  document.addEventListener("mousedown", (event) => {
    customCursor.classList.add("is-pressed");
    const ripple = document.createElement("span");
    ripple.className = "cursor-ripple";
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });

  document.addEventListener("mouseup", () => customCursor.classList.remove("is-pressed"));

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("mouseenter", () => {
      customCursor.classList.add("is-card");
      customCursor.classList.remove("is-hover");
    });
    card.addEventListener("mouseleave", () => customCursor.classList.remove("is-card"));
  });

  document.querySelectorAll("a, button").forEach((el) => {
    if (el.closest(".project-card")) return;
    el.addEventListener("mouseenter", () => customCursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => customCursor.classList.remove("is-hover"));
  });
}

/* SCROLL-TRIGGERED REVEAL */

const revealTargets = document.querySelectorAll(
  ".section-header, .case-deck, .process-step, .about-intro, .about-facts, .editorial-row, .skill-row, .more-designs, .contact-stage"
);

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries, obs) => {
      let batchIndex = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${Math.min(batchIndex * 75, 300)}ms`;
          batchIndex += 1;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
}
