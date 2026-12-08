'use strict';
/* Vaanijyam Admin OS — demo UI. All business logic lives in core.js (window.AdminCore).
   Demo data only: state is persisted in this browser's localStorage. */
(function () {
  var LS_KEY = 'vaanijyam_admin_os_v1';
  var SS_KEY = 'vaanijyam_admin_os_signed_in';
  var Core = window.AdminCore || null;

  var state = null;
  var catalogue = [];
  var ui = {
    module: 'action',
    orderFilter: 'all',
    expandedOrder: null,
    invSearch: '', invLowOnly: false, expandedInv: null,
    prodSearch: '',
    selectedCustomer: null,
    selectedChat: null
  };

  var MODULES = [
    ['action', 'Action Centre'], ['orders', 'Orders'], ['inventory', 'Inventory'],
    ['finance', 'Finance'], ['returns', 'Returns'], ['customers', 'Customers'],
    ['inbox', 'Inbox & Socials'], ['products', 'Products'], ['tasks', 'Tasks'],
    ['integrations', 'Integrations'], ['health', 'Site Health'], ['settings', 'Settings']
  ];

  /* ---------- helpers ---------- */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function money(v) {
    var n = Number(v);
    if (!isFinite(n)) return '₹—';
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function label(v) {
    return String(v == null ? '—' : v).replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function norm(v) { return String(v == null ? '' : v).toLowerCase().replace(/[\s-]+/g, '_'); }
  function fmtDate(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d.getTime())) return esc(v);
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function $(id) { return document.getElementById(id); }
  function customerById(id) { return arr(state && state.customers).filter(function (c) { return c.id === id; })[0] || null; }
  function productById(id) { return arr(state && state.products).filter(function (p) { return p.id === id; })[0] || null; }
  function orderById(id) { return arr(state && state.orders).filter(function (o) { return o.id === id; })[0] || null; }
  function productSizes(p) {
    return arr(p && p.sizes).map(function (s) { return (s && typeof s === 'object') ? String(s.size) : String(s); })
      .concat(arr(p && p.sizesAvailable).map(String))
      .filter(function (s, i, a) { return s && a.indexOf(s) === i; });
  }
  function productImage(p) {
    var img = (p && (p.image || (arr(p.images)[0]))) || null;
    return img ? '../' + String(img).replace(/^\.?\//, '') : null;
  }
  function isVisible(p) { return p && p.visible !== false && p.hidden !== true && norm(p.visibility) !== 'hidden'; }
  function stockOf(p) {
    var s = {};
    try { s = (Core && Core.productStock(state, p.id)) || {}; } catch (e) { s = {}; }
    return {
      available: num(s.available != null ? s.available : s.avail),
      reserved: num(s.reserved),
      quarantine: num(s.quarantine != null ? s.quarantine : s.quarantined),
      onHand: num(s.onHand != null ? s.onHand : (s.on_hand != null ? s.on_hand : s.total))
    };
  }
  function sizeBalances(p, size) {
    var s = {};
    try { s = (Core && Core.balances(state, p.id, size)) || {}; } catch (e) { s = {}; }
    return {
      available: num(s.available != null ? s.available : s.avail),
      reserved: num(s.reserved),
      quarantine: num(s.quarantine != null ? s.quarantine : s.quarantined),
      onHand: num(s.onHand != null ? s.onHand : (s.on_hand != null ? s.on_hand : s.total))
    };
  }
  function badge(text, kind) { return '<span class="badge' + (kind ? ' badge-' + kind : '') + '">' + esc(text) + '</span>'; }
  function statusBadge(status) {
    var s = norm(status);
    var kind = '';
    if (/delivered|collected|paid|approved|completed|done|visible|active|resolved/.test(s)) kind = 'ok';
    else if (/cancel|reject|failed|exception|overdue|hidden|unpaid/.test(s)) kind = 'bad';
    else if (/pending|new|requested|inspect|unverified|due/.test(s)) kind = 'warn';
    return badge(label(status), kind);
  }
  function emptyBox(msg) { return '<div class="empty">' + esc(msg) + '</div>'; }

  var toastTimer = null;
  function toast(msg, isError) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (isError ? ' error' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 4200);
  }

  /* ---------- persistence ---------- */
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: demo continues in memory */ }
  }
  function validState(s) {
    if (!s || typeof s !== 'object') return false;
    var arrays = ['products', 'orders', 'customers', 'ledger', 'chats', 'payments',
      'returns', 'credits', 'expenses', 'tasks', 'audit'];
    for (var i = 0; i < arrays.length; i++) {
      if (!Array.isArray(s[arrays[i]])) return false;
    }
    return s.products.length > 0 &&
      !!s.settings && typeof s.settings === 'object' && !Array.isArray(s.settings);
  }
  function seed() {
    state = Core.seedState(catalogue);
    save();
  }
  function loadState() {
    var raw = null;
    try { raw = localStorage.getItem(LS_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (validState(parsed)) { state = parsed; return; }
      } catch (e) { /* corrupt: reseed below */ }
    }
    seed();
  }

  /* Run a core mutator, persist + toast + re-render. Returns true on success. */
  function mutate(result, successMsg) {
    if (result && result.ok) {
      save();
      toast(successMsg || 'Saved.');
      render();
      return true;
    }
    toast((result && result.error) ? String(result.error) : 'That action could not be completed.', true);
    return false;
  }
  function callCore(fn, successMsg) {
    if (!Core) { toast('Admin core (core.js) is not loaded, so actions are unavailable in this demo.', true); return false; }
    var result;
    try { result = fn(); } catch (e) { toast('Action failed: ' + (e && e.message ? e.message : e), true); return false; }
    return mutate(result, successMsg);
  }

  /* ---------- navigation / shell ---------- */
  function counts() {
    try { return (Core && Core.actionCounts(state)) || {}; } catch (e) { return {}; }
  }
  function navCount(key, c) {
    var map = { orders: c.newOrders, returns: c.returnsPending, inbox: c.unreadChats, inventory: c.lowStock, action: c.pendingApprovals };
    return num(map[key]);
  }
  function renderNav() {
    var c = counts();
    $('nav').innerHTML = MODULES.map(function (m) {
      var n = navCount(m[0], c);
      return '<button type="button" data-nav="' + m[0] + '"' + (ui.module === m[0] ? ' class="active" aria-current="page"' : '') + '>' +
        '<span>' + esc(m[1]) + '</span>' + (n > 0 ? '<span class="count">' + n + '</span>' : '') + '</button>';
    }).join('');
  }
  function go(module, apply) {
    ui.module = module;
    if (apply) apply();
    $('search-results').hidden = true;
    render();
    $('view').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function pageHead(title, sub) {
    return '<div class="page-head"><p class="eyebrow">Demo &middot; Vaanijyam Admin OS</p><h2>' + esc(title) + '</h2>' +
      (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>';
  }
  function render() {
    if (!state) return;
    renderNav();
    var views = {
      action: viewAction, orders: viewOrders, inventory: viewInventory, finance: viewFinance,
      returns: viewReturns, customers: viewCustomers, inbox: viewInbox, products: viewProducts,
      tasks: viewTasks, integrations: viewIntegrations, health: viewHealth, settings: viewSettings
    };
    $('view').innerHTML = (views[ui.module] || viewAction)();
    bindView();
  }

  /* ---------- Action Centre ---------- */
  function auditText(e) {
    if (typeof e === 'string') return e;
    if (!e || typeof e !== 'object') return '';
    var text = e.detail || e.event || e.message || e.description || label(e.action || e.type || 'Activity');
    return e.ref ? text + ' (' + e.ref + ')' : text;
  }
  function auditAt(e) { return (e && typeof e === 'object') ? (e.at || e.time || e.date || e.createdAt) : null; }
  function viewAction() {
    var c = counts();
    var cards = [
      ['New orders', c.newOrders, 'orders', 'new', 'Orders waiting for confirmation'],
      ['Orders to pack', c.toPack, 'orders', 'confirmed', 'Confirmed orders ready to pack'],
      ['Payment exceptions', c.paymentExceptions, 'finance', null, 'Payments needing attention'],
      ['Overdue returns', c.overdueReturns, 'returns', null, 'Returns past their inspection window'],
      ['Returns pending', c.returnsPending, 'returns', null, 'Returns waiting for inspection'],
      ['Low stock', c.lowStock, 'inventory', 'low', 'Products with a size at 2 or less'],
      ['Unread chats', c.unreadChats, 'inbox', null, 'Customer messages not yet read'],
      ['Pending approvals', c.pendingApprovals, 'returns', null, 'Decisions waiting on you']
    ];
    var audit = arr(state.audit).slice(-15).reverse();
    return pageHead('Action Centre', 'What needs doing now, counted from the demo records themselves — every card opens the module behind the number.') +
      '<div class="grid grid-cards">' + cards.map(function (card) {
        return '<button type="button" class="card" data-action-card="' + card[2] + '" data-action-filter="' + esc(card[3] || '') + '">' +
          '<div class="stat-label">' + esc(card[0]) + '</div><div class="stat-num">' + num(card[1]) + '</div>' +
          '<div class="stat-hint">' + esc(card[4]) + '</div></button>';
      }).join('') + '</div>' +
      '<section class="section"><h3>Recent activity</h3>' +
      (audit.length
        ? '<div class="card"><ul class="timeline">' + audit.map(function (e) {
            return '<li>' + esc(auditText(e)) + (auditAt(e) ? ' <span class="muted small">· ' + fmtDate(auditAt(e)) + '</span>' : '') + '</li>';
          }).join('') + '</ul></div>'
        : emptyBox('No activity recorded yet. Actions you take in this demo will appear here.')) +
      '</section>';
  }

  /* ---------- Orders ---------- */
  function isCod(order) { return /cod|cash/.test(norm(order.paymentMethod)); }
  function orderActions(o) {
    var s = norm(o.status);
    var terminal = /cancel|delivered|returned|closed|completed/.test(s) && s !== 'delivered';
    var acts = [];
    if (/new|pending|placed|unconfirmed|awaiting/.test(s)) acts.push(['confirm', 'Confirm order']);
    if (/confirmed|to_pack|packing/.test(s)) acts.push(['pack', 'Pack order']);
    if (isCod(o) && !o.codVerified && !/cancel|delivered/.test(s)) acts.push(['verify_cod', 'Verify COD']);
    if (/packed|ready_to_ship/.test(s)) acts.push(['ship', 'Ship order']);
    if (/shipped|out_for_delivery|in_transit/.test(s)) acts.push(['deliver', 'Mark delivered']);
    if (isCod(o) && s === 'delivered' && !/collected|paid/.test(norm(o.paymentStatus))) acts.push(['collect_cod', 'Collect COD']);
    if (!terminal && !/shipped|delivered/.test(s)) acts.push(['cancel', 'Cancel order']);
    if (s === 'delivered') acts.push(['create_return', 'Create return']);
    if (!acts.length && !terminal) {
      /* Unknown status wording from core: offer the lifecycle and let core validate. */
      acts = [['confirm', 'Confirm order'], ['pack', 'Pack order'], ['ship', 'Ship order'], ['deliver', 'Mark delivered'], ['cancel', 'Cancel order']];
    }
    return acts;
  }
  function viewOrders() {
    var orders = arr(state.orders);
    var statuses = ['all'].concat(orders.map(function (o) { return norm(o.status); })
      .filter(function (s, i, a) { return s && a.indexOf(s) === i; }));
    if (statuses.indexOf(ui.orderFilter) === -1) ui.orderFilter = 'all';
    var shown = orders.filter(function (o) { return ui.orderFilter === 'all' || norm(o.status) === ui.orderFilter; });

    var customerOpts = arr(state.customers).map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + (c.city ? ' — ' + esc(c.city) : '') + '</option>';
    }).join('');
    var productOpts = arr(state.products).filter(isVisible).map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' — ' + money(p.price) + '</option>';
    }).join('');

    var rows = shown.map(function (o) {
      var cust = customerById(o.customerId);
      var open = ui.expandedOrder === o.id;
      var html = '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + esc(o.id) + '</span> ' + statusBadge(o.status) + ' ' +
        badge(label(o.paymentMethod) + ' · ' + label(o.paymentStatus), /exception|unpaid|failed/.test(norm(o.paymentStatus)) ? 'bad' : '') +
        '<div class="muted small">' + esc(cust ? cust.name : 'Unknown customer') + ' · ' + esc(label(o.channel)) + ' · ' + fmtDate(o.createdAt) + '</div></div>' +
        '<div><strong>' + money(o.total) + '</strong> ' +
        '<button type="button" class="btn btn-ghost btn-sm" data-toggle-order="' + esc(o.id) + '" aria-expanded="' + open + '">' + (open ? 'Hide details' : 'View details') + '</button></div></div>';
      if (open) {
        html += '<div class="detail"><h3>Items</h3><div class="table-wrap"><table><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>' +
          arr(o.items).map(function (it) {
            return '<tr><td>' + esc(it.name || (productById(it.productId) || {}).name || it.productId) + '</td><td>' + esc(it.size) + '</td><td>' + num(it.qty) + '</td><td>' + money(it.unitPrice) + '</td><td>' + money(num(it.qty) * num(it.unitPrice)) + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<dl class="kv"><div><dt>Order total</dt><dd>' + money(o.total) + '</dd></div>' +
          '<div><dt>Payment</dt><dd>' + esc(label(o.paymentMethod)) + ' — ' + esc(label(o.paymentStatus)) + (isCod(o) ? (o.codVerified ? ' · COD verified' : ' · COD not verified') : '') + '</dd></div>' +
          '<div><dt>Channel</dt><dd>' + esc(label(o.channel)) + '</dd></div>' +
          '<div><dt>Delivered</dt><dd>' + fmtDate(o.deliveredAt) + '</dd></div></dl>' +
          '<h3>Timeline</h3>' + (arr(o.timeline).length
            ? '<ul class="timeline">' + arr(o.timeline).map(function (t) {
                return '<li>' + esc(typeof t === 'string' ? t : (t.event || t.action || t.message || 'Update')) +
                  ((t && t.at) ? ' <span class="muted small">· ' + fmtDate(t.at) + '</span>' : '') + '</li>';
              }).join('') + '</ul>'
            : '<p class="muted">No timeline events recorded.</p>') +
          '<div class="actions">' + orderActions(o).map(function (a) {
            return '<button type="button" class="btn btn-sm' + (a[0] === 'cancel' ? ' btn-danger' : ' btn-primary') + '" data-order-action="' + a[0] + '" data-order-id="' + esc(o.id) + '">' + esc(a[1]) + '</button>';
          }).join('') + '</div></div>';
      }
      return html + '</article>';
    }).join('');

    return pageHead('Orders', 'Demo orders only. Every action below runs through the core order lifecycle and updates stock, payments and the timeline together.') +
      '<section class="card section" style="margin-top:0"><h3>Create demo order</h3>' +
      '<form id="create-order" class="form-grid">' +
      '<div><label for="co-customer">Customer</label><select id="co-customer" required>' + customerOpts + '</select></div>' +
      '<div><label for="co-product">Product</label><select id="co-product" required>' + productOpts + '</select></div>' +
      '<div><label for="co-size">Size</label><select id="co-size" required></select></div>' +
      '<div><label for="co-qty">Quantity</label><input id="co-qty" type="number" min="1" step="1" value="1" required></div>' +
      '<div><label for="co-payment">Payment method</label><select id="co-payment"><option value="COD">Cash on Delivery (COD)</option><option value="Prepaid">Prepaid (online payment)</option></select></div>' +
      '<div><label for="co-channel">Channel</label><select id="co-channel"><option>Website</option><option>WhatsApp</option><option>Instagram</option><option>Store</option></select></div>' +
      '<button type="submit" class="btn btn-primary">Create order</button></form></section>' +
      '<div class="toolbar"><div class="chips" role="group" aria-label="Filter orders by status">' +
      statuses.map(function (s) {
        return '<button type="button" class="chip' + (ui.orderFilter === s ? ' active' : '') + '" data-order-filter="' + esc(s) + '">' + esc(s === 'all' ? 'All orders' : label(s)) + '</button>';
      }).join('') + '</div></div>' +
      (shown.length ? '<div class="row-list">' + rows + '</div>' : emptyBox('No orders with this status in the demo data.'));
  }
  function fillOrderSizes() {
    var sel = $('co-product'), sizeSel = $('co-size');
    if (!sel || !sizeSel) return;
    var product = productById(sel.value);
    var sizeRows = arr(product && product.sizes).filter(function (s) { return s && typeof s === 'object'; });
    if (sizeRows.length) {
      sizeSel.innerHTML = sizeRows.map(function (s) {
        var price = s.price != null ? s.price : (product ? product.price : null);
        return '<option value="' + esc(s.size) + '">' + esc(s.size) +
          (price != null ? ' — ' + money(price) : '') + '</option>';
      }).join('');
      return;
    }
    var sizes = productSizes(product);
    sizeSel.innerHTML = sizes.length
      ? sizes.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('')
      : '<option value="">No sizes listed</option>';
  }

  /* ---------- Inventory ---------- */
  function isLowStock(p) {
    return productSizes(p).some(function (size) { return sizeBalances(p, size).available <= 2; });
  }
  function viewInventory() {
    var q = ui.invSearch.trim().toLowerCase();
    var rows = arr(state.products).map(function (p) { return { p: p, s: stockOf(p) }; })
      .filter(function (r) {
        if (ui.invLowOnly && !isLowStock(r.p)) return false;
        if (q && (String(r.p.name) + ' ' + String(r.p.category || '')).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    var body = rows.map(function (r) {
      var p = r.p, s = r.s, open = ui.expandedInv === p.id;
      var html = '<tr><td><strong>' + esc(p.name) + '</strong>' + (isLowStock(p) ? ' ' + badge('Low stock', 'warn') : '') + '</td>' +
        '<td>' + esc(p.category || '—') + '</td><td>' + s.available + '</td><td>' + s.reserved + '</td><td>' + s.quarantine + '</td><td>' + s.onHand + '</td>' +
        '<td><button type="button" class="btn btn-ghost btn-sm" data-toggle-inv="' + esc(p.id) + '" aria-expanded="' + open + '">' + (open ? 'Hide' : 'Sizes & ledger') + '</button></td></tr>';
      if (open) {
        var sizes = productSizes(p);
        var ledger = arr(state.ledger).filter(function (e) { return e.productId === p.id; }).slice(-10).reverse();
        html += '<tr><td colspan="7"><div class="detail" style="margin:0;border:0;padding:0">' +
          '<h3>Stock by size</h3>' + (sizes.length
            ? '<div class="table-wrap"><table><thead><tr><th>Size</th><th>Available</th><th>Reserved</th><th>Quarantine</th><th>On hand</th></tr></thead><tbody>' +
              sizes.map(function (size) {
                var b = sizeBalances(p, size);
                return '<tr><td>' + esc(size) + '</td><td>' + b.available + '</td><td>' + b.reserved + '</td><td>' + b.quarantine + '</td><td>' + b.onHand + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<p class="muted">No sizes listed for this product.</p>') +
          '<h3 style="margin-top:16px">Recent ledger entries</h3>' + (ledger.length
            ? '<ul class="timeline">' + ledger.map(function (e) {
                return '<li>' + esc(label(e.type || e.event || 'Movement')) + ' · size ' + esc(e.size || '—') + ' · qty ' + esc(e.qty != null ? e.qty : (e.quantity != null ? e.quantity : '—')) +
                  (e.note ? ' · ' + esc(e.note) : '') + ((e.at || e.createdAt) ? ' <span class="muted small">· ' + fmtDate(e.at || e.createdAt) + '</span>' : '') + '</li>';
              }).join('') + '</ul>'
            : '<p class="muted">No ledger entries for this product yet.</p>') +
          '<h3 style="margin-top:16px">Adjust stock</h3>' +
          '<form class="form-grid" data-adjust-form="' + esc(p.id) + '">' +
          '<div><label>Size</label><select name="size" required>' + sizes.map(function (size) { return '<option value="' + esc(size) + '">' + esc(size) + '</option>'; }).join('') + '</select></div>' +
          '<div><label>Adjustment type</label><select name="type"><option value="receiving">Receiving (new stock in)</option><option value="adjustment_in">Adjustment in</option><option value="adjustment_out">Adjustment out</option><option value="damage">Damage</option><option value="quarantine">Move to quarantine</option><option value="release_quarantine">Release from quarantine</option></select></div>' +
          '<div><label>Quantity</label><input name="qty" type="number" min="1" step="1" value="1" required></div>' +
          '<div><label>Note</label><input name="note" type="text" placeholder="Reason for adjustment"></div>' +
          '<button type="submit" class="btn btn-primary">Apply adjustment</button></form>' +
          '</div></td></tr>';
      }
      return html;
    }).join('');
    return pageHead('Inventory', 'Stock is a ledger of movements, never an editable number. Available, reserved and quarantine balances come from the core.') +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="inv-search">Search inventory</label>' +
      '<input id="inv-search" type="search" placeholder="Search product or category…" value="' + esc(ui.invSearch) + '"></div>' +
      '<button type="button" class="chip' + (ui.invLowOnly ? ' active' : '') + '" id="inv-low" aria-pressed="' + ui.invLowOnly + '">Low stock only (a size at 2 or less)</button></div>' +
      (rows.length
        ? '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Available</th><th>Reserved</th><th>Quarantine</th><th>On hand</th><th></th></tr></thead><tbody>' + body + '</tbody></table></div>'
        : emptyBox('No products match this inventory filter.'));
  }

  /* ---------- Finance ---------- */
  function viewFinance() {
    var f = {};
    try { f = (Core && Core.financeSummary(state)) || {}; } catch (e) { f = {}; }
    var cards = [
      ['Gateway collected', f.gatewayCollected], ['COD collected', f.codCollected],
      ['COD pending with courier', f.codPendingCourier], ['Refunds pending', f.refundsPending],
      ['Store credit issued', f.storeCreditIssued], ['Expenses', f.expensesTotal],
      ['Total collected', f.collectedTotal], ['Contribution', f.contribution]
    ];
    var missing = arr(f.missingCosts);
    var honesty = f.complete
      ? '<p class="note note-ok">Contribution is complete for the demo data — all tracked costs are present.</p>'
      : '<p class="note"><strong>Contribution incomplete</strong> — missing: ' + esc(missing.length ? missing.join(', ') : 'cost data not yet recorded') +
        '. Sales are not profit; do not read the contribution figure as final until these costs are recorded.</p>';
    var payments = arr(state.payments).slice().reverse();
    var expenses = arr(state.expenses).slice().reverse();
    return pageHead('Finance', 'Demo money movement only — no payment gateway, bank or courier is connected.') +
      '<div class="grid grid-cards">' + cards.map(function (c) {
        return '<div class="card"><div class="stat-label">' + esc(c[0]) + '</div><div class="stat-num" style="font-size:1.6rem">' + money(c[1]) + '</div></div>';
      }).join('') + '</div>' +
      '<section class="section">' + honesty + '</section>' +
      '<section class="section"><h3>Payments</h3>' + (payments.length
        ? '<div class="table-wrap"><table><thead><tr><th>Payment</th><th>Order</th><th>Method</th><th>Status</th><th>Amount</th><th>When</th></tr></thead><tbody>' +
          payments.map(function (pay) {
            return '<tr><td>' + esc(pay.id || '—') + '</td><td>' + esc(pay.orderId || '—') + '</td><td>' + esc(label(pay.method || pay.paymentMethod)) + '</td><td>' + statusBadge(pay.status) + '</td><td>' + money(pay.amount) + '</td><td>' + fmtDate(pay.at || pay.createdAt || pay.date) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : emptyBox('No payments recorded in the demo data yet.')) + '</section>' +
      '<section class="section"><h3>Expenses</h3>' +
      '<form id="add-expense" class="form-grid card" style="margin-bottom:14px">' +
      '<div><label for="exp-label">Label</label><input id="exp-label" required placeholder="e.g. Packaging material"></div>' +
      '<div><label for="exp-amount">Amount (₹)</label><input id="exp-amount" type="number" min="0" step="0.01" required></div>' +
      '<div><label for="exp-category">Category</label><select id="exp-category"><option>Product cost</option><option>Ad spend</option><option>Operations</option><option>Packaging</option><option>Shipping</option><option>Marketing</option><option>Rent</option><option>Other</option></select></div>' +
      '<button type="submit" class="btn btn-primary">Add expense</button></form>' +
      (expenses.length
        ? '<div class="table-wrap"><table><thead><tr><th>Label</th><th>Category</th><th>Amount</th><th>When</th></tr></thead><tbody>' +
          expenses.map(function (e) {
            return '<tr><td>' + esc(e.label) + '</td><td>' + esc(label(e.category)) + '</td><td>' + money(e.amount) + '</td><td>' + fmtDate(e.at || e.createdAt || e.date) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : emptyBox('No expenses recorded yet.')) + '</section>';
  }

  /* ---------- Returns ---------- */
  function viewReturns() {
    var returns = arr(state.returns).slice().reverse();
    var credits = arr(state.credits).slice().reverse();
    var rows = returns.map(function (r) {
      var cust = customerById(r.customerId);
      var pending = !/approved|rejected|completed|closed|resolved/.test(norm(r.status));
      return '<article class="row-card"><div class="row-head"><div><span class="row-title">' + esc(r.id) + '</span> ' + statusBadge(r.status) +
        '<div class="muted small">Order ' + esc(r.orderId) + ' · ' + esc(cust ? cust.name : 'Unknown customer') + ' · requested ' + fmtDate(r.requestedAt) + '</div></div>' +
        '<div>' + (r.creditAmount != null ? '<strong>' + money(r.creditAmount) + '</strong> ' + (pending ? 'expected store credit if approved' : 'store credit') : '') +
        (r.disposition ? ' ' + badge(label(r.disposition)) : '') + '</div></div>' +
        (arr(r.items).length ? '<ul class="timeline">' + arr(r.items).map(function (it) {
          return '<li>' + esc(it.name || (productById(it.productId) || {}).name || it.productId) + ' · size ' + esc(it.size) + ' · qty ' + num(it.qty) + '</li>';
        }).join('') + '</ul>' : '') +
        (pending ? '<div class="actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-inspect="approve" data-disposition="restock" data-return-id="' + esc(r.id) + '">Approve — restock</button>' +
          '<button type="button" class="btn btn-gold btn-sm" data-inspect="approve" data-disposition="quarantine" data-return-id="' + esc(r.id) + '">Approve — quarantine</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-inspect="reject" data-disposition="" data-return-id="' + esc(r.id) + '">Reject return</button></div>'
          : '<p class="muted small" style="margin-top:10px">Inspection decided — no further action on this return.</p>') +
        '</article>';
    }).join('');
    var exchangeDays = (state.settings && state.settings.exchangeDays != null) ? state.settings.exchangeDays : 7;
    return pageHead('Returns', exchangeDays + '-day exchange policy: approved returns issue store credit. Inspect each item before it goes back to stock or into quarantine.') +
      (returns.length ? '<div class="row-list">' + rows + '</div>' : emptyBox('No returns in the demo data. Create one from a delivered order.')) +
      '<section class="section"><h3>Store credits</h3>' + (credits.length
        ? '<div class="table-wrap"><table><thead><tr><th>Credit</th><th>Customer</th><th>Amount</th><th>Status</th><th>Issued</th></tr></thead><tbody>' +
          credits.map(function (cr) {
            var cust = customerById(cr.customerId);
            return '<tr><td>' + esc(cr.id || '—') + '</td><td>' + esc(cust ? cust.name : (cr.customerId || '—')) + '</td><td>' + money(cr.amount) + '</td><td>' + statusBadge(cr.status || 'issued') + '</td><td>' + fmtDate(cr.at || cr.createdAt || cr.issuedAt) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : emptyBox('No store credits issued yet.')) + '</section>';
  }

  /* ---------- Customers ---------- */
  function customerOrders(id) { return arr(state.orders).filter(function (o) { return o.customerId === id; }); }
  function customerPayments(cust) {
    var direct = arr(state.payments).filter(function (p) { return p.customerId === cust.id; });
    if (direct.length) return direct;
    var ids = customerOrders(cust.id).map(function (o) { return o.id; });
    return arr(state.payments).filter(function (p) { return ids.indexOf(p.orderId) !== -1; });
  }
  function totalSpent(cust) {
    return customerOrders(cust.id)
      .filter(function (o) {
        var ps = norm(o.paymentStatus);
        return ps === 'paid' || ps === 'collected';
      })
      .reduce(function (sum, o) { return sum + num(o.total); }, 0);
  }
  function viewCustomers() {
    var customers = arr(state.customers);
    var list = customers.length
      ? '<div class="table-wrap"><table><thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Orders</th><th>Total spent</th><th></th></tr></thead><tbody>' +
        customers.map(function (c) {
          return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + esc(c.phone || '—') + '</td><td>' + esc(c.city || '—') + '</td><td>' +
            customerOrders(c.id).length + '</td><td>' + money(totalSpent(c)) + '</td>' +
            '<td><button type="button" class="btn btn-ghost btn-sm" data-customer="' + esc(c.id) + '">View 360</button></td></tr>';
        }).join('') + '</tbody></table></div>'
      : emptyBox('No customers in the demo data.');
    var detail = '';
    var cust = ui.selectedCustomer ? customerById(ui.selectedCustomer) : null;
    if (cust) {
      var orders = customerOrders(cust.id);
      var payments = customerPayments(cust);
      var chats = arr(state.chats).filter(function (ch) { return ch.customerId === cust.id; });
      var returns = arr(state.returns).filter(function (r) { return r.customerId === cust.id; });
      detail = '<section class="section card"><div class="row-head"><h3>' + esc(cust.name) + ' — Customer 360</h3>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="close-customer">Close</button></div>' +
        '<dl class="kv"><div><dt>Phone</dt><dd>' + esc(cust.phone || '—') + '</dd></div>' +
        '<div><dt>City</dt><dd>' + esc(cust.city || '—') + '</dd></div>' +
        '<div><dt>Marketing consent</dt><dd>' + (cust.consent ? 'Given' : 'Not given') + '</dd></div>' +
        '<div><dt>Total spent</dt><dd>' + money(totalSpent(cust)) + '</dd></div></dl>' +
        '<h3>Orders (' + orders.length + ')</h3>' + (orders.length
          ? '<ul class="timeline">' + orders.map(function (o) {
              return '<li><button type="button" class="chip" data-open-order="' + esc(o.id) + '">' + esc(o.id) + '</button> ' + statusBadge(o.status) + ' ' + money(o.total) + ' · ' + fmtDate(o.createdAt) + '</li>';
            }).join('') + '</ul>' : '<p class="muted">No orders yet.</p>') +
        '<h3>Payments (' + payments.length + ')</h3>' + (payments.length
          ? '<ul class="timeline">' + payments.map(function (p) {
              return '<li>' + esc(p.id || 'Payment') + ' · order ' + esc(p.orderId || '—') + ' · ' + money(p.amount) + ' · ' + esc(label(p.status)) + '</li>';
            }).join('') + '</ul>' : '<p class="muted">No payments recorded.</p>') +
        '<h3>Conversations (' + chats.length + ')</h3>' + (chats.length
          ? '<ul class="timeline">' + chats.map(function (ch) {
              return '<li><button type="button" class="chip" data-open-chat="' + esc(ch.id) + '">' + esc(label(ch.channel)) + ' chat</button> ' +
                (num(ch.unread) ? badge(num(ch.unread) + ' unread', 'warn') : badge('Read', 'ok')) + '</li>';
            }).join('') + '</ul>' : '<p class="muted">No conversations.</p>') +
        '<h3>Returns (' + returns.length + ')</h3>' + (returns.length
          ? '<ul class="timeline">' + returns.map(function (r) {
              return '<li>' + esc(r.id) + ' · order ' + esc(r.orderId) + ' · ' + esc(label(r.status)) +
                (r.creditAmount != null ? ' · ' + money(r.creditAmount) + ' store credit' : '') + '</li>';
            }).join('') + '</ul>' : '<p class="muted">No returns.</p>') +
        '</section>';
    }
    return pageHead('Customers', 'Demo customer records. Open a Customer 360 to see orders, payments, conversations and returns together.') + list + detail;
  }

  /* ---------- Inbox & Socials ---------- */
  function viewInbox() {
    var chats = arr(state.chats);
    var selected = chats.filter(function (c) { return c.id === ui.selectedChat; })[0] || chats[0] || null;
    if (selected) ui.selectedChat = selected.id;
    var list = chats.length ? '<div class="chat-list">' + chats.map(function (ch) {
      var cust = customerById(ch.customerId);
      var last = arr(ch.messages).slice(-1)[0];
      return '<button type="button" class="card chat-item' + (selected && ch.id === selected.id ? ' active' : '') + '" data-chat="' + esc(ch.id) + '">' +
        '<div class="row-head"><strong>' + esc(cust ? cust.name : 'Unknown customer') + '</strong>' +
        (num(ch.unread) ? badge(num(ch.unread) + ' unread', 'warn') : '') + '</div>' +
        '<div class="muted small">' + esc(label(ch.channel)) + (ch.takeover ? ' · Human takeover on' : '') + '</div>' +
        (last ? '<div class="small">' + esc(String(last.text || '').slice(0, 90)) + '</div>' : '') + '</button>';
    }).join('') + '</div>' : emptyBox('No demo conversations yet.');

    var pane = '';
    if (selected) {
      var cust2 = customerById(selected.customerId);
      var linked = selected.linkedOrderId ? orderById(selected.linkedOrderId) : null;
      pane = '<div class="card"><div class="row-head"><h3>' + esc(cust2 ? cust2.name : 'Conversation') + '</h3>' +
        '<span>' + badge(label(selected.channel)) + ' ' + (selected.takeover ? badge('Human takeover', 'warn') : badge('Manual replies (demo)')) + '</span></div>' +
        '<p class="muted small">' + (cust2 ? esc(cust2.phone || '') + (cust2.city ? ' · ' + esc(cust2.city) : '') + ' · ' : '') +
        (linked ? 'Linked order <button type="button" class="chip" data-open-order="' + esc(linked.id) + '">' + esc(linked.id) + '</button> ' + statusBadge(linked.status)
                : 'No linked order') + '</p>' +
        '<div class="messages">' + (arr(selected.messages).length
          ? arr(selected.messages).map(function (m) {
              var mine = ['staff', 'agent', 'admin', 'store', 'human', 'ai', 'support'].indexOf(norm(m.from)) !== -1;
              return '<div class="msg' + (mine ? ' mine' : '') + '">' + esc(m.text) +
                '<div class="msg-meta">' + esc(label(m.from)) + (m.at ? ' · ' + fmtDate(m.at) : '') + '</div></div>';
            }).join('')
          : '<p class="muted">No messages in this conversation yet.</p>') + '</div>' +
        '<form id="reply-form" class="reply-row"><label class="sr-only" for="reply-text">Reply</label>' +
        '<input id="reply-text" type="text" placeholder="Write a reply…" required>' +
        '<button type="submit" class="btn btn-primary">Send reply</button></form>' +
        '<div class="actions">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="chat-read">Mark read</button>' +
        (selected.takeover ? badge('Human takeover is on', 'warn')
          : '<button type="button" class="btn btn-gold btn-sm" id="chat-takeover">Take over as human</button>') +
        (cust2 ? '<button type="button" class="btn btn-ghost btn-sm" data-customer="' + esc(cust2.id) + '">View customer 360</button>' : '') +
        '</div><p class="muted small" style="margin-top:10px">Demo inbox — replies are stored in this browser only and are not sent to the customer.</p></div>';
    }
    return pageHead('Inbox & Socials', 'One inbox for customer conversations. Channel connection status lives in the Integrations section — nothing is connected in this demo.') +
      '<div class="toolbar"><button type="button" class="btn btn-ghost btn-sm" data-go-module="integrations">View integration status</button></div>' +
      '<div class="chat-layout"><div>' + list + '</div><div>' + pane + '</div></div>';
  }

  /* ---------- Products ---------- */
  function viewProducts() {
    var q = ui.prodSearch.trim().toLowerCase();
    var products = arr(state.products);
    var visibleCount = products.filter(isVisible).length;
    var shown = products.filter(function (p) {
      return !q || (String(p.name) + ' ' + String(p.category || '')).toLowerCase().indexOf(q) !== -1;
    });
    var rows = shown.map(function (p) {
      var img = productImage(p);
      var s = stockOf(p);
      return '<tr><td><div class="prod-cell">' +
        (img ? '<img class="thumb" src="' + esc(img) + '" alt="' + esc(p.name) + '" loading="lazy">'
             : '<span class="thumb thumb-empty">Photo unavailable</span>') +
        '<div><strong>' + esc(p.name) + '</strong><div class="muted small">' + esc(p.category || '—') + ' · sizes: ' + esc(productSizes(p).join(', ') || '—') + '</div></div></div></td>' +
        '<td><form class="price-edit" data-price-form="' + esc(p.id) + '"><label class="sr-only">Base price for ' + esc(p.name) + '</label>' +
        '<input name="price" type="number" min="0" step="1" value="' + esc(p.price) + '" required>' +
        '<button type="submit" class="btn btn-ghost btn-sm">Save price</button></form></td>' +
        '<td>' + s.available + ' available</td>' +
        '<td>' + (isVisible(p) ? badge('Visible', 'ok') : badge('Hidden', 'bad')) + '</td>' +
        '<td><button type="button" class="btn btn-ghost btn-sm" data-toggle-vis="' + esc(p.id) + '">' + (isVisible(p) ? 'Hide product' : 'Show product') + '</button></td></tr>';
    }).join('');
    return pageHead('Products', 'Real catalogue products in demo state. ' + visibleCount + ' of ' + products.length +
      ' products are visible. Hiding a product applies to this admin storefront-data view only — the live static storefront does not sync with these edits until a canonical backend is connected. Prices shown are base prices; size prices keep their differentials when the base price changes.') +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="prod-search">Search products</label>' +
      '<input id="prod-search" type="search" placeholder="Search product or category…" value="' + esc(ui.prodSearch) + '"></div>' +
      badge(visibleCount + ' visible', 'ok') + badge((products.length - visibleCount) + ' hidden', products.length - visibleCount ? 'bad' : '') + '</div>' +
      (shown.length
        ? '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Base price (₹)</th><th>Stock</th><th>Visibility</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : emptyBox('No products match this search.'));
  }

  /* ---------- Tasks ---------- */
  function taskDone(t) { return !!(t.done || t.completed || /done|completed/.test(norm(t.status))); }
  function viewTasks() {
    var tasks = arr(state.tasks);
    return pageHead('Tasks', 'Demo task list for the store team.') +
      '<form id="add-task" class="form-grid card" style="margin-bottom:14px">' +
      '<div><label for="task-title">Task</label><input id="task-title" required placeholder="e.g. Pack confirmed orders"></div>' +
      '<div><label for="task-due">Due date</label><input id="task-due" type="date"></div>' +
      '<button type="submit" class="btn btn-primary">Add task</button></form>' +
      (tasks.length ? '<div class="row-list">' + tasks.map(function (t) {
        var done = taskDone(t);
        return '<article class="row-card"><div class="row-head"><div><span class="row-title"' + (done ? ' style="text-decoration:line-through"' : '') + '>' + esc(t.title) + '</span> ' +
          (done ? badge('Done', 'ok') : badge('Open', 'warn')) +
          '<div class="muted small">Due: ' + fmtDate(t.due) + '</div></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-toggle-task="' + esc(t.id) + '">' + (done ? 'Reopen task' : 'Mark done') + '</button></div></article>';
      }).join('') + '</div>' : emptyBox('No tasks yet. Add the first one above.'));
  }


  /* ---------- Integrations ---------- */
  var LIFECYCLE = ['Discovered', 'Docs reviewed', 'Owner authorised', 'Connected', 'Scopes verified', 'Sandbox tested', 'Data flowing', 'Action verified', 'Monitored'];
  function lifecycleSteps(current) {
    return '<ol class="lifecycle">' + LIFECYCLE.map(function (stage, i) {
      var cls = i < current ? 'done' : (i === current ? 'current' : '');
      return '<li class="' + cls + '">' + esc(stage) + '</li>';
    }).join('') + '</ol>';
  }
  function viewIntegrations() {
    var items = [
      { name: 'Payment gateway', stage: 0, status: 'Not connected',
        flows: 'In: payment success/failure, refund status, settlement reports. Out: payment links, refund requests.',
        sync: 'Never — no provider account connected in this demo.',
        failure: 'No live payments can be taken or verified here. Demo orders record payment state locally only.',
        next: 'Owner authorises provider account, then scopes, sandbox payment + refund test, webhook signature check.' },
      { name: 'WhatsApp Business', stage: 0, status: 'Not connected',
        flows: 'In: customer messages, delivery/read receipts. Out: order updates, replies (consent re-checked at send time).',
        sync: 'Never — demo inbox messages are stored in this browser only.',
        failure: 'Replies written here are not sent to customers.',
        next: 'Owner authorises WhatsApp Business number, template approval, sandbox send/receive test.' },
      { name: 'Instagram', stage: 0, status: 'Not connected',
        flows: 'In: DMs, comments, mentions. Out: replies, catalogue/product tags where the platform allows.',
        sync: 'Never — no Instagram account connected in this demo.',
        failure: 'No DMs or comments arrive here; nothing can be published from here.',
        next: 'Owner authorises Meta app + account, scope review, sandbox message test.' },
      { name: 'Facebook', stage: 0, status: 'Not connected',
        flows: 'In: Messenger chats, page comments. Out: replies, catalogue sync where the platform allows.',
        sync: 'Never — no Facebook page connected in this demo.',
        failure: 'No Messenger chats arrive here; nothing can be published from here.',
        next: 'Owner authorises Meta app + page, scope review, sandbox message test.' },
      { name: 'Courier / shipping', stage: 0, status: 'Not connected',
        flows: 'In: AWB/tracking status, delivery proof, COD remittance. Out: shipment creation, pickup requests.',
        sync: 'Never — dispatch states here are manual demo records.',
        failure: 'No labels, tracking or COD remittance reconciliation from a courier.',
        next: 'Owner authorises courier account, sandbox shipment + tracking webhook test.' },
      { name: 'Google (Search, Analytics, Ads)', stage: 0, status: 'Not connected',
        flows: 'In: search performance, traffic, ad spend. Out: product feed where applicable.',
        sync: 'Never — no Google account connected in this demo.',
        failure: 'No traffic, search or ad-spend data in this admin; finance shows ad spend as missing.',
        next: 'Owner authorises Google accounts, read-only scopes first, data freshness check.' },
      { name: 'Email', stage: 0, status: 'Not connected',
        flows: 'In: customer emails. Out: order confirmations, invoices, support replies.',
        sync: 'Never — support email itself is not confirmed yet (see Settings).',
        failure: 'No email can be received or sent from here.',
        next: 'Confirm the working support inbox first, then owner authorisation and sandbox send test.' },
      { name: 'Catalogue data sync / fetch', stage: 0, status: 'Demo local fetch only',
        flows: 'In: ' + catalogue.length + ' real products fetched from ../data/products.json when this admin loads. Out: nothing — demo edits stay in this browser.',
        sync: 'On every admin page load (local file fetch). No live storefront sync.',
        failure: 'If the catalogue file cannot be fetched, this admin cannot seed. Price/visibility edits here do not change the live storefront.',
        next: 'Canonical backend + database, then storefront and admin read/write the same records.' },
      { name: 'Webhooks (inbound events hub)', stage: 0, status: 'Not connected',
        flows: 'In: payment, courier, WhatsApp and social event callbacks. Each event must carry identity, version, timestamp and idempotency key so duplicates never duplicate money or stock effects.',
        sync: 'Never — no webhook endpoint is deployed.',
        failure: 'Provider events cannot reach this admin; states change only by manual demo actions.',
        next: 'Deploy signed webhook endpoint with replay protection, dead-letter queue and event log.' }
    ];
    return pageHead('Integrations', 'One place for every external connection: lifecycle stage, what data flows, last sync and failure state. Nothing here is connected in this demo — no fake connected claims.') +
      '<div class="card" style="margin-bottom:14px"><h3>Integration lifecycle</h3>' + lifecycleSteps(-1) +
      '<p class="muted small">An integration is healthy only at the end of this path. Signing in (OAuth) alone does not make it connected, verified or monitored.</p></div>' +
      '<div class="row-list">' + items.map(function (it) {
        return '<article class="row-card"><div class="row-head"><span class="row-title">' + esc(it.name) + '</span>' +
          badge(it.status, 'warn') + '</div>' +
          '<p class="small"><strong>Stage:</strong> ' + esc(LIFECYCLE[it.stage]) + ' (' + (it.stage + 1) + ' of ' + LIFECYCLE.length + ')</p>' +
          lifecycleSteps(it.stage) +
          '<p class="small"><strong>Data flows:</strong> ' + esc(it.flows) + '</p>' +
          '<p class="small"><strong>Last sync:</strong> ' + esc(it.sync) + '</p>' +
          '<p class="small"><strong>Failure state:</strong> ' + esc(it.failure) + '</p>' +
          '<details><summary>Next step to connect</summary><p class="small">' + esc(it.next) + '</p></details></article>';
      }).join('') + '</div>';
  }

  /* ---------- Site Health ---------- */
  function viewHealth() {
    var products = arr(state.products);
    var visible = products.filter(isVisible).length;
    var zeroStock = products.filter(function (p) { return stockOf(p).available <= 0; }).length;
    var byStatus = {};
    arr(state.orders).forEach(function (o) { var s = norm(o.status) || 'unknown'; byStatus[s] = (byStatus[s] || 0) + 1; });
    var checks = [
      ['Catalogue products', products.length, 'Loaded from ../data/products.json into demo state'],
      ['Visible products', visible, 'Shown in this admin storefront-data view'],
      ['Hidden products', products.length - visible, 'Hidden in this admin storefront-data view only — live static storefront sync needs a canonical backend'],
      ['Zero-stock products', zeroStock, 'No available stock in the ledger'],
      ['Ledger entries', arr(state.ledger).length, 'Stock movements recorded'],
      ['Demo orders', arr(state.orders).length, 'Orders in demo state'],
      ['Demo customers', arr(state.customers).length, 'Customer records in demo state']
    ];
    return pageHead('Site Health', 'Computed from the demo records on this device — not live monitoring.') +
      '<div class="grid grid-cards">' + checks.map(function (c) {
        return '<div class="card"><div class="stat-label">' + esc(c[0]) + '</div><div class="stat-num">' + num(c[1]) + '</div><div class="stat-hint">' + esc(c[2]) + '</div></div>';
      }).join('') + '</div>' +
      '<section class="section"><h3>Orders by status</h3>' + (Object.keys(byStatus).length
        ? '<div class="toolbar">' + Object.keys(byStatus).map(function (s) { return badge(label(s) + ': ' + byStatus[s]); }).join('') + '</div>'
        : emptyBox('No orders in demo state.')) + '</section>' +
      '<section class="section"><h3>Data source</h3><div class="card"><p>Catalogue source: <strong>../data/products.json</strong> (' +
      catalogue.length + ' products fetched). Demo state is stored in this browser under <strong>' + esc(LS_KEY) +
      '</strong> and can be reseeded with “Reset demo data”. Nothing here writes to the live storefront.</p></div></section>' +
      '<section class="section"><h3>Integrations</h3><div class="card"><p>Connection status, lifecycle stage, data flows and failure state for every provider are in the Integrations section.</p>' +
      '<div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-go-module="integrations">Open Integrations</button></div></div></section>';
  }

  /* ---------- Settings ---------- */
  function viewSettings() {
    var s = state.settings || {};
    return pageHead('Settings', 'Demo store settings, saved to demo state in this browser.') +
      '<form id="settings-form" class="card"><div class="form-grid">' +
      '<div><label for="set-whatsapp">WhatsApp / phone</label><input id="set-whatsapp" type="tel" value="' + esc(s.whatsapp || s.phone || '') + '"></div>' +
      '<div><label for="set-address">Store address</label><input id="set-address" type="text" value="' + esc(s.address || '') + '"></div>' +
      '<div><label for="set-hours">Store hours</label><input id="set-hours" type="text" value="' + esc(s.hours || '') + '"></div>' +
      '<div><label for="set-exchange">Exchange window (days)</label><input id="set-exchange" type="number" min="0" step="1" value="' + esc(s.exchangeDays != null ? s.exchangeDays : 7) + '"></div>' +
      '<div><label for="set-email">Support email</label><input id="set-email" type="email" value="' + esc(s.email || '') + '" placeholder="Not set">' +
      '<p class="muted small" style="margin-top:6px">Add verified support email once confirmed — do not invent.</p></div>' +
      '</div><div class="actions"><button type="submit" class="btn btn-primary">Save settings</button></div></form>' +
      '<section class="section card"><h3>Policies summary</h3><ul class="timeline">' +
      '<li><strong>Exchange:</strong> ' + esc(s.exchangeDays != null ? s.exchangeDays : 7) + '-day exchange window from delivery.</li>' +
      '<li><strong>Store credit:</strong> approved returns issue store credit, not a cash refund.</li>' +
      '<li><strong>Cash on Delivery:</strong> COD is available; COD orders are verified before dispatch and collected on delivery.</li>' +
      '</ul><p class="muted small">Demo summary only — publish final policies on the storefront after owner confirmation.</p></section>';
  }

  /* ---------- event binding (re-bound after each render) ---------- */
  function on(el, event, fn) { if (el) el.addEventListener(event, fn); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function bindView() {
    all('[data-go-module]').forEach(function (btn) {
      btn.addEventListener('click', function () { go(btn.getAttribute('data-go-module')); });
    });
    /* Action Centre cards */
    all('[data-action-card]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-action-filter');
        go(btn.getAttribute('data-action-card'), function () {
          if (filter === 'low') ui.invLowOnly = true;
          else if (filter) ui.orderFilter = filter;
        });
      });
    });

    /* Orders */
    all('[data-order-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.orderFilter = btn.getAttribute('data-order-filter'); render(); });
    });
    all('[data-toggle-order]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-order');
        ui.expandedOrder = ui.expandedOrder === id ? null : id;
        render();
      });
    });
    all('[data-order-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = btn.getAttribute('data-order-action');
        var id = btn.getAttribute('data-order-id');
        if (action === 'create_return') {
          if (callCore(function () { return Core.createReturn(state, id); }, 'Return created for order ' + id + '.')) go('returns');
        } else {
          callCore(function () { return Core.transitionOrder(state, id, action); },
            'Order ' + id + ': ' + label(action) + ' done.');
        }
      });
    });
    on($('co-product'), 'change', fillOrderSizes);
    fillOrderSizes();
    on($('create-order'), 'submit', function (ev) {
      ev.preventDefault();
      var ok = callCore(function () {
        return Core.createOrder(state, {
          customerId: $('co-customer').value,
          items: [{ productId: $('co-product').value, size: $('co-size').value, qty: Math.max(1, parseInt($('co-qty').value, 10) || 1) }],
          paymentMethod: $('co-payment').value,
          channel: $('co-channel').value
        });
      }, 'Demo order created.');
      if (ok) { ui.orderFilter = 'all'; render(); }
    });

    /* Inventory */
    on($('inv-search'), 'input', function (ev) {
      ui.invSearch = ev.target.value;
      var pos = ev.target.selectionStart;
      render();
      var input = $('inv-search');
      if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (e) {} }
    });
    on($('inv-low'), 'click', function () { ui.invLowOnly = !ui.invLowOnly; render(); });
    all('[data-toggle-inv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-inv');
        ui.expandedInv = ui.expandedInv === id ? null : id;
        render();
      });
    });
    all('[data-adjust-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pid = form.getAttribute('data-adjust-form');
        callCore(function () {
          return Core.adjustStock(state, {
            productId: pid,
            size: form.elements.size.value,
            type: form.elements.type.value,
            qty: parseInt(form.elements.qty.value, 10) || 0,
            note: form.elements.note.value.trim()
          });
        }, 'Stock adjustment applied.');
      });
    });

    /* Finance */
    on($('add-expense'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addExpense(state, {
          label: $('exp-label').value.trim(),
          amount: parseFloat($('exp-amount').value) || 0,
          category: $('exp-category').value
        });
      }, 'Expense added.');
    });

    /* Returns */
    all('[data-inspect]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var decision = btn.getAttribute('data-inspect');
        var disposition = btn.getAttribute('data-disposition') || null;
        var id = btn.getAttribute('data-return-id');
        callCore(function () { return Core.inspectReturn(state, id, decision, disposition); },
          decision === 'approve' ? 'Return approved (' + label(disposition) + '). Store credit issued by core.' : 'Return rejected.');
      });
    });

    /* Customers / cross-links */
    all('[data-customer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedCustomer = btn.getAttribute('data-customer');
        go('customers');
      });
    });
    on($('close-customer'), 'click', function () { ui.selectedCustomer = null; render(); });
    all('[data-open-order]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.expandedOrder = btn.getAttribute('data-open-order');
        ui.orderFilter = 'all';
        go('orders');
      });
    });
    all('[data-open-chat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedChat = btn.getAttribute('data-open-chat');
        go('inbox');
      });
    });

    /* Inbox */
    all('[data-chat]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.selectedChat = btn.getAttribute('data-chat'); render(); });
    });
    on($('reply-form'), 'submit', function (ev) {
      ev.preventDefault();
      var text = $('reply-text').value.trim();
      if (!text) return;
      callCore(function () { return Core.replyChat(state, ui.selectedChat, text); }, 'Reply saved in demo inbox.');
    });
    on($('chat-read'), 'click', function () {
      callCore(function () { return Core.markChatRead(state, ui.selectedChat); }, 'Conversation marked read.');
    });
    on($('chat-takeover'), 'click', function () {
      callCore(function () { return Core.takeoverChat(state, ui.selectedChat); }, 'Human takeover updated.');
    });

    /* Products */
    on($('prod-search'), 'input', function (ev) {
      ui.prodSearch = ev.target.value;
      var pos = ev.target.selectionStart;
      render();
      var input = $('prod-search');
      if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (e) {} }
    });
    all('[data-price-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pid = form.getAttribute('data-price-form');
        callCore(function () { return Core.editPrice(state, pid, parseFloat(form.elements.price.value)); }, 'Price updated.');
      });
    });
    all('[data-toggle-vis]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () { return Core.toggleVisibility(state, btn.getAttribute('data-toggle-vis')); }, 'Product visibility updated.');
      });
    });

    /* Tasks */
    on($('add-task'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addTask(state, { title: $('task-title').value.trim(), due: $('task-due').value || null });
      }, 'Task added.');
    });
    all('[data-toggle-task]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () { return Core.toggleTask(state, btn.getAttribute('data-toggle-task')); }, 'Task updated.');
      });
    });

    /* Settings (saved directly to state.settings, per spec) */
    on($('settings-form'), 'submit', function (ev) {
      ev.preventDefault();
      state.settings = state.settings || {};
      state.settings.whatsapp = $('set-whatsapp').value.trim();
      state.settings.address = $('set-address').value.trim();
      state.settings.hours = $('set-hours').value.trim();
      state.settings.exchangeDays = parseInt($('set-exchange').value, 10) || 0;
      state.settings.email = $('set-email').value.trim();
      save();
      toast('Settings saved to demo state.');
      render();
    });
  }

  /* ---------- global search ---------- */
  function renderSearch(q) {
    var box = $('search-results');
    q = q.trim();
    if (!q || !state) { box.hidden = true; box.innerHTML = ''; return; }
    var res = { orders: [], products: [], customers: [] };
    try { res = (Core && Core.searchAll(state, q)) || res; } catch (e) { /* keep empty */ }
    var html = '';
    if (arr(res.orders).length) {
      html += '<h4>Orders</h4>' + arr(res.orders).slice(0, 6).map(function (o) {
        var cust = customerById(o.customerId);
        return '<button type="button" data-search-order="' + esc(o.id) + '"><span>' + esc(o.id) + ' · ' + esc(cust ? cust.name : '') + '</span><span>' + money(o.total) + '</span></button>';
      }).join('');
    }
    if (arr(res.products).length) {
      html += '<h4>Products</h4>' + arr(res.products).slice(0, 6).map(function (p) {
        return '<button type="button" data-search-product="' + esc(p.name) + '"><span>' + esc(p.name) + '</span><span>' + money(p.price) + '</span></button>';
      }).join('');
    }
    if (arr(res.customers).length) {
      html += '<h4>Customers</h4>' + arr(res.customers).slice(0, 6).map(function (c) {
        return '<button type="button" data-search-customer="' + esc(c.id) + '"><span>' + esc(c.name) + '</span><span>' + esc(c.city || '') + '</span></button>';
      }).join('');
    }
    box.innerHTML = html || '<p class="muted" style="padding:10px">No orders, products or customers match “' + esc(q) + '”.</p>';
    box.hidden = false;
    Array.prototype.forEach.call(box.querySelectorAll('[data-search-order]'), function (btn) {
      btn.addEventListener('click', function () {
        ui.expandedOrder = btn.getAttribute('data-search-order'); ui.orderFilter = 'all'; go('orders');
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-search-product]'), function (btn) {
      btn.addEventListener('click', function () {
        ui.prodSearch = btn.getAttribute('data-search-product'); go('products');
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-search-customer]'), function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedCustomer = btn.getAttribute('data-search-customer'); go('customers');
      });
    });
  }

  /* ---------- shell wiring + boot ---------- */
  function showApp(name) {
    ui.module = 'action';
    $('signin').hidden = true;
    $('app').hidden = false;
    $('who').textContent = name ? 'Signed in as ' + name : '';
    render();
  }
  function boot() {
    $('nav').addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-nav]') : null;
      if (btn) go(btn.getAttribute('data-nav'));
    });
    $('global-search').addEventListener('input', function (ev) { renderSearch(ev.target.value); });
    document.addEventListener('click', function (ev) {
      var box = $('search-results');
      if (!box.hidden && !ev.target.closest('.search-wrap')) box.hidden = true;
    });
    $('reset-demo').addEventListener('click', function () {
      if (!Core) { toast('Admin core (core.js) is not loaded, so demo data cannot be reset.', true); return; }
      seed();
      ui.expandedOrder = null; ui.expandedInv = null; ui.selectedCustomer = null; ui.selectedChat = null;
      ui.orderFilter = 'all'; ui.invSearch = ''; ui.prodSearch = ''; ui.invLowOnly = false;
      toast('Demo data reset to a fresh seed.');
      render();
    });
    $('signout').addEventListener('click', function () {
      try { sessionStorage.removeItem(SS_KEY); } catch (e) {}
      $('app').hidden = true;
      $('signin').hidden = false;
    });
    $('signin-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('signin-name').value.trim();
      if (!name) { toast('Enter any name to enter the demo.', true); return; }
      try { sessionStorage.setItem(SS_KEY, name); } catch (e) {}
      if (!state) { toast('Demo data is still loading — try again in a moment.', true); return; }
      showApp(name);
    });

    if (!Core) {
      toast('Admin core (core.js) is not loaded yet — the demo cannot start without it.', true);
      return;
    }
    fetch('../data/products.json')
      .then(function (r) { if (!r.ok) throw new Error('Catalogue fetch failed (' + r.status + ')'); return r.json(); })
      .then(function (data) {
        catalogue = Array.isArray(data) ? data : (data.products || []);
        loadState();
        var name = null;
        try { name = sessionStorage.getItem(SS_KEY); } catch (e) {}
        if (name) showApp(name);
      })
      .catch(function (err) {
        toast('Could not load the product catalogue: ' + err.message, true);
      });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
