/*
 * Vaanijyam Admin OS — pure logic core (no dependencies).
 * Works in browser (window.AdminCore) and Node (module.exports).
 *
 * Model rules (V3):
 *  - One canonical truth: stock is NEVER an editable number. Every stock
 *    change is a ledger entry; balances are derived by replaying the ledger.
 *  - Orders/returns move only through state-machine transitions.
 *  - Invalid or duplicate transitions fail with {ok:false,error} and have
 *    NO side effects (idempotency): validation always precedes mutation.
 *  - Every count/metric is computed from records; nothing is hard-coded.
 *  - Money is integer rupees. Incomplete costs are reported as missing,
 *    never invented.
 */
(function (global) {
  'use strict';

  var TODAY = '2026-12-08';

  /* ---------------- helpers ---------------- */

  function fail(error) { return { ok: false, error: error }; }
  function isPosInt(n) { return Number.isInteger(n) && n > 0; }
  function money(n) { return Math.round(Number(n)); }
  function str(v) { return v == null ? '' : String(v); }

  function dayNum(dateStr) {
    var t = Date.parse(str(dateStr) + 'T00:00:00Z');
    return isNaN(t) ? null : Math.round(t / 86400000);
  }
  // Whole days from a to b (b - a); null if either date is unparseable.
  function daysBetween(a, b) {
    var da = dayNum(a), db = dayNum(b);
    return (da === null || db === null) ? null : db - da;
  }

  function audit(state, action, ref, detail) {
    state.audit.push({
      at: state.today,
      actor: 'Admin (demo)',
      action: action,
      ref: ref == null ? '' : String(ref),
      detail: detail || ''
    });
  }

  function findProduct(state, productId) {
    for (var i = 0; i < state.products.length; i++) {
      if (state.products[i].id === productId) return state.products[i];
    }
    return null;
  }
  function findSize(product, size) {
    if (!product) return null;
    for (var i = 0; i < product.sizes.length; i++) {
      if (String(product.sizes[i].size) === String(size)) return product.sizes[i];
    }
    return null;
  }
  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function addLedger(state, type, productId, size, qty, ref, note) {
    var entry = {
      id: 'LED-' + (++state.seq.ledger),
      at: state.today,
      type: type,
      productId: productId,
      size: size,
      qty: qty,
      ref: ref == null ? '' : String(ref),
      note: note || ''
    };
    state.ledger.push(entry);
    return entry;
  }

  function addPayment(state, order, method, status, amount) {
    var payment = {
      id: 'PAY-' + (++state.seq.payment),
      orderId: order.id,
      customerId: order.customerId,
      amount: amount == null ? order.total : amount,
      method: method,           // 'Prepaid' | 'COD' | 'Refund'
      status: status,           // 'paid' | 'collected' | 'failed' | 'refund_pending'
      at: state.today
    };
    if (order.demo) payment.demo = true;
    state.payments.push(payment);
    return payment;
  }

  // Aggregate order items by product+size so stock checks/ledger entries
  // are correct even if the same size appears twice.
  function aggregateItems(items) {
    var map = {}, out = [];
    items.forEach(function (it) {
      var key = it.productId + '|' + String(it.size);
      if (!map[key]) {
        map[key] = { productId: it.productId, name: it.name, size: it.size, qty: 0, unitPrice: it.unitPrice };
        out.push(map[key]);
      }
      map[key].qty += it.qty;
    });
    return out;
  }

  function itemsTotal(items) {
    return items.reduce(function (sum, it) { return sum + it.qty * it.unitPrice; }, 0);
  }

  /* ---------------- stock balances (derived from ledger) ---------------- */

  // Ledger semantics:
  //   receiving(+onHand)            reservation(+reserved)
  //   release(-reserved)            sale(-onHand,-reserved)
  //   return_restock(+onHand)       damage(-onHand)
  //   quarantine(-onHand,+quarantine)   [moving on-hand stock aside]
  //   return_quarantine(+quarantine)    [returned item was already sold:
  //                                      onHand/available unchanged]
  //   release_quarantine(-quarantine,+onHand)
  //   adjustment_in(+onHand)        adjustment_out(-onHand)
  // available = onHand - reserved (never driven negative by our mutators).
  function balances(state, productId, size) {
    var onHand = 0, reserved = 0, quarantine = 0;
    for (var i = 0; i < state.ledger.length; i++) {
      var e = state.ledger[i];
      if (e.productId !== productId || String(e.size) !== String(size)) continue;
      switch (e.type) {
        case 'receiving':
        case 'return_restock':
        case 'adjustment_in':
          onHand += e.qty; break;
        case 'reservation':
          reserved += e.qty; break;
        case 'release':
          reserved -= e.qty; break;
        case 'sale':
          onHand -= e.qty; reserved -= e.qty; break;
        case 'damage':
        case 'adjustment_out':
          onHand -= e.qty; break;
        case 'quarantine':
          onHand -= e.qty; quarantine += e.qty; break;
        case 'return_quarantine':
          quarantine += e.qty; break;
        case 'release_quarantine':
          quarantine -= e.qty; onHand += e.qty; break;
      }
    }
    return {
      onHand: onHand,
      reserved: reserved,
      quarantine: quarantine,
      available: onHand - reserved
    };
  }

  function productStock(state, productId) {
    var totals = { onHand: 0, reserved: 0, quarantine: 0, available: 0 };
    var product = findProduct(state, productId);
    if (!product) return totals;
    product.sizes.forEach(function (s) {
      var b = balances(state, productId, s.size);
      totals.onHand += b.onHand;
      totals.reserved += b.reserved;
      totals.quarantine += b.quarantine;
      totals.available += b.available;
    });
    return totals;
  }

  /* ---------------- orders ---------------- */

  function createOrder(state, input) {
    input = input || {};
    var customer = findById(state.customers, input.customerId);
    if (!customer) return fail('Customer not found: ' + str(input.customerId));
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('Order needs at least one item.');
    }
    if (input.paymentMethod !== 'COD' && input.paymentMethod !== 'Prepaid') {
      return fail("paymentMethod must be 'COD' or 'Prepaid'.");
    }

    // Validate everything before mutating anything.
    var items = [];
    for (var i = 0; i < input.items.length; i++) {
      var raw = input.items[i] || {};
      var product = findProduct(state, raw.productId);
      if (!product) return fail('Product not found: ' + str(raw.productId));
      if (product.visible === false) {
        return fail('Product is hidden and cannot be ordered: ' + product.name + '.');
      }
      var size = findSize(product, raw.size);
      if (!size) return fail('Size not found for ' + product.name + ': ' + str(raw.size));
      if (!isPosInt(raw.qty)) return fail('Quantity must be a positive whole number.');
      items.push({
        productId: product.id,
        name: product.name,
        size: size.size,
        qty: raw.qty,
        unitPrice: money(size.price == null ? product.price : size.price)
      });
    }
    items = aggregateItems(items);

    var order = {
      id: 'VN-' + (++state.seq.order),
      customerId: customer.id,
      items: items,
      total: itemsTotal(items),
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'COD' ? 'pending_cod' : 'paid',
      channel: input.channel ? String(input.channel) : 'Website',
      status: 'new',
      createdAt: state.today,
      deliveredAt: null,
      codVerified: false,
      timeline: [{ at: state.today, event: 'Order created' }]
    };
    state.orders.push(order);
    if (input.paymentMethod === 'Prepaid') addPayment(state, order, 'Prepaid', 'paid');
    audit(state, 'order_created', order.id,
      order.channel + ' ' + order.paymentMethod + ' order, Rs ' + order.total);
    return { ok: true, order: order };
  }

  // A prepaid order may only move towards dispatch once payment is
  // actually captured ('paid'). Failed/pending prepaid orders stay put.
  function unpaidPrepaidError(order) {
    if (order.paymentMethod === 'Prepaid' && order.paymentStatus !== 'paid') {
      return 'Prepaid payment is not paid for ' + order.id +
        ' (payment: ' + order.paymentStatus + ') — order cannot proceed to dispatch.';
    }
    return null;
  }

  function transitionOrder(state, orderId, action) {
    var order = findById(state.orders, orderId);
    if (!order) return fail('Order not found: ' + str(orderId));
    var items = aggregateItems(order.items);
    var i, b;

    switch (action) {
      case 'confirm': {
        if (order.status !== 'new') {
          return fail('Only a new order can be confirmed (current: ' + order.status + ').');
        }
        var confirmPayErr = unpaidPrepaidError(order);
        if (confirmPayErr) return fail(confirmPayErr);
        for (i = 0; i < items.length; i++) {
          b = balances(state, items[i].productId, items[i].size);
          if (b.available < items[i].qty) {
            return fail('Insufficient stock for ' + (items[i].name || items[i].productId) +
              ' size ' + items[i].size + ': available ' + b.available +
              ', needed ' + items[i].qty + '.');
          }
        }
        items.forEach(function (it) {
          addLedger(state, 'reservation', it.productId, it.size, it.qty, order.id, 'Reserved on confirm');
        });
        order.status = 'confirmed';
        order.timeline.push({ at: state.today, event: 'Confirmed — stock reserved' });
        break;
      }
      case 'pack': {
        if (order.status !== 'confirmed') {
          return fail('Only a confirmed order can be packed (current: ' + order.status + ').');
        }
        var packPayErr = unpaidPrepaidError(order);
        if (packPayErr) return fail(packPayErr);
        order.status = 'packed';
        order.timeline.push({ at: state.today, event: 'Packed' });
        break;
      }
      case 'verify_cod': {
        if (order.paymentMethod !== 'COD') return fail('Only COD orders need COD verification.');
        if (order.status === 'cancelled' || order.status === 'delivered') {
          return fail('Cannot verify COD for a ' + order.status + ' order.');
        }
        if (order.codVerified) return fail('COD already verified for ' + order.id + '.');
        order.codVerified = true;
        order.timeline.push({ at: state.today, event: 'COD verified' });
        break;
      }
      case 'ship': {
        if (order.status !== 'packed') {
          return fail('Only a packed order can be shipped (current: ' + order.status + ').');
        }
        var shipPayErr = unpaidPrepaidError(order);
        if (shipPayErr) return fail(shipPayErr);
        if (order.paymentMethod === 'COD' && !order.codVerified) {
          return fail('COD not verified — verify COD before shipping ' + order.id + '.');
        }
        items.forEach(function (it) {
          addLedger(state, 'sale', it.productId, it.size, it.qty, order.id, 'Sold on dispatch');
        });
        order.status = 'shipped';
        order.timeline.push({ at: state.today, event: 'Shipped' });
        break;
      }
      case 'deliver': {
        if (order.status !== 'shipped') {
          return fail('Only a shipped order can be delivered (current: ' + order.status + ').');
        }
        var deliverPayErr = unpaidPrepaidError(order);
        if (deliverPayErr) return fail(deliverPayErr);
        order.status = 'delivered';
        order.deliveredAt = state.today;
        order.timeline.push({ at: state.today, event: 'Delivered' });
        break;
      }
      case 'collect_cod': {
        if (order.paymentMethod !== 'COD') return fail('Only COD orders have COD to collect.');
        if (order.paymentStatus === 'collected') {
          return fail('COD already collected for ' + order.id + '.');
        }
        if (order.status !== 'delivered') {
          return fail('COD can be collected only after delivery (current: ' + order.status + ').');
        }
        for (var ri = 0; ri < state.returns.length; ri++) {
          if (state.returns[ri].orderId === order.id && state.returns[ri].status === 'approved') {
            return fail('COD cannot be collected for ' + order.id +
              ': an approved return (' + state.returns[ri].id + ') already issued store credit.');
          }
        }
        order.paymentStatus = 'collected';
        addPayment(state, order, 'COD', 'collected');
        order.timeline.push({ at: state.today, event: 'COD collected' });
        break;
      }
      case 'cancel': {
        if (order.status !== 'new' && order.status !== 'confirmed' && order.status !== 'packed') {
          return fail('Only new/confirmed/packed orders can be cancelled (current: ' + order.status + ').');
        }
        if (order.status === 'confirmed' || order.status === 'packed') {
          items.forEach(function (it) {
            addLedger(state, 'release', it.productId, it.size, it.qty, order.id, 'Reservation released on cancel');
          });
        }
        order.status = 'cancelled';
        if (order.paymentMethod === 'Prepaid' && order.paymentStatus === 'paid') {
          order.paymentStatus = 'refund_pending';
          addPayment(state, order, 'Refund', 'refund_pending');
          order.timeline.push({ at: state.today, event: 'Cancelled — refund pending' });
        } else {
          if (order.paymentMethod === 'COD') order.paymentStatus = 'cancelled';
          order.timeline.push({ at: state.today, event: 'Cancelled' });
        }
        break;
      }
      default:
        return fail('Unknown order action: ' + str(action));
    }

    audit(state, 'order_' + action, order.id, 'Status: ' + order.status +
      ', payment: ' + order.paymentStatus);
    return { ok: true, order: order };
  }

  /* ---------------- returns & store credit ---------------- */

  function createReturn(state, orderId) {
    var order = findById(state.orders, orderId);
    if (!order) return fail('Order not found: ' + str(orderId));
    if (order.status !== 'delivered' || !order.deliveredAt) {
      return fail('Returns are possible only for delivered orders (current: ' + order.status + ').');
    }
    if (order.paymentMethod === 'COD' && order.paymentStatus !== 'collected') {
      return fail('COD must be collected before a return can be created for ' + order.id +
        ' (payment: ' + order.paymentStatus + ').');
    }
    var windowDays = (state.settings && state.settings.exchangeDays != null)
      ? state.settings.exchangeDays : 7;
    var age = daysBetween(order.deliveredAt, state.today);
    if (age === null || age < 0 || age > windowDays) {
      return fail('Return window closed: delivered ' + order.deliveredAt +
        ', exchange allowed within ' + windowDays + ' days.');
    }
    // One live return per order: a pending or already-approved (credited)
    // return blocks a second one, so credit can never be issued twice.
    for (var i = 0; i < state.returns.length; i++) {
      var r = state.returns[i];
      if (r.orderId === orderId && (r.status === 'pending_inspection' || r.status === 'approved')) {
        return fail('A return already exists for ' + orderId + ' (' + r.id + ', ' + r.status + ').');
      }
    }
    var items = aggregateItems(order.items).map(function (it) {
      return { productId: it.productId, name: it.name, size: it.size, qty: it.qty, unitPrice: it.unitPrice };
    });
    var ret = {
      id: 'RET-' + (++state.seq['return']),
      orderId: order.id,
      customerId: order.customerId,
      items: items,
      status: 'pending_inspection',
      requestedAt: state.today,
      disposition: null,
      creditAmount: itemsTotal(items)
    };
    if (order.demo) ret.demo = true;
    state.returns.push(ret);
    audit(state, 'return_created', ret.id, 'Return for ' + order.id + ', Rs ' + ret.creditAmount);
    return { ok: true, 'return': ret, returnRecord: ret };
  }

  function inspectReturn(state, returnId, decision, disposition) {
    var ret = findById(state.returns, returnId);
    if (!ret) return fail('Return not found: ' + str(returnId));
    if (ret.status !== 'pending_inspection') {
      return fail('Return ' + ret.id + ' already inspected (' + ret.status + ').');
    }
    if (decision !== 'approve' && decision !== 'reject') {
      return fail("decision must be 'approve' or 'reject'.");
    }

    if (decision === 'reject') {
      ret.status = 'rejected';
      ret.disposition = null;
      ret.creditAmount = 0;
      audit(state, 'return_rejected', ret.id, 'Rejected after inspection; no credit issued');
      return { ok: true, 'return': ret, returnRecord: ret, credit: null };
    }

    var disp = disposition == null ? 'restock' : disposition;
    if (disp !== 'restock' && disp !== 'quarantine') {
      return fail("disposition must be 'restock' or 'quarantine'.");
    }
    // Credit is issued exactly once per return.
    var existing = null;
    state.credits.forEach(function (c) { if (c.returnId === ret.id) existing = c; });
    if (existing) return fail('Store credit already issued for ' + ret.id + '.');

    var amount = itemsTotal(ret.items);
    aggregateItems(ret.items).forEach(function (it) {
      addLedger(state, disp === 'restock' ? 'return_restock' : 'return_quarantine',
        it.productId, it.size, it.qty, ret.id,
        disp === 'restock' ? 'Returned item restocked' : 'Returned item quarantined');
    });
    ret.status = 'approved';
    ret.disposition = disp;
    ret.creditAmount = amount;
    var credit = {
      id: 'CR-' + (++state.seq.credit),
      amount: amount,
      customerId: ret.customerId,
      returnId: ret.id,
      status: 'issued',
      at: state.today
    };
    if (ret.demo) credit.demo = true;
    state.credits.push(credit);
    audit(state, 'return_approved', ret.id,
      'Approved (' + disp + '); store credit ' + credit.id + ' Rs ' + amount);
    return { ok: true, 'return': ret, returnRecord: ret, credit: credit };
  }

  /* ---------------- catalogue / stock adjustments ---------------- */

  var ADJUST_TYPES = ['receiving', 'damage', 'adjustment_in', 'adjustment_out', 'quarantine', 'release_quarantine'];

  function adjustStock(state, input) {
    input = input || {};
    var product = findProduct(state, input.productId);
    if (!product) return fail('Product not found: ' + str(input.productId));
    var size = findSize(product, input.size);
    if (!size) return fail('Size not found for ' + product.name + ': ' + str(input.size));
    if (ADJUST_TYPES.indexOf(input.type) === -1) {
      return fail('type must be one of: ' + ADJUST_TYPES.join(', ') + '.');
    }
    if (!isPosInt(input.qty)) return fail('Quantity must be a positive whole number.');

    var b = balances(state, product.id, size.size);
    // Outgoing adjustments may only touch unreserved stock, so `available`
    // can never go negative and reserved orders stay honourable.
    if ((input.type === 'damage' || input.type === 'adjustment_out' || input.type === 'quarantine') &&
        input.qty > b.available) {
      return fail('Only ' + b.available + ' unreserved unit(s) available for ' +
        product.name + ' size ' + size.size + ' (on hand ' + b.onHand +
        ', reserved ' + b.reserved + ').');
    }
    if (input.type === 'release_quarantine' && input.qty > b.quarantine) {
      return fail('Only ' + b.quarantine + ' unit(s) in quarantine for ' +
        product.name + ' size ' + size.size + '.');
    }

    var entry = addLedger(state, input.type, product.id, size.size, input.qty,
      'manual', input.note ? String(input.note) : 'Manual stock adjustment');
    audit(state, 'stock_' + input.type, product.id,
      product.name + ' size ' + size.size + ' qty ' + input.qty +
      (input.note ? ' — ' + input.note : ''));
    return { ok: true, entry: entry, balance: balances(state, product.id, size.size) };
  }

  function editPrice(state, productId, newPrice) {
    var product = findProduct(state, productId);
    if (!product) return fail('Product not found: ' + str(productId));
    var price = money(newPrice);
    if (!isFinite(price) || price <= 0) return fail('Price must be greater than zero.');
    var old = product.price;
    var delta = price - old;
    product.price = price;
    // Size prices drive order totals. Apply the same delta to each size so
    // size differentials (e.g. plus sizes priced higher) are preserved;
    // a size price never drops below Rs 1.
    product.sizes.forEach(function (s) {
      var current = s.price == null ? old : s.price;
      s.price = Math.max(1, money(current + delta));
    });
    audit(state, 'price_edited', product.id, product.name + ': Rs ' + old + ' -> Rs ' + price);
    return { ok: true, product: product };
  }

  function toggleVisibility(state, productId) {
    var product = findProduct(state, productId);
    if (!product) return fail('Product not found: ' + str(productId));
    product.visible = !product.visible;
    audit(state, 'visibility_toggled', product.id,
      product.name + ' now ' + (product.visible ? 'visible' : 'hidden'));
    return { ok: true, product: product };
  }

  /* ---------------- expenses, tasks, chats ---------------- */

  function addExpense(state, input) {
    input = input || {};
    var label = str(input.label).trim();
    if (!label) return fail('Expense label is required.');
    var amount = money(input.amount);
    if (!isFinite(amount) || amount <= 0) return fail('Expense amount must be greater than zero.');
    var expense = {
      id: 'EXP-' + (++state.seq.expense),
      label: label,
      amount: amount,
      category: input.category ? String(input.category) : 'Other',
      at: state.today
    };
    state.expenses.push(expense);
    audit(state, 'expense_added', expense.id, label + ' Rs ' + amount + ' (' + expense.category + ')');
    return { ok: true, expense: expense };
  }

  function addTask(state, input) {
    input = input || {};
    var title = str(input.title).trim();
    if (!title) return fail('Task title is required.');
    var task = {
      id: 'TASK-' + (++state.seq.task),
      title: title,
      due: input.due ? String(input.due) : state.today,
      done: false,
      status: 'open',
      createdAt: state.today
    };
    state.tasks.push(task);
    audit(state, 'task_added', task.id, title + ' (due ' + task.due + ')');
    return { ok: true, task: task };
  }

  function toggleTask(state, taskId) {
    var task = findById(state.tasks, taskId);
    if (!task) return fail('Task not found: ' + str(taskId));
    task.done = !task.done;
    task.status = task.done ? 'done' : 'open';
    audit(state, 'task_toggled', task.id, task.title + ' -> ' + task.status);
    return { ok: true, task: task };
  }

  function replyChat(state, chatId, text) {
    var chat = findById(state.chats, chatId);
    if (!chat) return fail('Chat not found: ' + str(chatId));
    var body = str(text).trim();
    if (!body) return fail('Reply text is required.');
    chat.messages.push({ from: 'staff', text: body, at: state.today });
    chat.unread = 0;
    audit(state, 'chat_replied', chat.id, 'Staff reply sent');
    return { ok: true, chat: chat };
  }

  function takeoverChat(state, chatId) {
    var chat = findById(state.chats, chatId);
    if (!chat) return fail('Chat not found: ' + str(chatId));
    if (!chat.takeover) {
      chat.takeover = true;
      audit(state, 'chat_takeover', chat.id, 'Human takeover started');
    }
    return { ok: true, chat: chat };
  }

  function markChatRead(state, chatId) {
    var chat = findById(state.chats, chatId);
    if (!chat) return fail('Chat not found: ' + str(chatId));
    if (chat.unread !== 0) {
      chat.unread = 0;
      audit(state, 'chat_read', chat.id, 'Marked read');
    }
    return { ok: true, chat: chat };
  }

  /* ---------------- computed views ---------------- */

  // Definitions (all computed from records, never stored):
  //   toPack            = orders in 'confirmed' (awaiting packing)
  //   newOrders         = orders in 'new'
  //   paymentExceptions = non-cancelled orders whose payment needs attention:
  //                       paymentStatus 'failed' or 'pending' (prepaid), OR
  //                       COD orders already delivered but not yet collected
  //   returnsPending    = returns in 'pending_inspection'
  //   overdueReturns    = pending returns requested more than 2 days ago
  //   lowStock          = products with any size whose available stock
  //                       is <= 2 (zero-stock sizes included)
  //   unreadChats       = sum of unread counts across chats
  //   pendingApprovals  = returnsPending + paymentExceptions
  function actionCounts(state) {
    var toPack = 0, newOrders = 0, paymentExceptions = 0;
    state.orders.forEach(function (o) {
      if (o.status === 'confirmed') toPack++;
      if (o.status === 'new') newOrders++;
      if (o.status !== 'cancelled' &&
          (o.paymentStatus === 'failed' || o.paymentStatus === 'pending' ||
           (o.paymentMethod === 'COD' && o.status === 'delivered' &&
            o.paymentStatus !== 'collected'))) {
        paymentExceptions++;
      }
    });
    var returnsPending = 0, overdueReturns = 0;
    state.returns.forEach(function (r) {
      if (r.status === 'pending_inspection') {
        returnsPending++;
        var age = daysBetween(r.requestedAt, state.today);
        if (age !== null && age > 2) overdueReturns++;
      }
    });
    var lowStock = 0;
    state.products.forEach(function (p) {
      var low = p.sizes.some(function (sz) {
        return balances(state, p.id, sz.size).available <= 2;
      });
      if (low) lowStock++;
    });
    var unreadChats = state.chats.reduce(function (n, c) { return n + (c.unread || 0); }, 0);
    return {
      toPack: toPack,
      paymentExceptions: paymentExceptions,
      overdueReturns: overdueReturns,
      lowStock: lowStock,
      unreadChats: unreadChats,
      pendingApprovals: returnsPending + paymentExceptions,
      newOrders: newOrders,
      returnsPending: returnsPending
    };
  }

  // Finance definitions (all computed from payment/expense/credit records):
  //   gatewayCollected  = prepaid payments with status 'paid'
  //   codCollected      = COD payments with status 'collected'
  //   codPendingCourier = COD orders shipped/delivered but not yet collected
  //                       (cash still with courier/customer, not in hand)
  //   refundsPending    = payments with status 'refund_pending'
  //   storeCreditIssued = credits with status 'issued'
  //   expensesTotal     = sum of recorded expenses
  //   collectedTotal    = gatewayCollected + codCollected
  //   contribution      = collectedTotal - expensesTotal - refundsPending
  //                       - storeCreditIssued (store credit is a liability:
  //                       money already collected that is owed back as goods)
  //                       (NOT profit: product cost / ad spend may be missing,
  //                       which is exactly what missingCosts + complete flag)
  function financeSummary(state) {
    var gatewayCollected = 0, codCollected = 0, refundsPending = 0;
    state.payments.forEach(function (p) {
      if (p.method === 'Prepaid' && p.status === 'paid') gatewayCollected += p.amount;
      if (p.method === 'COD' && p.status === 'collected') codCollected += p.amount;
      if (p.status === 'refund_pending') refundsPending += p.amount;
    });
    var codPendingCourier = 0;
    state.orders.forEach(function (o) {
      if (o.paymentMethod === 'COD' && o.paymentStatus !== 'collected' &&
          (o.status === 'shipped' || o.status === 'delivered')) {
        codPendingCourier += o.total;
      }
    });
    var storeCreditIssued = state.credits.reduce(function (n, c) {
      return n + (c.status === 'issued' ? c.amount : 0);
    }, 0);
    var expensesTotal = state.expenses.reduce(function (n, e) { return n + e.amount; }, 0);

    function hasCostCategory(name) {
      var target = name.toLowerCase().replace(/[\s_]+/g, ' ');
      return state.expenses.some(function (e) {
        return str(e.category).toLowerCase().replace(/[\s_]+/g, ' ') === target;
      });
    }
    var missingCosts = [];
    if (!hasCostCategory('Product cost')) missingCosts.push('Product cost');
    if (!hasCostCategory('Ad spend')) missingCosts.push('Ad spend');

    var collectedTotal = gatewayCollected + codCollected;
    return {
      gatewayCollected: gatewayCollected,
      codCollected: codCollected,
      codPendingCourier: codPendingCourier,
      refundsPending: refundsPending,
      storeCreditIssued: storeCreditIssued,
      expensesTotal: expensesTotal,
      collectedTotal: collectedTotal,
      contribution: collectedTotal - expensesTotal - refundsPending - storeCreditIssued,
      missingCosts: missingCosts,
      complete: missingCosts.length === 0
    };
  }

  function searchAll(state, q) {
    var needle = str(q).trim().toLowerCase();
    if (!needle) return { orders: [], products: [], customers: [] };
    function hit() {
      for (var i = 0; i < arguments.length; i++) {
        if (str(arguments[i]).toLowerCase().indexOf(needle) !== -1) return true;
      }
      return false;
    }
    var customerById = {};
    state.customers.forEach(function (c) { customerById[c.id] = c; });
    return {
      orders: state.orders.filter(function (o) {
        var c = customerById[o.customerId] || {};
        return hit(o.id, o.status, o.channel, c.name, c.phone);
      }),
      products: state.products.filter(function (p) {
        return hit(p.id, p.slug, p.name, p.category);
      }),
      customers: state.customers.filter(function (c) {
        return hit(c.id, c.name, c.phone, c.city);
      })
    };
  }

  /* ---------------- seed ---------------- */

  function seedState(products) {
    var catalogue = Array.isArray(products) ? products : [];
    var state = {
      version: 1,
      today: TODAY,
      products: catalogue.map(function (p) {
        return {
          id: p.id,
          slug: p.slug || '',
          name: p.name || '',
          category: p.category || '',
          price: money(p.price || 0),
          image: (p.images && p.images[0]) || '',
          visible: true,
          sizes: (p.sizes || []).map(function (s) {
            return { size: s.size, price: money(s.price == null ? p.price : s.price) };
          })
        };
      }),
      ledger: [],
      orders: [],
      customers: [],
      chats: [],
      payments: [],
      returns: [],
      credits: [],
      expenses: [],
      tasks: [],
      audit: [],
      settings: {
        whatsapp: '+91-7426877067',
        address: '30-A Vishvesharia Nagar, Gopalpura Bypass, Jaipur 302018',
        hours: 'Mon-Sun 09:00-21:00',
        email: '',
        exchangeDays: 7
      },
      seq: { order: 1000, 'return': 100, payment: 100, credit: 100, ledger: 0, chat: 100, task: 100, expense: 100 }
    };

    // Opening stock: one 'receiving' ledger entry per catalogue size with
    // stock. The catalogue numbers are taken as-is; balances derive from
    // these entries, never from a stored stock field.
    catalogue.forEach(function (p) {
      (p.sizes || []).forEach(function (s) {
        if (s.stock > 0) {
          addLedger(state, 'receiving', p.id, s.size, s.stock, 'opening', 'Opening stock from catalogue');
        }
      });
    });
    audit(state, 'seed', 'catalogue',
      state.products.length + ' products, opening stock in ' + state.ledger.length + ' ledger entries');

    /* Demo customers (clearly demo phones, demo:true). */
    var customerSeed = [
      ['Asha Verma', 'Jaipur', true, '2026-11-18'],
      ['Ritu Sharma', 'Jaipur', true, '2026-11-20'],
      ['Neha Gupta', 'Delhi', false, '2026-11-21'],
      ['Priya Singh', 'Lucknow', true, '2026-11-22'],
      ['Kavita Meena', 'Jaipur', true, '2026-11-24'],
      ['Anjali Rao', 'Bengaluru', false, '2026-11-25'],
      ['Sunita Yadav', 'Jaipur', true, '2026-11-26'],
      ['Meera Joshi', 'Pune', true, '2026-11-27'],
      ['Divya Nair', 'Kochi', false, '2026-11-28'],
      ['Pooja Agarwal', 'Jaipur', true, '2026-11-30'],
      ['Rekha Chauhan', 'Indore', true, '2026-12-01'],
      ['Shalini Dubey', 'Jaipur', false, '2026-12-03']
    ];
    customerSeed.forEach(function (c, i) {
      state.customers.push({
        id: 'C' + (i + 1),
        name: c[0],
        phone: '+91-90000000' + (i + 1 < 10 ? '0' : '') + (i + 1),
        city: c[1],
        consent: c[2],
        joined: c[3],
        demo: true
      });
    });

    /* Deterministic product picks for demo orders: spread through the
       catalogue, always a size with comfortable stock, never the same
       product twice, so every seeded transition genuinely succeeds. */
    var usedProducts = {};
    function pickItem(offset, qty) {
      for (var step = 0; step < catalogue.length; step++) {
        var p = catalogue[(offset + step * 7) % catalogue.length];
        if (!p || usedProducts[p.id]) continue;
        var size = null;
        (p.sizes || []).forEach(function (s) {
          if (!size && s.stock >= 5 && s.stock <= 1000) size = s;
        });
        if (!size) continue;
        usedProducts[p.id] = true;
        return { productId: p.id, size: size.size, qty: qty || 1 };
      }
      return null;
    }

    // Seed orders are built through createOrder/transitionOrder with
    // state.today moved to each event date, so ledger, payments, timelines
    // and audit reconcile exactly as live operations would.
    function seedOrder(date, customerIdx, channel, method, itemSpecs, steps) {
      state.today = date;
      var items = itemSpecs.map(function (spec) { return pickItem(spec[0], spec[1]); })
        .filter(Boolean);
      var created = createOrder(state, {
        customerId: state.customers[customerIdx].id,
        items: items,
        paymentMethod: method,
        channel: channel
      });
      if (!created.ok) throw new Error('Seed order failed: ' + created.error);
      var order = created.order;
      order.demo = true;
      state.payments.forEach(function (p) { if (p.orderId === order.id) p.demo = true; });
      (steps || []).forEach(function (step) {
        state.today = step[0];
        var r = transitionOrder(state, order.id, step[1]);
        if (!r.ok) throw new Error('Seed transition ' + step[1] + ' failed for ' + order.id + ': ' + r.error);
        state.payments.forEach(function (p) { if (p.orderId === order.id) p.demo = true; });
      });
      return order;
    }

    var D = function (d) { return '2026-' + d; };

    // Delivered orders (one feeds the approved return, one the overdue return,
    // one COD still uncollected = payment exception).
    var deliveredForApprovedReturn = seedOrder(D('11-28'), 0, 'Website', 'Prepaid', [[3, 1]],
      [[D('11-28'), 'confirm'], [D('11-29'), 'pack'], [D('11-29'), 'ship'], [D('12-01'), 'deliver']]);
    seedOrder(D('11-29'), 1, 'WhatsApp', 'COD', [[11, 1]],
      [[D('11-29'), 'confirm'], [D('11-29'), 'verify_cod'], [D('11-30'), 'pack'],
       [D('11-30'), 'ship'], [D('12-02'), 'deliver'], [D('12-03'), 'collect_cod']]);
    seedOrder(D('11-30'), 2, 'Instagram', 'Prepaid', [[19, 2]],
      [[D('11-30'), 'confirm'], [D('12-01'), 'pack'], [D('12-01'), 'ship'], [D('12-03'), 'deliver']]);
    seedOrder(D('12-01'), 3, 'Website', 'COD', [[27, 1], [35, 1]],
      [[D('12-01'), 'confirm'], [D('12-01'), 'verify_cod'], [D('12-02'), 'pack'],
       [D('12-02'), 'ship'], [D('12-04'), 'deliver'], [D('12-05'), 'collect_cod']]);
    seedOrder(D('12-02'), 4, 'WhatsApp', 'COD', [[43, 1]],
      [[D('12-02'), 'confirm'], [D('12-02'), 'verify_cod'], [D('12-03'), 'pack'],
       [D('12-03'), 'ship'], [D('12-05'), 'deliver']]); // COD delivered, uncollected
    var deliveredForOverdueReturn = seedOrder(D('12-01'), 5, 'Website', 'Prepaid', [[51, 1]],
      [[D('12-01'), 'confirm'], [D('12-02'), 'pack'], [D('12-02'), 'ship'], [D('12-03'), 'deliver']]);

    // Approved return with store credit issued (restock).
    state.today = D('12-03');
    var approvedReturn = createReturn(state, deliveredForApprovedReturn.id);
    if (!approvedReturn.ok) throw new Error('Seed return failed: ' + approvedReturn.error);
    state.today = D('12-04');
    var inspected = inspectReturn(state, approvedReturn['return'].id, 'approve', 'restock');
    if (!inspected.ok) throw new Error('Seed inspection failed: ' + inspected.error);

    // Pending return requested 2026-12-04: 4 days before today = overdue.
    state.today = D('12-04');
    var overdueReturn = createReturn(state, deliveredForOverdueReturn.id);
    if (!overdueReturn.ok) throw new Error('Seed overdue return failed: ' + overdueReturn.error);

    // In-flight orders.
    seedOrder(D('12-03'), 6, 'WhatsApp', 'COD', [[59, 1]],
      [[D('12-03'), 'confirm'], [D('12-04'), 'verify_cod'], [D('12-04'), 'pack'], [D('12-05'), 'ship']]);
    seedOrder(D('12-03'), 7, 'Website', 'Prepaid', [[67, 1]],
      [[D('12-03'), 'confirm'], [D('12-04'), 'pack'], [D('12-05'), 'ship']]);
    seedOrder(D('12-04'), 8, 'Instagram', 'COD', [[75, 1]],
      [[D('12-04'), 'confirm'], [D('12-05'), 'verify_cod'], [D('12-05'), 'pack']]);
    seedOrder(D('12-04'), 9, 'Website', 'Prepaid', [[83, 2]],
      [[D('12-04'), 'confirm'], [D('12-05'), 'pack']]);
    seedOrder(D('12-05'), 10, 'WhatsApp', 'COD', [[91, 1]], [[D('12-05'), 'confirm']]);
    seedOrder(D('12-05'), 11, 'Website', 'Prepaid', [[99, 1]], [[D('12-05'), 'confirm']]);

    // New orders awaiting action.
    seedOrder(D('12-06'), 0, 'Website', 'COD', [[107, 1]], []);
    seedOrder(D('12-06'), 1, 'Instagram', 'Prepaid', [[115, 1]], []);
    seedOrder(D('12-07'), 2, 'WhatsApp', 'COD', [[123, 1]], []);

    // Cancelled: prepaid (refund pending) and COD.
    seedOrder(D('12-06'), 3, 'Website', 'Prepaid', [[131, 1]],
      [[D('12-06'), 'confirm'], [D('12-07'), 'cancel']]);
    seedOrder(D('12-07'), 4, 'WhatsApp', 'COD', [[139, 1]], [[D('12-07'), 'cancel']]);

    // Prepaid payment exception: gateway payment failed (demo).
    var exceptionOrder = seedOrder(D('12-08'), 5, 'Instagram', 'Prepaid', [[147, 1]], []);
    exceptionOrder.paymentStatus = 'failed';
    state.payments.forEach(function (p) {
      if (p.orderId === exceptionOrder.id) p.status = 'failed';
    });
    exceptionOrder.timeline.push({ at: TODAY, event: 'Payment failed (demo exception)' });
    audit(state, 'payment_failed', exceptionOrder.id, 'Prepaid payment failed (demo exception)');

    /* Demo expenses — courier/packaging only. Product cost and ad spend are
       deliberately absent so financeSummary reports them as missing. */
    state.today = D('12-05');
    var exp1 = addExpense(state, { label: 'Courier dispatch batch (demo)', amount: 850, category: 'Courier' });
    state.today = D('12-06');
    var exp2 = addExpense(state, { label: 'Packaging boxes and tape (demo)', amount: 620, category: 'Packaging' });
    state.today = D('12-07');
    var exp3 = addExpense(state, { label: 'Courier dispatch batch (demo)', amount: 430, category: 'Courier' });
    [exp1, exp2, exp3].forEach(function (r) { if (r.ok) r.expense.demo = true; });

    /* Demo tasks: a few open, one done. */
    state.today = D('12-07');
    var t1 = addTask(state, { title: 'Inspect overdue return (demo)', due: D('12-08') });
    var t2 = addTask(state, { title: 'Verify COD for new WhatsApp orders (demo)', due: D('12-08') });
    var t3 = addTask(state, { title: 'Reconcile courier COD collections (demo)', due: D('12-09') });
    var t4 = addTask(state, { title: 'Pack confirmed orders (demo)', due: D('12-07') });
    if (t4.ok) toggleTask(state, t4.task.id);
    [t1, t2, t3, t4].forEach(function (r) { if (r.ok) r.task.demo = true; });

    /* Demo chats linked to customers/orders. */
    var chatSeed = [
      [0, 'WhatsApp', 2, false, deliveredForApprovedReturn.id, D('12-07'),
        [['customer', 'Hello, when will I receive my store credit? (demo)'],
         ['staff', 'Your credit has been issued and can be used on your next order. (demo)'],
         ['customer', 'Thank you! (demo)']]],
      [4, 'WhatsApp', 1, true, null, D('12-08'),
        [['customer', 'I have paid the COD amount to the courier. (demo)']]],
      [5, 'Website', 0, false, deliveredForOverdueReturn.id, D('12-06'),
        [['customer', 'I would like to exchange the size. (demo)'],
         ['staff', 'We have received your return request and will update you after inspection. (demo)']]],
      [2, 'Instagram', 3, false, null, D('12-08'),
        [['customer', 'Is this design available in another colour? (demo)'],
         ['customer', 'Please also share the price. (demo)']]],
      [6, 'WhatsApp', 0, true, null, D('12-07'),
        [['customer', 'When will my order arrive? (demo)'],
         ['staff', 'Your order has been dispatched and should arrive shortly. (demo)']]],
      [9, 'Website', 1, false, null, D('12-08'),
        [['customer', 'I need to change the delivery address. (demo)']]],
      [10, 'WhatsApp', 0, false, null, D('12-06'),
        [['customer', 'Has my order been confirmed? (demo)'],
         ['staff', 'Yes, your order has been confirmed. (demo)']]],
      [11, 'Instagram', 2, false, null, D('12-08'),
        [['customer', 'Is a plus size available? (demo)'],
         ['customer', 'I need size XL. (demo)']]]
    ];
    chatSeed.forEach(function (c) {
      state.chats.push({
        id: 'CHAT-' + (++state.seq.chat),
        customerId: state.customers[c[0]].id,
        channel: c[1],
        unread: c[2],
        takeover: c[3],
        linkedOrderId: c[4],
        messages: c[6].map(function (m) { return { from: m[0], text: m[1], at: c[5] }; }),
        demo: true
      });
    });

    state.today = TODAY;
    return state;
  }

  /* ---------------- exports ---------------- */

  var AdminCore = {
    seedState: seedState,
    balances: balances,
    productStock: productStock,
    createOrder: createOrder,
    transitionOrder: transitionOrder,
    createReturn: createReturn,
    inspectReturn: inspectReturn,
    adjustStock: adjustStock,
    editPrice: editPrice,
    toggleVisibility: toggleVisibility,
    addExpense: addExpense,
    addTask: addTask,
    toggleTask: toggleTask,
    replyChat: replyChat,
    takeoverChat: takeoverChat,
    markChatRead: markChatRead,
    actionCounts: actionCounts,
    financeSummary: financeSummary,
    searchAll: searchAll
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminCore;
  }
  global.AdminCore = AdminCore;
})(typeof window !== 'undefined' ? window : globalThis);
