/* ==========================================================================
   BULK ORDER QUOTE PAGE SCRIPT (quote.js)
   ==========================================================================
   Frontend-only wholesale quotation workspace:
   1. Pre-fills "Product Required" from URL query param (?product=product-name).
   2. Supports quick Order Type selector chips & sample product demo links.
   3. Updates the Live Enquiry Brief sidebar & readiness meter in real time.
   4. Validates required fields, phone number, and email address.
   5. Generates prefilled WhatsApp (wa.me/919824066368) and mailto:
      (blisspolymers@yahoo.co.in) actions — does NOT save submissions to a
      database.
   ========================================================================== */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919824066368";
  const QUOTE_EMAIL = "blisspolymers@yahoo.co.in";

  function formatProductParam(rawValue) {
    const cleaned = rawValue.replace(/\+/g, " ").trim();
    if (!cleaned) return "";

    const acronyms = new Set(["hdpe", "ldpe", "pp", "pvc", "pet", "abs", "pe"]);
    if (/^[a-z0-9-_]+$/i.test(cleaned) && (cleaned.includes("-") || cleaned.includes("_"))) {
      return cleaned
        .split(/[-_]+/)
        .filter(Boolean)
        .map((word) => {
          const lower = word.toLowerCase();
          if (acronyms.has(lower)) return lower.toUpperCase();
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join(" ");
    }
    return cleaned;
  }

  function setFieldError(fieldWrapper, errorEl, message) {
    if (!fieldWrapper || !errorEl) return;
    const input = fieldWrapper.querySelector("input, select, textarea");
    if (message) {
      fieldWrapper.classList.add("quote-field-invalid");
      errorEl.textContent = message;
      if (input) input.setAttribute("aria-invalid", "true");
    } else {
      fieldWrapper.classList.remove("quote-field-invalid");
      errorEl.textContent = "";
      if (input) input.removeAttribute("aria-invalid");
    }
  }

  function isValidPhone(value) {
    const trimmed = value.trim();
    if (!/^[+\d][\d\s\-()]{8,20}$/.test(trimmed)) return false;
    const digitsOnly = trimmed.replace(/\D/g, "");
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("quote-form");
    const prefillNote = document.getElementById("quote-prefill-note");
    const summaryError = document.getElementById("quote-summary-error");
    const successPanel = document.getElementById("quote-success-panel");
    const summaryBox = document.getElementById("quote-summary-box");
    const whatsappLink = document.getElementById("quote-whatsapp-link");
    const emailLink = document.getElementById("quote-email-link");
    const copyBtn = document.getElementById("quote-copy-btn");
    const copyStatus = document.getElementById("quote-copy-status");
    const editBtn = document.getElementById("quote-edit-btn");

    // Live brief sidebar refs
    const meterFill = document.getElementById("quote-meter-fill");
    const meterLabel = document.getElementById("quote-meter-label");
    const liveType = document.getElementById("live-order-type");
    const liveName = document.getElementById("live-name");
    const liveCompany = document.getElementById("live-company");
    const liveProduct = document.getElementById("live-product");
    const liveQty = document.getElementById("live-qty");
    const liveLocation = document.getElementById("live-location");

    if (!form) return;

    let selectedOrderType = "Bulk Stock";

    const fields = {
      fullName: {
        input: document.getElementById("quote-full-name"),
        wrap: document.getElementById("wrap-full-name"),
        error: document.getElementById("err-full-name"),
        validate: (val) => {
          if (!val.trim()) return "Please enter your full name.";
          if (val.trim().length < 2) return "Full name must be at least 2 characters.";
          return "";
        },
      },
      companyName: {
        input: document.getElementById("quote-company"),
        wrap: document.getElementById("wrap-company"),
        error: document.getElementById("err-company"),
        validate: (val) => (!val.trim() ? "Please enter your company or shop name." : ""),
      },
      phone: {
        input: document.getElementById("quote-phone"),
        wrap: document.getElementById("wrap-phone"),
        error: document.getElementById("err-phone"),
        validate: (val) => {
          if (!val.trim()) return "Please enter a contact phone number.";
          if (!isValidPhone(val)) return "Enter a valid phone number (10 to 15 digits).";
          return "";
        },
      },
      email: {
        input: document.getElementById("quote-email"),
        wrap: document.getElementById("wrap-email"),
        error: document.getElementById("err-email"),
        validate: (val) => {
          if (!val.trim()) return "Please enter your email address.";
          if (!isValidEmail(val)) return "Please enter a valid email address (e.g. name@company.com).";
          return "";
        },
      },
      product: {
        input: document.getElementById("quote-product"),
        wrap: document.getElementById("wrap-product"),
        error: document.getElementById("err-product"),
        validate: (val) => (!val.trim() ? "Please specify the product required." : ""),
      },
      quantity: {
        input: document.getElementById("quote-quantity"),
        wrap: document.getElementById("wrap-quantity"),
        error: document.getElementById("err-quantity"),
        validate: (val) => {
          if (!val.trim()) return "Please enter the estimated quantity required.";
          if (!/\d/.test(val)) return "Include a numeric quantity (e.g. 500 units or 20 cartons).";
          return "";
        },
      },
      location: {
        input: document.getElementById("quote-location"),
        wrap: document.getElementById("wrap-location"),
        error: document.getElementById("err-location"),
        validate: (val) => (!val.trim() ? "Please enter your delivery city or location." : ""),
      },
      notes: {
        input: document.getElementById("quote-notes"),
        wrap: null,
        error: null,
        validate: () => "",
      },
    };

    const requiredFields = [
      fields.fullName,
      fields.companyName,
      fields.phone,
      fields.email,
      fields.product,
      fields.quantity,
      fields.location,
    ];

    function updateLiveBrief() {
      const validCount = requiredFields.filter(
        (f) => f.input && f.validate(f.input.value) === ""
      ).length;
      const pct = Math.round((validCount / requiredFields.length) * 100);

      if (meterFill) meterFill.style.width = `${pct}%`;
      if (meterLabel) meterLabel.textContent = `${validCount} / ${requiredFields.length} required ready`;
      if (liveType) liveType.textContent = selectedOrderType;
      if (liveName) liveName.textContent = fields.fullName.input.value.trim() || "—";
      if (liveCompany) liveCompany.textContent = fields.companyName.input.value.trim() || "—";
      if (liveProduct) liveProduct.textContent = fields.product.input.value.trim() || "—";
      if (liveQty) liveQty.textContent = fields.quantity.input.value.trim() || "—";
      if (liveLocation) liveLocation.textContent = fields.location.input.value.trim() || "—";
    }

    // Order type pill buttons
    const typeButtons = Array.from(document.querySelectorAll("[data-quote-type]"));
    typeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedOrderType = btn.getAttribute("data-quote-type") || "Bulk Stock";
        typeButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });
        updateLiveBrief();
      });
    });

    // Quick-fill sample product chips (smoothly demonstrates ?product= workflow)
    document.querySelectorAll("[data-quote-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = btn.getAttribute("data-quote-preset") || "";
        const formatted = formatProductParam(raw);
        if (fields.product.input && formatted) {
          fields.product.input.value = formatted;
          setFieldError(fields.product.wrap, fields.product.error, "");
          if (prefillNote) {
            prefillNote.hidden = false;
            prefillNote.textContent = `Product selected: "${formatted}". You can edit this before submitting.`;
          }
          updateLiveBrief();
          form.hidden = false;
          if (successPanel) successPanel.hidden = true;
          fields.product.input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    // Pre-populate Product Required from ?product= URL parameter
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get("product");
    if (productParam && fields.product.input) {
      const formatted = formatProductParam(productParam);
      if (formatted) {
        fields.product.input.value = formatted;
        if (prefillNote) {
          prefillNote.hidden = false;
          prefillNote.textContent = `Product pre-filled from link: "${formatted}". You can edit this before submitting.`;
        }
      }
    }

    // Live updates & inline error clearing
    Object.values(fields).forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("input", () => {
        if (field.wrap && field.wrap.classList.contains("quote-field-invalid")) {
          setFieldError(field.wrap, field.error, field.validate(field.input.value));
        }
        updateLiveBrief();
      });
      if (field.wrap) {
        field.input.addEventListener("blur", () => {
          if (field.input.value.trim()) {
            setFieldError(field.wrap, field.error, field.validate(field.input.value));
          }
        });
      }
    });

    updateLiveBrief();

    let lastMessage = "";

    // Submit handler (frontend-only dispatch via WhatsApp or Email)
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalid = null;
      let errorCount = 0;

      requiredFields.forEach((field) => {
        const errMsg = field.validate(field.input.value);
        setFieldError(field.wrap, field.error, errMsg);
        if (errMsg) {
          errorCount += 1;
          if (!firstInvalid) firstInvalid = field.input;
        }
      });

      if (errorCount > 0) {
        if (summaryError) {
          summaryError.hidden = false;
          summaryError.textContent = `Please review and correct the ${errorCount} highlighted field${errorCount === 1 ? "" : "s"} before continuing.`;
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (summaryError) {
        summaryError.hidden = true;
        summaryError.textContent = "";
      }

      const fullName = fields.fullName.input.value.trim();
      const companyName = fields.companyName.input.value.trim();
      const phone = fields.phone.input.value.trim();
      const email = fields.email.input.value.trim();
      const product = fields.product.input.value.trim();
      const quantity = fields.quantity.input.value.trim();
      const location = fields.location.input.value.trim();
      const notes = fields.notes.input ? fields.notes.input.value.trim() : "";

      const lines = [
        "Hello Bliss Polymers,",
        "I would like to request a bulk wholesale quotation.",
        "",
        `Order Type: ${selectedOrderType}`,
        `Full Name: ${fullName}`,
        `Company / Shop: ${companyName}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Product Required: ${product}`,
        `Quantity Required: ${quantity}`,
        `Delivery Location: ${location}`,
        `Additional Requirements: ${notes || "None specified"}`,
      ];

      lastMessage = lines.join("\n");

      const encodedMsg = encodeURIComponent(lastMessage);
      const emailSubject = encodeURIComponent(`Bulk Quote Request — ${product} (${companyName})`);

      if (summaryBox) summaryBox.textContent = lastMessage;
      if (whatsappLink) whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
      if (emailLink) emailLink.href = `mailto:${QUOTE_EMAIL}?subject=${emailSubject}&body=${encodedMsg}`;
      if (copyStatus) copyStatus.textContent = "";

      form.hidden = true;
      if (prefillNote) prefillNote.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (copyBtn && copyStatus) {
      copyBtn.addEventListener("click", async () => {
        if (!lastMessage) return;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(lastMessage);
          } else {
            const temp = document.createElement("textarea");
            temp.value = lastMessage;
            temp.setAttribute("readonly", "");
            temp.className = "bp-sr-only";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          copyStatus.textContent = "Enquiry summary copied to clipboard.";
        } catch {
          copyStatus.textContent = "Unable to copy automatically — please select and copy the text above.";
        }
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        if (successPanel) successPanel.hidden = true;
        form.hidden = false;
        if (fields.fullName.input) fields.fullName.input.focus();
      });
    }

    form.addEventListener("reset", () => {
      requiredFields.forEach((field) => setFieldError(field.wrap, field.error, ""));
      if (summaryError) {
        summaryError.hidden = true;
        summaryError.textContent = "";
      }
      window.setTimeout(updateLiveBrief, 0);
    });
  });
})();
