/* =====================================================================
   SITE SETTINGS — the ONE file to edit for contact details.
   Every WhatsApp button, email link and the contact form read from here.
   ===================================================================== */

window.SITE_CONFIG = {
  businessName: "Hakim Creative Studio",

  // WhatsApp number in INTERNATIONAL format, digits only (no +, spaces, dashes or leading 0).
  // Carried over from the previous website.
  whatsappNumber: "971558311047",

  // Public contact email. Confirmed by the owner.
  email: "hakimwebsites.ug@gmail.com",

  // Message pre-filled when someone taps a general WhatsApp button.
  defaultWhatsAppMessage:
    "Hello Hakim Creative Studio, I would like to ask about a website for my business.",

  // Shown on the contact page.
  
  responseTime: "We aim to respond within 1–2 business days.",

  // OPTIONAL: form service URL (Formspree or Web3Forms). Leave "" for now:
  // the form then hands the enquiry to WhatsApp or email, so nothing is lost.
  formEndpoint: "",

  // Currency shown before package prices.
  currency: "AED",

  // Package STARTING prices on the home page. Leave null to show "Price on request".
  // To show a price, type a number, e.g.  landing: 399   ->  shows "From AED 399".
  // Only enter prices you have decided on: customers will see them.
  packages: {
    landing: null,
    business: null,
    multipage: null
  }
};
