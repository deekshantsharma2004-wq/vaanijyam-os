/* Vaanijyam copy — shared shell JS (Team B). Generic only:
   hamburger drawer, search overlay, cart count, footer year.
   Page-specific logic lives in other teams' files. */
(function () {
  "use strict";

  /* Cart count from localStorage. Accepts: array of items (qty fields
     qty/quantity/count) or an object map. Key: "vaanijyam_cart". */
  function cartCount() {
    try {
      var raw = localStorage.getItem("vaanijyam_cart");
      if (!raw) return 0;
      var data = JSON.parse(raw);
      var items = Array.isArray(data) ? data
        : (data && Array.isArray(data.items)) ? data.items
        : (data && typeof data === "object") ? Object.values(data) : [];
      return items.reduce(function (sum, it) {
        if (typeof it === "number") return sum + it;
        var q = it && (it.qty != null ? it.qty : it.quantity != null ? it.quantity : it.count);
        return sum + (Number(q) > 0 ? Number(q) : 1);
      }, 0);
    } catch (e) { return 0; }
  }
  function paintCart() {
    var n = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }
  window.VaanijyamShell = { refreshCartCount: paintCart };

  document.addEventListener("DOMContentLoaded", function () {
    paintCart();
    window.addEventListener("storage", paintCart);
    document.addEventListener("vaanijyam:cart-changed", paintCart);

    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    /* Drawer */
    var drawer = document.querySelector("[data-drawer]");
    function setDrawer(open) {
      if (!drawer) return;
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
      var btn = document.querySelector("[data-drawer-open]");
      if (btn) btn.setAttribute("aria-expanded", String(open));
    }
    document.querySelectorAll("[data-drawer-open]").forEach(function (b) {
      b.addEventListener("click", function () { setDrawer(true); });
    });
    document.querySelectorAll("[data-drawer-close]").forEach(function (b) {
      b.addEventListener("click", function () { setDrawer(false); });
    });

    /* Search overlay: submits to shop.html?q=… (listing team owns results) */
    var overlay = document.querySelector("[data-search-overlay]");
    var input = overlay ? overlay.querySelector("input[type=search]") : null;
    function setSearch(open) {
      if (!overlay) return;
      overlay.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open && input) setTimeout(function () { input.focus(); }, 30);
    }
    document.querySelectorAll("[data-search-open]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); setSearch(true); });
    });
    document.querySelectorAll("[data-search-close]").forEach(function (b) {
      b.addEventListener("click", function () { setSearch(false); });
    });
    if (overlay) {
      var form = overlay.querySelector("form");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = input ? input.value.trim() : "";
        window.location.href = "shop.html" + (q ? "?q=" + encodeURIComponent(q) : "");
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
