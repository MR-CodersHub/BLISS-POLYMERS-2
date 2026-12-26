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

  function initGalleryFilters() {
    const grid = document.getElementById("factory-gallery-grid");
    const countLabel = document.getElementById("factory-gallery-count");
    const buttons = Array.from(document.querySelectorAll("[data-gallery-filter]"));
    const items = Array.from(document.querySelectorAll("[data-gallery-category]"));

    if (!grid || buttons.length === 0 || items.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-gallery-filter") || "all";
        let visibleCount = 0;

        buttons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        items.forEach((item) => {
          const category = item.getAttribute("data-gallery-category");
          const show = filter === "all" || category === filter;
          item.hidden = !show;
          if (show) visibleCount += 1;
        });

        grid.classList.toggle("is-filtered", filter !== "all");
        grid.classList.toggle("is-single", visibleCount === 1);

        if (countLabel) {
          countLabel.textContent = `Showing 0${visibleCount} of 0${items.length} frames`;
        }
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
    const allTriggers = Array.from(document.querySelectorAll("[data-factory-lightbox]"));

    if (!lightbox || !imgEl || !captionEl || !closeBtn || allTriggers.length === 0) return;

    let activeList = allTriggers;
    let currentIndex = 0;
    let lastFocused = null;

    const getVisibleTriggers = () => allTriggers.filter((el) => !el.hidden);

    const showAt = (index) => {
      if (activeList.length === 0) return;
      currentIndex = (index + activeList.length) % activeList.length;
      const trigger = activeList[currentIndex];
      imgEl.src = trigger.getAttribute("data-src") || "";
      imgEl.alt = trigger.getAttribute("data-alt") || "Factory visual";
      captionEl.textContent = trigger.getAttribute("data-caption") || imgEl.alt;
      if (countEl) {
        countEl.textContent = `${currentIndex + 1} / ${activeList.length}`;
      }
    };

    const openLightbox = (trigger) => {
      activeList = getVisibleTriggers();
      const idx = activeList.indexOf(trigger);
      lastFocused = trigger;
      showAt(idx >= 0 ? idx : 0);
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

    allTriggers.forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn));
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
    initGalleryFilters();
    initLightbox();
  });
})();
