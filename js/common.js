/* ==========================================================================
   BLISS POLYMERS — SHARED JAVASCRIPT (common.js)
   ==========================================================================
   Official shared vanilla JS utilities for all Bliss Polymers pages.
   TEAM RULE: Do NOT overwrite this file with page-specific logic.
   Create a separate script (e.g., js/products.js) for page-specific features.
   ========================================================================== */

(function () {
  "use strict";

  const onReady = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  };

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  function initHeaderScroll() {
    const header = document.querySelector("[data-bp-header]");
    if (!header) return;

    const updateState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    updateState();
    window.addEventListener("scroll", updateState, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Active Navigation Link Highlighting (Relative Path Safe)
     ------------------------------------------------------------------------ */
  function initActiveNav() {
    const rawPath = window.location.pathname.split("/").pop();
    const currentFile = (rawPath || "index.html").toLowerCase();
    const links = document.querySelectorAll(".bp-nav-link, .bp-mobile-nav-link");

    links.forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http")) return;

      const targetFile = href.split("#")[0].split("?")[0].split("/").pop().toLowerCase();
      const isActive = targetFile === currentFile;

      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Hamburger Menu Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.querySelector("[data-bp-menu-toggle]");
    const drawer = document.querySelector("[data-bp-mobile-drawer]");
    const backdrop = document.querySelector("[data-bp-mobile-backdrop]");
    const closeBtn = document.querySelector("[data-bp-menu-close]");

    if (!toggle || !drawer || !backdrop) return;

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    let lastFocused = null;

    const openMenu = () => {
      lastFocused = document.activeElement;
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      backdrop.classList.add("is-open");
      document.body.classList.add("bp-nav-open");

      const firstFocusable = drawer.querySelector(focusableSelector);
      if (firstFocusable) firstFocusable.focus();
    };

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      backdrop.classList.remove("is-open");
      document.body.classList.remove("bp-nav-open");

      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeMenu);
    }

    backdrop.addEventListener("click", closeMenu);

    drawer.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (!drawer.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (event.key === "Tab") {
        const focusables = Array.from(drawer.querySelectorAll(focusableSelector));
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    const mqDesktop = window.matchMedia("(min-width: 961px)");
    const handleResize = (e) => {
      if (e.matches && drawer.classList.contains("is-open")) {
        closeMenu();
      }
    };

    if (typeof mqDesktop.addEventListener === "function") {
      mqDesktop.addEventListener("change", handleResize);
    }
  }

  /* ------------------------------------------------------------------------
     4. Reusable Accordion Component
     ------------------------------------------------------------------------ */
  function initAccordions() {
    const groups = document.querySelectorAll("[data-bp-accordion]");

    groups.forEach((group) => {
      const singleOpen = group.getAttribute("data-bp-accordion") !== "multi";
      const triggers = Array.from(group.querySelectorAll(".bp-accordion-trigger"));

      triggers.forEach((trigger) => {
        const panelId = trigger.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const initialOpen = trigger.getAttribute("aria-expanded") === "true";
        panel.hidden = !initialOpen;

        trigger.addEventListener("click", () => {
          const isExpanded = trigger.getAttribute("aria-expanded") === "true";

          if (singleOpen && !isExpanded) {
            triggers.forEach((other) => {
              const otherId = other.getAttribute("aria-controls");
              const otherPanel = otherId ? document.getElementById(otherId) : null;
              other.setAttribute("aria-expanded", "false");
              if (otherPanel) otherPanel.hidden = true;
            });
          }

          trigger.setAttribute("aria-expanded", String(!isExpanded));
          panel.hidden = isExpanded;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Subtle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll("[data-bp-reveal]");
    if (items.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Dynamic Footer Copyright Year
     ------------------------------------------------------------------------ */
  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-bp-year]").forEach((el) => {
      el.textContent = year;
    });
  }

  /* ------------------------------------------------------------------------
     7. Lightweight Back-to-Top Links
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    document.querySelectorAll("[data-bp-top]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({
          top: 0,
          behavior: prefersReduced ? "auto" : "smooth",
        });
      });
    });
  }

  onReady(() => {
    initHeaderScroll();
    initActiveNav();
    initMobileMenu();
    initAccordions();
    initScrollReveal();
    initYear();
    initBackToTop();
  });
})();
