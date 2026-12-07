/* Vaanijyam One-Screen OS — Admin (Direction 2: Futuristic Admin)
   DEMO DATA ONLY. All orders, chats, stock counts and money figures below are
   pre-seeded demo data for showing how the OS works. Nothing here is live,
   and nothing here sends a message, a payment or a shipment.
   Catalogue: 47 products with prices verified 7 Dec 2026
   (~/workspace/vaanijyam-research/DATA_2026-12-07.md).
   DELETED from the catalogue and never used: Saakhi, Zaya, Gulnaar, Meera.
   Sizes: S–3XL on most styles; 7XL availability to be confirmed per style.
   Bedsheets are King 108×108 only, not apparel sizes. */
(function () {
  'use strict';

  var PRODUCTS = [
    // New Arrivals (13) — sizes S, M, L, XL, 2XL, 3XL
    { id: 'P01', name: 'Jhilmil', collection: 'New Arrivals', price: 1595, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P02', name: 'Mithas', collection: 'New Arrivals', price: 2295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P03', name: 'Kasturi', collection: 'New Arrivals', price: 1595, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P04', name: 'Akshata', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P05', name: 'Deep', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P06', name: 'Diya', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P07', name: 'Genda', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P08', name: 'Payal', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P09', name: 'Gulal', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P10', name: 'Phool', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P11', name: 'Shagun', collection: 'New Arrivals', price: 1895, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P12', name: 'Utsav', collection: 'New Arrivals', price: 1295, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P13', name: 'Palash', collection: 'New Arrivals', price: 1595, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    // Rangeelo Lehariya (16) — category starts at M
    { id: 'P14', name: 'Kusum', collection: 'Rangeelo Lehariya', price: 1195, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P15', name: 'Rangrani', collection: 'Rangeelo Lehariya', price: 1895, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P16', name: 'Bahaar', collection: 'Rangeelo Lehariya', price: 1895, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P17', name: 'Basanti', collection: 'Rangeelo Lehariya', price: 1195, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P18', name: 'Jhalak', collection: 'Rangeelo Lehariya', price: 1395, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P19', name: 'Kesariya', collection: 'Rangeelo Lehariya', price: 1195, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P20', name: 'Megh', collection: 'Rangeelo Lehariya', price: 1395, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P21', name: 'Panchrang', collection: 'Rangeelo Lehariya', price: 1895, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P22', name: 'Ritu', collection: 'Rangeelo Lehariya', price: 1895, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P23', name: 'Sindoori', collection: 'Rangeelo Lehariya', price: 1895, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P24', name: 'Vanshika', collection: 'Rangeelo Lehariya', price: 1495, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P25', name: 'Jamuni', collection: 'Rangeelo Lehariya', price: 1395, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P26', name: 'Hansa Co-ords', collection: 'Rangeelo Lehariya', price: 1295, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P27', name: 'Gulabo', collection: 'Rangeelo Lehariya', price: 2295, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P28', name: 'Baisa', collection: 'Rangeelo Lehariya', price: 2195, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    { id: 'P29', name: 'Ambar', collection: 'Rangeelo Lehariya', price: 1195, kind: 'apparel', sizes: ['M','L','XL','2XL','3XL'] },
    // Dresses (6)
    { id: 'P30', name: 'Peachy Dress', collection: 'Dresses', price: 750, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P31', name: 'Valencia Dress', collection: 'Dresses', price: 795, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P32', name: 'Sunkiss Dress', collection: 'Dresses', price: 795, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P33', name: 'Roselle', collection: 'Dresses', price: 795, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P34', name: 'Poppy Dress', collection: 'Dresses', price: 795, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    { id: 'P35', name: 'Aqua Dress', collection: 'Dresses', price: 795, kind: 'apparel', sizes: ['S','M','L','XL','2XL','3XL'] },
    // Bedsheets (12) — King 108×108 only (verified), never apparel sizes
    { id: 'P36', name: 'Maharaja', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P37', name: 'Green Grace', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P38', name: 'Khajur', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P39', name: 'Flora Teal', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P40', name: 'Flora Blue', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P41', name: 'Flora Pink', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P42', name: 'Darbar', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P43', name: 'Karigari', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P44', name: 'Saaz', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P45', name: 'Inayat', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P46', name: 'Kalakriti', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] },
    { id: 'P47', name: 'Abeer', collection: 'Bedsheets', price: 995, kind: 'bedsheet', sizes: ['King'] }
  ];

  // Demo stock: deterministic per product/size, 0–8 units.
  // Forced values keep the demo consistent: every seeded order is for a
  // size that is in stock, and a few sizes are at 0 to show the guard.
  function buildStock() {
    var stock = {};
    PRODUCTS.forEach(function (p, pi) {
      stock[p.id] = {};
      p.sizes.forEach(function (s, si) {
        stock[p.id][s] = (pi * 7 + si * 3 + 2) % 9; // 0–8
      });
    });
    var set = function (pid, size, qty) { stock[pid][size] = qty; };
    set('P21', 'L', 4);    // Panchrang L — VJ-1041
    set('P13', 'XL', 4);   // Palash XL — VJ-1042
    set('P13', '2XL', 0);  // Palash 2XL — out of stock (guard demo)
    set('P36', 'King', 6); // Maharaja King — VJ-1043 (x2)
    set('P23', '2XL', 3);  // Sindoori 2XL — VJ-1044
    set('P23', '3XL', 0);  // Sindoori 3XL — out of stock
    set('P03', '2XL', 3);  // Kasturi 2XL — Farah exchange target
    set('P03', '3XL', 2);  // Kasturi 3XL — Farah's original size
    set('P27', 'M', 5);    // Gulabo M — VJ-1046
    set('P01', 'M', 4);    // Jhilmil M — VJ-1047
    set('P02', '3XL', 0);  // Mithas 3XL — out of stock
    return stock;
  }

  // 7 demo orders. Status flow: New → Confirmed → Packed → Shipped → Delivered.
  // COD orders carry a collectable amount and need a verification step
  // before they can be confirmed. Prepaid orders confirm directly.
  var ORDERS = [
    { code: 'VJ-1041', customer: 'Ananya', city: 'Delhi', phone: '+91 98XXX X2104',
      productId: 'P21', product: 'Panchrang', size: 'L', qty: 1, total: 1895,
      payment: 'Prepaid', channel: 'Website', status: 'New', codVerified: null,
      created: '7 Dec 2026, 09:12', note: 'Prepaid via Razorpay. Confirm after stock check.' },
    { code: 'VJ-1042', customer: 'Priya', city: 'Jaipur', phone: '+91 74XXX X7067',
      productId: 'P13', product: 'Palash', size: 'XL', qty: 1, total: 1595,
      payment: 'COD', channel: 'WhatsApp', status: 'New', codVerified: false,
      created: '7 Dec 2026, 10:05', note: 'COD — verify by call before confirming. Collect ₹1,595 on delivery.' },
    { code: 'VJ-1043', customer: 'Kavita', city: 'Mumbai', phone: '+91 98XXX X4410',
      productId: 'P36', product: 'Maharaja', size: 'King', qty: 2, total: 1990,
      payment: 'COD', channel: 'Website', status: 'Confirmed', codVerified: true,
      created: '7 Dec 2026, 08:40', note: 'COD verified. Pack today — 2 × King bedsheet.' },
    { code: 'VJ-1044', customer: 'Ritu', city: 'Jaipur', phone: '+91 99XXX X8821',
      productId: 'P23', product: 'Sindoori', size: '2XL', qty: 1, total: 1895,
      payment: 'Prepaid', channel: 'Instagram', status: 'Packed', codVerified: null,
      created: '7 Dec 2026, 08:15', note: 'Prepaid. Packed — ship today.' },
    { code: 'VJ-1045', customer: 'Farah', city: 'Surat', phone: '+91 97XXX X3308',
      productId: 'P03', product: 'Kasturi', size: '3XL', qty: 1, total: 1595,
      payment: 'COD', channel: 'WhatsApp', status: 'Exchange requested', codVerified: true,
      created: '7 Dec 2026, 11:20', exchangeTo: '2XL', exchangeReason: 'Size exchange — 3XL to 2XL',
      note: 'First exchange — free per policy. Replacement size 2XL must be in stock before approval.' },
    { code: 'VJ-1046', customer: 'Nisha', city: 'Udaipur', phone: '+91 94XXX X1190',
      productId: 'P27', product: 'Gulabo', size: 'M', qty: 1, total: 2295,
      payment: 'Prepaid', channel: 'Website', status: 'Delivered', codVerified: null,
      created: '6 Dec 2026, 16:40', note: 'Delivered 7 Dec 2026. Prepaid received.' },
    { code: 'VJ-1047', customer: 'Sana', city: 'Jaipur', phone: '+91 98XXX X5523',
      productId: 'P01', product: 'Jhilmil', size: 'M', qty: 1, total: 1595,
      payment: 'COD', channel: 'WhatsApp', status: 'Shipped', codVerified: true,
      created: '7 Dec 2026, 07:50', note: 'Shipped. Collect ₹1,595 on delivery.' }
  ];

  // Demo inbox. Threads link to orders. Opening a thread does NOT mark it
  // read — sending a reply does.
  var CHATS = [
    { id: 'C1', channel: 'WhatsApp', customer: 'Priya', orderCode: 'VJ-1042', unread: true,
      last: '7 Dec 2026, 10:02',
      messages: [
        { from: 'customer', text: 'Is COD available for the Palash set?', time: '09:58' },
        { from: 'customer', text: 'I need size XL. Delivery in Jaipur?', time: '10:02' }
      ] },
    { id: 'C2', channel: 'Instagram', customer: 'Ananya', orderCode: 'VJ-1041', unread: true,
      last: '7 Dec 2026, 09:20', igWindowHoursLeft: 18,
      messages: [
        { from: 'customer', text: 'Is the Panchrang set available in size L?', time: '09:20' }
      ] },
    { id: 'C3', channel: 'WhatsApp', customer: 'Kavita', orderCode: 'VJ-1043', unread: false,
      last: '7 Dec 2026, 08:55',
      messages: [
        { from: 'customer', text: 'Mumbai delivery — in how many days?', time: '08:47' },
        { from: 'owner', text: 'Your order is confirmed. We will share tracking details once it ships.', time: '08:55' }
      ] },
    { id: 'C4', channel: 'WhatsApp', customer: 'Asha', orderCode: null, unread: true,
      last: '7 Dec 2026, 11:35',
      messages: [
        { from: 'customer', text: 'What is the price of the Bahaar set?', time: '11:35' }
      ] }
  ];

  // Quick replies — verified facts only, in English. No dispatch promise,
  // no 7XL promise, no back-in-stock promise.
  var QUICK_REPLIES = [
    'Yes, COD is available.',
    'The Bahaar set is ₹1,895.',
    'Sizes S–3XL are available on most styles. Availability of 7XL is to be confirmed per style.',
    'Exchanges are accepted within 7 days of delivery. Refunds are issued as store credit within 10–15 days.',
    'Your order is confirmed. We will share tracking details once it ships.',
    'Reverse pickup for exchanges is free of cost.'
  ];

  // Store-credit ledger — per the exchange & return policy (7 Dec 2026):
  // refunds are store credit only, valid 1 year, processing 10–15 days,
  // first exchange free, ₹199 fee on repeat exchanges or credit-note orders.
  var CREDITS = [
    { id: 'SC-01', customer: 'Naina', orderCode: 'VJ-1031', amount: 1295, type: 'Issued',
      reason: 'Return — Diya, wrong size', date: '5 Dec 2026', status: 'Active', validUntil: '5 Dec 2027' }
  ];

  // Exchange pipeline for Farah (VJ-1045). Stays "Exchange in progress"
  // until every step is done — it never collapses to plain "Confirmed".
  var EXCHANGES = [
    { id: 'EX-01', orderCode: 'VJ-1045', customer: 'Farah', city: 'Surat',
      from: 'Kasturi · 3XL', to: 'Kasturi · 2XL', amount: 1595, fee: 0,
      feeNote: 'First exchange — free per policy. Repeat exchanges carry a ₹199 fee.',
      status: 'Exchange requested', step: 0,
      steps: [
        { label: 'Size check — 2XL in stock', done: false },
        { label: 'Reverse pickup scheduled (free, within 48 hours)', done: false },
        { label: 'QC passed at facility', done: false },
        { label: 'Replacement shipped / store credit issued', done: false }
      ],
      requested: '7 Dec 2026, 11:20' }
  ];

  var TASKS = [
    { id: 'T1', title: 'Call Priya — verify COD for VJ-1042', assignee: 'Owner', due: '7 Dec 2026, 11:00', overdue: true, done: false },
    { id: 'T2', title: 'Pack VJ-1043 — Maharaja King × 2 for Kavita', assignee: 'Owner', due: '7 Dec 2026, 17:00', overdue: false, done: false },
    { id: 'T3', title: 'Follow up Farah exchange pickup (VJ-1045)', assignee: 'Owner', due: '7 Dec 2026, 15:00', overdue: false, done: false },
    { id: 'T4', title: 'Pay courier bill', assignee: 'Owner', due: '7 Dec 2026, 18:00', overdue: false, done: false },
    { id: 'T5', title: 'Shoot product photos — Bahaar', assignee: 'Owner', due: '8 Dec 2026, 10:00', overdue: false, done: false }
  ];

  // All 19 live-audit findings (7 Dec 2026). Snapshot, not a live monitor.
  var HEALTH = [
    { id: 'L1', level: 'Fail', area: 'Speed', text: 'First paint ~8–10 seconds: blank white, grey skeleton, spinner on homepage, category and product pages.' },
    { id: 'L2', level: 'Fail', area: 'Login popup', text: 'OTP popup ("Unlock Superior Discounts / Sign In With OTP Via WhatsApp") appears on first visit and reappears on other pages.' },
    { id: 'L3', level: 'Warning', area: 'Product cards', text: 'No MRP / strikethrough / discount %, no ratings, no sizes on product cards — only an Add button.' },
    { id: 'L4', level: 'Warning', area: 'Catalogue', text: '"Styled in Motion" lists ~70 items with duplicates (Kavya, Daisy, Bloom, Hina, Zoya appear twice); low-contrast white price text.' },
    { id: 'L5', level: 'Warning', area: 'Brand', text: 'Logo alt text still reads "ShopEase Logo" — template leftover; brand name is not in the logo alt.' },
    { id: 'L6', level: 'Warning', area: 'Trust', text: 'No shipping / COD / returns trust strip on the homepage body.' },
    { id: 'L7', level: 'Warning', area: 'Filters', text: 'Category "Co-ord Craze": filters are size S–7XL, price and sort only. No product count, no colour / fabric / occasion filter, no breadcrumbs.' },
    { id: 'L8', level: 'Fail', area: 'Sizes', text: 'Sampled products show only L–3XL despite the filter offering S–7XL; no notify-me for out-of-range sizes.' },
    { id: 'L9', level: 'Warning', area: 'Product page', text: 'Product "Palash" ₹1,595: breadcrumb broken — "Home | 6abdfbe335d2f9bc9e6a094d | Palash" (raw ID as the middle crumb).' },
    { id: 'L10', level: 'Warning', area: 'Product page', text: 'No rating / review, no stock indicator, no delivery date / pincode check, no shipping threshold. Duplicate Add to Cart (main + sticky). No exchange-eligibility badge although the policy says eligible items should be marked.' },
    { id: 'L11', level: 'Fail', area: 'Checkout', text: 'Checkout from an empty cart: blank black page behind the OTP popup; the X did not dismiss it; Escape went back to /cart.' },
    { id: 'L12', level: 'Not tested', area: 'Checkout', text: 'Checkout WITH items was not tested (no-buy brief) — an untested gap, not a confirmed failure.' },
    { id: 'L13', level: 'Warning', area: 'Blog', text: 'Blog "Letters from Vani": all 6 cover images failed (grey boxes); no dates; no "Read More"; excerpts truncated; typo "Hi,I don\'t…".' },
    { id: 'L14', level: 'Warning', area: 'Blog', text: 'General Blogs: 3 posts, images OK, also dateless, author shown as "ADMIN".' },
    { id: 'L15', level: 'Fail', area: 'Links', text: '"Our Story" footer link is a dead 404: vaanijyam.in/pages/the-vaanijyam-story.' },
    { id: 'L16', level: 'Warning', area: 'Contact', text: 'Contact page is the fastest page, no popup. Hours conflict: store Mon–Sun 9am–9pm vs customer service 10am–6pm in the footer.' },
    { id: 'L17', level: 'Warning', area: 'Contact', text: 'Email spelling inconsistent: domain is vaanijyam.in but emails are written vaanijiyam.in (extra "i"). Footer shows info@vaanijiyam.in; the policy page shows contact@vaanijiyam.in. Which inbox works is unverified.' },
    { id: 'L18', level: 'Info', area: 'Policy', text: 'Policy (live-confirmed): COD yes; Razorpay; 7-day exchange / return (non-sale); free reverse pickup; first exchange free then ₹199; refunds store credit only (1 year valid, 10–15 days); sale over 15% off no return; sale exchange ₹199 restocking fee; claims within 2 days with photos; cancellation only before shipping.' },
    { id: 'L19', level: 'Warning', area: 'Policy', text: 'Policy mentions non-returnable "Furniture, Tableware, T-shirts and Fragrances" — template copy mismatch for an ethnic-wear store.' }
  ];

  window.VAANIJYAM_DATA = {
    PRODUCTS: PRODUCTS, buildStock: buildStock, ORDERS: ORDERS, CHATS: CHATS,
    QUICK_REPLIES: QUICK_REPLIES, CREDITS: CREDITS, EXCHANGES: EXCHANGES,
    TASKS: TASKS, HEALTH: HEALTH,
    LOW_THRESHOLD: 2,
    POLICY_NOTE: 'Exchange & return: non-sale items within 7 days of delivery. Refunds are store credit only, valid 1 year, processed in 10–15 days. First exchange free; ₹199 fee on repeat exchanges or orders placed using a credit note. Reverse pickup free, initiated within 48 hours.'
  };
})();
