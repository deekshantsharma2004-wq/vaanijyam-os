/* Vaanijyam copy — category.html + shop.html (Team C)
   Data: data/products.json + data/categories.json loaded at runtime.
   Tolerant normalizer — accepted product fields:
     slug|id, name, price|price_inr, category|categorySlug|collection,
     images[]|gallery[]|photo|image, sizes[] (strings | [label,price,stock]
     | {label|size|name, price, stock, inStock}), description|desc,
     detail|details, care, fabric
   Accepted category fields: slug|id, name|title, image|photo,
     parent|parentSlug, subcategories[]|children[] (objects or slugs).
   Cart: localStorage "vaanijyam_cart" = [{slug,name,price,size,qty,image}] */
(function () {
  "use strict";
  var CART_KEY = "vaanijyam_cart";
  var state = { products: [], categories: [], cat: null, sizes: {}, prices: {}, sort: "featured", q: "" };
  var PRICE_BANDS = [
    { id: "u1000", label: "Under ₹1,000", test: function (p) { return p < 1000; } },
    { id: "1000-1499", label: "₹1,000 – ₹1,499", test: function (p) { return p >= 1000 && p <= 1499; } },
    { id: "1500-1999", label: "₹1,500 – ₹1,999", test: function (p) { return p >= 1500 && p <= 1999; } },
    { id: "2000p", label: "₹2,000 and above", test: function (p) { return p >= 2000; } }
  ];

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function slugify(s) { return String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function humanize(s) { return String(s || "").replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }

  function normSize(s, basePrice) {
    if (typeof s === "string") return { label: s, price: basePrice, stock: null };
    if (Array.isArray(s)) return { label: String(s[0]), price: s[1] != null ? Number(s[1]) : basePrice,
      stock: s[2] != null ? Number(s[2]) : null };
    if (s && typeof s === "object") return {
      label: String(s.label || s.size || s.name || ""),
      price: s.price != null ? Number(s.price) : basePrice,
      stock: s.stock != null ? Number(s.stock) : (s.inStock === false ? 0 : null) };
    return null;
  }
  function normProduct(p) {
    var price = p.price != null ? Number(p.price) : (p.price_inr != null ? Number(p.price_inr) : null);
    var images = p.images || p.gallery || (p.photo ? [p.photo] : (p.image ? [p.image] : []));
    if (typeof images === "string") images = [images];
    var cats = [], catNames = [];
    [p.category, p.categorySlug, p.collection].forEach(function (c) { if (c) { cats.push(slugify(c)); catNames.push(String(c)); } });
    (p.categories || []).forEach(function (c) {
      var n = typeof c === "string" ? c : (c.slug || c.name);
      if (n) { cats.push(slugify(n)); catNames.push(String(n)); } });
    cats = cats.filter(function (c, i) { return cats.indexOf(c) === i; });
    return { slug: p.slug || p.id || slugify(p.name), name: p.name || "", price: price,
      categories: cats, categoryName: p.category || p.collection || "",
      categoryNames: catNames.join(" ").toLowerCase(),
      images: images.filter(Boolean),
      sizes: (p.sizes || []).map(function (s) { return normSize(s, price); }).filter(function (s) { return s && s.label; }) };
  }
  function normCategory(c) {
    if (typeof c === "string") return { slug: slugify(c), name: c, image: "", parent: "", children: [] };
    return { slug: c.slug || c.id || slugify(c.name || c.title), name: c.name || c.title || humanize(c.slug || c.id),
      image: c.image || c.photo || "", parent: c.parent || c.parentSlug ? slugify(c.parent || c.parentSlug) : "",
      children: (c.subcategories || c.children || []).map(normCategory) };
  }
  function flattenCats(list, parent, out) {
    list.forEach(function (c) { if (parent && !c.parent) c.parent = parent; out.push(c);
      flattenCats(c.children || [], c.slug, out); });
    return out;
  }

  /* ---- cart ---- */
  function readCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function cartCount() { return readCart().reduce(function (n, i) { return n + (i.qty || 1); }, 0); }
  function paintCartCount() { var n = cartCount();
    document.querySelectorAll("[data-cart-count],[data-bag-count]")
    .forEach(function (el) { el.textContent = n; el.hidden = n === 0; }); }
  function addToCart(p, size) {
    var price = size && size.price != null ? size.price : p.price;
    var item = { slug: p.slug, name: p.name, price: price, size: size ? size.label : "",
      qty: 1, image: p.images[0] || "" };
    if (window.VaanijyamCart) window.VaanijyamCart.add(item);
    else {
      var cart = readCart();
      var found = cart.filter(function (i) { return i.slug === item.slug && i.size === item.size; })[0];
      if (found) found.qty = (found.qty || 1) + 1; else cart.push(item);
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
    paintCartCount(); document.dispatchEvent(new Event("vaanijyam:cart-changed"));
  }
  /* ---- wishlist (this device only) ---- */
  var WISH_KEY = "vaanijyam_wishlist";
  function readWish() { try { var r = JSON.parse(localStorage.getItem(WISH_KEY)); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function inWish(slug) { return readWish().some(function (i) { return i.slug === slug; }); }
  function toggleWish(p) {
    var items = readWish(), has = items.some(function (i) { return i.slug === p.slug; });
    items = has ? items.filter(function (i) { return i.slug !== p.slug; })
      : items.concat([{ slug: p.slug, name: p.name, price: p.price, image: p.images[0] || "" }]);
    try { localStorage.setItem(WISH_KEY, JSON.stringify(items)); } catch (e) {}
    return !has;
  }
  function toast(msg) { var t = $("#toast"); if (!t) return; t.textContent = msg;
    t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600); }

  /* ---- Quick Buy: single size adds directly; multiple sizes open a picker ---- */
  function quickBuy(p) {
    var avail = p.sizes.filter(function (s) { return s.stock === null || s.stock > 0; });
    if (!p.sizes.length) { addToCart(p, null); toast(p.name + " added to your bag."); return; }
    if (!avail.length) { toast(p.name + " is out of stock in every size."); return; }
    if (avail.length === 1) { addToCart(p, avail[0]); toast(p.name + " (" + avail[0].label + ") added to your bag."); return; }
    openSizePicker(p, avail);
  }
  function openSizePicker(p, avail) {
    closeSizePicker();
    var wrap = document.createElement("div"); wrap.className = "qb-overlay"; wrap.id = "qb-overlay";
    wrap.innerHTML = '<div class="qb-box" role="dialog" aria-modal="true" aria-label="Choose a size for ' + esc(p.name) + '">' +
      "<h2>" + esc(p.name) + "</h2><p>" + money(p.price) + " — choose a size</p>" +
      '<div class="qb-sizes">' + p.sizes.map(function (s) {
        var out = s.stock !== null && s.stock <= 0;
        return '<button type="button" class="size-pill" data-size="' + esc(s.label) + '"' + (out ? " disabled" : "") + ">" +
          esc(s.label) + (out ? " (out of stock)" : "") + "</button>"; }).join("") + "</div>" +
      '<button type="button" class="qb-cancel">Cancel</button></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (e) { if (e.target === wrap || e.target.closest(".qb-cancel")) closeSizePicker(); });
    wrap.querySelectorAll("[data-size]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var s = avail.filter(function (x) { return x.label === btn.dataset.size; })[0];
        addToCart(p, s); closeSizePicker(); toast(p.name + " (" + s.label + ") added to your bag.");
      });
    });
    var first = wrap.querySelector(".size-pill:not([disabled])"); if (first) first.focus();
  }
  function closeSizePicker() { var o = $("#qb-overlay"); if (o) o.remove(); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSizePicker(); });

  /* ---- filtering / sorting ---- */
  function inScope() {
    if (!state.cat) return state.products.slice();
    var slugs = {}; slugs[state.cat.slug] = 1;
    state.categories.forEach(function (c) { if (c.parent === state.cat.slug) slugs[c.slug] = 1; });
    return state.products.filter(function (p) {
      return p.categories.some(function (c) { return slugs[c]; }); });
  }
  function visible() {
    var sizeSel = Object.keys(state.sizes).filter(function (k) { return state.sizes[k]; });
    var priceSel = PRICE_BANDS.filter(function (b) { return state.prices[b.id]; });
    var q = state.q.trim().toLowerCase();
    var list = inScope().filter(function (p) {
      if (q && p.name.toLowerCase().indexOf(q) === -1 &&
          p.categoryNames.indexOf(q) === -1 &&
          p.slug.replace(/-/g, " ").indexOf(q) === -1) return false;
      if (sizeSel.length && !p.sizes.some(function (s) { return sizeSel.indexOf(s.label) !== -1; })) return false;
      if (priceSel.length && (p.price == null || !priceSel.some(function (b) { return b.test(p.price); }))) return false;
      return true;
    });
    if (state.sort === "price-asc") list.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
    else if (state.sort === "price-desc") list.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    else if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return list;
  }

  /* ---- render ---- */
  function card(p) {
    var img = p.images[0]
      ? '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">'
      : '<span class="photo-placeholder card-noimg"><b>' + esc(p.name) + '</b><small>Photo unavailable</small></span>';
    var wished = inWish(p.slug);
    var heart = '<button type="button" class="wish-btn" data-wish="' + esc(p.slug) + '" aria-pressed="' + wished +
      '" aria-label="' + (wished ? "Remove " : "Save ") + esc(p.name) + (wished ? " from" : " to") + ' wishlist">' +
      '<svg viewBox="0 0 24 24"><path d="M12 20.5C6 16.5 3 13.3 3 9.6 3 7 5 5 7.5 5c1.8 0 3.5 1 4.5 2.6C13 6 14.7 5 16.5 5 19 5 21 7 21 9.6c0 3.7-3 6.9-9 10.9z"/></svg></button>';
    var sizes = p.sizes.length
      ? '<p class="card-meta">' + esc(p.sizes.map(function (s) { return s.label; }).join(" · ")) + "</p>" : "";
    return '<article class="card"><div class="card-photo"><a href="product.html?slug=' +
      encodeURIComponent(p.slug) + '" aria-label="' + esc(p.name) + '">' + img + "</a>" + heart +
      '<button type="button" class="quick-buy" data-quickbuy="' + esc(p.slug) + '">Quick Buy</button></div>' +
      '<div class="card-body"><h3 class="card-name"><a href="product.html?slug=' +
      encodeURIComponent(p.slug) + '">' + esc(p.name) + "</a></h3>" +
      (p.price != null ? '<p class="card-price">' + money(p.price) + "</p>" : "") + sizes +
      "</div></article>";
  }
  function paintFilterToggle() {
    var btn = $("#filters-toggle"); if (!btn) return;
    var n = Object.keys(state.sizes).filter(function (k) { return state.sizes[k]; }).length +
      Object.keys(state.prices).filter(function (k) { return state.prices[k]; }).length;
    btn.textContent = n ? "Filters (" + n + " active)" : "Filters";
  }
  function renderGrid() {
    paintFilterToggle();
    var list = visible(), grid = $("#product-grid");
    $("#result-count").textContent = list.length + (list.length === 1 ? " product" : " products");
    grid.innerHTML = list.length ? list.map(card).join("")
      : '<p class="empty-note">No products match these filters. <button type="button" class="link-btn" id="clear-filters-2">Clear filters</button></p>';
    grid.querySelectorAll("[data-quickbuy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = state.products.filter(function (x) { return x.slug === btn.dataset.quickbuy; })[0];
        if (p) quickBuy(p);
      });
    });
    grid.querySelectorAll("[data-wish]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = state.products.filter(function (x) { return x.slug === btn.dataset.wish; })[0];
        if (!p) return;
        var now = toggleWish(p);
        btn.setAttribute("aria-pressed", String(now));
        toast(now ? p.name + " saved to your wishlist." : p.name + " removed from your wishlist.");
      });
    });
    var c2 = $("#clear-filters-2"); if (c2) c2.addEventListener("click", clearFilters);
  }
  function renderFilters() {
    var scope = inScope(), sizeSet = [];
    scope.forEach(function (p) { p.sizes.forEach(function (s) {
      if (sizeSet.indexOf(s.label) === -1) sizeSet.push(s.label); }); });
    var order = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL", "7XL"];
    sizeSet.sort(function (a, b) {
      var ia = order.indexOf(a.split(" ")[0]), ib = order.indexOf(b.split(" ")[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b); });
    $("#size-filters").innerHTML = sizeSet.length ? sizeSet.map(function (s) {
      return '<label class="filter-opt"><input type="checkbox" data-size-filter="' + esc(s) + '"> ' + esc(s) + "</label>";
    }).join("") : '<p class="empty-note">No sizes listed.</p>';
    $("#price-filters").innerHTML = PRICE_BANDS.filter(function (b) {
      return scope.some(function (p) { return p.price != null && b.test(p.price); });
    }).map(function (b) {
      return '<label class="filter-opt"><input type="checkbox" data-price-filter="' + b.id + '"> ' + b.label + "</label>";
    }).join("");
    document.querySelectorAll("[data-size-filter]").forEach(function (cb) {
      cb.addEventListener("change", function () { state.sizes[cb.dataset.sizeFilter] = cb.checked; renderGrid(); }); });
    document.querySelectorAll("[data-price-filter]").forEach(function (cb) {
      cb.addEventListener("change", function () { state.prices[cb.dataset.priceFilter] = cb.checked; renderGrid(); }); });
  }
  function renderSubcats() {
    var strip = $("#subcat-strip"); if (!strip) return;
    var subs = state.cat
      ? state.categories.filter(function (c) { return c.parent === state.cat.slug; })
      : state.categories.filter(function (c) { return !c.parent; });
    if (!subs.length) { strip.hidden = true; return; }
    strip.hidden = false;
    strip.innerHTML = subs.map(function (c) {
      var img = c.image ? '<img src="' + esc(c.image) + '" alt="' + esc(c.name) + '" loading="lazy">'
        : '<span class="subcat-initial" aria-hidden="true">' + esc(c.name.charAt(0)) + "</span>";
      return '<a class="subcat" href="category.html?cat=' + encodeURIComponent(c.slug) + '">' +
        '<span class="subcat-circle">' + img + "</span><span>" + esc(c.name) + "</span></a>";
    }).join("");
  }
  function clearFilters() {
    state.sizes = {}; state.prices = {}; state.q = ""; state.sort = "featured";
    document.querySelectorAll("[data-size-filter],[data-price-filter]").forEach(function (cb) { cb.checked = false; });
    var s = $("#cat-search"); if (s) s.value = "";
    var sort = $("#sort-select"); if (sort) sort.value = "featured";
    renderGrid();
  }

  function init() {
    paintCartCount();
    var toggle = $(".nav-toggle"), nav = $("#mainnav");
    if (toggle && nav) toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", open); });
    var params = new URLSearchParams(location.search), catSlug = params.get("cat");
    if (params.get("q")) { state.q = params.get("q"); var si = $("#cat-search"); if (si) si.value = state.q; }
    Promise.all([
      fetch("data/products.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch("data/categories.json").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      var rawP = Array.isArray(res[0]) ? res[0] : (res[0].products || []);
      var rawC = Array.isArray(res[1]) ? res[1] : (res[1].categories || []);
      state.products = rawP.map(normProduct);
      state.categories = flattenCats(rawC.map(normCategory), "", []);
      if (catSlug) {
        state.cat = state.categories.filter(function (c) { return c.slug === slugify(catSlug); })[0] ||
          { slug: slugify(catSlug), name: humanize(catSlug) };
        document.title = state.cat.name + " — Vaanijyam, Jaipur";
        $("#page-title").textContent = state.cat.name;
        $("#breadcrumb").innerHTML = '<a href="index.html">Home</a> <span aria-hidden="true">/</span> ' +
          "<span aria-current=\"page\">" + esc(state.cat.name) + "</span>";
        var search = $("#cat-search");
        if (search) search.placeholder = "Search in " + state.cat.name;
      }
      renderSubcats(); renderFilters(); renderGrid();
    }).catch(function () {
      $("#product-grid").innerHTML = '<p class="empty-note">Products could not be loaded. ' +
        'Please order on WhatsApp: <a href="https://wa.me/917426877067">+91-7426877067</a>.</p>';
      $("#result-count").textContent = "";
    });
    var search = $("#cat-search");
    if (search) search.addEventListener("input", function () { state.q = search.value; renderGrid(); });
    var sort = $("#sort-select");
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; renderGrid(); });
    var clear = $("#clear-filters"); if (clear) clear.addEventListener("click", clearFilters);
    var ft = $("#filters-toggle"), fp = $("#filters-panel");
    if (ft && fp) ft.addEventListener("click", function () {
      var open = fp.classList.toggle("open");
      ft.setAttribute("aria-expanded", String(open));
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
