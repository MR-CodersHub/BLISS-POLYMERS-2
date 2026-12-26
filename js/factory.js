/* ==========================================================================
   FACTORY & QUALITY PAGE SCRIPT (factory.js)
   ==========================================================================
   Powers:
   1. Interactive 4-Stage Deep-Dive Tab Explorer
   2. Accessible Factory Gallery Lightbox (Prev / Next / Keyboard / Counter)
   ========================================================================== */

(function () {
  "use strict";

  function initStageTabs() {
    document.querySelectorAll("[data-bp-tabs]").forEach((group) => {
      const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
      const panels = tabs
        .map((t) => document.getElementById(t.getAttribute("aria-controls")))
        .filter(Boolean);

      const activate = (index) => {
        tabs.forEach((tab, idx) => {
          const selected = idx === index;
          tab.setAttribute("aria-selected", String(selected));
          tab.tabIndex = selected ? 0 : -1;
          if (panels[idx]) panels[idx].hidden = !selected;
        });
      };

      tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => activate(idx));
        tab.addEventListener("keydown", (event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            const next = (idx + 1) % tabs.length;
            activate(next);
            tabs[next].focus();
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            const prev = (idx - 1 + tabs.length) % tabs.length;
            activate(prev);
            tabs[prev].focus();
          }
        });
      });

      // Allow step ribbon links to jump to & activate a matching tab
      document.querySelectorAll("[data-factory-jump-tab]").forEach((link) => {
        link.addEventListener("click", () => {
          const targetIdx = Number(link.getAttribute("data-factory-jump-tab"));
          if (!Number.isNaN(targetIdx) && targetIdx >= 0 && targetIdx < tabs.length) {
            activate(targetIdx);
          }
        });
      });
    });
  }

  function initLightbox() {
    const lightbox = document.getElementById("factory-lightbox");
    const imgEl = document.getElementById("factory-lightbox-img");
    const captionEl = document.getElementById("factory-lightbox-caption");
    const countEl = document.getElementById("factory-lightbox-count");
    const prevBtn = document.getElementById("factory-lightbox-prev");
    const nextBtn = document.getElementById("factory-lightbox-next");
    const closeBtn = document.getElementById("factory-lightbox-close");
    const triggers = Array.from(document.querySelectorAll("[data-factory-lightbox]"));

    if (!lightbox || !imgEl || !captionEl || !closeBtn || triggers.length === 0) return;

    let currentIndex = 0;
    let lastFocused = null;

    const showAt = (index) => {
      currentIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[currentIndex];
      imgEl.src = trigger.getAttribute("data-src") || "";
      imgEl.alt = trigger.getAttribute("data-alt") || "Factory visual";
      captionEl.textContent = trigger.getAttribute("data-caption") || imgEl.alt;
      if (countEl) {
        countEl.textContent = `${currentIndex + 1} / ${triggers.length}`;
      }
    };

    const openLightbox = (index, trigger) => {
      lastFocused = trigger;
      showAt(index);
      lightbox.hidden = false;
      document.body.classList.add("bp-nav-open");
      closeBtn.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      imgEl.src = "";
      document.body.classList.remove("bp-nav-open");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    triggers.forEach((btn, idx) => {
      btn.addEventListener("click", () => openLightbox(idx, btn));
    });

    if (prevBtn) prevBtn.addEventListener("click", () => showAt(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showAt(currentIndex + 1));
    closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showAt(currentIndex - 1);
      if (event.key === "ArrowRight") showAt(currentIndex + 1);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStageTabs();
    initLightbox();
  });
})();
