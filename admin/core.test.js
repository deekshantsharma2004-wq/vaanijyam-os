/*
 * Vaanijyam Admin OS core tests — plain Node, no dependencies.
 * Run: node ~/workspace/vaanijyam-build/copy/admin/core.test.js
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Core = require('./core.js');
const products = require('../data/products.json');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('PASS ' + name);
}
function eq(actual, expected, msg) { assert.strictEqual(actual, expected, msg); }

// Find a product+size with at least `min` available units in this state.
function stockedSize(state, min) {
  for (const p of state.products) {
    for (const s of p.sizes) {
      if (Core.balances(state, p.id, s.size).available >= min) {
        return { product: p, size: s.size };
      }
    }
  }
  throw new Error('no stocked size found');
}

function main() {
  /* ---------- seed ---------- */
  const state = Core.seedState(products);

  check('seed: 154 real products, version/today/settings/seq shape', () => {
    eq(state.products.length, 154);
    eq(state.version, 1);
    eq(state.today, '2026-12-08');
    eq(state.settings.whatsapp, '+91-7426877067');
    eq(state.settings.exchangeDays, 7);
    eq(state.settings.email, '');
    assert.ok(state.seq.order >= 1000 && state.seq.ledger > 0);
    for (const p of state.products) {
      assert.ok('id' in p && 'slug' in p && 'name' in p && 'category' in p &&
        'price' in p && 'image' in p && p.visible === true && Array.isArray(p.sizes));
    }
  });

  check('seed: opening stock ledger reconciles with catalogue size stock', () => {
    const received = {};
    for (const e of state.ledger) {
      if (e.type === 'receiving' && e.ref === 'opening') {
        const k = e.productId + '|' + e.size;
        received[k] = (received[k] || 0) + e.qty;
      }
    }
    for (const p of products) {
      for (const s of p.sizes) {
        eq(received[p.id + '|' + s.size] || 0, s.stock,
          'opening stock mismatch ' + p.slug + ' ' + s.size);
      }
    }
  });

  check('seed: ~12 demo customers, ~18 demo orders across all states', () => {
    eq(state.customers.length, 12);
    assert.ok(state.customers.every(c => c.demo === true && c.id && c.name && c.phone && c.city && 'consent' in c && c.joined));
    eq(state.orders.length, 18);
    assert.ok(state.orders.every(o => o.demo === true));
    const byStatus = {};
    for (const o of state.orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    for (const s of ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']) {
      assert.ok(byStatus[s] >= 1, 'missing seeded status ' + s);
    }
    const channels = new Set(state.orders.map(o => o.channel));
    assert.ok(channels.has('Website') && channels.has('WhatsApp') && channels.has('Instagram'));
    assert.ok(state.orders.some(o => o.paymentMethod === 'COD'));
    assert.ok(state.orders.some(o => o.paymentMethod === 'Prepaid'));
    // Order totals are the sum of their items, always.
    for (const o of state.orders) {
      eq(o.total, o.items.reduce((n, i) => n + i.qty * i.unitPrice, 0), 'total mismatch ' + o.id);
    }
  });

  check('seed: one prepaid payment exception, reconciled in payments', () => {
    const exceptions = state.orders.filter(o =>
      o.paymentMethod === 'Prepaid' && (o.paymentStatus === 'failed' || o.paymentStatus === 'pending'));
    eq(exceptions.length, 1);
    const rec = state.payments.filter(p => p.orderId === exceptions[0].id);
    eq(rec.length, 1);
    eq(rec[0].status, exceptions[0].paymentStatus);
  });

  check('seed: chats, returns (overdue pending + approved with credit), expenses, tasks', () => {
    eq(state.chats.length, 8);
    assert.ok(state.chats.every(c => c.demo && c.customerId && Array.isArray(c.messages)));
    assert.ok(state.chats.some(c => c.unread > 0));
    assert.ok(state.chats.some(c => c.linkedOrderId));

    const pending = state.returns.filter(r => r.status === 'pending_inspection');
    assert.ok(pending.length >= 1);
    const ageDays = (Date.parse(state.today) - Date.parse(pending[0].requestedAt)) / 86400000;
    assert.ok(ageDays >= 3, 'pending return should be >=3 days old, got ' + ageDays);
    const approved = state.returns.filter(r => r.status === 'approved');
    eq(approved.length, 1);
    const credit = state.credits.find(c => c.returnId === approved[0].id);
    assert.ok(credit && credit.status === 'issued');
    eq(credit.amount, approved[0].items.reduce((n, i) => n + i.qty * i.unitPrice, 0));

    assert.ok(state.expenses.length >= 2);
    assert.ok(!state.expenses.some(e => /product cost/i.test(e.category)));
    assert.ok(!state.expenses.some(e => /ad spend/i.test(e.category)));
    assert.ok(state.tasks.some(t => !t.done) && state.tasks.some(t => t.done));
    assert.ok(state.audit.length > 0);
    assert.ok(state.audit.every(a => a.actor === 'Admin (demo)' && a.action && a.at));
  });

  check('seed: deterministic (two seeds are identical)', () => {
    eq(JSON.stringify(Core.seedState(products)), JSON.stringify(state));
  });

  /* ---------- full COD flow ---------- */
  const s2 = Core.seedState(products);
  const pick = stockedSize(s2, 5);
  let order;
  check('flow: create COD order (price/total from catalogue size)', () => {
    const before = Core.balances(s2, pick.product.id, pick.size);
    const r = Core.createOrder(s2, {
      customerId: 'C1',
      items: [{ productId: pick.product.id, size: pick.size, qty: 2 }],
      paymentMethod: 'COD', channel: 'WhatsApp'
    });
    assert.ok(r.ok, r.error);
    order = r.order;
    eq(order.status, 'new');
    eq(order.paymentStatus, 'pending_cod');
    eq(order.codVerified, false);
    const sizePrice = pick.product.sizes.find(s => s.size === pick.size).price;
    eq(order.items[0].unitPrice, sizePrice);
    eq(order.total, sizePrice * 2);
    // Creating an order does not touch stock; confirming reserves it.
    eq(Core.balances(s2, pick.product.id, pick.size).reserved, before.reserved);
  });

  check('flow: confirm reserves stock, pack works', () => {
    const before = Core.balances(s2, pick.product.id, pick.size);
    assert.ok(Core.transitionOrder(s2, order.id, 'confirm').ok);
    const after = Core.balances(s2, pick.product.id, pick.size);
    eq(after.reserved, before.reserved + 2);
    eq(after.available, before.available - 2);
    eq(after.onHand, before.onHand);
    assert.ok(Core.transitionOrder(s2, order.id, 'pack').ok);
    eq(order.status, 'packed');
  });

  check('flow: ship blocked for unverified COD, with no side effects', () => {
    const ledgerLen = s2.ledger.length;
    const r = Core.transitionOrder(s2, order.id, 'ship');
    eq(r.ok, false);
    assert.ok(/COD/i.test(r.error));
    eq(order.status, 'packed');
    eq(s2.ledger.length, ledgerLen);
  });

  check('flow: verify COD then ship consumes reservation via sale ledger', () => {
    assert.ok(Core.transitionOrder(s2, order.id, 'verify_cod').ok);
    eq(order.codVerified, true);
    const before = Core.balances(s2, pick.product.id, pick.size);
    assert.ok(Core.transitionOrder(s2, order.id, 'ship').ok);
    const after = Core.balances(s2, pick.product.id, pick.size);
    eq(after.onHand, before.onHand - 2);
    eq(after.reserved, before.reserved - 2);
    eq(after.available, before.available);
    assert.ok(s2.ledger.some(e => e.type === 'sale' && e.ref === order.id && e.qty === 2));
  });

  check('idempotency: duplicate ship/verify fail without ledger or payment changes', () => {
    const ledgerLen = s2.ledger.length, payLen = s2.payments.length;
    eq(Core.transitionOrder(s2, order.id, 'ship').ok, false);
    eq(Core.transitionOrder(s2, order.id, 'verify_cod').ok, false);
    eq(Core.transitionOrder(s2, order.id, 'confirm').ok, false);
    eq(s2.ledger.length, ledgerLen);
    eq(s2.payments.length, payLen);
  });

  check('flow: deliver sets deliveredAt, collect_cod creates exactly one payment', () => {
    assert.ok(Core.transitionOrder(s2, order.id, 'deliver').ok);
    eq(order.deliveredAt, s2.today);
    assert.ok(Core.transitionOrder(s2, order.id, 'collect_cod').ok);
    eq(order.paymentStatus, 'collected');
    const recs = s2.payments.filter(p => p.orderId === order.id && p.method === 'COD');
    eq(recs.length, 1);
    eq(recs[0].amount, order.total);
    eq(recs[0].status, 'collected');
  });

  check('idempotency: duplicate collect_cod creates no second payment', () => {
    const payLen = s2.payments.length;
    eq(Core.transitionOrder(s2, order.id, 'collect_cod').ok, false);
    eq(s2.payments.length, payLen);
  });

  /* ---------- cancel / zero stock / validation ---------- */
  check('cancel: releases reservation and restores availability', () => {
    const p2 = stockedSize(s2, 3);
    const before = Core.balances(s2, p2.product.id, p2.size);
    const r = Core.createOrder(s2, {
      customerId: 'C2', items: [{ productId: p2.product.id, size: p2.size, qty: 3 }],
      paymentMethod: 'COD', channel: 'Website'
    });
    assert.ok(r.ok, r.error);
    assert.ok(Core.transitionOrder(s2, r.order.id, 'confirm').ok);
    eq(Core.balances(s2, p2.product.id, p2.size).available, before.available - 3);
    assert.ok(Core.transitionOrder(s2, r.order.id, 'cancel').ok);
    const after = Core.balances(s2, p2.product.id, p2.size);
    eq(after.reserved, before.reserved);
    eq(after.available, before.available);
    const ledgerLen = s2.ledger.length;
    eq(Core.transitionOrder(s2, r.order.id, 'cancel').ok, false);
    eq(s2.ledger.length, ledgerLen);
  });

  check('cancel: prepaid paid order gets exactly one refund-pending record', () => {
    const p3 = stockedSize(s2, 2);
    const r = Core.createOrder(s2, {
      customerId: 'C3', items: [{ productId: p3.product.id, size: p3.size, qty: 1 }],
      paymentMethod: 'Prepaid', channel: 'Website'
    });
    assert.ok(r.ok, r.error);
    eq(r.order.paymentStatus, 'paid');
    assert.ok(s2.payments.some(p => p.orderId === r.order.id && p.method === 'Prepaid' && p.status === 'paid'));
    assert.ok(Core.transitionOrder(s2, r.order.id, 'cancel').ok);
    eq(r.order.paymentStatus, 'refund_pending');
    eq(s2.payments.filter(p => p.orderId === r.order.id && p.status === 'refund_pending').length, 1);
  });

  check('zero-stock size: order can be created but confirm fails, no reservation', () => {
    const zero = products.find(p => p.sizes.some(s => s.stock === 0));
    assert.ok(zero, 'catalogue should contain a zero-stock size');
    const zeroSize = zero.sizes.find(s => s.stock === 0).size;
    eq(Core.balances(s2, zero.id, zeroSize).available, 0);
    const r = Core.createOrder(s2, {
      customerId: 'C1', items: [{ productId: zero.id, size: zeroSize, qty: 1 }],
      paymentMethod: 'COD', channel: 'Website'
    });
    assert.ok(r.ok, r.error);
    const ledgerLen = s2.ledger.length;
    const c = Core.transitionOrder(s2, r.order.id, 'confirm');
    eq(c.ok, false);
    eq(r.order.status, 'new');
    eq(s2.ledger.length, ledgerLen);
  });

  check('validation: bad customer/product/size/qty/method rejected, nothing created', () => {
    const n = s2.orders.length;
    const good = stockedSize(s2, 1);
    eq(Core.createOrder(s2, { customerId: 'NOPE', items: [{ productId: good.product.id, size: good.size, qty: 1 }], paymentMethod: 'COD' }).ok, false);
    eq(Core.createOrder(s2, { customerId: 'C1', items: [{ productId: 'NOPE', size: good.size, qty: 1 }], paymentMethod: 'COD' }).ok, false);
    eq(Core.createOrder(s2, { customerId: 'C1', items: [{ productId: good.product.id, size: 'NOPE', qty: 1 }], paymentMethod: 'COD' }).ok, false);
    eq(Core.createOrder(s2, { customerId: 'C1', items: [{ productId: good.product.id, size: good.size, qty: 0 }], paymentMethod: 'COD' }).ok, false);
    eq(Core.createOrder(s2, { customerId: 'C1', items: [], paymentMethod: 'COD' }).ok, false);
    eq(Core.createOrder(s2, { customerId: 'C1', items: [{ productId: good.product.id, size: good.size, qty: 1 }], paymentMethod: 'Card' }).ok, false);
    eq(s2.orders.length, n);
    eq(Core.transitionOrder(s2, 'VN-9999', 'confirm').ok, false);
    eq(Core.transitionOrder(s2, order.id, 'explode').ok, false);
  });

  /* ---------- returns ---------- */
  const s3 = Core.seedState(products);
  check('return: within 7 days, approve restock + store credit exactly once', () => {
    const delivered = s3.orders.find(o => o.status === 'delivered' &&
      !s3.returns.some(r => r.orderId === o.id));
    assert.ok(delivered);
    const item = delivered.items[0];
    const before = Core.balances(s3, item.productId, item.size);
    const r = Core.createReturn(s3, delivered.id);
    assert.ok(r.ok, r.error);
    const ret = r['return'];
    eq(ret.status, 'pending_inspection');
    eq(ret.requestedAt, s3.today);
    // Duplicate open return for the same order is rejected.
    eq(Core.createReturn(s3, delivered.id).ok, false);

    const creditsBefore = s3.credits.length;
    const insp = Core.inspectReturn(s3, ret.id, 'approve', 'restock');
    assert.ok(insp.ok, insp.error);
    eq(ret.status, 'approved');
    eq(ret.disposition, 'restock');
    const after = Core.balances(s3, item.productId, item.size);
    eq(after.onHand, before.onHand + item.qty);
    eq(s3.credits.length, creditsBefore + 1);
    eq(insp.credit.amount, ret.items.reduce((n, i) => n + i.qty * i.unitPrice, 0));
    eq(insp.credit.status, 'issued');
    eq(insp.credit.customerId, delivered.customerId);

    // Duplicate inspection: no double credit, no double restock.
    const ledgerLen = s3.ledger.length;
    eq(Core.inspectReturn(s3, ret.id, 'approve', 'restock').ok, false);
    eq(s3.credits.length, creditsBefore + 1);
    eq(s3.ledger.length, ledgerLen);
  });

  check('return: approve with quarantine adds return_quarantine only (sold item: onHand/available unchanged)', () => {
    const delivered = s3.orders.find(o => o.status === 'delivered' &&
      !s3.returns.some(r => r.orderId === o.id));
    assert.ok(delivered);
    const item = delivered.items[0];
    const before = Core.balances(s3, item.productId, item.size);
    const r = Core.createReturn(s3, delivered.id);
    assert.ok(r.ok, r.error);
    assert.ok(Core.inspectReturn(s3, r['return'].id, 'approve', 'quarantine').ok);
    const after = Core.balances(s3, item.productId, item.size);
    eq(after.quarantine, before.quarantine + item.qty);
    eq(after.onHand, before.onHand); // return_quarantine: +quarantine only
    eq(after.available, before.available);
    assert.ok(s3.ledger.some(e => e.type === 'return_quarantine' &&
      e.ref === r['return'].id && e.qty === item.qty));
  });

  check('return: reject issues no credit and no ledger entry', () => {
    const delivered = s3.orders.find(o => o.status === 'delivered' &&
      !s3.returns.some(r => r.orderId === o.id));
    assert.ok(delivered);
    const r = Core.createReturn(s3, delivered.id);
    assert.ok(r.ok, r.error);
    const creditsBefore = s3.credits.length, ledgerLen = s3.ledger.length;
    assert.ok(Core.inspectReturn(s3, r['return'].id, 'reject').ok);
    eq(r['return'].status, 'rejected');
    eq(s3.credits.length, creditsBefore);
    eq(s3.ledger.length, ledgerLen);
  });

  check('return: after 7 days rejected; non-delivered order rejected', () => {
    // Fresh state: in s3 the only return-free delivered order left is the
    // uncollected COD one, which the COD guard (correctly) rejects first.
    const s3b = Core.seedState(products);
    const delivered = s3b.orders.find(o => o.status === 'delivered' &&
      (o.paymentStatus === 'paid' || o.paymentStatus === 'collected') &&
      !s3b.returns.some(r => r.orderId === o.id));
    assert.ok(delivered);
    delivered.deliveredAt = '2026-11-20'; // 18 days before today
    const r = Core.createReturn(s3b, delivered.id);
    eq(r.ok, false);
    assert.ok(/window/i.test(r.error));
    const notDelivered = s3b.orders.find(o => o.status === 'new');
    eq(Core.createReturn(s3b, notDelivered.id).ok, false);
  });

  /* ---------- stock adjustments, price, visibility ---------- */
  check('adjustStock: receiving/damage/quarantine/release_quarantine + guards', () => {
    const p = stockedSize(s3, 10);
    const b0 = Core.balances(s3, p.product.id, p.size);
    assert.ok(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'receiving', qty: 5, note: 'test' }).ok);
    eq(Core.balances(s3, p.product.id, p.size).onHand, b0.onHand + 5);
    assert.ok(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'damage', qty: 2 }).ok);
    eq(Core.balances(s3, p.product.id, p.size).onHand, b0.onHand + 3);
    assert.ok(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'quarantine', qty: 3 }).ok);
    let b = Core.balances(s3, p.product.id, p.size);
    eq(b.quarantine, b0.quarantine + 3);
    eq(b.onHand, b0.onHand);
    assert.ok(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'release_quarantine', qty: 3 }).ok);
    b = Core.balances(s3, p.product.id, p.size);
    eq(b.quarantine, b0.quarantine);
    eq(b.onHand, b0.onHand + 3);
    // Guards: over-drain, over-release, bad type, bad qty — no side effects.
    const ledgerLen = s3.ledger.length;
    eq(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'adjustment_out', qty: 999999 }).ok, false);
    eq(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'release_quarantine', qty: 999999 }).ok, false);
    eq(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'sale', qty: 1 }).ok, false);
    eq(Core.adjustStock(s3, { productId: p.product.id, size: p.size, type: 'receiving', qty: 0 }).ok, false);
    eq(s3.ledger.length, ledgerLen);
  });

  check('editPrice + toggleVisibility (new orders use edited price)', () => {
    const p = stockedSize(s3, 2);
    eq(Core.editPrice(s3, p.product.id, 0).ok, false);
    eq(Core.editPrice(s3, p.product.id, -5).ok, false);
    const sizeBefore = p.product.sizes.find(x => x.size === p.size).price;
    const baseBefore = p.product.price;
    assert.ok(Core.editPrice(s3, p.product.id, 1234).ok);
    eq(p.product.price, 1234);
    const expectedSizePrice = Math.max(1, sizeBefore + (1234 - baseBefore));
    const r = Core.createOrder(s3, {
      customerId: 'C1', items: [{ productId: p.product.id, size: p.size, qty: 1 }],
      paymentMethod: 'COD', channel: 'Website'
    });
    assert.ok(r.ok, r.error);
    eq(r.order.total, expectedSizePrice);

    eq(p.product.visible, true);
    assert.ok(Core.toggleVisibility(s3, p.product.id).ok);
    eq(p.product.visible, false);
    assert.ok(Core.toggleVisibility(s3, p.product.id).ok);
    eq(p.product.visible, true);
    eq(Core.toggleVisibility(s3, 'NOPE').ok, false);
  });

  check('productStock totals equal sum of per-size balances', () => {
    const p = s3.products.find(x => x.sizes.length >= 3);
    const totals = Core.productStock(s3, p.id);
    const manual = { onHand: 0, reserved: 0, quarantine: 0, available: 0 };
    for (const s of p.sizes) {
      const b = Core.balances(s3, p.id, s.size);
      manual.onHand += b.onHand; manual.reserved += b.reserved;
      manual.quarantine += b.quarantine; manual.available += b.available;
    }
    assert.deepStrictEqual(totals, manual);
  });

  /* ---------- expenses / tasks / chats ---------- */
  check('expenses, tasks, chats mutators + audit trail', () => {
    const auditLen = s3.audit.length;
    const e = Core.addExpense(s3, { label: 'Test courier', amount: 200, category: 'Courier' });
    assert.ok(e.ok && e.expense.amount === 200);
    eq(Core.addExpense(s3, { label: '', amount: 10 }).ok, false);
    eq(Core.addExpense(s3, { label: 'x', amount: 0 }).ok, false);

    const t = Core.addTask(s3, { title: 'Test task', due: '2026-12-10' });
    assert.ok(t.ok && t.task.done === false);
    assert.ok(Core.toggleTask(s3, t.task.id).ok);
    eq(t.task.done, true);
    assert.ok(Core.toggleTask(s3, t.task.id).ok);
    eq(t.task.done, false);
    eq(Core.toggleTask(s3, 'NOPE').ok, false);

    const chat = s3.chats.find(c => c.unread > 0);
    const msgs = chat.messages.length;
    assert.ok(Core.replyChat(s3, chat.id, 'Hello, we are happy to help.').ok);
    eq(chat.messages.length, msgs + 1);
    eq(chat.messages[chat.messages.length - 1].from, 'staff');
    eq(chat.unread, 0);
    eq(Core.replyChat(s3, chat.id, '   ').ok, false);

    const chat2 = s3.chats.find(c => !c.takeover);
    assert.ok(Core.takeoverChat(s3, chat2.id).ok);
    eq(chat2.takeover, true);
    const chat3 = s3.chats.find(c => c.unread > 0);
    if (chat3) {
      assert.ok(Core.markChatRead(s3, chat3.id).ok);
      eq(chat3.unread, 0);
    }
    assert.ok(s3.audit.length > auditLen, 'mutators must append audit entries');
  });

  /* ---------- action counts reconcile ---------- */
  check('actionCounts reconcile with manual recount from records', () => {
    const st = Core.seedState(products);
    const counts = Core.actionCounts(st);
    const manual = {
      toPack: st.orders.filter(o => o.status === 'confirmed').length,
      newOrders: st.orders.filter(o => o.status === 'new').length,
      paymentExceptions: st.orders.filter(o => o.status !== 'cancelled' &&
        (o.paymentStatus === 'failed' || o.paymentStatus === 'pending' ||
         (o.paymentMethod === 'COD' && o.status === 'delivered' && o.paymentStatus !== 'collected'))).length,
      returnsPending: st.returns.filter(r => r.status === 'pending_inspection').length,
      overdueReturns: st.returns.filter(r => r.status === 'pending_inspection' &&
        (Date.parse(st.today) - Date.parse(r.requestedAt)) / 86400000 > 2).length,
      unreadChats: st.chats.reduce((n, c) => n + c.unread, 0),
      lowStock: st.products.filter(p =>
        p.sizes.some(s => Core.balances(st, p.id, s.size).available <= 2)).length
    };
    manual.pendingApprovals = manual.returnsPending + manual.paymentExceptions;
    assert.deepStrictEqual(counts, manual);
    assert.ok(counts.overdueReturns >= 1 && counts.paymentExceptions >= 1 && counts.lowStock >= 1);
  });

  /* ---------- finance triple-check ---------- */
  check('financeSummary triple-check: recomputed from payments/expenses/credits/orders', () => {
    const st = Core.seedState(products);
    const f = Core.financeSummary(st);
    const gateway = st.payments.filter(p => p.method === 'Prepaid' && p.status === 'paid')
      .reduce((n, p) => n + p.amount, 0);
    const cod = st.payments.filter(p => p.method === 'COD' && p.status === 'collected')
      .reduce((n, p) => n + p.amount, 0);
    const refunds = st.payments.filter(p => p.status === 'refund_pending')
      .reduce((n, p) => n + p.amount, 0);
    const credit = st.credits.filter(c => c.status === 'issued')
      .reduce((n, c) => n + c.amount, 0);
    const expenses = st.expenses.reduce((n, e) => n + e.amount, 0);
    const codPending = st.orders.filter(o => o.paymentMethod === 'COD' &&
      o.paymentStatus !== 'collected' && (o.status === 'shipped' || o.status === 'delivered'))
      .reduce((n, o) => n + o.total, 0);

    eq(f.gatewayCollected, gateway);
    eq(f.codCollected, cod);
    eq(f.refundsPending, refunds);
    eq(f.storeCreditIssued, credit);
    eq(f.expensesTotal, expenses);
    eq(f.codPendingCourier, codPending);
    eq(f.collectedTotal, gateway + cod);
    eq(f.contribution, gateway + cod - expenses - refunds - credit); // store credit = liability
    assert.ok(f.gatewayCollected > 0 && f.codCollected > 0 && f.refundsPending > 0);
    assert.deepStrictEqual(f.missingCosts, ['Product cost', 'Ad spend']);
    eq(f.complete, false);

    // Recording the missing cost categories completes the picture.
    assert.ok(Core.addExpense(st, { label: 'Stock purchase', amount: 5000, category: 'Product cost' }).ok);
    assert.ok(Core.addExpense(st, { label: 'Meta ads', amount: 1000, category: 'Ad spend' }).ok);
    const f2 = Core.financeSummary(st);
    assert.deepStrictEqual(f2.missingCosts, []);
    eq(f2.complete, true);
    eq(f2.expensesTotal, expenses + 6000);
    eq(f2.contribution, f.contribution - 6000);
  });


  /* ---------- checker VETO fix round ---------- */
  check('prepaid failed/pending: confirm blocked, VN-1018 stays payment exception in new, no side effects', () => {
    const st = Core.seedState(products);
    const ex = st.orders.find(o => o.id === 'VN-1018');
    assert.ok(ex && ex.status === 'new' && ex.paymentMethod === 'Prepaid' && ex.paymentStatus === 'failed');
    const ledgerLen = st.ledger.length, auditLen = st.audit.length, payLen = st.payments.length;
    const r = Core.transitionOrder(st, 'VN-1018', 'confirm');
    eq(r.ok, false);
    assert.ok(/not paid/i.test(r.error));
    eq(ex.status, 'new');
    eq(st.ledger.length, ledgerLen); eq(st.audit.length, auditLen); eq(st.payments.length, payLen);

    const pick2 = stockedSize(st, 3);
    const created = Core.createOrder(st, {
      customerId: 'C1', items: [{ productId: pick2.product.id, size: pick2.size, qty: 1 }],
      paymentMethod: 'Prepaid', channel: 'Website'
    });
    assert.ok(created.ok, created.error);
    created.order.paymentStatus = 'pending';
    eq(Core.transitionOrder(st, created.order.id, 'confirm').ok, false);
    eq(created.order.status, 'new');
  });

  check('prepaid unpaid: pack/ship/deliver also guarded (defense in depth)', () => {
    const st = Core.seedState(products);
    const pick2 = stockedSize(st, 3);
    const created = Core.createOrder(st, {
      customerId: 'C1', items: [{ productId: pick2.product.id, size: pick2.size, qty: 1 }],
      paymentMethod: 'Prepaid', channel: 'Website'
    });
    assert.ok(created.ok, created.error);
    const o = created.order;
    assert.ok(Core.transitionOrder(st, o.id, 'confirm').ok);
    o.paymentStatus = 'failed';
    eq(Core.transitionOrder(st, o.id, 'pack').ok, false); eq(o.status, 'confirmed');
    o.paymentStatus = 'paid';
    assert.ok(Core.transitionOrder(st, o.id, 'pack').ok);
    o.paymentStatus = 'pending';
    const ledgerLen = st.ledger.length;
    eq(Core.transitionOrder(st, o.id, 'ship').ok, false); eq(o.status, 'packed');
    eq(st.ledger.length, ledgerLen);
    o.paymentStatus = 'paid';
    assert.ok(Core.transitionOrder(st, o.id, 'ship').ok);
    o.paymentStatus = 'failed';
    eq(Core.transitionOrder(st, o.id, 'deliver').ok, false); eq(o.status, 'shipped');
    o.paymentStatus = 'paid';
    assert.ok(Core.transitionOrder(st, o.id, 'deliver').ok);
  });

  check('COD double benefit: return needs collected COD; collect blocked after approved return', () => {
    const st = Core.seedState(products);
    const uncollected = st.orders.find(o => o.id === 'VN-1005');
    assert.ok(uncollected && uncollected.status === 'delivered' &&
      uncollected.paymentMethod === 'COD' && uncollected.paymentStatus !== 'collected');
    const returnsBefore = st.returns.length;
    const blocked = Core.createReturn(st, uncollected.id);
    eq(blocked.ok, false);
    assert.ok(/collected/i.test(blocked.error));
    eq(st.returns.length, returnsBefore);

    assert.ok(Core.transitionOrder(st, uncollected.id, 'collect_cod').ok);
    const ret = Core.createReturn(st, uncollected.id);
    assert.ok(ret.ok, ret.error);
    assert.ok(Core.inspectReturn(st, ret['return'].id, 'approve', 'restock').ok);
    // Simulate a pre-guard/legacy state where collection was not recorded:
    // the approved-return guard must still stop a second benefit.
    uncollected.paymentStatus = 'pending_cod';
    const payLen = st.payments.length;
    const collect = Core.transitionOrder(st, uncollected.id, 'collect_cod');
    eq(collect.ok, false);
    assert.ok(/approved return/i.test(collect.error));
    eq(st.payments.length, payLen);
    eq(uncollected.paymentStatus, 'pending_cod');
  });

  check('hidden product cannot be ordered in core', () => {
    const st = Core.seedState(products);
    const pick2 = stockedSize(st, 2);
    assert.ok(Core.toggleVisibility(st, pick2.product.id).ok);
    eq(pick2.product.visible, false);
    const n = st.orders.length;
    const r = Core.createOrder(st, {
      customerId: 'C1', items: [{ productId: pick2.product.id, size: pick2.size, qty: 1 }],
      paymentMethod: 'COD', channel: 'Website'
    });
    eq(r.ok, false);
    assert.ok(/hidden/i.test(r.error));
    eq(st.orders.length, n);
  });

  check('editPrice preserves size differentials and floors size price at 1', () => {
    const st = Core.seedState(products);
    const prod = st.products.find(x => new Set(x.sizes.map(z => z.price)).size > 1);
    assert.ok(prod, 'catalogue should have a product with size price differentials');
    const before = prod.sizes.map(z => z.price);
    const base = prod.price;
    assert.ok(Core.editPrice(st, prod.id, base + 100).ok);
    prod.sizes.forEach((z, i) => eq(z.price, before[i] + 100));
    const diffs = prod.sizes.map(z => z.price - prod.price);
    before.forEach((price, i) => eq(diffs[i], price - base));
    assert.ok(Core.editPrice(st, prod.id, 1).ok);
    assert.ok(prod.sizes.every(z => z.price >= 1));
  });

  check('exchangeDays 0 is respected (not silently 7)', () => {
    const st = Core.seedState(products);
    st.settings.exchangeDays = 0;
    const delivered = st.orders.find(o => o.status === 'delivered' &&
      o.paymentStatus === 'paid' && !st.returns.some(r => r.orderId === o.id));
    assert.ok(delivered);
    delivered.deliveredAt = '2026-12-07'; // 1 day ago: inside 7, outside 0
    eq(Core.createReturn(st, delivered.id).ok, false);
    delivered.deliveredAt = st.today; // same day: inside a 0-day window
    assert.ok(Core.createReturn(st, delivered.id).ok);
  });

  check('seed demo chats are professional English', () => {
    const st = Core.seedState(products);
    const texts = st.chats.flatMap(c => c.messages.map(m => m.text));
    assert.ok(texts.length > 0 && texts.every(t => /\(demo\)/.test(t)));
    assert.ok(!texts.some(t => /\b(kab|hai|karna|milega|chahiye|aayega|dijiye|ho gaya|namaste)\b/i.test(t)),
      'Hinglish left in seed chats: ' + texts.join(' | '));
  });

  check('admin.js UI fixes (static regression checks)', () => {
    const ui = fs.readFileSync(path.join(__dirname, 'admin.js'), 'utf8');
    // Integrations catalogue card: Discovered (stage index 0), honest status text kept.
    assert.ok(/Catalogue data sync \/ fetch', stage: 0, status: 'Demo local fetch only'/.test(ui));
    // Inbox: exact from-value match; 'customer' must not match via 'us'.
    assert.ok(ui.includes("['staff', 'agent', 'admin', 'store', 'human', 'ai', 'support'].indexOf(norm(m.from))"));
    assert.ok(!ui.includes('|us|support'));
    // Create-order select excludes hidden; size options show size price.
    assert.ok(ui.includes('arr(state.products).filter(isVisible).map'));
    assert.ok(/fillOrderSizes[\s\S]*?money\(price\)/.test(ui));
    // Honest hide wording + base price label.
    assert.ok(ui.includes('live static storefront does not sync'));
    assert.ok(ui.includes('live static storefront sync needs a canonical backend'));
    assert.ok(ui.includes('Base price (₹)'));
    // Low stock per-size label + logic.
    assert.ok(ui.includes('a size at 2 or less'));
    assert.ok(ui.includes('sizeBalances(p, size).available <= 2'));
    // Customer total spent: paid/collected only.
    assert.ok(ui.includes("ps === 'paid' || ps === 'collected'"));
    // validState requires every state array + settings object.
    for (const key of ['products', 'orders', 'customers', 'ledger', 'chats', 'payments',
      'returns', 'credits', 'expenses', 'tasks', 'audit']) {
      assert.ok(ui.includes("'" + key + "'"), 'validState missing ' + key);
    }
    assert.ok(ui.includes("typeof s.settings === 'object'"));
    // Sign-in lands on Action Centre; exchangeDays 0 rendered as 0.
    assert.ok(/function showApp\(name\) \{\s*ui\.module = 'action';/.test(ui));
    assert.ok(ui.includes('s.exchangeDays != null ? s.exchangeDays : 7'));
  });

  /* ---------- search ---------- */
  check('searchAll matches orders/products/customers by id, slug, name, phone', () => {
    const st = Core.seedState(products);
    const byOrder = Core.searchAll(st, st.orders[0].id);
    assert.ok(byOrder.orders.some(o => o.id === st.orders[0].id));

    const slugPart = st.products[10].slug.slice(0, 5);
    const bySlug = Core.searchAll(st, slugPart);
    assert.ok(bySlug.products.some(p => p.id === st.products[10].id));

    const byPhone = Core.searchAll(st, st.customers[0].phone.slice(-4));
    assert.ok(byPhone.customers.some(c => c.id === st.customers[0].id));

    const byName = Core.searchAll(st, st.customers[1].name.split(' ')[0]);
    assert.ok(byName.customers.some(c => c.id === st.customers[1].id));

    assert.deepStrictEqual(Core.searchAll(st, '   '), { orders: [], products: [], customers: [] });
    assert.deepStrictEqual(Core.searchAll(st, 'zzzz-no-match-zzzz'),
      { orders: [], products: [], customers: [] });
  });

  console.log('\nAll ' + passed + ' checks passed.');
}

try {
  main();
} catch (err) {
  console.error('\nFAIL after ' + passed + ' passed check(s):');
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
}
