/* =====================================================================
   Catalogue engine. Reads data/products.json and draws:
   - the shop pages (templates.html, digital-products.html) with filters,
   - the product page (product.html?id=...),
   - the "featured" block on the home page.
   You normally never edit this file. Add products in data/products.json.
   ===================================================================== */
(function () {
  "use strict";

  var PLACEHOLDER = "PAYHIP_URL_GOES_HERE";

  /* ---------- Small helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }
  function has(list) { return Array.isArray(list) && list.length > 0; }

  function priceText(p) {
    if (typeof p.price !== "number") { return null; }
    return (p.currency || "AED") + " " + p.price.toLocaleString("en-US");
  }

  // A product can be bought ONLY if all three are true. This is the safety rule:
  // no invented or placeholder link can ever become a Buy button.
  function hasRealUrl(p) { return /^https:\/\/([a-z0-9-]+\.)?payhip\.com\//i.test(String(p.payhipUrl || "")); }
  function isPurchasable(p) {
    var ok = p.status === "available" && hasRealUrl(p) && typeof p.price === "number";
    if (p.status === "available" && !ok) {
      console.warn("[Hakim Creative Studio] '" + p.id + "' is set to 'available' but is missing a real Payhip URL (" + PLACEHOLDER + " is not a link) or a numeric price, so it is shown as not yet available.");
    }
    return ok;
  }

  function load() {
    return fetch("data/products.json", { cache: "no-cache" }).then(function (r) {
      if (!r.ok) { throw new Error("HTTP " + r.status); }
      return r.json();
    }).then(function (d) {
      return (d.products || []).filter(function (p) { return p.status !== "hidden"; });
    });
  }

  function showError(root) {
    root.textContent = "";
    var box = el("div", "empty-state");
    box.appendChild(el("h2", "", "The catalogue could not load"));
    box.appendChild(el("p", "", "If you opened this file by double-clicking it, use VS Code's Live Server instead (browsers block reading data files from a local file). If this is the live website, please try again shortly or contact us."));
    root.appendChild(box);
  }

  /* ---------- Cover (image if it loads, otherwise a designed CSS cover) ---------- */
  function cssCover(p) {
    var c = el("div", "cover" + (p.tone === "ivory" || p.tone === "gold" ? " cover--" + p.tone : ""));
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", "Cover for " + p.name);
    c.appendChild(el("span", "cover-title", p.name));
    return c;
  }
  function cover(p) {
    if (!p.cover) { return cssCover(p); }
    var img = el("img", "cover-img");
    img.src = p.cover; img.alt = "Cover for " + p.name; img.loading = "lazy"; img.width = 1200; img.height = 900;
    img.addEventListener("error", function () { if (img.parentNode) { img.parentNode.replaceChild(cssCover(p), img); } });
    return img;
  }

  function badges(p) {
    var b = el("div", "badges");
    b.appendChild(el("span", "badge", p.category));
    if (p.status === "coming-soon") { b.appendChild(el("span", "badge badge--gold", "Coming soon")); }
    if (p.sample) { b.appendChild(el("span", "badge", "Sample listing")); }
    return b;
  }
  function detailHref(p) { return "product.html?id=" + encodeURIComponent(p.id); }

  function buyButton(p, label) {
    if (isPurchasable(p)) {
      var a = el("a", "btn btn-primary", label || "Buy now");
      a.href = p.payhipUrl; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", "Buy " + p.name + " on Payhip (opens in a new tab)");
      return a;
    }
    var s = el("span", "btn btn-outline is-disabled", p.status === "coming-soon" ? "Coming soon" : "Not yet available");
    s.setAttribute("aria-disabled", "true");
    return s;
  }

  /* ---------- Product card ---------- */
  function card(p) {
    var a = el("article", "product-card");
    a.appendChild(cover(p));
    var body = el("div", "product-body");
    body.appendChild(badges(p));
    var h = el("h3"); var l = el("a", "", p.name); l.href = detailHref(p); h.appendChild(l);
    body.appendChild(h);
    body.appendChild(el("p", "", p.short));
    var pt = priceText(p);
    body.appendChild(el("p", pt ? "price" : "price price--tba", pt || "Price to be announced"));
    var act = el("div", "product-actions");
    var d = el("a", "btn btn-outline", "View details"); d.href = detailHref(p);
    d.setAttribute("aria-label", "View details for " + p.name);
    act.appendChild(d);
    if (p.previewUrl) {
      var pv = el("a", "btn btn-outline", "Live preview"); pv.href = p.previewUrl; pv.target = "_blank"; pv.rel = "noopener";
      pv.setAttribute("aria-label", "Live preview of " + p.name + " (opens in a new tab)");
      act.appendChild(pv);
    }
    act.appendChild(buyButton(p));
    body.appendChild(act);
    a.appendChild(body);
    return a;
  }

  /* ---------- Shop page with filters ---------- */
  function renderShop(root, products) {
    var division = root.getAttribute("data-division");
    var list = products.filter(function (p) { return p.division === division; });
    root.textContent = "";

    if (!list.length) {
      var e = el("div", "empty-state");
      e.appendChild(el("h2", "", "Products are in preparation"));
      e.appendChild(el("p", "", "Nothing is listed here yet. Products appear once they are finished. Contact us if you would like to hear when the first ones are ready."));
      var c = el("a", "btn btn-primary", "Contact us"); c.href = "contact.html";
      e.appendChild(c);
      root.appendChild(e);
      return;
    }

    var cats = [];
    list.forEach(function (p) { if (cats.indexOf(p.category) === -1) { cats.push(p.category); } });
    var state = { cat: "All", q: "" };

    var bar = el("div", "filters");
    var chips = el("div", "chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Filter by category");
    var search = el("div", "search");
    var input = el("input"); input.type = "search"; input.placeholder = "Search products"; input.setAttribute("aria-label", "Search products");
    search.appendChild(input);

    var grid = el("div", "product-grid");
    var count = el("p", "result-count"); count.setAttribute("role", "status"); count.setAttribute("aria-live", "polite");

    function draw() {
      grid.textContent = "";
      var q = state.q.toLowerCase();
      var shown = list.filter(function (p) {
        var inCat = state.cat === "All" || p.category === state.cat;
        var hay = (p.name + " " + p.short + " " + p.category).toLowerCase();
        return inCat && (!q || hay.indexOf(q) !== -1);
      });
      count.textContent = shown.length + (shown.length === 1 ? " product" : " products");
      if (!shown.length) {
        var e2 = el("div", "empty-state");
        e2.appendChild(el("h3", "", "No products match"));
        e2.appendChild(el("p", "", "Try a different category or search term."));
        var r = el("button", "btn btn-outline", "Clear filters"); r.type = "button";
        r.addEventListener("click", function () { state.cat = "All"; state.q = ""; input.value = ""; syncChips(); draw(); });
        e2.appendChild(r);
        grid.appendChild(e2);
        return;
      }
      shown.forEach(function (p) { grid.appendChild(card(p)); });
    }
    function syncChips() {
      chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.cat ? "true" : "false"); });
    }
    ["All"].concat(cats).forEach(function (c) {
      var b = el("button", "chip", c); b.type = "button"; b.setAttribute("data-cat", c);
      b.addEventListener("click", function () { state.cat = c; syncChips(); draw(); });
      chips.appendChild(b);
    });
    input.addEventListener("input", function () { state.q = input.value.trim(); draw(); });

    if (cats.length > 1) { bar.appendChild(chips); }
    bar.appendChild(search);
    root.appendChild(bar); root.appendChild(count); root.appendChild(grid);
    syncChips(); draw();
  }

  /* ---------- Product page ---------- */
  function specRow(title, content) {
    var row = el("div", "spec-row");
    row.appendChild(el("h2", "", title));
    var box = el("div");
    if (Array.isArray(content)) {
      if (content.length) {
        var ul = el("ul"); content.forEach(function (t) { ul.appendChild(el("li", "", t)); }); box.appendChild(ul);
      } else { box.appendChild(el("p", "tbc", "To be confirmed before sale.")); }
    } else if (content) {
      box.appendChild(el("p", "", content));
    } else { box.appendChild(el("p", "tbc", "To be confirmed before sale.")); }
    row.appendChild(box);
    return row;
  }

  function renderDetail(root, products) {
    var id = new URLSearchParams(window.location.search).get("id");
    var p = products.filter(function (x) { return x.id === id; })[0];
    root.textContent = "";
    if (!p) {
      document.title = "Product not found | Hakim Creative Studio";
      var e = el("div", "empty-state");
      e.appendChild(el("h1", "", "Product not found"));
      e.appendChild(el("p", "", "That product is not in the catalogue. It may have been renamed or removed."));
      var b1 = el("a", "btn btn-primary", "Website templates"); b1.href = "templates.html";
      var b2 = el("a", "btn btn-outline", "Digital products"); b2.href = "digital-products.html";
      var row = el("div", "btn-row"); row.appendChild(b1); row.appendChild(b2); e.appendChild(row);
      root.appendChild(e);
      return;
    }

    document.title = p.name + " | Hakim Creative Studio";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) { meta.setAttribute("content", p.short + " " + p.category + " from Hakim Creative Studio."); }
    var og = document.querySelector('meta[property="og:title"]'); if (og) { og.setAttribute("content", document.title); }

    var shopHref = p.division === "templates" ? "templates.html" : "digital-products.html";
    var shopName = p.division === "templates" ? "Website templates" : "Digital products";
    var crumbs = el("p", "crumbs");
    var c1 = el("a", "", shopName); c1.href = shopHref;
    crumbs.appendChild(c1); crumbs.appendChild(document.createTextNode("  /  " + p.name));
    root.appendChild(crumbs);

    var grid = el("div", "detail-grid");
    var left = el("div"); left.appendChild(cover(p));
    if (has(p.previews)) {
      var g = el("div", "gallery"); g.style.marginTop = "20px";
      p.previews.forEach(function (pv) {
        var f = el("figure"); var im = el("img"); im.src = pv.src; im.alt = pv.alt || (p.name + " preview"); im.loading = "lazy";
        im.addEventListener("error", function () { f.remove(); });
        f.appendChild(im); if (pv.label) { f.appendChild(el("figcaption", "", pv.label)); }
        g.appendChild(f);
      });
      left.appendChild(g);
    }

    var info = el("div", "detail");
    info.appendChild(badges(p));
    info.appendChild(el("h1", "", p.name));
    info.appendChild(el("p", "lede", p.short));
    var pt = priceText(p);
    info.appendChild(el("p", pt ? "price" : "price price--tba", pt || "Price to be announced"));
    info.appendChild(el("p", "", p.description));

    var notice = el("div", "notice");
    if (isPurchasable(p)) {
      notice.appendChild(el("p", "", "Checkout, payment and file delivery are handled securely by Payhip. After purchase you receive download access" + (p.division === "templates" ? " to a ZIP package with setup documentation." : ".")));
    } else {
      notice.appendChild(el("p", "", "Not for sale yet. " + (p.sample ? "This is a sample listing. " : "") + "It will only be sold through a secure checkout once it is ready, with licence and refund terms published first."));
    }
    info.appendChild(notice);

    var btns = el("div", "btn-row");
    btns.appendChild(buyButton(p, "Buy now on Payhip"));
    if (p.previewUrl) {
      var pv = el("a", "btn btn-outline", "Live preview"); pv.href = p.previewUrl; pv.target = "_blank"; pv.rel = "noopener"; btns.appendChild(pv);
    }
    var ask = el("a", "btn btn-outline", "Ask a question");
    ask.href = "https://wa.me/"; ask.setAttribute("data-wa", ""); ask.target = "_blank"; ask.rel = "noopener";
    ask.setAttribute("data-wa-message", "Hello Hakim Creative Studio, I have a question about \"" + p.name + "\".");
    btns.appendChild(ask);
    info.appendChild(btns);

    grid.appendChild(left); grid.appendChild(info);
    root.appendChild(grid);

    var spec = el("div", "spec");
    spec.appendChild(specRow("What you receive", p.includes));
    spec.appendChild(specRow("File format", p.fileFormat));
    if (p.division === "templates") {
      spec.appendChild(specRow("Pages included", p.pagesIncluded));
      spec.appendChild(specRow("Features", p.features));
      spec.appendChild(specRow("Technology", p.technology));
    }
    spec.appendChild(specRow("Requirements", p.requirements));
    spec.appendChild(specRow("Editing requirements", p.editingRequirements));
    if (p.division === "templates") {
      var inst = specRow("Installation", p.installation);
      var ul = inst.querySelector("ul");
      if (ul) { var ol = el("ol"); while (ul.firstChild) { ol.appendChild(ul.firstChild); } ul.parentNode.replaceChild(ol, ul); }
      spec.appendChild(inst);
    }
    var lic = specRow("Licence", p.licenceSummary);
    var la = el("a", "text-link", "Read the licence terms"); la.href = "licence.html";
    lic.lastChild.appendChild(document.createElement("br")); lic.lastChild.appendChild(la);
    spec.appendChild(lic);
    spec.appendChild(specRow("Third-party assets", p.thirdParty));
    if (!has(p.previews)) { spec.appendChild(specRow("Previews", "Screenshots and previews will be added before sale.")); }
    root.appendChild(spec);

    if (window.HCS) { window.HCS.refresh(); }
  }

  /* ---------- Home page: featured AVAILABLE products only ---------- */
  function renderFeatured(root, products) {
    var items = products.filter(function (p) { return p.featured && isPurchasable(p); }).slice(0, 3);
    if (!items.length) { return; } // keep the honest "in preparation" panels
    root.className = "product-grid";
    root.textContent = "";
    items.forEach(function (p) { root.appendChild(card(p)); });
  }

  function start() {
    var shop = document.getElementById("catalogue");
    var detail = document.getElementById("productDetail");
    var featured = document.getElementById("featuredProducts");
    var root = shop || detail || featured;
    if (!root) { return; }
    load().then(function (products) {
      if (shop) { renderShop(shop, products); }
      if (detail) { renderDetail(detail, products); }
      if (featured) { renderFeatured(featured, products); }
    }).catch(function (err) {
      console.error("[Hakim Creative Studio] products.json failed to load:", err);
      if (shop || detail) { showError(root); }
      // On the home page the static panels simply stay.
    });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
})();
