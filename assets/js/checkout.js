/* Vaanijyam copy — DEMO checkout. No payment integration, no real order.
   Reads the shared cart: localStorage vaanijyam_cart [{slug,name,price,size,qty,image}] */
(function () {
  'use strict';
  var KEY = 'vaanijyam_cart';
  function load() {
    try { var r = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(r) ? r : []; }
    catch (e) { return []; }
  }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var items = load();
  var lines = document.getElementById('d-checkout-lines');
  var form = document.getElementById('d-checkout-form');
  var empty = document.getElementById('d-checkout-empty');
  var done = document.getElementById('d-checkout-done');
  var total = items.reduce(function (n, i) { return n + (Number(i.price) || 0) * (Number(i.qty) || 0); }, 0);

  var bagN = items.reduce(function (n, i) { return n + (Number(i.qty) || 0); }, 0);
  document.querySelectorAll('[data-cart-count],[data-bag-count]').forEach(function (el) {
    el.textContent = bagN; el.hidden = bagN === 0;
  });

  if (!items.length) { empty.hidden = false; form.hidden = true; }
  lines.innerHTML = items.map(function (i) {
    return '<div class="d-summary-line"><span>' + esc(i.name) +
      (i.size ? ' (' + esc(i.size) + ')' : '') + ' × ' + (Number(i.qty) || 1) +
      '</span><span>' + inr(i.price * i.qty) + '</span></div>';
  }).join('') || '<p class="d-muted">Your bag is empty.</p>';
  document.getElementById('d-checkout-total').textContent = inr(total);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('d-checkout-error');
    var phone = form.phone.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!form.name.value.trim() || phone.length !== 10 || !form.address.value.trim() ||
        !form.city.value.trim() || !/^\d{6}$/.test(form.pincode.value.trim())) {
      err.textContent = 'Please complete your name, a 10-digit mobile number, address, city and 6-digit PIN code.';
      err.hidden = false; return;
    }
    err.hidden = true;
    var method = form.querySelector('input[name="payment"]:checked').value;
    var ref = 'DEMO-' + Date.now().toString(36).toUpperCase();
    done.innerHTML = '<h2>Demo order placed — thank you, ' + esc(form.name.value.trim()) + '.</h2>' +
      '<p><strong>Demo reference:</strong> ' + ref + '<br><strong>Total:</strong> ' + inr(total) +
      '<br><strong>Payment method chosen:</strong> ' +
      (method === 'cod' ? 'Cash on Delivery' : 'Prepaid (demo — no payment was taken)') + '</p>' +
      '<p>This is a demo checkout for review only. No payment was taken and no real order has been ' +
      'sent to Vaanijyam. To place a real order, please use vaanijyam.in or WhatsApp +91-7426877067.</p>' +
      '<p><a class="d-link" href="shop.html">Continue shopping</a></p>';
    done.hidden = false;
    form.hidden = true;
    try { localStorage.removeItem(KEY); } catch (ex) {}
    document.querySelectorAll('[data-cart-count],[data-bag-count]').forEach(function (el) {
      el.textContent = '0'; el.hidden = true; });
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
