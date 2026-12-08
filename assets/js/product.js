/* Vaanijyam copy — product.html (Team C)
   Data: data/products.json + data/categories.json loaded at runtime.
   Expected product fields (tolerant normalizer):
     slug|id, name, price|price_inr, category|categorySlug|collection,
     images[]|gallery[]|photo|image,
     sizes[] (strings | [label,price,stock] | {label|size|name,price,stock,inStock}),
     description|desc, detail|details, care, fabric, ship|shipping, info, help
   Category fields: slug|id, name|title (for the human breadcrumb).
   Cart: localStorage "vaanijyam_cart" = [{slug,name,price,size,qty,image}] */
(function () {
  "use strict";
  var CART_KEY = "vaanijyam_cart";
  var WHATSAPP = "917426877067"; /* +91-7426877067 */
  var POLICY = {
    ship: "Cash on Delivery is available. Delivery timeline and charges are confirmed at checkout, " +
      "or on WhatsApp at +91-7426877067 before you order.",
    info: "Exchanges and returns are accepted on non-sale items within 7 days of receiving your order. " +
      "Refunds are issued as store credit for the full amount. Cash on Delivery is available.",
    help: "For help with sizing, orders or exchanges, message us on WhatsApp at +91-7426877067 " +
      "or call the same number."
  };
  var product = null, selectedSize = null, qty = 1;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function slugify(s) { return String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function humanize(s) { return String(s || "").replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  /* Published copy sometimes arrives as one run-on string; split sentences into lines. */
  function paragraphs(text) {
    if (!text) return "";
    var parts = Array.isArray(text) ? text : String(text).split(/\n+/);
    return parts.filter(Boolean).map(function (t) { return "<p>" + esc(t.trim()) + "</p>"; }).join("");
  }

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
    /* Live infoSections (DETAIL/CARE/SHIP/INFO/HELP). The published email is
       dropped: the live site spells it two ways and the inbox is unverified. */
    var sections = {};
    (p.infoSections || []).forEach(function (s) {
      if (s && s.label && s.contentText) sections[String(s.label).toUpperCase()] =
        String(s.contentText).replace(/\u00a0/g, " ").replace(/[^\s|]+@[^\s|]+/g, "").replace(/\|\s*$/gm, "").trim();
    });
    return { slug: p.slug || p.id || slugify(p.name), name: p.name || "", price: price,
      categorySlug: slugify(p.categorySlug || p.category || p.collection || ""),
      categoryName: p.category || p.collection || "",
      images: images.filter(Boolean),
      sizes: (p.sizes || []).map(function (s) { return normSize(s, price); })
        .filter(function (s) { return s && s.label; }),
      description: p.description || p.desc || "",
      detail: p.detail || p.details || sections.DETAIL || "",
      care: p.care || sections.CARE || "", fabric: p.fabric || null,
      ship: p.ship || p.shipping || sections.SHIP || "",
      info: p.info || sections.INFO || "", help: p.help || sections.HELP || "",
      whyUs: sections["WHY US?"] || "",
      totalStock: p.totalStock != null ? Number(p.totalStock) : null };
  }

  function readCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function paintCartCount() {
    var n = readCart().reduce(function (a, i) { return a + (i.qty || 1); }, 0);
    document.querySelectorAll("[data-cart-count],[data-bag-count]")
      .forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
  }
  function addToCart() {
    var sizeLabel = selectedSize ? selectedSize.label : "";
    var price = selectedSize && selectedSize.price != null ? selectedSize.price : product.price;
    var item = { slug: product.slug, name: product.name, price: price, size: sizeLabel,
      qty: qty, image: product.images[0] || "" };
    if (window.VaanijyamCart) window.VaanijyamCart.add(item);
    else {
      var cart = readCart();
      var found = cart.filter(function (i) { return i.slug === item.slug && i.size === item.size; })[0];
      if (found) found.qty = Math.min(10, (found.qty || 1) + qty); else cart.push(item);
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
    paintCartCount(); document.dispatchEvent(new Event("vaanijyam:cart-changed"));
  }
  function toast(msg) { var t = $("#toast"); if (!t) return; t.textContent = msg;
    t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600); }
  function currentPrice() {
    return selectedSize && selectedSize.price != null ? selectedSize.price : product.price; }
  function requireSize() {
    if (product.sizes.length && !selectedSize) {
      toast("Please choose a size first.");
      var el = $("#size-options"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  }
  /* Qty cap: the selected size's stock, and never above the cart's cap of 10. */
  function maxQty() {
    var stock = selectedSize ? selectedSize.stock
      : (product && !product.sizes.length ? product.totalStock : null);
    return stock != null && stock > 0 ? Math.min(stock, 10) : 10;
  }
  function paintQty() {
    qty = Math.max(1, Math.min(qty, maxQty()));
    var out = $("#qty-value"); if (out) out.textContent = qty;
    var dec = $("#qty-dec"), inc = $("#qty-inc");
    if (dec) dec.disabled = qty <= 1;
    if (inc) inc.disabled = qty >= maxQty();
  }
  function updateWhatsApp() {
    var price = currentPrice();
    var msg = "Hello Vaanijyam, I would like to order " + product.name +
      (price != null ? " (" + money(price) + ")" : "") +
      (selectedSize ? ", size " + selectedSize.label : "") +
      (qty > 1 ? ", qty " + qty : "") + ".";
    $("#whatsapp-order").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  }

  function render(p, categories) {
    product = p;
    document.title = p.name + (p.price != null ? " — " + money(p.price) : "") + " — Vaanijyam, Jaipur";
    var cat = categories.filter(function (c) { return slugify(c.slug || c.id || c.name) === p.categorySlug; })[0];
    var catName = (cat && (cat.name || cat.title)) || p.categoryName || humanize(p.categorySlug);
    $("#breadcrumb").innerHTML = '<a href="index.html">Home</a>' +
      (catName ? ' <span aria-hidden="true">/</span> <a href="category.html?cat=' +
        encodeURIComponent(p.categorySlug) + '">' + esc(catName) + "</a>" : "") +
      ' <span aria-hidden="true">/</span> <span aria-current="page">' + esc(p.name) + "</span>";

    /* Gallery: every image in the data, main image + thumbnails. */
    var main = $("#gallery-main"), thumbs = $("#gallery-thumbs");
    if (p.images.length) {
      main.innerHTML = '<img id="gallery-img" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '">';
      thumbs.innerHTML = p.images.map(function (src, i) {
        return '<button type="button" class="thumb' + (i === 0 ? " active" : "") + '" data-src="' + esc(src) +
          '" aria-label="View photo ' + (i + 1) + " of " + esc(p.name) + '">' +
          '<img src="' + esc(src) + '" alt="' + esc(p.name) + '" loading="lazy"></button>';
      }).join("");
      thumbs.hidden = p.images.length < 2;
      thumbs.querySelectorAll(".thumb").forEach(function (btn) {
        btn.addEventListener("click", function () {
          $("#gallery-img").src = btn.dataset.src;
          thumbs.querySelectorAll(".thumb").forEach(function (b) { b.classList.toggle("active", b === btn); });
        });
      });
    } else {
      main.innerHTML = '<span class="photo-placeholder"><b>' + esc(p.name) + '</b><small>Photo unavailable</small></span>';
      thumbs.hidden = true;
    }

    $("#product-name").textContent = p.name;
    $("#product-price").textContent = p.price != null ? money(p.price) : "";
    $("#product-desc").innerHTML = paragraphs(p.description);

    /* Sizes: only the sizes in the data; disabled only when data says out of stock. */
    var sizeWrap = $("#size-block"), sizeOpts = $("#size-options");
    if (p.sizes.length) {
      sizeOpts.innerHTML = p.sizes.map(function (s) {
        var out = s.stock !== null && s.stock <= 0;
        return '<button type="button" class="size-pill" data-size="' + esc(s.label) + '"' +
          (out ? " disabled" : "") + ' aria-pressed="false">' + esc(s.label) +
          (out ? " (out of stock)" : "") + "</button>";
      }).join("");
      sizeOpts.querySelectorAll(".size-pill:not([disabled])").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectedSize = p.sizes.filter(function (s) { return s.label === btn.dataset.size; })[0];
          sizeOpts.querySelectorAll(".size-pill").forEach(function (b) {
            b.classList.toggle("selected", b === btn);
            b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
          $("#product-price").textContent = money(currentPrice());
          paintQty(); updateWhatsApp();
        });
      });
      var avail = p.sizes.filter(function (s) { return s.stock === null || s.stock > 0; });
      if (avail.length === 1) sizeOpts.querySelector('[data-size="' + CSS.escape(avail[0].label) + '"]').click();
      if (!avail.length) { $("#add-to-cart").disabled = true; $("#quick-buy").disabled = true;
        toast(p.name + " is out of stock in every size."); }
    } else { sizeWrap.hidden = true; }

    /* Tabs DETAIL / CARE / SHIP / INFO / HELP — data first, published policy as fallback.
       Fabric row is omitted entirely when the data has no fabric (never invented). */
    var detailHtml = (p.fabric ? '<p class="detail-row"><b>Fabric:</b> ' + esc(p.fabric) + "</p>" : "") +
      paragraphs(p.detail);
    setTab("detail", detailHtml || paragraphs(p.description));
    setTab("care", paragraphs(p.care));
    setTab("ship", paragraphs(p.ship) || paragraphs(POLICY.ship));
    setTab("info", paragraphs(p.info) || paragraphs(POLICY.info));
    setTab("help", paragraphs(p.help) || paragraphs(POLICY.help));
    /* WHY US?: the product's own published section where the data has one;
       otherwise only verified published facts — no invented claims. */
    setTab("why-us", paragraphs(p.whyUs) || paragraphs([
      "Cash on Delivery is available.",
      "Exchanges and returns are accepted on non-sale items within 7 days of " +
        "receiving your order. Refunds are issued as store credit for the full amount.",
      "Order or ask us on WhatsApp at +91-7426877067.",
      "Visit our Jaipur store: 30-A, Vishvesharia Nagar, Gopalpura Bypass, " +
        "Jaipur, Rajasthan 302018. Store open Mon\u2013Sun, 9am\u20139pm."
    ]));
    updateWhatsApp();
    var wishBtn = $("#wish-btn");
    if (wishBtn) {
      var syncWish = function () {
        var has = false;
        try { has = (JSON.parse(localStorage.getItem("vaanijyam_wishlist")) || [])
          .some(function (i) { return i.slug === p.slug; }); } catch (e) {}
        wishBtn.textContent = has ? "Saved to Wishlist" : "Save to Wishlist";
        wishBtn.setAttribute("aria-pressed", String(has));
        return has;
      };
      syncWish();
      wishBtn.onclick = function () {
        var items = [];
        try { items = JSON.parse(localStorage.getItem("vaanijyam_wishlist")) || []; } catch (e) {}
        var has = items.some(function (i) { return i.slug === p.slug; });
        items = has ? items.filter(function (i) { return i.slug !== p.slug; })
          : items.concat([{ slug: p.slug, name: p.name, price: p.price, image: p.images[0] || "" }]);
        try { localStorage.setItem("vaanijyam_wishlist", JSON.stringify(items)); } catch (e) {}
        toast(syncWish() ? p.name + " saved to your wishlist." : p.name + " removed from your wishlist.");
      };
    }
    paintQty();
    $("#product-loading").hidden = true;
    $("#product-main").hidden = false;
  }
  function setTab(id, html) {
    var panel = $("#tab-" + id), btn = document.querySelector('[data-tab="' + id + '"]');
    if (!html) { if (panel) panel.remove(); if (btn) btn.remove(); return; }
    panel.innerHTML = html;
  }
  function initTabs() {
    var btns = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on); b.setAttribute("aria-selected", on ? "true" : "false");
          var panel = $("#tab-" + b.dataset.tab); if (panel) panel.hidden = !on;
        });
      });
    });
    if (btns.length) btns[0].click();
  }

  function init() {
    paintCartCount();
    var toggle = $(".nav-toggle"), nav = $("#mainnav");
    if (toggle && nav) toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", open); });
    var slug = new URLSearchParams(location.search).get("slug");
    Promise.all([
      fetch("data/products.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch("data/categories.json").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      var rawP = Array.isArray(res[0]) ? res[0] : (res[0].products || []);
      var rawC = Array.isArray(res[1]) ? res[1] : (res[1].categories || []);
      var p = rawP.map(normProduct).filter(function (x) { return x.slug === slug; })[0];
      if (!p) {
        $("#product-loading").innerHTML = 'This product could not be found. ' +
          '<a href="shop.html">Browse all products</a> or order on WhatsApp: ' +
          '<a href="https://wa.me/917426877067">+91-7426877067</a>.';
        return;
      }
      render(p, rawC); initTabs();
    }).catch(function () {
      $("#product-loading").innerHTML = 'This product could not be loaded. ' +
        'Please order on WhatsApp: <a href="https://wa.me/917426877067">+91-7426877067</a>.';
    });

    var qDec = $("#qty-dec"), qInc = $("#qty-inc");
    if (qDec) qDec.addEventListener("click", function () { qty--; paintQty(); updateWhatsApp(); });
    if (qInc) qInc.addEventListener("click", function () { qty++; paintQty(); updateWhatsApp(); });
    paintQty();
    $("#add-to-cart").addEventListener("click", function () {
      if (!product || !requireSize()) return;
      addToCart();
      toast(product.name + (selectedSize ? " (" + selectedSize.label + ")" : "") +
        (qty > 1 ? " \u00d7 " + qty : "") + " added to your bag.");
    });
    $("#quick-buy").addEventListener("click", function () {
      if (!product || !requireSize()) return;
      addToCart(); location.href = "cart.html";
    });
    $("#pincode-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pin = $("#pincode-input").value.trim(), out = $("#pincode-result");
      if (!/^[1-9][0-9]{5}$/.test(pin)) { out.textContent = "Please enter a valid 6-digit PIN code."; return; }
      /* Generic demo response — no invented delivery date or serviceability claim. */
      out.textContent = "PIN " + pin + " noted. Delivery timeline and Cash on Delivery availability " +
        "for this PIN code are confirmed at checkout, or on WhatsApp at +91-7426877067.";
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
