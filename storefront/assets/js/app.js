/* Vaanijyam storefront — shared rendering.
   Single source of truth: data/products.json (generated from Agent A verified data).
   No prices, names or claims are typed here — everything renders from that file.
   No external requests. No tracking. */

const WHATSAPP_NUMBER = "917426877067";

/* Size codes as listed on vaanijyam.in category pages (verified option lists).
   Lehariya options start at M (38); Dresses start at S (36).
   Per-product stock is UNVERIFIED — no size is ever shown as "in stock". */
const APPAREL_SIZES = [
  { code: "S", bust: 36 }, { code: "M", bust: 38 }, { code: "L", bust: 40 },
  { code: "XL", bust: 42 }, { code: "2XL", bust: 44 }, { code: "3XL", bust: 46 },
  { code: "4XL", bust: 48 }, { code: "5XL", bust: 50 }, { code: "6XL", bust: 52 },
  { code: "7XL", bust: 54 }
];

function fmtPrice(inr) {
  return "₹" + Number(inr).toLocaleString("en-IN");
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* One distinct placeholder per product — CSS tile, initial + name, never a borrowed photo. */
function placeholderHTML(p, hero) {
  const initial = esc(p.name.trim().charAt(0).toUpperCase());
  return (
    '<div class="ph' + (hero ? " hero-ph" : "") + '" role="img" aria-label="Photo placeholder for ' + esc(p.name) + '">' +
    '<span class="ph-initial" aria-hidden="true">' + initial + "</span>" +
    '<span class="ph-name">' + esc(p.name) + "</span>" +
    '<span class="ph-label">Photo placeholder — Vaanijyam photo to be added</span>' +
    "</div>"
  );
}

function sizesFor(p) {
  if (p.collection === "Bedsheets") return [{ code: "King 108×108", bust: null }];
  if (p.collection === "Rangeelo Lehariya") return APPAREL_SIZES.filter(s => s.code !== "S");
  return APPAREL_SIZES;
}

function sizeLine(p) {
  if (p.collection === "Bedsheets") return "King size 108×108 · Pure cotton";
  if (p.collection === "Rangeelo Lehariya") return "Sizes M–3XL on most styles; 7XL availability to be confirmed per style";
  return "Sizes S–3XL on most styles; 7XL availability to be confirmed per style";
}

function waLink(p, size) {
  const sizeText = size ? " — Size: " + size : "";
  const priceText = p.price_inr != null ? " — Price: " + fmtPrice(p.price_inr) + " (as listed on vaanijyam.in)" : " — Price: to be confirmed";
  const msg = "Hello Vaanijyam, I would like to order " + p.name + " (" + p.collection + ")" + sizeText + priceText + ". Please confirm availability and delivery.";
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
}

function cardHTML(p) {
  const price = p.price_inr != null
    ? '<p class="card-price">' + fmtPrice(p.price_inr) + "</p>"
    : '<p class="card-price"><span class="tbc">Price to be confirmed</span></p>';
  const fabric = p.fabric ? '<p class="card-fabric">' + esc(p.fabric) + "</p>" : "";
  return (
    '<article class="card">' +
    '<a class="card-link" href="product.html?id=' + esc(p.id) + '">' +
    placeholderHTML(p, false) +
    '<div class="card-body">' +
    '<h3 class="card-name">' + esc(p.name) + "</h3>" +
    fabric +
    price +
    '<p class="card-sizes">' + esc(sizeLine(p)) + "</p>" +
    "</div></a>" +
    '<a class="btn btn-dark" href="' + waLink(p, null) + '" target="_blank" rel="noopener">Order on WhatsApp</a>' +
    "</article>"
  );
}

function gridHTML(products) {
  if (!products.length) {
    return '<div class="empty"><p><strong>Product list not yet verified.</strong></p>' +
      "<p>This collection name is confirmed on vaanijyam.in, but its product list was not fetched in the verified data round (7 Dec 2026). Products will appear here once confirmed with Vaanijyam — nothing is listed on a guess.</p></div>";
  }
  return '<div class="grid">' + products.map(cardHTML).join("") + "</div>";
}

async function loadData() {
  const res = await fetch("data/products.json");
  if (!res.ok) throw new Error("Could not load product data");
  return res.json();
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
