# Hakim Creative Studio — website

A static website in plain **HTML, CSS and JavaScript**. No frameworks, no build step, no paid services.
It works on GitHub Pages, including under a repository sub-path (all links are relative).

## Folder structure

```
index.html  services.html  templates.html  digital-products.html  product.html
portfolio.html  about.html  contact.html  licence.html
privacy.html  terms.html  refund-policy.html  404.html
sitemap.xml  robots.txt
data/products.json      ★ the product catalogue (add and edit products here)
css/style.css           colours, fonts and spacing are variables at the top (:root)
js/config.js            ★ WhatsApp number, email, reply-time text, form service URL
js/layout.js            shared header and footer (edit the links once here)
js/main.js              menu, WhatsApp/email links, contact form
js/catalogue.js         draws the shops and product pages from products.json
```

There is no `images/` folder yet and no page needs one. Covers, previews and the favicon are drawn with CSS/SVG.

## Preview it on your computer

1. VS Code: **File → Open Folder…** and choose this folder.
2. Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.
   (Please do not double-click the files: the shop reads `data/products.json`, which browsers block on a local file.)
3. Press **F12** and check the Console tab has no red errors.

## Daily tasks

### Change contact details
Edit `js/config.js`: `whatsappNumber` (digits only, e.g. `971558311047`), `email`, `responseTime`.
Every button and link on the site reads from there.

### Add a product
1. Open `data/products.json`. Copy one whole `{ ... }` product block, paste it after the last one (keep a comma between blocks).
2. Change `id` (lowercase, no spaces, unique), `name`, `division` (`templates` or `digital`), `category`, texts, lists.
3. Save. It appears on the right shop page automatically; the category filter updates itself.

### Make a product buyable (Payhip)
1. Create the product on Payhip and upload the files there. Payhip handles checkout, payment and delivery.
2. In `products.json` for that product set:
   - `"payhipUrl": "https://payhip.com/b/XXXXX"` (paste your real link),
   - `"price": 149` (a number) and `"currency"`,
   - `"status": "available"`,
   - remove `"sample": true`, and fill every list (`includes`, `pagesIncluded`, `features`, `requirements`, `installation`, `thirdParty`, `licenceSummary`) so customers know exactly what they get.
3. **Safety rule:** a Buy button shows only if status is `available` AND price is a number AND the link is a real `https://payhip.com/...` URL. While the URL is `PAYHIP_URL_GOES_HERE`, nothing can be bought, and the browser console warns you.
4. Test the link by clicking Buy on the live page (and do a test purchase in Payhip's own test options before announcing).
5. Optional: Payhip also offers embedded Buy buttons. Check Payhip's current help pages before adding one, and update the Privacy Policy if you do. The plain link used here works without any extra script.

### Hide or remove a product
Set `"status": "hidden"`. It disappears everywhere. `"coming-soon"` shows it but disables buying.

### The six current products are SAMPLES
They are the placeholder products from your earlier site, shown as "Coming soon / Sample listing" with no prices. Replace them with real products or set them to `hidden`.

### Add images (optional, later)
Create these folders and add files, then point to them in `products.json` / the pages:
```
images/products/<product-id>-cover.jpg      1200×900, JPG or WebP, under 200 KB
images/products/<product-id>-desktop.jpg    real screenshots; list them in "previews"
images/portfolio/<project>.jpg              1600×1000 screenshot of each demo (see comment in portfolio.html)
images/about/hakim.jpg                      optional photo (see comment in about.html)
```
Use only paths of files that exist. If a product cover image fails to load, a designed CSS cover is shown instead. Write meaningful `alt` text.

### Connect the contact form (Formspree or Web3Forms)
Right now the form opens WhatsApp or your email app, so no enquiry is ever lost.
To receive submissions automatically: create a free account at Formspree or Web3Forms, create a form, copy its endpoint URL into `formEndpoint` in `js/config.js`, send yourself a test, then edit `privacy.html` to name that service. Check the provider's current free-plan limits and instructions yourself first. Check Web3Forms' format, since it may need its access key in the request; Formspree accepts the JSON the form already sends.

## Before you go live — checklist

- [ ] Run `git checkout -b redesign-creative-studio` and add these files on that branch (not your live branch).
- [ ] Complete every `[square bracket]` in `privacy.html`, `terms.html`, `refund-policy.html`, `licence.html`; get professional advice for UAE requirements; then delete the yellow "Template" banner.
- [ ] Do not sell anything until refund policy and licence terms are finished.
- [ ] Confirm "Technologies" for La Bella and Nexora (see TODO comments in `portfolio.html`).
- [ ] Replace `YOUR-SITE-URL` in `sitemap.xml` and `robots.txt` after publishing; add `<link rel="canonical">` and an Open Graph image to each page when you have a final address and image.
- [ ] Check the live site on your own phone.

## Publish with GitHub Pages
1. Commit on your branch: `git add .` then `git commit -m "Hakim Creative Studio redesign"`, then `git push -u origin redesign-creative-studio`.
2. Review the branch (GitHub Settings → Pages can temporarily serve it, or merge into `main` when you are happy).
3. GitHub Pages file names are **case-sensitive**: keep the lowercase names used here.
4. `404.html` is served automatically for missing pages (its styling may not load for very deep mistyped addresses; that is normal).
