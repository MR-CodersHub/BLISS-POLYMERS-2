/* ==========================================================================
   CONTACT PAGE SCRIPT (contact.js)
   ==========================================================================
   Powers:
   1. Copy-to-clipboard buttons on contact placeholder cards
   2. Enquiry Prep segmented tab switcher (Before Calling / Email / Visit)
   ========================================================================== */

(function () {
  "use strict";

  function initCopyButtons() {
    document.querySelectorAll("[data-contact-copy]").forEach((btn) => {
      const originalLabel = btn.textContent;
      let timerId = null;

      btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-contact-copy");
        if (!value) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement("textarea");
            temp.value = value;
            temp.setAttribute("readonly", "");
            temp.className = "bp-sr-only";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          if (timerId) window.clearTimeout(timerId);
          timerId = window.setTimeout(() => {
            btn.textContent = originalLabel;
            btn.classList.remove("is-copied");
          }, 1500);
        } catch {
          btn.textContent = "Select & Copy";
        }
      });
    });
  }

  function initPrepTabs() {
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
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCopyButtons();
    initPrepTabs();
  });
})();
