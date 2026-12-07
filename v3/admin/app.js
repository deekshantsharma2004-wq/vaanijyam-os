/* Vaanijyam One-Screen OS — Admin app logic (Direction 2: Futuristic Admin)
   Static demo. No network calls, no real messages, payments or shipments.
   Every mutation is guarded, logged, and (for stock) undoable. */
(function () {
  'use strict';

  var D = window.VAANIJYAM_DATA;
  var LOW = D.LOW_THRESHOLD;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var state = null;
  function freshState() {
    return {
      products: clone(D.PRODUCTS),
      stock: D.buildStock(),
      orders: clone(D.ORDERS),
      chats: clone(D.CHATS),
      credits: clone(D.CREDITS),
      exchanges: clone(D.EXCHANGES),
      tasks: clone(D.TASKS),
      health: clone(D.HEALTH),
      activity: [],
      ledger: [],
      seq: { order: 1048, credit: 2, exchange: 2, draft: 1 }
    };
  }
  state = freshState();

  function nowTime() {
    var d = new Date();
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
  function fmt(n) { return '\u20B9' + Number(n).toLocaleString('en-IN'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function productById(id) {
    for (var i = 0; i < state.products.length; i++) if (state.products[i].id === id) return state.products[i];
    return null;
  }
  function orderByCode(code) {
    for (var i = 0; i < state.orders.length; i++) if (state.orders[i].code === code) return state.orders[i];
    return null;
  }
  function chatById(id) {
    for (var i = 0; i < state.chats.length; i++) if (state.chats[i].id === id) return state.chats[i];
    return null;
  }
  function logActivity(text) {
    state.activity.unshift({ time: '7 Dec 2026, ' + nowTime(), actor: 'Demo user', text: text });
  }

  /* ---------------- Guards + actions ---------------- */

  function stockQty(pid, size) { return state.stock[pid] ? (state.stock[pid][size] || 0) : 0; }

  // Confirm an order. Guards: COD must be verified first; the ordered size
  // must be in stock. Stock is deducted here, on confirm — never later.
  function confirmOrder(code) {
    var o = orderByCode(code);
    if (!o) return { ok: false, error: 'Order not found.' };
    if (o.status !== 'New') return { ok: false, error: 'Only a New order can be confirmed.' };
    if (o.payment === 'COD' && !o.codVerified) {
      return { ok: false, error: 'Verify COD first. Call the customer and confirm the order before confirming it here.' };
    }
    if (stockQty(o.productId, o.size) < o.qty) {
      return { ok: false, error: 'Blocked: ' + o.product + ' · ' + o.size + ' is out of stock (' + stockQty(o.productId, o.size) + ' available, ' + o.qty + ' needed). Restock or offer another size first.' };
    }
    state.stock[o.productId][o.size] -= o.qty;
    o.status = 'Confirmed';
    logActivity('Confirmed ' + o.code + ' (' + o.product + ' · ' + o.size + ' × ' + o.qty + '). Stock deducted: ' + o.product + ' ' + o.size + ' now ' + stockQty(o.productId, o.size) + '.');
    return { ok: true };
  }

  function verifyCOD(code) {
    var o = orderByCode(code);
    if (!o) return { ok: false, error: 'Order not found.' };
    if (o.payment !== 'COD') return { ok: false, error: 'This is not a COD order.' };
    o.codVerified = true;
    logActivity('COD verified for ' + o.code + ' (' + o.customer + '). Collectable on delivery: ' + fmt(o.total) + '.');
    return { ok: true };
  }

  function packOrder(code) {
    var o = orderByCode(code);
    if (!o || o.status !== 'Confirmed') return { ok: false, error: 'Only a Confirmed order can be packed.' };
    o.status = 'Packed';
    logActivity('Packed ' + o.code + ' (' + o.product + ' · ' + o.size + ' × ' + o.qty + ').');
    return { ok: true };
  }

  function shipOrder(code) {
    var o = orderByCode(code);
    if (!o || o.status !== 'Packed') return { ok: false, error: 'Only a Packed order can be shipped.' };
    o.status = 'Shipped';
    logActivity('Shipped ' + o.code + '. Tracking to be shared with the customer.');
    return { ok: true };
  }

  function deliverOrder(code) {
    var o = orderByCode(code);
    if (!o || o.status !== 'Shipped') return { ok: false, error: 'Only a Shipped order can be delivered.' };
    o.status = 'Delivered';
    if (o.payment === 'COD') o.codCollected = true;
    logActivity('Delivered ' + o.code + (o.payment === 'COD' ? '. COD collected: ' + fmt(o.total) + '.' : '.'));
    return { ok: true };
  }

  // Approve an exchange. Guard: the replacement size must be in stock.
  // The exchange stays "Exchange in progress" with its steps — it never
  // collapses to plain "Confirmed".
  function approveExchange(exId) {
    var ex = null;
    for (var i = 0; i < state.exchanges.length; i++) if (state.exchanges[i].id === exId) ex = state.exchanges[i];
    if (!ex) return { ok: false, error: 'Exchange not found.' };
    if (ex.status !== 'Exchange requested') return { ok: false, error: 'This exchange was already approved.' };
    var o = orderByCode(ex.orderCode);
    if (!o) return { ok: false, error: 'Linked order not found.' };
    if (stockQty(o.productId, ex.to.split('·')[1].trim()) < 1) {
      return { ok: false, error: 'Blocked: replacement size ' + ex.to + ' is out of stock. Restock or offer another size first.' };
    }
    ex.status = 'Exchange in progress';
    ex.steps[0].done = true;
    var ord = orderByCode(ex.orderCode);
    if (ord) ord.status = 'Exchange in progress';
    logActivity('Approved exchange ' + ex.id + ' (' + ex.customer + ': ' + ex.from + ' → ' + ex.to + '). Size check passed. Status: Exchange in progress.');
    return { ok: true };
  }

  function advanceExchangeStep(exId) {
    var ex = null;
    for (var i = 0; i < state.exchanges.length; i++) if (state.exchanges[i].id === exId) ex = state.exchanges[i];
    if (!ex) return { ok: false, error: 'Exchange not found.' };
    if (ex.status !== 'Exchange in progress') return { ok: false, error: 'Approve the exchange first.' };
    var next = -1;
    for (var i = 0; i < ex.steps.length; i++) if (!ex.steps[i].done) { next = i; break; }
    if (next === -1) return { ok: false, error: 'All steps are already done.' };
    // Final step ships the replacement: deduct its stock, guarded.
    if (next === ex.steps.length - 1) {
      var o = orderByCode(ex.orderCode);
      var size = ex.to.split('·')[1].trim();
      if (stockQty(o.productId, size) < 1) {
        return { ok: false, error: 'Blocked: replacement size ' + ex.to + ' is now out of stock. Restock before shipping the replacement.' };
      }
      state.stock[o.productId][size] -= 1;
    }
    ex.steps[next].done = true;
    if (next === ex.steps.length - 1) {
      ex.status = 'Completed';
      var ord = orderByCode(ex.orderCode);
      if (ord) { ord.status = 'Delivered'; if (ord.payment === 'COD') ord.codCollected = true; }
      logActivity('Exchange ' + ex.id + ' completed (' + ex.customer + '). Replacement shipped' + (ord && ord.payment === 'COD' ? '; COD ' + fmt(ord.total) + ' to collect on delivery.' : '. No store credit is issued for an exchange — store credit applies to returns only, per policy.'));
    } else {
      logActivity('Exchange ' + ex.id + ': step done — ' + ex.steps[next].label + '.');
    }
    return { ok: true };
  }

  // Sending a reply marks the thread read. Opening a thread never does.
  function sendReply(chatId, text) {
    var c = chatById(chatId);
    if (!c) return { ok: false, error: 'Chat not found.' };
    text = (text || '').trim();
    if (!text) return { ok: false, error: 'Write a reply first.' };
    c.messages.push({ from: 'owner', text: text, time: nowTime() });
    c.unread = false;
    c.last = '7 Dec 2026, ' + nowTime();
    logActivity('Replied to ' + c.customer + ' on ' + c.channel + '. Thread marked read on send.');
    return { ok: true };
  }

  function draftOrderFromChat(chatId, productId, size, qty) {
    var c = chatById(chatId);
    if (!c) return { ok: false, error: 'Chat not found.' };
    var p = productById(productId);
    if (!p) return { ok: false, error: 'Choose a product.' };
    if (p.sizes.indexOf(size) === -1) return { ok: false, error: 'That size does not apply to this product.' };
    qty = Math.max(1, qty | 0);
    if (stockQty(productId, size) < qty) {
      return { ok: false, error: 'Blocked: ' + p.name + ' · ' + size + ' is out of stock (' + stockQty(productId, size) + ' available).' };
    }
    var code = 'VJ-' + (state.seq.order++);
    var o = { code: code, customer: c.customer, city: '—', phone: '—',
      productId: productId, product: p.name, size: size, qty: qty, total: p.price * qty,
      payment: 'COD', channel: c.channel, status: 'New', codVerified: false,
      created: '7 Dec 2026, ' + nowTime(), note: 'Draft order created from chat with ' + c.customer + '. Verify COD before confirming.', draft: true };
    state.orders.unshift(o);
    c.orderCode = code;
    logActivity('Draft order ' + code + ' created from chat with ' + c.customer + ' (' + p.name + ' · ' + size + ' × ' + qty + ', ' + fmt(o.total) + ').');
    return { ok: true, code: code };
  }

  function setStock(pid, size, qty) {
    var p = productById(pid);
    if (!p) return { ok: false, error: 'Product not found.' };
    qty = Math.max(0, qty | 0);
    var prev = stockQty(pid, size);
    state.stock[pid][size] = qty;
    state.ledger.unshift({ id: 'LG-' + Date.now() + '-' + Math.floor(Math.random() * 1000), kind: 'stock',
      pid: pid, size: size, prev: prev, next: qty, actor: 'Demo user', time: '7 Dec 2026, ' + nowTime() });
    logActivity('Stock set: ' + p.name + ' · ' + size + ' ' + prev + ' → ' + qty + '.');
    return { ok: true };
  }

  function adjustStock(pid, size, delta) {
    return setStock(pid, size, stockQty(pid, size) + delta);
  }

  function undoLedger(entryId) {
    for (var i = 0; i < state.ledger.length; i++) {
      if (state.ledger[i].id === entryId) {
        var e = state.ledger[i];
        state.stock[e.pid][e.size] = e.prev;
        var p = productById(e.pid);
        logActivity('Undo: ' + (p ? p.name : e.pid) + ' · ' + e.size + ' restored to ' + e.prev + '.');
        state.ledger.splice(i, 1);
        return { ok: true };
      }
    }
    return { ok: false, error: 'Ledger entry not found.' };
  }

  function toggleTask(id) {
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) {
        state.tasks[i].done = !state.tasks[i].done;
        logActivity((state.tasks[i].done ? 'Completed task: ' : 'Reopened task: ') + state.tasks[i].title);
        return { ok: true };
      }
    }
    return { ok: false, error: 'Task not found.' };
  }

  function addTask(title, due) {
    title = (title || '').trim();
    if (!title) return { ok: false, error: 'Write the task first.' };
    state.tasks.push({ id: 'T' + Date.now(), title: title, assignee: 'Owner', due: due || '7 Dec 2026', overdue: false, done: false });
    logActivity('Task added: ' + title);
    return { ok: true };
  }

  /* ---------------- Derived data ---------------- */

  function kpis() {
    var action = 0, prepaidToday = 0, prepaidYesterday = 0, codCollect = 0, low = 0, out = 0, unreplied = 0;
    state.orders.forEach(function (o) {
      if (['New', 'Confirmed', 'Packed', 'Exchange requested'].indexOf(o.status) !== -1) action++;
      if (o.payment === 'Prepaid' && o.created.indexOf('7 Dec 2026') === 0) prepaidToday += o.total;
      if (o.payment === 'Prepaid' && o.created.indexOf('6 Dec 2026') === 0) prepaidYesterday += o.total;
      if (o.payment === 'COD' && o.status !== 'Delivered' && o.status.indexOf('Exchange') !== 0) codCollect += o.total;
    });
    state.products.forEach(function (p) {
      p.sizes.forEach(function (s) {
        var q = stockQty(p.id, s);
        if (q === 0) out++;
        else if (q <= LOW) low++;
      });
    });
    state.chats.forEach(function (c) { if (c.unread) unreplied++; });
    var returnsPending = state.exchanges.filter(function (e) { return e.status !== 'Completed'; }).length;
    return { action: action, moneyToday: prepaidToday, moneyYesterday: prepaidYesterday, codCollect: codCollect,
      lowStock: low, outStock: out, unreplied: unreplied, returnsPending: returnsPending };
  }

  // The work queue: everything that needs doing today, oldest first.
  // New orders, pack/ship work, exchanges, unreplied chats, overdue tasks.
  function buildQueue() {
    var rows = [];
    state.orders.forEach(function (o) {
      if (o.status === 'New') {
        rows.push({ kind: o.payment === 'COD' ? 'New order — COD' : 'New order — Prepaid', ref: o.code,
          title: o.customer + ' · ' + o.product + ' · ' + o.size + ' × ' + o.qty,
          meta: o.channel + ' · ' + o.city + ' · ' + o.created,
          money: o.total, due: o.created,
          next: o.payment === 'COD'
            ? (o.codVerified ? 'Confirm order — COD verified, collect ' + fmt(o.total) + ' on delivery' : 'Verify COD first, then confirm')
            : 'Confirm order — prepaid received',
          action: o.payment === 'COD'
            ? (o.codVerified ? 'confirm' : 'verify-cod') : 'confirm',
          actionLabel: o.payment === 'COD' ? (o.codVerified ? 'Confirm order' : 'Verify COD') : 'Confirm order' });
      } else if (o.status === 'Confirmed') {
        rows.push({ kind: 'Pack', ref: o.code,
          title: o.customer + ' · ' + o.product + ' · ' + o.size + ' × ' + o.qty,
          meta: o.channel + ' · ' + o.city + ' · confirmed',
          money: o.total, due: o.created, next: 'Pack and print label',
          action: 'pack', actionLabel: 'Mark packed' });
      } else if (o.status === 'Packed') {
        rows.push({ kind: 'Ship', ref: o.code,
          title: o.customer + ' · ' + o.product + ' · ' + o.size + ' × ' + o.qty,
          meta: o.channel + ' · ' + o.city + ' · packed',
          money: o.total, due: o.created, next: 'Hand to courier and share tracking',
          action: 'ship', actionLabel: 'Mark shipped' });
      } else if (o.status === 'Exchange requested') {
        rows.push({ kind: 'Exchange', ref: o.code,
          title: o.customer + ' · ' + o.product + ' ' + o.size + ' → ' + (o.exchangeTo || ''),
          meta: o.channel + ' · ' + o.city + ' · ' + o.created,
          money: o.total, due: o.created,
          next: 'Check replacement size in stock, then approve — stays "Exchange in progress"',
          action: 'approve-exchange', actionLabel: 'Approve exchange' });
      }
    });
    state.chats.forEach(function (c) {
      if (c.unread) {
        var lastMsg = c.messages[c.messages.length - 1];
        rows.push({ kind: 'Reply — ' + c.channel, ref: c.id,
          title: c.customer + (c.orderCode ? ' · order ' + c.orderCode : ' · new enquiry'),
          meta: c.channel + ' · last message ' + c.last,
          money: null, due: c.last, preview: lastMsg ? lastMsg.text : '',
          next: c.channel === 'Instagram' ? 'Reply — Instagram 24-hour window applies' : 'Reply on ' + c.channel,
          action: 'open-chat', actionLabel: 'Reply' });
      }
    });
    state.tasks.forEach(function (t) {
      if (!t.done && t.overdue) {
        rows.push({ kind: 'Task — overdue', ref: t.id,
          title: t.title, meta: 'Due ' + t.due, money: null, due: t.due,
          next: 'Complete this task', action: 'complete-task', actionLabel: 'Mark done' });
      }
    });
    // Oldest first: sort by the demo timestamp string (all 7 Dec except one).
    rows.sort(function (a, b) { return a.due < b.due ? -1 : (a.due > b.due ? 1 : 0); });
    return rows;
  }

  /* ---------------- Rendering ---------------- */

  var view = 'today';
  var filters = { ordersQ: '', ordersStatus: '', ordersChannel: '', ordersPayment: '',
    stockQ: '', stockCollection: '', stockLowOnly: false,
    inboxQ: '', inboxChannel: '', inboxUnreadOnly: false };
  var openChatId = null;
  var toast = '';

  function statusPill(s) {
    var cls = { 'New': 'pill-new', 'Confirmed': 'pill-confirmed', 'Packed': 'pill-packed',
      'Shipped': 'pill-shipped', 'Delivered': 'pill-done', 'Exchange requested': 'pill-exchange',
      'Exchange in progress': 'pill-exchange', 'Completed': 'pill-done' }[s] || 'pill-new';
    return '<span class="pill ' + cls + '">' + esc(s) + '</span>';
  }

  function orderActions(o) {
    var b = '';
    if (o.status === 'New') {
      if (o.payment === 'COD' && !o.codVerified) b += '<button class="btn btn-primary" data-act="verify-cod" data-ref="' + o.code + '">Verify COD</button>';
      else b += '<button class="btn btn-primary" data-act="confirm" data-ref="' + o.code + '">Confirm order</button>';
    } else if (o.status === 'Confirmed') b += '<button class="btn btn-primary" data-act="pack" data-ref="' + o.code + '">Mark packed</button>';
    else if (o.status === 'Packed') b += '<button class="btn btn-primary" data-act="ship" data-ref="' + o.code + '">Mark shipped</button>';
    else if (o.status === 'Shipped') b += '<button class="btn btn-primary" data-act="deliver" data-ref="' + o.code + '">Mark delivered</button>';
    else if (o.status === 'Exchange requested') b += '<button class="btn btn-primary" data-act="approve-exchange" data-ref="EX-01">Approve exchange</button>';
    b += '<button class="btn btn-ghost" data-act="view-order" data-ref="' + o.code + '">Details</button>';
    return b;
  }

  function orderCard(o, showNote) {
    var p = productById(o.productId);
    var stockNote = '';
    if (o.status === 'New') {
      var q = stockQty(o.productId, o.size);
      stockNote = q < o.qty
        ? '<span class="flag flag-blocked">Blocked — ' + esc(o.product) + ' · ' + esc(o.size) + ' has ' + q + ' in stock</span>'
        : '<span class="flag flag-ok">In stock — ' + esc(o.product) + ' · ' + esc(o.size) + ': ' + q + ' available</span>';
    }
    var codLine = o.payment === 'COD'
      ? '<div class="meta-line">COD — collect <strong>' + fmt(o.total) + '</strong> on delivery · ' + (o.codVerified ? '<span class="flag flag-ok">COD verified</span>' : '<span class="flag flag-warn">COD not verified yet</span>') + '</div>'
      : '<div class="meta-line">Prepaid — received</div>';
    return '<article class="card order-card" data-order="' + o.code + '">' +
      '<div class="card-top"><span class="mono code">' + o.code + '</span>' + statusPill(o.status) +
      '<span class="money mono">' + fmt(o.total) + '</span></div>' +
      '<h3>' + esc(o.customer) + ' · ' + esc(o.city) + '</h3>' +
      '<p class="item-line">' + esc(o.product) + ' · ' + esc(o.size) + ' × ' + o.qty + ' · via ' + esc(o.channel) + '</p>' +
      codLine + stockNote +
      (showNote && o.note ? '<p class="note">' + esc(o.note) + '</p>' : '') +
      '<p class="meta-line">Ordered ' + esc(o.created) + (o.draft ? ' · Draft from chat' : '') + '</p>' +
      '<div class="actions">' + orderActions(o) + '</div></article>';
  }

  function renderKpis() {
    var k = kpis();
    return '<section class="kpis" aria-label="Today at a glance">' +
      kpi('Orders needing action', k.action, 'today', 'New, confirmed, packed and exchange requests') +
      kpi('Money in today', fmt(k.moneyToday), 'payments', 'Prepaid received 7 Dec · ' + fmt(k.moneyYesterday) + ' on 6 Dec') +
      kpi('COD to collect', fmt(k.codCollect), 'payments', 'Across open COD orders · DEMO') +
      kpi('Low stock', k.lowStock + ' sizes', 'stock', k.outStock + ' sizes out of stock') +
      kpi('Unreplied chats', k.unreplied, 'inbox', 'WhatsApp + Instagram') +
      kpi('Returns pending', k.returnsPending, 'returns', 'Exchanges in progress') +
      '</section>';
  }
  function kpi(label, value, target, sub) {
    return '<button class="kpi" data-act="goto" data-ref="' + target + '">' +
      '<span class="kpi-label">' + label + '</span>' +
      '<span class="kpi-value mono">' + esc(value) + '</span>' +
      '<span class="kpi-sub">' + esc(sub) + '</span></button>';
  }

  function renderToday() {
    var q = buildQueue();
    var rows = q.map(function (r) {
      return '<li class="queue-row">' +
        '<div class="q-main"><span class="pill pill-kind">' + esc(r.kind) + '</span>' +
        '<h3>' + esc(r.title) + '</h3>' +
        '<p class="meta-line">' + esc(r.meta) + '</p>' +
        (r.preview ? '<p class="preview">“' + esc(r.preview) + '”</p>' : '') +
        '<p class="next-step">Next: ' + esc(r.next) + '</p></div>' +
        '<div class="q-side">' + (r.money != null ? '<span class="money mono">' + fmt(r.money) + '</span>' : '') +
        '<span class="due mono">' + esc(r.due) + '</span>' +
        '<button class="btn btn-primary" data-act="' + r.action + '" data-ref="' + r.ref + '">' + esc(r.actionLabel) + '</button></div></li>';
    }).join('');
    var activity = state.activity.slice(0, 8).map(function (a) {
      return '<li><span class="mono">' + esc(a.time) + '</span> — ' + esc(a.text) + ' <span class="actor">(' + esc(a.actor) + ')</span></li>';
    }).join('') || '<li>No activity yet in this demo session.</li>';
    return '<h2 class="view-title">Today’s work <span class="count-badge" id="queue-count">' + q.length + ' waiting</span></h2>' +
      '<p class="view-sub">Oldest first. Pack and ship work, exchanges and replies are all in this one list — if it needs doing today, it is here.</p>' +
      (q.length ? '<ol class="queue" id="queue-list">' + rows + '</ol>'
        : '<div class="empty"><h3>All clear.</h3><p>Nothing needs action right now.</p></div>') +
      '<section class="panel"><h3>Alerts</h3><ul class="alerts">' +
      '<li><strong>' + kpis().outStock + ' sizes out of stock</strong> — including Palash · 2XL and Mithas · 3XL. Restock from the Stock tab.</li>' +
      '<li><strong>Instagram reply window</strong> — Ananya’s thread needs a reply within the 24-hour window.</li>' +
      '<li><strong>Storefront health</strong> — 19 findings in the Site Health snapshot (7 Dec 2026), including a dead "Our Story" link and a black empty-cart checkout page.</li>' +
      '</ul></section>' +
      '<section class="panel"><h3>Recent activity</h3><ul class="activity">' + activity + '</ul></section>';
  }

  function renderOrders() {
    var list = state.orders.filter(function (o) {
      var q = filters.ordersQ.trim().toLowerCase();
      if (q && (o.code + ' ' + o.customer + ' ' + o.product + ' ' + o.phone).toLowerCase().indexOf(q) === -1) return false;
      if (filters.ordersStatus && o.status !== filters.ordersStatus) return false;
      if (filters.ordersChannel && o.channel !== filters.ordersChannel) return false;
      if (filters.ordersPayment && o.payment !== filters.ordersPayment) return false;
      return true;
    });
    var cards = list.map(function (o) { return orderCard(o, true); }).join('') ||
      '<div class="empty"><h3>No orders match.</h3><p>Clear the search or filters to see all orders.</p></div>';
    return '<h2 class="view-title">Orders <span class="count-badge">' + list.length + ' of ' + state.orders.length + '</span></h2>' +
      '<p class="view-sub">Website, WhatsApp and Instagram orders in one list. COD orders need verification before confirming; prepaid orders confirm directly. Stock is deducted on confirm.</p>' +
      '<div class="filters">' +
      '<input id="f-orders-q" type="search" placeholder="Search order, customer, product or phone" value="' + esc(filters.ordersQ) + '" aria-label="Search orders">' +
      '<select id="f-orders-status" aria-label="Filter by status"><option value="">All statuses</option>' +
      ['New', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Exchange requested', 'Exchange in progress'].map(function (s) {
        return '<option value="' + s + '"' + (filters.ordersStatus === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<select id="f-orders-channel" aria-label="Filter by channel"><option value="">All channels</option>' +
      ['Website', 'WhatsApp', 'Instagram'].map(function (s) {
        return '<option value="' + s + '"' + (filters.ordersChannel === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<select id="f-orders-payment" aria-label="Filter by payment"><option value="">All payments</option>' +
      ['COD', 'Prepaid'].map(function (s) {
        return '<option value="' + s + '"' + (filters.ordersPayment === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select></div>' +
      '<div class="grid">' + cards + '</div>';
  }

  function renderStock() {
    var list = state.products.filter(function (p) {
      var q = filters.stockQ.trim().toLowerCase();
      if (q && (p.name + ' ' + p.collection).toLowerCase().indexOf(q) === -1) return false;
      if (filters.stockCollection && p.collection !== filters.stockCollection) return false;
      if (filters.stockLowOnly) {
        var anyLow = p.sizes.some(function (s) { return stockQty(p.id, s) <= LOW; });
        if (!anyLow) return false;
      }
      return true;
    });
    var rows = list.map(function (p) {
      var cells = p.sizes.map(function (s) {
        var q = stockQty(p.id, s);
        var cls = q === 0 ? 'stock-zero' : (q <= LOW ? 'stock-low' : 'stock-ok');
        return '<div class="size-cell ' + cls + '"><span class="size-name">' + esc(s) + '</span>' +
          '<span class="size-qty mono">' + q + '</span>' +
          '<span class="size-btns">' +
          '<button class="stepper" data-act="stock-minus" data-ref="' + p.id + '|' + s + '" aria-label="Decrease ' + esc(p.name) + ' ' + esc(s) + '">−</button>' +
          '<button class="stepper" data-act="stock-plus" data-ref="' + p.id + '|' + s + '" aria-label="Increase ' + esc(p.name) + ' ' + esc(s) + '">+</button>' +
          '</span></div>';
      }).join('');
      return '<article class="card stock-card"><div class="card-top"><h3>' + esc(p.name) + '</h3><span class="money mono">' + fmt(p.price) + '</span></div>' +
        '<p class="meta-line">' + esc(p.collection) + (p.kind === 'bedsheet' ? ' · Pure cotton · King 108×108' : ' · Sizes S–3XL on most styles') + '</p>' +
        '<div class="size-grid">' + cells + '</div>' +
        '<div class="actions"><button class="btn btn-ghost" data-act="stock-set" data-ref="' + p.id + '">Set quantity</button>' +
        '<button class="btn btn-ghost" data-act="stock-receive" data-ref="' + p.id + '">Receive stock</button></div></article>';
    }).join('') || '<div class="empty"><h3>No products match.</h3><p>Clear the search or filters.</p></div>';
    var ledger = state.ledger.slice(0, 6).map(function (e) {
      var p = productById(e.pid);
      return '<li><span class="mono">' + esc(e.time) + '</span> — ' + esc(p ? p.name : e.pid) + ' · ' + esc(e.size) + ': ' + e.prev + ' → ' + e.next +
        ' <button class="btn btn-ghost btn-small" data-act="undo-ledger" data-ref="' + e.id + '">Undo</button></li>';
    }).join('') || '<li>No stock changes yet in this demo session.</li>';
    return '<h2 class="view-title">Stock <span class="count-badge">' + list.length + ' products · 47 verified</span></h2>' +
      '<p class="view-sub">Per-product, per-size quantities from the verified catalogue (7 Dec 2026). Low means ' + LOW + ' or fewer. Bedsheets are King 108×108 only — never apparel sizes. Every change is logged with an undo.</p>' +
      '<div class="filters">' +
      '<input id="f-stock-q" type="search" placeholder="Search product or collection" value="' + esc(filters.stockQ) + '" aria-label="Search stock">' +
      '<select id="f-stock-collection" aria-label="Filter by collection"><option value="">All collections</option>' +
      ['New Arrivals', 'Rangeelo Lehariya', 'Dresses', 'Bedsheets'].map(function (s) {
        return '<option value="' + s + '"' + (filters.stockCollection === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<label class="check"><input type="checkbox" id="f-stock-low"' + (filters.stockLowOnly ? ' checked' : '') + '> Low / out of stock only</label>' +
      '<button class="btn btn-primary" data-act="bulk-receive">Bulk receive</button></div>' +
      '<div class="grid">' + rows + '</div>' +
      '<section class="panel"><h3>Stock change ledger</h3><ul class="activity">' + ledger + '</ul></section>';
  }

  function renderInbox() {
    var threads = state.chats.filter(function (c) {
      var q = filters.inboxQ.trim().toLowerCase();
      if (q && (c.customer + ' ' + c.channel).toLowerCase().indexOf(q) === -1) return false;
      if (filters.inboxChannel && c.channel !== filters.inboxChannel) return false;
      if (filters.inboxUnreadOnly && !c.unread) return false;
      return true;
    });
    var listHtml = threads.map(function (c) {
      var lastMsg = c.messages[c.messages.length - 1];
      return '<button class="thread-row' + (openChatId === c.id ? ' active' : '') + '" data-act="open-chat" data-ref="' + c.id + '">' +
        '<span class="thread-top"><strong>' + esc(c.customer) + '</strong><span class="pill pill-kind">' + esc(c.channel) + '</span>' +
        (c.unread ? '<span class="pill pill-new">Unread</span>' : '') + '</span>' +
        '<span class="preview">' + esc(lastMsg ? lastMsg.text : '') + '</span>' +
        '<span class="meta-line">' + esc(c.last) + (c.orderCode ? ' · Order ' + esc(c.orderCode) : ' · No order yet') + '</span></button>';
    }).join('') || '<div class="empty"><h3>No chats match.</h3></div>';
    var detail = '';
    var c = openChatId ? chatById(openChatId) : null;
    if (c) {
      var linked = c.orderCode ? orderByCode(c.orderCode) : null;
      var msgs = c.messages.map(function (m) {
        return '<div class="msg ' + (m.from === 'owner' ? 'msg-owner' : 'msg-customer') + '"><p>' + esc(m.text) + '</p><span class="mono">' + esc(m.time) + '</span></div>';
      }).join('');
      var quick = D.QUICK_REPLIES.map(function (r) {
        return '<button class="chip" data-act="quick-reply" data-ref="' + esc(r) + '">' + esc(r) + '</button>';
      }).join('');
      detail = '<section class="chat-detail"><div class="chat-head"><h3>' + esc(c.customer) + ' · ' + esc(c.channel) + '</h3>' +
        (c.unread ? '<span class="pill pill-new">Unread — opening this thread does not mark it read</span>' : '<span class="pill pill-done">Read</span>') + '</div>' +
        (c.channel === 'Instagram' && c.igWindowHoursLeft != null
          ? '<p class="warn-box">Instagram 24-hour reply window: about ' + c.igWindowHoursLeft + ' hours left. A reply sent after the window closes may fail — reply here first.</p>' : '') +
        (linked ? '<div class="linked-order"><strong>Linked order:</strong> ' + esc(linked.code) + ' — ' + esc(linked.product) + ' · ' + esc(linked.size) + ' × ' + linked.qty + ' · ' + fmt(linked.total) + ' · ' + esc(linked.status) + ' <button class="btn btn-ghost btn-small" data-act="goto-order" data-ref="' + linked.code + '">Open order</button></div>'
          : '<div class="linked-order">No order linked yet. <button class="btn btn-primary btn-small" data-act="draft-order" data-ref="' + c.id + '">Create draft order from chat</button></div>') +
        '<div class="messages">' + msgs + '</div>' +
        '<div class="quick-replies"><span class="qr-label">Quick replies — drafts, check before sending. Verified facts only:</span>' + quick + '</div>' +
        '<div class="reply-box"><input id="reply-input" type="text" placeholder="Write a reply in English…" aria-label="Reply message">' +
        '<button class="btn btn-primary" data-act="send-reply" data-ref="' + c.id + '">Send reply</button></div>' +
        '<p class="meta-line">Sending a reply marks this thread read. Nothing here sends a real WhatsApp or Instagram message — this is a demo.</p></section>';
    } else {
      detail = '<div class="empty"><h3>Select a chat.</h3><p>Choose a thread to read it and reply. Opening a thread never marks it read — sending a reply does.</p></div>';
    }
    return '<h2 class="view-title">Inbox <span class="count-badge">' + state.chats.filter(function (x) { return x.unread; }).length + ' unread</span></h2>' +
      '<p class="view-sub">WhatsApp and Instagram in one place, each thread linked to its order. Replies use verified facts only.</p>' +
      '<div class="filters">' +
      '<input id="f-inbox-q" type="search" placeholder="Search customer or channel" value="' + esc(filters.inboxQ) + '" aria-label="Search inbox">' +
      '<select id="f-inbox-channel" aria-label="Filter by channel"><option value="">All channels</option>' +
      ['WhatsApp', 'Instagram'].map(function (s) {
        return '<option value="' + s + '"' + (filters.inboxChannel === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<label class="check"><input type="checkbox" id="f-inbox-unread"' + (filters.inboxUnreadOnly ? ' checked' : '') + '> Unread only</label></div>' +
      '<div class="inbox-layout"><div class="thread-list">' + listHtml + '</div>' + detail + '</div>';
  }

  function renderPayments() {
    var k = kpis();
    var codRows = state.orders.filter(function (o) { return o.payment === 'COD' && o.status !== 'Delivered' && o.status.indexOf('Exchange') !== 0; })
      .map(function (o) {
        return '<tr><td class="mono">' + o.code + '</td><td>' + esc(o.customer) + '</td><td>' + esc(o.status) + '</td><td class="mono">' + fmt(o.total) + '</td><td>' + (o.codVerified ? 'Verified' : 'Not verified') + '</td></tr>';
      }).join('');
    var prepaidRows = state.orders.filter(function (o) { return o.payment === 'Prepaid'; })
      .map(function (o) {
        return '<tr><td class="mono">' + o.code + '</td><td>' + esc(o.customer) + '</td><td>' + esc(o.status) + '</td><td class="mono">' + fmt(o.total) + '</td><td>Received</td></tr>';
      }).join('');
    var prepaidTotal = state.orders.filter(function (o) { return o.payment === 'Prepaid'; }).reduce(function (a, o) { return a + o.total; }, 0);
    return '<h2 class="view-title">Payments <span class="count-badge">DEMO figures</span></h2>' +
      '<p class="view-sub">All money figures on this screen are demo data from the 7 seeded orders. Nothing here is a real payment.</p>' +
      '<section class="kpis">' +
      kpi('Money in today', fmt(k.moneyToday), 'today', 'Prepaid received on 7 Dec 2026') +
      kpi('COD to collect', fmt(k.codCollect), 'orders', 'Open COD orders') +
      kpi('Prepaid received (all demo)', fmt(prepaidTotal), 'orders', 'Across all seeded orders') +
      '</section>' +
      '<section class="panel"><h3>COD to collect</h3><p class="meta-line">Open COD orders heading to delivery. Orders in an exchange are tracked under Returns, not here.</p><table class="money-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Amount</th><th>Verification</th></tr></thead><tbody>' + codRows + '</tbody></table></section>' +
      '<section class="panel"><h3>Prepaid received</h3><table class="money-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Amount</th><th>State</th></tr></thead><tbody>' + prepaidRows + '</tbody></table></section>' +
      '<section class="panel"><h3>Store-credit ledger</h3><p class="meta-line">Refunds are store credit only, valid 1 year, processed in 10–15 days (policy, 7 Dec 2026).</p>' +
      '<table class="money-table"><thead><tr><th>Credit</th><th>Customer</th><th>Amount</th><th>Status</th><th>Valid until</th></tr></thead><tbody>' +
      state.credits.map(function (cr) {
        return '<tr><td class="mono">' + cr.id + '</td><td>' + esc(cr.customer) + '</td><td class="mono">' + fmt(cr.amount) + '</td><td>' + esc(cr.status) + '</td><td>' + esc(cr.validUntil) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
  }

  function renderReturns() {
    var cards = state.exchanges.map(function (ex) {
      var steps = ex.steps.map(function (s, i) {
        return '<li class="' + (s.done ? 'step-done' : 'step-todo') + '"><span class="step-num mono">' + (i + 1) + '</span> ' + esc(s.label) + '</li>';
      }).join('');
      var nextBtn = ex.status === 'Exchange requested'
        ? '<button class="btn btn-primary" data-act="approve-exchange" data-ref="' + ex.id + '">Approve exchange</button>'
        : (ex.status === 'Exchange in progress'
          ? '<button class="btn btn-primary" data-act="advance-exchange" data-ref="' + ex.id + '">Complete next step</button>' : '');
      return '<article class="card"><div class="card-top"><span class="mono code">' + ex.id + ' · ' + esc(ex.orderCode) + '</span>' + statusPill(ex.status) +
        '<span class="money mono">' + fmt(ex.amount) + '</span></div>' +
        '<h3>' + esc(ex.customer) + ' · ' + esc(ex.city) + '</h3>' +
        '<p class="item-line">' + esc(ex.from) + ' → ' + esc(ex.to) + '</p>' +
        '<p class="meta-line">Requested ' + esc(ex.requested) + ' · Fee: ' + fmt(ex.fee) + ' — ' + esc(ex.feeNote) + '</p>' +
        '<ol class="steps">' + steps + '</ol>' +
        '<div class="actions">' + nextBtn + '</div></article>';
    }).join('');
    return '<h2 class="view-title">Returns &amp; exchanges</h2>' +
      '<p class="view-sub">Policy as written (7 Dec 2026): non-sale items within 7 days of delivery; refunds as store credit only, valid 1 year, processed in 10–15 days; first exchange free, ₹199 fee on repeat exchanges; reverse pickup free, initiated within 48 hours. An approved exchange stays visible here until every step is done.</p>' +
      '<div class="grid">' + cards + '</div>' +
      '<section class="panel"><h3>Store-credit ledger</h3><table class="money-table"><thead><tr><th>Credit</th><th>Customer</th><th>Amount</th><th>Reason</th><th>Status</th></tr></thead><tbody>' +
      state.credits.map(function (cr) {
        return '<tr><td class="mono">' + cr.id + '</td><td>' + esc(cr.customer) + '</td><td class="mono">' + fmt(cr.amount) + '</td><td>' + esc(cr.reason) + '</td><td>' + esc(cr.status) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
  }

  function renderTasks() {
    var rows = state.tasks.map(function (t) {
      return '<li class="task-row' + (t.done ? ' task-done' : '') + '">' +
        '<button class="task-check" data-act="complete-task" data-ref="' + t.id + '" aria-label="Toggle task done">' + (t.done ? '✓' : '') + '</button>' +
        '<div class="task-main"><h3>' + esc(t.title) + '</h3><p class="meta-line">' + esc(t.assignee) + ' · Due ' + esc(t.due) + '</p></div>' +
        (t.overdue && !t.done ? '<span class="pill pill-new">Overdue</span>' : '') + '</li>';
    }).join('');
    return '<h2 class="view-title">Tasks</h2>' +
      '<p class="view-sub">Call, pack, shoot and pay — with a due date and an owner. Overdue tasks appear in Today’s work queue.</p>' +
      '<ol class="task-list">' + rows + '</ol>' +
      '<div class="add-task"><input id="new-task-title" type="text" placeholder="New task — e.g. Call Ananya about size L" aria-label="New task">' +
      '<input id="new-task-due" type="text" placeholder="Due — e.g. 8 Dec 2026, 12:00" aria-label="Task due date">' +
      '<button class="btn btn-primary" data-act="add-task">Add task</button></div>';
  }

  function renderHealth() {
    var fails = state.health.filter(function (h) { return h.level === 'Fail'; }).length;
    var warns = state.health.filter(function (h) { return h.level === 'Warning'; }).length;
    var rows = state.health.map(function (h) {
      return '<tr><td class="mono">' + h.id + '</td><td><span class="pill ' + (h.level === 'Fail' ? 'pill-new' : (h.level === 'Warning' ? 'pill-packed' : 'pill-done')) + '">' + h.level + '</span></td><td>' + esc(h.area) + '</td><td>' + esc(h.text) + '</td></tr>';
    }).join('');
    return '<h2 class="view-title">Site Health</h2>' +
      '<p class="snapshot-label">Audit snapshot — 7 Dec 2026, not a live monitor. These are the 19 findings from the live browser audit of vaanijyam.in (7 Dec 2026, 12:27–12:30 IST). They do not re-check themselves; each fix needs a fresh check.</p>' +
      '<section class="kpis">' +
      kpi('Failing', fails + ' findings', 'health', 'Need fixing before they cost sales') +
      kpi('Warnings', warns + ' findings', 'health', 'Costing trust or sales') +
      kpi('Not tested', '1 finding', 'health', 'Checkout with items — untested gap') +
      '</section>' +
      '<section class="panel"><table class="money-table health-table"><thead><tr><th>ID</th><th>Level</th><th>Area</th><th>Finding</th></tr></thead><tbody>' + rows + '</tbody></table></section>';
  }

  function renderSecurityNote() {
    return '<section class="panel security-panel"><h3>Sign-in &amp; roles — design note</h3>' +
      '<p><strong>2FA + roles required before live use — launch blocker.</strong> This demo runs unlocked so it can be shown. The live OS must have: a sign-in with two-factor authentication for every user; roles (Owner — everything; Staff — pack, ship and stock only; Support — inbox only, no money actions); and an audit log that records who changed every order, stock count and reply. No shared login. <button class="btn btn-ghost btn-small" data-act="show-lock">View locked-screen mock</button></p></section>';
  }

  function render() {
    var el = document.getElementById('view');
    if (!el) return;
    var html = '';
    if (view === 'today') html = renderToday();
    else if (view === 'orders') html = renderOrders();
    else if (view === 'stock') html = renderStock();
    else if (view === 'inbox') html = renderInbox();
    else if (view === 'payments') html = renderPayments();
    else if (view === 'returns') html = renderReturns();
    else if (view === 'tasks') html = renderTasks();
    else if (view === 'health') html = renderHealth();
    el.innerHTML = html + (view === 'today' ? renderSecurityNote() : '');
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === view);
      b.setAttribute('aria-current', b.getAttribute('data-view') === view ? 'page' : 'false');
    });
    var kpiEl = document.getElementById('kpis');
    if (kpiEl) kpiEl.innerHTML = renderKpis();
    var toastEl = document.getElementById('toast');
    if (toastEl) { toastEl.textContent = toast; toastEl.classList.toggle('show', !!toast); }
  }

  function showToast(msg) { toast = msg; render(); setTimeout(function () { toast = ''; var t = document.getElementById('toast'); if (t) { t.textContent = ''; t.classList.remove('show'); } }, 5000); }

  /* ---------------- Modals ---------------- */

  function openModal(html) {
    var m = document.getElementById('modal');
    m.innerHTML = '<div class="modal-backdrop" data-act="close-modal"></div><div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    m.classList.add('open');
  }
  function closeModal() {
    var m = document.getElementById('modal');
    m.innerHTML = ''; m.classList.remove('open');
  }

  function codVerifyModal(code) {
    var o = orderByCode(code);
    if (!o) return;
    openModal('<h3>Verify COD — ' + o.code + '</h3>' +
      '<p><strong>' + esc(o.customer) + '</strong> · ' + esc(o.city) + ' · ' + esc(o.phone) + '</p>' +
      '<p>' + esc(o.product) + ' · ' + esc(o.size) + ' × ' + o.qty + '</p>' +
      '<p class="modal-money">Collect on delivery: <span class="mono">' + fmt(o.total) + '</span></p>' +
      '<label class="check"><input type="checkbox" id="cod-confirm-check"> I called the customer and confirmed this order, the size and the delivery address.</label>' +
      '<div class="actions"><button class="btn btn-primary" data-act="do-verify-cod" data-ref="' + o.code + '">Mark COD verified</button>' +
      '<button class="btn btn-ghost" data-act="close-modal">Cancel</button></div>' +
      '<p class="meta-line">Verification is a separate step from confirming. A COD order cannot be confirmed until this step is done.</p>');
  }

  function stockSetModal(pid) {
    var p = productById(pid);
    var rows = p.sizes.map(function (s) {
      return '<label class="set-row"><span>' + esc(s) + ' <span class="meta-line">(now ' + stockQty(pid, s) + ')</span></span>' +
        '<input type="number" min="0" value="' + stockQty(pid, s) + '" data-size="' + s + '" class="set-input"></label>';
    }).join('');
    openModal('<h3>Set quantity — ' + esc(p.name) + '</h3><p class="meta-line">Set the counted quantity for each size. Changes are logged with an undo.</p>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="actions"><button class="btn btn-primary" data-act="do-stock-set" data-ref="' + pid + '">Save quantities</button>' +
      '<button class="btn btn-ghost" data-act="close-modal">Cancel</button></div>');
  }

  function stockReceiveModal(pid) {
    var p = productById(pid);
    var rows = p.sizes.map(function (s) {
      return '<label class="set-row"><span>' + esc(s) + ' <span class="meta-line">(now ' + stockQty(pid, s) + ')</span></span>' +
        '<input type="number" min="0" value="0" data-size="' + s + '" class="set-input" placeholder="Add…"></label>';
    }).join('');
    openModal('<h3>Receive stock — ' + esc(p.name) + '</h3><p class="meta-line">Enter how many pieces arrived for each size. 0 means nothing arrived for that size.</p>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="actions"><button class="btn btn-primary" data-act="do-stock-receive" data-ref="' + pid + '">Add to stock</button>' +
      '<button class="btn btn-ghost" data-act="close-modal">Cancel</button></div>');
  }

  function bulkReceiveModal() {
    var lows = [];
    state.products.forEach(function (p) {
      p.sizes.forEach(function (s) { if (stockQty(p.id, s) <= LOW) lows.push({ pid: p.id, name: p.name, size: s, qty: stockQty(p.id, s) }); });
    });
    var rows = lows.map(function (l) {
      return '<label class="set-row"><span>' + esc(l.name) + ' · ' + esc(l.size) + ' <span class="meta-line">(now ' + l.qty + ')</span></span>' +
        '<input type="number" min="0" value="0" data-pid="' + l.pid + '" data-size="' + l.size + '" class="set-input" placeholder="Add…"></label>';
    }).join('') || '<p>No low or out-of-stock sizes right now.</p>';
    openModal('<h3>Bulk receive — low &amp; out-of-stock sizes</h3><p class="meta-line">' + lows.length + ' sizes at or below the low threshold (' + LOW + '). Enter arrived quantities; 0 means nothing arrived.</p>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="actions"><button class="btn btn-primary" data-act="do-bulk-receive">Add to stock</button>' +
      '<button class="btn btn-ghost" data-act="close-modal">Cancel</button></div>');
  }

  function draftOrderModal(chatId) {
    var c = chatById(chatId);
    var opts = state.products.map(function (p) {
      return '<option value="' + p.id + '">' + esc(p.name) + ' — ' + fmt(p.price) + ' (' + esc(p.collection) + ')</option>';
    }).join('');
    openModal('<h3>Create draft order — ' + esc(c.customer) + '</h3>' +
      '<p class="meta-line">Draft orders are COD by default and need COD verification before confirming. Out-of-stock sizes are disabled.</p>' +
      '<label class="field-label">Product<select id="draft-product">' + opts + '</select></label>' +
      '<label class="field-label">Size<select id="draft-size"></select></label>' +
      '<label class="field-label">Quantity<input id="draft-qty" type="number" min="1" value="1"></label>' +
      '<div class="actions"><button class="btn btn-primary" data-act="do-draft-order" data-ref="' + chatId + '">Create draft order</button>' +
      '<button class="btn btn-ghost" data-act="close-modal">Cancel</button></div>');
    refreshDraftSizes();
    document.getElementById('draft-product').addEventListener('change', refreshDraftSizes);
  }
  function refreshDraftSizes() {
    var sel = document.getElementById('draft-product');
    var sizeSel = document.getElementById('draft-size');
    if (!sel || !sizeSel) return;
    var p = productById(sel.value);
    sizeSel.innerHTML = p.sizes.map(function (s) {
      var q = stockQty(p.id, s);
      return '<option value="' + s + '"' + (q < 1 ? ' disabled' : '') + '>' + s + (q < 1 ? ' — out of stock' : ' — ' + q + ' in stock') + '</option>';
    }).join('');
  }

  function lockScreenModal() {
    openModal('<div class="lock-mock"><h3>Vaanijyam OS — Sign in</h3>' +
      '<p class="meta-line">Locked-screen mock. No real sign-in happens here.</p>' +
      '<label class="field-label">Email<input type="email" value="" placeholder="owner@vaanijyam.in" disabled></label>' +
      '<label class="field-label">Password<input type="password" value="" placeholder="••••••••" disabled></label>' +
      '<label class="field-label">Two-factor code<input type="text" value="" placeholder="6-digit code from authenticator app" disabled></label>' +
      '<button class="btn btn-primary" disabled>Sign in (disabled in demo)</button>' +
      '<p class="meta-line"><strong>Design note — 2FA + roles required before live use (launch blocker):</strong> Owner (everything), Staff (pack, ship, stock only), Support (inbox only, no money actions). Every change is logged with the signed-in user. No shared login.</p>' +
      '<div class="actions"><button class="btn btn-ghost" data-act="close-modal">Close</button></div></div>');
  }

  /* ---------------- Events ---------------- */

  function handleResult(res, okMsg) {
    if (res.ok) { if (okMsg) showToast(okMsg); else render(); }
    else showToast('Blocked: ' + res.error);
  }

  function onAction(act, ref, target) {
    var res;
    switch (act) {
      case 'goto': {
        // NN/g benchmark: every number clicks through to its filtered records.
        if (ref === 'stock') { filters.stockLowOnly = true; filters.stockQ = ''; filters.stockCollection = ''; }
        if (ref === 'inbox') { filters.inboxUnreadOnly = true; filters.inboxQ = ''; filters.inboxChannel = ''; }
        if (ref === 'orders') { filters.ordersQ = ''; filters.ordersStatus = ''; filters.ordersChannel = ''; filters.ordersPayment = ''; }
        view = ref; openChatId = null; render(); return;
      }
      case 'verify-cod': codVerifyModal(ref); return;
      case 'do-verify-cod': {
        var chk = document.getElementById('cod-confirm-check');
        if (!chk || !chk.checked) { showToast('Tick the confirmation box first — verification means you spoke to the customer.'); return; }
        closeModal(); handleResult(verifyCOD(ref), 'COD verified for ' + ref + '. You can confirm the order now.'); return;
      }
      case 'confirm': handleResult(confirmOrder(ref), ref + ' confirmed. Stock deducted.'); return;
      case 'pack': handleResult(packOrder(ref), ref + ' marked packed.'); return;
      case 'ship': handleResult(shipOrder(ref), ref + ' marked shipped.'); return;
      case 'deliver': handleResult(deliverOrder(ref), ref + ' marked delivered.'); return;
      case 'approve-exchange': handleResult(approveExchange(ref === 'EX-01' || ref.indexOf('VJ-') === 0 ? 'EX-01' : ref), 'Exchange approved — status is now "Exchange in progress".'); return;
      case 'advance-exchange': handleResult(advanceExchangeStep(ref)); return;
      case 'open-chat': view = 'inbox'; openChatId = ref; render(); return;
      case 'goto-order': view = 'orders'; filters.ordersQ = ref; render(); return;
      case 'view-order': {
        var card = document.querySelector('[data-order="' + ref + '"]');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      case 'send-reply': {
        var input = document.getElementById('reply-input');
        handleResult(sendReply(ref, input ? input.value : ''), 'Reply sent. Thread marked read.');
        return;
      }
      case 'quick-reply': {
        var inp = document.getElementById('reply-input');
        if (inp) { inp.value = ref; inp.focus(); }
        return;
      }
      case 'draft-order': draftOrderModal(ref); return;
      case 'do-draft-order': {
        var pid = document.getElementById('draft-product').value;
        var size = document.getElementById('draft-size').value;
        var qty = parseInt(document.getElementById('draft-qty').value, 10) || 1;
        closeModal();
        res = draftOrderFromChat(ref, pid, size, qty);
        if (res.ok) { view = 'orders'; filters.ordersQ = res.code; showToast('Draft order ' + res.code + ' created. Verify COD before confirming.'); }
        else showToast('Blocked: ' + res.error);
        return;
      }
      case 'stock-plus': case 'stock-minus': {
        var parts = ref.split('|');
        handleResult(adjustStock(parts[0], parts[1], act === 'stock-plus' ? 1 : -1));
        return;
      }
      case 'stock-set': stockSetModal(ref); return;
      case 'do-stock-set': {
        var okCount = 0;
        document.querySelectorAll('.set-input[data-size]').forEach(function (inp) {
          var r = setStock(ref, inp.getAttribute('data-size'), parseInt(inp.value, 10) || 0);
          if (r.ok) okCount++;
        });
        closeModal(); showToast('Quantities saved for ' + okCount + ' sizes. Changes are logged with an undo.');
        return;
      }
      case 'stock-receive': stockReceiveModal(ref); return;
      case 'do-stock-receive': {
        var added = 0;
        document.querySelectorAll('.set-input[data-size]').forEach(function (inp) {
          var n = parseInt(inp.value, 10) || 0;
          if (n > 0) { adjustStock(ref, inp.getAttribute('data-size'), n); added += n; }
        });
        closeModal(); showToast(added + ' pieces added to stock.');
        return;
      }
      case 'bulk-receive': bulkReceiveModal(); return;
      case 'do-bulk-receive': {
        var total = 0;
        document.querySelectorAll('.set-input[data-pid]').forEach(function (inp) {
          var n = parseInt(inp.value, 10) || 0;
          if (n > 0) { adjustStock(inp.getAttribute('data-pid'), inp.getAttribute('data-size'), n); total += n; }
        });
        closeModal(); showToast(total + ' pieces added to stock.');
        return;
      }
      case 'undo-ledger': handleResult(undoLedger(ref), 'Stock change undone.'); return;
      case 'complete-task': handleResult(toggleTask(ref)); return;
      case 'add-task': {
        var t = document.getElementById('new-task-title');
        var d = document.getElementById('new-task-due');
        handleResult(addTask(t ? t.value : '', d ? d.value : ''), 'Task added.');
        return;
      }
      case 'show-lock': lockScreenModal(); return;
      case 'close-modal': closeModal(); return;
    }
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]');
      if (!t) return;
      var act = t.getAttribute('data-act');
      if (act === 'goto' || act === 'open-chat' || act === 'goto-order') {
        // nav buttons also carry data-view; handled below for nav
      }
      onAction(act, t.getAttribute('data-ref') || '', t);
    });
    document.addEventListener('click', function (e) {
      var nav = e.target.closest('.nav-btn');
      if (nav) {
        // Switching tabs clears that view's filters (incl. KPI-applied ones)
        // so a tab always opens on its full list.
        filters = { ordersQ: '', ordersStatus: '', ordersChannel: '', ordersPayment: '',
          stockQ: '', stockCollection: '', stockLowOnly: false,
          inboxQ: '', inboxChannel: '', inboxUnreadOnly: false };
        view = nav.getAttribute('data-view'); openChatId = null; render();
      }
    });
    document.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'f-orders-q') { filters.ordersQ = e.target.value; renderOrdersOnly(); }
      else if (id === 'f-stock-q') { filters.stockQ = e.target.value; renderOrdersOnly(); }
      else if (id === 'f-inbox-q') { filters.inboxQ = e.target.value; renderOrdersOnly(); }
    });
    document.addEventListener('change', function (e) {
      var id = e.target.id;
      if (id === 'f-orders-status') { filters.ordersStatus = e.target.value; render(); }
      else if (id === 'f-orders-channel') { filters.ordersChannel = e.target.value; render(); }
      else if (id === 'f-orders-payment') { filters.ordersPayment = e.target.value; render(); }
      else if (id === 'f-stock-collection') { filters.stockCollection = e.target.value; render(); }
      else if (id === 'f-stock-low') { filters.stockLowOnly = e.target.checked; render(); }
      else if (id === 'f-inbox-channel') { filters.inboxChannel = e.target.value; render(); }
      else if (id === 'f-inbox-unread') { filters.inboxUnreadOnly = e.target.checked; render(); }
    });
    document.addEventListener('keydown', function (e) {
      // Linear benchmark: Cmd/Ctrl+K is the command palette — here it
      // focuses the global search (order / phone / product).
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        var gs = document.getElementById('global-search');
        if (gs) { e.preventDefault(); gs.focus(); gs.select(); }
        return;
      }
      if (e.key === 'Enter' && e.target.id === 'reply-input') {
        var c = openChatId;
        if (c) onAction('send-reply', c, e.target);
      }
      if (e.key === 'Escape') closeModal();
    });
    var globalSearch = document.getElementById('global-search');
    if (globalSearch) {
      globalSearch.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          filters.ordersQ = globalSearch.value; filters.ordersStatus = ''; filters.ordersChannel = ''; filters.ordersPayment = '';
          view = 'orders'; render();
        }
      });
    }
  }

  // Re-render only the list area on typing (keeps focus in the search box).
  function renderOrdersOnly() {
    var el = document.getElementById('view');
    if (!el) return;
    var pos = null;
    var active = document.activeElement;
    if (active && active.id) pos = { id: active.id, start: active.selectionStart, end: active.selectionEnd };
    render();
    if (pos) {
      var again = document.getElementById(pos.id);
      if (again) { again.focus(); try { again.setSelectionRange(pos.start, pos.end); } catch (err) {} }
    }
  }

  function init() {
    var dateEl = document.getElementById('today-date');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    bind();
    render();
  }

  // Testable API (used by the tap-through test; also handy in the console).
  window.VaanijyamOS = {
    get state() { return state; },
    reset: function () { state = freshState(); view = 'today'; openChatId = null; filters = { ordersQ: '', ordersStatus: '', ordersChannel: '', ordersPayment: '', stockQ: '', stockCollection: '', stockLowOnly: false, inboxQ: '', inboxChannel: '', inboxUnreadOnly: false }; render(); },
    confirmOrder: confirmOrder, verifyCOD: verifyCOD, packOrder: packOrder,
    shipOrder: shipOrder, deliverOrder: deliverOrder,
    approveExchange: approveExchange, advanceExchangeStep: advanceExchangeStep,
    sendReply: sendReply, draftOrderFromChat: draftOrderFromChat,
    setStock: setStock, adjustStock: adjustStock, undoLedger: undoLedger,
    toggleTask: toggleTask, addTask: addTask,
    kpis: kpis, buildQueue: buildQueue, stockQty: stockQty,
    getView: function () { return view; },
    render: render
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
