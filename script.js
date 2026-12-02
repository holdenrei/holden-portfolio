document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  const year = document.getElementById("year");

  if (year) year.textContent = new Date().getFullYear();

  // Small entrance cue for the hero; CSS respects the visitor's reduced-motion setting.
  requestAnimationFrame(() => document.body.classList.add("is-ready"));

  // Give the hero artwork a restrained pointer-following highlight on mouse devices.
  const heroArt = document.querySelector(".hero-art");
  if (heroArt && !window.matchMedia("(hover: none), (pointer: coarse)").matches) {
    heroArt.addEventListener("pointermove", (event) => {
      const rect = heroArt.getBoundingClientRect();
      heroArt.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      heroArt.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    });
    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.removeProperty("--pointer-x");
      heroArt.style.removeProperty("--pointer-y");
    });
  }


  const closeMenu = () => {
    if (!menuButton || !nav) return;
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      menuButton.setAttribute("aria-label", expanded ? "Open menu" : "Close menu");
      nav.classList.toggle("open", !expanded);
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  // Reveal sections as they enter the viewport; keep content visible when reduced motion is preferred.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = document.querySelectorAll(".section-top, .about-grid, .stats-row, .timeline-item, .project-card, .skill-card, .education, .contact-panel");
  if (!reduceMotion && "IntersectionObserver" in window) {
    revealTargets.forEach((element) => element.classList.add("reveal"));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((element) => observer.observe(element));
  }

  // Highlight the current section in the desktop navigation.
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-links a[href^='#']");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Pointer-driven 3D tilt: the logo rotates and catches light without leaving its frame.
  const interactiveLogo = document.getElementById("interactiveLogo");
  if (interactiveLogo) {
    let activePointer = null;
    let keyboardTiltX = 0;
    let keyboardTiltY = 0;

    const applyTilt = (x, y) => {
      const maxTilt = 17;
      const tiltX = Math.max(-maxTilt, Math.min(maxTilt, x));
      const tiltY = Math.max(-maxTilt, Math.min(maxTilt, y));
      interactiveLogo.style.setProperty("--tilt-x", `${tiltX}deg`);
      interactiveLogo.style.setProperty("--tilt-y", `${-tiltY}deg`);
    };

    const resetTilt = () => {
      interactiveLogo.classList.remove("is-dragging", "is-keyboard-tilted");
      interactiveLogo.style.setProperty("--tilt-x", "0deg");
      interactiveLogo.style.setProperty("--tilt-y", "0deg");
      interactiveLogo.style.setProperty("--shine-x", "50%");
      interactiveLogo.style.setProperty("--shine-y", "35%");
    };

    interactiveLogo.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      activePointer = event.pointerId;
      interactiveLogo.setPointerCapture(event.pointerId);
      interactiveLogo.classList.add("is-dragging");
      interactiveLogo.classList.remove("is-keyboard-tilted");
    });

    interactiveLogo.addEventListener("pointermove", (event) => {
      if (activePointer !== event.pointerId) return;
      const rect = interactiveLogo.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      interactiveLogo.style.setProperty("--shine-x", `${x * 100}%`);
      interactiveLogo.style.setProperty("--shine-y", `${y * 100}%`);
      applyTilt((x - .5) * 34, (y - .5) * 34);
    });

    const finishPointer = (event) => {
      if (activePointer !== event.pointerId) return;
      activePointer = null;
      resetTilt();
    };
    interactiveLogo.addEventListener("pointerup", finishPointer);
    interactiveLogo.addEventListener("pointercancel", finishPointer);
    interactiveLogo.addEventListener("lostpointercapture", () => {
      activePointer = null;
      resetTilt();
    });

    interactiveLogo.addEventListener("keydown", (event) => {
      const step = 4;
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "ArrowLeft") keyboardTiltX = Math.max(-16, keyboardTiltX - step);
      if (event.key === "ArrowRight") keyboardTiltX = Math.min(16, keyboardTiltX + step);
      if (event.key === "ArrowUp") keyboardTiltY = Math.max(-16, keyboardTiltY - step);
      if (event.key === "ArrowDown") keyboardTiltY = Math.min(16, keyboardTiltY + step);
      interactiveLogo.classList.add("is-keyboard-tilted");
      applyTilt(keyboardTiltX, keyboardTiltY);
      interactiveLogo.style.setProperty("--shine-x", `${50 + keyboardTiltX * 2}%`);
      interactiveLogo.style.setProperty("--shine-y", `${35 + keyboardTiltY * 2}%`);
    });
    interactiveLogo.addEventListener("keyup", (event) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        keyboardTiltX = 0;
        keyboardTiltY = 0;
        resetTilt();
      }
    });
    interactiveLogo.addEventListener("blur", () => {
      keyboardTiltX = 0;
      keyboardTiltY = 0;
      resetTilt();
    });
  }
});

  // Project demo video: muted looping preview with native fullscreen and Escape-key exit.
  const projectVideo = document.getElementById("projectDemoVideo");
  const videoFrame = document.getElementById("projectVideoFrame");
  const fullscreenButton = document.getElementById("projectVideoFullscreen");

  if (projectVideo && videoFrame && fullscreenButton) {
    const syncFullscreenButton = () => {
      const isFullscreen = document.fullscreenElement === videoFrame;
      fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit project video fullscreen" : "View project video fullscreen");
      fullscreenButton.setAttribute("title", isFullscreen ? "Exit fullscreen" : "View fullscreen");
      const label = fullscreenButton.querySelector(".fullscreen-label");
      if (label) label.textContent = isFullscreen ? "EXIT FULL SCREEN" : "FULL SCREEN";
    };

    fullscreenButton.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement === videoFrame) {
          await document.exitFullscreen();
        } else if (videoFrame.requestFullscreen) {
          await videoFrame.requestFullscreen();
        } else if (projectVideo.webkitEnterFullscreen) {
          projectVideo.webkitEnterFullscreen();
        }
      } catch (error) {
        console.warn("Fullscreen playback is unavailable in this browser.", error);
      }
    });

    document.addEventListener("fullscreenchange", syncFullscreenButton);
    projectVideo.play().catch(() => {
      // Some browsers block autoplay; the visitor can still use the native video context menu.
    });
  }
