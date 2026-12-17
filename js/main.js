/* =====================================================================
   Hakim Creative Studio — shared behaviour
   WhatsApp and email links, mobile menu, footer year, contact form.
   Load order on every page: config.js, layout.js, main.js
   ===================================================================== */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};

  /* ---------- WhatsApp ---------- */
  function numberIsValid() {
    return /^[1-9]\d{7,14}$/.test(String(CFG.whatsappNumber || ""));
  }
  function waLink(message) {
    var text = message || CFG.defaultWhatsAppMessage || "";
    return "https://wa.me/" + CFG.whatsappNumber + "?text=" + encodeURIComponent(text);
  }
  function initWhatsApp() {
    var warned = false;
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      if (numberIsValid()) {
        a.setAttribute("href", waLink(a.getAttribute("data-wa-message")));
      } else {
        a.setAttribute("href", "contact.html");
        a.removeAttribute("target");
        if (!warned) { console.warn("[Hakim Creative Studio] whatsappNumber in js/config.js is not set."); warned = true; }
      }
    });
  }

  /* ---------- Email ---------- */
  function emailIsValid() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(CFG.email || ""));
  }
  function initEmail() {
    var ok = emailIsValid();
    document.querySelectorAll("[data-email-link]").forEach(function (a) {
      if (ok) {
        var subject = a.getAttribute("data-email-subject") || "Website enquiry";
        a.setAttribute("href", "mailto:" + CFG.email + "?subject=" + encodeURIComponent(subject));
      } else {
        // No valid email in config.js: hide the email link instead of showing a broken one.
        var wrap = a.closest("[data-email-wrap]") || a;
        wrap.hidden = true;
      }
    });
    document.querySelectorAll("[data-email-text]").forEach(function (el) {
      if (ok) { el.textContent = CFG.email; }
    });
    document.querySelectorAll("[data-response-time]").forEach(function (el) {
      if (CFG.responseTime) { el.textContent = CFG.responseTime; }
    });
  }

  /* ---------- Package prices (from config.js) ---------- */
  function initPackages() {
    var pk = CFG.packages || {};
    document.querySelectorAll("[data-pkg-price]").forEach(function (el) {
      var v = pk[el.getAttribute("data-pkg-price")];
      el.textContent = (typeof v === "number") ? "From " + (CFG.currency || "AED") + " " + v.toLocaleString("en-US") : "Price on request";
    });
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var toggle = document.getElementById("menuToggle");
    var nav = document.getElementById("siteNav");
    if (!toggle || !nav) { return; }
    var label = toggle.querySelector(".menu-label");
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (label) { label.textContent = open ? "Close" : "Menu"; }
    }
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) { setOpen(false); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 1060) { setOpen(false); } });
  }

  function initYear() {
    var y = new Date().getFullYear();
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = y; });
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    var form = document.getElementById("enquiryForm");
    if (!form) { return; }
    var status = document.getElementById("formStatus");
    var emailBtn = document.getElementById("emailEnquiry");
    var note = document.getElementById("formNote");
    var usesEndpoint = !!CFG.formEndpoint;

    // Preselect a service from the link, e.g. contact.html?service=redesign
    var map = { business: "Business website", landing: "Landing page", multipage: "Multi-page website",
                redesign: "Website redesign", maintenance: "Website maintenance" };
    var wanted = map[new URLSearchParams(window.location.search).get("service")];
    if (wanted && form.elements.service) { form.elements.service.value = wanted; }

    if (note && usesEndpoint) {
      note.innerHTML = 'Your enquiry is sent through a form service and used only to reply. See the <a class="text-link" href="privacy.html">Privacy Policy</a>.';
    }
    if (emailBtn && !emailIsValid()) { emailBtn.hidden = true; }

    function show(msg, isError) {
      status.textContent = msg;
      status.className = "form-status is-visible" + (isError ? " is-error" : "");
    }
    function val(name) { var el = form.elements[name]; return el ? String(el.value).trim() : ""; }

    function buildMessage() {
      return [
        "Hello Hakim Creative Studio, I would like a quotation.",
        "",
        "Name: " + val("name"),
        "Service: " + (val("service") || "Not specified"),
        (val("email") ? "Email: " + val("email") : ""),
        "",
        "About my project:",
        val("message")
      ].join("\n");
    }

    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        if (!form.reportValidity()) { return; }
        window.location.href = "mailto:" + CFG.email +
          "?subject=" + encodeURIComponent("Website enquiry from " + val("name")) +
          "&body=" + encodeURIComponent(buildMessage());
        show("Your email app should open with the enquiry filled in. Press send there to deliver it.", false);
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) { return; }
      if (val("website")) { return; } // honeypot: real people leave it empty

      if (usesEndpoint) {
        show("Sending…", false);
        fetch(CFG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({ name: val("name"), email: val("email"), service: val("service"), message: val("message") })
        }).then(function (r) {
          if (!r.ok) { throw new Error("HTTP " + r.status); }
          form.reset();
          show("Thank you. Your enquiry has been sent.", false);
        }).catch(function () {
          show("The form could not send your enquiry. Please use the WhatsApp or email buttons instead.", true);
        });
        return;
      }

      if (!numberIsValid()) { show("WhatsApp is not set up yet. Please use the email button instead.", true); return; }
      var url = waLink(buildMessage());
      var w = window.open(url, "_blank", "noopener");
      if (w) {
        show("WhatsApp should open with your enquiry filled in. Nothing is sent until you press send there.", false);
      } else {
        status.textContent = "";
        var a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = "noopener"; a.className = "text-link";
        a.textContent = "Open WhatsApp with my enquiry";
        status.className = "form-status is-visible";
        status.appendChild(a);
      }
    });
  }

  window.HCS = { waLink: waLink, refresh: function () { initWhatsApp(); initEmail(); } };

  function start() { initWhatsApp(); initEmail(); initPackages(); initNav(); initYear(); initContactForm(); }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
})();


  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : "Send";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      // Collect all input fields from your form as query parameters
      const formData = new FormData(form);
      const params = new URLSearchParams();
      for (const [key, value] of formData.entries()) {
        params.append(key, value);
      }

      const webhookUrl = https://trycloudflare.com{params.toString()};

      try {
        const response = await fetch(webhookUrl, { method: "GET" });

        if (response.ok) {
          alert("Thank you! Your inquiry was sent—check your email shortly for our reply.");
          form.reset();
        } else {
          alert("Something went wrong sending your request. Please try again.");
        }
      } catch (err) {
        console.error("Webhook error:", err);
        alert("Could not connect to the server. Make sure the tunnel is running.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  });
