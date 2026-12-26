/* ==========================================================================
   DESIGN SYSTEM SHOWCASE — PAGE-SPECIFIC SCRIPT (design-system.js)
   ==========================================================================
   Interactive helpers strictly for design-system.html:
   - Click-to-copy hex color tokens
   - Preview feedback on the sample bulk quote form
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Copy color hex buttons
    const copyButtons = document.querySelectorAll("[data-ds-copy]");
    copyButtons.forEach((btn) => {
      const originalText = btn.textContent;
      let timerId = null;

      btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-ds-copy");
        if (!value) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement("textarea");
            temp.value = value;
            temp.setAttribute("readonly", "");
            temp.style.position = "absolute";
            temp.style.left = "-9999px";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }

          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          if (timerId) window.clearTimeout(timerId);
          timerId = window.setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove("is-copied");
          }, 1400);
        } catch {
          btn.textContent = value;
        }
      });
    });

    // 2. Sample form preview handler (no backend submission)
    const sampleForm = document.querySelector("[data-ds-sample-form]");
    const statusBox = document.querySelector("[data-ds-form-status]");
    if (sampleForm && statusBox) {
      sampleForm.addEventListener("submit", (event) => {
        event.preventDefault();
        statusBox.hidden = false;
        statusBox.textContent =
          "Design system preview only — wire this form to your Contact page quote handler.";
      });
    }
  });
})();
