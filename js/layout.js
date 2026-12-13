/* =====================================================================
   Shared header and footer. Edit the links here ONCE and every page updates.
   Each page has <body data-page="home"> (or services, contact, ...) so the
   current page is highlighted. Pages need <div id="site-header"></div> and
   <div id="site-footer"></div>.
   ===================================================================== */
(function () {
  "use strict";

  var NAV = [
    ["home", "Home", "index.html"],
    ["services", "Services", "services.html"],
    ["templates", "Templates", "templates.html"],
    ["digital", "Digital products", "digital-products.html"],
    ["portfolio", "Portfolio", "portfolio.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"]
  ];

  var page = document.body.getAttribute("data-page") || "";

  var items = NAV.map(function (n) {
    var cur = n[0] === page ? ' aria-current="page"' : "";
    return '<li><a href="' + n[2] + '"' + cur + ">" + n[1] + "</a></li>";
  }).join("");

  var header =
    '<header class="site-header"><div class="container header-inner">' +
    '<a class="brand" href="index.html" aria-label="Hakim Creative Studio, home">' +
    '<img class="brand-logo" src="assets/images/brand/logo.svg" width="38" height="38" alt="" /><span class="brand-name">Hakim Creative <span class="brand-accent">Studio</span></span></a>' +
    '<button class="menu-toggle" id="menuToggle" type="button" aria-expanded="false" aria-controls="siteNav">' +
    '<span class="menu-bars" aria-hidden="true"><span></span><span></span><span></span></span><span class="menu-label">Menu</span></button>' +
    '<nav class="site-nav" id="siteNav" aria-label="Main navigation"><ul class="nav-list">' + items +
    '<li class="nav-cta"><a href="contact.html">Request a Quote</a></li></ul></nav></div></header>';

  var footer =
    '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
    '<div class="footer-brand"><a class="brand" href="index.html" aria-label="Hakim Creative Studio, home">' +
    '<img class="brand-logo" src="assets/images/brand/logo.svg" width="38" height="38" alt="" /><span class="brand-name">Hakim Creative <span class="brand-accent">Studio</span></span></a>' +
    "<p>Website development, ready-made website templates and downloadable digital resources.</p><p class=\"footer-tag\">Design <i aria-hidden=\"true\">&bull;</i> Develop <i aria-hidden=\"true\">&bull;</i> Grow</p></div>" +
    '<nav aria-label="Website studio"><h2>Website studio</h2><ul>' +
    '<li><a href="services.html">Services</a></li>' +
    '<li><a href="templates.html">Website templates</a></li>' +
    '<li><a href="portfolio.html">Portfolio</a></li>' +
    '<li><a href="contact.html">Request a Quote</a></li></ul></nav>' +
    '<nav aria-label="Digital products"><h2>Digital products</h2><ul>' +
    '<li><a href="digital-products.html">All digital products</a></li>' +
    '<li><a href="licence.html">Licence terms</a></li>' +
    '<li><a href="about.html">About the studio</a></li></ul></nav>' +
    "<div><h2>Contact</h2><ul>" +
    '<li><a href="https://wa.me/" data-wa target="_blank" rel="noopener">WhatsApp</a></li>' +
    '<li data-email-wrap><a href="mailto:" data-email-link data-email-subject="Website enquiry"><span data-email-text>Email</span></a></li></ul>' +
    '<h2 style="margin-top:26px">Legal</h2><ul>' +
    '<li><a href="privacy.html">Privacy Policy</a></li>' +
    '<li><a href="terms.html">Terms and Conditions</a></li>' +
    '<li><a href="refund-policy.html">Refund Policy</a></li></ul></div></div>' +
    '<div class="footer-bottom"><span>&copy; <span data-year>2026</span> Hakim Creative Studio. All rights reserved.</span>' +
    "<span>Dubai, UAE</span></div></div></footer>";

  var h = document.getElementById("site-header");
  var f = document.getElementById("site-footer");
  if (h) { h.outerHTML = header; }
  if (f) { f.outerHTML = footer; }
})();
