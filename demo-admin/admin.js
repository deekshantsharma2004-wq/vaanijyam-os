'use strict';
/* Vaanijyam Admin OS. All business logic lives in core.js (window.AdminCore). */
(function () {
  var LS_KEY = 'vaanijyam_admin_os_v4';
  var BUILD_MODE = 'demo'; /* deploy guard: see verify_builds.mjs */
  var TOKEN_KEY = BUILD_MODE === 'demo' ? 'vaanijyam_demo_token' : 'vaanijyam_admin_token';
  var USER_KEY = BUILD_MODE === 'demo' ? 'vaanijyam_demo_user' : 'vaanijyam_admin_user';
  var OLD_SIGNIN_KEY = 'vaanijyam_admin_os_signed_in';
  var API_BASE = ''; /* DEMO: no backend, no prod connection */
  var Core = window.AdminCore || null;

  var state = null;
  var stateVersion = 0;
  var catalogue = [];
  var authToken = null;
  var currentUser = null;
  var PAGE_SIZE = 25;
  var stateNotice = null;
  var ui = {
    module: 'action',
    orderFilter: 'all',
    expandedOrder: null,
    invSearch: '', invLowOnly: false, invConfirmOnly: false, expandedInv: null, invPage: 1,
    prodSearch: '', prodPage: 1,
    returnFilter: 'all',
    selectedCustomer: null,
    selectedChat: null, inboxShowPane: false,
    intelDays: 28, leadFilter: 'all', postFilter: 'all',
    segmentFilter: 'all', issueFilter: 'open', campaignSegment: 'repeat',
    shipTab: 'to-pack', previewRole: null, signedInName: '',
    auditArea: 'all', auditActor: 'all', auditQ: '', auditPage: 1,
    inboxFilter: 'all', taskFilter: 'all', purchaseFilter: 'all', reviewFilter: 'all', highlightId: null, highlightSelector: null, listPage: {},
    importPreview: null, importState: null, acShowAll: false, openCreateOrder: false,
    opsPrintMode: null, opsPrintIds: []
  };

  /* [key, label, group, iconId] */
  var MODULES = [
    ['overview', 'Overview', 'Today', 'i-home', 'Home'],
    ['action', 'Today', 'Today', 'i-action', 'Today'],
    ['copilot', 'AI Copilot', 'Today', 'i-copilot', 'Copilot'],
    ['tasks', 'Tasks', 'Today', 'i-tasks', 'Tasks'],
    ['orders', 'Orders', 'Sell', 'i-orders', 'Orders'],
    ['shipping', 'Shipping', 'Sell', 'i-shipping', 'Ship'],
    ['returns', 'Returns & Exchange', 'Sell', 'i-returns', 'Returns'],
    ['leads', 'Leads', 'Sell', 'i-leads', 'Leads'],
    ['inbox', 'Inbox', 'Sell', 'i-inbox', 'Inbox'],
    ['support', 'Support', 'Sell', 'i-support', 'Support'],
    ['customers', 'Customers', 'Customers', 'i-customers', 'Customer'],
    ['reviews', 'Reviews & Feedback', 'Customers', 'i-reviews', 'Reviews'],
    ['outreach', 'Outreach', 'Customers', 'i-outreach', 'Reach'],
    ['intelligence', 'Intelligence', 'Grow', 'i-intelligence', 'Intel'],
    ['socials', 'Socials', 'Grow', 'i-socials', 'Socials'],
    ['sitecontent', 'Site Content', 'Grow', 'i-content', 'Content'],
    ['automations', 'Automations', 'Grow', 'i-automations', 'Auto'],
    ['inventory', 'Inventory', 'Stock & Catalogue', 'i-inventory', 'Stock'],
    ['products', 'Products', 'Stock & Catalogue', 'i-products', 'Products'],
    ['purchases', 'Purchases', 'Stock & Catalogue', 'i-purchases', 'Purchase'],
    ['finance', 'Finance', 'Money', 'i-finance', 'Finance'],
    ['integrations', 'Integrations', 'System', 'i-integrations', 'Links'],
    ['staff', 'Staff & Roles', 'System', 'i-staff', 'Staff'],
    ['auditlog', 'Audit Log', 'System', 'i-audit', 'Audit'],
    ['backup', 'Data & Backup', 'System', 'i-backup', 'Backup'],
    ['health', 'Site Health', 'System', 'i-health', 'Health'],
    ['settings', 'Settings', 'System', 'i-settings', 'Settings']
  ];
  function moduleLabel(key) {
    if (key === 'notifications') return 'Notification Centre';
    var m = MODULES.filter(function (x) { return x[0] === key; })[0];
    return m ? m[1] : key;
  }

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
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  /* One formula everywhere: balance to collect on delivery =
     total - store credit applied - advance already received. */
  function dueOnDelivery(o) {
    return Core && Core.codBalanceDue ? Core.codBalanceDue(o)
      : Math.max(0, num(o && o.total) - num(o && o.creditApplied) - num(o && o.advancePaid));
  }
  /* Display breakup: advance is separate money, never folded into
     the delivery amount. Collect on delivery = total - credit -
     FULL advance due; advance still to come sits beside it. */
  function advanceStill(o) {
    if (!o || o.advanceStatus !== 'pending') return 0;
    var need = Math.min(num(o.advanceDue),
      Math.max(0, num(o.total) - num(o.creditApplied)));
    return Math.max(0, need - num(o.advancePaid));
  }
  function collectOnDelivery(o) {
    var room = Math.max(0, num(o && o.total) - num(o && o.creditApplied));
    var adv = (o && o.advanceStatus)
      ? Math.max(Math.min(num(o.advanceDue), room),
          Math.min(num(o.advancePaid), room))
      : num(o && o.advancePaid);
    return Math.max(0, room - adv);
  }
  function collectBreakupText(o) {
    var still = advanceStill(o);
    return 'To collect on delivery ' + money(collectOnDelivery(o)) +
      (still > 0 ? ' + advance ' + money(still) + ' still to come' : '');
  }
  function advanceStillText(o) {
    var still = advanceStill(o);
    if (still <= 0) return '';
    return money(still) + ' still to come' +
      (num(o.advancePaid) > 0
        ? ' (' + money(o.advancePaid) + ' received of ' +
          money(o.advanceDue) + ')' : '');
  }
  function fmtDateIndia(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').slice(0, 10));
    return m ? m[3] + '/' + m[2] + '/' + m[1] : fmtDate(v);
  }
  /* Inline confirm sheet (replaces prompt() for money actions):
     amount is pre-filled with the correct due, owner confirms. */
  function confirmSheet(opts) {
    closeConfirmSheet();
    var fieldsHtml = '';
    if (Array.isArray(opts.fields)) {
      fieldsHtml = opts.fields.map(function (f) {
        if (f.type === 'select') {
          return '<label>' + esc(f.label) + '<select name="' + esc(f.name) + '">' +
            (f.options || []).map(function (o) {
              return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>';
            }).join('') + '</select></label>';
        }
        return '<label>' + esc(f.label) + '<input name="' + esc(f.name) +
          '" type="' + esc(f.type || 'text') + '" value="' + esc(f.value == null ? '' : f.value) + '"' +
          (f.min != null ? ' min="' + f.min + '"' : '') +
          (f.max != null ? ' max="' + f.max + '"' : '') +
          (f.type === 'number' ? ' step="1" inputmode="numeric"' : '') +
          (f.required ? ' required' : '') + '></label>';
      }).join('');
    } else {
      fieldsHtml = opts.fields || '';
    }
    var wrap = document.createElement('div');
    wrap.id = 'confirm-sheet-wrap';
    wrap.className = 'confirm-scrim';
    wrap.innerHTML =
      '<div class="confirm-sheet" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
      '<h2>' + esc(opts.title) + '</h2>' +
      (opts.body ? '<p>' + esc(opts.body) + '</p>' : '') +
      '<form id="confirm-sheet-form">' + fieldsHtml +
      '<div class="confirm-actions"><button type="button" class="btn btn-ghost" data-confirm-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' +
      esc(opts.confirmText || opts.confirmLabel || 'Confirm') + '</button></div></form></div>';
    document.body.appendChild(wrap);
    var form = wrap.querySelector('#confirm-sheet-form');
    var first = form.querySelector('input, select, textarea');
    if (first) { first.focus(); if (first.select) first.select(); }
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap || ev.target.hasAttribute('data-confirm-cancel')) closeConfirmSheet();
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.name) data[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      });
      closeConfirmSheet();
      if (opts.onConfirm) opts.onConfirm(data);
    });
  }
  function closeConfirmSheet() {
    var w = $('confirm-sheet-wrap');
    if (w) w.remove();
  }
  var STATUS_WORDS = {
    pending_cod: 'To collect on delivery', refund_pending: 'Refund to pay',
    pending_inspection: 'Waiting to check', in_transit: 'On the way',
    'in-transit': 'On the way', out_for_delivery: 'Out for delivery',
    'out-for-delivery': 'Out for delivery', rto_initiated: 'Returning to us',
    'rto-initiated': 'Returning to us', rto_received: 'Returned to us',
    'rto-received': 'Returned to us', ndr: 'Delivery failed',
    dispatched_demo: 'Dispatched', 'dispatched-demo': 'Dispatched',
    to_pack: 'To pack', 'to-pack': 'To pack', not_applicable: '—',
    'not-applicable': '—', legacy_na: '—', follow_up: 'Follow up',
    'follow-up': 'Follow up', in_review: 'In review', 'in-review': 'In review',
    published_demo: 'Published', 'published-demo': 'Published'
  };
  function label(v) {
    if (v != null && STATUS_WORDS[String(v)]) return STATUS_WORDS[String(v)];
    return String(v == null ? '—' : v).replace(/-dem[o]$/i, '').replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); })
      .replace(/\bCod\b/g, 'COD').replace(/\bWhatsapp\b/g, 'WhatsApp');
  }
  function norm(v) { return String(v == null ? '' : v).toLowerCase().replace(/[\s-]+/g, '_'); }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(v) {
    if (!v) return '—';
    var str = String(v);
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.slice(0, 10));
    if (m && str.length === 10) {
      // Date-only: render as a date, no fake time, no timezone day-shift.
      return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
    }
    var d = new Date(v);
    if (isNaN(d.getTime())) return esc(v);
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function shortDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').slice(0, 10));
    return m ? Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] : String(v || '');
  }
  function compactMoney(v) {
    try {
      return '₹' + new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(v);
    } catch (e) { return money(v); }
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
    return img ? 'https://vaanijyam.pages.dev/' + String(img).replace(/^\.?\//, '') : null;
  }
  function isVisible(p) { return p && p.visible !== false && p.hidden !== true && norm(p.visibility) !== 'hidden'; }
  /* Display name only — catalogue data keeps its raw category value. */
  function displayCategory(cat) {
    return cat === 'Tyohaar-Festive wear' ? 'Tyohaar \u2014 Festive Wear' : (cat || '\u2014');
  }
  /* Computed catalogue/listing counts (D4): listed = visible with a photo,
     which is what the storefront shows; the rest await photos. */
  function catalogueCounts(products) {
    var visible = products.filter(isVisible);
    var listed = visible.filter(function (p) { return !!productImage(p); }).length;
    return { catalogue: products.length, visible: visible.length, listed: listed,
      awaitingPhotos: visible.length - listed, hidden: products.length - visible.length };
  }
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
  function stockFlaggedIds() {
    var map = {};
    try {
      (Core.stockAnomalies(state) || []).forEach(function (a) { map[a.productId] = a; });
    } catch (e) { /* no flags */ }
    return map;
  }
  function badge(text, kind) { return '<span class="badge' + (kind ? ' badge-' + kind : '') + '">' + esc(text) + '</span>'; }
  /* Internal record only (H-fixround, founder order 2026-12-10):
     seeded records carry demo:true in core and hasDemoRecords stays
     truthful for reset/purge logic, but no workspace label is
     rendered on screen in either build. Not-connected facts stay in
     Integrations/notes; no false connected claim is made. */
  var IS_REVIEW_BUILD = BUILD_MODE === 'demo';
  function demoBadge(record) {
    /* H-fixround (founder order): no workspace label on screen in
       either build. Record flags stay in the data (internal record). */
    return '';
  }
  var SAMPLE_COLLECTIONS = ['orders', 'customers', 'chats', 'payments', 'returns',
    'credits', 'expenses', 'tasks', 'audit', 'events', 'leads', 'contentPosts',
    'customerNotes', 'automations', 'automationRuns', 'reviews', 'feedback',
    'campaigns', 'issues', 'messageTemplates', 'flows', 'waitlist', 'staff',
    'shipments', 'sitePages', 'siteBanners', 'vendors', 'purchaseOrders', 'backupLog', 'dayCloses'];
  function sampleSuffix(record) {
    return '';
  }
  function sampleBadgeInline(flag) {
    return '';
  }
  function hasDemoRecords(keys) {
    if (!state) return false;
    if ((keys || SAMPLE_COLLECTIONS)
      .some(function (k) { return arr(state[k]).some(function (r) { return r && r.demo; }); })) return true;
    if (keys) return false;
    /* Legacy seeded sample vendors/POs may lack the sample flag (core
       purge identifies them by seed id + sample markers). */
    var legacyVendor = arr(state.vendors).some(function (v) {
      return ['VENDOR-101', 'VENDOR-102', 'VENDOR-103'].indexOf(v.id) !== -1 &&
        /^(Sample Vendor [ABC] \(demo\)|Jaipur Textile Supplier|Jaipur Garment Supplier|Delhi Fabric Supplier)$/.test(String(v.name || ''));
    });
    return legacyVendor || arr(state.purchaseOrders).some(function (po) {
      return ['PO-101', 'PO-102', 'PO-103', 'PO-104'].indexOf(po.id) !== -1 &&
        Array.isArray(po.lines) && po.lines.length &&
        po.lines.every(function (l) { return l && l.sampleCost === true; });
    });
  }
  /* Aggregate labelling: core totals are NOT recomputed (reconciliation
     stays intact); when samples are present the headline says so. */
  function sampleMixNote(keys) {
    return '';
  }
  /* Login-removal guard: mode, API base and CSP must agree, or the app
     refuses to start. A production file with an empty API base can
     never fall through to relative /api fetches or a no-login demo;
     a demo file pointing at a real API is likewise refused. */
  function buildGuardError() {
    var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    var csp = meta ? (meta.getAttribute('content') || '') : '';
    var connect = (/connect-src([^;]*)/.exec(csp) || [])[1] || '';
    if (BUILD_MODE === 'demo') {
      if (API_BASE) return 'Build guard: the API base must be empty in this build. This file was not started.';
      if (/https?:/.test(connect)) return 'Build guard: CSP connect-src must be self only in this build. This file was not started.';
      return '';
    }
    if (BUILD_MODE !== 'production') return 'Build guard: unknown build mode. This file was not started.';
    if (!/^https:\/\//.test(API_BASE)) return 'Production build guard: API base is missing, so sign-in cannot be verified. This file was not started.';
    if (connect.indexOf(API_BASE) === -1) return 'Production build guard: CSP does not allow the API base. This file was not started.';
    return '';
  }
  function statusBadge(status) {
    var s = norm(status);
    var kind = '';
    if (/delivered|collected|paid|approved|completed|done|visible|active|resolved|converted|published|scheduled|logged|qualified/.test(s)) kind = 'ok';
    else if (/cancel|reject|failed|exception|overdue|hidden|unpaid/.test(s)) kind = 'bad';
    else if (/pending|new|requested|inspect|unverified|due|received|review|waiting|follow/.test(s)) kind = 'warn';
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
    /* M-07/GAPFILL_2 §2.3: 4s plain, 10s error/actionable. */
    toastTimer = setTimeout(function () { t.hidden = true; }, isError ? 10000 : 4000);
  }

  /* ---------- API + persistence ----------
     The server is the source of truth. localStorage is only a cache of the
     last server state; the auth token lives in sessionStorage. */
  /* DEMO backend: in-memory sample state only. No network, no login,
     no production reads or writes. Refresh resets the demo. */
  var demoState = null, demoVersion = 1;
  var demoUser = { id: 'demo-owner', name: 'Owner', email: 'owner@example.invalid', role: 'owner' };
  var demoUsers = [
    demoUser,
    { id: 'demo-manager', name: 'Manager', email: 'manager@example.invalid', role: 'manager', disabled: false },
    { id: 'demo-staff', name: 'Staff', email: 'staff@example.invalid', role: 'staff', disabled: false }
  ];
  function demoSeed() {
    if (demoState) return Promise.resolve(demoState);
    return fetch('data/products.json').then(function (r) { return r.json(); }).then(function (data) {
      var list = Array.isArray(data) ? data : (data.products || []);
      demoState = Core.seedState(list);
      if (demoState.settings) {
        demoState.settings.whatsapp = '+91-9000000000';
        demoState.settings.address = 'Address not set';
        demoState.settings.email = 'not-set@example.invalid';
      }
      return demoState;
    });
  }
  function api(path, opts) {
    opts = opts || {};
    if (BUILD_MODE !== 'demo' || API_BASE) return Promise.resolve({ status: 404, data: { ok: false, error: 'Build guard: stub refused outside this build.' } });
    var method = opts.method || 'GET';
    function ok(data) { return Promise.resolve({ status: 200, data: data }); }
    if (path === '/api/auth/status') return ok({ ok: true, setupRequired: false, demo: true });
    if (path === '/api/auth/me') return ok({ ok: true, user: demoUser });
    if (path === '/api/auth/login' || path === '/api/auth/setup')
      return ok({ ok: true, token: 'demo', user: demoUser });
    if (path === '/api/auth/logout') return ok({ ok: true, demo: true });
    if (path === '/api/auth/change-password')
      return Promise.resolve({ status: 400, data: { ok: false, error: 'Passwords do not exist here. Nothing was changed.' } });
    if (path === '/api/auth/users' && method === 'GET') return ok({ ok: true, users: demoUsers });
    if (path === '/api/auth/users' && method === 'POST') {
      var b = opts.body || {};
      demoUsers.push({ id: 'demo-' + demoUsers.length, name: (b.name || 'Staff'), email: b.email || '', role: b.role || 'staff', disabled: false });
      return ok({ ok: true, demo: true });
    }
    if (path === '/api/auth/users/manage') {
      var mb = opts.body || {};
      demoUsers.forEach(function (u) {
        if (u.id === mb.id && mb.action === 'disable') u.disabled = true;
        if (u.id === mb.id && mb.action === 'enable') u.disabled = false;
      });
      return ok({ ok: true, demo: true });
    }
    if (path === '/api/admin/state' && method === 'GET')
      return demoSeed().then(function (s) { return { status: 200, data: { ok: true, state: s, version: demoVersion } }; });
    if (path === '/api/admin/state' && method === 'PUT') {
      if (opts.body && opts.body.state) demoState = opts.body.state;
      demoVersion += 1;
      return ok({ ok: true, version: demoVersion, demo: true });
    }
    if (path === '/api/admin/reset-demo') {
      demoState = null; demoVersion += 1;
      return demoSeed().then(function () { return { status: 200, data: { ok: true, demo: true } }; });
    }
    if (path === '/api/copilot')
      return demoSeed().then(function (s) {
        var role = (opts.body || {}).effectiveRole;
        if (['owner', 'manager', 'sales', 'support', 'warehouse', 'marketer', 'staff', 'viewer'].indexOf(role) === -1) role = 'viewer';
        var a = Core.copilotAnswer(s, (opts.body || {}).question || '', role);
        return { status: 200, data: a };
      });
    return Promise.resolve({ status: 404, data: { ok: false, error: 'This action is not connected.' } });
  }
  function serverError(res, fallback) {
    return (res && res.data && typeof res.data.error === 'string' && res.data.error)
      ? res.data.error : fallback;
  }
  function storeSession(token, user) {
    authToken = token;
    currentUser = user;
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      sessionStorage.removeItem(OLD_SIGNIN_KEY);
    } catch (e) { /* storage blocked: session lasts for this page only */ }
  }
  function clearSession() {
    authToken = null;
    currentUser = null;
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(OLD_SIGNIN_KEY);
      localStorage.removeItem(LS_KEY);
    } catch (e) { /* ignore */ }
  }
  function cacheState() {
    // Workspace state contains customer PII and finance data: it is kept
    // in memory only, never cached in localStorage.
    try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
  }
  function validState(s) {
    return !!(Core && Core.validateState && Core.validateState(s).ok);
  }
  function setSyncStatus(text) {
    if (IS_REVIEW_BUILD && text === 'Saved') text = '';
    var a = $('sync-status'); if (a) a.textContent = text;
    var b = $('sync-status-side'); if (b) b.textContent = text;
  }

  var syncTimer = null;
  var syncInFlight = false;
  var syncDirty = false;
  var syncGen = 0;
  var offlineToastShown = false;
  var syncRetryMs = 5000;
  var tooLargeToastShown = false;

  function save() {
    cacheState();
    if (!authToken || !state) return;
    syncDirty = true;
    syncGen += 1;
    setSyncStatus('Saving…');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushState, 700);
  }
  function pushState() {
    if (syncInFlight || !syncDirty || !authToken || !state) return;
    syncInFlight = true;
    var gen = syncGen;
    setSyncStatus('Saving…');
    api('/api/admin/state', { method: 'PUT', auth: true, gzip: true, body: { state: state, version: stateVersion } })
      .then(function (res) {
        syncInFlight = false;
        if (res.status === 401) { handleUnauthorized(); return; }
        if (res.status >= 200 && res.status < 300 && res.data && res.data.ok) {
          stateVersion = num(res.data.version);
          offlineToastShown = false; tooLargeToastShown = false; syncRetryMs = 5000;
          if (syncGen === gen) {
            if (res.data.restampedAudit && res.data.restampedAudit.length) {
              var n = res.data.restampedAudit.length;
              state.audit.splice(state.audit.length - n, n);
              res.data.restampedAudit.forEach(function (e) { state.audit.push(e); });
            }
            if (res.data.serverAudit) state.audit.push(res.data.serverAudit);
            syncDirty = false; setSyncStatus('Saved');
          }
          else pushState();
          return;
        }
        if (res.status === 409) {
          syncDirty = false;
          if (window.confirm('Workspace was updated elsewhere. Download a copy of your unsaved local version before refreshing?')) {
            var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            var url = URL.createObjectURL(blob); var a = document.createElement('a');
            a.href = url; a.download = 'vaanijyam-unsaved-local-copy.json';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          }
          toast('Workspace was updated elsewhere — refreshed.', true);
          reloadState();
          return;
        }
        if (res.status === 413) {
          /* Scale wall: NEVER reloadState() here — that would silently
             discard the unsaved local edit. Keep it dirty/on-device,
             say so plainly, offer a local copy once. Server data is
             untouched and nothing was truncated. */
          syncDirty = true;
          setSyncStatus('Not saved — workspace too large');
          if (!tooLargeToastShown) {
            tooLargeToastShown = true;
            toast(serverError(res, 'Workspace is too large to save. No data was changed.'), true);
            if (window.confirm('This workspace is too large to save in one payload. Download a copy of your unsaved local version now?')) {
              var blob2 = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
              var url2 = URL.createObjectURL(blob2); var a2 = document.createElement('a');
              a2.href = url2; a2.download = 'vaanijyam-unsaved-local-copy.json';
              document.body.appendChild(a2); a2.click(); a2.remove();
              setTimeout(function () { URL.revokeObjectURL(url2); }, 1000);
            }
          }
          return;
        }
        /* Role guard or other server rejection: surface it, then resync so
           this device does not keep retrying a change the server refused. */
        syncDirty = false;
        toast(serverError(res, 'The server refused that change for your role.'), true);
        reloadState();
      })
      .catch(function () {
        syncInFlight = false;
        setSyncStatus('Offline — changes on this device');
        if (!offlineToastShown) {
          offlineToastShown = true;
          toast('Could not save to server — changes kept on this device and will retry automatically.', true);
        }
        clearTimeout(syncTimer);
        syncTimer = setTimeout(pushState, syncRetryMs);
        syncRetryMs = Math.min(60000, syncRetryMs * 2);
      });
  }
  /* Replace local state with the server copy (after conflict / rejection /
     reset). Never seeds silently: invalid server data is an honest error. */
  function reloadState() {
    return api('/api/admin/state', { auth: true }).then(function (res) {
      if (res.status === 401) { handleUnauthorized(); return false; }
      if (!(res.data && res.data.ok) || !validState(res.data.state)) {
        toast('Workspace data from the server could not be validated, so it has not been loaded.', true);
        setSyncStatus('Offline — changes on this device');
        return false;
      }
      state = res.data.state;
      stateVersion = num(res.data.version);
      syncDirty = false;
      if (currentUser && Core.setActor) Core.setActor(state, currentUser.name);
      cacheState();
      setSyncStatus('Saved');
      render();
      return true;
    }).catch(function () {
      toast('Could not reach the server to refresh the workspace.', true);
      setSyncStatus('Offline — changes on this device');
      return false;
    });
  }

  /* ---------- auth gate ---------- */
  var CONN_ERROR = 'Could not connect to the server. Check your internet connection and try again.';
  function setAuthMessage(msg) {
    var el = $('auth-message');
    if (!el) return;
    el.textContent = msg || '';
    el.hidden = !msg;
  }
  /* mode: loading | setup | login | error */
  function showAuth(mode, message) {
    $('app').hidden = true;
    $('signin').hidden = false;
    document.documentElement.classList.remove('has-session');
    $('setup-form').hidden = mode !== 'setup';
    $('login-form').hidden = mode !== 'login';
    $('auth-retry').hidden = mode !== 'error';
    $('auth-signout').hidden = !(mode === 'error' && authToken);
    var loading = $('auth-loading');
    if (loading) {
      loading.style.display = mode === 'loading' ? 'flex' : 'none';
      var lt = $('auth-loading-text');
      if (lt && mode === 'loading') lt.textContent = message || 'Checking sign-in…';
    }
    ['login-form', 'setup-form'].forEach(function (id) {
      var btn = $(id).querySelector('button[type="submit"]');
      if (btn) btn.disabled = mode === 'loading' || mode === 'error';
    });
    setAuthMessage(mode === 'loading' ? '' : (message || ''));
  }
  function handleUnauthorized() {
    clearTimeout(syncTimer);
    syncDirty = false;
    state = null;
    clearSession();
    showAuth('login', 'Your session has expired. Please sign in again.');
  }
  function checkAuthStatus(message) {
    /* DEMO: no login. Enter the sample workspace directly. */
    storeSession('demo', demoUser);
    enterWorkspace();
  }
  function initAuth() {
    showAuth('loading');
    var guard = buildGuardError();
    if (guard) { showAuth('error', guard); return; }
    var token = null;
    try {
      sessionStorage.removeItem(OLD_SIGNIN_KEY);
      token = sessionStorage.getItem(TOKEN_KEY);
    } catch (e) { token = null; }
    if (!token) { checkAuthStatus(); return; }
    authToken = token;
    /* Start the workspace fetch in parallel with the identity check; the
       server authorises both with the same token, and the state response
       is discarded if the identity check fails. */
    var statePromise = api('/api/admin/state', { auth: true, timeoutMs: 20000 });
    statePromise.catch(function () { /* handled in enterWorkspace */ });
    api('/api/auth/me', { auth: true, timeoutMs: 10000 }).then(function (res) {
      if (res.data && res.data.ok && res.data.user) {
        storeSession(token, res.data.user);
        enterWorkspace(statePromise);
      } else if (res.status === 401) {
        clearSession();
        checkAuthStatus('Your session has expired. Please sign in again.');
      } else {
        showAuth('error', serverError(res, CONN_ERROR));
      }
    }).catch(function () { showAuth('error', CONN_ERROR); });
  }
  function enterWorkspace(prefetched) {
    showAuth('loading', 'Loading workspace…');
    (prefetched || api('/api/admin/state', { auth: true, timeoutMs: 20000 })).then(function (res) {
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!(res.data && res.data.ok)) {
        showAuth('error', serverError(res, 'The workspace could not be loaded from the server.'));
        return;
      }
      if (!validState(res.data.state)) {
        showAuth('error', 'Saved workspace data was invalid on the server, so it has not been loaded. Nothing was changed. Please contact the owner.');
        return;
      }
      state = res.data.state;
      stateVersion = num(res.data.version);
      syncDirty = false;
      offlineToastShown = false;
      if (currentUser && Core.setActor) Core.setActor(state, currentUser.name);
      ui.signedInName = currentUser ? currentUser.name : '';
      if (!catalogue.length && arr(state.products).length) catalogue = state.products;
      cacheState();
      showApp(currentUser);
      setSyncStatus('Saved');
      if (res.data.sync && res.data.sync.overBudget)
        toast('This workspace is very large (' + (res.data.sync.counts ? res.data.sync.counts.orders : '?') +
          ' orders). Saves are compressed, but export/archive old orders soon — nothing has been truncated.', true);
    }).catch(function () { showAuth('error', CONN_ERROR); });
  }
  function authSubmit(path, body, fallbackError, btn) {
    var btnText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = path.indexOf('setup') !== -1 ? 'Creating account…' : 'Signing in…';
    }
    setAuthMessage('');
    api(path, { method: 'POST', body: body, timeoutMs: 15000 }).then(function (res) {
      if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = btnText; }
      if (res.data && res.data.ok && res.data.token && res.data.user) {
        storeSession(res.data.token, res.data.user);
        enterWorkspace();
      } else {
        setAuthMessage(serverError(res, fallbackError));
      }
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = btnText; }
      setAuthMessage(CONN_ERROR);
    });
  }

  /* Run a core mutator, persist + toast + re-render. Returns true on success. */
  function isReadOnly() {
    return !!ui.previewRole || !!(currentUser && currentUser.role === 'viewer');
  }
  function mutate(result, successMsg) {
    if (result && result.ok) {
      save();
      toast((successMsg || 'Saved.') + (IS_REVIEW_BUILD ? ' Nothing was sent to customers.' : ''));
      render();
      return true;
    }
    toast((result && result.error) ? String(result.error) : 'That action could not be completed.', true);
    return false;
  }
  function callCore(fn, successMsg) {
    if (isReadOnly()) {
      toast(ui.previewRole ? 'Preview is read-only. Exit preview to make changes.' : 'Viewer accounts are read-only.', true);
      return false;
    }
    if (!Core) { toast('Admin could not start. Please reload the page.', true); return false; }
    /* Stamp real time for audit/price-history entries this action writes.
       Core stays deterministic (seed tests); server restamps on save. */
    if (state) state.nowIso = new Date().toISOString();
    var result;
    try { result = fn(); } catch (e) { toast('Action failed: ' + (e && e.message ? e.message : e), true); return false; }
    return mutate(result, successMsg);
  }

  /* ---------- navigation / shell ---------- */
  function counts() {
    try { return Core.actionCounts(state); } catch (e) { return null; }
  }
  function navCount(key, c) {
    if (!c) return 0;
    var map = { overview: c.advancePending, orders: num(c.newOrders) + num(c.toPack), returns: c.returnsPending,
      inbox: c.unreadChats, inventory: c.lowStock, action: c.pendingApprovals,
      finance: c.paymentExceptions, tasks: c.openTasks, leads: c.leadsNeedingAction,
      support: c.issuesOpen, reviews: c.reviewsToModerate, shipping: c.shippingAction,
      sitecontent: c.siteContentIssues, purchases: c.purchaseAction,
      backup: c.exportOverdue, socials: c.contentGap };
    return num(map[key]);
  }
  function visibleModules() {
    if (!Core.modulesForRole) return MODULES;
    var real = currentUser ? Core.modulesForRole(currentUser.role) : MODULES.map(function (m) { return m[0]; });
    var allowed = real;
    if (ui.previewRole) {
      var prev = Core.modulesForRole(ui.previewRole);
      allowed = real.filter(function (k) { return prev.indexOf(k) !== -1; });
    }
    return MODULES.filter(function (m) { return allowed.indexOf(m[0]) !== -1; });
  }
  function canViewModule(key) {
    // Notification Centre is a topbar view (not a sidebar module);
    // core filters its items to the signed-in role's modules.
    if (key === 'notifications') return !!currentUser;
    return visibleModules().some(function (m) { return m[0] === key; });
  }
  /* Finance aggregates (collected / net paid / order-value rollups) are
     owner/finance-role only, same gate as Action pulse + Copilot.
     Operational counts and individual order totals stay visible. */
  function canViewFinance() { return canViewModule('finance'); }
  function capCount(n) { return n > 99 ? '99+' : String(n); }
  function renderNav() {
    var c = counts();
    var html = '', lastGroup = null;
    ui.navClosed = ui.navClosed || { Grow: true, System: true };
    var mods = visibleModules();
    var activeGroup = (mods.filter(function (m) { return m[0] === ui.module; })[0] || [])[2];
    mods.forEach(function (m) {
      if (m[2] !== lastGroup) {
        var closed = !!ui.navClosed[m[2]] && m[2] !== activeGroup;
        html += '<button type="button" class="nav-group nav-group-btn" data-nav-group="' +
          esc(m[2]) + '" aria-expanded="' + (!closed) + '">' + esc(m[2]) +
          '<span class="nav-group-chev" aria-hidden="true">' + (closed ? '▸' : '▾') + '</span></button>';
        lastGroup = m[2];
      }
      if (ui.navClosed[m[2]] && m[2] !== activeGroup) return;
      var n = navCount(m[0], c);
      var alert = c && ((m[0] === 'finance' && c.paymentExceptions > 0) ||
        (m[0] === 'returns' && c.overdueReturns > 0) ||
        (m[0] === 'support' && c.issuesBreached > 0) ||
        (m[0] === 'shipping' && c.shippingNdr > 0));
      var aria = m[1] + (n > 0 ? ', ' + n + ' needing attention' : '');
      var navTitle = m[1];
      if (m[0] === 'action' && n > 0) {
        aria = m[1] + ', ' + n + ' items needing attention';
        navTitle = aria;
      }
      html += '<button type="button" data-nav="' + m[0] + '" aria-label="' + esc(aria) + '" title="' + esc(navTitle) + '"' +
        (ui.module === m[0] ? ' class="active" aria-current="page"' : '') + '>' +
        '<svg class="icon" aria-hidden="true"><use href="#' + m[3] + '"/></svg>' +
        '<span class="nav-label">' + esc(m[1]) + '</span>' +
        '<span class="nav-short" aria-hidden="true">' + esc(m[4] || m[1]) + '</span>' +
        (n > 0 && ['action', 'orders', 'returns', 'shipping', 'finance', 'support', 'inbox'].indexOf(m[0]) !== -1
          ? '<span class="count' + (alert ? ' alert' : '') + '">' + capCount(n) + '</span>' : '') + '</button>';
    });
    $('nav').innerHTML = html;
  }
  function go(module, apply) {
    if (!canViewModule(module)) module = 'action';
    ui.module = module;
    if (apply) apply();
    $('search-results').hidden = true;
    var gs = $('global-search'); if (gs) gs.value = '';
    var ds = $('drawer-search'); if (ds) ds.value = '';
    var dr = $('drawer-search-results'); if (dr) dr.hidden = true;
    closeDrawer(false);
    var topbar = document.querySelector('.topbar');
    if (topbar) topbar.classList.remove('search-open');
    var st = $('search-toggle'); if (st) st.setAttribute('aria-expanded', 'false');
    render();
    var viewEl = $('view');
    viewEl.classList.remove('view-enter');
    void viewEl.offsetWidth;
    viewEl.classList.add('view-enter');
    viewEl.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (ui.highlightId || ui.highlightSelector) {
      var hid = ui.highlightId; ui.highlightId = null;
      var hsel = ui.highlightSelector; ui.highlightSelector = null;
      setTimeout(function () {
        var el = hsel ? document.querySelector(hsel) : null;
        if (!el && hid) {
          el = document.querySelector('#view [data-row-id="' + hid + '"]');
        }
        if (!el && hid) {
          var rows = document.querySelectorAll('#view .row-card, #view tr, #view article');
          for (var i = 0; i < rows.length; i++) {
            if (rows[i].textContent.indexOf(hid) !== -1) { el = rows[i]; break; }
          }
        }
        if (el) {
          el.classList.add('highlight-row');
          el.scrollIntoView({ block: 'start' });
        }
      }, 30);
    }
  }
  function pageHead(title, sub) {
    /* Founder fix round: one title, no filler sub-line. Real facts
       (counts, exchange days) live in the page body, not here. */
    return '<div class="page-head"><h1>' + esc(title) + '</h1></div>';
  }
  function pagerHtml(kind, page, totalItems, size) {
    size = size || PAGE_SIZE;
    var pages = Math.max(1, Math.ceil(totalItems / size));
    var from = totalItems === 0 ? 0 : (page - 1) * size + 1;
    var to = Math.min(totalItems, page * size);
    return '<div class="pager"><span class="pager-info">Showing ' + from + '–' + to + ' of ' + totalItems + '</span>' +
      '<span><button type="button" class="btn btn-ghost btn-sm" data-pager="' + kind + '" data-page="' + (page - 1) + '"' +
      (page <= 1 ? ' disabled' : '') + '>Previous</button> ' +
      '<span class="pager-info">Page ' + page + ' of ' + pages + '</span> ' +
      '<button type="button" class="btn btn-ghost btn-sm" data-pager="' + kind + '" data-page="' + (page + 1) + '"' +
      (page >= pages ? ' disabled' : '') + '>Next</button></span></div>';
  }
  function pageSlice(list, page, size) {
    size = size || PAGE_SIZE;
    var pages = Math.max(1, Math.ceil(list.length / size));
    var p = Math.min(Math.max(1, page), pages);
    return { page: p, items: list.slice((p - 1) * size, p * size) };
  }
  function render() {
    if (!state) return;
    if (!canViewModule(ui.module)) ui.module = 'action';
    renderNav();
    var views = {
      overview: viewOverview, action: viewAction, copilot: viewCopilot, orders: viewOrders, inventory: viewInventory, finance: viewFinance,
      returns: viewReturns, customers: viewCustomers, inbox: viewInbox, products: viewProducts,
      tasks: viewTasks, integrations: viewIntegrations, health: viewHealth, settings: viewSettings,
      intelligence: viewIntelligence, leads: viewLeads, socials: viewSocials,
      automations: viewAutomations, reviews: viewReviews, outreach: viewOutreach,
      support: viewSupport, shipping: viewShipping, sitecontent: viewSiteContent,
      purchases: viewPurchases, staff: viewStaff, auditlog: viewAuditLog, backup: viewBackup,
      notifications: viewNotifications
    };
    $('topbar-title').textContent = ui.module === 'notifications' ? 'Notifications' : moduleLabel(ui.module);
    var bellCount = $('bell-count');
    if (bellCount && Core.notificationCentre) {
      try {
        var ncAll = Core.notificationCentre(state,
          { roleKey: effectiveRole(), userName: currentName() });
        var unreadKinds = {};
        (ncAll.items || []).forEach(function (n) { if (!n.read) unreadKinds[n.kind] = true; });
        var ncGroups = Object.keys(unreadKinds).length;
        bellCount.textContent = capCount(ncGroups);
        bellCount.hidden = !ncGroups;
        bellCount.title = ncAll.unreadCount + ' unread in ' + ncGroups + ' groups';
      } catch (e) { bellCount.hidden = true; }
    }
    /* H-fixround: no workspace label on screen
       (rail pill + sidebar-foot status removed, founder order).
       Not-connected facts stay on Integrations/notes; no false
       connected claim is made anywhere. */
    var notice = $('state-notice');
    if (stateNotice) { notice.textContent = stateNotice; notice.hidden = false; }
    else notice.hidden = true;
    try {
      var previewBanner = ui.previewRole
        ? '<div class="note mb preview-banner"><strong>Previewing as ' + esc(label(ui.previewRole)) +
          ' (read-only preview).</strong> Sidebar, search, notifications and role-gated surfaces show only this role\u2019s view and changes are disabled. ' +
          (IS_REVIEW_BUILD ? 'The preview only changes what is shown. '
            : 'Your real login role is enforced by the server; this preview only changes what is shown. ') +
          '<button type="button" class="btn btn-ghost btn-sm" data-preview-role="">Exit preview</button></div>'
        : '';
      $('view').innerHTML = previewBanner + festivalBannerHtml() + (views[ui.module] || viewAction)();
    } catch (e) {
      $('view').innerHTML = pageHead(moduleLabel(ui.module)) +
        '<div class="empty" role="alert">This view could not be loaded from the records. Counts are hidden rather than shown as zero. Please reload the page.</div>';
    }
    bindView();
  }


  /* ---------- charts (inline SVG, computed in core) ---------- */
  function chartCard(title, caption, svg, ariaLabel, tableHead, tableRows, legend) {
    return '<div class="card chart-card"><h2>' + esc(title) + '</h2>' +
      '<div role="img" aria-label="' + esc(ariaLabel) + '">' + svg + '</div>' +
      (legend || '') +
      '<p class="chart-caption">' + esc(caption) + '</p>' +
      '<details class="data-table"><summary>Data table</summary><div class="table-wrap"><table><thead><tr>' +
      tableHead.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + tableRows.join('') + '</tbody></table></div></details></div>';
  }
  /* Vertical bars; series: [{label, value, title}] or stacked [{label, parts:[{value,color,title}]}] */
  function svgBars(series, opts) {
    opts = opts || {};
    var W = 560, H = 220, padL = 52, padB = 28, padT = 12;
    var max = 0;
    series.forEach(function (d) {
      var total = d.parts ? d.parts.reduce(function (n, x) { return n + x.value; }, 0) : d.value;
      if (total > max) max = total;
    });
    if (max <= 0) max = 1;
    var plotW = W - padL - 10, plotH = H - padB - padT;
    var slot = plotW / Math.max(1, series.length);
    var barW = Math.min(30, slot * 0.62);
    var out = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
    for (var g = 0; g <= 3; g++) {
      var gy = padT + plotH - (plotH * g / 3);
      out += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - 10) + '" y2="' + gy + '" stroke="#E4D8C3" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#6E5F58">' +
        esc(opts.moneyAxis ? compactMoney(max * g / 3) : String(Math.round(max * g / 3))) + '</text>';
    }
    series.forEach(function (d, i) {
      var x = padL + slot * i + (slot - barW) / 2;
      var parts = d.parts || [{ value: d.value, color: d.color || '#5C1A24', title: d.title }];
      var yCursor = padT + plotH;
      parts.forEach(function (part) {
        if (part.value <= 0) return;
        var h = Math.max(2, plotH * part.value / max);
        yCursor -= h;
        out += '<rect x="' + x.toFixed(1) + '" y="' + yCursor.toFixed(1) + '" width="' + barW.toFixed(1) +
          '" height="' + h.toFixed(1) + '" rx="3" fill="' + part.color + '"><title>' + esc(part.title || '') + '</title></rect>';
      });
      if (i % (opts.labelEvery || 1) === 0 || i === series.length - 1) {
        out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="#6E5F58">' + esc(d.label) + '</text>';
      }
    });
    return out + '</svg>';
  }
  /* Horizontal bars as responsive HTML; rows: [{label, value, display, color, title}] */
  function svgHBars(rows) {
    var max = rows.reduce(function (n, r) { return Math.max(n, r.value); }, 0) || 1;
    return '<div class="hbars" aria-hidden="true">' + rows.map(function (r) {
      var pct = r.value > 0 ? Math.max(1.5, 100 * r.value / max) : 0;
      return '<div class="hbar" title="' + esc(r.title || (r.label + ': ' + r.display)) + '">' +
        '<span class="hbar-label">' + esc(r.label) + '</span>' +
        '<span class="hbar-track"><span class="hbar-fill" style="display:block;width:' + pct.toFixed(1) +
        '%;background:' + (r.color || '#5C1A24') + '"></span></span>' +
        '<span class="hbar-value">' + esc(r.display) + '</span></div>';
    }).join('') + '</div>';
  }
  function pipelineChart() {
    var rows = Core.orderStatusCounts(state);
    var colors = { new: '#9C3A4E', confirmed: '#7A2434', packed: '#5C1A24', shipped: '#42121A', delivered: '#1E6B3A', cancelled: '#9B2226' };
    var total = rows.reduce(function (n, r) { return n + r.count; }, 0);
    if (!total) return '<div class="card chart-card"><h2>Order pipeline</h2>' + emptyBox('No orders yet.') + '</div>';
    var hrows = rows.map(function (r) {
      return { label: label(r.status), value: r.count, display: String(r.count), color: colors[r.status],
        title: label(r.status) + ': ' + r.count + ' orders' };
    });
    return chartCard('Order pipeline', 'Orders at each step.',
      svgHBars(hrows),
      'Order pipeline: ' + rows.map(function (r) { return label(r.status) + ' ' + r.count; }).join(', ') + '.',
      ['Stage', 'Orders'],
      rows.map(function (r) { return '<tr><td>' + esc(label(r.status)) + '</td><td class="num">' + r.count + '</td></tr>'; }));
  }
  function salesChart() {
    var series = Core.salesSeries(state, 14);
    var total = series.reduce(function (n, d) { return n + d.value; }, 0);
    var orders = series.reduce(function (n, d) { return n + d.orders; }, 0);
    if (!total) return '<div class="card chart-card"><h2>Order value — last 14 days</h2>' + emptyBox('No orders in the last 14 days yet.') + '</div>';
    var best = series.slice().sort(function (a, b) { return b.value - a.value; })[0];
    return chartCard('Order value — last 14 days',
      'Order value by order date, cancelled orders excluded.',
      svgBars(series.map(function (d) {
        return { label: shortDate(d.date), value: d.value,
          title: fmtDate(d.date) + ': ' + money(d.value) + ' across ' + d.orders + ' orders' };
      }), { moneyAxis: true, labelEvery: 2 }),
      'Order value last 14 days: total ' + money(total) + ' across ' + orders + ' orders, highest ' +
        money(best.value) + ' on ' + fmtDate(best.date) + '.',
      ['Date', 'Order value', 'Orders'],
      series.map(function (d) {
        return '<tr><td>' + fmtDate(d.date) + '</td><td class="num">' + money(d.value) + '</td><td class="num">' + d.orders + '</td></tr>';
      }));
  }

  /* ---------- Overview + Today helpers ----------
     Every number is computed from records at render time. */
  function auditText(e) {
    if (typeof e === 'string') return e;
    if (!e || typeof e !== 'object') return '';
    var text = e.detail || e.event || e.message || e.description || label(e.action || e.type || 'Activity');
    return e.ref ? text + ' (' + e.ref + ')' : text;
  }
  function auditAt(e) { return (e && typeof e === 'object') ? (e.atIso || e.at || e.time || e.date || e.createdAt) : null; }
  /* Price history (recorded on every price edit since 2026-12-18):
     last few changes, oldest data for the 2027 30-day lowest-price rule. */
  function priceHistoryHtml(p) {
    var hist = arr(p && p.priceHistory);
    if (!hist.length) return '<div class="muted small">No price changes recorded yet.</div>';
    var last = hist.slice(-5).reverse().map(function (h) {
      return '<div class="muted small">' + fmtDate(h.atIso || h.at) + ': ' +
        money(h.price) + ' \u2192 ' + money(h.changedTo) + '</div>';
    }).join('');
    return '<div class="muted small"><strong>Price history</strong></div>' + last;
  }
  function iconChip(icon, tint) {
    return '<span class="icon-chip tint-' + tint + '" aria-hidden="true"><svg class="icon"><use href="#' + icon + '"/></svg></span>';
  }
  function chev() { return '<svg class="icon chev-r" aria-hidden="true"><use href="#i-chev-r"/></svg>'; }
  function todayStr() { return String(state.today || new Date().toISOString().slice(0, 10)).slice(0, 10); }
  function ageDays(dateStr) {
    var a = Date.parse(String(dateStr || '').slice(0, 10) + 'T00:00:00Z');
    var b = Date.parse(todayStr() + 'T00:00:00Z');
    return isNaN(a) || isNaN(b) ? null : Math.round((b - a) / 86400000);
  }
  function itemCount(o) {
    return arr(o.items).reduce(function (n, it) { return n + num(it.qty || 1); }, 0);
  }
  /* ---------- Overview (money screen, finance roles only) ----------
     Approved design 2026-12-13: burgundy/ivory-blush, calm, one
     laptop screen. Every figure comes from Core.overviewSummary
     (records), never hard-coded. Role gate is core MODULE_DEFS +
     visibleModules; this view also refuses to render money if the
     role cannot open it (defence in depth). */
  /* Reference-translate layout (founder image 2026-12-18): burgundy
     sidebar + ivory/blush canvas, pastel KPI cards, money area chart,
     top products with real photos, needs-attention first-class.
     Every figure/chart is computed from records; no reference numbers,
     no growth percentages, no decorative filler cards. Laptop
     1440x900 at 100% fits KPI + chart row + status row in the fold. */
  var OV_DEFAULT = [
    ['money', 3], ['advance', 3], ['collect', 3], ['total', 3],
    ['money7', 5], ['best', 3], ['attention', 4],
    ['donut', 4], ['customers', 4], ['recent', 4],
    ['journey', 8], ['stock', 4]
  ];
  function viewOverview() {
    if (!canViewModule('overview')) {
      return pageHead('Overview') +
        '<div class="empty" role="alert">Overview shows business money and is ' +
        'for finance roles only. Your work for today is on the Today screen.</div>';
    }
    var ov;
    try { ov = Core.overviewSummary(state); } catch (e) { ov = null; }
    if (!ov) {
      return pageHead('Overview') +
        '<div class="empty" role="alert">Figures could not be loaded from the records, so none are shown. Please reload the page.</div>';
    }
    var c = counts() || {};
    try { localStorage.removeItem('vaanijyam_ov_layout_v1'); } catch (e) {}
    function box(id, title, inner, extraClass, icon, tint, headBtn) {
      return '<section class="card ov-box' + (extraClass ? ' ' + extraClass : '') +
        '" data-ov-box="' + id + '">' +
        '<div class="ov-box-head">' +
        (icon ? iconChip(icon, tint || 'rose') : '') +
        '<h2>' + esc(title) + '</h2>' + (headBtn || '') + '</div>' +
        inner + '</section>';
    }
    function viewAll(module, labelText) {
      return '<button type="button" class="ov-viewall" data-go-module="' + module +
        '">' + esc(labelText || 'View all') + ' &rarr;</button>';
    }
    /* Sparkline only where a real daily series exists. */
    function spark(values, color) {
      var max = Math.max.apply(null, values.concat([1]));
      var pts = values.map(function (v, i) {
        return (4 + i * (92 / Math.max(1, values.length - 1))).toFixed(1) + ',' +
          (30 - 24 * v / max).toFixed(1);
      }).join(' ');
      return '<svg class="ov-spark" viewBox="0 0 100 34" aria-hidden="true">' +
        '<polyline points="' + pts + '" fill="none" stroke="' + color +
        '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    function kpiInner(value, sub, sparkHtml) {
      return '<strong class="ov-kpi-num">' + money(value) + '</strong>' +
        '<span class="ov-kpi-sub">' + esc(sub) + '</span>' + (sparkHtml || '');
    }
    var series = Core.collectionSeries(state, 7);
    var seriesTotal = series.reduce(function (n, d) { return n + d.total; }, 0);
    var orderValueByDay = series.map(function (d) {
      return arr(state.orders).filter(function (o) {
        return o.status !== 'cancelled' && String(o.createdAt).slice(0, 10) === d.date;
      }).reduce(function (n, o) { return n + num(o.total); }, 0);
    });

    /* --- Needs attention (owner action first, reference activity slot) --- */
    var attention = [];
    if (num(ov.refundToPay) > 0) attention.push({
      icon: 'i-returns', tint: 'rose',
      title: money(ov.refundToPay) + ' refund to pay',
      sub: 'Send it, then record it in Finance', module: 'finance' });
    if (ov.advancePendingCount > 0) attention.push({
      icon: 'i-card', tint: 'amber',
      title: plural(ov.advancePendingCount, 'advance', 'advances') + ' waiting',
      sub: ov.oldestAdvanceDays > 0
        ? 'Oldest is ' + plural(ov.oldestAdvanceDays, 'day', 'days') + ' old'
        : 'Waiting since today', module: 'action' });
    if (ov.exchangePending > 0) attention.push({
      icon: 'i-returns', tint: 'purple',
      title: plural(ov.exchangePending, 'exchange', 'exchanges') + ' to check',
      sub: 'Parcels waiting to be checked', module: 'action' });
    if (num(c.lowStock) > 0) attention.push({
      icon: 'i-box', tint: 'amber',
      title: plural(num(c.lowStock), 'product', 'products') + ' running low',
      sub: 'A size is at 2 or less', module: 'inventory' });
    if (attention.length < 3 && ov.paymentExceptions > 0) attention.push({
      icon: 'i-card', tint: 'rose',
      title: plural(ov.paymentExceptions, 'payment', 'payments') + ' needing action',
      sub: 'Failed, waiting, or cash not collected', module: 'finance' });
    var toPack = arr(state.orders).filter(function (o) { return o.status === 'confirmed'; }).length;
    var toShip = arr(state.orders).filter(function (o) { return o.status === 'packed'; }).length;
    var todayBits = [];
    if (toPack) todayBits.push(toPack + ' to pack');
    if (toShip) todayBits.push(toShip + ' to dispatch');
    if (todayBits.length) attention.splice(Math.min(2, attention.length), 0, {
      icon: 'i-tasks', tint: 'green', title: 'Today\u2019s work',
      sub: todayBits.join(' \u00b7 '), module: 'action' });
    var attentionHtml = attention.length
      ? attention.slice(0, 4).map(function (a) {
          return '<div class="ov-row">' + iconChip(a.icon, a.tint) +
            '<span class="ov-row-main"><strong>' + esc(a.title) +
            '</strong><span>' + esc(a.sub) + '</span></span>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-go-module="' +
            a.module + '">Open</button></div>';
        }).join('')
      : '<p class="muted small">Nothing needs attention right now.</p>';

    /* --- Top products: real ethnic-wear photos, value, share of item value --- */
    var prodMap = {}, itemTotal = 0;
    arr(state.orders).filter(function (o) { return o.status !== 'cancelled'; })
      .forEach(function (o) {
        arr(o.items).forEach(function (it) {
          var v = num(it.qty || 1) * num(it.unitPrice);
          itemTotal += v;
          if (!prodMap[it.productId]) prodMap[it.productId] = { name: it.name, value: 0, qty: 0 };
          prodMap[it.productId].value += v;
          prodMap[it.productId].qty += num(it.qty || 1);
        });
      });
    var topProducts = Object.keys(prodMap).map(function (id) {
      var p = productById(id);
      return { id: id, name: prodMap[id].name, value: prodMap[id].value,
        qty: prodMap[id].qty, product: p,
        pct: itemTotal ? Math.round(1000 * prodMap[id].value / itemTotal) / 10 : 0 };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 4);
    var barColors = ['#9C3A4E', '#C08A4E', '#4E9B6A', '#8A6BC4'];
    var collections = topProducts.length
      ? topProducts.map(function (tp, i) {
          var img = tp.product ? productImage(tp.product) : null;
          return '<div class="ov-top"><span class="ov-rank">' + (i + 1) + '</span>' +
            (img ? '<img class="ov-thumb" src="' + esc(img) + '" alt="">'
                 : '<span class="ov-thumb ov-thumb-empty" aria-hidden="true"></span>') +
            '<span class="ov-row-main"><strong>' + esc(tp.name) + '</strong><span>' +
            esc(tp.product ? displayCategory(tp.product.category) : '') + '</span>' +
            '<span class="ov-bar" aria-hidden="true"><span style="width:' +
            Math.min(100, tp.pct * 3) + '%;background:' + barColors[i] + '"></span></span></span>' +
            '<span class="ov-top-val"><strong>' + money(tp.value) + '</strong><span>' +
            tp.pct + '% \u00b7 ' + plural(tp.qty, 'sold', 'sold') + '</span></span></div>';
        }).join('')
      : '<p class="muted small">No orders yet.</p>';

    /* --- Recent orders (real records) --- */
    var recent = arr(state.orders).slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt)) ||
        String(b.id).localeCompare(String(a.id));
    }).slice(0, 4);
    var recentTints = ['green', 'purple', 'rose', 'amber'];
    var recentHtml = recent.length ? recent.map(function (o, i) {
      var cust = customerById(o.customerId);
      var first = arr(o.items)[0] || {};
      return '<button type="button" class="ov-row ov-recent" data-open-order="' + esc(o.id) + '">' +
        iconChip('i-cart', recentTints[i % 4]) +
        '<span class="ov-row-main"><strong>' + esc(cust ? cust.name : 'Customer') +
        ' \u00b7 ' + money(o.total) + '</strong><span>' + esc(first.name || 'Order') +
        ' \u00b7 ' + esc(label(o.status)) + ' \u00b7 ' + esc(fmtDate(o.createdAt)) + '</span></span>' +
        chev() + '</button>';
    }).join('') : '<p class="muted small">No orders yet.</p>';

    var reconParts = ['Money received ' + money(ov.moneyReceived)];
    if (num(ov.advanceStillToCome) > 0) reconParts.push('Advance still to come ' + money(ov.advanceStillToCome));
    if (num(ov.toCollectOnDelivery) > 0) reconParts.push('To collect on delivery ' + money(ov.toCollectOnDelivery));
    if (num(ov.balanceOnOrdersNotShipped) > 0) reconParts.push('Balance on orders not shipped yet ' + money(ov.balanceOnOrdersNotShipped));
    if (num(ov.prepaidNotReceived) > 0) reconParts.push('Prepaid not received ' + money(ov.prepaidNotReceived));
    if (num(ov.creditAppliedTotal) > 0) reconParts.push('Paid with store credit ' + money(ov.creditAppliedTotal));
    if (num(ov.reconciliationResidual) !== 0) reconParts.push('Adjustment ' + money(ov.reconciliationResidual));

    /* --- Money received, last 7 days: stacked area from real payments --- */
    function areaChart() {
      var W = 440, H = 164, padL = 40, padR = 10, padT = 12, padB = 24;
      var max = Math.max.apply(null, series.map(function (d) { return d.total; }).concat([1]));
      var nice = Math.pow(10, Math.floor(Math.log10(max)));
      var top = Math.ceil(max / nice) * nice;
      var plotW = W - padL - padR, plotH = H - padT - padB;
      function X(i) { return padL + plotW * i / Math.max(1, series.length - 1); }
      function Y(v) { return padT + plotH - plotH * v / top; }
      var layers = [
        { key: 'prepaid', color: '#7A4A5E', fill: 'rgba(122,74,94,.30)' },
        { key: 'cod', color: '#C46A7E', fill: 'rgba(196,106,126,.34)' },
        { key: 'advance', color: '#1E6B3A', fill: 'rgba(30,107,58,.26)' }
      ];
      var out = '<svg class="ov-area" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
      for (var g = 0; g <= 4; g++) {
        var gv = top * g / 4, gy = Y(gv);
        out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) +
          '" y2="' + gy.toFixed(1) + '" stroke="#EFE0D8" stroke-width="1"/>' +
          '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) +
          '" text-anchor="end" font-size="10.5" fill="#8A6E66">' +
          esc(gv ? compactMoney(gv) : '\u20b90') + '</text>';
      }
      var cum = series.map(function () { return 0; });
      layers.forEach(function (layer) {
        var upper = series.map(function (d, i) { return cum[i] + (d[layer.key] || 0); });
        var path = 'M' + upper.map(function (v, i) {
          return X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
        }).join(' L');
        var back = cum.map(function (v, i) { return [X(i), Y(v)]; }).reverse()
          .map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
        out += '<path d="' + path + ' L' + back + ' Z" fill="' + layer.fill + '"/>' +
          '<path d="' + path + '" fill="none" stroke="' + layer.color +
          '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
        cum = upper;
      });
      series.forEach(function (d, i) {
        out += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(d.total).toFixed(1) +
          '" r="3.2" fill="#FFFDFB" stroke="#9C3A4E" stroke-width="2"><title>' +
          esc(fmtDate(d.date) + ': ' + money(d.total)) + '</title></circle>' +
          '<text x="' + X(i).toFixed(1) + '" y="' + (H - 7) +
          '" text-anchor="middle" font-size="10.5" fill="#8A6E66">' +
          esc(shortDate(d.date)) + '</text>';
      });
      return out + '</svg>';
    }
    var money7Inner = '<div class="ov-money7">' +
      '<div class="ov-chart-total"><strong>' + money(seriesTotal) + '</strong>' +
      '<span>received in 7 days</span></div>' +
      '<div role="img" aria-label="Money received last 7 days: ' + money(seriesTotal) + '">' +
      areaChart() +
      '<div class="chart-legend"><span><span class="swatch" style="background:#1E6B3A"></span>Advance</span>' +
      '<span><span class="swatch" style="background:#C46A7E"></span>On delivery</span>' +
      '<span><span class="swatch" style="background:#7A4A5E"></span>Prepaid</span></div></div>' +
      '<details class="ov-money7-details"><summary>See day-wise table</summary>' +
      '<div class="table-wrap ov-money7-table"><table><thead><tr><th>Date</th>' +
      '<th class="num">Advance</th><th class="num">On delivery</th><th class="num">Prepaid</th>' +
      '<th class="num">Total</th></tr></thead><tbody>' +
      series.map(function (d) {
        return '<tr><td>' + fmtDate(d.date) + '</td><td class="num">' + money(d.advance || 0) +
          '</td><td class="num">' + money(d.cod) + '</td><td class="num">' + money(d.prepaid) +
          '</td><td class="num"><strong>' + money(d.total) + '</strong></td></tr>';
      }).join('') +
      '<tr class="ov-total-row"><td>7 days</td><td class="num">' +
      money(series.reduce(function (n, d) { return n + (d.advance || 0); }, 0)) +
      '</td><td class="num">' + money(series.reduce(function (n, d) { return n + d.cod; }, 0)) +
      '</td><td class="num">' + money(series.reduce(function (n, d) { return n + d.prepaid; }, 0)) +
      '</td><td class="num"><strong>' + money(seriesTotal) + '</strong></td></tr>' +
      '</tbody></table></div></details>' +
      '<details class="ov-recon-details"><summary>See full calculation</summary>' +
      '<p class="ov-recon">' + esc(reconParts.join(' + ')) +
      ' = Total order value ' + money(ov.totalOrderValue) + ' (' +
      plural(ov.orderCount, 'order', 'orders') + ')</p></details></div>';

    /* --- Orders status donut from real status counts --- */
    var statusGroups = [
      { label: 'Delivered', color: '#4E9B6A', count: 0 },
      { label: 'Shipped', color: '#6B8FC4', count: 0 },
      { label: 'In progress', color: '#9C7BC4', count: 0 },
      { label: 'Cancelled', color: '#D98E4A', count: 0 }
    ];
    arr(state.orders).forEach(function (o) {
      if (o.status === 'delivered') statusGroups[0].count++;
      else if (o.status === 'shipped') statusGroups[1].count++;
      else if (o.status === 'cancelled') statusGroups[3].count++;
      else statusGroups[2].count++;
    });
    var statusTotal = statusGroups.reduce(function (n, g) { return n + g.count; }, 0);
    var donutHtml;
    if (statusTotal) {
      var R = 52, CIRC = 2 * Math.PI * R, offset = 0;
      var segs = statusGroups.filter(function (g) { return g.count > 0; }).map(function (g) {
        var len = CIRC * g.count / statusTotal;
        var seg = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + g.color +
          '" stroke-width="17" stroke-dasharray="' + Math.max(0, len - 2).toFixed(1) + ' ' +
          (CIRC - len + 2).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '"><title>' +
          esc(g.label + ': ' + g.count) + '</title></circle>';
        offset += len;
        return seg;
      }).join('');
      donutHtml = '<div class="ov-donut-wrap"><div class="ov-donut" role="img" aria-label="Orders by status: ' +
        esc(statusGroups.map(function (g) { return g.label + ' ' + g.count; }).join(', ')) + '">' +
        '<svg viewBox="0 0 140 140" aria-hidden="true"><g transform="rotate(-90 70 70)">' + segs + '</g></svg>' +
        '<span class="ov-donut-centre"><strong>' + statusTotal + '</strong><span>Total orders</span></span></div>' +
        '<ul class="ov-legend">' + statusGroups.map(function (g) {
          return '<li><span class="swatch" style="background:' + g.color + '"></span>' +
            esc(g.label) + '<strong>' + g.count + ' \u00b7 ' +
            Math.round(100 * g.count / statusTotal) + '%</strong></li>';
        }).join('') + '</ul></div>';
    } else {
      donutHtml = '<p class="muted small">No orders yet.</p>';
    }

    /* --- New customers by month (real joined dates, last 6 months) --- */
    var custMonths = [];
    var baseDate = new Date(todayStr() + 'T00:00:00Z');
    for (var mi = 5; mi >= 0; mi--) {
      var md = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth() - mi, 1));
      var key = md.toISOString().slice(0, 7);
      custMonths.push({ key: key, label: MONTHS[md.getUTCMonth()],
        count: arr(state.customers).filter(function (cu) {
          return String(cu.joined || '').slice(0, 7) === key;
        }).length });
    }
    var custMax = Math.max.apply(null, custMonths.map(function (m) { return m.count; }).concat([1]));
    var customersHtml = '<p class="ov-cust-total"><strong>' + arr(state.customers).length +
      '</strong> customers in all</p>' +
      '<div class="ov-cust-bars" role="img" aria-label="New customers by month: ' +
      esc(custMonths.map(function (m) { return m.label + ' ' + m.count; }).join(', ')) + '">' +
      custMonths.map(function (m) {
        return '<span class="ov-cust-col"><span class="ov-cust-num">' + m.count + '</span>' +
          '<span class="ov-cust-bar" style="height:' +
          Math.max(4, Math.round(48 * m.count / custMax)) + 'px" title="' +
          esc(m.label + ': ' + plural(m.count, 'new customer', 'new customers')) + '"></span>' +
          '<span class="ov-cust-label">' + m.label + '</span></span>';
      }).join('') + '</div>';

    /* --- Order journey + stock (below the fold row, still one tap) --- */
    var pipe = ov.pipeline.map(function (stage) {
      return '<button type="button" class="ov-pipe-cell" data-go-module="action" ' +
        'aria-label="' + esc(stage.label) + ': ' + stage.count + '. Open Today">' +
        '<strong>' + stage.count + '</strong><span>' + esc(stage.label) + '</span></button>';
    }).join('');
    var health = null;
    try { health = Core.stockHealth(state); } catch (e) { health = null; }
    var lowRows = health ? health.lowest.filter(function (r) { return r.available <= 2; }).slice(0, 4) : [];
    var lowHtml = lowRows.length ? lowRows.map(function (r) {
      var p = productById(r.productId);
      var img = p ? productImage(p) : null;
      return '<div class="ov-row">' +
        (img ? '<img class="ov-thumb" src="' + esc(img) + '" alt="" loading="lazy">'
             : iconChip('i-box', 'amber')) +
        '<span class="ov-row-main"><strong>' + esc(r.name) + '</strong><span>Size ' +
        esc(r.size || '\u2014') + ' \u00b7 ' + r.available + ' left</span></span></div>';
    }).join('') : '<p class="muted small">Nothing is running low.</p>';

    var boxes = {
      attention: box('attention', 'Needs attention', attentionHtml, '', 'i-bolt', 'amber',
        viewAll('action', 'Today')),
      money: box('money', 'Money received',
        kpiInner(ov.moneyReceived,
          'Advance ' + money(ov.advanceReceived) + ' \u00b7 Delivery ' +
          money(ov.collectedOnDelivery) + ' \u00b7 Prepaid ' + money(ov.prepaidReceived),
          spark(series.map(function (d) { return d.total; }), '#C46A7E')),
        'ov-kpi ov-kpi-rose', 'i-products', 'rose'),
      advance: box('advance', 'Advance still to come',
        kpiInner(ov.advanceStillToCome,
          plural(ov.advancePendingCount, 'order', 'orders') + ' waiting'),
        'ov-kpi ov-kpi-amber', 'i-card', 'amber'),
      collect: box('collect', 'To collect on delivery',
        kpiInner(ov.toCollectOnDelivery,
          plural(ov.codPendingCount, 'parcel', 'parcels') + ' shipped or delivered'),
        'ov-kpi ov-kpi-green', 'i-shipping', 'green'),
      total: box('total', 'Total order value',
        kpiInner(ov.totalOrderValue,
          plural(ov.orderCount, 'order', 'orders') + ' in all',
          spark(orderValueByDay, '#8A6BC4')),
        'ov-kpi ov-kpi-lilac', 'i-chart', 'purple'),
      best: box('best', 'Top products', collections, '', 'i-reviews', 'amber',
        viewAll('products')),
      journey: box('journey', 'Order journey',
        '<div class="ov-pipe">' + pipe + '</div>'),
      money7: box('money7', 'Money received \u2014 last 7 days', money7Inner, '', 'i-chart', 'rose',
        viewAll('finance', 'Finance')),
      donut: box('donut', 'Orders status', donutHtml, '', '', '',
        viewAll('orders')),
      customers: box('customers', 'New customers', customersHtml, '', 'i-customers', 'green',
        viewAll('customers')),
      recent: box('recent', 'Recent orders', recentHtml, '', 'i-bolt', 'rose',
        viewAll('orders')),
      stock: box('stock', 'Stock finishing', lowHtml +
        (canViewModule('inventory')
          ? '<button type="button" class="btn btn-ghost btn-sm ov-card-btn" data-go-module="inventory">Open Inventory</button>' : ''))
    };
    var gridHtml = OV_DEFAULT.map(function (it) {
      return boxes[it[0]].replace('data-ov-box="' + it[0] + '"',
        'data-ov-box="' + it[0] + '" data-size="' + it[1] + '"');
    }).join('');
    var summaryParts = [];
    if (ov.advancePendingCount) summaryParts.push(plural(ov.advancePendingCount, 'advance', 'advances') + ' waiting');
    if (toPack) summaryParts.push(toPack + ' to pack');
    if (toShip) summaryParts.push(toShip + ' to dispatch');
    var summary = summaryParts.length ? summaryParts.join(' \u00b7 ') : 'All caught up';
    var leaf = '<svg class="ov-leaf" viewBox="0 0 90 110" aria-hidden="true">' +
      '<path d="M8 108 C14 70 30 34 62 8" fill="none" stroke="#7A9B6D" stroke-width="2"/>' +
      '<path d="M20 78 C6 74 2 60 4 48 C16 50 24 62 20 78Z" fill="#9DB98F" opacity=".65"/>' +
      '<path d="M30 56 C18 48 16 34 20 24 C30 30 34 44 30 56Z" fill="#87A878" opacity=".6"/>' +
      '<path d="M44 36 C36 24 38 12 44 4 C52 12 52 26 44 36Z" fill="#9DB98F" opacity=".55"/>' +
      '<path d="M26 88 C36 82 48 84 54 92 C46 100 32 100 26 88Z" fill="#87A878" opacity=".5"/></svg>';
    return '<div class="ov">' +
      '<div class="ov-head">' + leaf + '<div><h1>Overview</h1>' +
      '<p>Your business at a glance \u00b7 ' + esc(fmtDate(todayStr())) +
      ' \u00b7 ' + esc(summary) + '</p></div>' +
      '<button type="button" class="ov-range" data-go-module="finance">' +
      '<svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg>Last 7 days</button></div>' +
      '<div class="ov-grid">' + gridHtml + '</div></div>';
  }

  /* ---------- Today (work only — no money on this screen) ----------
     Locked 2026-12-12/13: queues in journey order, compact row =
     title + one sub-line + one button. Money figures live on
     Overview/Finance; nothing here renders a rupee amount. */
  function todayOrderTitle(o) {
    var cust = customerById(o.customerId);
    var first = arr(o.items)[0] || {};
    return (cust ? cust.name : 'Customer') + ' · ' +
      (first.name || 'Order') + (first.size ? ' ' + first.size : '');
  }
  function todayRow(title, sub, buttonHtml) {
    return '<div class="td-row"><span class="td-row-main"><strong>' + esc(title) +
      '</strong><span>' + esc(sub) + '</span></span>' + buttonHtml + '</div>';
  }
  function todayQueue(numLabel, title, rows, moreCount, moreModule, emptyText) {
    return '<section class="card td-card"><h2>' + esc(numLabel) + ' · ' + esc(title) +
      ' <span class="td-count">· ' + (rows.total) + '</span></h2>' +
      (rows.html || '<p class="muted small">' + esc(emptyText) + '</p>') +
      (moreCount > 0
        ? '<button type="button" class="btn btn-ghost btn-sm td-more" data-go-module="' +
          moreModule + '">And ' + moreCount + ' more</button>'
        : '') +
      '</section>';
  }
  function viewAction() {
    var orders = arr(state.orders).slice().sort(function (a, b) {
      return String(a.createdAt).localeCompare(String(b.createdAt)) ||
        String(a.id).localeCompare(String(b.id));
    });
    var canOrders = canViewModule('orders');
    var canReturns = canViewModule('returns');
    var advanceRoles = ['owner', 'manager', 'staff', 'sales', 'warehouse'];
    var canAdvance = advanceRoles.indexOf(currentRole()) !== -1 && !ui.previewRole &&
      !isReadOnly();
    function openOrderBtn(o, text) {
      return '<button type="button" class="btn btn-ghost btn-sm" data-pending-nav="orders" ' +
        'data-pending-filter="" data-pending-id="' + esc(o.id) + '">' + esc(text || 'Open') + '</button>';
    }
    function rowsOf(list, renderRow) {
      return { total: list.length,
        html: list.slice(0, 3).map(renderRow).join('') };
    }
    var q1 = canOrders ? orders.filter(function (o) {
      return Core.advanceBlocking && Core.advanceBlocking(o) && o.status !== 'cancelled';
    }) : [];
    var q1Rows = rowsOf(q1, function (o) {
      var age = ageDays(o.createdAt);
      var sub = o.id + ' · ' + (age === null || age <= 0 ? 'waiting since today'
        : age === 1 ? 'waiting since yesterday' : 'waiting ' + age + ' days');
      /* C-5: two-step confirm (Q2 pattern) — first tap arms, second
         tap records. A stray tap can never create a false money
         record; there is no undo in core. No amount on Today. */
      if (o.codVerification === 'advance_paid_online') sub += ' · paid online';
      else if (o.channel === 'Website') sub += ' · online advance pending';
      if (ui.todayAdvanceId === o.id) sub += ' · tap Yes only if the money arrived';
      return todayRow(todayOrderTitle(o), sub, canAdvance
        ? (ui.todayAdvanceId === o.id
          ? '<button type="button" class="btn btn-primary btn-sm" data-order-action="mark_advance_received" data-advance-confirmed="1" data-order-id="' +
            esc(o.id) + '">Yes, received</button>'
          : '<button type="button" class="btn btn-primary btn-sm" data-today-advance="' +
            esc(o.id) + '">Advance received</button>')
        : openOrderBtn(o));
    });
    var q2 = canOrders ? orders.filter(function (o) {
      return o.status === 'new' && !(Core.advanceBlocking && Core.advanceBlocking(o));
    }) : [];
    var q2Rows = rowsOf(q2, function (o) {
      var info = Core.advanceInfo ? Core.advanceInfo(o) : { status: 'legacy-na' };
      var sub = o.id + ' · ' + (info.status === 'received' ? 'advance received · check size + address'
        : o.paymentMethod === 'Prepaid'
          ? (o.paymentStatus === 'paid' ? 'prepaid received · check size + address'
            : 'prepaid payment pending')
          : 'check size + address with customer');
      var btn;
      if (o.paymentMethod === 'Prepaid' && o.paymentStatus !== 'paid') {
        btn = openOrderBtn(o, 'Review');
      } else if (ui.todayConfirmId === o.id) {
        btn = '<button type="button" class="btn btn-primary btn-sm" data-order-action="confirm" data-order-id="' +
          esc(o.id) + '">Customer said yes</button>';
      } else {
        btn = '<button type="button" class="btn btn-primary btn-sm" data-today-confirm="' +
          esc(o.id) + '">Confirm</button>';
      }
      return todayRow(todayOrderTitle(o), sub, btn);
    });
    /* C-6: confirmed + advance-pending lives in Q1 only, not Q3 too. */
    var q3 = canOrders ? orders.filter(function (o) {
      return o.status === 'confirmed' &&
        !(Core.advanceBlocking && Core.advanceBlocking(o));
    }) : [];
    var q3Rows = rowsOf(q3, function (o) {
      var avail = {};
      try { avail = Core.orderActionAvailability(state, o) || {}; } catch (e) { avail = {}; }
      var pack = avail.pack || {};
      var sub = o.id + ' · ' + (pack.allowed ? 'confirmed · ready to pack'
        : String(pack.reason || 'not ready to pack').replace(/Rs [0-9,]+/g, 'the amount'));
      return todayRow(todayOrderTitle(o), sub, pack.allowed && !isReadOnly()
        ? '<button type="button" class="btn btn-primary btn-sm" data-order-action="pack" data-order-id="' +
          esc(o.id) + '">Packed</button>'
        : openOrderBtn(o, o.codVerified ? 'Open' : 'Verify COD'));
    });
    var q4 = canOrders ? orders.filter(function (o) { return o.status === 'packed'; }) : [];
    var q4Rows = rowsOf(q4, function (o) {
      var avail = {};
      try { avail = Core.orderActionAvailability(state, o) || {}; } catch (e) { avail = {}; }
      var ship = avail.ship || {};
      return todayRow(todayOrderTitle(o),
        o.id + ' · ' + (ship.allowed ? 'packed · ready to hand over'
          : String(ship.reason || 'not ready to dispatch').replace(/Rs [0-9,]+/g, 'the amount')),
        ship.allowed && !isReadOnly()
          ? '<button type="button" class="btn btn-primary btn-sm" data-order-action="ship" data-order-id="' +
            esc(o.id) + '">Dispatch</button>'
          : openOrderBtn(o));
    });
    var q5 = canReturns ? arr(state.returns).filter(function (r) {
      return r.status === 'pending_inspection';
    }) : [];
    var q5Rows = rowsOf(q5, function (r) {
      var cust = customerById(r.customerId);
      return todayRow((cust ? cust.name : 'Customer') + ' · exchange parcel',
        r.id + ' · order ' + r.orderId + ' · requested ' + fmtDate(r.requestedAt),
        '<button type="button" class="btn btn-primary btn-sm" data-pending-nav="returns" ' +
        'data-pending-filter="pending" data-pending-id="' + esc(r.id) + '">Check</button>');
    });
    var totalWork = q1.length + q2.length + q3.length + q4.length + q5.length;
    return '<div class="td">' +
      '<div class="ov-head"><h1>Today</h1><p>' +
      esc(fmtDate(todayStr())) + ' · ' + plural(totalWork, 'thing', 'things') + ' to do</p></div>' +
      '<div class="td-grid">' +
      todayQueue('1', 'Advance waiting', q1Rows, Math.max(0, q1.length - 3), 'orders',
        'No advance waiting.') +
      todayQueue('2', 'Confirm with customer', q2Rows, Math.max(0, q2.length - 3), 'orders',
        'Nothing to confirm.') +
      todayQueue('3', 'Pack today', q3Rows, Math.max(0, q3.length - 3), 'orders',
        'Nothing to pack.') +
      todayQueue('4', 'Dispatch', q4Rows, Math.max(0, q4.length - 3), 'shipping',
        'Nothing to dispatch.') +
      todayQueue('5', 'Exchange check', q5Rows, Math.max(0, q5.length - 3), 'returns',
        'No exchange parcel waiting.') +
      '</div>' + myQueueSection() + '</div>';
  }

  /* ---------- Lane 2: notifications, digest, guard, saved views,
     festival banner, Copilot drafts (logic in core.js) ---------- */
  function currentRole() { return currentUser ? currentUser.role : 'viewer'; }
  /* E2: visibility follows the previewed role; real role only for
     mutations/server identity (callCore, actor fields). */
  function effectiveRole() { return ui.previewRole || currentRole(); }
  function currentName() {
    return (currentUser && currentUser.name) || ui.signedInName || 'Admin';
  }
  /* Role gates mirroring the server (worker.js authorizeNonOwnerPut):
     money transitions owner/staff/sales/warehouse (server replays the
     finance records); approvals owner/manager; settings owner. */
  function canMoney() {
    return ['owner', 'staff', 'sales', 'warehouse'].indexOf(currentRole()) !== -1 && !ui.previewRole;
  }
  function canApprove() {
    return ['owner', 'manager'].indexOf(currentRole()) !== -1 && !ui.previewRole;
  }
  function isOwnerRole() { return currentRole() === 'owner' && !ui.previewRole; }
  function evidenceBtn(e) {
    return '<button type="button" class="btn btn-ghost btn-sm" data-evidence-module="' +
      esc(e.module) + '" data-evidence-ref="' + esc(e.refId) + '">' + esc(e.label) +
      sampleSuffix(e) + '</button>';
  }
  function festivalBannerHtml() {
    if (!Core.festivalStatus) return '';
    var f;
    try { f = Core.festivalStatus(state); } catch (e) { return ''; }
    if (!f.enabled) return '';
    return '<div class="festival-banner" role="status"><strong>Festival mode</strong> ' +
      esc(f.banner) + '</div>';
  }
  function lane2ActionHtml() {
    /* Density C1: Notifications strip card removed from Action — bell badge
       + Notification Centre already carry it. Digest below stays. */
    var html = '';
    var digest = null;
    try { digest = Core.ownerExceptionDigest(state, effectiveRole()); } catch (e) { digest = null; }
    if (digest) {
      html += '<section class="card lane2-digest"><div class="ac-card-head"><h2>Needs attention</h2>' +
        '<span class="badge">Computed ' + esc(fmtDate(digest.generatedAt)) + '</span></div>' +
        (digest.sections.length
          ? '<div class="lane2-list">' + digest.sections.map(function (s) {
              return '<div class="lane2-row"><div class="lane2-main"><strong>' + esc(s.title) +
                '</strong><span class="muted small">' + plural(s.count, 'record', 'records') +
                (s.amount != null ? ' · ' + money(s.amount) : '') + ' — ' + esc(s.detail) +
                '</span><span class="lane2-evidence">' + s.evidence.map(evidenceBtn).join(' ') +
                '</span></div><button type="button" class="btn btn-ghost btn-sm" data-go-module="' +
                esc(s.module) + '">Open</button></div>';
            }).join('') + '</div>'
          : emptyBox('Nothing needs attention right now.')) +
        '</section>';
    }
    return html;
  }
  function viewNotifications() {
    var nc = Core.notificationCentre(state, { roleKey: effectiveRole(), userName: currentName() });
    /* Alert-fatigue grouping: same kind = one compact group card with its
       own unread count, so a large unread total reads as a few queues. */
    var groupLabels = { order_new: 'New orders to confirm', payment_exception: 'Payments needing action',
      refund_pending: 'Refund to pay', return_pending: 'Returns waiting to check',
      shipment_ndr: 'Failed deliveries', shipment_rto: 'RTO in progress',
      chat_unread: 'Unread messages', lead_action: 'Leads needing action',
      task_overdue: 'Overdue tasks', low_stock: 'Stock', order_guard: 'Order guard reviews',
      festival: 'Festival mode' };
    var groups = [], byKind = {};
    nc.items.forEach(function (n) {
      if (!byKind[n.kind]) { byKind[n.kind] = { kind: n.kind, items: [] }; groups.push(byKind[n.kind]); }
      byKind[n.kind].items.push(n);
    });
    function notifRow(n) {
      var kind = n.severity === 'high' ? 'bad' : n.severity === 'medium' ? 'warn' : '';
      return '<article class="notif-row' + (n.read ? ' lane2-read' : '') + '">' +
        '<div class="notif-main"><span class="row-title">' + esc(n.title) + '</span> ' +
        badge(label(n.severity), kind) + demoBadge(n) +
        (n.read ? ' ' + badge('Read', 'ok') : '') +
        '<div class="muted small">' + esc(n.detail) +
        (n.at ? ' · ' + esc(fmtDate(n.at)) : '') + '</div></div>' +
        '<div class="notif-actions">' + evidenceBtn({ label: 'Open', module: n.module, refId: n.refId }) +
        (n.read || isReadOnly() ? '' :
          '<button type="button" class="btn btn-ghost btn-sm" data-notif-read="' + esc(n.id) + '">Mark read</button>') +
        '</div></article>';
    }
    var rows = groups.map(function (g) {
      var unread = g.items.filter(function (n) { return !n.read; }).length;
      var worst = g.items.some(function (n) { return n.severity === 'high'; }) ? 'bad' : 'warn';
      return '<section class="card notif-group"><div class="notif-head"><h2>' +
        esc(groupLabels[g.kind] || label(g.kind)) + '</h2>' +
        badge(String(g.items.length), worst) +
        '<span class="muted small">' + (unread ? unread + ' unread' : 'all read') + '</span></div>' +
        g.items.map(notifRow).join('') + '</section>';
    }).join('');
    var unreadHigh = nc.items.filter(function (n) { return !n.read && n.severity === 'high'; }).length;
    var unreadMed = nc.items.filter(function (n) { return !n.read && n.severity === 'medium'; }).length;
    return pageHead('Notification Centre',
        'Computed from current records for your role. Nothing is sent externally.' +
        sampleMixNote()) +
      '<div class="toolbar"><span class="muted small"><strong>' + nc.unreadCount + ' unread</strong>' +
      (nc.unreadCount ? ' (' + unreadHigh + ' high, ' + unreadMed + ' medium)' : '') +
      ' of ' + plural(nc.totalCount, 'notification', 'notifications') + ' in ' + plural(groups.length, 'group', 'groups') +
      (nc.totalCount > nc.items.length ? ' (showing first ' + nc.items.length + ')' : '') +
      '</span>' + (nc.unreadCount && !isReadOnly()
        ? '<button type="button" class="btn btn-primary btn-sm" data-notif-read-all="1">' +
          (nc.totalCount > nc.items.length ? 'Mark shown read' : 'Mark all read') + '</button>' : '') +
      '</div>' +
      (rows ? '<div class="notif-groups">' + rows + '</div>'
        : emptyBox('No notifications from the current records for your role.')) +
      '';
  }
  function guardVisible() {
    return effectiveRole() !== 'warehouse' && effectiveRole() !== 'viewer';
  }
  function orderGuardOf(o) {
    if (!guardVisible() || !Core.orderGuard) return null;
    try { return Core.orderGuard(state, o); } catch (e) { return null; }
  }
  function guardBadge(o) {
    var g = orderGuardOf(o);
    if (!g || g.level === 'clear' || g.level === 'low') return '';
    return ' ' + badge('Check: ' + plural(g.flags.length, 'flag', 'flags'),
      g.level === 'high' ? 'bad' : 'warn');
  }
  function guardHtml(o) {
    var g = orderGuardOf(o);
    if (!g) return '';
    if (!g.flags.length) {
      return '<h2>Order checks</h2><p class="muted small">Address, duplicate and past-return checks are clear on this order.</p>';
    }
    return '<h2>Order checks — review before dispatch</h2><ul class="timeline">' +
      g.flags.map(function (f) {
        return '<li>' + badge(label(f.severity), f.severity === 'high' ? 'bad' : f.severity === 'medium' ? 'warn' : '') +
          ' <strong>' + esc(f.label) + '</strong> — ' + esc(f.detail) +
          ' <span class="muted small">' + esc(f.evidence.join(', ')) + '</span></li>';
      }).join('') + '</ul>';
  }
  function codSignalsHtml(o) {
    if (!isCod(o) || !Core.codRisk) return '';
    var risk;
    try { risk = Core.codRisk(state, o); } catch (e) { return ''; }
    if (!risk) return '';
    return '<h2>COD checks</h2>' + (risk.reasons && risk.reasons.length
      ? '<ul class="timeline">' + risk.reasons.map(function (r) {
          return '<li>+' + r.points + ' ' + esc(r.evidence) + '</li>';
        }).join('') + '</ul><p class="muted small">Risk score ' + risk.score +
        ' · ' + esc(label(risk.band)) + (risk.managerConfirmRequired ? ' · manager must confirm' : '') + '.</p>'
      : '<p class="muted small">No COD warning signs on record.</p>');
  }
  function currentFilters(module) {
    var map = {
      orders: { orderFilter: ui.orderFilter }, returns: { returnFilter: ui.returnFilter },
      leads: { leadFilter: ui.leadFilter }, tasks: { taskFilter: ui.taskFilter },
      shipping: { shipTab: ui.shipTab }, support: { issueFilter: ui.issueFilter },
      inventory: { invLowOnly: !!ui.invLowOnly, invConfirmOnly: !!ui.invConfirmOnly, invSearch: ui.invSearch || '' },
      reviews: { reviewFilter: ui.reviewFilter }, purchases: { purchaseFilter: ui.purchaseFilter },
      inbox: { inboxFilter: ui.inboxFilter }
    };
    return map[module] || {};
  }
  function applySavedFilters(module, filters) {
    var f = filters || {};
    if (module === 'orders' && f.orderFilter) ui.orderFilter = f.orderFilter;
    if (module === 'returns' && f.returnFilter) ui.returnFilter = f.returnFilter;
    if (module === 'leads' && f.leadFilter) ui.leadFilter = f.leadFilter;
    if (module === 'tasks' && f.taskFilter) ui.taskFilter = f.taskFilter;
    if (module === 'shipping' && f.shipTab) ui.shipTab = f.shipTab;
    if (module === 'support' && f.issueFilter) ui.issueFilter = f.issueFilter;
    if (module === 'reviews' && f.reviewFilter) ui.reviewFilter = f.reviewFilter;
    if (module === 'purchases' && f.purchaseFilter) ui.purchaseFilter = f.purchaseFilter;
    if (module === 'inbox' && f.inboxFilter) ui.inboxFilter = f.inboxFilter;
    if (module === 'inventory') {
      ui.invLowOnly = !!f.invLowOnly; ui.invConfirmOnly = !!f.invConfirmOnly;
      ui.invSearch = f.invSearch || ''; ui.invPage = 1;
    }
  }
  function savedViewsBar(module) {
    if (!Core.listSavedViews) return '';
    var views = [];
    try { views = Core.listSavedViews(state, module); } catch (e) { views = []; }
    var chips = views.map(function (v) {
      var mine = v.createdBy === currentName() || effectiveRole() === 'owner';
      return '<span class="saved-view-chip"><button type="button" class="chip" data-saved-view="' +
        esc(v.id) + '" data-saved-module="' + esc(module) + '" title="Saved by ' +
        esc(v.createdBy) + '">' + esc(v.name) + '</button>' +
        (mine && !isReadOnly()
          ? '<button type="button" class="chip saved-view-del" data-saved-view-del="' + esc(v.id) +
            '" aria-label="Delete saved view ' + esc(v.name) + '">×</button>' : '') + '</span>';
    }).join('');
    if (!views.length) {
      /* No saved-views bar when no saved views exist. The save form only
         appears once the user has actually changed a filter, so the first
         view can still be created without a permanent pill on every screen. */
      var defaults = { orders: 'all', returns: 'all', leads: 'all', tasks: 'all',
        shipping: 'to-pack', support: 'open', reviews: 'all', purchases: 'all', inbox: 'all' };
      var cur = currentFilters(module);
      var active = Object.keys(cur).some(function (k) {
        return module === 'inventory' ? !!cur[k] : cur[k] !== defaults[module];
      });
      if (isReadOnly() || !active) return '';
    }
    return '<details class="saved-views"><summary>' +
      (views.length ? 'Saved views (' + views.length + ')' : 'Save this filter view') + '</summary>' +
      '<div class="saved-views-body"><span class="muted small">Team views: visible to everyone who can open this module; only the creator or the owner can delete one.</span>' +
      (chips || '<span class="muted small">Save the current filters as a view.</span>') +
      (isReadOnly() ? '' :
        '<form class="inline-form saved-view-form" data-saved-view-form="' + esc(module) + '">' +
        '<label class="sr-only" for="sv-' + esc(module) + '">Saved view name</label>' +
        '<input id="sv-' + esc(module) + '" name="name" type="text" maxlength="60" placeholder="Name this filter view" required>' +
        '<button type="submit" class="btn btn-ghost btn-sm">Save filters</button></form>') +
      '</div></details>';
  }
  function copilotDraftsHtml() {
    var drafts = arr(state.settings && state.settings.copilotDrafts).slice().reverse();
    var open = drafts.filter(function (d) { return d.status === 'draft'; }).length;
    var rows = drafts.slice(0, 20).map(function (d) {
      var kind = d.status === 'approved' ? 'ok' : d.status === 'rejected' ? 'bad' : 'warn';
      return '<article class="row-card"><div class="row-head"><div><span class="row-title">' +
        esc(d.title) + '</span> ' + badge(label(d.status), kind) +
        '<div class="muted small">Proposed by ' + esc(d.createdBy) + ' · ' + esc(fmtDate(d.createdAt)) +
        (d.decidedBy ? ' · decided by ' + esc(d.decidedBy) + ' · ' + esc(fmtDate(d.decidedAt)) : '') +
        '</div></div></div><p class="muted small">' + esc(d.body) + '</p>' +
        '<div class="actions">' + arr(d.evidence).map(evidenceBtn).join(' ') +
        (d.status === 'draft' && effectiveRole() === 'owner' && !isReadOnly()
          ? '<button type="button" class="btn btn-primary btn-sm" data-draft-decide="approved" data-draft-id="' +
            esc(d.id) + '">Approve (records decision only)</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-draft-decide="rejected" data-draft-id="' +
            esc(d.id) + '">Reject</button>'
          : d.status === 'draft'
            ? '<span class="muted small">Owner approval required. Approval never executes the action.</span>' : '') +
        '</div></article>';
    }).join('');
    return '<section class="section"><div class="ac-card-head"><h2>Action drafts (' + open +
      ' awaiting owner approval)</h2>' +
      (isReadOnly() ? '' :
        '<button type="button" class="btn btn-ghost btn-sm" data-draft-generate="1">Generate drafts from records</button>') +
      '</div><p class="muted small">Drafts are proposals computed from records. ' +
      'Approving records the owner decision in the audit log — it never sends a message, ' +
      'moves money, or changes an order. Do the approved action in its module.</p>' +
      (rows ? '<div class="row-list">' + rows + '</div>'
        : emptyBox('No action drafts yet. Generate drafts from current records.')) + '</section>';
  }
  function festivalSettingsHtml() {
    var f = (state.settings && state.settings.festival) || {};
    var status = null;
    try { status = Core.festivalStatus(state); } catch (e) { status = null; }
    if (!isOwnerRole()) return '<section class="section card"><h2>Festival mode</h2>' +
      '<p class="muted small">Festival mode is owner-only. Current state: ' +
      esc(status && status.enabled ? status.banner : 'off') + '</p></section>';
    return '<section class="section card"><h2>Festival mode</h2>' +
      '<p class="muted small">Internal admin banner with cutoff/capacity state. ' +
      'It is not published to the storefront and does not block orders.</p>' +
      (status && status.enabled ? '<p class="muted small">' + esc(status.banner) + '</p>' : '') +
      '<form id="festival-form" class="form-grid">' +
      '<div><label for="fest-enabled">Festival mode</label><select id="fest-enabled">' +
      '<option value="off"' + (!f.enabled ? ' selected' : '') + '>Off</option>' +
      '<option value="on"' + (f.enabled ? ' selected' : '') + '>On</option></select></div>' +
      '<div><label for="fest-name">Festival name</label><input id="fest-name" type="text" maxlength="80" value="' +
      esc(f.name || '') + '" placeholder="e.g. Diwali"></div>' +
      '<div><label for="fest-starts">Starts</label><input id="fest-starts" type="date" value="' +
      esc(f.startsDate || '') + '"></div>' +
      '<div><label for="fest-cutoff">Order cutoff date</label><input id="fest-cutoff" type="date" value="' +
      esc(f.cutoffDate || '') + '"></div>' +
      '<div><label for="fest-capacity">Capacity (orders, blank = not set)</label>' +
      '<input id="fest-capacity" type="number" min="1" max="100000" step="1" value="' +
      esc(f.capacityOrders == null ? '' : f.capacityOrders) + '"></div>' +
      '</div><div class="actions"><button type="submit" class="btn btn-primary">Save festival mode</button></div></form></section>';
  }

  /* ---------- Orders ---------- */
  function isCod(order) { return /cod|cash/.test(norm(order.paymentMethod)); }
  /* ---------- Lane 1 operations UI (COD desk, bulk/pick/print, NDR,
     day-close, My Queue, returns QC/exchange hold). Logic in core.js;
     this layer only renders records + evidence and calls core. ------- */
  function opsRole() {
    return (typeof currentRole === 'function') ? currentRole()
      : (currentUser ? currentUser.role : 'viewer');
  }
  function activeStaff() {
    return arr(state.staff).filter(function (m) { return m.status === 'active'; });
  }
  function slaChip(record, hours) {
    if (!Core.slaStatus) return '';
    var s;
    try { s = Core.slaStatus(record, { now: todayStr(), slaHours: hours }); }
    catch (e) { return ''; }
    if (!s || s.status === 'unknown' || s.status === 'closed') return '';
    var kind = s.status === 'breached' ? 'bad' : (s.status === 'due-soon' ? 'warn' : 'ok');
    return ' ' + badge('SLA ' + label(s.status), kind);
  }
  function assignControl(kind, record, hours, ctrlOpts) {
    var staff = activeStaff();
    var current = record.assignedTo || record.assignee || '';
    var known = staff.some(function (m) { return current === m.name || current === m.id; });
    var opts = '<option value="">Unassigned</option>' +
      (current && !known ? '<option value="' + esc(current) + '" selected>' + esc(current) + ' (inactive — current assignee)</option>' : '') +
      staff.map(function (m) {
      return '<option value="' + esc(m.id) + '"' +
        (current === m.name ? ' selected' : '') + '>' + esc(m.name) +
        ' (' + esc(label(m.roleKey)) + ')</option>';
    }).join('');
    return '<span class="ops-assign">' + ((ctrlOpts && ctrlOpts.compact) ? '' :
      '<span class="muted small">Assigned: ' + esc(current || 'nobody') + '</span>' +
      slaChip(record, hours || 24)) +
      (isReadOnly() || (kind === 'order' && effectiveRole() === 'support') ? '' :
        ' <label class="sr-only" for="assign-' + esc(kind) + '-' + esc(record.id) +
        '">Assign ' + esc(record.id) + '</label>' +
        '<select id="assign-' + esc(kind) + '-' + esc(record.id) + '" data-assign-select="' +
        esc(kind) + ':' + esc(record.id) + '">' + opts + '</select>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-assign-btn="' +
        esc(kind) + ':' + esc(record.id) + '">Assign</button>') + '</span>';
  }
  function phoneLinks(order, cust) {
    // L-fix: preview/seed records must never dial/message a real number.
    if (IS_REVIEW_BUILD || ui.previewRole || order.demo || (cust && cust.demo)) {
      return '<span class="muted small">Call / WhatsApp disabled in preview.</span>';
    }
    var raw = order.customerPhone || (cust && cust.phone) || '';
    var digits = String(raw).replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      return '<span class="muted small">Phone not available for your role / not on record.</span>';
    }
    var advStill = advanceStill(order);
    var text = encodeURIComponent('Hello, please confirm your Cash on Delivery order ' +
      order.id + '. ' +
      (advStill > 0
        ? 'Advance ₹' + advStill + ' still to come, then ₹' +
          collectOnDelivery(order) + ' to collect on delivery.'
        : '₹' + collectOnDelivery(order) + ' to collect on delivery.') +
      ' Reply Confirm, Change address, or Cancel.');
    return '<a class="btn btn-ghost btn-sm" href="tel:+91' + digits + '">Call ' +
      esc(raw) + '</a> ' +
      '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" aria-label="WhatsApp (opens app)" title="WhatsApp (opens app)" href="https://wa.me/91' +
      digits + '?text=' + text + '">WhatsApp (app)</a>';
  }
  function codDeskSection() {
    if (!Core.codDeskQueue) return '';
    var queue = [], metrics = null;
    try { queue = Core.codDeskQueue(state); metrics = Core.codConfirmationMetrics(state); }
    catch (e) { return ''; }
    var codQ = (ui.codDeskSearch || '').trim().toLowerCase();
    var filtered = codQ ? queue.filter(function (row) {
      var cust = row.customer;
      return (row.order.id + ' ' + (cust ? cust.name : '') + ' ' +
        (cust ? cust.city || '' : '')).toLowerCase().indexOf(codQ) !== -1;
    }) : queue;
    var codPg = pageSlice(filtered, (ui.listPage && ui.listPage.coddesk) || 1, 10);
    if (ui.listPage) ui.listPage.coddesk = codPg.page;
    var shown = codPg.items;
    var rows = shown.map(function (row) {
      var o = row.order, cust = row.customer, conf = row.confirmation;
      var last = conf.attempts.length ? conf.attempts[conf.attempts.length - 1] : null;
      var riskKind = row.risk.band === 'high' ? 'bad' : (row.risk.band === 'medium' ? 'warn' : 'ok');
      return '<article class="row-card ops-cod-row" data-row-id="' + esc(o.id) + '">' +
        '<div class="cod-top"><span class="row-title">' + esc(o.id) + '</span> ' +
        badge(label(o.status)) + demoBadge(o) +
        '<span class="cod-due"><strong>' + esc(collectBreakupText(o)) +
        '</strong></span></div>' +
        '<div class="muted small cod-meta">' + esc(cust ? cust.name : 'Unknown customer') +
        (cust && cust.city ? ' · ' + esc(cust.city) : '') + ' · ' +
        fmtDate(o.createdAt) + ' · ' + row.ageDays + 'd waiting · ' +
        arr(o.items).map(function (it) {
          return esc(it.name || it.productId) + ' (' + esc(it.size) + ' × ' + num(it.qty) + ')';
        }).join(', ') + ' ' + badge(row.risk.band === 'high' ? 'Check carefully' : row.risk.band === 'medium' ? 'Some care' : 'Looks fine', riskKind) +
        (row.risk.managerConfirmRequired ? ' ' + badge('Manager must confirm', 'bad') : '') + '</div>' +
        (row.risk.reasons.length
          ? '<details class="ops-why"><summary>Why this needs care</summary><ul class="ops-evidence">' +
            row.risk.reasons.map(function (r) {
              return '<li>' + esc(r.evidence) + '</li>';
            }).join('') + '</ul></details>'
          : '') +
        '<p class="muted small ops-attempts">Attempts: ' + conf.attempts.length +
        (last ? ' · last: ' + esc(label(last.outcome)) + ' via ' + esc(label(last.channel)) +
          ' on ' + fmtDate(last.at) + ' by ' + esc(last.by || '—') : ' · none yet') +
        (conf.nextRetryAt ? ' · retry ' + esc(fmtDate(conf.nextRetryAt)) : '') +
        ' · COD confirmation: ' + esc(label(conf.status)) +
        ' · Assigned: ' + esc(o.assignedTo || o.assignee || 'nobody') + slaChip(o, 24) + '</p>' +
        '<div class="cod-actions">' + phoneLinks(o, cust) +
        (isReadOnly() || effectiveRole() === 'support'
          ? '<span class="muted small">COD confirmation logging is not available for the Support role.</span>' :
          '<details class="ops-log"><summary>Log attempt</summary>' +
          '<form class="ops-form" data-cod-attempt-form="' + esc(o.id) + '">' +
          '<label>Channel<select name="channel" aria-label="Channel"><option value="call">Call</option>' +
          '<option value="whatsapp">WhatsApp (manual)</option><option value="in-person">In person</option></select></label>' +
          '<label>Outcome<select name="outcome" aria-label="Outcome">' +
          [['confirmed', 'Customer confirmed'], ['no-answer', 'No answer'],
           ['wrong-number', 'Wrong number'], ['retry-later', 'Retry later'],
           ['address-fixed', 'Address fixed'], ['cancelled-by-customer', 'Customer cancelled']]
            .map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') +
          '</select></label>' +
          '<label>Note<input name="note" type="text" maxlength="300" aria-label="Note" placeholder="What did the customer say?"></label>' +
          '<label>Retry date<input name="nextRetryAt" type="date" aria-label="Retry date"></label>' +
          '<details class="ops-fix"><summary>Address fix (only for “Address fixed”)</summary>' +
          '<label>Address<input name="fixAddress" type="text" maxlength="300"></label>' +
          '<label>City<input name="fixCity" type="text" maxlength="80"></label>' +
          '<label>PIN<input name="fixPin" type="text" inputmode="numeric" maxlength="6"></label></details>' +
          '<button type="submit" class="btn btn-primary btn-sm">Save attempt</button></form></details>') +
        '</div></article>';
    }).join('');
    return '<section class="section ops-section" id="cod-desk"><div class="row-head cod-desk-head">' +
      '<h2><span class="cod-head-full">COD Confirmation Desk (' + queue.length + ' to confirm)</span>' +
      '<span class="cod-head-short">COD desk · ' + queue.length + ' to confirm</span></h2>' +
      (metrics ? '<details class="why-note"><summary>How it works</summary><p class="muted small">No confirmation, no dispatch. WhatsApp API not connected \u2014 links open the app on this device. Sorted by risk, then wait. Attempts logged: ' + metrics.attempts +
        ' · desk-confirmed: ' + (metrics.deskConfirmed != null ? metrics.deskConfirmed : metrics.confirmed) +
        ' · pre-desk confirmed (no attempt log): ' + (metrics.legacyConfirmed || 0) +
        (metrics.confirmationRatePct != null
          ? ' · desk confirmation rate ' + metrics.confirmationRatePct + '%' : ' · desk confirmation rate: no desk-resolved cases yet') +
        (metrics.attemptsPerConfirmed != null
          ? ' · ' + metrics.attemptsPerConfirmed + ' attempts/confirmed' : '') +
        ' · cancelled at confirmation: ' + metrics.cancelledByCustomer +
        ' · unreachable: ' + metrics.unreachable +
        '. Rate counts desk-resolved confirmations only; pre-desk confirmations are excluded from the rate.</p></details>' : '') + '</div>' +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="cod-desk-search">Search COD desk</label>' +
      '<input id="cod-desk-search" type="search" placeholder="Search name or order…" value="' +
      esc(ui.codDeskSearch || '') + '"></div></div>' +
      (rows ? '<div class="row-list">' + rows + '</div>' +
        pagerHtml('coddesk', codPg.page, filtered.length, 10)
        : emptyBox(codQ ? 'No COD order matches this search.' : 'No COD orders waiting for confirmation.')) + '</section>';
  }
  function bulkBarHtml(scope) {
    if (isReadOnly()) return '';
    var staffOpts = '<option value="">Assign selected to…</option>' + activeStaff().map(function (m) {
      return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>';
    }).join('');
    return '<details class="ops-bulk" data-bulk-wrap><summary data-bulk-summary>' +
      'Bulk actions — tick orders first</summary>' +
      '<div class="toolbar ops-bulk-body" role="group" aria-label="Bulk actions">' +
      (scope === 'orders'
        ? '<button type="button" class="btn btn-primary btn-sm" data-bulk-action="confirm">Confirm selected</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-bulk-action="pack">Pack selected</button>'
        : '<button type="button" class="btn btn-primary btn-sm" data-bulk-action="pack">Pack selected</button>') +
      '<label class="sr-only" for="bulk-assign-' + scope + '">Bulk assign</label>' +
      '<select id="bulk-assign-' + scope + '" data-bulk-assign-select>' + staffOpts + '</select>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-bulk-assign>Assign selected</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-ops-print="pick">Pick list</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-ops-print="labels">Labels / packing slips</button>' +
      '<span class="muted small" data-bulk-result>' + esc(ui.bulkResult || '') +
      '</span></div></details>';
  }
  function opsPrintSection() {
    if (!ui.opsPrintMode || !Core.pickList) return '';
    var ids = arr(ui.opsPrintIds);
    var head = '<div class="toolbar ops-no-print"><strong>' +
      (ui.opsPrintMode === 'pick' ? 'Pick list' : 'Labels / packing slips') + '</strong>' +
      '<button type="button" class="btn btn-primary btn-sm" data-ops-do-print>Print</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-ops-print-close>Close print view</button>' +
      '<span class="muted small">Courier not connected — AWB is manual entry only.</span></div>';
    if (ui.opsPrintMode === 'pick') {
      var pick = Core.pickList(state, ids);
      return '<section class="section ops-print" id="ops-print">' + head +
        '<p class="muted small">' + plural(pick.orderIds.length, 'order', 'orders') + ', ' +
        plural(pick.totalUnits, 'piece', 'pieces') + '. Walk the shelf once, tick each line.' +
        (pick.skipped.length ? ' Skipped: ' + pick.skipped.map(function (s) {
          return esc(s.id) + ' (' + esc(s.reason) + ')'; }).join('; ') : '') + '</p>' +
        (pick.rows.length
          ? '<div class="table-wrap"><table><thead><tr><th>☐</th><th>Product</th><th>Size</th>' +
            '<th class="num">Qty</th><th>Orders</th></tr></thead><tbody>' +
            pick.rows.map(function (r) {
              return '<tr><td>☐</td><td>' + esc(r.name) + '</td><td>' + esc(r.size) +
                '</td><td class="num">' + r.qty + '</td><td>' + esc(r.orderIds.join(', ')) + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : emptyBox('Nothing pickable in the selection. Select confirmed orders first.')) +
        '</section>';
    }
    var slips = Core.packingSlips(state, ids);
    return '<section class="section ops-print" id="ops-print">' + head +
      (slips.length ? '<div class="ops-labels">' + slips.map(function (s) {
        if (!s.ok) return '<article class="ops-label">' + esc(s.id) + ' — ' + esc(s.error) + '</article>';
        var labOrd = orderById(s.id);
        if (labOrd && labOrd.status === 'cancelled')
          return '<article class="ops-label"><strong>' + esc(s.id) + ' — cancelled order. Do not print a label or dispatch.</strong></article>';
        if (labOrd && labOrd.paymentMethod === 'Prepaid' && labOrd.paymentStatus !== 'paid')
          return '<article class="ops-label"><strong>' + esc(s.id) + ' — prepaid payment not received. Do not dispatch until payment arrives.</strong></article>';
        return '<article class="ops-label"><div class="row-head"><span class="row-title">' +
          esc(s.id) + '</span>' + sampleBadgeInline(s.demo) +
          '<strong>' + (s.paymentMethod === 'COD'
            ? esc(labOrd ? collectBreakupText(labOrd)
                : 'Collect on delivery ' + money(s.codDue))
            : 'Prepaid — paid') +
          '</strong></div>' +
          (labOrd && advanceStill(labOrd) > 0
            ? '<p><strong>Advance ' + money(advanceStill(labOrd)) +
              ' still to come — do not dispatch until it is received.</strong></p>'
            : '') +
          '<p><strong>' + esc(s.customerName || 'Name not available for your role') + '</strong>' +
          (s.phone ? ' · ' + esc(s.phone) : '') + '<br>' +
          (s.address ? esc(s.address) + '<br>' : '<span class="muted"><strong>Address missing — add the address before dispatch.</strong></span><br>') +
          esc(s.city || '') + (s.pin ? ' — ' + esc(s.pin) : '') + '</p>' +
          '<ul class="timeline">' + s.items.map(function (it) {
            return '<li>☐ ' + esc(it.name) + ' · size ' + esc(it.size) + ' · qty ' + num(it.qty) + '</li>';
          }).join('') + '</ul>' +
          '<p class="muted small">Total ' + money(s.total) + ' · AWB: ' +
          esc(s.awb || 'manual entry — courier not connected') + '</p></article>';
      }).join('') + '</div>'
        : emptyBox('Select orders first, then open labels.')) + '</section>';
  }
  function ndrOpsHtml(row) {
    var sh = row.shipment, o = row.order;
    if (!sh || sh.status !== 'ndr' || !Core.ndrQueue) return '';
    var q = Core.ndrQueue(state).filter(function (r) { return r.shipment.id === sh.id; })[0];
    if (!q) return '';
    return '<div class="ops-ndr"><p class="small"><strong>Delivery failed — ' +
      esc(label(q.reason || 'no reason')) + '</strong> · attempt ' + q.attempts + ' of 3' +
      (q.ageDays != null ? ' · waiting ' + plural(q.ageDays, 'day', 'days') : '') +
      (q.deadlineDate ? ' · decide by ' + fmtDate(q.deadlineDate) : '') + '</p>' +
      '<ul class="ops-evidence">' + q.playbook.map(function (step) {
        return '<li>' + esc(step) + '</li>'; }).join('') + '</ul>' +
      (q.log.length ? '<ul class="timeline">' + q.log.map(function (e) {
        return '<li>' + esc(label(e.outcome)) + ' via ' + esc(label(e.channel)) + ' · ' +
          fmtDate(e.at) + ' · ' + esc(e.by || '—') +
          (e.note ? ' — ' + esc(e.note) : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted small">No contact logged yet.</p>') +
      '<p>' + phoneLinks(o, q.customer) + '</p>' +
      (isReadOnly() ? '' :
        '<form class="ops-form" data-ndr-contact-form="' + esc(sh.id) + '">' +
        '<label>Channel<select name="channel"><option value="call">Call</option>' +
        '<option value="whatsapp">WhatsApp (manual)</option><option value="in-person">In person</option></select></label>' +
        '<label>Outcome<select name="outcome">' +
        [['customer-agreed-reattempt', 'Customer agreed reattempt'],
         ['address-corrected', 'Address corrected'], ['alternate-number', 'Alternate number'],
         ['redelivery-date', 'Redelivery date chosen'], ['unreachable', 'Still unreachable'],
         ['refused', 'Refused']]
          .map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') +
        '</select></label>' +
        '<label>Note<input name="note" type="text" maxlength="300"></label>' +
        '<label>Alternate phone<input name="alternatePhone" type="tel" maxlength="15"></label>' +
        '<label>Redelivery date<input name="redeliveryDate" type="date"></label>' +
        '<details class="ops-fix"><summary>Corrected address</summary>' +
        '<label>Address<input name="fixAddress" type="text" maxlength="300"></label>' +
        '<label>City<input name="fixCity" type="text" maxlength="80"></label>' +
        '<label>PIN<input name="fixPin" type="text" inputmode="numeric" maxlength="6"></label></details>' +
        '<label class="ops-check"><input name="reattempt" type="checkbox"> Reattempt now</label>' +
        '<button type="submit" class="btn btn-primary btn-sm">Save contact note</button></form>') +
      '</div>';
  }
  function returnOpsHtml(r) {
    var pending = r.status === 'pending_inspection';
    var hold = r.exchangeHold;
    var info = '';
    if (r.reasonCode) info += '<p class="muted small">Reason: ' + esc(label(r.reasonCode)) + '</p>';
    if (r.qc) {
      info += '<p class="muted small">QC by ' + esc(r.qc.checkedBy || '—') + ' on ' +
        fmtDate(r.qc.checkedAt) + ': tags ' + (r.qc.tagsPresent ? 'present' : 'missing') +
        ', worn ' + (r.qc.worn ? 'yes' : 'no') + ', damaged ' + (r.qc.damaged ? 'yes' : 'no') +
        ', smell ' + (r.qc.smell ? 'yes' : 'no') +
        ', photo note ' + (r.qc.photoNoteTaken ? 'taken on staff phone' : 'not recorded') +
        (r.qc.note ? ' — ' + esc(r.qc.note) : '') + '</p>';
    }
    if (hold) {
      info += '<p class="small">Exchange hold: <strong>' + esc(hold.name) + ' size ' +
        esc(hold.size) + ' × ' + num(hold.qty) + '</strong> · ' + esc(label(hold.status)) +
        (hold.status === 'held' ? ' · held until ' + fmtDate(hold.expiresAt) : '') +
        (hold.exchangeOrderId ? ' · exchange order ' + esc(hold.exchangeOrderId) : '') + '</p>';
    }
    
    if (isReadOnly()) return info;
    var first = arr(r.items)[0] || {};
    var prod = productById(first.productId);
    var sizeOpts = prod ? arr(prod.sizes).map(function (s) {
      var v = (s && typeof s === 'object') ? s.size : s;
      return '<option value="' + esc(v) + '">' + esc(v) + '</option>';
    }).join('') : '';
    var forms = '';
    if (pending) {
      forms += '<form class="ops-form" data-return-qc-form="' + esc(r.id) + '">' +
        '<label>Reason<select name="reasonCode">' +
        [['size-fit', 'Size / fit'], ['fabric', 'Fabric'], ['damage', 'Damage'],
         ['wrong-item', 'Wrong item'], ['changed-mind', 'Changed mind'], ['other', 'Other']]
          .map(function (x) {
            return '<option value="' + x[0] + '"' +
              (r.reasonCode === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
          }).join('') + '</select></label>' +
        '<label class="ops-check"><input name="tagsPresent" type="checkbox"> Tags present</label>' +
        '<label class="ops-check"><input name="worn" type="checkbox"> Worn</label>' +
        '<label class="ops-check"><input name="damaged" type="checkbox"> Damaged</label>' +
        '<label class="ops-check"><input name="smell" type="checkbox"> Smell</label>' +
        '<label class="ops-check"><input name="photoNoteTaken" type="checkbox"> Photo taken on staff phone</label>' +
        '<label>QC note<input name="note" type="text" maxlength="300"></label>' +
        '<button type="submit" class="btn btn-ghost btn-sm">Save QC</button></form>';
    }
    if ((pending || r.status === 'approved') && !(hold && hold.status === 'held') && prod) {
      forms += '<form class="ops-form" data-exchange-hold-form="' + esc(r.id) + '">' +
        '<span class="muted small">Hold exchange size of ' + esc(prod.name) + ':</span>' +
        '<label>Size<select name="size">' + sizeOpts + '</select></label>' +
        '<button type="submit" class="btn btn-ghost btn-sm">Hold exchange size</button></form>';
    }
    if (hold && hold.status === 'held') {
      forms += '<div class="actions">' +
        (r.status === 'approved'
          ? (['owner', 'manager'].indexOf(effectiveRole()) !== -1
              ? '<button type="button" class="btn btn-primary btn-sm" data-exchange-convert="' +
                esc(r.id) + '">Create exchange order from hold</button>'
              : '<span class="muted small">Exchange order creation is owner/manager only.</span>')
          : '') +
        '<button type="button" class="btn btn-ghost btn-sm" data-exchange-release="' +
        esc(r.id) + '">Release hold</button></div>';
    }
    return info + forms;
  }
  function myQueueSection() {
    if (!Core.myQueue) return '';
    var me = (typeof currentName === 'function') ? currentName() : (currentUser && currentUser.name);
    var q = null;
    try { q = Core.myQueue(state, me); } catch (e) { q = null; }
    var body = '';
    if (q && q.ok) {
      var kinds = [
        ['orders', q.orders, function (o) { return { id: o.id, text: 'Order ' + o.id + ' · ' + label(o.status), record: o, hours: 24, sampleFlag: o.demo }; }],
        ['shipping', q.shipments, function (sh) { return { id: sh.id, text: 'Shipment ' + sh.id + ' · ' + label(sh.status) + ' · order ' + sh.orderId, record: sh, hours: 24, sampleFlag: sh.demo }; }],
        ['returns', q.returns, function (r) { return { id: r.id, text: 'Return ' + r.id + ' · inspect', record: r, hours: 48, sampleFlag: r.demo }; }],
        ['tasks', q.tasks, function (t) { return { id: t.id, text: 'Task: ' + t.title, record: t, hours: 24, sampleFlag: t.demo }; }],
        ['leads', q.leads, function (l) { return { id: l.id, text: 'Lead ' + (l.name || l.id) + ' · ' + label(l.status), record: l, hours: 24, sampleFlag: l.demo }; }],
        ['support', q.issues, function (i) { return { id: i.id, text: 'Support: ' + i.title, record: i, hours: 24, sampleFlag: i.demo }; }]
      ].filter(function (k) { return canViewModule(k[0]); });
      var rows = kinds.reduce(function (acc, k) { return acc.concat(k[1].map(k[2])); }, []);
      var countParts = kinds.map(function (k) {
        return k[0] + ' ' + k[1].length;
      }).join(', ');
      body = '<p class="muted small">' + plural(rows.length, 'open item', 'open items') + ' assigned to ' + esc(q.assignee) +
        (countParts ? ' — ' + countParts : '') + '.</p>' +
        (rows.length ? '<ul class="timeline">' + rows.slice(0, 12).map(function (r) {
          return '<li>' + esc(r.text) + (r.sampleFlag ? demoBadge(r.record) : '') +
            slaChip(r.record, r.hours) + '</li>';
        }).join('') + '</ul>' : emptyBox('Nothing assigned to you right now.'));
    } else {
      var team = activeStaff().map(function (m) {
        var mq = Core.myQueue(state, m.id);
        return '<li>' + esc(m.name) + ' (' + esc(label(m.roleKey)) + '): ' +
          (mq && mq.ok ? mq.total + ' open' : '—') + '</li>';
      }).join('');
      var unassigned = arr(state.orders).filter(function (o) {
        return ['new', 'confirmed', 'packed'].indexOf(o.status) !== -1 &&
          !o.assignedTo && !o.assignee;
      }).length;
      body = '<p class="muted small">Your login name (' + esc(me || '—') +
        ') is not in the Staff list, so no personal queue can be shown.' +
        (canViewModule('orders') ? ' ' + plural(unassigned, 'open order is', 'open orders are') + ' unassigned. Assign from the order details.' : '') + '</p>' +
        (canViewModule('staff') && team ? '<ul class="timeline">' + team + '</ul>' : '');
    }
    return '<section class="card ops-section" id="my-queue"><div class="row-head">' +
      '<h2>My work</h2></div>' +
      body + '</section>';
  }
  function dayCloseSection() {
    if (!Core.dayCloseSummary) return '';
    var s, latest = null;
    try { s = Core.dayCloseSummary(state); latest = Core.latestHandover(state); }
    catch (e) { return ''; }
    var canClose = opsRole() === 'owner' && !ui.previewRole;
    var carryParts = [];
    if (canViewModule('orders')) carryParts.push('Packed not dispatched: ' + s.packedNotDispatched.length);
    if (canViewModule('orders')) carryParts.push('unconfirmed COD: ' + s.unconfirmedCod.length);
    if (canViewModule('shipping')) carryParts.push('NDR pending: ' + s.ndrPending.length);
    if (canViewModule('returns')) carryParts.push('returns uninspected: ' + s.returnsUninspected.length);
    if (canViewModule('tasks')) carryParts.push('open tasks due: ' + s.openTasksDue);
    if (canViewModule('backup')) carryParts.push('last export: ' + (s.lastExportAt ? fmtDate(s.lastExportAt) : 'none recorded'));
    var carry = carryParts.join(' · ');
    return '<section class="card ops-section" id="day-close"><div class="row-head">' +
      '<h2>Day-close &amp; handover</h2><span class="muted small">' + fmtDate(s.date) +
      (s.alreadyClosed ? ' · closed' : ' · not closed yet') + '</span></div>' +
      (carry ? '<p class="muted small">' + esc(carry) + sampleMixNote(['orders', 'returns']) + '</p>' : '') +
      (latest && (effectiveRole() === 'owner' || effectiveRole() === 'manager') ? '<p class="small"><strong>Latest handover (' + fmtDate(latest.date) +
        ', by ' + esc(latest.closedBy || '—') + '):</strong> ' + esc(latest.handoverNote) +
        (canClose ? ' · counted ' + money(latest.countedCash) + ' vs system ' +
          money(latest.expectedCodCash) + ' (difference ' + money(latest.variance) + ')' : '') +
        '</p>' : '<p class="muted small">No handover recorded yet.</p>') +
      (canClose && !s.alreadyClosed && !isReadOnly()
        ? '<p class="small">Collected on delivery today (records): <strong>' +
          money(s.codCollectedToday) + '</strong> (' + plural(s.codCollectedCount, 'parcel', 'parcels') + '). ' +
          'Count the cash, then close.</p>' +
          '<form class="ops-form" data-day-close-form>' +
          '<label>Counted cash (₹)<input name="countedCash" type="number" min="0" step="1" required></label>' +
          '<label>Reason for difference (if any)<input name="varianceReason" type="text" maxlength="300"></label>' +
          '<label>Handover note<textarea name="handoverNote" maxlength="1000" required ' +
          'placeholder="What must the next shift know?"></textarea></label>' +
          '<button type="submit" class="btn btn-primary btn-sm">Close the day</button></form>'
        : (canClose ? '' : '<p class="muted small">Cash day-close is owner only (money record).</p>')) +
      '</section>';
  }

  function orderActions(o) {
    var s = norm(o.status);
    var avail = Core.orderActionAvailability ? Core.orderActionAvailability(state, o) : {};
    function act(action, labelText) {
      var a = avail[action];
      return [action, labelText, a && !a.allowed ? a.reason : null];
    }
    var acts = [];
    if (['owner', 'manager', 'staff', 'sales', 'warehouse'].indexOf(currentRole()) !== -1 &&
        !ui.previewRole && isCod(o) && o.advanceStatus === 'pending' &&
        /new|confirmed|packed/.test(s)) acts.push(act('mark_advance_received', 'Mark advance received'));
    if (canMoney() && norm(o.paymentMethod) === 'prepaid' && /pending|failed/.test(norm(o.paymentStatus)) &&
        /new|confirmed|packed/.test(s)) acts.push(act('capture_prepaid', 'Mark prepaid received'));
    if (s === 'new') acts.push(act('confirm', 'Confirm order'));
    if (s === 'confirmed') acts.push(act('pack', 'Pack order'));
    if (s === 'packed') acts.push(act('ship', 'Ship order'));
    if (s === 'shipped') acts.push(act('deliver', 'Mark delivered'));
    if (canMoney() && isCod(o) && s === 'delivered' && !/collected|paid/.test(norm(o.paymentStatus))) acts.push(act('collect_cod', 'Collect COD'));
    if (/new|confirmed|packed/.test(s) && (norm(o.paymentStatus) !== 'paid' || canMoney())) acts.push(act('cancel', 'Cancel order'));
    if (s === 'delivered') acts.push(act('create_return', 'Create return'));
    return acts;
  }
  function viewOrders() {
    var orders = arr(state.orders);
    var present = orders.map(function (o) { return norm(o.status); })
      .filter(function (s, i, a) { return s && a.indexOf(s) === i; });
    var statuses = ['all'].concat(['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']
      .filter(function (s) { return present.indexOf(s) !== -1; }))
      .concat(present.filter(function (s) {
        return ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].indexOf(s) === -1;
      }));
    var statusCount = function (s) {
      return s === 'all' ? orders.length
        : orders.filter(function (o) { return norm(o.status) === s; }).length;
    };
    if (statuses.indexOf(ui.orderFilter) === -1) ui.orderFilter = 'all';
    var orderQ = (ui.orderSearch || '').trim().toLowerCase();
    var shown = orders.filter(function (o) {
        if (ui.orderFilter !== 'all' && norm(o.status) !== ui.orderFilter) return false;
        if (!orderQ) return true;
        var cust = customerById(o.customerId);
        var itemNames = arr(o.items).map(function (it) { return it.name || ''; }).join(' ');
        return (o.id + ' ' + (cust ? cust.name : '') + ' ' + itemNames + ' ' +
          o.status + ' ' + o.paymentMethod).toLowerCase().indexOf(orderQ) !== -1;
      })
      .slice().sort(function (a, b) {
        return String(b.createdAt) < String(a.createdAt) ? -1
          : String(b.createdAt) > String(a.createdAt) ? 1
          : String(b.id).localeCompare(String(a.id));
      });

    var customerOpts = arr(state.customers).map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (ui.createOrderCustomerId === c.id ? ' selected' : '') + '>' + esc(c.name) + sampleSuffix(c) + (c.city ? ' — ' + esc(c.city) : '') + '</option>';
    }).join('');
    var productOpts = arr(state.products).filter(isVisible).map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + (productImage(p) ? '' : ' (awaiting photo — not listed on storefront)') + ' — ' + money(p.price) + '</option>';
    }).join('');

    if (ui.expandedOrder) {
      var expIdx = shown.map(function (o) { return o.id; }).indexOf(ui.expandedOrder);
      if (expIdx !== -1 && ui.listPage) ui.listPage.orders = Math.floor(expIdx / PAGE_SIZE) + 1;
    }
    var orderPaged = pageSlice(shown, (ui.listPage && ui.listPage.orders) || 1); if (ui.listPage) ui.listPage.orders = orderPaged.page;
    function orderDetail(o) {
      var open = true;
        return '<div class="detail mx-drawer-body"><h2>Items</h2><div class="table-wrap"><table><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>' +
          arr(o.items).map(function (it) {
            return '<tr><td>' + esc(it.name || (productById(it.productId) || {}).name || it.productId) + '</td><td>' + esc(it.size) + '</td><td>' + num(it.qty) + '</td><td>' + money(it.unitPrice) + '</td><td>' + money(num(it.qty) * num(it.unitPrice)) + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<dl class="kv"><div><dt>Order total</dt><dd>' + money(o.total) + '</dd></div>' +
          (norm(o.status) === 'cancelled' && num(o.creditRestored) > 0
            ? '<div><dt>Store credit restored</dt><dd>' + money(o.creditRestored) + ' returned to the customer</dd></div>'
            : num(o.creditApplied) > 0 && norm(o.status) !== 'cancelled'
              ? '<div><dt>Store credit applied</dt><dd>' + money(o.creditApplied) +
                ' · ' + esc(collectBreakupText(o)) + '</dd></div>' : '') +
          '<div><dt>Payment</dt><dd>' + esc(label(o.paymentMethod)) + ' — ' + esc(label(o.paymentStatus)) + (isCod(o) ? (o.codVerified ? ' · COD verified' : ' · COD not verified') : '') + '</dd></div>' +
          (isCod(o) && o.advanceStatus
            ? '<div><dt>Advance</dt><dd>' +
              esc(o.advanceStatus === 'pending'
                ? advanceStillText(o)
                : money(num(o.advancePaid) || num(o.advanceDue)) + ' received') +
              '</dd></div>' +
              '<div><dt>To collect on delivery</dt><dd>' +
              esc(money(collectOnDelivery(o)) +
                (advanceStill(o) > 0
                  ? ' + advance ' + money(advanceStill(o)) + ' still to come'
                  : '')) +
              '</dd></div>'
            : isCod(o)
              ? '<div><dt>Advance (10%)</dt><dd>Created before the advance rule — no advance due</dd></div>'
              : '') +
          '<div><dt>Channel</dt><dd>' + esc(label(o.channel)) + '</dd></div>' +
          (o.deliveredAt ? '<div><dt>Delivered</dt><dd>' + fmtDate(o.deliveredAt) + '</dd></div>' : '') + '</dl>' +
          guardHtml(o) + codSignalsHtml(o) +
          '<h2>Timeline</h2>' + (arr(o.timeline).length
            ? '<ul class="timeline">' + arr(o.timeline).map(function (t) {
                return '<li>' + esc(typeof t === 'string' ? t : (t.event || t.action || t.message || 'Update')) +
                  ((t && t.at) ? ' <span class="muted small">· ' + fmtDate(t.at) + '</span>' : '') + '</li>';
              }).join('') + '</ul>'
            : '<p class="muted">No timeline events recorded.</p>') +
          (isCod(o) && !o.codVerified && /new|confirmed|packed/.test(norm(o.status))
            ? '<p class="note"><strong>COD not confirmed with customer yet.</strong> Packing is blocked until it is confirmed.</p>' +
              '<div class="actions"><button type="button" class="btn btn-primary btn-sm" data-verify-cod="' +
              esc(o.id) + '">Customer confirmed COD</button></div>' : '') +
          (function () {
            var pays = arr(state.payments).filter(function (x) { return x.orderId === o.id; });
            var online = pays.filter(function (x) { return x.gatewayPaymentId || x.receivedVia === 'Cashfree'; });
            var refundPending = pays.filter(function (x) { return x.status === 'refund_pending'; })[0];
            var html = '';
            if (online.length) html += '<dl class="kv"><div><dt>Online payment</dt><dd>' +
              online.map(function (x) {
                return esc(money(x.amount) + ' via ' + (x.receivedVia || 'Cashfree') +
                  (x.gatewayPaymentId ? ' · Payment ID ' + x.gatewayPaymentId : '') +
                  (x.gatewayOrderId ? ' · Ref ' + x.gatewayOrderId : ''));
              }).join('<br>') + '</dd></div></dl>';
            if (refundPending && currentRole() === 'owner' && !ui.previewRole) {
              html += IS_REVIEW_BUILD
                ? '<p class="note">Refund of ' + money(refundPending.amount) +
                  ' is pending. Online refund is not connected here — record a manual refund in Finance.</p>'
                : '<div class="actions"><button type="button" class="btn btn-primary btn-sm" ' +
                  'data-refund-advance="' + esc(o.id) + '" data-refund-amount="' + num(refundPending.amount) +
                  '">Refund ' + money(refundPending.amount) + ' via Cashfree</button></div>';
            }
            return html;
          })() +
          '<p>' + assignControl('order', o, 24) + '</p>' +
          '<div class="actions">' + (orderActions(o).length ? orderActions(o).map(function (a) {
            return '<span class="action-with-reason"><button type="button" class="btn btn-sm' +
              (a[0] === 'cancel' ? ' btn-danger' : ' btn-primary') + '" data-order-action="' + a[0] +
              '" data-order-id="' + esc(o.id) + '"' + (a[2] ? ' disabled title="' + esc(a[2]) + '"' : '') +
              '>' + esc(a[1]) + '</button>' +
              (a[2] ? '<span class="muted small">' + esc(a[2]) + '</span>' : '') + '</span>';
          }).join('') : '<span class="muted small">No actions available for a ' + esc(label(o.status)) + ' order.</span>') +
          '</div></div>';
    }
    var orderTableRows = orderPaged.items.map(function (o) {
      var cust = customerById(o.customerId);
      var open = ui.expandedOrder === o.id;
      return '<tr data-row-id="' + esc(o.id) + '"' + (open ? ' class="mx-row-open"' : '') + '>' +
        '<td data-label="Order"><label class="ops-check"><input type="checkbox" data-ops-select="' + esc(o.id) + '" aria-label="Select order ' + esc(o.id) + '"></label> <span class="row-title">' + esc(o.id) + '</span>' + demoBadge(o) +
        '<div class="muted small">' + fmtDate(o.createdAt) + '</div></td>' +
        '<td data-label="Customer">' + esc(cust ? cust.name : 'Unknown customer') +
        '<div class="muted small">' + esc(label(o.channel)) + '</div></td>' +
        '<td data-label="Status">' + statusBadge(o.status) + '</td>' +
        '<td data-label="Payment">' + badge(label(o.paymentMethod) + ' · ' + label(o.paymentStatus),
          /exception|unpaid|failed/.test(norm(o.paymentStatus)) ? 'bad' : '') + '</td>' +
        '<td data-label="Total" class="num"><strong>' + money(o.total) + '</strong></td>' +
        '<td data-label=""><button type="button" class="btn btn-ghost btn-sm" data-toggle-order="' + esc(o.id) +
        '" aria-expanded="' + open + '">' + (open ? 'Hide details' : 'View details') + '</button></td></tr>';
    }).join('');
    var rows = orderPaged.items.map(function (o) {
      var cust = customerById(o.customerId);
      var open = ui.expandedOrder === o.id;
      var waiting = o.advanceStatus === 'pending' ? 'advance waiting'
        : o.status === 'new' ? 'to confirm'
        : o.status === 'confirmed' ? 'to pack'
        : o.status === 'packed' ? 'to dispatch'
        : o.status === 'shipped' ? 'on the way'
        : o.status === 'delivered' && o.paymentStatus !== 'collected' && isCod(o)
          ? 'cash to collect' : label(o.status).toLowerCase();
      return '<article class="row-card mx-order-card" data-row-id="' + esc(o.id) + '"><div class="row-head"><div>' +
        '<label class="ops-check"><input type="checkbox" data-ops-select="' + esc(o.id) + '" aria-label="Select order ' + esc(o.id) + '"></label> ' +
        '<span class="row-title">' + esc(cust ? cust.name : 'Customer') + '</span> ' + statusBadge(o.status) + demoBadge(o) +
        '<div class="muted small">' + esc(o.id) + ' · ' + money(o.total) + ' · ' + esc(waiting) + '</div></div>' +
        '<div class="mx-card-side">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-toggle-order="' + esc(o.id) + '" aria-expanded="' + open + '">' + (open ? 'Hide' : 'Open') + '</button></div></div></article>';
    }).join('');
    var drawerOrder = ui.expandedOrder ? orderById(ui.expandedOrder) : null;
    var orderDrawer = drawerOrder
      ? '<div class="mx-drawer-scrim" data-toggle-order="' + esc(drawerOrder.id) + '" aria-hidden="true"></div>' +
        '<aside class="mx-drawer" role="dialog" aria-label="Order ' + esc(drawerOrder.id) + ' details">' +
        '<div class="mx-drawer-head"><div><span class="row-title">' + esc(drawerOrder.id) + '</span> ' +
        statusBadge(drawerOrder.status) + demoBadge(drawerOrder) +
        '<div class="muted small">' + esc((customerById(drawerOrder.customerId) || {}).name || 'Unknown customer') +
        ' · ' + money(drawerOrder.total) + '</div></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-toggle-order="' + esc(drawerOrder.id) + '">Close</button></div>' +
        orderDetail(drawerOrder) + '</aside>'
      : '';

    var channels = Core.channelCounts(state);
    var channelChart = channels.length ? chartCard('Orders by channel',
      'Non-cancelled orders by channel.',
      svgHBars(channels.map(function (r) {
        return { label: r.channel, value: r.count, display: r.count + ' · ' + money(r.value),
          title: r.channel + ': ' + r.count + ' orders, ' + money(r.value) };
      })),
      'Orders by channel: ' + channels.map(function (r) { return r.channel + ' ' + r.count; }).join(', ') + '.',
      ['Channel', 'Orders', 'Value'],
      channels.map(function (r) {
        return '<tr><td>' + esc(r.channel) + '</td><td class="num">' + r.count + '</td><td class="num">' + money(r.value) + '</td></tr>';
      })) : '';
    return pageHead('Orders') +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="order-search">Search orders</label>' +
      '<input id="order-search" type="search" placeholder="Search name, order, product…" value="' +
      esc(ui.orderSearch || '') + '"></div></div>' +
      bulkBarHtml('orders') + opsPrintSection() +
      '<details class="card create-order" id="create-order-details"' + (ui.openCreateOrder ? ' open' : '') + '><summary>+ New order</summary>' +
      '<p class="muted small">Quantity is limited to available stock. Prepaid orders start as payment pending — mark the payment received on the order once it is confirmed.</p>' +
      '<form id="create-order" class="form-grid">' +
      '<div><label for="co-customer">Customer</label><select id="co-customer" required><option value="">Choose customer…</option>' + customerOpts + '</select></div>' +
      '<div><label for="co-product">Product</label><select id="co-product" required><option value="">Choose product…</option>' + productOpts + '</select></div>' +
      '<div><label for="co-size">Size</label><select id="co-size" required></select></div>' +
      '<div><label for="co-qty">Quantity</label><input id="co-qty" type="number" min="1" step="1" value="1" required></div>' +
      '<div><label for="co-payment">Payment method</label><select id="co-payment"><option value="COD">Cash on Delivery (COD)</option><option value="Prepaid">Prepaid (online payment)</option></select></div>' +
      '<div><label for="co-channel">Channel</label><select id="co-channel"><option>Website</option><option>WhatsApp</option><option>Instagram</option><option>Store</option></select></div>' +
      '<div><label for="co-phone">Customer phone</label><input id="co-phone" type="tel" maxlength="15" placeholder="10-digit mobile"></div>' +
      '<div><label for="co-address">Delivery address</label><input id="co-address" type="text" maxlength="300" placeholder="House, street, area"></div>' +
      '<div><label for="co-city">City</label><input id="co-city" type="text" maxlength="80"></div>' +
      '<div><label for="co-pin">PIN code</label><input id="co-pin" type="text" inputmode="numeric" maxlength="6"></div>' +
      '<div><label>Order total</label><p id="co-total" class="co-total">Choose a product to see the total.</p></div>' +
      '<button type="submit" class="btn btn-primary">Create order</button></form></details>' +
      (channelChart ? '<details class="mb"><summary>Channel overview</summary><div class="chart-grid">' + channelChart + '</div></details>' : '') +
      savedViewsBar('orders') +
      '<div class="toolbar mx-tabs-bar"><div class="chips mx-tabs" role="group" aria-label="Filter orders by status">' +
      statuses.map(function (s) {
        return '<button type="button" class="chip mx-tab' + (ui.orderFilter === s ? ' active' : '') + '" data-order-filter="' + esc(s) + '" aria-pressed="' + (ui.orderFilter === s) + '">' +
          esc(s === 'all' ? 'All orders' : label(s)) + ' <span class="mx-tab-count">' + statusCount(s) + '</span></button>';
      }).join('') + '</div></div>' +
      (shown.length
        ? '<div class="table-wrap card-table mx-orders-table"><table><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Payment</th><th class="num">Total</th><th></th></tr></thead><tbody>' +
          orderTableRows + '</tbody></table></div>' +
          '<div class="row-list mx-orders-cards">' + rows + '</div>' +
          pagerHtml('orders', orderPaged.page, shown.length)
        : emptyBox(orderQ ? 'No order matches this search.' : 'No orders with this status.')) +
      codDeskSection() + orderDrawer;
  }
  function updateOrderTotal() {
    var el = $('co-total'); if (!el) return;
    var sel = $('co-product'), sizeSel = $('co-size'), qtyEl = $('co-qty');
    var product = sel && sel.value ? productById(sel.value) : null;
    if (!product) { el.textContent = 'Choose a product to see the total.'; return; }
    var price = product.price;
    var sizeRows = arr(product.sizes).filter(function (s) { return s && typeof s === 'object'; });
    var row = sizeRows.filter(function (s) { return sizeSel && s.size === sizeSel.value; })[0];
    if (row && row.price != null) price = row.price;
    var qty = Math.max(1, num(qtyEl && qtyEl.value) || 1);
    el.textContent = money(num(price) * qty) + ' (' + money(price) + ' × ' + qty + ')';
  }
  function fillOrderSizes() {
    var sel = $('co-product'), sizeSel = $('co-size');
    if (!sel || !sizeSel) return;
    if (!sel.value) { sizeSel.innerHTML = '<option value="">Choose product first</option>'; updateOrderTotal(); return; }
    var product = productById(sel.value);
    var sizeRows = arr(product && product.sizes).filter(function (s) { return s && typeof s === 'object'; });
    if (sizeRows.length) {
      sizeSel.innerHTML = sizeRows.map(function (s) {
        var price = s.price != null ? s.price : (product ? product.price : null);
        return '<option value="' + esc(s.size) + '">' + esc(s.size) +
          (price != null ? ' — ' + money(price) : '') + '</option>';
      }).join('');
      updateOrderTotal();
      return;
    }
    var sizes = productSizes(product);
    sizeSel.innerHTML = sizes.length
      ? sizes.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('')
      : '<option value="">No sizes listed</option>';
    updateOrderTotal();
  }

  /* ---------- Inventory ---------- */
  function isLowStock(p) {
    if (!isVisible(p)) return false;
    var sizes = productSizes(p);
    return !sizes.length || sizes.some(function (size) { return sizeBalances(p, size).available <= 2; });
  }
  function stockHealthChart() {
    var h = Core.stockHealth(state);
    var rows = [
      { label: 'Out of stock (a size at zero)', value: h.out, display: String(h.out), color: '#9B2226', title: 'Out of stock (a size at zero): ' + h.out + ' products' },
      { label: 'Low (1–2)', value: h.low, display: String(h.low), color: '#9C3A4E', title: 'Low: ' + h.low + ' products' },
      { label: 'Healthy (3+)', value: h.healthy, display: String(h.healthy), color: '#1E6B3A', title: 'Healthy: ' + h.healthy + ' products' }
    ];
    if (h.needsConfirmation) rows.push({ label: 'Needs confirmation', value: h.needsConfirmation,
      display: String(h.needsConfirmation), color: '#C46A7E',
      title: 'Stock needs confirmation: ' + h.needsConfirmation + ' products' });
    var chart = chartCard('Stock health',
      'Visible products by worst size available (product counts, never total units)' +
        (h.needsConfirmation ? ' · recorded figures needing confirmation are excluded from Healthy' : '') +
        (h.hidden ? ' · ' + h.hidden + ' hidden products excluded' : '') + '.',
      svgHBars(rows),
      'Stock health: out of stock ' + h.out + ', low ' + h.low + ', healthy ' + h.healthy +
        (h.needsConfirmation ? ', needs confirmation ' + h.needsConfirmation : '') +
        ' of ' + h.total + ' visible products.',
      ['Bucket', 'Products'],
      rows.map(function (r) { return '<tr><td>' + esc(r.label) + '</td><td class="num">' + r.value + '</td></tr>'; }));
    var lowest = '<div class="card"><h2>Lowest stock</h2>' +
      (h.lowest.length ? '<ul class="timeline">' + h.lowest.map(function (r) {
        return '<li><button type="button" class="chip" data-low-product="' + esc(r.productId) + '" data-low-name="' + esc(r.name) + '">' +
          esc(r.name) + '</button> size ' + esc(r.size || '—') + ' · ' + r.available + ' available</li>';
      }).join('') + '</ul>' : '<p class="muted">No visible products.</p>') + '</div>';
    return '<div class="chart-grid">' + chart + lowest + '</div>';
  }
  function incomingForProduct(productId) {
    var map = {};
    try { map = Core.incomingBySize(state); } catch (e) { map = {}; }
    return Object.keys(map).filter(function (k) { return k.indexOf(productId + '|') === 0; })
      .reduce(function (n, k) { return n + map[k]; }, 0);
  }
  function viewInventory() {
    var q = ui.invSearch.trim().toLowerCase();
    var flagged = stockFlaggedIds();
    var rows = arr(state.products).map(function (p) { return { p: p, s: stockOf(p) }; })
      .filter(function (r) {
        if (ui.invConfirmOnly && !flagged[r.p.id]) return false;
        if (ui.invLowOnly && !isLowStock(r.p)) return false;
        if (q && (String(r.p.name) + ' ' + String(r.p.category || '') + ' ' + displayCategory(r.p.category)).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    var invTotals = rows.reduce(function (t, r) {
      /* Flagged figures need confirmation: never sum them into Available. */
      if (flagged[r.p.id]) t.flagged += 1; else t.available += r.s.available;
      t.reserved += r.s.reserved; t.quarantine += r.s.quarantine;
      if (isLowStock(r.p)) t.low += 1;
      return t;
    }, { available: 0, reserved: 0, quarantine: 0, low: 0, flagged: 0 });
    var invDetail = '';
    var paged = pageSlice(rows, ui.invPage);
    ui.invPage = paged.page;
    var body = paged.items.map(function (r) {
      var p = r.p, s = r.s, open = ui.expandedInv === p.id;
      var flag = flagged[p.id];
      var html = '<tr data-row-id="' + esc(p.id) + '"><td data-label="Product"><strong>' + esc(p.name) + '</strong>' +
        (flag ? ' ' + badge('Stock needs confirmation', 'warn') : (isLowStock(p) ? ' ' + badge('Out / low stock', 'warn') : '')) + '</td>' +
        '<td data-label="Category">' + esc(displayCategory(p.category)) + '</td>' +
        (flag
          ? '<td data-label="Available" class="num" title="Recorded figure needs confirmation">—</td><td data-label="Reserved" class="num">' + s.reserved + '</td><td data-label="Damaged / quarantine" class="num">' + s.quarantine + '</td><td data-label="On hand" class="num" title="Recorded figure needs confirmation">—</td>'
          : '<td data-label="Available" class="num">' + s.available + '</td><td data-label="Reserved" class="num">' + s.reserved + '</td><td data-label="Damaged / quarantine" class="num">' + s.quarantine + '</td><td data-label="On hand" class="num">' + s.onHand + '</td>') +
        '<td data-label="Incoming (PO)" class="num" title="Ordered on purchase orders, not yet received — never counted as available">' +
        incomingForProduct(p.id) + '</td>' +
        '<td data-label=""><button type="button" class="btn btn-ghost btn-sm" data-toggle-inv="' + esc(p.id) + '" aria-expanded="' + open + '">' + (open ? 'Hide' : 'Sizes & stock history') + '</button></td></tr>';
      if (open) {
        var sizes = productSizes(p);
        var ledger = arr(state.ledger).filter(function (e) { return e.productId === p.id; }).slice(-10).reverse();
        invDetail = '<section class="card mx-inv-detail"><h2>' + esc(p.name) + '</h2><div class="detail flush">' +
          (flag ? '<p class="note"><strong>Stock needs confirmation.</strong> The recorded figure for this product (' +
            flag.sizes.map(function (x) { return 'size ' + esc(x.size) + ': recorded ' + num(x.available).toLocaleString('en-IN') + ' pieces'; }).join(' · ') +
            ') looks incorrect, so it is excluded from stock-health totals until the actual stock is confirmed. The catalogue figure has not been changed.</p>' : '') +
          '<h2>Stock by size</h2>' + (sizes.length
            ? '<div class="table-wrap mx-size-matrix"><table><thead><tr><th>Size</th><th class="num">Available</th><th class="num">Reserved</th><th class="num">Damaged</th><th class="num">On hand</th></tr></thead><tbody>' +
              sizes.map(function (size) {
                var b = sizeBalances(p, size);
                return '<tr><td>' + esc(size) + (b.available <= 2 ? ' ' + badge('Low', 'warn') : '') +
                  '</td><td class="num' + (b.available <= 2 ? ' mx-low' : '') + '">' + b.available +
                  '</td><td class="num">' + b.reserved + '</td><td class="num">' + b.quarantine +
                  '</td><td class="num">' + b.onHand + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<p class="muted">No sizes listed for this product.</p>') +
          '<h2 class="mt">Recent stock movement</h2>' + (ledger.length
            ? '<ul class="timeline">' + ledger.map(function (e) {
                return '<li>' + esc(label(e.type || e.event || 'Movement')) + ' · size ' + esc(e.size || '—') + ' · qty ' + esc(e.qty != null ? e.qty : (e.quantity != null ? e.quantity : '—')) +
                  (e.note ? ' · ' + esc(e.note) : '') + ((e.at || e.createdAt) ? ' <span class="muted small">· ' + fmtDate(e.at || e.createdAt) + '</span>' : '') + '</li>';
              }).join('') + '</ul>'
            : '<p class="muted">No stock movement for this product yet.</p>') +
          '<h2 class="mt">Adjust stock</h2>' +
          (['owner','manager','warehouse'].indexOf(effectiveRole()) === -1 || ui.previewRole
            ? '<p class="muted small">Stock adjustments are owner/manager/warehouse only.</p>' :
          '<form class="form-grid" data-adjust-form="' + esc(p.id) + '">' +
          '<div><label>Size</label><select name="size" required>' + sizes.map(function (size) { return '<option value="' + esc(size) + '">' + esc(size) + '</option>'; }).join('') + '</select></div>' +
          '<div><label>Adjustment type</label><select name="type"><option value="receiving">Receiving (new stock in)</option><option value="adjustment_in">Adjustment in</option><option value="adjustment_out">Adjustment out</option><option value="damage">Damage</option><option value="quarantine">Move to quarantine</option><option value="release_quarantine">Release from quarantine</option></select></div>' +
          '<div><label>Quantity</label><input name="qty" type="number" min="1" step="1" value="1" required></div>' +
          '<div><label>Reason (required)</label><input name="note" type="text" required placeholder="Reason for adjustment"></div>' +
          '<button type="submit" class="btn btn-primary">Apply adjustment</button></form>') +
          '</div></section>';
      }
      return html;
    }).join('');
    return pageHead('Inventory', '' +
      '') + savedViewsBar('inventory') +
      '<details class="card mb stock-health"><summary>Stock health &amp; lowest stock <span class="chev" aria-hidden="true">▾</span></summary>' +
      stockHealthChart() + '</details>' +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="inv-search">Search inventory</label>' +
      '<input id="inv-search" type="search" placeholder="Search inventory…" value="' + esc(ui.invSearch) + '"></div>' +
      '<button type="button" class="chip' + (ui.invLowOnly ? ' active' : '') + '" id="inv-low" aria-pressed="' + ui.invLowOnly + '">Out / low stock only</button>' +
      '<button type="button" class="chip' + (ui.invConfirmOnly ? ' active' : '') + '" id="inv-confirm" aria-pressed="' + ui.invConfirmOnly + '">Stock to confirm only</button></div>' +
      '<div class="mx-matrix" role="group" aria-label="Stock totals for shown products">' +
      [['Available', invTotals.available], ['Reserved', invTotals.reserved],
       ['Damaged', invTotals.quarantine], ['Low-stock products', invTotals.low]]
        .map(function (c) {
          return '<div class="mx-matrix-cell"><span class="mx-matrix-num">' + c[1] + '</span>' +
            '<span class="mx-matrix-label">' + c[0] + '</span></div>';
        }).join('') +
      '<p class="muted small mx-matrix-note">Totals across ' + plural(rows.length, 'shown product', 'shown products') + '; available excludes reserved and damaged stock' +
      (invTotals.flagged ? ' and ' + plural(invTotals.flagged, 'product', 'products') + ' whose recorded stock needs confirmation' : '') + '.</p></div>' +
      (rows.length
        ? '<div class="table-wrap card-table mx-inv-table"><table><thead><tr><th>Product</th><th>Category</th><th class="num">Available</th><th class="num">Reserved</th><th class="num">Damaged</th><th class="num">On hand</th><th class="num">Coming in</th><th></th></tr></thead><tbody>' + body + '</tbody></table></div>' +
          '<div class="row-list mx-inv-cards">' + paged.items.map(function (r) {
            var p = r.p, s = r.s, flag = flagged[p.id];
            return '<article class="row-card mx-inv-card" data-row-id="' + esc(p.id) + '">' +
              '<div class="row-head"><div><strong>' + esc(p.name) + '</strong>' +
              (flag ? ' ' + badge('Stock needs confirmation', 'warn') : (isLowStock(p) ? ' ' + badge('Out / low stock', 'warn') : '')) +
              '<div class="muted small">' + esc(displayCategory(p.category)) + ' · incoming (PO) ' + incomingForProduct(p.id) + '</div></div>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-toggle-inv="' + esc(p.id) + '" aria-expanded="' + (ui.expandedInv === p.id) + '">' +
              (ui.expandedInv === p.id ? 'Hide' : 'Sizes & stock history') + '</button></div>' +
              '<div class="mx-stock-grid">' +
              '<div><span class="mx-stock-num">' + (flag ? '—' : s.available) + '</span><span class="mx-stock-label">Available</span></div>' +
              '<div><span class="mx-stock-num">' + s.reserved + '</span><span class="mx-stock-label">Reserved</span></div>' +
              '<div><span class="mx-stock-num">' + s.quarantine + '</span><span class="mx-stock-label">Damaged / quarantine</span></div>' +
              '<div><span class="mx-stock-num">' + (flag ? '—' : s.onHand) + '</span><span class="mx-stock-label">On hand</span></div>' +
              '</div></article>';
          }).join('') + '</div>' +
          pagerHtml('inventory', ui.invPage, rows.length) + invDetail
        : emptyBox('No products match this inventory filter.'));
  }

  /* ---------- Finance ---------- */
  function viewFinance() {
    var f = Core.financeSummary(state);
    var exceptions = Core.paymentExceptionOrders(state);
    var exceptionRows = exceptions.map(function (o) {
      var cust = customerById(o.customerId);
      var action = '';
      if (o.paymentMethod === 'COD' && o.status === 'delivered' && o.paymentStatus !== 'collected') {
        action = '<button type="button" class="btn btn-primary btn-sm" data-order-action="collect_cod" data-order-id="' + esc(o.id) + '">Collect ' + money(dueOnDelivery(o)) + '</button>';
      } else if (o.paymentMethod === 'Prepaid' && /pending|failed/.test(norm(o.paymentStatus))) {
        action = '<button type="button" class="btn btn-primary btn-sm" data-order-action="capture_prepaid" data-order-id="' + esc(o.id) + '">Mark prepaid received</button>';
      }
      return '<article class="row-card" data-row-id="' + esc(o.id) + '"><div class="row-head"><div><span class="row-title">' +
        esc(cust ? cust.name : 'Customer') + ' · ' + money(o.total) + '</span>' +
        '<div class="muted small">' + esc(o.id) + ' · ' + esc(label(o.paymentMethod)) + ' · ' +
        esc(label(o.paymentStatus)) + ' · ' + fmtDate(o.createdAt) + '</div></div>' +
        '<div>' + action +
        ' <button type="button" class="btn btn-ghost btn-sm" data-open-order="' + esc(o.id) + '">Open order</button></div></div></article>';
    }).join('');

    var coll = Core.collectionSeries(state, 14);
    var collTotal = coll.reduce(function (n, d) { return n + d.total; }, 0);
    var collectionChart = collTotal ? chartCard('Money received — last 14 days',
      'Advance, on delivery and prepaid, by the day money came in.',
      svgBars(coll.map(function (d) {
        return { label: shortDate(d.date), parts: [
          { value: d.advance || 0, color: '#1E6B3A', title: fmtDate(d.date) + ' advance: ' + money(d.advance || 0) },
          { value: d.cod, color: '#C46A7E', title: fmtDate(d.date) + ' on delivery: ' + money(d.cod) },
          { value: d.prepaid, color: '#5C1A24', title: fmtDate(d.date) + ' prepaid: ' + money(d.prepaid) }
        ] };
      }), { moneyAxis: true, labelEvery: 2 }),
      'Money received last 14 days: ' + money(collTotal) + '.',
      ['Date', 'Advance', 'On delivery', 'Prepaid'],
      coll.map(function (d) {
        return '<tr><td>' + fmtDate(d.date) + '</td><td class="num">' + money(d.advance || 0) +
          '</td><td class="num">' + money(d.cod) + '</td><td class="num">' + money(d.prepaid) + '</td></tr>';
      }),
      '<div class="chart-legend"><span><span class="swatch" style="background:#1E6B3A"></span>Advance</span>' +
      '<span><span class="swatch" style="background:#C46A7E"></span>On delivery</span>' +
      '<span><span class="swatch" style="background:#5C1A24"></span>Prepaid</span></div>')
      : '<div class="card chart-card"><h2>Money received — last 14 days</h2>' + emptyBox('No money received in the last 14 days yet.') + '</div>';

    function moneyRows(rows) {
      return '<dl class="mx-fin-rows">' + rows.map(function (r) {
        return '<div><dt>' + esc(r[0]) + '</dt><dd>' + money(r[1]) + '</dd></div>';
      }).join('') + '</dl>';
    }
    var paymentsAll = arr(state.payments).slice().reverse();
    var expensesAll = arr(state.expenses).slice().reverse();
    var payPg = pageSlice(paymentsAll, (ui.listPage && ui.listPage.payments) || 1);
    if (ui.listPage) ui.listPage.payments = payPg.page;
    var payments = payPg.items;
    var expPg = pageSlice(expensesAll, (ui.listPage && ui.listPage.expenses) || 1);
    if (ui.listPage) ui.listPage.expenses = expPg.page;
    var expenses = expPg.items;
    return pageHead('Finance') +
      '<section class="section" id="payment-exceptions"><h2>Payments needing action (' + exceptions.length + ')</h2>' +
      (exceptions.length ? '<div class="row-list">' + exceptionRows + '</div>'
        : emptyBox('Nothing needs action. Every payment is received or waiting for delivery.')) + '</section>' +
      '<div class="mx-fin-grid">' +
      '<section class="card mx-fin-panel"><h2 class="mx-fin-title">Money received</h2>' +
      '<div class="stat-num">' + money(f.moneyReceived) + '</div>' +
      moneyRows([
        ['Advance received', f.advanceReceived],
        ['Collected on delivery', f.collectedOnDelivery],
        ['Prepaid received', f.prepaidReceived],
        ['Refund to pay (taken off above)', f.refundToPay],
        ['Total order value', f.totalOrderValue],
        ['Delivered order value', f.deliveredOrderValue]
      ]) + '</section>' +
      '<section class="card mx-fin-panel"><h2 class="mx-fin-title">Still to come</h2>' +
      '<div class="stat-num">' + money(num(f.advanceStillToCome) + num(f.toCollectOnDelivery) +
        num(f.balanceOnOrdersNotShipped) + num(f.prepaidNotReceived)) +
      ' <span class="muted small">from orders</span></div>' +
      moneyRows([
        ['Advance still to come (' + plural(f.advancePendingCount, 'order', 'orders') + ')', f.advanceStillToCome],
        ['To collect on delivery (' + plural(f.codPendingCount, 'parcel', 'parcels') + ')', f.toCollectOnDelivery],
        ['On the way', f.codInTransit || 0],
        ['Delivered, cash not collected', f.codDeliveredUncollected || 0],
        ['Balance on orders not shipped yet', f.balanceOnOrdersNotShipped],
        ['Prepaid not received', f.prepaidNotReceived],
        ['Refund to pay', f.refundToPay],
        ['To pay suppliers', f.toPaySuppliers],
        ['Store credit with customers', f.storeCreditWithCustomers]
      ]) + '</section>' +
      '<section class="card mx-fin-panel"><h2 class="mx-fin-title">Expenses</h2>' +
      '<div class="stat-num">' + money(f.expensesTotal) + '</div>' +
      '<form id="add-expense" class="form-grid">' +
      '<div><label for="exp-label">What was it for?</label><input id="exp-label" required placeholder="e.g. Packaging material"></div>' +
      '<div><label for="exp-amount">Amount (₹)</label><input id="exp-amount" type="number" min="1" step="1" required></div>' +
      '<div><label for="exp-category">Category</label><select id="exp-category"><option>Other</option><option>Packaging</option><option>Courier</option><option>Product cost</option><option>Ad spend</option><option>Operations</option><option>Marketing</option><option>Rent</option></select></div>' +
      '<button type="submit" class="btn btn-primary">Add expense</button></form>' +
      (expensesAll.length
        ? '<div class="table-wrap card-table"><table><thead><tr><th>Label</th><th>Category</th><th class="num">Amount</th><th>When</th></tr></thead><tbody>' +
          expenses.map(function (e) {
            return '<tr><td data-label="Label">' + esc(e.label) + demoBadge(e) + '</td><td data-label="Category">' + esc(label(e.category)) +
              '</td><td data-label="Amount" class="num">' + money(e.amount) + '</td><td data-label="When">' + fmtDate(e.at || e.createdAt || e.date) + '</td></tr>';
          }).join('') + '</tbody></table></div>' + pagerHtml('expenses', expPg.page, expensesAll.length)
        : emptyBox('No expenses recorded yet.')) + '</section></div>' +
      '<p class="note">Profit cannot be shown yet — product cost is not recorded.</p>' +
      '<div class="chart-grid">' + collectionChart +
      '<div class="card chart-card"><h2>Money summary</h2>' +
      '<div class="table-wrap"><table><thead><tr><th>Item</th><th class="num">Amount</th></tr></thead><tbody>' +
      [['Money received', f.moneyReceived],
       ['Advance still to come', f.advanceStillToCome],
       ['To collect on delivery', f.toCollectOnDelivery],
       ['Refund to pay', f.refundToPay],
       ['To pay suppliers', f.toPaySuppliers],
       ['Store credit with customers', f.storeCreditWithCustomers],
       ['Expenses', f.expensesTotal],
       ['Total order value', f.totalOrderValue]].map(function (r) {
        return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + money(r[1]) + '</td></tr>';
      }).join('') + '</tbody></table></div></div></div>' +
      financeCodSection() + lane2ActionHtml() +
      '<details class="card mb"><summary>Suggested actions for owner approval</summary>' + copilotDraftsHtml() + '</details>' + dayCloseSection() +
      '<section class="section"><h2>Payments</h2>' + (paymentsAll.length
        ? '<div class="table-wrap card-table"><table><thead><tr><th>Payment</th><th>Order</th><th>Method</th><th>Status</th><th class="num">Amount</th><th>When</th></tr></thead><tbody>' +
          payments.map(function (pay) {
            return '<tr><td data-label="Payment">' + esc(pay.id || '—') + demoBadge(pay) + '</td><td data-label="Order">' + esc(pay.orderId || '—') +
              '</td><td data-label="Method">' + esc(label(pay.method || pay.paymentMethod)) + '</td><td data-label="Status">' + statusBadge(pay.status) + (pay.status === 'refund_pending' ? ' <button type="button" class="btn btn-ghost btn-sm" data-record-refund="' + esc(pay.id) + '">Record refund sent</button>' : '') +
              '</td><td data-label="Amount" class="num">' + money(pay.amount) + '</td><td data-label="When">' + fmtDate(pay.at || pay.createdAt || pay.date) + '</td></tr>';
          }).join('') + '</tbody></table></div>' + pagerHtml('payments', payPg.page, paymentsAll.length)
        : emptyBox('No payments recorded yet.')) + '</section>';
  }

  function financeCodSection() {
    var cod = [];
    try { cod = Core.codRemittancePending(state); } catch (e) { cod = []; }
    var total = cod.reduce(function (n, r) { return n + r.amount; }, 0);
    return '<section class="section"><h2>To collect on delivery (' + plural(cod.length, 'parcel', 'parcels') +
      ', ' + money(total) + ')</h2>' +
      (cod.length ? '<div class="row-list">' + cod.map(function (r) {
        var cust = customerById(r.order.customerId);
        var bucket = r.bucket === 'delivered-uncollected'
          ? 'Delivered — cash not collected' : 'On the way';
        return '<article class="row-card"><div class="row-head"><div>' +
          '<span class="row-title">' + esc(cust ? cust.name : 'Customer') + ' · ' + money(r.amount) + '</span>' +
          '<div class="muted small">' + esc(r.order.id) + ' · ' + bucket + '</div></div>' +
          '<div>' + (r.bucket === 'delivered-uncollected'
            ? '<button type="button" class="btn btn-primary btn-sm" data-order-action="collect_cod" data-order-id="' + esc(r.order.id) + '">Collect ' + money(r.amount) + '</button> '
            : '') +
          '<button type="button" class="btn btn-ghost btn-sm" data-open-order="' + esc(r.order.id) + '">Open order</button></div></div></article>';
      }).join('') + '</div>' : emptyBox('Nothing to collect on delivery.')) + '</section>';
  }

  /* ---------- Returns ---------- */
  function returnAgeDays(r) {
    var a = Date.parse(String(r.requestedAt).slice(0, 10) + 'T00:00:00Z');
    var b = Date.parse(String(state.today).slice(0, 10) + 'T00:00:00Z');
    return isNaN(a) || isNaN(b) ? null : Math.round((b - a) / 86400000);
  }
  function viewReturns() {
    var allReturns = arr(state.returns).slice().reverse();
    var pendingList = allReturns.filter(function (r) { return r.status === 'pending_inspection'; });
    var overdueList = pendingList.filter(function (r) { var a = returnAgeDays(r); return a !== null && a > 2; });
    var returns = ui.returnFilter === 'pending' ? pendingList
      : ui.returnFilter === 'overdue' ? overdueList : allReturns;
    var creditsAll = arr(state.credits).slice().reverse();
    var retPg = pageSlice(returns, (ui.listPage && ui.listPage.returns) || 1);
    if (ui.listPage) ui.listPage.returns = retPg.page;
    var credPg = pageSlice(creditsAll, (ui.listPage && ui.listPage.credits) || 1);
    if (ui.listPage) ui.listPage.credits = credPg.page;
    var credits = credPg.items;
    var rows = retPg.items.map(function (r) {
      var cust = customerById(r.customerId);
      var pending = !/approved|rejected|completed|closed|resolved/.test(norm(r.status));
      return '<article class="row-card" data-row-id="' + esc(r.id) + '"><div class="row-head"><div><span class="row-title">' + esc(r.id) + '</span> ' + statusBadge(r.status) + demoBadge(r) +
        '<div class="muted small">Order ' + esc(r.orderId) + ' · ' + esc(cust ? cust.name : 'Unknown customer') + ' · requested ' + fmtDate(r.requestedAt) + '</div></div>' +
        '<div>' + (r.creditAmount != null ? '<strong>' + money(r.creditAmount) + '</strong> ' + (pending ? 'expected store credit if approved' : 'store credit') : '') +
        (r.disposition ? ' ' + badge(label(r.disposition)) : '') + '</div></div>' +
        (arr(r.items).length ? '<ul class="timeline">' + arr(r.items).map(function (it) {
          return '<li>' + esc(it.name || (productById(it.productId) || {}).name || it.productId) + ' · size ' + esc(it.size) + ' · qty ' + num(it.qty) + '</li>';
        }).join('') + '</ul>' : '') +
        returnOpsHtml(r) +
        (pending && (isOwnerRole() || effectiveRole() === 'warehouse') ? '<div class="actions">' +
          '<label class="qc-check"><input type="checkbox" data-qc-check="' + esc(r.id) + '"> Item checked (quality check done)</label>' +
          '<button type="button" class="btn btn-primary btn-sm" data-inspect="approve" data-disposition="restock" data-return-id="' + esc(r.id) + '">Approve &amp; restock</button>' +
          '<button type="button" class="btn btn-gold btn-sm" data-inspect="approve" data-disposition="quarantine" data-return-id="' + esc(r.id) + '">Approve, don’t restock (damaged)</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-inspect="reject" data-disposition="" data-return-id="' + esc(r.id) + '">Reject return</button>' +
          '<span class="muted small">Tick the quality check first. Approving gives store credit.</span></div>'
          : pending ? '<p class="muted small mt">Return inspection is warehouse/owner only.</p>'
          : '<p class="muted small mt">Inspection decided — no further action on this return.</p>') +
        '</article>';
    }).join('');
    var exchangeDays = (state.settings && state.settings.exchangeDays != null) ? state.settings.exchangeDays : 7;
    var filterChips = [['all', 'All returns (' + allReturns.length + ')'],
      ['pending', 'Waiting to check (' + pendingList.length + ')'],
      ['overdue', 'Overdue (' + overdueList.length + ')']].map(function (f) {
      return '<button type="button" class="chip' + (ui.returnFilter === f[0] ? ' active' : '') +
        '" data-return-filter="' + f[0] + '">' + esc(f[1]) + '</button>';
    }).join('');
    return pageHead('Returns & Exchange', exchangeDays + '-day exchange · store credit on approval.' + sampleMixNote(['returns', 'credits'])) +
      savedViewsBar('returns') +
      '<div class="toolbar"><div class="chips" role="group" aria-label="Filter returns">' + filterChips + '</div>' +
      '<span class="muted small">Pending ≤2 days: ' + (pendingList.length - overdueList.length) +
      ' · Overdue &gt;2 days: ' + overdueList.length + '</span></div>' +
      (returns.length ? '<div class="row-list">' + rows + '</div>' + pagerHtml('returns', retPg.page, returns.length)
        : emptyBox(ui.returnFilter === 'all' ? 'No returns yet. Create one from a delivered order.'
          : 'No returns in this filter.')) +
      '<section class="section"><h2>Store credits</h2>' + (creditsAll.length
        ? '<div class="table-wrap card-table"><table><thead><tr><th>Credit</th><th>Customer</th><th class="num">Issued</th><th class="num">Balance</th><th>Status</th><th>Validity</th><th>Redeem against unpaid order</th></tr></thead><tbody>' +
          credits.map(function (cr) {
            var cust = customerById(cr.customerId);
            var balance = Core.creditBalanceOf(state, cr);
            var expired = cr.expiresAt && String(cr.expiresAt) < String(state.today);
            var eligible = arr(state.orders).filter(function (o) {
              return o.customerId === cr.customerId && o.status !== 'cancelled' &&
                o.paymentStatus !== 'paid' && o.paymentStatus !== 'collected' &&
                num(o.total) - num(o.creditApplied) > 0;
            });
            var redeem = isOwnerRole() && balance > 0 && eligible.length
              ? '<form class="price-edit" data-redeem-form="' + esc(cr.id) + '">' +
                '<label class="sr-only">Order for credit ' + esc(cr.id) + '</label><select name="orderId">' +
                eligible.map(function (o) {
                  return '<option value="' + esc(o.id) + '">' + esc(o.id) + ' · due ' + money(dueOnDelivery(o)) + '</option>';
                }).join('') + '</select>' +
                '<label class="sr-only">Amount for credit ' + esc(cr.id) + '</label>' +
                '<input name="amount" type="number" min="1" step="1" max="' + balance + '" value="' + balance + '" required>' +
                '<button type="submit" class="btn btn-ghost btn-sm">Redeem</button></form>'
              : '<span class="muted small">' + (balance <= 0 ? 'No balance left' : 'No unpaid order for this customer') + '</span>';
            return '<tr><td data-label="Credit">' + esc(cr.id || '—') + demoBadge(cr) + '</td><td data-label="Customer">' + esc(cust ? cust.name : (cr.customerId || '—')) +
              '</td><td data-label="Issued" class="num">' + money(cr.amount) + '</td><td data-label="Balance" class="num">' + money(balance) +
              '</td><td data-label="Status">' + statusBadge(expired && balance === 0 ? 'expired' : (cr.status || 'issued')) +
              '</td><td data-label="Validity">To be confirmed by owner</td><td data-label="Redeem">' + redeem + '</td></tr>';
          }).join('') + '</tbody></table></div>' + pagerHtml('credits', credPg.page, creditsAll.length)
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
    return Core.customerSummary(state, cust.id).netSpent;
  }

  function viewCustomers() {
    var customers = arr(state.customers);
    var segments = Core.segmentSummary(state);
    var segByCustomer = Core.customerSegments(state).byCustomer;
    var consent = Core.consentSummary(state);
    var filter = ui.segmentFilter || 'all';
    var custQ = (ui.customerSearch || '').trim().toLowerCase();
    var shownAll = customers.filter(function (c) {
      if (filter !== 'all' && (segByCustomer[c.id] || []).indexOf(filter) === -1) return false;
      if (!custQ) return true;
      return (c.name + ' ' + (c.phone || '') + ' ' + (c.city || '')).toLowerCase().indexOf(custQ) !== -1;
    });
    var custPg = pageSlice(shownAll, (ui.listPage && ui.listPage.customers) || 1);
    if (ui.listPage) ui.listPage.customers = custPg.page;
    var shown = custPg.items;
    var segmentCards = '<div class="grid grid-cards segment-grid mx-seg">' + segments.map(function (s) {
      return '<button type="button" class="card' + (filter === s.key ? ' card-active' : '') +
        '" data-segment-filter="' + esc(s.key) + '" aria-pressed="' + (filter === s.key) + '" title="' + esc(s.label + ': ' + s.rule + (canViewFinance() ? ' · Paid by customers ' + money(s.collectedRevenue) : '')) + '">' +
        '<div class="stat-label">' + esc(s.label) + '</div><div class="stat-num">' + s.count + '</div>' +
        '<div class="stat-hint">' + esc(s.rule) + (canViewFinance() ? '<br>Paid by customers ' + money(s.collectedRevenue) : '') + '</div></button>';
    }).join('') + '</div>' +
      '<p class="muted small segment-note">Groups are worked out from order history. ' +
      consent.marketing + ' of ' + consent.customers + ' have marketing consent; ' +
      consent.withdrawn + ' withdrew it.' +
      (canViewFinance() ? '' : ' Money totals are owner-only.') + '</p>';
    var custCards = shown.length ? '<div class="row-list mx-cust-cards">' + shown.map(function (c) {
      var sum = Core.customerSummary(state, c.id);
      return '<article class="row-card mx-cust-card" data-row-id="' + esc(c.id) + '">' +
        '<div class="row-head"><div><strong>' + esc(c.name) + '</strong>' + demoBadge(c) +
        '<div class="muted small">' + esc(c.phone || '—') + ' · ' + esc(c.city || '—') + '</div></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-customer="' + esc(c.id) + '">Open</button></div>' +
        '<div class="mx-stock-grid">' +
        '<div><span class="mx-stock-num">' + customerOrders(c.id).length + '</span><span class="mx-stock-label">Orders</span></div>' +
        (canViewFinance() ? '<div><span class="mx-stock-num">' + money(sum.paidCollected - sum.refundsPending - sum.refundsPaid) + '</span><span class="mx-stock-label">Paid by customer</span></div>' : '') +
        '<div><span class="mx-stock-num">' + money(sum.creditOutstanding) + '</span><span class="mx-stock-label">Store credit</span></div>' +
        '</div></article>';
    }).join('') + '</div>' : '';
    var list = shown.length
      ? '<div class="table-wrap card-table mx-cust-table"><table><thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Segments</th><th class="num">Orders</th>' + (canViewFinance() ? '<th class="num">Paid by customer</th>' : '') + '<th class="num">Store credit</th><th></th></tr></thead><tbody>' +
        shown.map(function (c) {
          var sum = Core.customerSummary(state, c.id);
          var segs = (segByCustomer[c.id] || []).map(function (k) {
            var def = segments.filter(function (s) { return s.key === k; })[0];
            return badge(def ? def.label : label(k));
          }).join(' ');
          return '<tr data-row-id="' + esc(c.id) + '"><td data-label="Customer"><strong>' + esc(c.name) + '</strong>' + demoBadge(c) +
            '<div class="muted small">Since ' + fmtDate(c.joined) + ' · source ' + esc(label(c.leadSource || 'not recorded')) + '</div></td>' +
            '<td data-label="Phone">' + esc(c.phone || '—') + '</td>' +
            '<td data-label="City">' + esc(c.city || '—') + '</td>' +
            '<td data-label="Segments">' + (segs || '<span class="muted small">—</span>') + '</td>' +
            '<td data-label="Orders" class="num">' + customerOrders(c.id).length + '</td>' +
            (canViewFinance() ? '<td data-label="Paid by customer" class="num">' + money(sum.paidCollected - sum.refundsPending - sum.refundsPaid) + '</td>' : '') +
            '<td data-label="Store credit" class="num">' + money(sum.creditOutstanding) + '</td>' +
            '<td data-label=""><button type="button" class="btn btn-ghost btn-sm" data-customer="' + esc(c.id) + '">Open</button></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p class="muted small">' + (canViewFinance() ? 'Paid by customer = money received from this customer, minus any refund to pay or sent. ' : 'Money totals are owner-only. ') + 'Showing ' +
        shown.length + ' of ' + customers.length + ' customers' +
        (filter !== 'all' ? ' in this segment. <button type="button" class="chip" data-segment-filter="all">Show all</button>' : '.') + '</p>'
      : emptyBox('No customers in this segment.');
    var detail = '';
    var cust = ui.selectedCustomer ? customerById(ui.selectedCustomer) : null;
    if (cust) {
      var profile = Core.customer360(state, cust.id);
      var segBadges = profile.segments.map(function (k) {
        var def = segments.filter(function (s) { return s.key === k; })[0];
        return badge(def ? def.label : label(k), 'ok');
      }).join(' ');
      detail = '<section class="section card mx-profile" id="customer-360"><div class="row-head"><h2>' +
        esc(cust.name) + ' — customer details' + demoBadge(cust) + '</h2>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="close-customer">Close</button></div>' +
        (segBadges ? '<p>' + segBadges + '</p>' : '') +
        '<dl class="kv"><div><dt>Phone</dt><dd>' + esc(cust.phone || '—') + '</dd></div>' +
        '<div><dt>Instagram</dt><dd>' + esc(cust.instagramHandle || '—') + '</dd></div>' +
        '<div><dt>City</dt><dd>' + esc(cust.city || '—') + '</dd></div>' +
        '<div><dt>Customer since</dt><dd>' + fmtDate(cust.joined) + '</dd></div>' +
        '<div><dt>Lead source</dt><dd>' + esc(label(profile.leadSource || 'not recorded')) + '</dd></div>' +
        '<div><dt>Marketing consent</dt><dd>' + (profile.consent.marketing ? 'Given' : 'Not given') +
        (profile.consent.source ? ' · ' + esc(profile.consent.source) : '') +
        (profile.consent.date ? ' · ' + fmtDate(profile.consent.date) : '') +
        (profile.consent.withdrawnDate ? ' · withdrawn ' + fmtDate(profile.consent.withdrawnDate) : '') + '</dd></div>' +
        '<div><dt>WhatsApp consent</dt><dd>' + (profile.consent.whatsapp ? 'Given' : 'Not given') +
        (profile.consent.whatsapp
          ? (profile.consent.source ? ' · ' + esc(profile.consent.source) : ' · source not recorded') +
            (profile.consent.date ? ' · ' + fmtDate(profile.consent.date) : ' · date not recorded')
          : '') + '</dd></div>' +
        '<div><dt>Orders</dt><dd>' + profile.ordersCount + ' (' + profile.openOrders + ' open)</dd></div>' +
        (canViewFinance() ? '<div><dt>Average order</dt><dd>' + money(profile.aov) + '</dd></div>' : '') +
        '<div><dt>Last order</dt><dd>' + fmtDate(profile.lastOrderDate) + '</dd></div>' +
        (canViewFinance() ? '<div><dt>Money received from customer</dt><dd>' + money(profile.summary.paidCollected) + '</dd></div>' +
        '<div><dt>Refund to pay</dt><dd>' + money(profile.summary.refundsPending) + '</dd></div>' : '') +
        '<div><dt>Store credit with customer</dt><dd>' + money(profile.creditBalance) + '</dd></div>' +
        (canViewFinance() ? '<div><dt>Paid by customer</dt><dd>' + money(profile.summary.paidCollected - profile.summary.refundsPending - profile.summary.refundsPaid) + '</dd></div>' : '') +
        '<div><dt>Returns</dt><dd>' + profile.returnsCount + ' (' + profile.returnRatePct + '% of orders)</dd></div></dl>' +
        (canViewFinance() ? '<p class="muted small">Paid by customer = money received from this customer, minus any refund to pay or sent. Cash on delivery counts only once collected.</p>' : '<p class="muted small">Money totals are owner-only.</p>') +
        (profile.sizesBought.length ? '<h2>Sizes bought</h2><p class="small">' +
          profile.sizesBought.map(function (s) { return esc(s.label) + ' × ' + s.qty; }).join(' · ') + '</p>' : '') +
        (isReadOnly() ? '' :
        '<details class="create-order"><summary>Edit customer details</summary>' +
        '<form id="edit-customer" class="form-grid" data-customer-id="' + esc(cust.id) + '">' +
        '<div><label for="ec-name">Name</label><input id="ec-name" required maxlength="80" value="' + esc(cust.name) + '"></div>' +
        '<div><label for="ec-phone">Phone</label><input id="ec-phone" type="tel" maxlength="15" value="' + esc(cust.phone || '') + '"></div>' +
        '<div><label for="ec-city">City</label><input id="ec-city" maxlength="80" value="' + esc(cust.city || '') + '"></div>' +
        '<div><label for="ec-address">Address</label><input id="ec-address" maxlength="300" value="' + esc(cust.address || '') + '"></div>' +
        '<div><label for="ec-pin">PIN code</label><input id="ec-pin" inputmode="numeric" maxlength="6" value="' + esc(cust.pin || '') + '"></div>' +
        '<button type="submit" class="btn btn-primary">Save details</button></form></details>') +
        '<div class="actions">' +
        (['owner', 'manager', 'staff', 'sales', 'support'].indexOf(effectiveRole()) === -1 ? '' :
        (profile.consent.marketing
          ? '<button type="button" class="btn btn-sm btn-danger" data-consent-optout="' + esc(cust.id) + '">Record opt-out</button>'
          : '<button type="button" class="btn btn-sm btn-primary" data-consent-give="' + esc(cust.id) + '">Record marketing consent only</button>') +
        (profile.consent.whatsapp ? '' : '<button type="button" class="btn btn-sm btn-ghost" data-consent-whatsapp="' + esc(cust.id) + '">Record WhatsApp consent only</button>')) +
        (canViewModule('orders') && !isReadOnly()
          ? '<button type="button" class="btn btn-sm btn-ghost" data-create-order-for="' + esc(cust.id) + '">Create order</button>' : '') + '</div>' +
        (isReadOnly() || effectiveRole() === 'marketer'
          ? '<p class="muted small mt">Adding customer notes is not available for your role.</p>'
          : '<form id="add-note" class="inline-form mt"><label class="sr-only" for="note-text">Add a note</label>' +
            '<input id="note-text" placeholder="Add a dated note about this customer…" required>' +
            '<button type="submit" class="btn btn-sm btn-primary">Add note</button></form>') +
        '<h2 class="mt">Order history</h2>' +
        (customerOrders(cust.id).length
          ? '<ul class="timeline">' + customerOrders(cust.id).slice()
              .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); })
              .map(function (o) {
                return '<li><strong>' + esc(o.id) + '</strong> ' + statusBadge(o.status) + demoBadge(o) +
                  ' <span class="muted small">' + fmtDate(o.createdAt) + ' · ' + money(o.total) + '</span> ' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-open-order="' + esc(o.id) + '">Open order</button></li>';
              }).join('') + '</ul>'
          : '<p class="muted">No orders yet.</p>') +
        '<h2 class="mt">Full timeline</h2>' +
        (profile.timeline.length ? '<ul class="timeline">' + profile.timeline.slice().reverse().map(function (t) {
          return '<li><span class="muted small">' + fmtDate(t.date) + '</span> ' + badge(label(t.type)) +
            ' <strong>' + esc(t.title) + '</strong>' +
            (t.detail ? '<div class="muted small">' + esc(t.detail) + '</div>' : '') + '</li>';
        }).join('') + '</ul>' : '<p class="muted">No activity recorded yet.</p>') +
        '</section>';
    }
    return pageHead('Customers') + segmentCards +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="customer-search">Search customers</label>' +
      '<input id="customer-search" type="search" placeholder="Search name, phone, city…" value="' +
      esc(ui.customerSearch || '') + '"></div></div>' +
      (isReadOnly() ? '' :
      '<details class="card create-order"><summary>+ Add customer</summary>' +
      '<form id="add-customer" class="form-grid">' +
      '<div><label for="cust-name">Name</label><input id="cust-name" required maxlength="80"></div>' +
      '<div><label for="cust-phone">Phone</label><input id="cust-phone" type="tel" maxlength="15" placeholder="10-digit mobile"></div>' +
      '<div><label for="cust-city">City</label><input id="cust-city" maxlength="80"></div>' +
      '<div><label for="cust-address">Address</label><input id="cust-address" maxlength="300"></div>' +
      '<div><label for="cust-pin">PIN code</label><input id="cust-pin" inputmode="numeric" maxlength="6"></div>' +
      '<button type="submit" class="btn btn-primary">Add customer</button></form></details>') +
      '<div class="mx-crm-layout' + (detail ? ' mx-crm-open' : '') + '">' +
      '<div class="mx-crm-list">' + list + custCards +
      (shownAll.length ? pagerHtml('customers', custPg.page, shownAll.length) : '') +
      '</div>' + detail + '</div>';
  }

  /* ---------- Inbox ---------- */
  function viewInbox() {
    var chats = arr(state.chats).filter(function (c) { return ui.inboxFilter !== 'unread' || num(c.unread) > 0; });
    var selected = chats.filter(function (c) { return c.id === ui.selectedChat; })[0] || chats[0] || null;
    if (selected) ui.selectedChat = selected.id;
    var list = chats.length ? '<div class="chat-list">' + chats.map(function (ch) {
      var cust = customerById(ch.customerId);
      var last = arr(ch.messages).slice(-1)[0];
      return '<button type="button" class="card chat-item' + (selected && ch.id === selected.id ? ' active' : '') + '" data-chat="' + esc(ch.id) + '">' +
        '<div class="row-head"><strong>' + esc(cust ? cust.name : 'Unknown customer') + '</strong>' + demoBadge(ch) +
        (num(ch.unread) ? badge(num(ch.unread) + ' unread', 'warn') : '') + '</div>' +
        '<div class="muted small">' + esc(label(ch.channel)) + (ch.takeover ? ' · You are replying' : '') + '</div>' +
        (last ? '<div class="small">' + esc(String(last.text || '').slice(0, 90)) + '</div>' +
          (last.at ? '<div class="muted small">' + fmtDate(last.at) + '</div>' : '') : '') + '</button>';
    }).join('') + '</div>' : emptyBox('No conversations yet.');

    var pane = '';
    if (selected) {
      var cust2 = customerById(selected.customerId);
      var linked = selected.linkedOrderId ? orderById(selected.linkedOrderId) : null;
      pane = '<div class="card" id="chat-pane"><button type="button" class="btn btn-ghost btn-sm inbox-back" id="inbox-back">← All conversations</button>' +
        '<div class="row-head"><h2>' + esc(cust2 ? cust2.name : 'Conversation') + demoBadge(selected) + '</h2>' +
        '<span>' + badge(label(selected.channel)) + ' ' + (selected.takeover ? badge('You are replying', 'warn') : badge('Replies saved only')) + '</span></div>' +
        '<p class="muted small">' + (cust2 ? esc(cust2.phone || '') + (cust2.city ? ' · ' + esc(cust2.city) : '') + ' · ' : '') +
        (linked ? 'Linked order <button type="button" class="chip" data-open-order="' + esc(linked.id) + '">' + esc(linked.id) + '</button> ' + statusBadge(linked.status) + demoBadge(linked)
                : 'No linked order') + '</p>' +
        '<div class="messages">' + (arr(selected.messages).length
          ? arr(selected.messages).map(function (m) {
              var mine = ['staff', 'agent', 'admin', 'store', 'human', 'ai', 'support'].indexOf(norm(m.from)) !== -1;
              return '<div class="msg' + (mine ? ' mine' : '') + '">' + esc(m.text) +
                '<div class="msg-meta">' + esc(label(m.from)) + (m.at ? ' · ' + fmtDate(m.at) : '') + '</div></div>';
            }).join('')
          : '<p class="muted">No messages in this conversation yet.</p>') + '</div>' +
        '<p class="small">Marketing consent: ' + (cust2 && cust2.consent ? badge('Given', 'ok') : badge('Not given', 'bad')) + '</p>' +
        (selected.takeover
          ? '<form id="reply-form" class="reply-row"><label class="sr-only" for="reply-text">Reply</label>' +
            '<input id="reply-text" type="text" placeholder="Write a reply…" required>' +
            '<label class="sr-only" for="reply-kind">Reply type</label>' +
            '<select id="reply-kind"><option value="service">Service reply</option><option value="marketing">Marketing</option></select>' +
            '<button type="submit" class="btn btn-primary">Save reply (not sent — channel not connected)</button></form>'
          : '<p class="note">Tap “Reply myself” to write a reply. It will be saved, not sent.</p>') +
        '<div class="actions">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="chat-read">Mark read</button>' +
        (selected.takeover
          ? badge('You are replying', 'warn') + '<button type="button" class="btn btn-ghost btn-sm" id="chat-release">Stop replying</button>'
          : '<button type="button" class="btn btn-gold btn-sm" id="chat-takeover">Reply myself</button>') +
        (cust2 ? '<button type="button" class="btn btn-ghost btn-sm" data-customer="' + esc(cust2.id) + '">Open customer</button>' : '') +
        '</div><p class="muted small mt">Replies are saved here and are not sent to the customer until a channel is connected. Marketing replies need recorded consent.</p></div>';
    }
    return pageHead('Inbox') +
      '<div class="note mb"><strong>Not sent — WhatsApp not connected.</strong> Replies written here are saved only; customers do not receive them.</div>' +
      savedViewsBar('inbox') +
      filterChips('data-inbox-filter', [['all', 'All conversations'], ['unread', 'Unread only']], ui.inboxFilter) +
      '<div class="chat-layout' + (ui.inboxShowPane ? ' show-pane' : '') + '"><div class="chat-list-wrap">' + list + '</div><div>' + pane + '</div></div>';
  }


  /* ---------- shared expansion helpers ---------- */
  function sampleNote(text, keys, noSampleText, reviewText) {
    /* H-fixround: screen copy carries no workspace label; the
       not-connected facts in the neutral wording stay. */
    var shown = IS_REVIEW_BUILD ? reviewText : (noSampleText || text);
    return shown ? '<div class="note mb">' + esc(shown) + '</div>' : '';
  }
  function statCard(title, value, hint) {
    return '<div class="card" title="' + esc(hint) + '"><div class="stat-label">' + esc(title) + '</div>' +
      '<div class="stat-num">' + esc(value) + '</div><div class="stat-hint">' + esc(hint) + '</div></div>';
  }
  function deltaText(n, suffix) {
    if (!n) return 'same as previous period';
    return (n > 0 ? '+' : '') + n + (suffix || '') + ' vs previous period';
  }
  function simpleTable(head, rows, emptyMsg) {
    if (!rows.length) return emptyBox(emptyMsg || 'No records yet.');
    return '<p class="swipe-hint" aria-hidden="true">Swipe sideways for more columns →</p>' +
      '<div class="table-wrap"><table><thead><tr>' +
      head.map(function (h) { return '<th' + (h.charAt(0) === '#' ? ' class="num"' : '') + '>' +
        esc(h.replace(/^#/, '')) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function filterChips(attr, options, current) {
    return '<div class="chips" role="group">' + options.map(function (o) {
      return '<button type="button" class="chip' + (current === o[0] ? ' active' : '') +
        '" ' + attr + '="' + esc(o[0]) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  /* Insight cards: what we saw / data / why it matters / action /
     confidence + freshness. Derived only from recorded events;
     no sessions = no recommendation. */
  function intelInsightsHtml(summary, top, days) {
    var fresh = 'Last ' + days + ' days ending ' + fmtDate(state.today) +
      ' · ' + summary.sessions + ' sessions recorded';
    if (!summary.sessions) {
      return '<section class="section"><h2>Insights</h2>' +
        emptyBox('No website sessions recorded in this period, so there is nothing honest to recommend yet. Insights appear once visits are recorded.') +
        '<p class="muted small">' + esc(fresh) + '</p></section>';
    }
    var conf = summary.sessions >= 200 ? 'Confidence: reasonable (200+ sessions)'
      : summary.sessions >= 50 ? 'Confidence: low — small sample, treat as a hint'
      : 'Confidence: very low — under 50 sessions, do not act on this alone';
    var cards = [];
    var steps = summary.steps || [];
    var worst = null;
    for (var i = 1; i < steps.length; i++) {
      if (steps[i - 1].count > 0) {
        var drop = Math.round(100 * (1 - steps[i].count / steps[i - 1].count));
        if (!worst || drop > worst.drop) worst = { from: steps[i - 1], to: steps[i], drop: drop };
      }
    }
    if (worst && worst.drop > 0) cards.push({
      title: 'Biggest drop: ' + worst.from.label + ' \u2192 ' + worst.to.label,
      data: worst.from.count + ' sessions reached ' + worst.from.label + ', ' +
        worst.to.count + ' reached ' + worst.to.label + ' (' + worst.drop + '% drop).',
      why: 'This is where the most interested visitors are being lost.',
      action: 'Open that step on a phone and check price clarity, size choice and the next button before changing anything else.' });
    var viewed = (top || []).filter(function (r) { return r.views >= 10; })
      .sort(function (a, b) { return a.viewToCartPct - b.viewToCartPct; })[0];
    if (viewed) cards.push({
      title: 'Looked at, rarely bagged: ' + viewed.name,
      data: viewed.views + ' views, ' + viewed.carts + ' add-to-cart (' +
        viewed.viewToCartPct + '% view-to-cart), ' + viewed.purchases + ' purchases.',
      why: 'People find this style but hesitate — price, sizes, photos or fabric detail may be unclear.',
      action: 'Check this product page first: exact measurements, clear price and size availability.' });
    if (summary.whatsappClicks > 0) cards.push({
      title: 'WhatsApp is a real buying path',
      data: summary.whatsappClicks + ' WhatsApp clicks vs ' +
        summary.purchaseSessions + ' orders from visits in this period.',
      why: 'Many customers prefer asking on WhatsApp over checking out online.',
      action: 'Keep the WhatsApp number visible and reply fast during customer-service hours; do not hide it behind checkout.' });
    if (!cards.length) return '';
    return '<section class="section"><h2>Insights</h2><div class="grid grid-cards">' +
      cards.map(function (c) {
        return '<article class="card"><h3>' + esc(c.title) + '</h3>' +
          '<p class="small"><strong>Data:</strong> ' + esc(c.data) + '</p>' +
          '<p class="small"><strong>Why it matters:</strong> ' + esc(c.why) + '</p>' +
          '<p class="small"><strong>Suggested action:</strong> ' + esc(c.action) + '</p>' +
          '<p class="muted small">' + esc(conf) + ' · ' + esc(fresh) + '</p></article>';
      }).join('') + '</div></section>';
  }

  /* ---------- Intelligence ---------- */
  function viewIntelligence() {
    var days = ui.intelDays || 28;
    var summary = Core.intelligenceSummary(state, days);
    var funnel = summary;
    var top = Core.topViewedProducts(state, days, 10);
    var cats = Core.categoryViews(state, days);
    var searches = Core.searchTerms(state, days).slice(0, 12);
    var sources = Core.sourceSummary(state, days);
    var devices = Core.deviceSummary(state, days);
    var journeys = Core.topJourneys(state, days, 8);
    var daily = Core.dailySessions(state, days);
    var funnelRows = funnel.steps.map(function (s) {
      return { label: s.label, value: s.count,
        display: s.count + ' · ' + s.pctOfSessions + '%',
        color: '#5C1A24', title: s.label + ': ' + s.count + ' sessions (' + s.pctOfSessions + '% of sessions)' };
    });
    return pageHead('Intelligence',
      'Traffic, views and drop-offs. Aggregate only.') +
      sampleNote('', ['events'], 'Numbers below are from website records. Google Analytics is not connected.', 'Google Analytics is not connected. Numbers below are from the records in this admin.') +
      '<div class="toolbar">' + filterChips('data-intel-days',
        [['7', 'Last 7 days'], ['28', 'Last 28 days']], String(days)) +
      '<span class="muted small">Period ending ' + fmtDate(state.today) + ' · purchases reconcile to website orders in the period' + (canViewFinance() ? ' · order value is not money received' : ' · money totals are owner-only') + '</span></div>' +
      '<div class="grid grid-cards">' +
      statCard('Sessions', summary.sessions, deltaText(summary.deltas.sessions)) +
      statCard('Product views', summary.productViews, deltaText(summary.deltas.productViews)) +
      statCard('Orders from visits', summary.purchaseSessions, deltaText(summary.deltas.purchases)) +
      statCard('Bought after visiting', summary.conversionPct + '%', deltaText(summary.deltas.conversionPct, ' pts')) +
      statCard('WhatsApp clicks', summary.whatsappClicks, 'Reported separately from purchases, never merged') +
      '</div>' +
      intelInsightsHtml(summary, top, days) +
      '<div class="chart-grid">' +
      chartCard('Visit to order', 'How many visits reach each step.',
        svgHBars(funnelRows),
        'Funnel: ' + funnel.steps.map(function (s) { return s.label + ' ' + s.count; }).join(', ') + '.',
        ['Step', 'Sessions', '% of sessions'],
        funnel.steps.map(function (s) {
          return '<tr><td>' + esc(s.label) + '</td><td class="num">' + s.count +
            '</td><td class="num">' + s.pctOfSessions + '%</td></tr>';
        })) +
      chartCard('Daily sessions', 'Sessions per day with purchases marked in the data table.',
        svgBars(daily.map(function (d) {
          return { label: shortDate(d.date), value: d.sessions,
            title: fmtDate(d.date) + ': ' + d.sessions + ' sessions, ' + d.purchases + ' purchases' };
        }), { labelEvery: days > 14 ? 4 : 1 }),
        'Daily sessions over ' + days + ' days, total ' + summary.sessions + '.',
        ['Date', 'Sessions', 'Purchases'],
        daily.map(function (d) {
          return '<tr><td>' + fmtDate(d.date) + '</td><td class="num">' + d.sessions +
            '</td><td class="num">' + d.purchases + '</td></tr>';
        })) +
      '</div>' +
      '<section class="section"><h2>Top viewed products</h2>' +
      simpleTable(canViewFinance() ? ['Product', 'Category', '#Views', '#View sessions', '#Add to cart', '#View to cart', '#Purchases', '#Order value'] : ['Product', 'Category', '#Views', '#View sessions', '#Add to cart', '#View to cart', '#Purchases'],
        top.map(function (r) {
          return '<tr><td><strong>' + esc(r.name) + '</strong><div class="muted small">' + money(r.price) + '</div></td>' +
            '<td>' + esc(displayCategory(r.category)) + '</td><td class="num">' + r.views + '</td><td class="num">' + r.viewSessions +
            '</td><td class="num">' + r.carts + '</td><td class="num">' + r.viewToCartPct + '%</td>' +
            '<td class="num">' + r.purchases + '</td>' + (canViewFinance() ? '<td class="num">' + money(r.revenue) + '</td>' : '') + '</tr>';
        }), 'No product views in this period.') + '</section>' +
      '<div class="chart-grid"><section class="card"><h2>Views by category</h2>' +
      svgHBars(cats.map(function (c) {
          return { label: displayCategory(c.category), value: c.views, display: String(c.views),
          title: displayCategory(c.category) + ': ' + c.views + ' views across ' + c.products + ' products' };
      })) + '</section>' +
      '<section class="card"><h2>Devices</h2>' +
      svgHBars(devices.map(function (d) {
        return { label: label(d.device), value: d.sessionCount,
          display: d.sessionCount + ' · ' + d.sharePct + '%',
          title: label(d.device) + ': ' + d.sessionCount + ' sessions, conversion ' + d.conversionPct + '%' };
      })) +
      '<p class="muted small">Conversion by device: ' + devices.map(function (d) {
        return label(d.device) + ' ' + d.conversionPct + '%';
      }).join(' · ') + '</p></section></div>' +
      '<section class="section"><h2>Traffic sources and conversion</h2>' +
      simpleTable(canViewFinance() ? ['Source', '#Sessions', '#Product views', '#WhatsApp clicks', '#Purchases', '#Conversion', '#Order value'] : ['Source', '#Sessions', '#Product views', '#WhatsApp clicks', '#Purchases', '#Conversion'],
        sources.map(function (r) {
          return '<tr><td><strong>' + esc(label(r.source)) + '</strong> <span class="muted small">' + esc(r.medium) + '</span></td>' +
            '<td class="num">' + r.sessionCount + '</td><td class="num">' + r.views + '</td>' +
            '<td class="num">' + r.whatsappClicks + '</td><td class="num">' + r.purchases + '</td>' +
            '<td class="num">' + r.conversionPct + '%' + '</td>' + (canViewFinance() ? '<td class="num">' + money(r.revenue) + '</td>' : '') + '</tr>';
        })) + '</section>' +
      '<div class="chart-grid"><section class="card"><h2>Onsite search terms</h2>' +
      (searches.length ? '<ul class="timeline">' + searches.map(function (t) {
        return '<li><strong>' + esc(t.term) + '</strong> · ' + t.searches + ' searches' +
          (t.zeroResults ? ' ' + badge(t.zeroResults + ' with no results', 'bad') : '') + '</li>';
      }).join('') + '</ul><p class="muted small">Searches with no results are a catalogue to-do list: customers asked for something the catalogue naming does not match.</p>'
        : emptyBox('No searches in this period.')) + '</section>' +
      '<section class="card"><h2>Common journeys</h2>' +
      (journeys.journeys.length ? '<ul class="timeline">' + journeys.journeys.map(function (j) {
        return '<li>' + esc(j.path) + ' <span class="muted small">· ' + j.sessions + ' sessions</span></li>';
      }).join('') + '</ul>' : emptyBox('No journey pattern reached the reporting minimum.')) +
      '<p class="muted small">Aggregate paths only. Patterns with fewer than ' + journeys.minCell +
      ' sessions are hidden (' + journeys.suppressedPatterns + ' patterns, ' + journeys.suppressedSessions +
      ' sessions) so no individual can be identified.</p></section></div>' +
      '<details class="card"><summary>Privacy — what is recorded</summary><ul class="timeline">' +
      '<li>First-party aggregate events only: no names, phone numbers, fingerprints, session replay or precise location in behaviour records.</li>' +
      '<li>No consent banner or consent gate is connected yet: page-view and shopping events are recorded on visit with a rotating session id (rotates after 30 minutes idle) and no personal details in the events. A consent gate is a pending owner decision.</li>' +
      (IS_REVIEW_BUILD ? '<li>Nothing is connected here.</li>' : '<li>First-party server events from the website are recorded here; campaign links should keep consistent source tags so sources stay readable.</li>') +
      '<li>Google Analytics and Search Console are not connected; the figures above come from website records.</li>' +
      '' +
      '</ul><div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-go-module="integrations">Open Integrations</button></div></details>';
  }

  /* ---------- Leads ---------- */
  function leadActions(lead) {
    var acts = [];
    function btn(to, text, kind) {
      return '<button type="button" class="btn btn-sm ' + (kind || 'btn-primary') +
        '" data-lead-to="' + to + '" data-lead-id="' + esc(lead.id) + '">' + esc(text) + '</button>';
    }
    if (lead.status === 'new') acts.push(btn('contacted', 'Mark contacted'));
    if (lead.status === 'contacted') { acts.push(btn('qualified', 'Qualify')); acts.push(btn('follow-up', 'Follow up in 2 days', 'btn-gold')); }
    if (lead.status === 'qualified') acts.push(btn('follow-up', 'Follow up in 2 days', 'btn-gold'));
    if (lead.status === 'follow-up') { acts.push(btn('contacted', 'Mark contacted')); acts.push(btn('qualified', 'Qualify')); }
    if (lead.status === 'lost') acts.push(btn('new', 'Reopen lead', 'btn-ghost'));
    var extra = '';
    if (['qualified', 'follow-up'].indexOf(lead.status) !== -1) {
      extra += '<span class="inline-form"><label for="convert-' + esc(lead.id) + '">Link to customer</label>' +
        '<select id="convert-' + esc(lead.id) + '"><option value="">Choose customer…</option>' + arr(state.customers).map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(c.name) + sampleSuffix(c) + '</option>';
        }).join('') + '</select>' +
        '<button type="button" class="btn btn-sm btn-primary" data-lead-convert="' + esc(lead.id) + '" disabled title="Choose a customer first">Convert to customer</button></span>';
    }
    if (['new', 'contacted', 'qualified', 'follow-up'].indexOf(lead.status) !== -1) {
      extra += '<span class="inline-form"><label for="lost-' + esc(lead.id) + '">Lost reason</label>' +
        '<select id="lost-' + esc(lead.id) + '"><option value="">Choose reason…</option><option value="price">Price</option>' +
        '<option value="size-unavailable">Size unavailable</option><option value="no-reply">No reply</option>' +
        '<option value="bought-elsewhere">Bought elsewhere</option><option value="other">Other</option></select>' +
        '<button type="button" class="btn btn-sm btn-danger" data-lead-lost="' + esc(lead.id) + '" disabled title="Choose a lost reason first">Mark lost</button></span>';
    }
    return (acts.length || extra) ? '<div class="actions">' + acts.join('') + extra + '</div>' : '';
  }
  function viewLeads() {
    var pipeline = Core.leadPipelineCounts(state);
    var sources = Core.leadSourceSummary(state);
    var filter = ui.leadFilter || 'all';
    var leads = arr(state.leads).slice().sort(function (a, b) {
      return a.createdDate < b.createdDate ? 1 : -1;
    }).filter(function (l) {
      if (filter === 'unassigned') {
        return !l.assignedTo && !l.assignee &&
          ['converted', 'lost'].indexOf(l.status) === -1;
      }
      if (filter === 'needing-action') {
        var ids = {};
        Core.staleLeads(state).concat(Core.leadFollowUpsDue(state)).forEach(function (x) { ids[x.id] = true; });
        return !!ids[l.id];
      }
      return filter === 'all' || l.status === filter;
    });
    var unassignedLeads = arr(state.leads).filter(function (l) {
      return !l.assignedTo && !l.assignee && ['converted', 'lost'].indexOf(l.status) === -1;
    }).length;
    var options = [['all', 'All leads (' + pipeline.total + ')'],
      ['unassigned', 'Unassigned (' + unassignedLeads + ')'], ['needing-action', 'Needing action (' + (Core.staleLeads(state).length + Core.leadFollowUpsDue(state).length) + ')']].concat(
      ['new', 'contacted', 'qualified', 'follow-up', 'converted', 'lost'].map(function (s) {
        return [s, label(s) + ' (' + pipeline[s] + ')'];
      }));
    var leadQ = (ui.leadSearch || '').trim().toLowerCase();
    if (leadQ) leads = leads.filter(function (l) {
      return (String(l.name || '') + ' ' + String(l.phone || '') + ' ' +
        String(l.instagramHandle || '') + ' ' + String(l.message || '')).toLowerCase().indexOf(leadQ) !== -1;
    });
    var leadPaged = pageSlice(leads, (ui.listPage && ui.listPage.leads) || 1, 10); if (ui.listPage) ui.listPage.leads = leadPaged.page;
    var rows = leadPaged.items.map(function (lead) {
      var product = lead.productId ? productById(lead.productId) : null;
      var duplicates = Core.leadDuplicates(state, lead);
      var score = Core.leadScore(state, lead);
      var cust = lead.customerId ? customerById(lead.customerId) : null;
      /* Compact row (checker MED-1): front = name + one sub-line,
         every control behind tap-expand. */
      var sub = label(lead.status) + ' · ' + label(lead.source) + ' · ' +
        fmtDate(lead.createdDate) +
        (lead.nextFollowUpDate && ['converted', 'lost'].indexOf(lead.status) === -1
          ? ' · follow-up ' + fmtDate(lead.nextFollowUpDate) : '') +
        (duplicates.length ? ' · possible duplicate' : '');
      return '<article class="row-card lead-row"><details class="lead-details">' +
        '<summary class="lead-summary"><span class="lead-main">' +
        '<span class="row-title">' + esc(lead.name || lead.instagramHandle || lead.id) + '</span>' +
        '<span class="lead-sub">' + esc(sub) + '</span></span>' +
        statusBadge(lead.status) + chev() + '</summary>' +
        '<div class="lead-body">' +
        '<div class="muted small">' + esc(lead.id) +
        (lead.phone ? ' · ' + esc(lead.phone) : '') +
        (lead.instagramHandle ? ' · ' + esc(lead.instagramHandle) : '') +
        ' · owner ' + esc(lead.owner || 'Store team') + demoBadge(lead) + '</div>' +
        '<p class="small">' + esc(lead.message || '') +
        (product ? '<br>Interested in <strong>' + esc(product.name) + '</strong> · ' + money(product.price) : '') +
        (lead.sizeInterest ? ' · size ' + esc(lead.sizeInterest) : '') + '</p>' +
        '<details><summary class="small">Where they came from &amp; consent</summary><p class="muted small">First touch: ' + esc(label(lead.firstTouch.source)) + ' · ' + fmtDate(lead.firstTouch.date) +
        ' · Last touch: ' + esc(label(lead.lastTouch.source)) + ' · ' + fmtDate(lead.lastTouch.date) +
        (lead.content ? ' · from content ' + esc(lead.content) : '') +
        (lead.campaign ? ' · campaign ' + esc(lead.campaign) : '') +
        '<br>Consent: WhatsApp ' + (lead.consent.whatsapp ? 'given' : 'not given') +
        ' · marketing ' + (lead.consent.marketing ? 'given' : 'not given') +
        (lead.lostReason ? ' · lost: ' + esc(label(lead.lostReason)) : '') + '</p></details>' +
        (duplicates.length ? '<p class="note small">Same phone or handle as ' +
          duplicates.map(function (d) { return esc(d.kind + ' ' + d.name + ' (' + d.id + ')'); }).join(', ') +
          '. Records are never merged automatically — review by hand.</p>' : '') +
        (cust ? '<p class="small">Customer: <button type="button" class="chip" data-customer="' + esc(cust.id) + '">' +
          esc(cust.name) + '</button>' +
          (lead.orderId ? ' · order <button type="button" class="chip" data-open-order="' + esc(lead.orderId) + '">' +
            esc(lead.orderId) + '</button>' : '') + '</p>' : '') +
        '<details><summary class="small">How keen is this lead?</summary><ul class="timeline">' +
        score.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></details>' +
        leadActions(lead) +
        '<div class="actions">' + assignControl('lead', lead, 24, { compact: true }) + '</div>' +
        '</div></details></article>';
    }).join('');
    return pageHead('Leads', 'Enquiries and follow-ups.') +
      sampleNote('WhatsApp/Instagram not connected.', ['leads'], 'WhatsApp/Instagram not connected.', 'WhatsApp/Instagram not connected.') +
      '<div class="grid grid-cards">' +
      statCard('Total leads', pipeline.total, 'Across all sources') +
      statCard('New and waiting', pipeline['new'], Core.staleLeads(state).length + ' waiting over a day') +
      statCard('Follow-ups due', Core.leadFollowUpsDue(state).length, 'Due today or overdue') +
      statCard('Converted', pipeline.converted, 'Linked to a customer record') +
      statCard('Unassigned', unassignedLeads, 'Open leads with nobody assigned') +
      '</div>' +
      '<details class="card create-order"><summary>+ Add lead</summary>' +
      '<form id="add-lead" class="form-grid">' +
      '<div><label for="lead-name">Name</label><input id="lead-name" placeholder="Customer name"></div>' +
      '<div><label for="lead-phone">Phone</label><input id="lead-phone" placeholder="10-digit mobile"></div>' +
      '<div><label for="lead-source">Source</label><select id="lead-source">' +
      ['instagram', 'whatsapp', 'google', 'website', 'referral', 'walk-in', 'other'].map(function (s) {
        return '<option value="' + s + '">' + label(s) + '</option>';
      }).join('') + '</select></div>' +
      '<div><label for="lead-message">What did they ask?</label><input id="lead-message" placeholder="Enquiry summary"></div>' +
      '<button type="submit" class="btn btn-primary">Add lead</button></form></details>' +
      '<div class="toolbar"><div class="grow"><label class="sr-only" for="lead-search">Search leads</label>' +
      '<input id="lead-search" type="search" placeholder="Search name, phone, handle…" value="' +
      esc(ui.leadSearch || '') + '"></div></div>' +
      '<div class="toolbar">' + filterChips('data-lead-filter', options, filter) + '</div>' +
      (leads.length ? '<div class="row-list">' + rows + '</div>' + pagerHtml('leads', leadPaged.page, leads.length, 10) : emptyBox('No leads in this stage.')) +
      '<section class="section"><h2>Leads by source</h2>' +
      simpleTable(canViewFinance() ? ['Source', '#Leads', '#Contacted', '#Converted', '#Orders', '#Order value', '#Median first response'] : ['Source', '#Leads', '#Contacted', '#Converted', '#Orders', '#Median first response'],
        sources.map(function (r) {
          return '<tr><td><strong>' + esc(label(r.source)) + '</strong></td><td class="num">' + r.leads +
            '</td><td class="num">' + r.contactedPct + '%</td><td class="num">' + r.converted +
            ' (' + r.convertedPct + '%)</td><td class="num">' + r.orders + '</td>' +
            (canViewFinance() ? '<td class="num">' + money(r.revenue) + '</td>' : '') + '<td class="num">' +
            (r.medianFirstResponseDays == null ? '—' : plural(r.medianFirstResponseDays, 'day', 'days')) + '</td></tr>';
        })) +
      (canViewFinance() ? '<p class="muted small">Order value counts only leads who became customers with an order. It is order value, not money received.</p>' : '<p class="muted small">Money totals are owner-only.</p>') + '</section>' ;
  }

  /* ---------- Socials ---------- */
  function postActions(post) {
    var acts = [];
    function btn(to, text, kind) {
      return '<button type="button" class="btn btn-sm ' + (kind || 'btn-primary') +
        '" data-post-to="' + to + '" data-post-id="' + esc(post.id) + '">' + esc(text) + '</button>';
    }
    if (post.status === 'idea') acts.push(btn('draft', 'Start draft'));
    if (post.status === 'draft') acts.push(btn('in-review', 'Send for review'));
    if (post.status === 'in-review') { if (canApprove()) acts.push(btn('approved', 'Approve')); acts.push(btn('draft', 'Back to draft', 'btn-ghost')); }
    if (post.status === 'approved' && canApprove()) acts.push(btn('scheduled', 'Save plan (not published)'));
    if (post.status === 'scheduled') {
      if (canApprove()) acts.push('<button type="button" class="btn btn-sm btn-gold" data-post-manual="' + esc(post.id) +
        '">Mark as published manually</button>');
      if (canApprove()) acts.push(btn('approved', 'Remove plan', 'btn-ghost'));
    }
    if (post.status === 'archived') acts.push(btn('draft', 'Restore to draft', 'btn-ghost'));
    else if (['approved', 'scheduled', 'published'].indexOf(post.status) === -1 || canApprove())
      acts.push(btn('archived', 'Archive', 'btn-ghost'));
    return acts.length ? '<div class="actions">' + acts.join('') + '</div>' : '';
  }
  function viewSocials() {
    var calendar = Core.contentCalendar(state);
    var performance = Core.postPerformance(state);
    var filter = ui.postFilter || 'all';
    var posts = calendar.posts.filter(function (p) { return filter === 'all' || p.status === filter; });
    var options = [['all', 'All content (' + calendar.posts.length + ')']].concat(
      ['idea', 'draft', 'in-review', 'approved', 'scheduled', 'published', 'archived']
        .filter(function (s) { return calendar.counts[s]; })
        .map(function (s) { return [s, label(s) + ' (' + calendar.counts[s] + ')']; }));
    var postPaged = pageSlice(posts, (ui.listPage && ui.listPage.socials) || 1, 10);
    if (ui.listPage) ui.listPage.socials = postPaged.page;
    var rows = postPaged.items.map(function (post) {
      var product = post.productId ? productById(post.productId) : null;
      var attr = Core.postAttribution(state, post.id);
      var when = post.status === 'published' ? 'Published ' + fmtDate(post.publishedDate) +
          (post.publishedManually ? ' (posted outside this system)' : '')
        : post.scheduledDate ? 'Planned ' + fmtDate(post.scheduledDate) : 'No date planned';
      return '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + esc(post.caption) + '</span>' + demoBadge(post) + '<div class="muted small">' +
        esc(label(post.platform)) + ' · ' + esc(label(post.format)) + ' · ' + esc(when) +
        ' · owner ' + esc(post.owner || 'Store team') + '</div></div>' +
        '<span>' + statusBadge(post.status) + '</span></div>' +
        '<p class="small">' + esc(post.assetNote || '') +
        (product ? '<br>Features <strong>' + esc(product.name) + '</strong> · catalogue price ' + money(product.price) +
          ' (price always comes from the catalogue, never typed into a caption)' : '') +
        (post.approvedBy ? '<br>Approved by ' + esc(post.approvedBy) +
          (post.approvalDate ? ' on ' + fmtDate(post.approvalDate) : '') : '') + '</p>' +
        (post.metrics ? '<p class="small">Reach ' + post.metrics.reach.toLocaleString('en-IN') +
          ' · views ' + post.metrics.views.toLocaleString('en-IN') + ' · saves ' + post.metrics.saves +
          ' · link clicks ' + post.metrics.linkClicks +
          '<br>Attributed: ' + plural(attr.leads, 'lead', 'leads') + ', ' + plural(attr.orders, 'order', 'orders') + (canViewFinance() ? ', ' + money(attr.revenue) + ' order value' : '') + '</p>' : '') +
        postActions(post) + '</article>';
    }).join('');
    return pageHead('Socials', 'Content calendar and approvals.') +
      '<div class="note mb"><strong>Not published — Instagram/Facebook not connected.</strong> This is planning only.</div>' +
      '<div class="grid grid-cards">' +
      statCard('Planned next 7 days', calendar.scheduledNext7Days,
        calendar.gapNext7Days ? 'Nothing planned this week' : 'This week is covered') +
      statCard('Awaiting review', calendar.counts['in-review'] || 0, 'Approval is required before scheduling') +
      statCard('Published', calendar.counts.published || 0, 'Performance below comes from these records') +
      statCard('Drafts and ideas', (calendar.counts.draft || 0) + (calendar.counts.idea || 0), 'In preparation') +
      '</div>' +
      '<details class="card create-order"><summary>+ New content draft</summary>' +
      '<form id="add-post" class="form-grid">' +
      '<div><label for="post-caption">Caption / working title</label><input id="post-caption" required placeholder="What is this content about?"></div>' +
      '<div><label for="post-format">Format</label><select id="post-format"><option value="reel">Reel</option>' +
      '<option value="post">Post</option><option value="carousel">Carousel</option><option value="story">Story</option></select></div>' +
      '<div><label for="post-platform">Platform</label><select id="post-platform"><option value="instagram">Instagram</option>' +
      '<option value="facebook">Facebook</option></select></div>' +
      '<div><label for="post-date">Planned date</label><input id="post-date" type="date"></div>' +
      '<button type="submit" class="btn btn-primary">Save draft</button></form></details>' +
      '<div class="toolbar">' + filterChips('data-post-filter', options, filter) + '</div>' +
      (posts.length ? '<div class="row-list">' + rows + '</div>' + pagerHtml('socials', postPaged.page, posts.length, 10) : emptyBox('No content in this stage.')) +
      '<section class="section"><h2>Published performance</h2>' +
      simpleTable(canViewFinance() ? ['Content', 'Format', '#Reach', '#Engagement', '#Saves rate', '#Link clicks', '#Leads', '#Order value'] : ['Content', 'Format', '#Reach', '#Engagement', '#Saves rate', '#Link clicks', '#Leads'],
        performance.rows.map(function (r) {
          return '<tr><td><strong>' + esc(r.caption) + '</strong>' + sampleBadgeInline(r.metricsSource === 'sample' || r.demo) + '<div class="muted small">' +
            fmtDate(r.publishedDate) + ' · ' + esc(label(r.platform)) + '</div></td><td>' + esc(label(r.format)) +
            '</td><td class="num">' + r.metrics.reach.toLocaleString('en-IN') + '</td><td class="num">' +
            r.engagementRatePct + '%</td><td class="num">' + r.savesRatePct + '%</td><td class="num">' +
            r.metrics.linkClicks + '</td><td class="num">' + r.leads + '</td>' +
            (canViewFinance() ? '<td class="num">' + money(r.revenue) + '</td>' : '') + '</tr>';
        }), 'No published content yet.') +
      (canViewFinance() ? '<p class="muted small">Leads and order value are linked when an enquiry names this content as its source.</p>' : '<p class="muted small">Leads are linked when an enquiry names this content as its source.</p>') + '</section>';
  }

  /* ---------- Automations ---------- */
  function viewAutomations() {
    var summary = Core.automationSummary(state);
    var runs = arr(state.automationRuns).slice().reverse();
    var autoPaged = pageSlice(arr(state.automations), (ui.listPage && ui.listPage.automations) || 1, 8);
    if (ui.listPage) ui.listPage.automations = autoPaged.page;
    var rows = autoPaged.items.map(function (a) {
      var effective = Core.automationEffectiveStatus(state, a);
      var lastRun = runs.filter(function (r) { return r.automationId === a.id && r.status === 'logged'; })[0];
      var queued = runs.filter(function (r) { return r.automationId === a.id && r.status === 'queued'; }).length;
      return '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + esc(a.name) + '</span>' + demoBadge(a) + ' ' +
        (effective === 'on' ? badge('On', 'ok')
          : effective === 'paused-by-kill-switch' ? badge('Paused — messaging paused', 'bad')
          : badge('Off', 'warn')) + ' ' +
        badge(a.channel === 'internal' ? 'Internal' : 'WhatsApp — not connected', a.channel === 'internal' ? 'ok' : 'warn') +
        '<div class="muted small">Trigger: ' + esc(a.trigger) + '</div></div>' +
        '<span class="actions flush">' +
        (a.status === 'on' || canApprove()
          ? '<button type="button" class="btn btn-sm ' + (a.status === 'on' ? 'btn-ghost' : 'btn-primary') +
            '" data-auto-toggle="' + esc(a.id) + '">' + (a.status === 'on' ? 'Switch off' : 'Switch on') + '</button>'
          : '<span class="muted small">Switching on is owner/manager only.</span>') +
        (canApprove() ? '<button type="button" class="btn btn-sm btn-gold" data-auto-run="' + esc(a.id) + '">Run check now</button>' : '') + '</span></div>' +
        '<details><summary class="small">How this rule works</summary><p class="small">' + esc(a.description) + '</p>' +
        '<p class="muted small">' + esc(a.conditionSummary) +
        '<br>Provider: ' + esc(a.provider) +
        (a.channel !== 'internal' ? ' — list only, nothing is sent' : '') +
        (a.lastRunDate ? ' · last run ' + fmtDate(a.lastRunDate) : ' · not run yet') +
        (queued ? ' · ' + plural(queued, 'saved list', 'saved lists') : '') + '</p>' +
        '</details>' +
        (lastRun ? '<p class="small"><strong>Last check:</strong> ' + esc(lastRun.result) +
          ' <span class="muted">(' + plural(lastRun.eligibleCount, 'customer', 'customers') +
          ' with consent, ' + lastRun.excludedNoConsent + ' without consent left out — nothing sent)</span></p>' : '') +
        '</article>';
    }).join('');
    return pageHead('Automations', 'Daily auto-checks for internal alerts; customer messages are not sent.') +
      '<div class="note mb"><strong>Not sent — WhatsApp not connected.</strong> Customer message checks only make a list; nothing goes to customers.</div>' +
      '<section class="card mb"><div class="row-head"><div><h2>Pause all customer messaging</h2>' +
      '<p class="muted small">' + (summary.messagingPaused
        ? 'Customer messaging is paused. Queued items were cancelled; internal alerts keep running.'
        : 'One control stops every customer-facing automation and cancels queued items. Internal alerts keep running.') +
      '</p></div>' + (!summary.messagingPaused || canApprove()
        ? '<button type="button" class="btn ' + (summary.messagingPaused ? 'btn-primary' : 'btn-danger') +
          '" id="messaging-pause">' + (summary.messagingPaused ? 'Resume customer messaging' : 'Pause all customer messaging') +
          '</button>'
        : '<span class="muted small">Resuming is owner/manager only.</span>') + '</div></section>' +
      '<div class="grid grid-cards">' +
      statCard('Automations on', summary.on + ' of ' + summary.total, summary.off + ' switched off') +
      statCard('Paused by pause-all', summary.paused, summary.messagingPaused ? 'Messaging is paused' : 'Messaging is not paused') +
      statCard('Saved lists', summary.queued, 'Nothing sent') +
      statCard('Customers on saved lists', summary.wouldSend, 'Nothing was sent') +
      '</div>' +
      '<div class="row-list mt">' + rows + '</div>' + pagerHtml('automations', autoPaged.page, arr(state.automations).length, 8) +
      '<section class="section"><h2>WhatsApp message templates</h2>' +
      '<p class="muted small">Ready for approval once a WhatsApp provider is connected. Marketing templates go only to customers who opted in; consent is checked again before any send, and replying STOP opts a customer out.</p>' +
      simpleTable(['Template', 'Category', 'Message', 'Consent'],
        arr(state.messageTemplates).map(function (t) {
          return '<tr><td><strong>' + esc(t.name) + '</strong>' + demoBadge(t) + '<div class="muted small">' + esc(label(t.status)) +
            '</div></td><td>' + esc(label(t.category)) + '</td><td>' + esc(t.body) + '</td><td>' +
            esc(label(t.consentRequired)) + '</td></tr>';
        })) + '</section>' +
      '<section class="section"><h2>WhatsApp flows</h2>' +
      '<div class="grid grid-2">' + arr(state.flows).map(function (f) {
        return '<div class="card"><h2>' + esc(f.name) + demoBadge(f) + '</h2><p class="muted small">Starts when: ' +
          esc(f.trigger) + '</p><p class="small">' +
          arr(f.steps).map(function (s) { return esc(label(s.type)); }).join(' → ') +
          '</p><p class="muted small">Every flow can hand over to a human; human takeover stops automated replies for that chat.</p></div>';
      }).join('') + '</div></section>' +
      '<section class="section"><h2>Recent checks</h2>' +
      simpleTable(['Date', 'Automation', 'Action', 'Status', 'Result'],
        runs.slice(0, 12).map(function (r) {
          var a = arr(state.automations).filter(function (x) { return x.id === r.automationId; })[0];
          return '<tr><td>' + fmtDate(r.date) + demoBadge(r) + '</td><td>' + esc(a ? a.name : r.automationId) +
            '</td><td>' + esc(label(r.action)) + '</td><td>' + statusBadge(r.status) + '</td><td>' +
            esc(r.result) + '</td></tr>';
        })) + '</section>';
  }

  /* ---------- Reviews & Feedback ---------- */
  function viewReviews() {
    var summary = Core.reviewSummary(state);
    var reviews = arr(state.reviews).slice().sort(function (a, b) {
      return String(b.receivedDate || b.requestedDate) < String(a.receivedDate || a.requestedDate) ? -1 : 1;
    });
    var feedback = arr(state.feedback).slice().reverse();
    function reviewCard(r) {
      var cust = customerById(r.customerId);
      var product = r.productId ? productById(r.productId) : null;
      var acts = '';
      if (!canApprove()) {
        acts = '<p class="muted small">Review moderation is owner/manager only.</p>';
      } else if (r.status === 'received') {
        acts = '<div class="actions">' +
          '<button type="button" class="btn btn-sm btn-primary" data-review-publish="' + esc(r.id) + '">Publish review</button>' +
          '<span class="inline-form"><label class="sr-only" for="reject-' + esc(r.id) + '">Rejection reason</label>' +
          '<input id="reject-' + esc(r.id) + '" placeholder="Reason (abuse, spam or fake only)">' +
          '<button type="button" class="btn btn-sm btn-danger" data-review-reject="' + esc(r.id) + '">Reject</button></span></div>';
      } else if (r.status === 'published' || r.status === 'responded') {
        acts = '<form class="inline-form mt" data-review-respond="' + esc(r.id) + '">' +
          '<label class="sr-only" for="respond-' + esc(r.id) + '">Public response</label>' +
          '<input id="respond-' + esc(r.id) + '" placeholder="Write a public response…" value="' + esc(r.responseText || '') + '">' +
          '<button type="submit" class="btn btn-sm btn-ghost">Save response</button></form>';
      }
      return '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + (r.rating ? r.rating + ' / 5' : 'Review requested') + '</span> ' +
        statusBadge(r.status) + demoBadge(r) +
        '<div class="muted small">' + esc(cust ? cust.name : '') +
        (product ? ' · ' + esc(product.name) : '') +
        (r.sizeBought ? ' · size ' + esc(r.sizeBought) : '') +
        (r.fitFeedback ? ' · fit: ' + esc(label(r.fitFeedback)) : '') +
        ' · order ' + esc(r.orderId || '—') + '</div></div></div>' +
        (r.text ? '<p class="small">“' + esc(r.text) + '”</p>' : '') +
        (r.photoNote ? '<p class="muted small">' + esc(r.photoNote) +
          (r.ugcPermission ? ' · permission to reuse given' : ' · no reuse permission') + '</p>' : '') +
        (r.responseText ? '<p class="small"><strong>Store response:</strong> ' + esc(r.responseText) + '</p>' : '') +
        acts + '</article>';
    }
    return pageHead('Reviews & Feedback', 'Reviews, unfiltered.') + savedViewsBar('reviews') +
      filterChips('data-review-filter', [['all', 'All reviews'], ['received', 'Waiting for moderation'], ['published', 'Published']], ui.reviewFilter) +
      '<div class="note mb"><strong>Review requests are not sent — WhatsApp not connected.</strong></div>' +
      '<div class="grid grid-cards">' +
      statCard('Published reviews', summary.published,
        summary.averageRating == null ? 'No reviews yet' : 'Average ' + summary.averageRating + ' / 5') +
      statCard('Waiting for moderation', summary.moderationQueue, 'Publish or reject with a reason') +
      statCard('Requests sent', summary.requested, 'Waiting for a reply') +
      statCard('Ready to request', summary.requestQueue.length,
        'Consented customers only — delivered 7+ days ago, no review yet') +
      '</div>' +
      (summary.requestExcludedNoConsent
        ? '<p class="muted small">' + plural(summary.requestExcludedNoConsent, 'delivered order', 'delivered orders') +
          ' left out of review requests — no consent.</p>'
        : '') +
      (ui.reviewFilter === 'published' ? '' :
      '<section class="section"><h2>Moderation queue</h2>' +
      (reviews.filter(function (r) { return r.status === 'received'; }).length
        ? '<div class="row-list">' + reviews.filter(function (r) { return r.status === 'received'; }).map(reviewCard).join('') + '</div>'
        : emptyBox('Nothing waiting for moderation.')) +
      '<p class="muted small">Negative reviews publish too, with a public response. Rejection is only for abuse, spam or fake reviews, and needs a reason.</p></section>') +
      (ui.reviewFilter === 'received' ? '' :
      '<section class="section"><h2>Published reviews</h2>' + (function () {
        var pub = reviews.filter(function (r) { return r.status === 'published' || r.status === 'responded'; });
        var pg = pageSlice(pub, (ui.listPage && ui.listPage.reviews) || 1, 10);
        if (ui.listPage) ui.listPage.reviews = pg.page;
        return pub.length
          ? '<div class="row-list">' + pg.items.map(reviewCard).join('') + '</div>' +
            pagerHtml('reviews', pg.page, pub.length, 10)
          : emptyBox('No published reviews yet.');
      })() + '</section>') +
      '<section class="section"><h2>Fit feedback by product</h2>' +
      simpleTable(['Product', '#Runs small', '#True to size', '#Runs large', '#Reviews'],
        summary.fitByProduct.map(function (f) {
          return '<tr><td><strong>' + esc(f.name) + '</strong></td><td class="num">' + f['runs-small'] +
            '</td><td class="num">' + f['true-to-size'] + '</td><td class="num">' + f['runs-large'] +
            '</td><td class="num">' + f.total + '</td></tr>';
        }), 'No fit feedback yet.') +
      '<p class="muted small">Fit feedback is the cheapest returns-reduction signal: repeated “runs small” means the size chart needs fixing.</p></section>' +
      '<section class="section"><h2>Feedback checks</h2>' +
      (canApprove() ? '<form id="add-feedback" class="form-grid card mb">' +
      '<div><label for="fb-customer">Customer</label><select id="fb-customer">' +
      arr(state.customers).map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div><label for="fb-score">Score (1–5)</label><select id="fb-score">' +
      [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join('') +
      '</select></div>' +
      '<div><label for="fb-comment">Comment</label><input id="fb-comment" placeholder="What did they say?"></div>' +
      '<button type="submit" class="btn btn-primary">Record feedback</button>' +
      '<p class="muted small">A score of 1–2 automatically opens a support issue.</p></form>'
        : '<p class="muted small">Recording feedback is owner/manager only.</p>') +
      simpleTable(['Date', 'Customer', '#Score', 'Comment', 'Support issue'],
        feedback.slice(0, 10).map(function (f) {
          var cust = customerById(f.customerId);
          return '<tr><td>' + fmtDate(f.date) + demoBadge(f) + '</td><td>' + esc(cust ? cust.name : f.customerId) +
            '</td><td class="num">' + f.score + ' / 5</td><td>' + esc(f.comment || '') + '</td><td>' +
            (f.issueId ? '<button type="button" class="chip" data-go-module="support">' + esc(f.issueId) + '</button>' : '—') +
            '</td></tr>';
        })) + '</section>';
  }

  /* ---------- Outreach ---------- */
  function viewOutreach() {
    var segments = Core.segmentSummary(state);
    var consent = Core.consentSummary(state);
    var selected = ui.campaignSegment || 'repeat';
    var audience = Core.campaignAudience(state, selected);
    var campaigns = arr(state.campaigns).slice().reverse();
    function campaignActions(c) {
      var acts = [];
      function btn(to, text, kind) {
        return '<button type="button" class="btn btn-sm ' + (kind || 'btn-primary') +
          '" data-campaign-to="' + to + '" data-campaign-id="' + esc(c.id) + '">' + esc(text) + '</button>';
      }
      if (c.status === 'draft') acts.push(btn('in-review', 'Send for review'));
      if (c.status === 'in-review') { if (canApprove()) acts.push(btn('approved', 'Approve')); acts.push(btn('draft', 'Back to draft', 'btn-ghost')); }
      if (c.status === 'approved' && canApprove()) acts.push(btn('scheduled', 'Save plan for tomorrow (not sent)'));
      if (c.status === 'scheduled' && canApprove()) {
      if (state.messagingPaused) {
        acts.push('<span class="action-with-reason"><button type="button" class="btn btn-sm btn-gold" disabled ' +
          'title="Customer messaging is paused">Save list (not sent)</button>' +
          '<span class="muted small">Customer messaging is paused — resume it in Automations first.</span></span>');
      } else acts.push(btn('logged', 'Save list (not sent)', 'btn-gold'));
    }
      if (['draft', 'in-review'].indexOf(c.status) !== -1 ||
          (['approved', 'scheduled'].indexOf(c.status) !== -1 && canApprove())) {
        acts.push(btn('cancelled', 'Cancel', 'btn-ghost'));
      }
      return acts.length ? '<div class="actions">' + acts.join('') + '</div>' : '';
    }
    return pageHead('Outreach', 'Campaigns with consent checks.') +
      '<div class="note mb"><strong>Not sent — WhatsApp not connected.</strong> Campaigns here only make a list.</div>' +
      '<div class="grid grid-cards">' +
      statCard('Customers', consent.customers, consent.marketing + ' with marketing consent') +
      statCard('WhatsApp consent', consent.whatsapp, 'Recorded with source and date') +
      statCard('Withdrawn', consent.withdrawn, 'Excluded from every campaign') +
      statCard('Campaigns', campaigns.length, 'Drafts, approved and saved lists') +
      '</div>' +
      '<section class="section card"><h2>New campaign</h2>' +
      '<form id="add-campaign" class="form-grid">' +
      '<div><label for="camp-name">Campaign name</label><input id="camp-name" required placeholder="e.g. Festive preview"></div>' +
      '<div><label for="camp-segment">Segment</label><select id="camp-segment">' +
      segments.map(function (s) {
        return '<option value="' + esc(s.key) + '"' + (selected === s.key ? ' selected' : '') + '>' +
          esc(s.label) + ' (' + s.count + ')</option>';
      }).join('') + '</select></div>' +
      '<div><label for="camp-template">Template</label><select id="camp-template">' +
      arr(state.messageTemplates).filter(function (t) { return t.category === 'marketing'; }).map(function (t) {
        return '<option value="' + esc(t.id) + '"' +
          (t.name === 'Festive collection' ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('') + '</select></div>' +
      '<button type="submit" class="btn btn-primary">Create draft</button></form>' +
      '<div class="audience-preview"><h2>Who would get it — ' + esc(label(selected)) + '</h2>' +
      '<p class="small">In this group <strong>' + audience.segmentSize + '</strong> · with consent <strong>' +
      audience.eligibleCount + '</strong> · no consent <strong>' + audience.excludedNoConsent +
      '</strong> · opted out <strong>' + audience.excludedWithdrawn +
      '</strong> · messaged too often lately <strong>' + audience.excludedFrequency + '</strong></p>' +
      '<p class="muted small">Consent is checked again when a campaign is logged, and a customer in more than two campaigns in 30 days is excluded.</p></div></section>' +
      '<section class="section"><h2>Campaigns</h2>' +
      (campaigns.length ? '<div class="row-list">' + pageSlice(campaigns, (ui.listPage && ui.listPage.campaigns) || 1).items.map(function (c) {
        var snap = c.audienceSnapshot || {};
        return '<article class="row-card"><div class="row-head"><div>' +
          '<span class="row-title">' + esc(c.name) + '</span> ' + statusBadge(c.status) + demoBadge(c) +
          '<div class="muted small">Segment: ' + esc(label(c.segmentKey)) + ' · created ' + fmtDate(c.createdDate) +
          (c.scheduledDate ? ' · scheduled ' + fmtDate(c.scheduledDate) : '') +
          (c.approvedBy ? ' · approved by ' + esc(c.approvedBy) : '') + '</div></div></div>' +
          '<p class="small">' + (snap.eligible || 0) + ' with consent of ' + (snap.segmentSize || 0) +
          ' · no consent ' + (snap.excludedNoConsent || 0) +
          ' · opted out ' + (snap.excludedWithdrawn || 0) +
          ' · messaged too often ' + (snap.excludedFrequency || 0) + '</p>' +
          (c.results ? '<p class="small"><strong>Result log:</strong> ' + (c.results.queued || 0) +
            ' on the saved list (not sent)' +
            (c.results.leadsCreated != null ? ' · ' + plural(c.results.leadsCreated, 'lead', 'leads') + ' created' : '') +
            (c.results.ordersAttributed != null ? ' · ' + plural(c.results.ordersAttributed, 'order', 'orders') +
              (canViewFinance() ? ', ' + money(c.results.revenueAttributed || 0) + ' order value attributed' : '') : '') +
            '<br><span class="muted">' + esc(c.results.note || '') + '</span></p>' : '') +
          campaignActions(c) + '</article>';
      }).join('') + '</div>' + pagerHtml('campaigns', pageSlice(campaigns, (ui.listPage && ui.listPage.campaigns) || 1).page, campaigns.length)
        : emptyBox('No campaigns yet.')) + '</section>';
  }

  /* ---------- Support ---------- */
  function viewSupport() {
    var summary = Core.issueSummary(state);
    var filter = ui.issueFilter || 'open';
    var issues = arr(state.issues).slice().sort(function (a, b) {
      return a.createdDate < b.createdDate ? 1 : -1;
    }).filter(function (i) {
      if (filter === 'all') return true;
      if (filter === 'open') return ['open', 'waiting-customer', 'waiting-internal'].indexOf(i.status) !== -1;
      if (filter === 'breached') return summary.breachedIds.indexOf(i.id) !== -1;
      return i.status === filter;
    });
    function issueActions(issue) {
      var acts = [];
      function btn(to, text, kind) {
        return '<button type="button" class="btn btn-sm ' + (kind || 'btn-ghost') +
          '" data-issue-to="' + to + '" data-issue-id="' + esc(issue.id) + '">' + esc(text) + '</button>';
      }
      if (issue.status === 'open') {
        acts.push(btn('waiting-customer', 'Waiting on customer'));
        acts.push(btn('waiting-internal', 'Waiting internally'));
      }
      if (issue.status === 'waiting-customer' || issue.status === 'waiting-internal') {
        acts.push(btn('open', 'Back to open'));
      }
      if (issue.status === 'resolved') { acts.push(btn('closed', 'Close')); acts.push(btn('open', 'Reopen')); }
      if (issue.status === 'closed') acts.push(btn('open', 'Reopen'));
      var resolve = ['open', 'waiting-customer', 'waiting-internal'].indexOf(issue.status) !== -1
        ? '<form class="inline-form" data-issue-resolve="' + esc(issue.id) + '">' +
          '<label class="sr-only" for="resolve-' + esc(issue.id) + '">Resolution note</label>' +
          '<input id="resolve-' + esc(issue.id) + '" placeholder="Resolution note (required)" required>' +
          '<button type="submit" class="btn btn-sm btn-primary">Resolve</button></form>' : '';
      return (acts.length || resolve) ? '<div class="actions">' + acts.join('') + resolve + '</div>' : '';
    }
    return pageHead('Support', 'Complaints and questions.' + sampleMixNote(['issues'])) +
      '<div class="grid grid-cards">' +
      statCard('Open issues', summary.open, 'Across all categories') +
      statCard('Past response target', summary.breached, 'First response target: 1 business day') +
      statCard('Resolved or closed', summary.resolved, 'Resolution note required') +
      statCard('Reopened', summary.reopened, 'Repeat issues point to a process fix') +
      '</div>' +
      '<details class="card create-order"><summary>+ New issue</summary>' +
      '<form id="add-issue" class="form-grid">' +
      '<div><label for="issue-title">Issue</label><input id="issue-title" required placeholder="Short summary"></div>' +
      '<div><label for="issue-customer">Customer</label><select id="issue-customer"><option value="">Not linked</option>' +
      arr(state.customers).map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div><label for="issue-category">Category</label><select id="issue-category">' +
      ['size-fit', 'delivery', 'quality', 'payment', 'exchange', 'complaint', 'other'].map(function (c) {
        return '<option value="' + c + '">' + label(c) + '</option>';
      }).join('') + '</select></div>' +
      '<button type="submit" class="btn btn-primary">Create issue</button></form></details>' +
      savedViewsBar('support') +
      '<div class="toolbar">' + filterChips('data-issue-filter',
        [['open', 'Open (' + summary.open + ')'], ['breached', 'Past target (' + summary.breached + ')'],
         ['resolved', 'Resolved'], ['all', 'All (' + summary.total + ')']], filter) + '</div>' +
      (issues.length ? '<div class="row-list">' + pageSlice(issues, (ui.listPage && ui.listPage.support) || 1, 10).items.map(function (issue) {
        var cust = issue.customerId ? customerById(issue.customerId) : null;
        var breached = summary.breachedIds.indexOf(issue.id) !== -1;
        return '<article class="row-card"><div class="row-head"><div>' +
          '<span class="row-title">' + esc(issue.title) + '</span> ' + statusBadge(issue.status) + demoBadge(issue) + ' ' +
          badge(label(issue.category)) +
          (issue.priority === 'high' ? ' ' + badge('High priority', 'bad') : '') +
          (breached ? ' ' + badge('Past response target', 'bad') : '') +
          '<div class="muted small">' + esc(issue.id) + ' · ' + fmtDate(issue.createdDate) +
          ' · owner ' + esc(issue.owner || 'Store team') +
          ' · response target ' + fmtDate(issue.slaDueDate) + '</div></div></div>' +
          '<p class="small">' +
          (cust ? 'Customer <button type="button" class="chip" data-customer="' + esc(cust.id) + '">' +
            esc(cust.name) + '</button> ' : '') +
          (issue.orderId ? 'Order <button type="button" class="chip" data-open-order="' + esc(issue.orderId) + '">' +
            esc(issue.orderId) + '</button>' : '') + '</p>' +
          (issue.resolutionNote ? '<p class="small"><strong>Resolution:</strong> ' + esc(issue.resolutionNote) + '</p>' : '') +
          issueActions(issue) + '</article>';
      }).join('') + '</div>' + pagerHtml('support', pageSlice(issues, (ui.listPage && ui.listPage.support) || 1, 10).page, issues.length, 10) : emptyBox('No issues in this view.'));
  }

  /* ---------- Products ---------- */
  function viewProducts() {
    var q = ui.prodSearch.trim().toLowerCase();
    var products = arr(state.products);
    var cc = catalogueCounts(products);
    var shown = products.filter(function (p) {
      return !q || (String(p.name) + ' ' + String(p.category || '') + ' ' + displayCategory(p.category)).toLowerCase().indexOf(q) !== -1;
    });
    var paged = pageSlice(shown, ui.prodPage);
    ui.prodPage = paged.page;
    var flagged = stockFlaggedIds();
    var rows = paged.items.map(function (p) {
      var img = productImage(p);
      var s = stockOf(p);
      var flag = flagged[p.id];
      return '<tr data-row-id="' + esc(p.id) + '"><td data-label="Product"><div class="prod-cell">' +
        (img ? '<img class="thumb" src="' + esc(img) + '" alt="' + esc(p.name) + '" loading="lazy">'
             : '<span class="thumb thumb-empty">Photo unavailable</span>') +
        '<div class="prod-main"><strong>' + esc(p.name) + '</strong>' + (flag ? ' ' + badge('Stock needs confirmation', 'warn') : '') + '<div class="muted small prod-sub">' + esc(displayCategory(p.category)) + ' · ' + money(p.price) + ' · ' + (flag ? 'stock to confirm' : s.available + ' in stock') + ' · sizes: ' + esc(productSizes(p).join(', ') || '—') + '</div></div></div></td>' +
        '<td data-label="Price" class="num"><strong>' + money(p.price) + '</strong></td>' +
        '<td data-label="Stock" class="num">' + (flag ? 'Needs confirmation' : s.available + ' in stock') + '</td>' +
        '<td data-label="">' + (isVisible(p) ? badge('On storefront', 'ok') : badge('Hidden', 'bad')) +
        (canApprove()
          ? '<details class="prod-edit"><summary>Edit</summary>' +
            '<form class="price-edit" data-price-form="' + esc(p.id) + '" data-old-price="' + esc(p.price) + '">' +
            '<label class="price-label" aria-label="Price in rupees" for="price-' + esc(p.id) + '">₹</label>' +
            '<input id="price-' + esc(p.id) + '" name="price" type="number" min="1" step="1" value="' + esc(p.price) + '" required>' +
            '<button type="submit" class="btn btn-primary btn-sm" disabled>Save price</button></form>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-toggle-vis="' + esc(p.id) + '" data-prod-name="' + esc(p.name) + '">' +
            (isVisible(p) ? 'Hide from storefront' : 'Show on storefront') + '</button>' +
            priceHistoryHtml(p) + '</details>'
          : '<div class="muted small">Price edits are owner/manager only.</div>') + '</td></tr>';
    }).join('');
    return pageHead('Products') +
      '<p class="muted small">' + cc.catalogue + ' products · ' + cc.listed + ' on storefront · ' +
      cc.awaitingPhotos + ' waiting for photos' + (cc.hidden ? ' · ' + cc.hidden + ' hidden' : '') + '</p>' +
      '<div class="toolbar prod-toolbar"><div class="grow"><label class="sr-only" for="prod-search">Search products</label>' +
      '<input id="prod-search" type="search" placeholder="Search products…" value="' + esc(ui.prodSearch) + '"></div></div>' +
      (canApprove() ?
      '<details class="card create-order"><summary>+ Add product</summary>' +
      '<form id="add-product" class="form-grid">' +
      '<div><label for="np-name">Product name</label><input id="np-name" required maxlength="120"></div>' +
      '<div><label for="np-price">Price (₹)</label><input id="np-price" type="number" min="1" step="1" required></div>' +
      '<div><label for="np-stock">Opening stock (pieces)</label><input id="np-stock" type="number" min="0" step="1" value="0"></div>' +
      '<div><label for="np-category">Category</label><input id="np-category" maxlength="60" placeholder="e.g. Kurtis"></div>' +
      '<div><label for="np-size">Size</label><input id="np-size" maxlength="20" placeholder="e.g. M"></div>' +
      '<button type="submit" class="btn btn-primary">Add product</button>' +
      '<p class="muted small">Photo can be added later. Until then it stays off the storefront.</p></form></details>' : '') +
      (shown.length
        ? '<div class="table-wrap card-table prod-table"><table><thead><tr><th>Product</th><th class="num">Price</th><th class="num">Stock</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
          pagerHtml('products', ui.prodPage, shown.length)
        : emptyBox('No products match this search.'));
  }

  /* ---------- Tasks ---------- */
  function taskDone(t) { return !!(t.done || t.completed || /done|completed/.test(norm(t.status))); }
  function viewTasks() {
    var allTasks = arr(state.tasks);
    var tasks = allTasks.filter(function (t) {
      if (ui.taskFilter === 'open') return !taskDone(t);
      if (ui.taskFilter === 'done') return taskDone(t);
      return true;
    }).slice().sort(function (a, b) {
      var ad = taskDone(a) ? 1 : 0, bd = taskDone(b) ? 1 : 0;
      if (ad !== bd) return ad - bd;
      return String(a.due || '9999').localeCompare(String(b.due || '9999'));
    });
    return pageHead('Tasks', 'Team tasks.' + sampleMixNote(['tasks'])) +
      '<form id="add-task" class="form-grid card mb">' +
      '<div><label for="task-title">Task</label><input id="task-title" required placeholder="e.g. Pack confirmed orders"></div>' +
      '<div><label for="task-due">Due date</label><input id="task-due" type="date"></div>' +
      '<button type="submit" class="btn btn-primary">Add task</button></form>' +
      savedViewsBar('tasks') +
      '<div class="toolbar">' + filterChips('data-task-filter', [['all', 'All tasks (' + allTasks.length + ')'], ['open', 'Open (' + allTasks.filter(function (t) { return !taskDone(t); }).length + ')'], ['done', 'Done (' + allTasks.filter(function (t) { return taskDone(t); }).length + ')']], ui.taskFilter || 'all') + '</div>' +
      (tasks.length ? '<div class="row-list">' + pageSlice(tasks, (ui.listPage && ui.listPage.tasks) || 1).items.map(function (t) {
        var done = taskDone(t);
        return '<article class="row-card"><div class="row-head"><div><span class="row-title' + (done ? ' done-title' : '') + '">' + esc(t.title) + '</span> ' +
          (done ? badge('Done', 'ok') : badge('Open', 'warn')) + demoBadge(t) +
          '<div class="muted small">Due: ' + fmtDateIndia(t.due) + (!done && t.due && t.due < state.today ? ' ' + badge('Overdue', 'bad') : '') + (t.assignee ? ' · ' + esc(t.assignee) : '') + (t.priority ? ' · ' + esc(label(t.priority)) + ' priority' : '') + '</div></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-toggle-task="' + esc(t.id) + '">' + (done ? 'Reopen task' : 'Mark done') + '</button></div></article>';
      }).join('') + '</div>' + pagerHtml('tasks', pageSlice(tasks, (ui.listPage && ui.listPage.tasks) || 1).page, tasks.length)
        : emptyBox('No tasks yet. Add the first one above.'));
  }


  /* ---------- Integrations ---------- */
  var LIFECYCLE = ['Discovered', 'Docs reviewed', 'Owner authorised', 'Connected', 'Scopes verified', 'Sandbox tested', 'Data flowing', 'Action verified', 'Monitored'];
  function lifecycleSteps(current) {
    return '<ol class="lifecycle">' + LIFECYCLE.map(function (stage, i) {
      var cls = i < current ? 'done' : (i === current ? 'current' : '');
      return '<li class="' + cls + '">' + esc(stage) + '</li>';
    }).join('') + '</ol>';
  }
  var paymentCfgAdmin = null; /* null=unknown, 'loading', or {status,mode} */
  function viewIntegrations() {
    if (!IS_REVIEW_BUILD && paymentCfgAdmin === null) {
      paymentCfgAdmin = 'loading';
      api('/api/config', {}).then(function (res) {
        paymentCfgAdmin = (res.data && res.data.payment) || { status: 'not_connected' };
        if (ui.module === 'integrations') render();
      }).catch(function () {
        paymentCfgAdmin = { status: 'not_connected' };
        if (ui.module === 'integrations') render();
      });
    }
    var payCfg = (paymentCfgAdmin && paymentCfgAdmin !== 'loading')
      ? paymentCfgAdmin : { status: 'not_connected', mode: 'sandbox' };
    var payConnected = !IS_REVIEW_BUILD && payCfg.status === 'connected';
    var hasSampleEvents = hasDemoRecords(['events']);
    var items = [
      { name: 'Catalogue & website', stage: 6, status: 'Connected', connected: true,
        flows: 'In: ' + catalogue.length + ' catalogue products from the store backend. Out: price, visibility and stock changes to the storefront.',
        sync: 'Prices re-validated at checkout; orders and stock in the backend.',
        failure: 'If the server cannot be reached, changes cannot sync until the connection returns; sync status is shown in the top bar.',
        next: 'Monitor sync status. No owner authorisation is pending for backend sync.' },
      { name: 'Website orders', stage: 6, status: 'Connected', connected: true,
        flows: 'In: website orders as customers place them. Out: order status and fulfilment updates recorded in Admin OS.',
        sync: 'New website orders arrive here as records.',
        failure: 'If the server cannot be reached, new orders cannot load until the connection returns.',
        next: 'Monitor sync status. Payment capture still needs a payment gateway (below).' },
      { name: 'Website enquiries', stage: 6, status: 'Connected', connected: true,
        flows: 'In: website enquiries as leads. Out: none \u2014 nothing is messaged from here.',
        sync: 'New website enquiries arrive here as records.',
        failure: 'WhatsApp and Instagram enquiries do not arrive here; those channels are Not connected below.',
        next: 'Monitor sync status. Connect WhatsApp/Instagram separately when authorised.' },
      { name: 'Website analytics (server events)', stage: 6, status: 'Connected', connected: true,
        flows: 'In: first-party website events (sessions, product views, searches, cart and purchase steps) recorded on the server. Out: none.',
        sync: 'Website events feed Intelligence.',
        failure: 'If the server cannot be reached, events cannot load until the connection returns.',
        next: 'Monitor event flow. Google Analytics 4 below is an optional addition, not the source of Intelligence figures.' },
      { name: 'Payment gateway (Cashfree)', stage: payConnected ? 6 : 0,
        status: payConnected ? 'Connected' : 'Not connected', connected: payConnected,
        flows: payConnected
          ? 'Customers pay the 10% advance (or full amount) online at checkout; balance on delivery. Refunds can be sent from the order.'
          : 'In: payment success/failure, refund status. Out: checkout payment, refund requests.',
        sync: payConnected ? 'Live (' + (payCfg.mode || 'sandbox') + ' mode).' : 'Never — no Cashfree account connected yet.',
        failure: payConnected ? 'If Cashfree is unreachable, checkout honestly falls back to WhatsApp advance confirmation.'
          : 'Online advance cannot be taken yet; checkout confirms the 10% advance on WhatsApp.',
        next: payConnected ? 'Monitor payments in Finance.' : 'Owner connects Cashfree account keys, then a sandbox payment + refund test.' },
      { name: 'WhatsApp Business', stage: 0, status: 'Not connected',
        flows: 'In: customer messages, delivery/read receipts. Out: order updates, replies (consent re-checked at send time).',
        sync: 'Never — no WhatsApp number connected yet.',
        failure: 'Replies written here are not sent to customers.',
        next: 'Owner authorises WhatsApp Business number, template approval, sandbox send/receive test.' },
      { name: 'Instagram', stage: 0, status: 'Not connected',
        flows: 'In: DMs, comments, mentions. Out: replies, catalogue/product tags where the platform allows.',
        sync: 'Never — no Instagram account connected yet.',
        failure: 'No DMs or comments arrive here; nothing can be published from here.',
        next: 'Owner authorises Meta app + account, scope review, sandbox message test.' },
      { name: 'Facebook', stage: 0, status: 'Not connected',
        flows: 'In: Messenger chats, page comments. Out: replies, catalogue sync where the platform allows.',
        sync: 'Never — no Facebook page connected yet.',
        failure: 'No Messenger chats arrive here; nothing can be published from here.',
        next: 'Owner authorises Meta app + page, scope review, sandbox message test.' },
      { name: 'Courier / shipping', stage: 0, status: 'Not connected',
        flows: 'In: AWB/tracking status, delivery proof, COD remittance. Out: shipment creation, pickup requests.',
        sync: 'Never — no courier account connected yet.',
        failure: 'No labels, tracking or COD remittance reconciliation from a courier.',
        next: 'Owner authorises courier account, sandbox shipment + tracking webhook test.' },
      { name: 'Google Analytics 4', stage: 0, status: 'Not connected',
        flows: 'In: aggregate sessions, product views, funnel and purchase events. Out: none.',
        sync: 'Never — no analytics property connected yet.',
        failure: 'Intelligence uses first-party server events, not GA4 data.',
        next: 'Owner creates the property, consent banner first, then product/cart/checkout/purchase events are verified.' },
      { name: 'Google Search Console', stage: 0, status: 'Not connected',
        flows: 'In: search queries, clicks, impressions and position. Out: none.',
        sync: 'Never — the website property is not verified yet.',
        failure: 'Google search demand is not visible in this admin.',
        next: 'Owner verifies the website property, then read-only access and a data freshness check.' },
      { name: 'Meta (Instagram and Facebook publishing)', stage: 0, status: 'Not connected',
        flows: 'In: post performance and messages. Out: approved posts, where the platform allows.',
        sync: 'Never — no Meta account connected yet.',
        failure: 'Socials plans and approves content here; publishing happens outside this system.',
        next: 'Use Meta Business Suite manually first; API publishing only after app review and business verification.' },
      { name: 'Google Ads', stage: 0, status: 'Not connected',
        flows: 'In: ad spend and campaign results. Out: product feed where applicable.',
        sync: 'Never — no advertising account connected yet.',
        failure: 'No ad-spend data in this admin; finance shows ad spend as missing.',
        next: 'Connect only when paid advertising begins, with server events for purchase measurement.' },
      { name: 'Email', stage: 0, status: 'Not connected',
        flows: 'In: customer emails. Out: order confirmations, invoices, support replies.',
        sync: 'Never — support email itself is not confirmed yet (see Settings).',
        failure: 'No email can be received or sent from here.',
        next: 'Confirm the working support inbox first, then owner authorisation and sandbox send test.' },
      { name: 'Provider webhooks (payment / courier / WhatsApp callbacks)', stage: payConnected ? 6 : 0,
        status: payConnected ? 'Connected' : 'Not connected', connected: payConnected,
        flows: 'In: payment, courier, WhatsApp and social provider callbacks. Each event must carry identity, version, timestamp and idempotency key so duplicates never duplicate money or stock effects. (First-party website events above are separate.)',
        sync: 'Never — no provider webhook endpoint is deployed.',
        failure: 'Provider events cannot reach Admin OS yet.',
        next: 'Deploy signed webhook endpoint with replay protection, dead-letter queue and event log.' }
    ];
    var benefits = {
      'Catalogue & website': 'Prices, stock and hidden products stay correct on the website.',
      'Website orders': 'Website orders arrive here on their own.',
      'Website enquiries': 'Website enquiries arrive here as leads.',
      'Website analytics (server events)': 'Visits and product views feed Intelligence.',
      'Payment gateway (Cashfree)': 'Customers pay the 10% advance online; refunds can be sent from here.',
      'WhatsApp Business': 'Order updates and replies actually reach customers.',
      'Instagram': 'DMs and comments arrive here; replies go out from here.',
      'Facebook': 'Messenger chats arrive here; replies go out from here.',
      'Courier / shipping': 'Labels, tracking and delivery updates come automatically.',
      'Google Analytics 4': 'Extra visit reports from Google.',
      'Google Search Console': 'See what people search on Google to find the store.',
      'Meta (Instagram and Facebook publishing)': 'Approved posts publish from here.',
      'Google Ads': 'Ad spend and results show here.',
      'Email': 'Order emails and support replies from here.',
      'Provider webhooks (payment / courier / WhatsApp callbacks)': 'Payment, courier and WhatsApp updates arrive here automatically.'
    };
    if (IS_REVIEW_BUILD) {
      items.forEach(function (it) {
        if (it.connected) { it.connected = false; it.status = 'Not connected'; }
      });
    }
    var connectedCount = items.filter(function (it) { return it.connected; }).length;
    return pageHead('Integrations') +
      '<p class="muted small">' + connectedCount + ' of ' + items.length + ' connected' +
      (IS_REVIEW_BUILD ? ' here. Nothing external is connected.' : '.') + '</p>' +
      '<div class="row-list">' + items.map(function (it) {
        var name = it.name.indexOf('Provider webhooks') === 0 ? 'Automatic updates from providers' : it.name;
        return '<article class="row-card"><div class="row-head"><span class="row-title">' + esc(name) + '</span>' +
          badge(it.connected ? 'Connected' : 'Not connected', it.connected ? 'ok' : 'warn') + '</div>' +
          '<div class="muted small">' + esc(benefits[it.name] || '') + '</div>' +
          (it.connected ? '' :
            '<p class="small mt">To connect, ask Muse — account and permission steps are yours, setup is done for you.</p>') +
          '</article>';
      }).join('') + '</div>';
  }

  /* ---------- Site Health ---------- */
  function viewHealth() {
    var products = arr(state.products);
    var cc = catalogueCounts(products);
    var zeroStock = products.filter(function (p) { return stockOf(p).available <= 0; }).length;
    var checks = [
      ['Catalogue products', cc.catalogue, 'Products in the catalogue'],
      ['Listed on storefront', cc.listed, 'Visible with photos \u2014 what shoppers see listed'],
      ['Awaiting photos', cc.awaitingPhotos, 'In the catalogue but not listed until photos are added'],
      ['Hidden products', cc.hidden, IS_REVIEW_BUILD ? 'Hidden here \u2014 hidden products stay off the storefront' : 'Hidden here \u2014 catalogue sync keeps hidden products off the storefront'],
      ['Zero total stock', zeroStock, 'No available stock across all sizes. Inventory \u201cOut of stock\u201d counts visible products with any one size at zero \u2014 a different count'],
      ['Stock to confirm', (counts() && counts().stockNeedsConfirmation) || 0, 'Recorded stock figures that need confirmation'],
      ['Stock movements', arr(state.ledger).length, 'Stock changes recorded'],
      ['Orders', arr(state.orders).length, 'Orders recorded'],
      ['Customers', arr(state.customers).length, 'Customer records']
    ];
    var healthLinks = { 'Awaiting photos': 'products', 'Zero total stock': 'inventory',
      'Stock to confirm': 'inventory', 'Orders': 'orders', 'Customers': 'customers' };
    return pageHead('Site Health', 'Catalogue and workspace checks.') +
      '<div class="grid grid-cards">' + checks.map(function (c) {
        var inner = '<div class="stat-label">' + esc(c[0]) + '</div><div class="stat-num">' + num(c[1]) +
          '</div><div class="stat-hint">' + esc(c[2]) + (healthLinks[c[0]] ? ' Tap to open.' : '') + '</div>';
        return healthLinks[c[0]]
          ? '<button type="button" class="card" title="' + esc(c[2]) + '" data-go-module="' + healthLinks[c[0]] + '">' + inner + '</button>'
          : '<div class="card" title="' + esc(c[2]) + '">' + inner + '</div>';
      }).join('') + '</div>' +
      '<div class="chart-grid">' + pipelineChart() +
      '<div class="card"><h2>Products on storefront</h2><p>' + cc.catalogue + ' in catalogue \u00b7 ' +
        cc.listed + ' listed on the storefront with photos \u00b7 ' + cc.awaitingPhotos + ' awaiting photos' +
        (cc.hidden ? ' · ' + cc.hidden + ' hidden' : '') + '.' +
      '</p><p class="muted small">' + (IS_REVIEW_BUILD ? 'Nothing is connected here. External providers remain Not connected (see Integrations).' : 'Catalogue, stock, website orders, website leads and website events sync to the storefront through the store backend; external providers remain Not connected (see Integrations).') + '</p></div></div>' +
      '<section class="section"><h2>Integrations</h2><div class="card"><p>What is connected, and what each connection will do, is in Integrations.</p>' +
      '<div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-go-module="integrations">Open Integrations</button></div></div></section>';
  }

  /* ---------- Settings ---------- */
  function viewSettings() {
    var s = Object.assign({}, state.settings || {});
    if (/9000000000/.test(String(s.whatsapp || ''))) s.whatsapp = '';
    if (/9000000000/.test(String(s.phone || ''))) s.phone = '';
    if (/^address not set$/i.test(String(s.address || '').trim())) s.address = '';
    if (/not-set@example\./i.test(String(s.email || ''))) s.email = '';
    return pageHead('Settings', 'Store details and policy.') +
      '<p class="note mb">' + (IS_REVIEW_BUILD ? 'Saving here changes only what is shown here; nothing publishes to the storefront. Exchange window feeds Returns.' : 'WhatsApp/phone and store hours publish to storefront links and footer text when saved. Address and support email stay internal until verified/marked on the storefront. Exchange window feeds Returns.') +
      (isOwnerRole() ? '' : ' Store settings are owner-only. Your saved views and notification reads stay yours.') + '</p>' +
      (isOwnerRole() ? '<form id="settings-form" class="card"><div class="form-grid">' +
      '<div><label for="set-whatsapp">WhatsApp / phone</label><input id="set-whatsapp" type="tel" maxlength="15" placeholder="Not set" value="' + esc(s.whatsapp || s.phone || '') + '"></div>' +
      '<div><label for="set-address">Store address</label><input id="set-address" type="text" placeholder="Not set" value="' + esc(s.address || '') + '"></div>' +
      '<div><label for="set-hours">Store hours</label><input id="set-hours" type="text" value="' + esc(s.hours || '') + '"></div>' +
      '<div><label for="set-exchange">Exchange window (days)</label><input id="set-exchange" type="number" min="1" max="60" step="1" required value="' + esc(s.exchangeDays != null ? s.exchangeDays : 7) + '"></div>' +
      '<div><label for="set-email">Support email</label><input id="set-email" type="email" value="' + esc(s.email || '') + '" placeholder="Not set">' +
      '<p class="muted small">Add the verified support email once confirmed.</p></div>' +
      '</div><div class="actions"><button type="submit" class="btn btn-primary">Save settings</button></div></form>' : '') +
      festivalSettingsHtml() +
      '<section class="section card"><h2>Policies summary</h2><ul class="timeline">' +
      '<li><strong>Exchange:</strong> ' + esc(s.exchangeDays != null ? s.exchangeDays : 7) + '-day exchange window from delivery.</li>' +
      '<li><strong>Store credit:</strong> approved returns issue store credit, not a cash refund. Validity to be confirmed by owner.</li>' +
      '<li><strong>Cash on Delivery:</strong> 10% advance first, balance collected on delivery.</li>' +
      '</ul><p class="muted small">Confirm the final policies before publishing them on the storefront.</p></section>';
  }


  /* ---------- Shipping ---------- */
  function shipmentActions(row) {
    var sh = row.shipment, o = row.order;
    if (!sh) return '';
    var acts = [];
    function btn(action, text, primary) {
      return '<button type="button" class="btn btn-sm ' + (primary ? 'btn-primary' : 'btn-ghost') +
        '" data-shipment-action="' + action + '" data-shipment-id="' + esc(sh.id) + '">' + esc(text) + '</button>';
    }
    var avail = Core.orderActionAvailability ? Core.orderActionAvailability(state, o) : {};
    function blockedBtn(action, text, coreAction) {
      var a = avail[coreAction];
      if (a && !a.allowed) {
        return '<span class="action-with-reason"><button type="button" class="btn btn-sm btn-primary" disabled title="' +
          esc(a.reason) + '">' + esc(text) + '</button><span class="muted small">' + esc(a.reason) + '</span></span>';
      }
      return btn(action, text, true);
    }
    if (sh.status === 'to-pack') acts.push(blockedBtn('pack', 'Pack order', 'pack'));
    if (sh.status === 'packed') {
      if (isCod(o) && !o.codVerified) {
        acts.push('<button type="button" class="btn btn-sm btn-primary" data-go-cod-desk="' +
          esc(o.id) + '">Confirm COD with customer first</button>');
      }
      var shipAvail = avail.ship;
      if (shipAvail && !shipAvail.allowed) {
        acts.push(blockedBtn('dispatch', 'Mark dispatched', 'ship'));
      } else {
        acts.push('<form class="inline-form" data-dispatch-form="' + esc(sh.id) + '">' +
          '<label class="sr-only" for="courier-' + esc(sh.id) + '">Courier name (manual entry)</label>' +
          '<input id="courier-' + esc(sh.id) + '" name="courier" type="text" maxlength="60" placeholder="Courier (manual)">' +
          '<label class="sr-only" for="awb-' + esc(sh.id) + '">AWB (manual entry, optional)</label>' +
          '<input id="awb-' + esc(sh.id) + '" name="awb" type="text" maxlength="32" placeholder="AWB (optional)">' +
          '<button type="submit" class="btn btn-sm btn-primary">Mark dispatched</button>' +
          '<span class="muted small">Courier not connected — manual entry only.</span></form>');
      }
    }
    if (sh.status === 'in-transit' || sh.status === 'dispatched-demo') {
      acts.push(btn('out_for_delivery', 'Out for delivery'));
      acts.push(btn('deliver', 'Mark delivered', true));
    }
    if (sh.status === 'out-for-delivery') acts.push(btn('deliver', 'Mark delivered', true));
    if (['in-transit', 'out-for-delivery', 'dispatched-demo'].indexOf(sh.status) !== -1) {
      acts.push('<form class="inline-form" data-ndr-form="' + esc(sh.id) + '">' +
        '<label class="sr-only" for="ndr-' + esc(sh.id) + '">NDR reason</label>' +
        '<select id="ndr-' + esc(sh.id) + '" name="reason">' +
        ['not-available', 'wrong-address', 'phone-unreachable', 'refused'].map(function (r) {
          return '<option value="' + r + '">' + label(r) + '</option>';
        }).join('') + '</select>' +
        '<button type="submit" class="btn btn-sm btn-ghost">Delivery failed</button></form>');
    }
    if (sh.status === 'ndr') {
      acts.push(btn('reattempt', 'Reattempt delivery', true));
      acts.push(btn('initiate_rto', 'Send back to store'));
    }
    if (sh.status === 'rto-initiated') acts.push(btn('receive_rto', 'Received back — add to stock', true));
    if (canMoney() && isCod(o) && o.status === 'delivered' && o.paymentStatus !== 'collected') {
      var ca = avail.collect_cod;
      if (ca && !ca.allowed) {
        acts.push('<span class="action-with-reason"><button type="button" class="btn btn-sm btn-primary" disabled title="' +
          esc(ca.reason) + '">Collect ' + money(dueOnDelivery(o)) +
          '</button><span class="muted small">' + esc(ca.reason) + '</span></span>');
      } else {
        acts.push('<button type="button" class="btn btn-sm btn-primary" data-order-action="collect_cod" data-order-id="' +
          esc(o.id) + '">Collect ' + money(dueOnDelivery(o)) + '</button>');
      }
    }
    return acts.length ? '<div class="actions">' + acts.join('') + '</div>' : '';
  }
  function viewShipping() {
    var summary = Core.fulfilmentSummary(state);
    var tab = ui.shipTab || 'to-pack';
    var rowsAll = Core.shipmentQueue(state, tab);
    var shipPg = pageSlice(rowsAll, (ui.listPage && ui.listPage.shipping) || 1);
    if (ui.listPage) ui.listPage.shipping = shipPg.page;
    var rows = shipPg.items;
    var fin = Core.financeSummary(state);
    var tabs = [['to-pack', 'To pack'], ['packed', 'Packed'], ['shipped', 'Shipped'],
      ['ndr', 'Delivery failed'], ['rto', 'Coming back'], ['cod', 'To collect on delivery']];
    var list = rows.map(function (row) {
      var o = row.order, sh = row.shipment, cust = customerById(o.customerId);
      var items = arr(o.items).map(function (it) {
        return esc(it.name || it.productId) + ' (' + esc(it.size) + ' × ' + num(it.qty) + ')';
      }).join(', ');
      return '<article class="row-card"><div class="row-head"><div>' +
        '<label class="ops-check"><input type="checkbox" data-ops-select="' + esc(o.id) + '" aria-label="Select order ' + esc(o.id) + '"></label> ' +
        '<span class="row-title">' + esc(cust ? cust.name : 'Customer') + '</span> ' + statusBadge(sh ? sh.status : o.status) + demoBadge(o.demo ? o : sh) +
        '<div class="muted small">' + esc(o.id) + ' · ' + esc(items) +
        (sh && sh.awb ? ' · AWB ' + esc(sh.awb) + sampleSuffix(sh) : '') + '</div></div>' +
        '<div><strong>' + money(tab === 'cod' ? row.amount : o.total) + '</strong> ' +
        '<button type="button" class="btn btn-ghost btn-sm" data-open-order="' + esc(o.id) + '">Open order</button></div></div>' +
        shipmentActions(row) + ndrOpsHtml(row) +
        '</article>';
    }).join('');
    return pageHead('Shipping') +
      sampleNote('Courier not connected.', ['orders', 'shipments'], 'Courier not connected.', 'Courier not connected.') +
      '<div class="grid grid-cards">' +
      statCard('To pack', summary.tabs['to-pack'], 'Confirmed orders in the packing queue') +
      statCard('Delivery failed', summary.tabs.ndr, 'Waiting for a decision') +
      statCard('Coming back', summary.tabs.rto, 'Returning or received back') +
      statCard('To collect on delivery', money(fin.toCollectOnDelivery),
        plural(fin.codPendingCount, 'parcel', 'parcels')) +
      '</div>' +
      savedViewsBar('shipping') +
      '<div class="toolbar">' + filterChips('data-ship-tab',
        tabs.map(function (t) { return [t[0], t[1] + ' (' + summary.tabs[t[0]] + ')']; }), tab) + '</div>' +
      bulkBarHtml('shipping') + opsPrintSection() +
      (tab === 'cod'
        ? '<p class="note mb">These parcels add up to ' + money(fin.toCollectOnDelivery) +
          ' — the same figure as Finance.</p>'
        : '') +
      (rowsAll.length ? '<div class="row-list">' + list + '</div>' + pagerHtml('shipping', shipPg.page, rowsAll.length)
        : emptyBox('Nothing in this queue. New confirmed orders appear under To pack.'));
  }

  /* ---------- Site Content ---------- */
  function viewSiteContent() {
    var summary = Core.contentSummary(state);
    var pageActions = function (p) {
      var acts = [];
      function btn(to, text, primary) {
        return '<button type="button" class="btn btn-sm ' + (primary ? 'btn-primary' : 'btn-ghost') +
          '" data-site-page-to="' + to + '" data-site-page-id="' + esc(p.id) + '">' + esc(text) + '</button>';
      }
      if (p.status === 'draft') acts.push(btn('in-review', 'Send for review', true));
      if (p.status === 'in-review') { if (p.kind === 'policy' ? isOwnerRole() : canApprove()) acts.push(btn('approved', 'Approve', true)); acts.push(btn('draft', 'Back to draft')); }
      if (p.status === 'approved' && (p.kind === 'policy' ? isOwnerRole() : canApprove())) acts.push(btn('published-demo', 'Mark published', true));
      if (p.status === 'published-demo' && canApprove()) acts.push(btn('draft', 'Back to draft'));
      if (p.status !== 'archived' &&
          (['approved', 'published-demo'].indexOf(p.status) === -1 || canApprove()))
        acts.push(btn('archived', 'Archive'));
      else acts.push(btn('draft', 'Restore to draft'));
      return '<div class="actions">' + acts.join('') + '</div>';
    };
    var bannerActions = function (b) {
      var acts = [];
      function btn(to, text, primary) {
        return '<button type="button" class="btn btn-sm ' + (primary ? 'btn-primary' : 'btn-ghost') +
          '" data-site-banner-to="' + to + '" data-site-banner-id="' + esc(b.id) + '">' + esc(text) + '</button>';
      }
      if ((b.status === 'draft' || b.status === 'paused') && canApprove()) acts.push(btn('active', 'Mark active', true));
      if (b.status === 'active') acts.push(btn('paused', 'Pause'));
      if (b.status !== 'archived') acts.push(btn('archived', 'Archive'));
      else acts.push(btn('draft', 'Restore to draft'));
      return '<div class="actions">' + acts.join('') + '</div>';
    };
    return pageHead('Site Content', 'Website content and approvals.') +
      '<div class="note mb">Page/banner publishing not connected — approvals here do not publish.</div>' +
      '<div class="grid grid-cards">' +
      statCard('Pages', summary.pages, 'Home, story, size guide, policies and contact') +
      statCard('Active banners', summary.activeBanners, 'Within their dates') +
      statCard('Hygiene issues', summary.issueCount, 'SEO, stale policy, banner and contact checks below') +
      statCard('Waiting for approval', summary.byStatus['in-review'] || 0, 'Pages in review') +
      '</div>' +
      '<details class="card mb"><summary>Hygiene checks (' + summary.issueCount + ')</summary>' +
      (summary.issues.length
        ? '<ul class="timeline">' + summary.issues.map(function (i) {
            return '<li>' + badge(label(i.kind), 'warn') + ' ' + esc(i.detail) + '</li>';
          }).join('') + '</ul>'
        : emptyBox('No hygiene issues. Every check passes on the current records.')) + '</details>' +
      '<section class="section"><h2>Pages</h2>' +
      (arr(state.sitePages).length ? '<div class="row-list">' +
      arr(state.sitePages).map(function (p) {
        return '<article class="row-card"><div class="row-head"><div>' +
          '<span class="row-title">' + esc(p.title) + '</span> ' + statusBadge(p.status) + demoBadge(p) + ' ' + badge(label(p.kind)) +
          '<div class="muted small">/' + esc(p.slug) + ' · updated ' + fmtDate(p.updatedDate) +
          (p.updatedBy ? ' by ' + esc(p.updatedBy) : '') +
          (p.approvedBy ? ' · approved by ' + esc(p.approvedBy) : '') + '</div>' +
          '<p class="small">' + esc(p.bodySummary || '') + '</p>' +
          '<p class="muted small">SEO title: ' + esc(p.seoTitle || 'missing') +
          ' · SEO description: ' + esc(p.seoDescription || 'missing') + '</p></div></div>' +
          pageActions(p) + '</article>';
      }).join('') + '</div>' : emptyBox('No site pages yet.')) + '</section>' +
      '<section class="section"><h2>Banners and announcements</h2>' +
      (arr(state.siteBanners).length ? '<div class="row-list">' +
      arr(state.siteBanners).map(function (b) {
        return '<article class="row-card"><div class="row-head"><div>' +
          '<span class="row-title">' + esc(b.text) + '</span> ' + statusBadge(b.status) + demoBadge(b) +
          '<div class="muted small">' + (b.startsDate ? fmtDate(b.startsDate) : 'No start date') +
          ' – ' + (b.endsDate ? fmtDate(b.endsDate) : 'no end date') +
          (b.linkTarget ? ' · links to ' + esc(b.linkTarget) : '') + '</div></div></div>' +
          bannerActions(b) + '</article>';
      }).join('') + '</div>' : emptyBox('No banners yet.')) + '</section>';
  }

  /* ---------- Purchases ---------- */
  function viewPurchases() {
    /* PO costs/payments are finance data: server masks them for every
       non-owner role; hide the figures here too instead of showing ₹0. */
    var showCosts = isOwnerRole();
    var summary = Core.purchaseSummary(state);
    var payables = Core.vendorPayables(state);
    var incoming = Core.incomingBySize(state);
    var vendorName = function (id) {
      var v = arr(state.vendors).filter(function (x) { return x.id === id; })[0];
      return v ? v.name : id;
    };
    var poList = arr(state.purchaseOrders).slice().reverse().filter(function (po) {
      if (ui.purchaseFilter === 'action') {
        var overdue = ['ordered','partially-received'].indexOf(po.status) !== -1 && po.expectedDate && po.expectedDate < state.today;
        var recvVal = arr(po.receivedLines).reduce(function (n, r) { var l = arr(po.lines).filter(function (x) { return x.productId === r.productId && String(x.size) === String(r.size); })[0]; return n + (l ? num(r.qty) * l.unitCost : 0); }, 0);
        return overdue || (['partially-received','received'].indexOf(po.status) !== -1 && recvVal - num(po.amountPaid) > 0);
      }
      if (ui.purchaseFilter === 'payable') return ['partially-received','received'].indexOf(po.status) !== -1;
      if (ui.purchaseFilter === 'overdue-incoming') return ['ordered','partially-received'].indexOf(po.status) !== -1 && po.expectedDate && po.expectedDate < state.today;
      return true;
    });
    var poRows = poList.map(function (po) {
      var total = Core.purchaseOrderTotal(po);
      var receivedValue = arr(po.receivedLines).reduce(function (n, r) { var l = arr(po.lines).filter(function (x) { return x.productId === r.productId && String(x.size) === String(r.size); })[0]; return n + (l ? num(r.qty) * l.unitCost : 0); }, 0);
      var payable = Math.max(0, receivedValue - num(po.amountPaid));
      var lines = arr(po.lines).map(function (l) {
        var p = productById(l.productId);
        var received = arr(po.receivedLines).filter(function (r) {
          return r.productId === l.productId && String(r.size) === String(l.size);
        }).reduce(function (n, r) { return n + num(r.qty); }, 0);
        return '<li>' + esc(p ? p.name : l.productId) + ' · size ' + esc(l.size) +
          ' · ordered ' + num(l.qty) + ' · received ' + received +
          (showCosts ? ' · ' + 'cost ' + money(l.unitCost) + ' each' : '') + '</li>';
      }).join('');
      var acts = [];
      if (po.status === 'draft') {
        acts.push('<button type="button" class="btn btn-sm btn-primary" data-po-to="ordered" data-po-id="' +
          esc(po.id) + '">Mark ordered (nothing sent to supplier)</button>');
        acts.push('<button type="button" class="btn btn-sm btn-ghost" data-po-to="cancelled" data-po-id="' +
          esc(po.id) + '">Cancel</button>');
      }
      if (po.status === 'ordered') {
        acts.push('<button type="button" class="btn btn-sm btn-ghost" data-po-to="cancelled" data-po-id="' +
          esc(po.id) + '">Cancel</button>');
      }
      var receiveForm = '';
      if (po.status === 'ordered' || po.status === 'partially-received') {
        receiveForm = arr(po.lines).map(function (l, i) {
          var received = arr(po.receivedLines).filter(function (r) {
            return r.productId === l.productId && String(r.size) === String(l.size);
          }).reduce(function (n, r) { return n + num(r.qty); }, 0);
          var remaining = num(l.qty) - received;
          if (remaining <= 0) return '';
          return '<form class="inline-form" data-receive-form="' + esc(po.id) + '">' +
            '<input type="hidden" name="productId" value="' + esc(l.productId) + '">' +
            '<input type="hidden" name="size" value="' + esc(l.size) + '">' +
            '<label>Receive size ' + esc(l.size) + ' (remaining ' + remaining + ')' +
            ' <input name="qty" type="number" min="0" max="' + remaining + '" step="1" value="' + remaining + '" required></label>' +
            '<label>Rejected <input name="rejectedQty" type="number" min="0" step="1" value="0"></label>' +
            '<button type="submit" class="btn btn-sm btn-primary">Receive into stock</button></form>';
        }).join('');
      }
      var payForm = isOwnerRole() && payable > 0 && po.status !== 'draft' && po.status !== 'cancelled'
        ? '<form class="inline-form" data-po-pay="' + esc(po.id) + '">' +
          '<label>Record supplier payment (₹) <input name="amount" type="number" min="1" max="' + payable +
          '" step="1" required></label>' +
          '<button type="submit" class="btn btn-sm btn-ghost">Record payment</button></form>' : '';
      return '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + esc(po.id) + '</span> ' + statusBadge(po.status) + demoBadge(po) +
        '<div class="muted small">' + esc(vendorName(po.vendorId)) +
        (po.orderedDate ? ' · ordered ' + fmtDate(po.orderedDate) : '') +
        (po.expectedDate ? ' · expected ' + fmtDate(po.expectedDate) : '') + '</div>' +
        '<ul class="timeline">' + lines + '</ul></div>' +
        (showCosts
          ? '<div><strong>' + money(total) + '</strong><div class="muted small">paid ' + money(po.amountPaid) +
            ' · received value ' + money(receivedValue) + ' · to pay ' + money(payable) + '</div></div>'
          : '<div class="muted small">Costs and payments are owner-only.</div>') + '</div>' +
        (acts.length ? '<div class="actions">' + acts.join('') + '</div>' : '') +
        receiveForm + payForm + '</article>';
    }).join('');
    var marginRows = [];
    var seenProduct = {};
    arr(state.purchaseOrders).forEach(function (po) {
      arr(po.lines).forEach(function (l) {
        if (seenProduct[l.productId]) return;
        seenProduct[l.productId] = true;
        var g = Core.marginGuard(state, l.productId);
        var p = productById(l.productId);
        marginRows.push('<tr><td>' + esc(p ? p.name : l.productId) + '</td><td class="num">' + money(g.price) +
          '</td><td class="num">' + money(g.cost) + '</td><td class="num">' + money(g.margin) +
          ' (' + g.marginPct + '%)</td><td>' + (g.belowFloor ? badge('Thin margin', 'warn') : badge('Healthy margin', 'ok')) +
          '</td></tr>');
      });
    });
    var suggestions = Core.reorderSuggestions(state, 10);
    var productOpts = arr(state.products).filter(isVisible).slice(0, 154).map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + (productImage(p) ? '' : ' (awaiting photo — not listed on storefront)') + ' — ' + money(p.price) + '</option>';
    }).join('');
    return pageHead('Purchases') + savedViewsBar('purchases') +
      filterChips('data-purchase-filter', [['all','All purchase orders'],['action','Needs action'],['payable','Received — to pay'],['overdue-incoming','Overdue incoming']], ui.purchaseFilter) +
      sampleNote('Incoming stock is not available stock.', ['vendors', 'purchaseOrders'], 'Incoming stock is not available stock.', 'Incoming stock is not available stock.') +
      '<div class="grid grid-cards">' +
      statCard('Purchase orders', summary.total, 'Draft, ordered, receiving and received') +
      statCard('Incoming units', summary.incomingUnits, 'Ordered but not yet received — not available to sell') +
      statCard('Overdue incoming', summary.overdueIncoming, 'Expected date has passed') +
      statCard('To pay suppliers', showCosts ? money(summary.payableTotal) : 'Owner only', 'For stock already received') +
      '</div>' +
      '<details class="card create-order"><summary>+ New supplier</summary>' +
      '<form id="add-vendor" class="form-grid">' +
      '<div><label for="vendor-name">Supplier name</label><input id="vendor-name" required></div>' +
      '<div><label for="vendor-city">City</label><input id="vendor-city"></div>' +
      '<div><label for="vendor-terms">Payment terms</label><input id="vendor-terms" placeholder="e.g. 15 days"></div>' +
      '<button type="submit" class="btn btn-primary">Add supplier</button></form></details>' +
      '<details class="card create-order"><summary>+ New purchase order (draft)</summary>' +
      '<form id="create-po" class="form-grid">' +
      '<div><label for="po-vendor">Supplier</label><select id="po-vendor" required>' +
      arr(state.vendors).map(function (v) { return '<option value="' + esc(v.id) + '">' + esc(v.name) + '</option>'; }).join('') +
      '</select></div>' +
      '<div><label for="po-product">Product</label><select id="po-product" required>' + productOpts + '</select></div>' +
      '<div><label for="po-size">Size</label><select id="po-size" required></select></div>' +
      '<div><label for="po-qty">Quantity</label><input id="po-qty" type="number" min="1" step="1" value="5" required></div>' +
      '<div><label for="po-cost">Unit cost (₹)</label><input id="po-cost" type="number" min="1" step="1" required></div>' +
      '<div><label for="po-expected">Expected date</label><input id="po-expected" type="date"></div>' +
      '<button type="submit" class="btn btn-primary">Create draft PO</button></form></details>' +
      '<section class="section"><h2>Purchase orders</h2>' +
      (poRows ? '<div class="row-list">' + poRows + '</div>' : emptyBox(ui.purchaseFilter === 'all' ? 'No purchase orders yet.' : 'No purchase orders in this filter. Use “All purchase orders” above to clear it.')) + '</section>' +
      (showCosts ? '<section class="section"><h2>To pay suppliers</h2>' +
      simpleTable(['Supplier', '#Orders', '#Total', '#Paid', '#To pay'], payables.map(function (v) {
        return '<tr><td>' + esc(v.vendor.name) + demoBadge(v.vendor) + '</td><td class="num">' + v.orders +
          '</td><td class="num">' + money(v.total) + '</td><td class="num">' + money(v.paid) +
          '</td><td class="num">' + money(v.payable) + '</td></tr>';
      }), 'No suppliers yet.') + '</section>' +
      '<section class="section"><h2>Price vs cost</h2>' +
      '<p class="muted small">' + 'Costs below come from the purchase orders shown. ' +
      'Products without a recorded cost cannot be margin-checked.</p>' +
      simpleTable(['Product', '#Price', '#Cost', '#Margin', 'Check'], marginRows,
        'No costs recorded yet.') + '</section>'
      : '<section class="section card"><h2>Supplier payments</h2><p class="muted small">Owner-only. Receiving stock still works above.</p></section>') +
      '<section class="section"><h2>Reorder suggestions (computed, never auto-ordered)</h2>' +
      (suggestions.length
        ? simpleTable(['Product', 'Size', '#Available', '#Incoming', '#Waitlist', '#Suggested qty'],
            suggestions.map(function (r) {
              return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.size) + '</td><td class="num">' +
                r.available + '</td><td class="num">' + r.incoming + '</td><td class="num">' + r.waitlist +
                '</td><td class="num">' + r.suggestedQty + '</td></tr>';
            }))
        : emptyBox('No reorder suggestions from low stock or waitlist demand.')) +
      '<p class="muted small">Suggestion = 5 − available − incoming + waitlist, for sizes at 2 or less or with waitlist demand.</p></section>';
  }

  /* ---------- Staff & Roles ---------- */
  function viewStaff() {
    var summary = Core.staffSummary(state);
    var roles = Core.ROLE_DEFS;
    var matrix = Core.permissionMatrix();
    var roleOptions = function (current) {
      return roles.map(function (r) {
        return '<option value="' + r.key + '"' + (r.key === current ? ' selected' : '') + '>' + esc(r.label) + '</option>';
      }).join('');
    };
    var staffRows = arr(state.staff).map(function (m) {
      var lastOwner = m.roleKey === 'owner' && m.status === 'active' && summary.owners <= 1;
      return '<article class="row-card"><div class="row-head"><div>' +
        '<span class="row-title">' + esc(m.name) + '</span> ' + statusBadge(m.status) + demoBadge(m) + ' ' + badge(label(m.roleKey)) +
        '<div class="muted small">' + esc(m.id) + ' · added ' + fmtDate(m.addedDate) +
        ' · last active ' + fmtDate(m.lastActiveDate) +
        (m.email ? ' · ' + esc(m.email) : '') + '</div></div>' +
        '<div class="actions flush">' +
        '<label class="sr-only" for="role-' + esc(m.id) + '">Role for ' + esc(m.name) + '</label>' +
        '<select id="role-' + esc(m.id) + '" data-staff-role="' + esc(m.id) + '"' +
        (lastOwner ? ' disabled title="The last active Owner role cannot be changed"' : '') + '>' + roleOptions(m.roleKey) + '</select>' +
        (m.status === 'deactivated'
          ? '<button type="button" class="btn btn-sm btn-ghost" data-staff-status="active" data-staff-id="' + esc(m.id) + '">Reactivate</button>'
          : '<button type="button" class="btn btn-sm btn-danger" data-staff-status="deactivated" data-staff-id="' + esc(m.id) + '"' +
            (lastOwner ? ' disabled title="The last active Owner cannot be deactivated"' : '') + '>Deactivate</button>') +
        (lastOwner ? '<span class="muted small">Last active Owner — add another Owner first.</span>' : '') +
        '</div></div></article>';
    }).join('');
    var isOwner = effectiveRole() === 'owner' && !ui.previewRole;
    var loginRoleOptions = '<option value="">Choose role…</option>' +
      roles.filter(function (r) { return r.key !== 'owner'; }).map(function (r) {
        return '<option value="' + r.key + '">' + esc(r.label) + '</option>';
      }).join('');
    var loginCard = '<section class="card mb"><h2>Login accounts</h2>' +
      '<p class="muted small">Login accounts are created by the owner. A login is separate from the staff ' +
      'records below, and the server enforces each login role.</p>' +
      (isOwner
        ? '<details><summary>+ Create login account</summary><form id="create-login" class="form-grid">' +
          '<div><label for="new-login-name">Name</label><input id="new-login-name" autocomplete="off" required></div>' +
          '<div><label for="new-login-email">Email</label><input id="new-login-email" type="email" autocomplete="off" required></div>' +
          '<div><label for="new-login-password">Password (at least 10 characters)</label>' +
          '<input id="new-login-password" type="password" autocomplete="new-password" minlength="10" required></div>' +
          '<div><label for="new-login-role">Role</label><select id="new-login-role" required>' + loginRoleOptions + '</select></div>' +
          '<button type="submit" class="btn btn-primary">Create login</button></form></details>' +
          '<p class="muted small">No email is sent — share the password with the person directly.</p>' +
          '<div class="actions"><button type="button" class="btn btn-ghost btn-sm" id="load-logins">Load login accounts</button></div>' +
          '<div id="login-accounts"></div>'
        : '<p class="muted small">Only the owner can create login accounts.</p>') +
      '<form id="change-password" class="form-grid mt">' +
      '<div><label for="cur-password">Current password</label><input id="cur-password" type="password" autocomplete="current-password" required></div>' +
      '<div><label for="new-password">New password (at least 10 characters)</label><input id="new-password" type="password" autocomplete="new-password" minlength="10" required></div>' +
      '<button type="submit" class="btn btn-ghost">Change my password</button></form>' +
      '</section>';
    return pageHead('Staff & Roles', 'Who can see and do what.') +
      sampleNote('Invites here create no login.', ['staff'], 'Invites here create no login.', 'Invites here create no login.') +
      '<div class="grid grid-cards">' +
      statCard('Staff records', summary.total, summary.active + ' active') +
      statCard('Invited', summary.invitedDemo, 'No invite email sent') +
      statCard('Deactivated', summary.deactivated, 'History is kept') +
      statCard('Active owners', summary.owners, 'The last owner cannot be removed') +
      '</div>' +
      (staffRows ? '<section class="section"><h2>Team</h2><div class="row-list">' + staffRows + '</div></section>' : '<section class="section"><h2>Team</h2>' + emptyBox('No staff records yet.') + '</section>') +
            '<section class="card mb"><h2>View as role</h2>' +
      '<p class="muted small">See the admin as that role sees it. ' +
      (IS_REVIEW_BUILD ? 'The preview only changes what is shown.</p>' : 'Your real login role is enforced by the server; this preview only changes what is shown.</p>') +
      '<div class="chips" role="group" aria-label="Preview as role">' +
      roles.map(function (r) {
        return '<button type="button" class="chip' + (ui.previewRole === r.key ? ' active' : '') +
          '" data-preview-role="' + r.key + '">' + esc(r.label) + ' (' + Core.modulesForRole(r.key).length + ' modules)</button>';
      }).join('') +
      (ui.previewRole ? '<button type="button" class="chip" data-preview-role="">Exit preview</button>' : '') +
      '</div></section>' +
      '<details class="card create-order"><summary>+ Invite staff (no email sent)</summary>' +
      '<form id="invite-staff" class="form-grid">' +
      '<div><label for="staff-name">Name</label><input id="staff-name" required></div>' +
      '<div><label for="staff-email">Email</label><input id="staff-email" type="email"></div>' +
      '<div><label for="staff-role">Role</label><select id="staff-role">' + roleOptions('sales') + '</select></div>' +
      '<button type="submit" class="btn btn-primary">Add invite</button></form></details>' +
      loginCard +
      '<section class="section"><h2>Permission matrix</h2>' +
      '<div class="table-wrap"><table class="matrix-table"><thead><tr><th>Permission</th>' +
      roles.map(function (r) { return '<th>' + esc(r.label) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      matrix.map(function (row) {
        return '<tr><td>' + esc(row.permission) + '</td>' + roles.map(function (r) {
          return '<td>' + (row.roles[r.key] ? 'Yes' : '—') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  /* ---------- Audit Log ---------- */
  function viewAuditLog() {
    var summary = Core.auditSummary(state);
    var rows = Core.auditQuery(state, {
      area: ui.auditArea || 'all', actor: ui.auditActor || 'all', q: ui.auditQ || ''
    });
    var paged = pageSlice(rows, ui.auditPage || 1);
    ui.auditPage = paged.page;
    var areas = ['all', 'orders', 'payments', 'returns', 'stock', 'price', 'settings', 'consent', 'finance', 'staff', 'automations', 'data', 'other'].filter(function (a) { return a === 'all' || (summary.byArea[a] || 0) > 0; });
    return pageHead('Audit Log', 'Who changed what, and when.' + sampleMixNote(['audit'])) +
      '<div class="note mb">Operational record, not forensic proof.</div>' +
      '<div class="grid grid-cards audit-stats">' +
      statCard('Entries', summary.total, 'Every mutator writes an entry') +
      statCard('Showing', rows.length, 'After the filters below') +
      statCard('Actors', summary.actors.length, summary.actors.join(', ')) +
      statCard('Last price change', summary.lastPriceChange ? fmtDate(summary.lastPriceChange.atIso || summary.lastPriceChange.at) : '—',
        summary.lastPriceChange ? summary.lastPriceChange.detail : 'None recorded') +
      '</div>' +
      '<form id="audit-filters" class="form-grid card mb audit-filters">' +
      '<div><label for="audit-area">Area</label><select id="audit-area">' +
      areas.map(function (a) {
        return '<option value="' + a + '"' + ((ui.auditArea || 'all') === a ? ' selected' : '') + '>' +
          (a === 'all' ? 'All areas' : label(a)) + ' (' + (a === 'all' ? summary.total : (summary.byArea[a] || 0)) + ')</option>';
      }).join('') + '</select></div>' +
      '<div><label for="audit-actor">Actor</label><select id="audit-actor">' +
      '<option value="all">All actors</option>' +
      summary.actors.map(function (a) {
        return '<option value="' + esc(a) + '"' + (ui.auditActor === a ? ' selected' : '') + '>' +
          esc(a) + ' (' + summary.byActor[a] + ')</option>';
      }).join('') + '</select></div>' +
      '<div><label for="audit-q">Search reference or detail</label>' +
      '<input id="audit-q" type="search" value="' + esc(ui.auditQ || '') + '" placeholder="e.g. order id"></div>' +
      '<button type="submit" class="btn btn-primary">Apply filters</button></form>' +
      (rows.length
        ? simpleTable(['When', 'Actor', 'Area', 'Action', 'Reference', 'Detail'], paged.items.map(function (e) {
            return '<tr><td>' + fmtDate(e.atIso || e.at) + demoBadge(e) + '</td><td>' + esc(e.actor) + '</td><td>' + esc(label(e.area)) +
              '</td><td>' + esc(label(e.action)) + '</td><td>' + esc(e.ref) + '</td><td>' + esc(e.detail) + '</td></tr>';
          })) + pagerHtml('audit', ui.auditPage, rows.length)
        : emptyBox('No audit entries match these filters.'));
  }

  /* ---------- Data & Backup ---------- */
  function viewBackup() {
    var canExport = !!(currentUser && currentUser.role === 'owner') && !ui.previewRole; // manager safe default: export owner-only (server-enforced)
    var canImport = !!(currentUser && currentUser.role === 'owner') && !ui.previewRole;
    var summary = Core.backupSummary(state);
    var kinds = Object.keys(Core.EXPORT_KINDS);
    var preview = ui.importPreview;
    return pageHead('Data & Backup', 'Export and restore your data.') +
      '<div class="note mb">' + (IS_REVIEW_BUILD ? 'Data lives in this browser tab only and resets on refresh. Offsite backups not connected.' : 'Data lives on the server + this device. Offsite backups not connected — save exports safely.') + '</div>' +
      '<div class="grid grid-cards">' +
      statCard('Last export', summary.lastExport ? fmtDate(summary.lastExport.date) : 'None recorded',
        (summary.lastExport && !summary.lastExportVerified ? 'Unverified (client-recorded) · ' : '') +
        (summary.exportOverdue ? 'Export overdue — generate a file below' : 'Within the last 30 days')) +
      statCard('Exports generated', summary.exports,
        IS_REVIEW_BUILD ? 'Generated in this preview only' : summary.verifiedExports + ' server-verified · ' + summary.unverifiedEntries + ' unverified log entries') +
      statCard('Restores completed', summary.restores, summary.lastRestore ? 'Last ' + fmtDate(summary.lastRestore.date) : 'Restore not tested yet') +
      statCard('Records in workspace', arr(state.orders).length + ' orders',
        arr(state.customers).length + ' customers · ' + arr(state.products).length + ' products') +
      '</div>' +
      '<section class="card mb"><h2>Export</h2>' +
      '<p class="note"><strong>Privacy warning:</strong> exports contain customer names, phone numbers and order ' +
      'history. Only the Owner role should export, and the file must be stored safely. ' +
      'Fields included are listed per file below; nothing is excluded silently.</p>' +
      (canExport ? '<div class="actions">' +
      '<button type="button" class="btn btn-primary" data-export="json">Download full JSON export</button>' +
      kinds.map(function (k) {
        return '<button type="button" class="btn btn-ghost btn-sm" data-export="' + k + '">' +
          label(k.replace(/([a-z])([A-Z])/g, '$1 $2')) + ' CSV (' + arr(state[k]).length + ' rows)</button>';
      }).join('') + '</div>' : '<p class="note">Export is restricted to the Owner role.</p>') +
      '<details><summary>Fields in each CSV</summary><ul class="timeline">' +
      kinds.map(function (k) {
        return '<li><strong>' + label(k.replace(/([a-z])([A-Z])/g, '$1 $2')) + ':</strong> ' + esc(Core.EXPORT_KINDS[k].join(', ')) + '</li>';
      }).join('') + '</ul></details>' +
      '<p class="muted small">Wording matters: generating a file is not a completed backup until you have saved it somewhere safe.</p></section>' +
      '<section class="card mb"><h2>Restore / import (validated)</h2>' +
      '<p class="muted small">Choose a previously exported JSON file. It is validated first and previewed; ' +
      'current data is replaced only after you confirm. An invalid file is rejected and current data stays untouched.</p>' +
      (canImport ? '<label for="import-file">Export JSON file</label>' +
      '<input id="import-file" type="file" accept="application/json,.json">' : '<p class="note">Restore/import is restricted to the Owner role.</p>') +
      (preview
        ? (preview.ok
          ? '<div class="audience-preview"><h2>Import preview</h2><p>' + preview.counts.orders + ' orders (current ' + arr(state.orders).length + ') · ' +
            preview.counts.customers + ' customers (current ' + arr(state.customers).length + ') · ' + preview.counts.products + ' products · workspace date ' +
            esc(preview.counts.today) + '. Starting records in file: ' +
            (ui.importState ? ['orders','customers','leads','events'].reduce(function (n, k) { return n + arr(ui.importState[k]).filter(function (r) { return r.demo; }).length; }, 0) : 0) +
            '. Export the current workspace first if you may need to undo this restore.</p>' +
            '<div class="actions"><button type="button" class="btn btn-primary" id="import-confirm">' +
            'Replace current data with this file</button>' +
            '<button type="button" class="btn btn-ghost" id="import-cancel">Cancel</button></div></div>'
          : '<p class="note mt"><strong>Import rejected.</strong> ' + esc(preview.errors.slice(0, 5).join('; ')) +
            '. Current data was not changed.</p>')
        : '') +
      '</section>' +
      (hasDemoRecords()
        ? '<section class="card mb"><h2>Data reset</h2>' +
          '<p class="muted small">' + (IS_REVIEW_BUILD ? 'Resetting here only restores the starting data; nothing is connected.' : 'Remove the starting records and keep real records, settings and price edits. Owner only. This cannot be undone — export first if you want a copy.') + '</p>' +
          '<div class="actions"><button type="button" class="btn btn-danger" id="reset-demo"' +
          (currentUser && currentUser.role === 'owner' && !ui.previewRole ? '' : ' disabled title="Reset is owner only"') +
          '>' + (IS_REVIEW_BUILD ? 'Reset data' : 'Remove starting records') + '</button>' +
          (currentUser && currentUser.role === 'owner' ? '' : '<span class="muted small">Reset is owner only.</span>') +
          '</div></section>'
        : '<section class="card mb"><h2>Data reset</h2>' +
          '<p class="muted small">No starting records in this workspace.</p></section>') +
      '<section class="section"><h2>Export and restore log</h2>' +
      '<p class="muted small">' + (IS_REVIEW_BUILD ? 'Log entries shown here are part of the preview data.' : 'Verified entries are written by the server (snapshot, server export, scheduled backup). Unverified entries are legacy client-recorded entries; the server no longer stores client-recorded entries.') + '</p>' +
      (arr(state.backupLog).length
        ? simpleTable(['When', 'Kind', 'Format', 'Actor', 'Source'], arr(state.backupLog).slice().reverse().map(function (b) {
            return '<tr><td>' + fmtDate(b.date) + demoBadge(b) + '</td><td>' + esc(label(b.kind)) + '</td><td>' +
              esc(label(b.format)) + '</td><td>' + esc(b.actor || '—') + '</td><td>' +
              (b.verified === true ? 'Verified (server)' : 'Unverified (client-recorded)') + '</td></tr>';
          }))
        : emptyBox('No export or restore recorded yet in this workspace.')) + '</section>';
  }


  /* ---------- event binding (re-bound after each render) ---------- */
  function on(el, event, fn) { if (el) el.addEventListener(event, fn); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* ---------- AI Copilot (deterministic records engine) ---------- */
  function viewCopilot() {
    var log = ui.copilotLog || [];
    var mainChips = ['What needs my attention today?',
      'How much money came in today?', 'Which orders are waiting for advance?',
      'How much is to collect on delivery?', 'Which deliveries are stuck?',
      'What stock is finishing?', 'How much refund is to pay?',
      'Which product sells most?'];
    var moreChips = ['How many orders need packing?',
      'Where are leads coming from?', 'Show payments needing action',
      'How many returns are waiting?', 'How much is to pay suppliers?',
      'What is the order value this week?'];
    function chip(s) {
      return '<button type="button" class="btn btn-ghost btn-sm copilot-chip" data-copilot-q="' +
        esc(s) + '">' + esc(s) + '</button>';
    }
    var msgs = log.map(function (m) {
      if (m.who === 'you') return '<div class="copilot-msg you"><strong>You</strong><p>' + esc(m.text) + '</p></div>';
      var ev = (m.evidence || []).map(function (e) {
        return '<button type="button" class="btn btn-ghost btn-sm" data-go-module="' +
          esc(e.module) + '">' + esc(e.label) + '</button>';
      }).join(' ');
      var lines = String(m.text || '').split('\n');
      var body = '<p class="copilot-answer-first">' + esc(lines[0]) + '</p>' +
        (lines.length > 1
          ? '<p>' + lines.slice(1).map(esc).join('<br>') + '</p>' : '');
      return '<div class="copilot-msg bot"><strong>Copilot</strong>' + body +
        (ev ? '<p class="copilot-evidence">' + ev + '</p>' : '') + '</div>';
    }).join('');
    return pageHead('AI Copilot') +
      '<div class="card copilot-card">' +
      '<form id="copilot-form" class="copilot-form">' +
      '<label class="sr-only" for="copilot-input">Ask Copilot</label>' +
      '<input id="copilot-input" type="text" maxlength="300" autocomplete="off" ' +
      'placeholder="Ask in your own words — English or Hinglish">' +
      '<button type="submit" class="btn btn-primary" id="copilot-send">Ask</button></form>' +
      '<div class="copilot-chips">' + mainChips.map(chip).join('') + '</div>' +
      '<details class="copilot-more"><summary>More questions</summary>' +
      '<div class="copilot-chips">' + moreChips.map(chip).join('') + '</div></details>' +
      '<div class="copilot-log" id="copilot-log">' +
      (msgs || '<p class="muted">Tap a question above, or type your own.</p>') +
      '</div>' +
      '<p class="muted small copilot-scope">Answers come from your records. ' +
      'Copilot cannot send messages or change anything — WhatsApp is not connected.</p>' +
      '</div>';
  }
  function askCopilot(question) {
    var q = String(question || '').trim();
    if (!q) return;
    if (ui.module !== 'copilot') ui.module = 'copilot';
    ui.copilotLog = ui.copilotLog || [];
    ui.copilotLog.push({ who: 'you', text: q });
    render();
    api('/api/copilot', { method: 'POST', auth: true, body: { question: q, effectiveRole: effectiveRole(), previewRole: ui.previewRole || null } }) /* server must derive role from auth and use previewRole only to narrow visibility, never to elevate */.then(function (res) {
      var d = res.data || {};
      if (res.status === 200 && d.ok) {
        ui.copilotLog.push({ who: 'bot', text: d.answer, evidence: d.evidence });
      } else {
        ui.copilotLog.push({ who: 'bot',
          text: res.status === 401 ? 'Session expired. Please sign in again.'
            : res.status === 429 ? 'Too many questions. Please wait and try again.'
            : 'Copilot could not answer right now. Please try again.',
          evidence: [] });
      }
      render();
      var logEl = $('copilot-log');
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
    }).catch(function () {
      var local = Core.copilotAnswer(state, q, effectiveRole());
      ui.copilotLog.push({ who: 'bot', text: local.answer, evidence: local.evidence });
      render();
    });
  }

  function jumpToRecordPage(kind, list, id, size) {
    var idx = list.map(function (r) { return r && r.id; }).indexOf(id);
    if (idx === -1) return;
    ui.listPage = ui.listPage || {};
    ui.listPage[kind] = Math.floor(idx / (size || PAGE_SIZE)) + 1;
  }
  function bindView() {
    /* Lane 2: evidence links, notifications, saved views, drafts, festival */
    all('[data-evidence-module]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mod = btn.getAttribute('data-evidence-module');
        var ref = btn.getAttribute('data-evidence-ref');
        ui.highlightId = ref;
        go(mod, function () {
          if (mod === 'orders') { ui.orderFilter = 'all'; ui.expandedOrder = ref; }
          if (mod === 'returns') ui.returnFilter = 'all';
          if (mod === 'leads') { ui.leadFilter = 'all'; jumpToRecordPage('leads', arr(state.leads), ref, 10); }
          if (mod === 'tasks') ui.taskFilter = 'all';
          if (mod === 'support') { ui.issueFilter = 'all'; jumpToRecordPage('support', arr(state.issues), ref, 10); }
          if (mod === 'socials') { ui.postFilter = 'all'; jumpToRecordPage('socials', arr(state.contentPosts), ref, 10); }
          if (mod === 'automations') jumpToRecordPage('automations', arr(state.automations), ref, 8);
          if (mod === 'reviews') { ui.reviewFilter = 'all'; jumpToRecordPage('reviews',
            arr(state.reviews).filter(function (r) { return r.status === 'published' || r.status === 'responded'; }), ref, 10); }
          if (mod === 'purchases') ui.purchaseFilter = 'all';
          if (mod === 'inbox') ui.inboxFilter = 'all';
        });
      });
    });
    all('[data-notif-read]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.markNotificationsRead(state, currentName(),
            [btn.getAttribute('data-notif-read')]);
        }, 'Notification marked read.');
      });
    });
    all('[data-notif-read-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nc = Core.notificationCentre(state,
          { roleKey: currentRole(), userName: currentName() });
        var ids = nc.items.filter(function (n) { return !n.read; })
          .map(function (n) { return n.id; });
        if (ids.length) callCore(function () {
          return Core.markNotificationsRead(state, currentName(), ids);
        }, nc.totalCount > nc.items.length
          ? 'Shown notifications marked read (' + ids.length + ' of ' + nc.totalCount + ').'
          : 'All notifications marked read.');
      });
    });
    all('[data-saved-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var view = arr(state.settings && state.settings.savedViews)
          .filter(function (v) { return v.id === btn.getAttribute('data-saved-view'); })[0];
        if (!view) { toast('Saved view not found.', true); return; }
        applySavedFilters(view.module, view.filters);
        render();
      });
    });
    all('[data-saved-view-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.deleteSavedView(state, btn.getAttribute('data-saved-view-del'),
            currentName(), currentRole());
        }, 'Saved view deleted.');
      });
    });
    all('[data-saved-view-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var module = form.getAttribute('data-saved-view-form');
        var input = form.querySelector('input[name="name"]');
        callCore(function () {
          return Core.saveSavedView(state, { name: input ? input.value : '',
            module: module, filters: currentFilters(module), createdBy: currentName() });
        }, 'Saved view saved.');
      });
    });
    all('[data-draft-generate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.generateCopilotDrafts(state, { createdBy: currentName() });
        }, 'Action drafts generated from records. Owner approval required.');
      });
    });
    all('[data-draft-decide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var decision = btn.getAttribute('data-draft-decide');
        callCore(function () {
          return Core.decideCopilotDraft(state, btn.getAttribute('data-draft-id'),
            decision, currentName(), currentRole());
        }, decision === 'approved'
          ? 'Draft approved. Decision recorded — nothing was executed automatically.'
          : 'Draft rejected.');
      });
    });
    var festivalForm = $('festival-form');
    if (festivalForm) festivalForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.updateFestival(state, {
          enabled: $('fest-enabled').value === 'on',
          name: $('fest-name').value,
          startsDate: $('fest-starts').value || null,
          cutoffDate: $('fest-cutoff').value || null,
          capacityOrders: $('fest-capacity').value === '' ? null : Number($('fest-capacity').value)
        });
      }, 'Festival mode saved.');
    });
    all('[data-pager]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-pager'), page = num(btn.getAttribute('data-page'));
        if (kind === 'inventory') ui.invPage = page;
        else if (kind === 'products') ui.prodPage = page;
        else if (kind === 'audit') ui.auditPage = page;
        else { ui.listPage = ui.listPage || {}; ui.listPage[kind] = page; }
        render();
      });
    });
    all('[data-go-module]').forEach(function (btn) {
      btn.addEventListener('click', function () { go(btn.getAttribute('data-go-module')); });
    });
    all('[data-refund-advance]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var orderId = btn.getAttribute('data-refund-advance');
        var amount = num(btn.getAttribute('data-refund-amount'));
        confirmSheet({
          title: 'Refund via Cashfree — ' + orderId,
          body: 'Send ' + money(amount) + ' back to the customer through Cashfree? ' +
            'This records the refund as sent.',
          confirmText: 'Send refund',
          onConfirm: function () {
            btn.disabled = true;
            api('/api/admin/orders/' + encodeURIComponent(orderId) + '/refund-advance',
              { method: 'POST', auth: true, body: {} }).then(function (res) {
              if (res.data && res.data.ok) {
                toast('Refund of ' + money(amount) + ' sent via Cashfree.');
                reloadState();
              } else {
                btn.disabled = false;
                toast((res.data && res.data.error) || 'Refund could not be sent.', true);
              }
            }).catch(function () {
              btn.disabled = false;
              toast('Refund could not be sent. Please check your connection.', true);
            });
          }
        });
      });
    });
    all('[data-copilot-q]').forEach(function (btn) {
      btn.addEventListener('click', function () { askCopilot(btn.getAttribute('data-copilot-q')); });
    });
    var cpForm = $('copilot-form');
    if (cpForm) cpForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      askCopilot($('copilot-input').value);
    });
    var ovForm = $('ov-copilot-form');
    if (ovForm) ovForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      askCopilot($('ov-copilot-input').value);
    });
    /* Action Centre cards */
    all('[data-action-card]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-action-filter');
        go(btn.getAttribute('data-action-card'), function () {
          if (filter === 'low') { ui.invLowOnly = true; ui.invConfirmOnly = false; ui.invPage = 1; }
          else if (filter === 'confirm') { ui.invConfirmOnly = true; ui.invLowOnly = false; ui.invSearch = ''; ui.invPage = 1; }
          else if (filter === 'pending' || filter === 'overdue') ui.returnFilter = filter;
          else if (filter === 'exceptions') { /* Finance lists exact exception orders at top */ }
          else if (btn.getAttribute('data-action-card') === 'shipping' && filter) ui.shipTab = filter;
          else if (btn.getAttribute('data-action-card') === 'support' && filter) ui.issueFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'leads' && filter) ui.leadFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'inbox' && filter) ui.inboxFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'tasks' && filter) ui.taskFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'purchases' && filter) ui.purchaseFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'reviews' && filter) ui.reviewFilter = filter;
          else if (btn.getAttribute('data-action-card') === 'returns' && filter) ui.returnFilter = filter;
          else if (filter) ui.orderFilter = filter;
        });
      });
    });

    /* Action Centre quick actions / pending navigation */
    all('[data-quick-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = btn.getAttribute('data-quick-action');
        if (q === 'confirm') go('orders', function () { ui.orderFilter = 'new'; });
        else if (q === 'pack') go('orders', function () { ui.orderFilter = 'confirmed'; });
        else if (q === 'review') go('finance');
        else if (q === 'inspect') go('returns', function () { ui.returnFilter = 'pending'; });
        else if (q === 'create') go('orders', function () { ui.openCreateOrder = true; ui.orderFilter = 'all'; });
      });
    });
    all('[data-pending-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mod = btn.getAttribute('data-pending-nav');
        var filter = btn.getAttribute('data-pending-filter');
        ui.highlightId = btn.getAttribute('data-pending-id');
        go(mod, function () { if (mod === 'returns' && filter) ui.returnFilter = filter; });
      });
    });
    all('[data-today-confirm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.todayConfirmId = btn.getAttribute('data-today-confirm');
        render();
      });
    });
    all('[data-today-advance]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.todayAdvanceId = btn.getAttribute('data-today-advance');
        render();
      });
    });
    all('[data-ac-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.acShowAll = !ui.acShowAll; render(); });
    });
    all('[data-ac-scroll]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = $('ac-priority'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    if (ui.openCreateOrder && $('create-order-details')) {
      ui.openCreateOrder = false;
      var det = $('create-order-details');
      setTimeout(function () {
        det.scrollIntoView({ block: 'start' });
        var sel = $('co-customer'); if (sel) sel.focus({ preventScroll: true });
      }, 30);
    }

    /* Lane 1 operations bindings */
    function selectedOrderIds() {
      var seen = {}, ids = [];
      all('[data-ops-select]:checked').forEach(function (box) {
        var id = box.getAttribute('data-ops-select');
        if (!seen[id]) { seen[id] = true; ids.push(id); }
      });
      return ids;
    }
    function bulkResultText(result) {
      if (!result || !result.results) return '';
      var blocked = result.results.filter(function (r) { return !r.ok; });
      return result.done + ' done, ' + result.blocked + ' blocked' +
        (blocked.length ? ': ' + blocked.map(function (r) {
          return r.id + ' — ' + r.error; }).join('; ') : '') + '.';
    }
    all('[data-ops-select]').forEach(function (box) {
      box.addEventListener('change', function () {
        var n = selectedOrderIds().length;
        all('[data-bulk-wrap]').forEach(function (w) { if (n > 0) w.open = true; });
        all('[data-bulk-summary]').forEach(function (el) {
          el.textContent = n > 0
            ? 'Bulk actions · ' + plural(n, 'order', 'orders') + ' selected'
            : 'Bulk actions — tick orders first';
        });
      });
    });
    all('[data-bulk-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ids = selectedOrderIds();
        if (!ids.length) { toast('Select at least one order first.', true); return; }
        var action = btn.getAttribute('data-bulk-action');
        if (!window.confirm((action === 'confirm' ? 'Confirm ' : 'Pack ') +
          plural(ids.length, 'selected order', 'selected orders') + '?')) return;
        var result = null;
        var ok = callCore(function () {
          result = Core.bulkOrderAction(state, ids, action, { nowIso: new Date().toISOString() });
          return result;
        }, (action === 'confirm' ? 'Confirm selected: ' : 'Pack selected: ') + bulkResultText(result));
        if (result) { ui.bulkResult = (action === 'confirm' ? 'Confirm selected: ' : 'Pack selected: ') + bulkResultText(result); render(); }
        if (ok && result && result.blocked) toast(bulkResultText(result), true);
      });
    });
    all('[data-bulk-assign]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ids = selectedOrderIds();
        var sel = document.querySelector('[data-bulk-assign-select]');
        if (!ids.length) { toast('Select at least one order first.', true); return; }
        if (!sel || !sel.value) { toast('Choose who to assign to.', true); return; }
        var result = null;
        callCore(function () {
          result = Core.bulkAssignWork(state, 'order', ids, sel.value,
            { nowIso: new Date().toISOString() });
          return result;
        }, 'Assign selected: ' + bulkResultText(result));
        if (result) { ui.bulkResult = 'Bulk assign: ' + bulkResultText(result); render(); }
      });
    });
    all('[data-ops-print]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ids = selectedOrderIds();
        if (!ids.length) {
          toast('Select orders first — pick lists and labels print only the selected orders (labels include customer name, phone and address).', true);
          return;
        }
        ui.opsPrintMode = btn.getAttribute('data-ops-print');
        ui.opsPrintIds = ids;
        render();
        var el = $('ops-print');
        if (el) el.scrollIntoView({ block: 'start' });
      });
    });
    all('[data-ops-print-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.opsPrintMode = null; ui.opsPrintIds = []; render(); });
    });
    all('[data-ops-do-print]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.print(); });
    });
    all('[data-assign-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-assign-btn').split(':');
        var sel = document.querySelector('[data-assign-select="' + parts[0] + ':' + parts[1] + '"]');
        callCore(function () {
          return Core.assignWork(state, parts[0], parts[1], sel ? sel.value : null,
            { nowIso: new Date().toISOString() });
        }, parts[1] + ' assignment saved.');
      });
    });
    all('[data-cod-attempt-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-cod-attempt-form');
        var outcome = form.elements.outcome.value;
        if (outcome === 'cancelled-by-customer' &&
            !window.confirm('Customer cancelled ' + id + '? Reserved stock will be released.')) return;
        callCore(function () {
          return Core.logCodAttempt(state, id, {
            channel: form.elements.channel.value, outcome: outcome,
            note: form.elements.note.value.trim(),
            nextRetryAt: form.elements.nextRetryAt.value || null,
            actorRole: opsRole(), nowIso: new Date().toISOString(),
            addressFix: { address: form.elements.fixAddress.value.trim(),
              city: form.elements.fixCity.value.trim(), pin: form.elements.fixPin.value.trim() }
          });
        }, 'COD attempt logged for ' + id + ' (' + label(outcome) + ').');
      });
    });
    all('[data-ndr-contact-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-ndr-contact-form');
        callCore(function () {
          return Core.logNdrContact(state, id, {
            channel: form.elements.channel.value, outcome: form.elements.outcome.value,
            note: form.elements.note.value.trim(),
            alternatePhone: form.elements.alternatePhone.value.trim(),
            redeliveryDate: form.elements.redeliveryDate.value || null,
            reattempt: !!form.elements.reattempt.checked,
            nowIso: new Date().toISOString(),
            addressFix: { address: form.elements.fixAddress.value.trim(),
              city: form.elements.fixCity.value.trim(), pin: form.elements.fixPin.value.trim() }
          });
        }, 'NDR contact logged for ' + id + '.');
      });
    });
    all('[data-return-qc-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-return-qc-form');
        callCore(function () {
          return Core.recordReturnQc(state, id, {
            reasonCode: form.elements.reasonCode.value,
            nowIso: new Date().toISOString(),
            qc: { tagsPresent: !!form.elements.tagsPresent.checked,
              worn: !!form.elements.worn.checked, damaged: !!form.elements.damaged.checked,
              smell: !!form.elements.smell.checked,
              photoNoteTaken: !!form.elements.photoNoteTaken.checked,
              note: form.elements.note.value.trim() }
          });
        }, 'QC saved for ' + id + '.');
      });
    });
    all('[data-exchange-hold-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-exchange-hold-form');
        callCore(function () {
          return Core.holdExchangeSize(state, id, { size: form.elements.size.value,
            nowIso: new Date().toISOString() });
        }, 'Exchange size held for ' + id + '.');
      });
    });
    all('[data-exchange-release]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-exchange-release');
        callCore(function () { return Core.releaseExchangeHold(state, id, 'released by staff'); },
          'Exchange hold released for ' + id + '.');
      });
    });
    all('[data-exchange-convert]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-exchange-convert');
        var result = null;
        var ok = callCore(function () {
          result = Core.convertExchangeHold(state, id, { nowIso: new Date().toISOString() });
          return result;
        }, 'Exchange order created from ' + id + '. Redeem the return store credit against it in Returns.');
        if (ok && result && result.order) toast('Exchange order ' + result.order.id + ' created (new — confirm it in Orders; COD due ' + money(result.order.total) + ' before credit).');
      });
    });
    all('[data-day-close-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        callCore(function () {
          return Core.closeDay(state, {
            countedCash: Number(form.elements.countedCash.value),
            varianceReason: form.elements.varianceReason.value.trim(),
            handoverNote: form.elements.handoverNote.value.trim(),
            nowIso: new Date().toISOString() });
        }, 'Day closed. Handover saved for the next shift.');
      });
    });
    all('[data-go-cod-desk]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.highlightSelector = '#cod-desk';
        go('orders');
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
          if (action === 'cancel' && !window.confirm('Cancel order ' + id + '? Reserved stock will be released and any store credit restored.')) return;
          if (action === 'mark_advance_received') {
            var advOrd = orderById(id);
            var advDue = advOrd ? Math.max(0, num(advOrd.advanceDue) - num(advOrd.advancePaid)) : 0;
            var advCust = advOrd ? customerById(advOrd.customerId) : null;
            confirmSheet({
              title: 'Advance received — ' + id,
              body: (advCust ? advCust.name + ' · ' : '') + 'Advance ' +
                (advOrd ? advanceStillText(advOrd) : money(advDue) + ' still to come') +
                '. Enter what actually arrived; a smaller amount is recorded as part-payment.',
              fields: [
                { name: 'amount', label: 'Amount received (₹)', type: 'number', value: advDue, min: 1, max: advDue, required: true },
                { name: 'method', label: 'Received by', type: 'select',
                  options: [['UPI', 'UPI'], ['Bank transfer', 'Bank transfer'], ['Cash', 'Cash'], ['Other', 'Other']] }
              ],
              confirmText: 'Record advance',
              onConfirm: function (data) {
                callCore(function () {
                  return Core.transitionOrder(state, id, 'mark_advance_received',
                    { amount: Number(data.amount), method: data.method,
                      actorRole: currentRole(), nowIso: new Date().toISOString() });
                }, 'Order ' + id + ': advance of ' + money(Number(data.amount)) + ' recorded.');
              }
            });
            return;
          }
          if (action === 'collect_cod') {
            var ord = orderById(id);
            var due = ord ? dueOnDelivery(ord) : 0;
            var codCust = ord ? customerById(ord.customerId) : null;
            confirmSheet({
              title: 'Collect on delivery — ' + id,
              body: (codCust ? codCust.name + ' · ' : '') + 'To collect: ' + money(due) +
                ' (order ' + money(ord ? ord.total : 0) +
                (ord && num(ord.advancePaid) ? ' minus advance ' + money(ord.advancePaid) : '') +
                (ord && num(ord.creditApplied) ? ' minus store credit ' + money(ord.creditApplied) : '') + ').',
              fields: [
                { name: 'amount', label: 'Amount collected (₹)', type: 'number', value: due, min: 0, max: due, required: true },
                { name: 'reason', label: 'If less was collected, why?', type: 'text', value: '' }
              ],
              confirmText: 'Record collection',
              onConfirm: function (data) {
                var amt = Number(data.amount);
                if (amt < due && !String(data.reason || '').trim()) {
                  toast('Please write why less was collected.', true); return;
                }
                callCore(function () {
                  return Core.transitionOrder(state, id, 'collect_cod',
                    { amountCollected: amt, shortfallReason: String(data.reason || '').trim() });
                }, 'Order ' + id + ': ' + money(amt) + ' collected on delivery.');
              }
            });
            return;
          }
          var confirmOrd = action === 'confirm' ? orderById(id) : null;
          ui.todayConfirmId = null;
          ui.todayAdvanceId = null;
          callCore(function () {
            return Core.transitionOrder(state, id, action,
              { actorRole: currentRole(), nowIso: new Date().toISOString() });
          },
            (confirmOrd && isCod(confirmOrd) && confirmOrd.advanceStatus === 'pending')
              ? 'Order ' + id + ' confirmed. Advance still to come — packing stays blocked until it is received.'
              : (confirmOrd && isCod(confirmOrd) && !confirmOrd.codVerified)
                ? 'Order ' + id + ' confirmed. Confirm COD with the customer before packing.'
                : 'Order ' + id + ': ' + label(action) + ' done.');
        }
      });
    });
    on($('co-product'), 'change', fillOrderSizes);
    on($('co-size'), 'change', updateOrderTotal);
    on($('co-qty'), 'input', updateOrderTotal);
    fillOrderSizes();
    on($('create-order'), 'submit', function (ev) {
      ev.preventDefault();
      var ok = callCore(function () {
        return Core.createOrder(state, {
          customerId: $('co-customer').value,
          items: [{ productId: $('co-product').value, size: $('co-size').value, qty: Number($('co-qty').value) }],
          paymentMethod: $('co-payment').value,
          channel: $('co-channel').value,
          customerPhone: $('co-phone') ? $('co-phone').value.trim() : '',
          deliveryAddress: $('co-address') ? $('co-address').value.trim() : '',
          deliveryCity: $('co-city') ? $('co-city').value.trim() : '',
          deliveryPin: $('co-pin') ? $('co-pin').value.trim() : ''
        });
      }, 'Order created.');
      if (ok) { ui.orderFilter = 'all'; render(); }
    });

    /* Inventory */
    on($('inv-search'), 'input', function (ev) {
      ui.invSearch = ev.target.value; ui.invPage = 1;
      var pos = ev.target.selectionStart;
      render();
      var input = $('inv-search');
      if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (e) {} }
    });
    on($('inv-low'), 'click', function () { ui.invLowOnly = !ui.invLowOnly; if (ui.invLowOnly) ui.invConfirmOnly = false; ui.invPage = 1; render(); });
    on($('inv-confirm'), 'click', function () { ui.invConfirmOnly = !ui.invConfirmOnly; if (ui.invConfirmOnly) ui.invLowOnly = false; ui.invPage = 1; render(); });
    all('[data-low-product]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.invSearch = btn.getAttribute('data-low-name');
        ui.invLowOnly = false; ui.invConfirmOnly = false; ui.invPage = 1;
        ui.expandedInv = btn.getAttribute('data-low-product');
        render();
      });
    });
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
        if (decision === 'approve') {
          var qcBox = document.querySelector('[data-qc-check="' + id + '"]');
          if (!qcBox || !qcBox.checked) {
            toast('Tick “Item checked” first — approve only after the quality check.', true);
            return;
          }
          if (!window.confirm('Approve return ' + id + ' and give store credit' +
            (disposition === 'restock' ? ', putting the item back on sale?' : ', without restocking?'))) return;
        }
        if (decision === 'reject' && !window.confirm('Reject this return? No store credit will be given.')) return;
        callCore(function () { return Core.inspectReturn(state, id, decision, disposition); },
          decision === 'approve' ? 'Return approved. Store credit given.' : 'Return rejected.');
      });
    });

    all('[data-return-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.returnFilter = btn.getAttribute('data-return-filter'); render(); });
    });
    all('[data-redeem-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var creditId = form.getAttribute('data-redeem-form');
        callCore(function () {
          return Core.redeemCredit(state, creditId, form.elements.orderId.value, Number(form.elements.amount.value));
        }, 'Store credit redeemed.');
      });
    });

    /* Customers / cross-links */
    all('[data-customer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedCustomer = btn.getAttribute('data-customer');
        ui.highlightSelector = '#customer-360';
        go('customers');
      });
    });
    on($('close-customer'), 'click', function () { ui.selectedCustomer = null; render(); });
    all('[data-open-order]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.expandedOrder = btn.getAttribute('data-open-order');
        ui.orderFilter = 'all';
        ui.highlightId = ui.expandedOrder;
        go('orders');
      });
    });
    all('[data-open-chat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedChat = btn.getAttribute('data-open-chat');
        ui.inboxShowPane = true;
        ui.highlightSelector = '#chat-pane';
        go('inbox');
      });
    });

    /* Inbox */
    all('[data-chat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.selectedChat = btn.getAttribute('data-chat');
        ui.inboxShowPane = true;
        render();
      });
    });
    on($('inbox-back'), 'click', function () { ui.inboxShowPane = false; render(); });
    on($('reply-form'), 'submit', function (ev) {
      ev.preventDefault();
      var text = $('reply-text').value.trim();
      if (!text) return;
      var kind = $('reply-kind') ? $('reply-kind').value : 'service';
      callCore(function () { return Core.replyChat(state, ui.selectedChat, text, { kind: kind }); }, 'Reply saved — not sent (WhatsApp not connected).');
    });
    on($('chat-read'), 'click', function () {
      callCore(function () { return Core.markChatRead(state, ui.selectedChat); }, 'Conversation marked read.');
    });
    on($('chat-takeover'), 'click', function () {
      callCore(function () { return Core.takeoverChat(state, ui.selectedChat); }, 'You can reply now. Replies are saved, not sent.');
    });
    on($('chat-release'), 'click', function () {
      callCore(function () { return Core.releaseTakeover(state, ui.selectedChat); }, 'Stopped replying.');
    });

    /* In-module searches */
    [['order-search', 'orderSearch'], ['customer-search', 'customerSearch'],
     ['lead-search', 'leadSearch'], ['cod-desk-search', 'codDeskSearch']].forEach(function (pair) {
      on($(pair[0]), 'input', function (ev) {
        ui[pair[1]] = ev.target.value;
        if (ui.listPage) { ui.listPage.orders = 1; ui.listPage.customers = 1;
          ui.listPage.leads = 1; ui.listPage.coddesk = 1; }
        var pos = ev.target.selectionStart;
        render();
        var input = $(pair[0]);
        if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (e) {} }
      });
    });
    all('[data-verify-cod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var oid = btn.getAttribute('data-verify-cod');
        callCore(function () {
          return Core.logCodAttempt(state, oid,
            { channel: 'call', outcome: 'confirmed', note: 'Confirmed from order details.' });
        }, 'Order ' + oid + ': customer confirmed COD.');
      });
    });
    on($('add-customer'), 'submit', function (ev) {
      ev.preventDefault();
      var created = null;
      var ok = callCore(function () {
        created = Core.addCustomer(state, {
          name: $('cust-name').value, phone: $('cust-phone').value,
          city: $('cust-city').value, address: $('cust-address').value,
          pin: $('cust-pin').value });
        return created;
      }, 'Customer added.');
      if (ok && created && created.customer) {
        ui.selectedCustomer = created.customer.id; render();
      }
    });
    on($('edit-customer'), 'submit', function (ev) {
      ev.preventDefault();
      var cid = ev.target.getAttribute('data-customer-id');
      callCore(function () {
        return Core.updateCustomer(state, cid, {
          name: $('ec-name').value, phone: $('ec-phone').value,
          city: $('ec-city').value, address: $('ec-address').value,
          pin: $('ec-pin').value });
      }, 'Customer details saved.');
    });
    on($('add-product'), 'submit', function (ev) {
      ev.preventDefault();
      var price = Number($('np-price').value);
      var addIt = function () {
        callCore(function () {
          return Core.addProduct(state, {
            name: $('np-name').value, price: price,
            stock: Number($('np-stock').value || 0),
            category: $('np-category').value, size: $('np-size').value });
        }, 'Product added. Add a photo later to list it on the storefront.');
      };
      if (price < 100 || price >= 999999) {
        confirmSheet({ title: 'Add product at ' + money(price) + '?',
          body: 'That price looks unusual. Check it once before adding.',
          confirmText: 'Add product', onConfirm: addIt });
        return;
      }
      addIt();
    });

    /* Products */
    on($('prod-search'), 'input', function (ev) {
      ui.prodSearch = ev.target.value; ui.prodPage = 1;
      var pos = ev.target.selectionStart;
      render();
      var input = $('prod-search');
      if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (e) {} }
    });
    all('[data-price-form]').forEach(function (form) {
      var input = form.elements.price;
      var saveBtn = form.querySelector('button[type="submit"]');
      var oldPrice = Number(form.getAttribute('data-old-price'));
      if (input && saveBtn) input.addEventListener('input', function () {
        saveBtn.disabled = Number(input.value) === oldPrice || !(Number(input.value) > 0);
      });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pid = form.getAttribute('data-price-form');
        var newPrice = parseFloat(input.value);
        confirmSheet({ title: 'Change price to ' + money(newPrice) + '?',
          body: 'Price changes from ' + money(oldPrice) + ' to ' +
            money(newPrice) + '.' +
            ((newPrice < 100 || newPrice >= 999999)
              ? ' That looks unusual — check it once.' : ''),
          confirmText: 'Change price',
          onConfirm: function () {
            callCore(function () { return Core.editPrice(state, pid, newPrice); },
              'Price changed to ' + money(newPrice) + '.');
          } });
      });
    });
    all('[data-toggle-vis]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var hiding = /Hide/.test(btn.textContent);
        var name = btn.getAttribute('data-prod-name') || 'this product';
        confirmSheet({
          title: hiding ? 'Hide from storefront?' : 'Show on storefront?',
          body: hiding
            ? '“' + name + '” will not be seen by customers until you show it again.'
            : '“' + name + '” will be visible to customers again.',
          confirmText: hiding ? 'Hide product' : 'Show product',
          onConfirm: function () {
            callCore(function () { return Core.toggleVisibility(state, btn.getAttribute('data-toggle-vis')); },
              hiding ? 'Product hidden from storefront.' : 'Product shown on storefront.');
          } });
      });
    });

    /* Tasks */
    on($('add-task'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addTask(state, { title: $('task-title').value.trim(), due: $('task-due').value || null });
      }, 'Task added.');
    });
    all('[data-task-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.taskFilter = btn.getAttribute('data-task-filter'); render(); });
    });
    all('[data-inbox-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.inboxFilter = btn.getAttribute('data-inbox-filter'); render(); });
    });
    all('[data-review-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.reviewFilter = btn.getAttribute('data-review-filter'); render(); });
    });
    all('[data-purchase-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.purchaseFilter = btn.getAttribute('data-purchase-filter'); render(); });
    });
    all('[data-create-order-for]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-create-order-for');
        go('orders', function () {
          ui.openCreateOrder = true; ui.orderFilter = 'all'; ui.createOrderCustomerId = cid;
        });
      });
    });
    all('[data-toggle-task]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () { return Core.toggleTask(state, btn.getAttribute('data-toggle-task')); }, 'Task updated.');
      });
    });


    /* Expansion modules */
    all('[data-intel-days]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.intelDays = Number(btn.getAttribute('data-intel-days')); render();
      });
    });
    all('[data-lead-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.leadFilter = btn.getAttribute('data-lead-filter'); render(); });
    });
    all('[data-lead-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var to = btn.getAttribute('data-lead-to');
        var opts = {};
        if (to === 'follow-up') {
          var d = new Date(state.today + 'T00:00:00Z');
          d.setUTCDate(d.getUTCDate() + 2);
          opts.nextFollowUpDate = d.toISOString().slice(0, 10);
        }
        callCore(function () {
          return Core.transitionLead(state, btn.getAttribute('data-lead-id'), to, opts);
        }, 'Lead moved to ' + label(to) + '.');
      });
    });
    all('select[id^="convert-"], select[id^="lost-"]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var wrap = sel.closest('.inline-form');
        var btn = wrap ? wrap.querySelector('button') : null;
        if (btn) { btn.disabled = !sel.value; btn.title = sel.value ? '' : 'Choose an option first'; }
      });
    });
    all('[data-lead-convert]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-lead-convert');
        var sel = $('convert-' + id);
        callCore(function () {
          return Core.transitionLead(state, id, 'converted', { customerId: sel ? sel.value : null });
        }, 'Lead converted and linked to the customer.');
      });
    });
    all('[data-lead-lost]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-lead-lost');
        var sel = $('lost-' + id);
        callCore(function () {
          return Core.transitionLead(state, id, 'lost', { lostReason: sel ? sel.value : '' });
        }, 'Lead marked lost with a reason.');
      });
    });
    on($('add-lead'), 'submit', function (ev) {
      ev.preventDefault();
      var result = null;
      var ok = callCore(function () {
        result = Core.addLead(state, {
          name: $('lead-name').value, phone: $('lead-phone').value,
          source: $('lead-source').value, message: $('lead-message').value
        });
        return result;
      }, 'Lead added.');
      if (ok && result && result.duplicateWarning && result.duplicateWarning.length) {
        toast('Lead added. Possible duplicate found — review it in the list; nothing was merged.', true);
      }
    });
    all('[data-post-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.postFilter = btn.getAttribute('data-post-filter'); render(); });
    });
    all('[data-post-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var to = btn.getAttribute('data-post-to');
        if (to === 'archived' && !window.confirm('Archive this content?')) return;
        var post = arr(state.contentPosts).filter(function (p) {
          return p.id === btn.getAttribute('data-post-id');
        })[0];
        var opts = { approvedBy: currentName() };
        if (to === 'scheduled' && post && !post.scheduledDate) {
          var d = new Date(state.today + 'T00:00:00Z');
          d.setUTCDate(d.getUTCDate() + 1);
          opts.scheduledDate = d.toISOString().slice(0, 10);
        }
        callCore(function () {
          return Core.transitionPost(state, btn.getAttribute('data-post-id'), to, opts);
        }, to === 'scheduled'
          ? 'Scheduled in the planner. Nothing was published.'
          : 'Content moved to ' + label(to) + '.');
      });
    });
    all('[data-post-manual]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.transitionPost(state, btn.getAttribute('data-post-manual'), 'published', { manual: true });
        }, 'Marked as published manually (posted outside this system).');
      });
    });
    on($('add-post'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addPost(state, {
          caption: $('post-caption').value, format: $('post-format').value,
          platform: $('post-platform').value,
          scheduledDate: $('post-date').value || null
        });
      }, 'Draft saved. It still needs review and approval before scheduling.');
    });
    all('[data-auto-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = arr(state.automations).filter(function (x) {
          return x.id === btn.getAttribute('data-auto-toggle');
        })[0];
        callCore(function () {
          return Core.toggleAutomation(state, btn.getAttribute('data-auto-toggle'), !(a && a.status === 'on'));
        }, 'Automation updated.');
      });
    });
    all('[data-auto-run]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.runAutomation(state, btn.getAttribute('data-auto-run'));
        }, 'Check logged against current records. Nothing was sent.');
      });
    });
    on($('messaging-pause'), 'click', function () {
      callCore(function () {
        return Core.setMessagingPaused(state, !state.messagingPaused);
      }, state.messagingPaused ? 'Customer messaging resumed.' : 'All customer messaging paused. Queued items cancelled.');
    });
    all('[data-review-publish]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.moderateReview(state, btn.getAttribute('data-review-publish'), 'publish');
        }, 'Review published.');
      });
    });
    all('[data-review-reject]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-review-reject');
        var input = $('reject-' + id);
        callCore(function () {
          return Core.moderateReview(state, id, 'reject', { reason: input ? input.value : '' });
        }, 'Review rejected with a recorded reason.');
      });
    });
    all('[data-review-respond]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-review-respond');
        var input = $('respond-' + id);
        callCore(function () {
          return Core.moderateReview(state, id, 'respond', { responseText: input ? input.value : '' });
        }, 'Public response saved.');
      });
    });
    on($('add-feedback'), 'submit', function (ev) {
      ev.preventDefault();
      var result = null;
      var ok = callCore(function () {
        result = Core.addFeedback(state, {
          customerId: $('fb-customer').value, score: Number($('fb-score').value),
          comment: $('fb-comment').value
        });
        return result;
      }, 'Feedback recorded.');
      if (ok && result && result.issue) {
        toast('Feedback recorded. A support issue was opened for follow-up.', true);
      }
    });
    on($('camp-segment'), 'change', function (ev) {
      ui.campaignSegment = ev.target.value; render();
    });
    on($('add-campaign'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.createCampaign(state, {
          name: $('camp-name').value, segmentKey: $('camp-segment').value,
          templateId: $('camp-template').value || null
        });
      }, 'Campaign draft created. Only customers with consent are included.');
    });
    all('[data-campaign-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var to = btn.getAttribute('data-campaign-to');
        var opts = { approvedBy: currentName() };
        if (to === 'scheduled') {
          var d = new Date(state.today + 'T00:00:00Z');
          d.setUTCDate(d.getUTCDate() + 1);
          opts.scheduledDate = d.toISOString().slice(0, 10);
        }
        callCore(function () {
          return Core.transitionCampaign(state, btn.getAttribute('data-campaign-id'), to, opts);
        }, to === 'logged'
          ? 'Would-send list logged. Nothing was sent.'
          : 'Campaign moved to ' + label(to) + '.');
      });
    });
    all('[data-issue-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.issueFilter = btn.getAttribute('data-issue-filter'); render(); });
    });
    all('[data-issue-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.transitionIssue(state, btn.getAttribute('data-issue-id'),
            btn.getAttribute('data-issue-to'));
        }, 'Issue updated.');
      });
    });
    all('[data-issue-resolve]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-issue-resolve');
        var input = $('resolve-' + id);
        callCore(function () {
          return Core.transitionIssue(state, id, 'resolved',
            { resolutionNote: input ? input.value : '' });
        }, 'Issue resolved with a note.');
      });
    });
    on($('add-issue'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addIssue(state, {
          title: $('issue-title').value,
          customerId: $('issue-customer').value || null,
          category: $('issue-category').value
        });
      }, 'Issue created.');
    });
    all('[data-segment-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-segment-filter');
        ui.segmentFilter = ui.segmentFilter === key ? 'all' : key;
        render();
      });
    });
    on($('add-note'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addCustomerNote(state, ui.selectedCustomer, $('note-text').value, 'Store team');
      }, 'Note added to the customer timeline.');
    });
    all('[data-consent-optout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.optOutCustomer(state, btn.getAttribute('data-consent-optout'));
        }, 'Opt-out recorded. Queued items for this customer were cancelled.');
      });
    });
    all('[data-consent-give]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.recordConsent(state, btn.getAttribute('data-consent-give'),
            { marketing: true, source: 'Recorded in admin' });
        }, 'Marketing consent recorded with source and date.');
      });
    });


    /* Departments */
    all('[data-consent-whatsapp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        callCore(function () {
          return Core.recordConsent(state, btn.getAttribute('data-consent-whatsapp'),
            { whatsapp: true, source: 'Recorded in admin' });
        }, 'WhatsApp consent recorded with source and date.');
      });
    });
    all('[data-preview-role]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var role = btn.getAttribute('data-preview-role') || null;
        ui.previewRole = role;
        if (role) {
          var allowed = Core.modulesForRole(role);
          if (allowed.indexOf(ui.module) === -1) ui.module = 'action';
          toast('Previewing as ' + label(role) + ' (read-only preview).');
        } else {
          toast('Role preview off.');
        }
        closeDrawer(false);
        render();
      });
    });
    all('[data-ship-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.shipTab = btn.getAttribute('data-ship-tab'); render(); });
    });
    all('[data-shipment-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = btn.getAttribute('data-shipment-action');
        callCore(function () {
          return Core.transitionShipment(state, btn.getAttribute('data-shipment-id'), action);
        }, 'Shipment updated: ' + label(action) + '.');
      });
    });
    all('[data-dispatch-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var courier = form.elements.courier.value.trim();
        var awb = form.elements.awb.value.trim();
        var dispatchIt = function () {
          callCore(function () {
            return Core.transitionShipment(state, form.getAttribute('data-dispatch-form'), 'dispatch',
              { courier: courier, awb: awb });
          }, 'Marked dispatched.');
        };
        if (!courier || !awb) {
          confirmSheet({ title: 'Dispatch without ' +
              (!courier && !awb ? 'courier name and AWB' : !courier ? 'courier name' : 'AWB') + '?',
            body: 'Tracking will be hard later without it.',
            confirmText: 'Dispatch anyway', onConfirm: dispatchIt });
          return;
        }
        dispatchIt();
      });
    });
    all('[data-ndr-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        callCore(function () {
          return Core.transitionShipment(state, form.getAttribute('data-ndr-form'), 'mark_ndr',
            { reason: form.elements.reason.value });
        }, 'Delivery failed recorded. Call the customer, then choose reattempt or send back.');
      });
    });
    all('[data-site-page-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-site-page-to') === 'archived' &&
            !window.confirm('Archive this page? It will leave the active list.')) return;
        callCore(function () {
          return Core.transitionSitePage(state, btn.getAttribute('data-site-page-id'),
            btn.getAttribute('data-site-page-to'), { actorRole: currentUser ? currentUser.role : 'viewer' });
        }, 'Site page updated. Publishing is not connected.');
      });
    });
    all('[data-site-banner-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-site-banner-to') === 'archived' &&
            !window.confirm('Archive this banner?')) return;
        callCore(function () {
          return Core.transitionSiteBanner(state, btn.getAttribute('data-site-banner-id'),
            btn.getAttribute('data-site-banner-to'));
        }, 'Banner updated. Publishing is not connected.');
      });
    });
    on($('add-vendor'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.addVendor(state, { name: $('vendor-name').value,
          city: $('vendor-city').value, paymentTerms: $('vendor-terms').value });
      }, 'Supplier added.');
    });
    function fillPoSizes() {
      var sel = $('po-product'), sizeSel = $('po-size');
      if (!sel || !sizeSel) return;
      var product = productById(sel.value);
      var sizes = productSizes(product);
      sizeSel.innerHTML = sizes.length
        ? sizes.map(function (sz) { return '<option value="' + esc(sz) + '">' + esc(sz) + '</option>'; }).join('')
        : '<option value="">No sizes listed</option>';
    }
    on($('po-product'), 'change', fillPoSizes);
    fillPoSizes();
    on($('create-po'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.createPurchaseOrder(state, {
          vendorId: $('po-vendor').value,
          expectedDate: $('po-expected').value || null,
          lines: [{ productId: $('po-product').value, size: $('po-size').value,
            qty: Number($('po-qty').value), unitCost: Number($('po-cost').value) }]
        });
      }, 'Draft purchase order created.');
    });
    all('[data-po-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-po-to') === 'cancelled' &&
            !window.confirm('Cancel purchase order ' + btn.getAttribute('data-po-id') + '?')) return;
        callCore(function () {
          return Core.transitionPurchaseOrder(state, btn.getAttribute('data-po-id'),
            btn.getAttribute('data-po-to'));
        }, 'Purchase order updated.');
      });
    });
    all('[data-receive-form]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        callCore(function () {
          return Core.receivePurchase(state, form.getAttribute('data-receive-form'), [{
            productId: form.elements.productId.value, size: form.elements.size.value,
            qty: Number(form.elements.qty.value),
            rejectedQty: Number(form.elements.rejectedQty.value || 0)
          }]);
        }, 'Stock received and added.');
      });
    });
    all('[data-po-pay]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        callCore(function () {
          return Core.recordPurchasePayment(state, form.getAttribute('data-po-pay'),
            Number(form.elements.amount.value));
        }, 'Supplier payment recorded.');
      });
    });
    on($('change-password'), 'submit', function (ev) {
      ev.preventDefault();
      api('/api/auth/change-password', { method: 'POST', auth: true, body: {
        currentPassword: $('cur-password').value, newPassword: $('new-password').value } })
        .then(function (res) {
          if (res.data && res.data.ok) { toast('Password changed. Other sessions were signed out.'); render(); }
          else toast(serverError(res, 'Password could not be changed.'), true);
        }).catch(function () { toast('Could not connect to the server.', true); });
    });
    on($('load-logins'), 'click', function () {
      api('/api/auth/users', { auth: true }).then(function (res) {
        var box = $('login-accounts'); if (!box) return;
        if (!(res.data && res.data.ok)) { box.innerHTML = emptyBox(serverError(res, 'Login accounts could not be loaded.')); return; }
        box.innerHTML = '<div class="row-list">' + res.data.users.map(function (u) {
          return '<article class="row-card"><div class="row-head"><div><span class="row-title">' + esc(u.name) + '</span> ' +
            badge(label(u.role)) + (u.disabled ? ' ' + badge('Disabled', 'bad') : '') +
            '<div class="muted small">' + esc(u.email) + (u.last_login_at ? ' · last sign-in ' + fmtDate(u.last_login_at) : '') + '</div></div>' +
            '<div class="actions flush">' +
            (u.disabled
              ? '<button type="button" class="btn btn-sm btn-ghost" data-login-manage="enable" data-login-id="' + esc(u.id) + '">Enable</button>'
              : '<button type="button" class="btn btn-sm btn-danger" data-login-manage="disable" data-login-id="' + esc(u.id) + '">Disable</button>') +
            '<button type="button" class="btn btn-sm btn-ghost" data-login-manage="revoke-sessions" data-login-id="' + esc(u.id) + '">Sign out everywhere</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-login-manage="reset-password" data-login-id="' + esc(u.id) + '">Reset password</button>' +
            '</div></div></article>';
        }).join('') + '</div>';
        Array.prototype.slice.call(box.querySelectorAll('[data-login-manage]')).forEach(function (btn) {
          btn.addEventListener('click', function () {
            var action = btn.getAttribute('data-login-manage');
            var body = { id: btn.getAttribute('data-login-id'), action: action };
            if (action === 'reset-password') {
              var pw = window.prompt('New password for this login (at least 10 characters). Share it directly — no email is sent.');
              if (!pw) return; body.newPassword = pw;
            } else if (!window.confirm('Apply "' + label(action) + '" to this login account?')) return;
            api('/api/auth/users/manage', { method: 'POST', auth: true, body: body }).then(function (r2) {
              if (r2.data && r2.data.ok) { toast('Login account updated.'); $('load-logins').click(); }
              else toast(serverError(r2, 'Login account could not be updated.'), true);
            }).catch(function () { toast('Could not connect to the server.', true); });
          });
        });
      }).catch(function () { toast('Could not connect to the server.', true); });
    });
    on($('create-login'), 'submit', function (ev) {
      ev.preventDefault();
      var name = $('new-login-name').value.trim();
      var email = $('new-login-email').value.trim();
      var password = $('new-login-password').value;
      var role = $('new-login-role').value;
      if (!name || !email) { toast('Please enter a name and email for the login.', true); return; }
      if (password.length < 10) { toast('Password must be at least 10 characters.', true); return; }
      var btn = ev.target.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      api('/api/auth/users', { method: 'POST', auth: true,
        body: { name: name, email: email, password: password, role: role } })
        .then(function (res) {
          if (btn) btn.disabled = false;
          if (res.status === 401) { handleUnauthorized(); return; }
          if (res.data && res.data.ok) {
            toast('Login created for ' + name + ' (' + label(role) + '). Share the password with them directly — no email was sent.');
            render();
          } else {
            toast(serverError(res, 'The login could not be created.'), true);
          }
        })
        .catch(function () {
          if (btn) btn.disabled = false;
          toast('Could not connect to the server. The login was not created.', true);
        });
    });
    on($('invite-staff'), 'submit', function (ev) {
      ev.preventDefault();
      callCore(function () {
        return Core.inviteStaff(state, { name: $('staff-name').value,
          email: $('staff-email').value, roleKey: $('staff-role').value });
      }, 'Invite record created. No invite email was sent.');
    });
    all('[data-staff-role]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        if (!window.confirm('Change this person’s role to ' + label(sel.value) +
          '? What they can see and do will change.')) { render(); return; }
        if (!callCore(function () {
          return Core.changeStaffRole(state, sel.getAttribute('data-staff-role'), sel.value);
        }, 'Role changed to ' + label(sel.value) + '.')) render();
      });
    });
    all('[data-staff-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var status = btn.getAttribute('data-staff-status');
        if (status === 'deactivated' &&
            !window.confirm('Deactivate this staff member? Their history is kept.')) return;
        callCore(function () {
          return Core.setStaffStatus(state, btn.getAttribute('data-staff-id'), status);
        }, 'Staff member ' + status + '.');
      });
    });
    on($('audit-filters'), 'submit', function (ev) {
      ev.preventDefault();
      ui.auditArea = $('audit-area').value;
      ui.auditActor = $('audit-actor').value;
      ui.auditQ = $('audit-q').value;
      ui.auditPage = 1;
      render();
    });
    all('[data-record-refund]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var payId = btn.getAttribute('data-record-refund');
        var pay = arr(state.payments).filter(function (p) { return p.id === payId; })[0];
        var cust = pay ? customerById(pay.customerId) : null;
        confirmSheet({
          title: 'Refund sent',
          body: 'Refund to pay: ' + money(pay ? pay.amount : 0) +
            (cust ? ' to ' + cust.name : '') +
            (pay && pay.orderId ? ' (' + pay.orderId + ')' : '') +
            '. Record only after the money has actually been sent.',
          fields: [
            { name: 'method', label: 'Sent by', type: 'select',
              options: [['UPI', 'UPI'], ['Bank transfer', 'Bank transfer'], ['Cash', 'Cash'], ['Other', 'Other']] },
            { name: 'ref', label: 'Reference (optional)', type: 'text', value: '' }
          ],
          confirmText: 'Record refund sent',
          onConfirm: function (data) {
            callCore(function () {
              return Core.recordRefund(state, payId,
                { method: data.method, ref: String(data.ref || '').trim() });
            }, 'Refund of ' + money(pay ? pay.amount : 0) + ' recorded as sent.');
          }
        });
      });
    });
    all('[data-export]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!currentUser || currentUser.role !== 'owner' || ui.previewRole) {
          toast('Export is restricted to the Owner role.', true); return;
        }
        var kind = btn.getAttribute('data-export');
        var content = kind === 'json' ? Core.exportJson(state, { roleKey: currentUser.role }) : Core.exportCsv(state, kind, { roleKey: currentUser.role });
        if (content == null) { toast('Export kind not available.', true); return; }
        var blob = new Blob([content], { type: kind === 'json' ? 'application/json' : 'text/csv' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'vaanijyam-' + kind + '-' + state.today + (kind === 'json' ? '.json' : '.csv');
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        Core.recordExport(state, kind);
        save();
        toast('Export file generated — save it somewhere safe.');
        render();
      });
    });
    on($('import-file'), 'change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var result = Core.validateImport(String(reader.result || ''));
        ui.importPreview = result;
        ui.importState = result.ok ? result.state : null;
        render();
      };
      reader.onerror = function () { toast('That file could not be read.', true); };
      reader.readAsText(file);
    });
    on($('import-cancel'), 'click', function () {
      ui.importPreview = null; ui.importState = null; render();
    });
    on($('import-confirm'), 'click', function () {
      if (!ui.importState) return;
      if (!currentUser || currentUser.role !== 'owner' || ui.previewRole) { toast('Restore/import is restricted to the Owner role.', true); return; }
      if (syncDirty) { toast('Wait for current changes to finish syncing before importing.', true); return; }
      if (!window.confirm('Replace current workspace data with the imported file?')) return;
      state = ui.importState;
      ui.importPreview = null; ui.importState = null;
      Core.recordRestore(state);
      save();
      toast(IS_REVIEW_BUILD ? 'Workspace restored in this preview only.' : 'Workspace restored from the imported file. Syncing to server…');
      render();
    });

    /* Settings via core mutator: validation + audit entry */
    on($('settings-form'), 'submit', function (ev) {
      ev.preventDefault();
      var rawDays = $('set-exchange').value.trim();
      callCore(function () {
        return Core.updateSettings(state, {
          whatsapp: $('set-whatsapp').value,
          address: $('set-address').value,
          hours: $('set-hours').value,
          exchangeDays: rawDays === '' ? NaN : Number(rawDays),
          email: $('set-email').value
        });
      }, 'Settings saved.');
    });
  }

  /* ---------- global search (Ctrl+K): every module + record type ---------- */
  var SEARCH_GROUPS = [
    ['modules', 'Modules'], ['orders', 'Orders'], ['shipments', 'Shipments'],
    ['leads', 'Leads'], ['customers', 'Customers'], ['products', 'Products'],
    ['returns', 'Returns'], ['credits', 'Store credits'], ['issues', 'Support issues'],
    ['reviews', 'Reviews'], ['posts', 'Content posts'], ['sitePages', 'Site pages & banners'],
    ['vendors', 'Vendors'], ['purchaseOrders', 'Purchase orders'], ['staff', 'Staff'],
    ['automations', 'Automations'], ['templates', 'Message templates'], ['tasks', 'Tasks'],
    ['campaigns', 'Campaigns'], ['chats', 'Chats'], ['feedback', 'Feedback'],
    ['payments', 'Payments'], ['expenses', 'Expenses'], ['audit', 'Audit entries']
  ];
  function searchRowText(group, r) {
    var cust, prod;
    switch (group) {
      case 'modules': return [r.label, r.group];
      case 'orders':
        cust = customerById(r.customerId);
        return [r.id + ' · ' + (cust ? cust.name : ''), money(r.total)];
      case 'shipments': return [(r.awb || r.id) + ' · ' + r.orderId, label(r.status)];
      case 'leads': return [r.name + ' · ' + r.id, label(r.status)];
      case 'customers': return [r.name, r.city || ''];
      case 'products': return [r.name + (r.visible === false ? ' (hidden)' : ''), money(r.price)];
      case 'returns': return [r.id + ' · ' + r.orderId, label(r.status)];
      case 'credits': return [r.id, money(r.amount)];
      case 'issues': return [r.title, label(r.status)];
      case 'reviews':
        prod = productById(r.productId);
        return [(prod ? prod.name : r.id) + ' · ' + (r.rating || '—') + '/5', label(r.status)];
      case 'posts': return [r.caption, label(r.platform) + ' · ' + label(r.status)];
      case 'sitePages': return [r.title || r.text, label(r.status)];
      case 'vendors': return [r.name, r.city || ''];
      case 'purchaseOrders': return [r.id, label(r.status)];
      case 'staff': return [r.name, label(r.roleKey)];
      case 'automations': return [r.name, label(r.status)];
      case 'templates': return [r.name, label(r.category)];
      case 'tasks': return [r.title, r.done ? 'Done' : 'Open'];
      case 'campaigns': return [r.name, label(r.status)];
      case 'chats': return [r.id + ' · ' + label(r.channel), (r.unread || 0) + ' unread'];
      case 'feedback': return [r.id, (r.score || '—') + '/5'];
      case 'payments': return [r.id + ' · ' + r.orderId, money(r.amount)];
      case 'expenses': return [r.label, money(r.amount)];
      case 'audit': return [label(r.action) + ' · ' + (r.ref || ''), r.actor || ''];
      default: return [r.id || '', ''];
    }
  }
  function openSearchResult(group, id) {
    var record = null;
    var lists = { orders: state.orders, shipments: state.shipments, leads: state.leads,
      customers: state.customers, products: state.products, returns: state.returns,
      credits: state.credits, issues: state.issues, reviews: state.reviews,
      posts: state.contentPosts, vendors: state.vendors, purchaseOrders: state.purchaseOrders,
      staff: state.staff, automations: state.automations, templates: state.messageTemplates,
      tasks: state.tasks };
    if (group === 'sitePages') {
      record = arr(state.sitePages).concat(arr(state.siteBanners))
        .filter(function (r) { return r.id === id; })[0];
    } else if (lists[group]) {
      record = arr(lists[group]).filter(function (r) { return r.id === id; })[0];
    }
    if (group === 'modules') { go(id); return; }
    if (group === 'campaigns') { ui.highlightId = id; go('outreach'); return; }
    if (group === 'chats') { ui.selectedChat = id; ui.inboxShowPane = true; ui.highlightSelector = '#chat-pane'; go('inbox'); return; }
    if (group === 'feedback') { ui.highlightId = id; go('reviews'); return; }
    if (group === 'payments' || group === 'expenses') { ui.highlightId = id; go('finance'); return; }
    if (group === 'audit') { ui.auditQ = id; go('auditlog'); return; }
    if (!record) return;
    ui.highlightId = record.id;
    if (group === 'orders') { ui.expandedOrder = record.id; ui.orderFilter = 'all'; go('orders'); }
    else if (group === 'shipments') {
      ui.shipTab = record.status === 'ndr' ? 'ndr'
        : record.status.indexOf('rto') === 0 ? 'rto'
        : record.status === 'packed' ? 'packed'
        : record.status === 'to-pack' ? 'to-pack' : 'shipped';
      go('shipping');
    }
    else if (group === 'leads') { ui.leadFilter = 'all'; jumpToRecordPage('leads', arr(state.leads), record.id, 10); go('leads'); }
    else if (group === 'customers') { ui.selectedCustomer = record.id; ui.highlightSelector = '#customer-360'; go('customers'); }
    else if (group === 'products') { ui.prodSearch = record.name; ui.prodPage = 1; go('products'); }
    else if (group === 'returns' || group === 'credits') { ui.returnFilter = 'all'; go('returns'); }
    else if (group === 'issues') { ui.issueFilter = 'all'; jumpToRecordPage('support', arr(state.issues), record.id, 10); go('support'); }
    else if (group === 'reviews') { ui.reviewFilter = 'all'; jumpToRecordPage('reviews',
      arr(state.reviews).filter(function (r) { return r.status === 'published' || r.status === 'responded'; }), record.id, 10); go('reviews'); }
    else if (group === 'posts') { ui.postFilter = 'all'; jumpToRecordPage('socials', arr(state.contentPosts), record.id, 10); go('socials'); }
    else if (group === 'sitePages') go('sitecontent');
    else if (group === 'vendors' || group === 'purchaseOrders') { ui.purchaseFilter = 'all'; go('purchases'); }
    else if (group === 'staff') go('staff');
    else if (group === 'automations' || group === 'templates') {
      jumpToRecordPage('automations', arr(state.automations), record.id, 8); go('automations');
    }
    else if (group === 'tasks') { ui.taskFilter = 'all'; go('tasks'); }
  }
  function renderSearchInto(box, q) {
    if (!box || !state) return;
    q = String(q || '').trim();
    var res = null;
    try { res = Core.searchAll(state, q, { roleKey: ui.previewRole || (currentUser && currentUser.role) }); } catch (e) { res = null; }
    if (!res) { box.hidden = true; box.innerHTML = ''; return; }
    var html = '';
    var groups = SEARCH_GROUPS.slice();
    if (q) {
      // Exact record-id matches first; module jumps after records when
      // the query looks like a record (contains a digit).
      var qUp = q.toUpperCase();
      groups.sort(function (a, b) {
        function rank(g) {
          var list = arr(res[g[0]]);
          var exact = list.some(function (r) {
            return String(g[0] === 'modules' ? r.key : r.id).toUpperCase() === qUp ||
              String(r.label || '').toLowerCase() === q.toLowerCase();
          });
          if (exact) return 0;
          if (g[0] === 'modules' && /\d/.test(q)) return 2;
          return 1;
        }
        return rank(a) - rank(b);
      });
    }
    groups.forEach(function (g) {
      var list = arr(res[g[0]]).slice();
      if (!q && g[0] !== 'modules') return;
      if (!list.length) return;
      if (q) {
        var qUp2 = q.toUpperCase();
        list.sort(function (a, b) {
          var ea = String(a.id || a.key || '').toUpperCase() === qUp2 ? 0 : 1;
          var eb = String(b.id || b.key || '').toUpperCase() === qUp2 ? 0 : 1;
          return ea - eb;
        });
      }
      var limit = !q && g[0] === 'modules' ? list.length : 6;
      html += '<h4>' + esc(g[1]) + '</h4>' + list.slice(0, limit).map(function (r) {
        var text = searchRowText(g[0], r);
        var id = g[0] === 'modules' ? r.key : r.id;
        return '<button type="button" data-search-group="' + g[0] + '" data-search-id="' + esc(id) +
          '"><span>' + esc(text[0]) + demoBadge(r) + '</span><span>' + esc(text[1]) + '</span></button>';
      }).join('') + '<p class="search-more">Showing ' + Math.min(limit, list.length) +
        ' of ' + list.length + ' matching ' + esc(g[1].toLowerCase()) + '</p>';
    });
    if (!q) html = '<h4>Jump to a module</h4>' + html.replace('<h4>Modules</h4>', '');
    box.innerHTML = html || '<p class="muted search-more">No records match “' + esc(q) +
      '”. Try Orders, Customers, Shipping or Purchases.</p>';
    box.hidden = false;
    Array.prototype.forEach.call(box.querySelectorAll('[data-search-group]'), function (btn) {
      btn.addEventListener('click', function () {
        box.hidden = true;
        var drawerBox = $('drawer-search-results');
        if (drawerBox) drawerBox.hidden = true;
        openSearchResult(btn.getAttribute('data-search-group'), btn.getAttribute('data-search-id'));
      });
    });
  }
  function renderSearch(q) { renderSearchInto($('search-results'), q); }
  function searchKeydown(ev, box) {
    if (!box || box.hidden) return;
    var buttons = Array.prototype.slice.call(box.querySelectorAll('button'));
    if (!buttons.length) return;
    var idx = buttons.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      buttons[Math.min(buttons.length - 1, idx + 1)].focus();
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (idx <= 0) { var input = $('global-search'); if (input) input.focus(); }
      else buttons[idx - 1].focus();
    } else if (ev.key === 'Enter' && idx >= 0) {
      ev.preventDefault();
      buttons[idx].click();
    }
  }

  /* ---------- shell wiring + boot ---------- */
  var UI_KEY = 'vaanijyam_admin_os_ui';
  function isDrawerMode() { return window.matchMedia('(max-width: 899px)').matches; }
  function syncSidebarInert() {
    /* Phone rail is always visible (sidebar OS), so the sidebar is never
       inert/hidden; only the overlay drawer state changes its width. */
    var sidebar = $('sidebar');
    sidebar.removeAttribute('inert');
    sidebar.removeAttribute('aria-hidden');
  }
  function readUiPrefs() {
    try { return JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeUiPrefs(patch) {
    var prefs = readUiPrefs();
    Object.keys(patch).forEach(function (k) { prefs[k] = patch[k]; });
    try { localStorage.setItem(UI_KEY, JSON.stringify(prefs)); } catch (e) {}
    return prefs;
  }
  /* View toggle, both ways: desktop = laptop layout on phone (viewport
     width=1280, layout stays width-driven, no UA sniffing); mobile =
     phone layout on laptop (430px app frame + rail); auto = width rules. */
  function applyViewMode(mode, save) {
    mode = 'auto'; /* Auto/Desktop toggle removed (founder fix round) */
    document.body.classList.toggle('view-desktop', mode === 'desktop');
    document.body.classList.toggle('view-mobile', mode === 'mobile');
    var meta = document.querySelector('meta[name="viewport"]');
    if (meta) meta.setAttribute('content', mode === 'desktop'
      ? 'width=1280, initial-scale=1, viewport-fit=cover'
      : 'width=device-width, initial-scale=1, viewport-fit=cover');
    var btn = $('desktop-toggle');
    if (btn) {
      btn.textContent = (mode === 'desktop' ? 'Desktop' : mode === 'mobile' ? 'Mobile' : 'Auto');
      btn.setAttribute('aria-label', 'Layout view: ' + mode + '. Activate to switch view.');
    }
    if (save) writeUiPrefs({ viewMode: mode });
    return mode;
  }
  function openDrawer() {
    $('app').classList.add('drawer-open');
    var scrim = $('scrim');
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add('show'); });
    document.body.classList.add('scroll-lock');
    $('nav-toggle').setAttribute('aria-expanded', 'true');
    syncSidebarInert();
    $('nav-close').focus();
  }
  function closeDrawer(returnFocus) {
    if (!$('app').classList.contains('drawer-open')) { syncSidebarInert(); return; }
    $('app').classList.remove('drawer-open');
    var scrim = $('scrim');
    scrim.classList.remove('show');
    scrim.hidden = true;
    document.body.classList.remove('scroll-lock');
    $('nav-toggle').setAttribute('aria-expanded', 'false');
    syncSidebarInert();
    if (returnFocus) $('nav-toggle').focus();
  }
  function applyCollapse(collapsed) {
    $('app').classList.toggle('sidebar-collapsed', !!collapsed);
    $('collapse-toggle').setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    writeUiPrefs({ collapsed: !!collapsed });
  }
  /* showApp argument: signed-in user {name, email, role}. */
  function showApp(name) {
    ui.module = (name && name.role === 'owner') ? 'overview' : 'action';
    var user = name;
    $('signin').hidden = true;
    $('app').hidden = false;
    var who = user ? (String(user.name).toLowerCase() === String(label(user.role)).toLowerCase() ? user.name : user.name + ' · ' + label(user.role)) : '';
    $('who').textContent = who; var av = $('who-avatar'); if (av) av.textContent = user && user.name ? user.name.charAt(0).toUpperCase() : 'V';
    $('who').title = user && user.email ? user.email : '';
    $('who-side').textContent = who;
    $('who-side').title = user && user.email ? user.email : '';
    // Remove-sample-data lives in Data & Backup, not the drawer footer.
    var prefs = readUiPrefs();
    applyViewMode(prefs.viewMode || 'auto', false);
    applyCollapse(!!prefs.collapsed);
    syncSidebarInert();
    render();
    if (stateNotice) toast(stateNotice, true);
  }
  function boot() {
    $('nav').addEventListener('click', function (ev) {
      var grp = ev.target.closest ? ev.target.closest('[data-nav-group]') : null;
      if (grp) {
        ui.navClosed = ui.navClosed || { Grow: true, System: true };
        var g = grp.getAttribute('data-nav-group');
        ui.navClosed[g] = !ui.navClosed[g];
        renderNav();
        return;
      }
      var btn = ev.target.closest ? ev.target.closest('[data-nav]') : null;
      if (btn) {
        ui.orderFilter = 'all'; ui.returnFilter = 'all'; ui.leadFilter = 'all';
        ui.inboxFilter = 'all'; ui.taskFilter = 'all'; ui.purchaseFilter = 'all';
        ui.reviewFilter = 'all'; ui.issueFilter = 'open'; ui.shipTab = 'to-pack';
        ui.invLowOnly = false; ui.invConfirmOnly = false;
        go(btn.getAttribute('data-nav'));
      }
    });
    $('global-search').addEventListener('input', function (ev) { renderSearch(ev.target.value); });
    $('global-search').addEventListener('focus', function (ev) { renderSearch(ev.target.value); });
    $('global-search').addEventListener('keydown', function (ev) { searchKeydown(ev, $('search-results')); });
    $('search-results').addEventListener('keydown', function (ev) { searchKeydown(ev, $('search-results')); });
    var drawerSearch = $('drawer-search');
    if (drawerSearch) {
      drawerSearch.addEventListener('input', function (ev) {
        renderSearchInto($('drawer-search-results'), ev.target.value);
      });
      drawerSearch.addEventListener('focus', function (ev) {
        renderSearchInto($('drawer-search-results'), ev.target.value);
      });
    }
    var viewToggle = $('desktop-toggle');
    if (viewToggle) viewToggle.addEventListener('click', function () {
      var cur = readUiPrefs().viewMode || 'auto';
      var next = cur === 'auto' ? 'desktop' : cur === 'desktop' ? 'mobile' : 'auto';
      applyViewMode(next, true);
      closeDrawer(false);
    });
    $('nav-toggle').addEventListener('click', openDrawer);
    $('nav-close').addEventListener('click', function () { closeDrawer(true); });
    $('scrim').addEventListener('click', function () { closeDrawer(true); });
    $('collapse-toggle').addEventListener('click', function () {
      applyCollapse(!$('app').classList.contains('sidebar-collapsed'));
    });
    $('search-toggle').addEventListener('click', function () {
      var bar = document.querySelector('.topbar');
      var open = bar.classList.toggle('search-open');
      $('search-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) $('global-search').focus();
    });
    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === 'k') {
        ev.preventDefault();
        document.querySelector('.topbar').classList.add('search-open');
        $('global-search').focus();
        return;
      }
      if (ev.key === 'Escape') {
        if ($('app').classList.contains('drawer-open')) closeDrawer(true);
        $('search-results').hidden = true;
        document.querySelector('.topbar').classList.remove('search-open');
        return;
      }
      // Focus trap while the drawer is open.
      if (ev.key === 'Tab' && $('app').classList.contains('drawer-open')) {
        var focusables = Array.prototype.slice.call(
          $('sidebar').querySelectorAll('button, a[href]')).filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (!isDrawerMode()) closeDrawer(false);
      syncSidebarInert();
    });
    var drawerMq = window.matchMedia('(max-width: 899px)');
    var onDrawerMq = function () { closeDrawer(false); syncSidebarInert(); };
    if (drawerMq.addEventListener) drawerMq.addEventListener('change', onDrawerMq);
    else if (drawerMq.addListener) drawerMq.addListener(onDrawerMq);
    document.addEventListener('click', function (ev) {
      var box = $('search-results');
      if (!box.hidden && !ev.target.closest('.search-wrap')) box.hidden = true;
    });
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest || !ev.target.closest('#reset-demo')) return;
      if (!currentUser || currentUser.role !== 'owner') {
        toast('Reset is owner only.', true);
        return;
      }
      if (syncDirty) { toast('Wait for current changes to finish syncing before resetting data.', true); return; }
      var typed = window.prompt(IS_REVIEW_BUILD ? 'Reset to the starting data?\n\nNothing is connected; changes in this tab will be lost.\n\nType RESET to confirm.' : 'Remove the starting records on the server?\n\nReal records, settings and price edits are preserved. This cannot be undone.\n\nType RESET to confirm. Export first from Data & Backup if you want a copy.');
      if (typed !== 'RESET') return;
      var btn = $('reset-demo');
      btn.disabled = true;
      api('/api/admin/reset-demo', { method: 'POST', auth: true, body: { confirm: 'RESET' } })
        .then(function (res) {
          btn.disabled = false;
          if (res.status === 401) { handleUnauthorized(); return; }
          if (!(res.data && res.data.ok)) {
            toast(serverError(res, 'Records could not be reset.'), true);
            return;
          }
          stateNotice = null;
          ui.expandedOrder = null; ui.expandedInv = null; ui.selectedCustomer = null; ui.selectedChat = null;
          ui.orderFilter = 'all'; ui.invSearch = ''; ui.prodSearch = ''; ui.invLowOnly = false; ui.invConfirmOnly = false;
          ui.invPage = 1; ui.prodPage = 1; ui.returnFilter = 'all'; ui.inboxShowPane = false;
          ui.previewRole = null; ui.importPreview = null; ui.importState = null; ui.shipTab = 'to-pack';
          closeDrawer(false);
          reloadState().then(function (ok) {
            if (ok) toast(IS_REVIEW_BUILD ? 'Reset to the starting data.' : 'Starting records removed on the server. Real records preserved.');
          });
        })
        .catch(function () {
          btn.disabled = false;
          toast('Could not connect to the server. Records were not reset.', true);
        });
    });
    function doSignOut() {
      clearTimeout(syncTimer);
      syncDirty = false;
      state = null;
      clearSession();
      ui.previewRole = null;
      initAuth();
    }
    var bellBtn = $('bell-btn');
    if (bellBtn) bellBtn.addEventListener('click', function () { go('notifications'); });
    $('signout').addEventListener('click', function () {
      if (syncDirty && !window.confirm('Some changes have not been saved to the server yet. Sign out anyway?')) return;
      api('/api/auth/logout', { method: 'POST', auth: true })
        .then(doSignOut)
        .catch(doSignOut);
    });
    $('auth-signout').addEventListener('click', function () {
      api('/api/auth/logout', { method: 'POST', auth: true })
        .then(doSignOut)
        .catch(doSignOut);
    });
    $('auth-retry').addEventListener('click', function () {
      if (authToken && currentUser) enterWorkspace();
      else initAuth();
    });
    $('setup-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('setup-name').value.trim();
      var email = $('setup-email').value.trim();
      var password = $('setup-password').value;
      if (!name || !email) { setAuthMessage('Please enter your name and email.'); return; }
      if (password.length < 10) { setAuthMessage('Password must be at least 10 characters.'); return; }
      if (password !== $('setup-confirm').value) { setAuthMessage('Passwords do not match.'); return; }
      authSubmit('/api/auth/setup', { name: name, email: email, password: password },
        'The owner account could not be created.', ev.target.querySelector('button[type="submit"]'));
    });
    $('login-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = $('login-email').value.trim();
      var password = $('login-password').value;
      if (!email || !password) { setAuthMessage('Please enter your email and password.'); return; }
      authSubmit('/api/auth/login', { email: email, password: password },
        'Sign-in failed. Check your email and password.', ev.target.querySelector('button[type="submit"]'));
    });
    window.addEventListener('online', function () { if (syncDirty) pushState(); });

    if (!Core) {
      showAuth('error', 'Admin could not start. Please reload the page.');
      return;
    }
    /* Catalogue file only feeds catalogue counts; workspace state (including
       products) comes from the server, so a failure here must not block
       sign-in. */
    fetch('data/products.json')
      .then(function (r) { if (!r.ok) throw new Error('Catalogue fetch failed (' + r.status + ')'); return r.json(); })
      .then(function (data) {
        var list = Array.isArray(data) ? data : (data.products || []);
        if (list.length) catalogue = list;
      })
      .catch(function () { /* counts fall back to state.products */ });
    initAuth();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
