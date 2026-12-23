const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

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

/* HERO INTERACTIVE WIREFRAME / HI-FI UI INSPECTOR */

const inspectorCanvas = document.getElementById("inspectorCanvas");
const modeButtons = document.querySelectorAll(".mode-btn");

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

  /* IMAGE MOUSE-MOVE PARALLAX MOTION */

  const attachImageMotion = (container, imgSelector, options = {}) => {
    const { tilt = 6, shift = 14, scale = 1.06, enableTilt = true } = options;
    const img = container.querySelector(imgSelector);
    if (!img) return;

    container.addEventListener("mousemove", (event) => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      if (enableTilt) {
        container.style.transform = `perspective(900px) rotateX(${(-y * tilt).toFixed(2)}deg) rotateY(${(x * tilt).toFixed(2)}deg)`;
      }
      img.style.transform = `translate3d(${(-x * shift).toFixed(1)}px, ${(-y * shift).toFixed(1)}px, 0) scale(${scale})`;
    });

    container.addEventListener("mouseleave", () => {
      if (enableTilt) container.style.transform = "";
      img.style.transform = "";
    });
  };

  document.querySelectorAll(".portrait-frame").forEach((frame) => {
    attachImageMotion(frame, "img", { tilt: 8, shift: 16, scale: 1.06, enableTilt: true });
  });

  document.querySelectorAll(".project-cover-wrap").forEach((wrap) => {
    attachImageMotion(wrap, ".project-cover", { shift: 12, scale: 1.06, enableTilt: false });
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
    ringX += dx * 0.2;
    ringY += dy * 0.2;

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
  ".section-header, .project-card, .process-step, .about-intro, .skill-group, .contact-box"
);

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  revealTargets.forEach((el, index) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${(index % 4) * 65}ms`;
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
}
