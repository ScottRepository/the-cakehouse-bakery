/* The CakeHouse Bakery — Shared Prototype JS (thecakehouse.ca)
 * Dry-run prototype: no live emails sent, no real charges, no secrets.
 * Enforces CASL consent split & fulfilment-separated cart.
 */

(function () {
  // Mobile nav
  const toggle = document.getElementById("mobile-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
    });
  }

  // Toast helper
  window.showToast = function (msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  };

  // Generic filter utility
  window.setupFilter = function (btnSelector, itemSelector, attr) {
    const btns = document.querySelectorAll(btnSelector);
    const items = document.querySelectorAll(itemSelector);
    if (!btns.length) return;
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const val = btn.getAttribute("data-filter");
        items.forEach((item) => {
          const tags = (item.getAttribute(attr) || "").split(/\s+/);
          const match = val === "all" || tags.includes(val);
          item.classList.toggle("hidden", !match);
        });
      });
    });
  };

  // Generic CRM dry-run submission handler (CASL consent split)
  window.handleLeadForm = function (form, opts) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const marketingOptIn = form.querySelector("[data-marketing-consent]")?.checked === true;
      const email = fd.get("email") || "(none)";
      const name = fd.get("name") || fd.get("first_name") || "Friend";
      const fileInput = form.querySelector('input[type="file"]');
      const fileCount = fileInput && fileInput.files ? fileInput.files.length : 0;

      const payload = {
        brand: "cakehouse",
        intent: opts.intent,
        source: opts.source,
        source_date: new Date().toISOString(),
        email,
        marketing_consent: marketingOptIn,
        consent_type: marketingOptIn ? "express" : "implied_inquiry",
        shopify_sync: marketingOptIn ? "sync_as_subscribed" : "do_not_subscribe",
        transactional_email: opts.transactionalTemplate,
        attachments_selected: fileCount,
      };
      console.info("[CakeHouse Prototype CRM Payload — Dry Run]", payload);

      const box = form.parentElement.querySelector(".form-result");
      if (box) {
        box.innerHTML =
          `<strong>✓ ${opts.confirmTitle || "Inquiry received (prototype preview)"}</strong><br>` +
          `Thank you, ${escapeHtml(String(name))}. In production:<br>` +
          `• <strong>Service email</strong> (<code>${opts.transactionalTemplate}</code>) goes to <code>${escapeHtml(String(email))}</code> and Tam is notified.<br>` +
          `• <strong>CRM tag:</strong> <code>${opts.source}</code> (intent: <code>${opts.intent}</code>).<br>` +
          `• <strong>Marketing consent:</strong> ${
            marketingOptIn
              ? "<strong>OPTED IN</strong> — syncs to Shopify Messaging as subscribed."
              : "<strong>NOT opted in</strong> — service replies only; never marked subscribed in Shopify."
          }` +
          (fileCount ? `<br>• <strong>${fileCount}</strong> inspiration photo(s) queued for private R2 upload.` : "");
        box.classList.add("show");
      }
      if (opts.onSuccess) opts.onSuccess(payload, form);
      window.showToast("Saved in prototype preview (no email sent).");
    });
  };

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Two-step Wedding Inquiry helper
  const wStep1 = document.getElementById("wedding-step-1");
  const wStep2 = document.getElementById("wedding-step-2");
  const wNextBtn = document.getElementById("wedding-next-btn");
  const wBackBtn = document.getElementById("wedding-back-btn");
  if (wStep1 && wStep2 && wNextBtn) {
    wNextBtn.addEventListener("click", () => {
      const req = wStep1.querySelectorAll("[required]");
      for (const el of req) {
        if (!el.reportValidity()) return;
      }
      wStep1.classList.add("hidden");
      wStep2.classList.remove("hidden");
      document.getElementById("wedding-step-label").textContent = "Step 2 of 2 — Style, Flavours & Photos";
      wStep2.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    wBackBtn?.addEventListener("click", () => {
      wStep2.classList.add("hidden");
      wStep1.classList.remove("hidden");
      document.getElementById("wedding-step-label").textContent = "Step 1 of 2 — Date & Basics";
    });
  }

  // Shop fulfilment toggle & separate cart (only active on /shop/)
  const shipBtn = document.getElementById("toggle-ship");
  const pickupBtn = document.getElementById("toggle-pickup");
  if (shipBtn && pickupBtn) {
    let activeMode = "ship"; // 'ship' | 'pickup'
    let cart = [];
    let promoApplied = false;

    const shipGrid = document.getElementById("grid-ship");
    const pickupGrid = document.getElementById("grid-pickup");
    const modeNote = document.getElementById("fulfilment-note");
    const cartCountEl = document.getElementById("cart-count");
    const drawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("cart-overlay");

    function setMode(mode) {
      if (cart.length && cart[0].mode !== mode) {
        const label = mode === "ship" ? "Ship to me" : "Norwood pickup";
        if (!confirm(`Your cart has ${cart[0].mode === "ship" ? "shipped" : "pickup"} items. Switch to "${label}" and clear the cart so fulfilment never mixes?`)) {
          return;
        }
        cart = [];
        renderCart();
      }
      activeMode = mode;
      shipBtn.classList.toggle("active", mode === "ship");
      pickupBtn.classList.toggle("active", mode === "pickup");
      shipGrid.classList.toggle("hidden", mode !== "ship");
      pickupGrid.classList.toggle("hidden", mode !== "pickup");
      modeNote.textContent =
        mode === "ship"
          ? "Showing Canada-wide shippable items only. Local pickup items are hidden so your cart never mixes fulfilment types."
          : "Showing Norwood studio pickup items only. Exact pickup address is emailed on order confirmation — strictly no walk-ins.";
    }

    shipBtn.addEventListener("click", () => setMode("ship"));
    pickupBtn.addEventListener("click", () => setMode("pickup"));

    // Baker's Box configurator
    const bbPlan = document.getElementById("bb-plan");
    const bbDiet = document.getElementById("bb-diet");
    const bbAddon = document.getElementById("bb-addon");
    const bbPrice = document.getElementById("bb-price");
    const bbGfNote = document.getElementById("bb-gf-note");
    const bbTerms = document.getElementById("bb-terms");

    function updateBB() {
      if (!bbPlan) return;
      const isSub = bbPlan.value === "sub";
      let total = isSub ? 48 : 52;
      if (bbDiet.value === "gf") total += 6;
      if (bbAddon.checked) total += 18;
      bbPrice.textContent = `$${total.toFixed(2)} CAD${isSub ? " / mo" : ""}`;
      bbGfNote.classList.toggle("hidden", bbDiet.value !== "gf");
      bbTerms.textContent = isSub
        ? "Auto-renews monthly. Reminder email sent before each charge. Pause, skip, or cancel anytime. Shipping calculated at checkout. WELCOME10 excludes subscriptions."
        : "One-time purchase — no recurring charge. Shipping calculated at checkout. Eligible for WELCOME10 (10% off).";
    }
    bbPlan?.addEventListener("change", updateBB);
    bbDiet?.addEventListener("change", updateBB);
    bbAddon?.addEventListener("change", updateBB);
    updateBB();

    window.addShopItem = function (item) {
      if (cart.length && cart[0].mode !== item.mode) {
        alert("Shipped and Norwood pickup items use separate carts. Please switch fulfilment or clear your cart first.");
        return;
      }
      cart.push(item);
      renderCart();
      openCart();
      window.showToast(`Added: ${item.title}`);
    };

    window.addBakersBox = function () {
      const isSub = bbPlan.value === "sub";
      let price = isSub ? 48 : 52;
      const dietMap = { classic: "Classic", gf: "Non-Celiac GF", vegan: "Vegan-Friendly" };
      if (bbDiet.value === "gf") price += 6;
      let title = `Monthly Baker's Box (${isSub ? "Subscription" : "One-Time Gift"} — ${dietMap[bbDiet.value]})`;
      if (bbAddon.checked) {
        price += 18;
        title += " + Wayward Gent Jar";
      }
      window.addShopItem({ title, price, mode: "ship", isSubscription: isSub });
    };

    window.removeShopItem = function (idx) {
      cart.splice(idx, 1);
      renderCart();
    };

    window.applyWelcome10 = function () {
      promoApplied = true;
      renderCart();
      window.showToast("WELCOME10 applied (excludes ongoing subscriptions).");
    };

    function openCart() {
      drawer.classList.add("open");
      overlay.classList.add("open");
    }
    function closeCart() {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
    }
    document.getElementById("open-cart-btn")?.addEventListener("click", openCart);
    document.getElementById("close-cart-btn")?.addEventListener("click", closeCart);
    overlay?.addEventListener("click", closeCart);

    function renderCart() {
      const list = document.getElementById("cart-items");
      const summary = document.getElementById("cart-summary");
      const checkout = document.getElementById("cart-checkout-btn");
      if (cartCountEl) cartCountEl.textContent = String(cart.length);
      if (!cart.length) {
        list.innerHTML = `<p class="small">Your cart is empty.</p>`;
        summary.innerHTML = `<strong>Total: $0.00 CAD</strong>`;
        checkout.disabled = true;
        return;
      }
      let raw = 0;
      let eligible = 0;
      list.innerHTML = cart
        .map((item, idx) => {
          raw += item.price;
          if (!item.isSubscription) eligible += item.price;
          return `<div style="padding:12px;border:1px solid #e5dfdb;background:#f8f6f4;margin-bottom:10px;display:flex;justify-content:space-between;gap:10px;">
            <div>
              <div class="tiny" style="color:#4a5e4d;font-weight:700;text-transform:uppercase;">${item.mode === "ship" ? "Ship to me" : "Norwood pickup"}${item.isSubscription ? " • Subscription" : ""}</div>
              <div style="font-size:12.5px;font-weight:600;margin-top:2px;">${item.title}</div>
              <div class="font-serif" style="font-size:1.05rem;">$${item.price.toFixed(2)} CAD</div>
            </div>
            <button onclick="removeShopItem(${idx})" style="background:none;border:none;cursor:pointer;color:#666;font-size:15px;">✕</button>
          </div>`;
        })
        .join("");

      const discount = promoApplied ? eligible * 0.1 : 0;
      const finalTotal = Math.max(0, raw - discount);
      summary.innerHTML =
        discount > 0
          ? `<div class="small">Subtotal: $${raw.toFixed(2)} CAD</div>
             <div class="small" style="color:#4a5e4d;font-weight:700;">WELCOME10 (10% off eligible items): −$${discount.toFixed(2)} CAD</div>
             ${eligible < raw ? `<div class="tiny">Subscriptions are excluded from WELCOME10.</div>` : ""}
             <div style="font-size:1.05rem;font-weight:700;margin-top:6px;">Total: $${finalTotal.toFixed(2)} CAD</div>`
          : `<div style="font-size:1.05rem;font-weight:700;">Total: $${finalTotal.toFixed(2)} CAD</div>`;
      checkout.disabled = false;
    }

    // Auto-apply WELCOME10 via URL param (?promo=WELCOME10)
    const params = new URLSearchParams(window.location.search);
    if ((params.get("promo") || "").toUpperCase() === "WELCOME10") {
      promoApplied = true;
    }

    // WELCOME10 modal ONLY on /shop/
    const modal = document.getElementById("welcome-modal");
    document.getElementById("open-welcome-btn")?.addEventListener("click", () => modal?.classList.add("open"));
    document.getElementById("close-welcome-btn")?.addEventListener("click", () => modal?.classList.remove("open"));
    const welcomeForm = document.getElementById("welcome-form");
    if (welcomeForm) {
      window.handleLeadForm(welcomeForm, {
        intent: "pantry_welcome10",
        source: "shop_welcome10_popup",
        transactionalTemplate: "welcome10_recipe_pdf",
        confirmTitle: "Code WELCOME10 unlocked!",
        onSuccess: () => {
          window.applyWelcome10();
        },
      });
    }

    renderCart();
  }
})();
