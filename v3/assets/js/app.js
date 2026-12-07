
/* Vaanijyam v3 — cart, filters, product page, pincode check, demo checkout.
   No network calls. No login wall. No fake payment. Cart lives in localStorage. */
(function () {
  'use strict';
  var PRODUCTS = window.VAANIJYAM_PRODUCTS || [];
  var WA = window.VAANIJYAM_WHATSAPP || '917426877067';
  var CART_KEY = 'vaanijyam_v3_bag';
  var SIZE_LINE_APPAREL = 'Sizes S–3XL on most styles; 7XL availability to be confirmed per style.';
  var SIZE_LINE_BED = 'King 108×108 · Pure cotton';

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function inr(n) { return n == null ? 'Price to be confirmed' : '₹' + n.toLocaleString('en-IN'); }
  function bySlug(slug) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].slug === slug) return PRODUCTS[i]; return null; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- bag ---------- */
  function loadBag() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function saveBag(b) { try { localStorage.setItem(CART_KEY, JSON.stringify(b)); } catch (e) {} updateBagCount(); }
  function bagCount() { var n = 0; loadBag().forEach(function (i) { n += i.qty; }); return n; }
  function updateBagCount() { $all('[data-bag-count]').forEach(function (el) { el.textContent = String(bagCount()); }); }
  function addToBag(slug, size, qty) {
    var p = bySlug(slug); if (!p) return false;
    if (p.price == null) { toast('Price for this style is to be confirmed — please ask on WhatsApp first.'); return false; }
    if (!size) { toast('Please choose a size first.'); return false; }
    var bag = loadBag(); var found = false;
    bag.forEach(function (i) { if (i.slug === slug && i.size === size) { i.qty += qty; found = true; } });
    if (!found) bag.push({ slug: slug, size: size, qty: qty });
    saveBag(bag); toast(p.name + ' (' + size + ') added to your bag.');
    return true;
  }
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 4000);
  }
  window.V3 = { addToBag: addToBag, toast: toast, loadBag: loadBag, saveBag: saveBag, bySlug: bySlug, inr: inr };

  /* ---------- product card (client-rendered grids) ---------- */
  function photoHtml(p) {
    if (p.photo) return '<div class="card-photo"><img src="' + esc(p.photo) + '" alt="' + esc(p.name) + ' — Vaanijyam product photo" width="640" height="800" loading="lazy"></div>';
    return '<div class="card-photo"><div class="ph"><span class="ph-initial" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span><span class="ph-label">Photo coming from Vaanijyam</span><span class="ph-name">' + esc(p.name) + '</span></div></div>';
  }
  function cardHtml(p) {
    var fabric = p.fabric ? '<p class="card-meta">' + esc(p.fabric) + '</p>' : '';
    return '<article class="card">' + photoHtml(p) +
      '<div class="card-body"><h3><a href="product.html?slug=' + esc(p.slug) + '">' + esc(p.name) + '</a></h3>' +
      '<p class="card-meta">' + esc(p.collection) + '</p>' + fabric +
      '<p class="card-price">' + inr(p.price) + '</p>' +
      '<p class="card-sizes">' + (p.kind === 'bedsheet' ? SIZE_LINE_BED : 'Sizes S–3XL on most styles') + '</p>' +
      '<a class="btn btn-outline btn-small" href="product.html?slug=' + esc(p.slug) + '">View &amp; choose size</a></div></article>';
  }
  function renderGrid(el, items) {
    if (!el) return;
    el.innerHTML = items.length ? items.map(cardHtml).join('') :
      '<p>No styles match. Try another collection or search word.</p>';
  }

  /* ---------- shop page: search + collection filter + sort ---------- */
  var shopGrid = $('#shop-grid');
  if (shopGrid) {
    var params = new URLSearchParams(location.search);
    var coll = params.get('collection') || 'All';
    var q = '';
    var sort = 'name';
    function applyShop() {
      var items = PRODUCTS.filter(function (p) {
        if (coll !== 'All' && p.collection !== coll) return false;
        if (q && p.name.toLowerCase().indexOf(q) < 0 && p.collection.toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (sort === 'low') items.sort(function (a, b) { return (a.price || 999999) - (b.price || 999999); });
      else if (sort === 'high') items.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
      else items.sort(function (a, b) { return a.name.localeCompare(b.name); });
      renderGrid(shopGrid, items);
      var c = $('#shop-count'); if (c) c.textContent = items.length + ' style' + (items.length === 1 ? '' : 's');
    }
    $all('[data-collection-chip]').forEach(function (b) {
      if (b.getAttribute('data-collection-chip') === coll) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', function () {
        coll = b.getAttribute('data-collection-chip');
        $all('[data-collection-chip]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        applyShop();
      });
    });
    var search = $('#shop-search');
    if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); applyShop(); });
    var sortSel = $('#shop-sort');
    if (sortSel) sortSel.addEventListener('change', function () { sort = sortSel.value; applyShop(); });
    applyShop();
  }

  /* ---------- collection page ---------- */
  var collGrid = $('#collection-grid');
  if (collGrid) {
    var cparams = new URLSearchParams(location.search);
    var cname = cparams.get('name') || '';
    var title = $('#collection-title'), sub = $('#collection-sub'), note = $('#collection-note');
    var items = PRODUCTS.filter(function (p) { return p.collection === cname; });
    if (title) title.textContent = cname || 'Collection';
    if (items.length) {
      if (sub) sub.textContent = items.length + ' styles · ' + (cname === 'Bedsheets' ? 'Pure cotton, King 108×108, all ₹995.' : 'Prices ' + inr(Math.min.apply(null, items.map(function (p) { return p.price || 99999; }))) + ' – ' + inr(Math.max.apply(null, items.map(function (p) { return p.price || 0; }))) + '.');
      renderGrid(collGrid, items);
    } else {
      if (note) note.hidden = false;
      collGrid.innerHTML = '<p>This collection&rsquo;s product list is to be confirmed by Vaanijyam. No products are shown here rather than guessed ones. <a href="shop.html">Browse the verified styles instead</a>.</p>';
    }
  }

  /* ---------- product page ---------- */
  var pdp = $('#pdp');
  if (pdp) {
    var pparams = new URLSearchParams(location.search);
    var p = bySlug(pparams.get('slug') || '');
    if (!p) {
      pdp.innerHTML = '<p class="flag">This product could not be found. It may have been removed from the shop. <a href="shop.html">Browse all products</a>.</p>';
    } else {
      document.title = p.name + ' — Vaanijyam, Jaipur';
      var sizes = p.kind === 'bedsheet' ? ['King 108×108'] : ['S (36)', 'M (38)', 'L (40)', 'XL (42)', '2XL (44)', '3XL (46)'];
      var chosen = null;
      var photo = p.photo
        ? '<div class="pdp-photo"><img src="' + esc(p.photo) + '" alt="' + esc(p.name) + ' — Vaanijyam product photo" width="640" height="800"></div>'
        : '<div class="pdp-photo"><div class="ph"><span class="ph-initial" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span><span class="ph-label">Photo coming from Vaanijyam</span><span class="ph-name">' + esc(p.name) + '</span></div></div>';
      var fabricRow = p.fabric ? '<p><strong>Fabric:</strong> ' + esc(p.fabric) + '</p>' : '';
      var sizeNote = p.kind === 'bedsheet'
        ? '<p class="note">Bedsheets are King size 108×108 only — no apparel sizes apply.</p>'
        : '<p class="note">' + SIZE_LINE_APPAREL + ' Per-style size availability has not been verified, so no size is shown as in stock. If your size is unavailable, the store will confirm on WhatsApp.</p>';
      pdp.innerHTML =
        '<div>' + photo + '</div>' +
        '<div><p class="crumbs"><a href="index.html">Home</a> &rsaquo; <a href="shop.html">Shop</a> &rsaquo; ' + esc(p.collection) + '</p>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<p class="card-meta">' + esc(p.collection) + '</p>' +
        '<p class="pdp-price">' + inr(p.price) + '</p>' + fabricRow +
        '<h2 style="font-size:18px;margin-top:16px">Choose a size</h2>' +
        '<div class="size-pills" role="group" aria-label="Choose a size">' +
        sizes.map(function (s) { return '<button type="button" class="size-pill" data-size="' + esc(s) + '" aria-pressed="false">' + esc(s) + '</button>'; }).join('') +
        '</div>' + sizeNote +
        '<p><a href="size-guide.html">Size guide — how the size codes work</a></p>' +
        '<div class="pdp-actions">' +
        '<button type="button" class="btn btn-primary btn-block" id="add-bag">Add to bag</button>' +
        '<a class="btn btn-wa" id="wa-order" href="#" target="_blank" rel="noopener">Order on WhatsApp</a>' +
        '</div>' +
        '<div class="field"><label for="pincode">Check delivery for your pincode</label>' +
        '<div class="searchbar"><input id="pincode" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit pincode" aria-label="Pincode"><button type="button" class="btn btn-outline btn-small" id="pin-check">Check</button></div>' +
        '<p class="note" id="pin-result">Demo check — no delivery date is invented. Vaanijyam confirms the delivery date on WhatsApp after your order.</p></div>' +
        '<div class="policy-box"><h3>Exchange &amp; returns</h3><ul>' +
        '<li>7-day exchange on non-sale items, from delivery.</li>' +
        '<li>Refunds are store credit only, valid 1 year, processed in 10–15 days.</li>' +
        '<li>First exchange free; repeat exchanges carry a ₹199 fee.</li>' +
        '<li>Reverse pickup is free of cost.</li>' +
        '<li>Sale items over 15% off: no returns or exchanges.</li>' +
        '</ul><p class="note"><a href="policy.html">Read the full policy, including the two wordings Vaanijyam is confirming</a>.</p></div>' +
        '<p class="note" style="margin-top:16px">Cash on Delivery is available. No account or OTP is needed to browse or order.</p>' +
        '</div>';
      $all('.size-pill', pdp).forEach(function (b) {
        b.addEventListener('click', function () {
          chosen = b.getAttribute('data-size');
          $all('.size-pill', pdp).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          updateWa();
        });
      });
      function waHref() {
        var msg = 'Hello Vaanijyam, I would like to order: ' + p.name + ' (' + p.collection + ') — ' + inr(p.price) + (chosen ? ', Size: ' + chosen : ', Size: to be confirmed') + '. Please confirm availability and delivery.';
        return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      }
      function updateWa() { var a = $('#wa-order'); if (a) a.href = waHref(); }
      updateWa();
      var addBtn = $('#add-bag');
      if (addBtn) addBtn.addEventListener('click', function () {
        if (!chosen) { toast('Please choose a size first.'); var first = $('.size-pill', pdp); if (first) first.focus(); return; }
        if (addToBag(p.slug, chosen, 1)) { var go = confirm(p.name + ' (' + chosen + ') is in your bag. Go to your bag now?'); if (go) location.href = 'cart.html'; }
      });
      var pinBtn = $('#pin-check');
      if (pinBtn) pinBtn.addEventListener('click', function () {
        var v = ($('#pincode').value || '').trim();
        var r = $('#pin-result');
        if (!/^\d{6}$/.test(v)) { r.textContent = 'Please enter a valid 6-digit pincode.'; return; }
        r.textContent = 'Pincode ' + v + ' accepted. Vaanijyam delivers across India; the exact delivery date for this pincode is confirmed on WhatsApp after your order — no date is shown here because none has been verified.';
      });
      // Complete the look — same collection, real products only
      var rel = PRODUCTS.filter(function (x) { return x.collection === p.collection && x.slug !== p.slug; }).slice(0, 4);
      var relEl = $('#pdp-related');
      if (relEl && rel.length) { relEl.innerHTML = '<h2>More in ' + esc(p.collection) + '</h2>' + rel.map(cardHtml).join(''); relEl.className = 'grid'; }
    }
  }

  /* ---------- cart page ---------- */
  var cartEl = $('#cart-view');
  if (cartEl) {
    var bag = loadBag();
    if (!bag.length) {
      var sugg = PRODUCTS.filter(function (x) { return x.photo; }).concat(PRODUCTS.filter(function (x) { return !x.photo; })).slice(0, 4);
      cartEl.innerHTML = '<div class="empty"><p class="big" aria-hidden="true">&#128722;</p>' +
        '<h1>Your bag is empty</h1><p class="lede">Nothing here yet. Browse the new arrivals and add a style you like — no account or OTP needed.</p>' +
        '<p><a class="btn btn-primary" href="shop.html?collection=New+Arrivals">Browse New Arrivals</a> &nbsp; <a class="btn btn-outline" href="shop.html">Shop all products</a></p></div>' +
        '<h2>You may like</h2>' + sugg.map(cardHtml).join('');
      var g = document.createElement('div'); g.className = 'grid';
      // move suggestion cards into a grid wrapper
      var cards = cartEl.querySelectorAll('.card');
      // cards are already after the h2; wrap them
      var h2 = cartEl.querySelectorAll('h2')[0];
      if (h2) { var wrap = document.createElement('div'); wrap.className = 'grid'; h2.after(wrap); cards.forEach(function (c) { wrap.appendChild(c); }); }
    } else {
      var rows = '', subtotal = 0;
      bag.forEach(function (item, idx) {
        var pr = bySlug(item.slug); if (!pr) return;
        subtotal += (pr.price || 0) * item.qty;
        var thumb = pr.photo ? '<img src="' + esc(pr.photo) + '" alt="' + esc(pr.name) + '">' : '<span class="ph-label" style="padding:8px;text-align:center">Photo coming from Vaanijyam</span>';
        rows += '<div class="cart-row"><div class="cart-thumb">' + thumb + '</div><div>' +
          '<h3 style="margin:0"><a href="product.html?slug=' + esc(pr.slug) + '">' + esc(pr.name) + '</a></h3>' +
          '<p class="card-meta">' + esc(pr.collection) + ' · Size ' + esc(item.size) + '</p>' +
          '<p class="card-price">' + inr(pr.price) + ' each</p>' +
          '<div class="qty"><button type="button" data-dec="' + idx + '" aria-label="Decrease quantity">−</button><span>' + item.qty + '</span><button type="button" data-inc="' + idx + '" aria-label="Increase quantity">+</button>' +
          ' &nbsp; <button type="button" class="btn btn-outline btn-small" data-remove="' + idx + '">Remove</button></div>' +
          '</div></div>';
      });
      cartEl.innerHTML = rows +
        '<div class="totals"><div class="row"><span>Subtotal</span><span>' + inr(subtotal) + '</span></div>' +
        '<div class="row"><span>Delivery charges</span><span>To be confirmed</span></div>' +
        '<div class="row grand"><span>Total (before delivery)</span><span>' + inr(subtotal) + '</span></div>' +
        '<p class="note">Delivery charges and delivery date are confirmed by Vaanijyam on WhatsApp after your order — they are not invented here.</p>' +
        '<p><a class="btn btn-primary btn-block" href="checkout.html">Go to checkout</a></p>' +
        '<p><a class="btn btn-outline btn-block" href="shop.html">Continue shopping</a></p></div>';
      $all('[data-inc]', cartEl).forEach(function (b) { b.addEventListener('click', function () { var bg = loadBag(); bg[+b.getAttribute('data-inc')].qty += 1; saveBag(bg); location.reload(); }); });
      $all('[data-dec]', cartEl).forEach(function (b) { b.addEventListener('click', function () { var bg = loadBag(); var i = +b.getAttribute('data-dec'); bg[i].qty -= 1; if (bg[i].qty < 1) bg.splice(i, 1); saveBag(bg); location.reload(); }); });
      $all('[data-remove]', cartEl).forEach(function (b) { b.addEventListener('click', function () { var bg = loadBag(); bg.splice(+b.getAttribute('data-remove'), 1); saveBag(bg); location.reload(); }); });
    }
  }

  /* ---------- checkout page ---------- */
  var co = $('#checkout-view');
  if (co) {
    var bag2 = loadBag();
    if (!bag2.length) {
      // Empty-bag checkout must never be a blank/black page: send back to the bag with a clear message.
      location.replace('cart.html?empty=1');
    } else {
      var lines = '', total = 0;
      bag2.forEach(function (item) { var pr = bySlug(item.slug); if (!pr) return; total += (pr.price || 0) * item.qty; lines += '<div class="row"><span>' + esc(pr.name) + ' · ' + esc(item.size) + ' × ' + item.qty + '</span><span>' + inr((pr.price || 0) * item.qty) + '</span></div>'; });
      var sumEl = $('#co-summary');
      if (sumEl) sumEl.innerHTML = lines + '<div class="row grand"><span>Total (before delivery)</span><span>' + inr(total) + '</span></div><p class="note">Delivery charges to be confirmed by Vaanijyam.</p>';
      var form = $('#co-form');
      if (form) form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var name = $('#co-name').value.trim(), phone = $('#co-phone').value.trim();
        var addr = $('#co-address').value.trim(), pin = $('#co-pincode').value.trim(), city = $('#co-city').value.trim();
        var pay = (document.querySelector('input[name="pay"]:checked') || {}).value || 'COD';
        var err = $('#co-error');
        if (!name || !/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10)) || !addr || !/^\d{6}$/.test(pin) || !city) {
          err.textContent = 'Please fill your name, a valid 10-digit phone, full address, 6-digit pincode and city.'; return;
        }
        var orderNo = 'VJ-DEMO-' + String(Math.floor(1000 + Math.random() * 9000));
        var msg = 'Hello Vaanijyam, I placed a demo order ' + orderNo + ' (' + bag2.length + ' item(s), total ' + inr(total) + ', ' + pay + '). Name: ' + name + ', Phone: ' + phone + ', ' + city + ' ' + pin + '. Please confirm availability, delivery charges and date.';
        try { localStorage.removeItem(CART_KEY); } catch (e) {}
        updateBagCount();
        co.innerHTML = '<h1>Thank you, ' + esc(name) + '</h1>' +
          '<p class="flag"><strong>Demo order ' + orderNo + ' placed.</strong> No payment was taken and no money was charged. This is a demo checkout for founder review.</p>' +
          '<p class="lede">Your order details are below. Send them to Vaanijyam on WhatsApp to confirm availability, delivery charges and the delivery date.</p>' +
          '<div class="totals">' + lines + '<div class="row grand"><span>Total (before delivery)</span><span>' + inr(total) + '</span></div>' +
          '<p class="note">Payment: ' + esc(pay) + ' · Deliver to: ' + esc(name) + ', ' + esc(addr) + ', ' + esc(city) + ' ' + esc(pin) + '</p></div>' +
          '<p style="margin-top:16px"><a class="btn btn-wa btn-block" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">Send this order on WhatsApp</a></p>' +
          '<p><a class="btn btn-outline btn-block" href="shop.html">Continue shopping</a></p>';
        window.scrollTo(0, 0);
      });
    }
  }

  updateBagCount();
})();
