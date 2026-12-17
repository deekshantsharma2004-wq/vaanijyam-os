/* Vaanijyam checkout — 10% advance online (Cashfree, connect-ready),
   balance on delivery; full online payment also offered when connected.
   Until Cashfree is connected the advance is confirmed on WhatsApp and
   no pay button pretends to be live (backend/API_CONTRACT.md).
   The form carries method="post" plus an onsubmit guard in HTML so it
   can never native-GET personal data into the URL. */
(function () {
  "use strict";
  var S = window.VaanijyamStore;
  var form = document.getElementById("d-checkout-form");
  if (!form) return;
  /* Belt and braces: preventDefault is registered before anything that
     could throw, so personal data can never land in the URL. */
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  if (!S) return;

  var lines = document.getElementById("d-checkout-lines");
  var empty = document.getElementById("d-checkout-empty");
  var done = document.getElementById("d-checkout-done");
  var summary = document.getElementById("d-checkout-summary");
  var grid = document.getElementById("d-checkout-grid");
  var err = document.getElementById("d-checkout-error");
  var submitBtn = form.querySelector('button[type="submit"]');
  var items = S.readCart();
  var total = S.cartSubtotal(items);
  S.paintCartCount(items);

  if (!items.length || total <= 0) {
    empty.hidden = false;
    form.hidden = true;
    if (summary) summary.hidden = true;
    if (grid) grid.hidden = true;
  } else if (window.VaanijyamAPI) {
    window.VaanijyamAPI.track("checkout_start");
  }
  /* Payment options. Advance = round(10% of items total); delivery
     charge is confirmed later, so it is never in the advance. */
  var paymentCfg = { status: "not_connected", mode: "sandbox" };
  var payOptions = document.getElementById("d-payment-options");
  function advanceFor(t) { return Math.round((Number(t) || 0) * 0.10); }
  function selectedPay() {
    var el = form.querySelector('input[name="payment"]:checked');
    return el ? el.value : "advance";
  }
  function renderPayment() {
    var setupNote = document.getElementById("d-checkout-advance-setup-note");
    if (setupNote) setupNote.hidden = paymentCfg.status === "connected";
    if (!payOptions) return;
    var t = S.cartSubtotal(S.readCart());
    var adv = advanceFor(t), bal = Math.max(0, t - adv);
    var prev = selectedPay();
    if (paymentCfg.status === "connected") {
      payOptions.innerHTML =
        '<label class="d-radio"><input type="radio" name="payment" value="advance"' +
        (prev !== "full" ? " checked" : "") + '><span><strong>Pay 10% advance now — ' +
        S.money(adv) + '</strong><br><span class="d-muted">' + S.money(bal) +
        ' on delivery. Secure online payment by Cashfree (UPI, cards, net banking).</span></span></label>' +
        '<label class="d-radio"><input type="radio" name="payment" value="full"' +
        (prev === "full" ? " checked" : "") + '><span><strong>Pay full amount online — ' +
        S.money(t) + '</strong><br><span class="d-muted">Nothing to pay on delivery. ' +
        'Secure online payment by Cashfree.</span></span></label>';
    } else {
      payOptions.innerHTML =
        '<label class="d-radio"><input type="radio" name="payment" value="advance" checked>' +
        '<span><strong>Pay 10% advance — ' + S.money(adv) + '</strong><br>' +
        '<span class="d-muted">Online advance payment is being set up — place your order ' +
        'and we will confirm the 10% advance on WhatsApp. ' + S.money(bal) +
        ' is paid on delivery.</span></span></label>';
    }
    if (submitBtn && !submitting) {
      submitBtn.textContent = paymentCfg.status === "connected"
        ? (selectedPay() === "full" ? "Place order & pay " + S.money(t)
          : "Place order & pay " + S.money(adv) + " advance")
        : "Place Order";
    }
    var advEl = document.getElementById("d-summary-advance");
    var balEl = document.getElementById("d-summary-balance");
    if (advEl) advEl.textContent = S.money(selectedPay() === "full" ? t : adv);
    if (balEl) balEl.textContent = S.money(selectedPay() === "full" ? 0 : bal);
    var advRow = document.getElementById("d-summary-advance-row");
    if (advRow) advRow.firstChild.textContent =
      selectedPay() === "full" ? "Pay online now" : "Advance now (10%)";
  }
  if (payOptions) payOptions.addEventListener("change", renderPayment);
  if (window.VaanijyamAPI && window.VaanijyamAPI.getPaymentConfig) {
    window.VaanijyamAPI.getPaymentConfig().then(function (cfg) {
      if (cfg && cfg.status) paymentCfg = cfg;
      renderPayment();
    }).catch(function () { renderPayment(); });
  }
  function renderSummary(list) {
    lines.innerHTML = list.map(function (i) {
      return '<div class="d-summary-line"><span>' + S.esc(i.name) +
        (i.size ? " (" + S.esc(i.size) + ")" : "") + " × " + i.qty +
        "</span><span>" + S.money(i.price * i.qty) + "</span></div>";
    }).join("");
    document.getElementById("d-checkout-total").textContent =
      S.money(S.cartSubtotal(list));
    renderPayment();
  }
  renderSummary(items);

  /* Price sync (checker H5): the server charges DB prices, which may
     differ from the static price captured when the item was added.
     Refresh line prices + total from GET /api/catalogue on load; if
     that fails (or a line cannot be matched), keep the shown prices
     and say plainly that the final total is confirmed at order
     placement. The submit handler waits for this refresh so the
     customer never orders against a total that is about to change. */
  var priceNote = document.getElementById("d-checkout-price-note");
  function showPriceNote(text) {
    if (!priceNote) return;
    priceNote.textContent = text;
    priceNote.hidden = !text;
  }
  var priceRefresh = null;
  if (items.length && total > 0 && S.refreshCartPrices) {
    priceRefresh = S.refreshCartPrices().then(function (r) {
      if (r && r.ok) {
        items = r.items;
        total = S.cartSubtotal(items);
        renderSummary(items);
        if (!items.length || total <= 0) {
          empty.hidden = false;
          form.hidden = true;
          if (summary) summary.hidden = true;
          if (grid) grid.hidden = true;
        }
        if (r.unmatched > 0) {
          showPriceNote("Some prices could not be confirmed just now. " +
            "The final total is confirmed when you place your order.");
        } else if (r.changed) {
          showPriceNote("Prices have been updated to our latest prices.");
        }
      } else {
        showPriceNote("We could not confirm the latest prices just now. " +
          "The final total is confirmed when you place your order.");
      }
      return r;
    }).catch(function () { return null; });
  }

  /* Idempotency: one key per checkout attempt. The same key is reused
     when retrying the same cart AND same delivery details (even after
     a reload, via sessionStorage), so a lost response can never create
     a duplicate order. A changed cart or corrected name/address/city/
     PIN/phone gets a fresh key (B9 — a corrected retry must not hit a
     permanent 409), and the key is cleared after a successful order
     or a server 409 saying the key was used with different details. */
  var IDEM_KEY = "vaanijyam_checkout_idem";
  function cartFingerprint(cart, customer) {
    var lines = cart.map(function (i) {
      return (i.productId || i.slug) + "|" + (i.size || "") + "|" + i.qty;
    }).sort().join(";");
    var c = customer || {};
    return lines + "||" + [c.name, c.phone, c.address, c.city, c.pin]
      .map(function (v) { return String(v || "").trim().toLowerCase(); }).join("|");
  }
  function idempotencyKeyFor(cart, customer) {
    var fp = cartFingerprint(cart, customer);
    try {
      var saved = JSON.parse(sessionStorage.getItem(IDEM_KEY) || "null");
      if (saved && saved.fingerprint === fp && saved.key) return saved.key;
    } catch (e) {}
    var key;
    try {
      key = window.crypto && crypto.randomUUID ? crypto.randomUUID() : null;
    } catch (e) { key = null; }
    if (!key) {
      key = "co-" + Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);
    }
    try {
      sessionStorage.setItem(IDEM_KEY, JSON.stringify({ key: key, fingerprint: fp }));
    } catch (e) {}
    return key;
  }
  function clearIdempotencyKey() {
    try { sessionStorage.removeItem(IDEM_KEY); } catch (e) {}
  }

  /* Cart lines carry productId (catalogue id) since the backend round;
     legacy carts only have slug. Resolve those from the static
     catalogue (still the primary catalogue source) slug -> id. The
     server re-validates price and stock at order time either way. */
  function resolveItems(cart) {
    var needsLookup = cart.some(function (i) { return !i.productId; });
    function mapWith(bySlug) {
      return cart.map(function (i) {
        return {
          productId: i.productId || (bySlug && bySlug[i.slug]) || i.slug,
          size: i.size || "",
          qty: i.qty
        };
      });
    }
    if (!needsLookup) return Promise.resolve(mapWith(null));
    return fetch("data/products.json")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (raw) {
        var list = Array.isArray(raw) ? raw : (raw.products || []);
        var bySlug = {};
        list.forEach(function (p) {
          if (p && p.slug && p.id != null) bySlug[p.slug] = String(p.id);
        });
        return mapWith(bySlug);
      })
      .catch(function () { return mapWith(null); });
  }

  function showError(html) {
    err.innerHTML = html;
    err.hidden = false;
    err.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function whatsappFallback() {
    var d = window.__vaanijyamWhatsApp || "917426877067";
    var display = d.length === 12 && d.indexOf("91") === 0 ? "+91-" + d.slice(2) : "+" + d;
    return ' You can also order on WhatsApp: <a class="d-link" ' +
      'href="https://wa.me/' + d + '" target="_blank" rel="noopener">' + display + '</a>.';
  }

  var submitting = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitting) return;
    /* Re-read the cart at submit time: a stale/emptied bag cannot order. */
    var now = S.readCart(), nowTotal = S.cartSubtotal(now);
    if (!now.length || nowTotal <= 0) {
      showError("Your bag is empty. Please add an item before checking out.");
      return;
    }
    var phone = S.validPhone(form.phone.value);
    if (!form.name.value.trim() || !phone || !form.address.value.trim() ||
        !form.city.value.trim() || !S.validPin(form.pincode.value)) {
      showError("Please complete your name, a valid 10-digit mobile number, address, city and a valid 6-digit PIN code.");
      return;
    }
    if (!window.VaanijyamAPI) {
      showError("We could not reach our order system, so your order has not been placed. Your bag is saved — please try again." + whatsappFallback());
      return;
    }
    err.hidden = true;
    submitting = true;
    var btnLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Placing your order…";
      submitBtn.setAttribute("aria-busy", "true");
    }
    var state = form.state && form.state.value.trim();
    var payload = {
      customer: {
        name: form.name.value.trim(),
        phone: phone,
        city: form.city.value.trim(),
        address: form.address.value.trim() + (state ? ", " + state : ""),
        pin: form.pincode.value.trim()
      },
      items: [],
      paymentMethod: selectedPay() === "full" ? "Prepaid" : "COD"
    };
    /* Wait for the load-time price refresh (bounded by its own timeout)
       so the order is placed against the total the customer can see;
       then re-read the bag in case prices changed under it. */
    Promise.resolve(priceRefresh).catch(function () { return null; })
    .then(function () {
      now = S.readCart();
      nowTotal = S.cartSubtotal(now);
      if (!now.length || nowTotal <= 0) {
        var emptyErr = new Error("Your bag is empty. Please add an item before checking out.");
        emptyErr.isServerError = true;
        throw emptyErr;
      }
      renderSummary(now);
      return resolveItems(now);
    }).then(function (orderItems) {
      payload.items = orderItems;
      return window.VaanijyamAPI.postOrder(payload, idempotencyKeyFor(now, payload.customer));
    }).then(function (res) {
      var order = res && res.order;
      if (!order || !order.id) throw new Error("missing_order");
      clearIdempotencyKey();
      if (window.VaanijyamAPI) {
        window.VaanijyamAPI.track("order_placed",
          { orderId: String(order.id), productId: now[0] ? (now[0].productId || now[0].slug) : undefined });
      }
      S.writeCart([]);
      S.paintCartCount([]);
      var serverTotal = Number(order.total);
      var shownTotal = isFinite(serverTotal) && serverTotal > 0 ? serverTotal : nowTotal;
      var advDue = Number(order.advanceDue);
      if (!isFinite(advDue) || advDue <= 0) advDue = advanceFor(shownTotal);
      var balance = Number(order.balanceOnDelivery);
      if (!isFinite(balance)) balance = Math.max(0, shownTotal - advDue);
      function showDone(state, note) {
        var payLine, nextLine;
        if (state === "paid-full") {
          payLine = "<strong>Payment:</strong> Paid in full online — " + S.money(shownTotal);
          nextLine = "Nothing to pay on delivery. We will confirm dispatch on WhatsApp/phone.";
        } else if (state === "paid-advance") {
          payLine = "<strong>Advance paid:</strong> " + S.money(advDue) +
            "<br><strong>On delivery:</strong> " + S.money(balance);
          nextLine = "Please keep " + S.money(balance) +
            " ready when your order arrives. We will confirm dispatch on WhatsApp/phone.";
        } else if (state === "pay-pending") {
          payLine = "<strong>Advance to pay:</strong> " + S.money(advDue) +
            "<br><strong>On delivery:</strong> " + S.money(balance);
          nextLine = note || "Your order is placed, but the online payment is not " +
            "confirmed yet. Please complete it below, or message us on WhatsApp.";
        } else {
          payLine = "<strong>Advance (10%):</strong> " + S.money(advDue) +
            "<br><strong>On delivery:</strong> " + S.money(balance);
          nextLine = "We will confirm the 10% advance on WhatsApp/phone. " +
            "Please keep the balance ready when your order arrives.";
        }
        done.innerHTML = "<h2>Thank you, " + S.esc(form.name.value.trim()) +
          " — your order is placed.</h2>" +
          "<p><strong>Order ID:</strong> " + S.esc(String(order.id)) +
          "<br><strong>Items total:</strong> " + S.money(shownTotal) +
          "<br>" + payLine + "</p><p>" + S.esc(nextLine) + "</p>" +
          (state === "pay-pending"
            ? '<p><button type="button" class="d-btn d-btn-auto" data-retry-pay="1">' +
              "Pay " + S.money(order.paymentMethod === "Prepaid" ? shownTotal : advDue) +
              " online</button></p>" : "") +
          '<p><a class="d-link" href="shop">Continue shopping</a></p>';
        done.hidden = false;
        form.hidden = true;
        if (summary) summary.hidden = true;
        if (grid) grid.hidden = true;
        done.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      function loadCashfreeSdk() {
        if (window.Cashfree) return Promise.resolve();
        return new Promise(function (resolve, reject) {
          var sc = document.createElement("script");
          sc.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
          sc.onload = function () { resolve(); };
          sc.onerror = function () { reject(new Error("sdk_unavailable")); };
          document.head.appendChild(sc);
        });
      }
      function pollPaid(tries) {
        return window.VaanijyamAPI.getPaymentStatus(order.id, phone)
          .then(function (st) {
            if (st && st.paid) return true;
            if (tries <= 0) return false;
            return new Promise(function (r) { setTimeout(r, 3000); })
              .then(function () { return pollPaid(tries - 1); });
          }).catch(function () {
            if (tries <= 0) return false;
            return new Promise(function (r) { setTimeout(r, 3000); })
              .then(function () { return pollPaid(tries - 1); });
          });
      }
      function payOnline() {
        return window.VaanijyamAPI.createAdvancePayment(order.id, phone)
          .then(function (attempt) {
            if (attempt.alreadyPaid) return true;
            return loadCashfreeSdk().then(function () {
              var cf = window.Cashfree({ mode: attempt.mode === "production"
                ? "production" : "sandbox" });
              return cf.checkout({ paymentSessionId: attempt.paymentSessionId,
                redirectTarget: "_modal" });
            }).then(function () { return pollPaid(10); });
          });
      }
      done.onclick = function (ev) {
        var btn = ev.target && ev.target.closest
          ? ev.target.closest("[data-retry-pay]") : null;
        if (!btn || btn.disabled) return;
        btn.disabled = true;
        btn.textContent = "Opening secure payment…";
        payOnline().then(function (paid) {
          showDone(paid
            ? (order.paymentMethod === "Prepaid" ? "paid-full" : "paid-advance")
            : "pay-pending");
        }).catch(function () { showDone("pay-pending"); });
      };
      if (paymentCfg.status !== "connected") { showDone("advance-pending"); return; }
      showDone("pay-pending", "Your order is placed. Opening secure payment…");
      return payOnline().then(function (paid) {
        showDone(paid
          ? (order.paymentMethod === "Prepaid" ? "paid-full" : "paid-advance")
          : "pay-pending");
      }).catch(function () { showDone("pay-pending"); });
    }).catch(function (error) {
      /* Honest failure: no fake success, the bag stays untouched, and
         the same idempotency key is reused if the customer retries.
         A 409 "already used with different details" clears the stored
         key so the next submit starts fresh instead of looping. */
      if (error && error.status === 409 && /different details/i.test(error.message || "")) {
        clearIdempotencyKey();
      }
      if (error && error.isServerError) {
        showError(S.esc(error.message) + whatsappFallback());
      } else {
        showError("We could not reach our order system, so your order has not been placed. Your bag is saved — please check your connection and try again." + whatsappFallback());
      }
    }).then(function () {
      submitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = btnLabel;
        submitBtn.removeAttribute("aria-busy");
      }
    });
  });
})();
