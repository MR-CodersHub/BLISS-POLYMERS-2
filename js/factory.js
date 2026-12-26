/* ==========================================================================
   FACTORY & QUALITY PAGE SCRIPT (factory.js)
   ==========================================================================
   Lightweight accessible lightbox viewer for the Factory Image Gallery.
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const lightbox = document.getElementById("factory-lightbox");
    const imgEl = document.getElementById("factory-lightbox-img");
    const captionEl = document.getElementById("factory-lightbox-caption");
    const closeBtn = document.getElementById("factory-lightbox-close");
    const triggers = document.querySelectorAll("[data-factory-lightbox]");

    if (!lightbox || !imgEl || !captionEl || !closeBtn || triggers.length === 0) return;

    let lastFocused = null;

    const openLightbox = (trigger) => {
      const src = trigger.getAttribute("data-src");
      const alt = trigger.getAttribute("data-alt") || "Factory preview";
      const caption = trigger.getAttribute("data-caption") || alt;
      if (!src) return;

      lastFocused = trigger;
      imgEl.src = src;
      imgEl.alt = alt;
      captionEl.textContent = caption;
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

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn));
    });

    closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  });
})();
