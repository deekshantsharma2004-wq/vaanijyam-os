/* Vaanijyam copy — shared cart.
   localStorage key: vaanijyam_cart
   Schema: [{slug, name, price, size, qty, image}]  (price in rupees, number) */
(function () {
  'use strict';
  var KEY = 'vaanijyam_cart';

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(raw) ? raw.filter(function (i) { return i && i.slug; }) : [];
    } catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    updateCount(items);
  }
  function count(items) { return items.reduce(function (n, i) { return n + (Number(i.qty) || 0); }, 0); }
  function subtotal(items) { return items.reduce(function (n, i) { return n + (Number(i.price) || 0) * (Number(i.qty) || 0); }, 0); }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function updateCount(items) {
    var n = count(items || load());
    document.querySelectorAll('[data-cart-count],[data-bag-count]').forEach(function (el) {
      el.textContent = n; el.hidden = n === 0; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Public helper so product pages (other teams) share one schema. */
  window.VaanijyamCart = {
    key: KEY, load: load, save: save, subtotal: subtotal, inr: inr,
    add: function (item) {
      var items = load();
      var found = items.find(function (i) { return i.slug === item.slug && i.size === item.size; });
      if (found) found.qty = Math.min(10, (Number(found.qty) || 1) + (Number(item.qty) || 1));
      else items.push({ slug: item.slug, name: item.name, price: Number(item.price) || 0,
        size: item.size || '', qty: Number(item.qty) || 1, image: item.image || '' });
      save(items); return items;
    },
    clear: function () { save([]); }
  };

  var list = document.getElementById('d-cart-list');
  if (!list) { updateCount(); return; }
  var empty = document.getElementById('d-cart-empty');
  var summary = document.getElementById('d-cart-summary');

  function render() {
    var items = load();
    updateCount(items);
    empty.hidden = items.length > 0;
    summary.hidden = items.length === 0;
    list.innerHTML = items.map(function (i, idx) {
      var img = i.image
        ? '<img src="' + esc(i.image) + '" alt="' + esc(i.name) + '" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
        : '<span class="photo-placeholder"><b>' + esc(i.name) + '</b><small>Photo unavailable</small></span>';
      return '<article class="d-cart-item">' + img + '<div>' +
        '<div class="d-row"><h3>' + esc(i.name) + '</h3><strong>' + inr(i.price * i.qty) + '</strong></div>' +
        '<p class="d-muted">' + (i.size ? 'Size: ' + esc(i.size) + ' · ' : '') + inr(i.price) + ' each</p>' +
        '<div class="d-row"><span class="d-qty">' +
          '<button type="button" data-act="dec" data-i="' + idx + '" aria-label="Decrease quantity of ' + esc(i.name) + '">−</button>' +
          '<output aria-label="Quantity">' + i.qty + '</output>' +
          '<button type="button" data-act="inc" data-i="' + idx + '" aria-label="Increase quantity of ' + esc(i.name) + '">+</button></span>' +
          '<button type="button" class="d-remove" data-act="remove" data-i="' + idx + '">Remove</button></div>' +
        '</div></article>';
    }).join('');
    document.getElementById('d-cart-subtotal').textContent = inr(subtotal(items));
    document.getElementById('d-cart-count').textContent = count(items) + (count(items) === 1 ? ' item' : ' items');
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var items = load(), i = Number(btn.dataset.i);
    if (!items[i]) return;
    if (btn.dataset.act === 'inc') items[i].qty = Math.min(10, (Number(items[i].qty) || 1) + 1);
    if (btn.dataset.act === 'dec') items[i].qty = Math.max(1, (Number(items[i].qty) || 1) - 1);
    if (btn.dataset.act === 'remove') items.splice(i, 1);
    save(items); render();
  });

  render();
})();
