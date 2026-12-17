/* Vaanijyam shared shell JS: drawer, search overlay, cart count, footer year.
   one sanitized cart counter (store.js), dialog focus
   trap/return for drawer + search. */
(function () {
  "use strict";
  var S = window.VaanijyamStore;
  function paintCart() { if (S) S.paintCartCount(); }
  window.VaanijyamShell = { refreshCartCount: paintCart };

  /* Published store settings (Admin Settings -> GET /api/config):
     apply WhatsApp/phone links + displayed number and store-hours
     text over the hardcoded page details. Any failure or missing
     field leaves the hardcoded fallback untouched. Address/email
     are not applied here (address is split across footer lines and
     email is unconfirmed) — see fix-now Track C report. */
  var cachedSettings = null, applyingSettings = false;
  function applyPublicSettings(settings) {
    try {
      if (!settings || applyingSettings) return;
      cachedSettings = settings; applyingSettings = true;
      var digits = String(settings.whatsapp || "").replace(/\D/g, "");
      if (digits.length === 10) digits = "91" + digits;
      if (digits.length >= 11 && digits.length <= 15) {
        var display = digits.length === 12 && digits.indexOf("91") === 0
          ? "+91-" + digits.slice(2) : "+" + digits;
        document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
          a.setAttribute("href", "tel:+" + digits);
          if (/^\+?[\d\- ]{10,}$/.test(a.textContent.trim())) a.textContent = display;
        });
        window.__vaanijyamWhatsApp = digits;
        var phoneWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var phoneNode;
        while ((phoneNode = phoneWalker.nextNode())) {
          if (phoneNode.nodeValue.indexOf("+91-7426877067") !== -1) {
            phoneNode.nodeValue = phoneNode.nodeValue.split("+91-7426877067").join(display);
          }
        }
        document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
          a.setAttribute("href",
            a.getAttribute("href").replace(/wa\.me\/\d+/, "wa.me/" + digits));
          if (/^\+?[\d\- ]{10,}$/.test(a.textContent.trim())) a.textContent = display;
        });
      }
      /* Exchange window: published exchangeDays replaces the hardcoded
         7-day / 7 days policy text wherever it is rendered. */
      var exDays = Number(settings.exchangeDays);
      /* Cap matches server/core validation (1-365) exactly: a wider
         published window must never leave stale 7-day copy behind. */
      if (Number.isInteger(exDays) && exDays >= 1 && exDays <= 365 && exDays !== 7) {
        var exWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var exNode;
        while ((exNode = exWalker.nextNode())) {
          if (/\b7-day\b|\b7 days\b/.test(exNode.nodeValue)) {
            exNode.nodeValue = exNode.nodeValue
              .replace(/\b7-day\b/g, exDays + "-day")
              .replace(/\b7 days\b/g, exDays + " days");
          }
        }
        document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')
          .forEach(function (m) {
            var v = m.getAttribute("content") || "";
            m.setAttribute("content", v.replace(/\b7-day\b/g, exDays + "-day")
              .replace(/\b7 days\b/g, exDays + " days"));
          });
      }
      var hours = typeof settings.hours === "string" ? settings.hours.trim() : "";
      if (hours) {
        var known = ["Mon\u2013Sun, 9:00 AM \u2013 9:00 PM",
          "Mon-Sun, 9:00 AM - 9:00 PM"];
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
          for (var i = 0; i < known.length; i++) {
            if (node.nodeValue.indexOf(known[i]) !== -1 && known[i] !== hours) {
              node.nodeValue = node.nodeValue.split(known[i]).join(hours);
            }
          }
        }
      }
    } catch (e) { /* hardcoded details remain the fallback */ }
    applyingSettings = false;
  }
  window.VaanijyamShell = window.VaanijyamShell || {};
  window.VaanijyamShell.applyPublicSettings = applyPublicSettings;
  /* Fallback links/copy rendered after settings load (checkout/product/
     category/contact errors) get the published number + exchange days
     re-applied when they appear. */
  if (window.MutationObserver) {
    var settingsTimer = null;
    new MutationObserver(function () {
      if (!cachedSettings || applyingSettings) return;
      clearTimeout(settingsTimer);
      settingsTimer = setTimeout(function () { applyPublicSettings(cachedSettings); }, 60);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.VaanijyamAPI) window.VaanijyamAPI.track("page_view");
    if (window.VaanijyamAPI && window.VaanijyamAPI.getPublicSettings) {
      window.VaanijyamAPI.getPublicSettings()
        .then(applyPublicSettings).catch(function () {});
    }
    paintCart();
    /* Cart page price sync (checker H5): refresh stored line prices
       from the server catalogue, then repaint the rendered lines in
       place (cart.js owns the markup; this only updates price text,
       in cart order, and no-ops if the structure does not match).
       Checkout re-checks prices on load either way. */
    if (S && S.refreshCartPrices && document.getElementById("d-cart-list") &&
        S.readCart().length) {
      S.refreshCartPrices().then(function (r) {
        var note = document.getElementById("d-cart-note");
        if (!r || !r.ok || r.unmatched > 0) {
          if (note && note.hidden) {
            note.textContent = "We could not confirm the latest prices " +
              "just now. The final total is confirmed when you place " +
              "your order.";
            note.hidden = false;
          }
          if (!r || !r.ok) return;
        }
        var articles = document.querySelectorAll(
          "#d-cart-list .d-cart-item");
        if (articles.length !== r.items.length) return;
        r.items.forEach(function (i, idx) {
          var strong = articles[idx].querySelector(".d-row strong");
          if (strong) strong.textContent = S.money(i.price * i.qty);
          var muted = articles[idx].querySelector("p.d-muted");
          if (muted) {
            muted.textContent = (i.size ? "Size: " + i.size + " · " : "") +
              S.money(i.price) + " each" +
              (i.stock != null && i.qty >= S.capFor(i.stock)
                ? " · Only " + S.capFor(i.stock) +
                  " available in this size" : "");
          }
        });
        var subtotal = document.getElementById("d-cart-subtotal");
        if (subtotal) subtotal.textContent = S.money(S.cartSubtotal(r.items));
      }).catch(function () {});
    }
    window.addEventListener("storage", paintCart);
    document.addEventListener("vaanijyam:cart-changed", paintCart);
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    /* Drawer (dialog: focus in, trap, return) */
    var drawer = document.querySelector("[data-drawer]");
    var drawerRelease = null, drawerTrigger = null;
    function setDrawer(open, trigger) {
      if (!drawer) return;
      var wasOpen = drawer.classList.contains("open");
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
      var btn = document.querySelector("[data-drawer-open]");
      if (btn) btn.setAttribute("aria-expanded", String(open));
      if (open && !wasOpen) {
        drawerTrigger = trigger || btn;
        if (S) drawerRelease = S.trapFocus(drawer, drawerTrigger);
        var close = drawer.querySelector("button[data-drawer-close]");
        if (close) close.focus();
      } else if (!open && wasOpen && drawerRelease) {
        drawerRelease(); drawerRelease = null;
      }
    }
    document.querySelectorAll("[data-drawer-open]").forEach(function (b) {
      b.addEventListener("click", function () { setDrawer(true, b); });
    });
    document.querySelectorAll("[data-drawer-close]").forEach(function (b) {
      b.addEventListener("click", function () { setDrawer(false); });
    });

    /* Search overlay (dialog: focus in, trap, return) */
    var overlay = document.querySelector("[data-search-overlay]");
    var input = overlay ? overlay.querySelector("input[type=search]") : null;
    var searchRelease = null;
    function setSearch(open, trigger) {
      if (!overlay) return;
      var wasOpen = overlay.classList.contains("open");
      overlay.classList.toggle("open", open);
      overlay.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
      if (open && !wasOpen) {
        if (S) searchRelease = S.trapFocus(overlay, trigger);
        if (input) setTimeout(function () { input.focus(); }, 30);
      } else if (!open && wasOpen && searchRelease) {
        searchRelease(); searchRelease = null;
      }
    }
    document.querySelectorAll("[data-search-open]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); setSearch(true, b); });
    });
    document.querySelectorAll("[data-search-close]").forEach(function (b) {
      b.addEventListener("click", function () { setSearch(false); });
    });
    if (overlay) {
      var form = overlay.querySelector("form");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = input ? input.value.trim() : "";
        window.location.href = "shop" + (q ? "?q=" + encodeURIComponent(q) : "");
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setDrawer(false); setSearch(false); }
    });
    /* Broken product photos degrade to the cream frame, never a broken icon */
    document.addEventListener("error", function (e) {
      var t = e.target;
      if (t && t.tagName === "IMG") t.style.visibility = "hidden";
    }, true);
  });
})();
