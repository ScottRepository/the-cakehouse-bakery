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

  // Capture UTM params (no cookies, sessionStorage only) for attribution across /links/ and forms
  const UTM_STORAGE_KEY = "cakehouse_utm_v1";
  const pageQuery = new URLSearchParams(window.location.search);
  const utmSnapshot = {};
  ["utm_source", "utm_medium", "utm_content"].forEach((k) => {
    const v = (pageQuery.get(k) || "").trim().slice(0, 60);
    if (v) utmSnapshot[k] = v;
  });
  if (Object.keys(utmSnapshot).length) {
    try { sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utmSnapshot)); } catch {}
  }
  function getStoredUtms() {
    try { return JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || "{}"); } catch { return {}; }
  }

  // Generic CRM submission handler (posts to /api/inquiries with CASL consent split)
  window.handleLeadForm = function (form, opts) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const origLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      const fd = new FormData(form);
      const consentEl = form.querySelector("[data-marketing-consent]");
      const marketingOptIn = consentEl?.checked === true;
      const consentLabel = consentEl?.parentElement?.innerText?.trim() || "";
      const utms = getStoredUtms();
      const utmTag = [utms.utm_source, utms.utm_medium, utms.utm_content].filter(Boolean).join("/");
      const fullSource = utmTag ? `${opts.source} | utm:${utmTag}` : opts.source;
      fd.set("intent", opts.intent);
      fd.set("source", fullSource);
      fd.set("marketing_consent", marketingOptIn ? "true" : "false");
      fd.set("consent_snapshot", consentLabel.slice(0, 400));

      const email = fd.get("email") || "(none)";
      const name = fd.get("name") || fd.get("first_name") || "Friend";
      const box = form.parentElement.querySelector(".form-result");

      try {
        const res = await fetch("/api/inquiries", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok) {
          if (box) {
            box.innerHTML =
              `<strong>✓ ${opts.confirmTitle || "Inquiry saved"}</strong> (Ref #${data.inquiry_id}${data.deduplicated ? " • already received" : ""})<br>` +
              `Thank you, ${escapeHtml(String(name))}.<br>` +
              `• <strong>Marketing consent:</strong> ${
                data.marketing_subscribed
                  ? "<strong>Opted in</strong> to bakery updates."
                  : "<strong>Service replies only</strong> — not subscribed to marketing emails."
              }<br>` +
              `• <strong>Email status:</strong> ${
                data.transactional_email?.sent
                  ? `Confirmation sent to <code>${escapeHtml(String(email))}</code>.`
                  : `Saved safely in our system (automated email sending is currently queued).`
              }` +
              (data.attachments_uploaded ? `<br>• <strong>${data.attachments_uploaded}</strong> photo(s) uploaded.` : "");
            box.classList.add("show");
          }
          if (opts.onSuccess) opts.onSuccess(data, form);
          window.showToast(data.deduplicated ? "Inquiry already received." : "Inquiry saved.");
        } else if (res.status === 503 && data.code === "DB_NOT_BOUND") {
          if (box) {
            box.innerHTML =
              `<strong>Database unavailable</strong><br>` +
              `Please try again shortly or reach out via our contact page.`;
            box.classList.add("show");
          }
        } else {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
      } catch (err) {
        if (box) {
          box.innerHTML = `<strong>Could not submit:</strong> ${escapeHtml(err.message || "Network error")}`;
          box.classList.add("show");
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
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

  // Shop & School cart drawer (active on /shop/ and /classes/)
  const shipBtn = document.getElementById("toggle-ship");
  const pickupBtn = document.getElementById("toggle-pickup");
  const drawer = document.getElementById("cart-drawer");
  if (drawer) {
    let activeMode = "ship"; // 'ship' | 'pickup'
    let cart = [];
    let promoApplied = false;

    const shipGrid = document.getElementById("grid-ship");
    const pickupGrid = document.getElementById("grid-pickup");
    const modeNote = document.getElementById("fulfilment-note");
    const cartCountEl = document.getElementById("cart-count");
    const overlay = document.getElementById("cart-overlay");

    function setMode(mode) {
      if (!shipBtn || !pickupBtn) return;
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
      shipGrid?.classList.toggle("hidden", mode !== "ship");
      pickupGrid?.classList.toggle("hidden", mode !== "pickup");
      if (modeNote) {
        modeNote.textContent =
          mode === "ship"
            ? "Showing Canada-wide shippable items only. Local pickup items are hidden so your cart never mixes fulfilment types."
            : "Showing Norwood studio pickup items only. Exact pickup address is emailed on order confirmation — strictly no walk-ins.";
      }
    }

    shipBtn?.addEventListener("click", () => setMode("ship"));
    pickupBtn?.addEventListener("click", () => setMode("pickup"));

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
      const isPhysicalSplit = (m) => m === "ship" || m === "pickup";
      if (cart.length && isPhysicalSplit(cart[0].mode) && isPhysicalSplit(item.mode) && cart[0].mode !== item.mode) {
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
      let hasTbd = false;
      const modeLabel = (m) =>
        m === "ship"
          ? "Ship to me"
          : m === "pickup"
          ? "Norwood pickup"
          : m === "class"
          ? "Norwood Town Hall Seat • No Shipping"
          : "Digital Recipe Download";
      list.innerHTML = cart
        .map((item, idx) => {
          const hasNum = typeof item.price === "number" && !Number.isNaN(item.price);
          if (hasNum) {
            raw += item.price;
            if (!item.isSubscription) eligible += item.price;
          } else {
            hasTbd = true;
          }
          const priceStr = hasNum ? `$${item.price.toFixed(2)} CAD` : (item.priceLabel || "Tammy to set");
          return `<div style="padding:12px;border:1px solid #e5dfdb;background:#f8f6f4;margin-bottom:10px;display:flex;justify-content:space-between;gap:10px;">
            <div>
              <div class="tiny" style="color:#4a5e4d;font-weight:700;text-transform:uppercase;">${modeLabel(item.mode)}${item.isSubscription ? " • Subscription" : ""}</div>
              <div style="font-size:12.5px;font-weight:600;margin-top:2px;">${item.title}</div>
              <div class="font-serif" style="font-size:1.05rem;">${priceStr}</div>
            </div>
            <button onclick="removeShopItem(${idx})" style="background:none;border:none;cursor:pointer;color:#666;font-size:15px;">✕</button>
          </div>`;
        })
        .join("");

      const discount = promoApplied ? eligible * 0.1 : 0;
      const finalTotal = Math.max(0, raw - discount);
      const tbdNote = hasTbd ? `<div class="tiny">Includes recipe(s) with price to be set by Tammy before Shopify launch.</div>` : "";
      summary.innerHTML =
        discount > 0
          ? `<div class="small">Subtotal: $${raw.toFixed(2)} CAD</div>
             <div class="small" style="color:#4a5e4d;font-weight:700;">WELCOME10 (10% off eligible items): −$${discount.toFixed(2)} CAD</div>
             ${eligible < raw ? `<div class="tiny">Subscriptions are excluded from WELCOME10.</div>` : ""}
             ${tbdNote}
             <div style="font-size:1.05rem;font-weight:700;margin-top:6px;">Total: $${finalTotal.toFixed(2)} CAD</div>`
          : `${tbdNote}<div style="font-size:1.05rem;font-weight:700;">Total: $${finalTotal.toFixed(2)} CAD</div>`;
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

  // Weddings hero crossfade, gentle parallax, and scroll fade-up (respects prefers-reduced-motion)
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".wedding-hero");
  if (hero) {
    const slides = Array.from(hero.querySelectorAll(".wedding-hero-slide"));
    let idx = 0;
    let heroTimer = null;
    let heroInView = true;

    function nextSlide() {
      if (reducedMotion || !heroInView || document.hidden || slides.length < 2) return;
      slides[idx].classList.remove("is-active");
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add("is-active");
    }

    function syncAnimationState() {
      const pause = reducedMotion || !heroInView || document.hidden;
      hero.classList.toggle("is-paused", pause);
      if (pause && heroTimer) {
        clearInterval(heroTimer);
        heroTimer = null;
      } else if (!pause && !heroTimer && slides.length > 1) {
        heroTimer = setInterval(nextSlide, 5500);
      }
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        heroInView = entries[0]?.isIntersecting ?? true;
        syncAnimationState();
      }, { threshold: 0.05 });
      io.observe(hero);
    }
    document.addEventListener("visibilitychange", syncAnimationState);
    syncAnimationState();

    if (!reducedMotion) {
      let ticking = false;
      window.addEventListener("scroll", () => {
        if (!heroInView || ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.14, 70);
          const slidesWrap = hero.querySelector(".wedding-hero-slides");
          if (slidesWrap) slidesWrap.style.transform = `translate3d(0, ${offset}px, 0)`;
          ticking = false;
        });
      }, { passive: true });
    }
  }

  // Scroll fade-up observer
  const reveals = document.querySelectorAll(".reveal-up");
  if (reveals.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const rio = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      reveals.forEach((el) => rio.observe(el));
    }
  }

  // Weddings Investment Calculator-Lite (pure client-side, zero D1 writes)
  const calcGuests = document.getElementById("calc-guests");
  const calcFlavour = document.getElementById("calc-flavour");
  const calcFinish = document.getElementById("calc-finish");
  const calcEstimate = document.getElementById("calc-estimate");
  const calcRate = document.getElementById("calc-rate");
  if (calcGuests && calcFlavour && calcFinish && calcEstimate) {
    function updateCalc() {
      const guests = Math.max(20, Math.min(300, Number(calcGuests.value) || 100));
      const isElevated = calcFlavour.value === "elevated";
      const isFondant = calcFinish.value === "fondant";
      const perServing = isElevated ? (isFondant ? 14 : 12) : (isFondant ? 10 : 8);
      const low = guests * perServing;
      const high = Math.round(low * 1.25);
      calcRate.textContent = `$${perServing} CAD / serving (${isElevated ? "Elevated" : "Timeless"} ${isFondant ? "Fondant" : "Buttercream"})`;
      calcEstimate.textContent = `From $${low.toLocaleString("en-CA")} – $${high.toLocaleString("en-CA")} CAD`;
    }
    calcGuests.addEventListener("input", updateCalc);
    calcFlavour.addEventListener("change", updateCalc);
    calcFinish.addEventListener("change", updateCalc);
    updateCalc();
  }

  // Phase 8: Triptych tap-expand on touch devices (static under reduced-motion)
  const triptychPanels = document.querySelectorAll(".triptych-panel");
  if (triptychPanels.length && !reducedMotion) {
    triptychPanels.forEach((panel) => {
      panel.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        const already = panel.classList.contains("is-tapped");
        triptychPanels.forEach((p) => p.classList.remove("is-tapped"));
        if (!already) panel.classList.add("is-tapped");
      });
    });
  }

  // Phase 11: Delayed Newsletter / Special-Offers Popup (12s OR 50% scroll, 7-day snooze on close, 1x/session, signup=never, ?popup=1 override)
  const offerPopup = document.getElementById("offer-popup");
  const path = window.location.pathname || "/";
  const isExcludedPath =
    path.startsWith("/weddings") ||
    path.startsWith("/admin") ||
    path.startsWith("/tam-dashboard") ||
    path.startsWith("/contact") ||
    path.startsWith("/shop") ||
    path.startsWith("/links");
  const forcePopup = new URLSearchParams(window.location.search).get("popup") === "1";

  if (offerPopup && !isExcludedPath) {
    const STORAGE_KEY = "cakehouse_offer_popup_v2";
    const SESSION_KEY = "cakehouse_offer_shown_session";
    let snoozeDays = 7;
    let delayMs = 12000;

    function readPopupState() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      } catch {
        return {};
      }
    }

    function writePopupState(patch) {
      try {
        const next = { ...readPopupState(), ...patch };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
    }

    const st = readPopupState();
    const snoozed = st.snoozedUntil && Date.now() < st.snoozedUntil;
    const shownThisSession = (() => {
      try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; }
    })();
    const cappedOut = !forcePopup && (st.subscribed === true || snoozed || shownThisSession);

    if (!cappedOut) {
      let triggered = false;
      let timerId = null;
      let prevFocus = null;

      const card = offerPopup.querySelector(".offer-popup-card");
      const closeBtn = document.getElementById("offer-popup-close");
      const dismissBtn = document.getElementById("offer-popup-dismiss");
      const offerForm = document.getElementById("offer-popup-form");

      function getFocusable() {
        return Array.from(
          card.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
      }

      function onKeyDown(e) {
        if (!offerPopup.classList.contains("open")) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closePopup(true);
          return;
        }
        if (e.key === "Tab") {
          const items = getFocusable();
          if (!items.length) return;
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      function openPopup() {
        if (triggered) return;
        triggered = true;
        clearTimeout(timerId);
        window.removeEventListener("scroll", onScrollCheck);
        prevFocus = document.activeElement;
        try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
        offerPopup.classList.add("open");
        offerPopup.setAttribute("aria-hidden", "false");
        document.addEventListener("keydown", onKeyDown);
        const focusables = getFocusable();
        if (focusables.length) focusables[0].focus();
      }

      function closePopup(countDismiss) {
        offerPopup.classList.remove("open");
        offerPopup.setAttribute("aria-hidden", "true");
        document.removeEventListener("keydown", onKeyDown);
        if (countDismiss && !forcePopup) {
          writePopupState({ snoozedUntil: Date.now() + snoozeDays * 24 * 60 * 60 * 1000 });
        }
        if (prevFocus && typeof prevFocus.focus === "function") {
          prevFocus.focus();
        }
      }

      function onScrollCheck() {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        if (maxScroll > 0 && window.scrollY / maxScroll >= 0.5) {
          openPopup();
        }
      }

      window.__startOfferPopup = function (cfg) {
        if (!forcePopup && cfg?.popup_enabled === "false") return;
        if (Number(cfg?.popup_delay_sec) >= 3) delayMs = Number(cfg.popup_delay_sec) * 1000;
        if (Number(cfg?.popup_snooze_days) >= 1) snoozeDays = Number(cfg.popup_snooze_days);
        if (forcePopup) {
          setTimeout(openPopup, 150);
          return;
        }
        timerId = setTimeout(openPopup, delayMs);
        window.addEventListener("scroll", onScrollCheck, { passive: true });
      };

      if (forcePopup) {
        window.__startOfferPopup({});
      } else {
        timerId = setTimeout(openPopup, delayMs);
        window.addEventListener("scroll", onScrollCheck, { passive: true });
      }

      closeBtn?.addEventListener("click", () => closePopup(true));
      dismissBtn?.addEventListener("click", () => closePopup(true));
      offerPopup.addEventListener("click", (e) => {
        if (e.target === offerPopup) closePopup(true);
      });

      if (offerForm) {
        window.handleLeadForm(offerForm, {
          intent: "newsletter_offer",
          source: "delayed_offer_popup",
          transactionalTemplate: "oreo_brookie_recipe",
          confirmTitle: "Request saved",
          onSuccess: () => {
            writePopupState({ subscribed: true });
            try { fetch("/api/metrics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ metric: "popup_signup" }) }); } catch {}
          },
        });
      }
    }
  }

  // Phase 9/11/14: Full-site live CMS + typography + image + What's New hydration
  const curPath = window.location.pathname || "/";
  if (!curPath.startsWith("/admin") && !curPath.startsWith("/tam-dashboard")) {
    const slugPath = (curPath.replace(/^\/+|\/+$/g, "") || "home").replace(/[^a-z0-9/_-]/gi, "-").toLowerCase();
    const blockSel = "h1,h2,h3,h4,p,div,ul,ol,article,section,figure,form,table";
    const textIdx = {};
    document.querySelectorAll("main h1, main h2, main h3, main h4, main p, main blockquote, main figcaption, main summary, main .eyebrow, main .triptych-kicker, main .triptych-price, main .price-anchor, main .btn, footer h4, footer p, footer .tiny").forEach((el) => {
      if (el.hasAttribute("data-cms-key")) return;
      if (el.closest("#cart-drawer, .ve-bar, .ve-modal-bg, .subnav, .filter-row, script, style, svg")) return;
      if (el.querySelector(blockSel)) return;
      if (!(el.textContent || "").trim()) return;
      const tag = el.tagName.toLowerCase();
      textIdx[tag] = (textIdx[tag] || 0) + 1;
      el.setAttribute("data-cms-auto", `auto:${slugPath}:${tag}:${textIdx[tag]}`);
    });
    let imgIdx = 0;
    document.querySelectorAll("main img").forEach((img) => {
      if (img.hasAttribute("data-cms-img")) return;
      if (img.closest("#cart-drawer, .testimonial-medallion")) return;
      imgIdx += 1;
      img.setAttribute("data-cms-auto-img", `autoimg:${slugPath}:${imgIdx}`);
    });

    const urlParams = new URLSearchParams(window.location.search);
    const isEdit = urlParams.get("edit") === "1";
    const isPreview = urlParams.get("preview") === "1" || isEdit;
    const loadedFonts = new Set(["Cormorant Garamond", "Montserrat"]);
    function ensureFont(ff) {
      if (!ff || loadedFonts.has(ff)) return;
      loadedFonts.add(ff);
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(ff)}:ital,wght@0,400;0,500;0,600;1,400&display=swap`;
      document.head.appendChild(l);
    }

    fetch("/api/site-content" + (isPreview ? "?preview=1" : ""))
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const content = res?.content || {};
        document.querySelectorAll("[data-cms-key], [data-cms-auto]").forEach((el) => {
          const k = el.getAttribute("data-cms-key") || el.getAttribute("data-cms-auto");
          if (!k) return;
          if (content[k]) el.textContent = content[k];
          const stRaw = content["style:" + k];
          if (stRaw) {
            try {
              const st = JSON.parse(stRaw);
              if (st.fontFamily) {
                ensureFont(st.fontFamily);
                el.style.fontFamily = `'${st.fontFamily}', sans-serif`;
              }
              if (st.fontSize) el.style.fontSize = st.fontSize;
            } catch {}
          }
        });
        document.querySelectorAll("[data-cms-img], [data-cms-auto-img]").forEach((el) => {
          const k = el.getAttribute("data-cms-img") || el.getAttribute("data-cms-auto-img");
          const v = k ? content[k] : "";
          if (v && (v.startsWith("/assets/") || v.startsWith("/media/") || v.startsWith("https://"))) {
            el.src = v;
          }
        });
        if (content.popup_enabled === "false" && !forcePopup) {
          offerPopup?.classList.remove("open");
        }
        const bioList = document.getElementById("bio-links-list");
        if (bioList) {
          if (content.bio_links_json) {
            try {
              const items = JSON.parse(content.bio_links_json);
              if (Array.isArray(items) && items.length) {
                bioList.innerHTML = items
                  .filter((it) => it && it.visible !== false && it.label && it.url)
                  .map((it) => {
                    const ext = it.url.startsWith("https://");
                    const cls = "bio-link-btn" + (it.primary ? " primary" : "");
                    const attrs = ext ? ' target="_blank" rel="noopener"' : "";
                    return `<a class="${cls}" data-biolink-id="${escapeHtml(it.id || "link")}" href="${escapeHtml(it.url)}"${attrs}><span>${escapeHtml(it.label)}</span><span>${ext ? "↗" : "→"}</span></a>`;
                  })
                  .join("");
              }
            } catch {}
          }
          const utms = getStoredUtms();
          const hasUtm = Object.keys(utms).length > 0;
          bioList.querySelectorAll("a[data-biolink-id]").forEach((a) => {
            const rawHref = a.getAttribute("href") || "";
            if (hasUtm && rawHref.startsWith("/")) {
              const u = new URL(rawHref, window.location.origin);
              Object.entries(utms).forEach(([k, v]) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
              a.setAttribute("href", u.pathname + u.search + u.hash);
            }
            a.addEventListener("click", () => {
              if (isPreview) return;
              const bid = a.getAttribute("data-biolink-id") || "link";
              const payload = JSON.stringify({ metric: "biolink:" + bid });
              try {
                if (navigator.sendBeacon) {
                  navigator.sendBeacon("/api/metrics", new Blob([payload], { type: "application/json" }));
                } else {
                  fetch("/api/metrics", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true });
                }
              } catch {}
            });
          });
        }
      })
      .catch(() => {});

    if (isEdit) {
      const ve = document.createElement("script");
      ve.src = "/assets/js/visual-edit.js?v=3";
      document.body.appendChild(ve);
    }

    if (curPath === "/") {
      fetch("/api/whats-new" + (isPreview ? "?preview=1" : ""))
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          const m = (res?.months || [])[0];
          if (!m) return;
          const mLabel = document.getElementById("wn-spotlight-month");
          const sTitle = document.getElementById("wn-spotlight-title");
          const sStory = document.getElementById("wn-spotlight-story");
          const sImg = document.getElementById("wn-spotlight-img");
          const sCap = document.getElementById("wn-spotlight-caption");
          const sCta = document.getElementById("wn-spotlight-cta");
          const sPills = document.getElementById("wn-spotlight-pills");
          if (mLabel && m.month_label) mLabel.textContent = "This Month at CakeHouse • " + m.month_label;
          if (sTitle && m.title) sTitle.textContent = m.title;
          if (sStory && m.story_text) sStory.textContent = m.story_text;
          if (sImg && m.photo_url) { sImg.src = m.photo_url; if (m.photo_alt) { sImg.alt = m.photo_alt; if (sCap) sCap.textContent = m.photo_alt; } }
          if (sCta && m.cta_label && m.cta_url && (m.cta_url.startsWith("/") || m.cta_url.startsWith("https://"))) {
            sCta.textContent = m.cta_label;
            sCta.href = m.cta_url;
          }
          if (sPills) {
            const pills = [m.box_flavour, m.flash_sale_dates, m.class_dates, m.show_dates].filter(Boolean);
            if (pills.length) sPills.innerHTML = pills.map((p) => `<span class="badge">${escapeHtml(p)}</span>`).join("");
          }
          const tEl = document.querySelector('[data-cms-key="flash_sales_title"]');
          const cEl = document.querySelector('[data-cms-key="flash_sales_copy"]');
          if (tEl && m.title) tEl.textContent = (m.month_label ? m.month_label + ": " : "") + m.title;
          if (cEl && m.story_text) cEl.textContent = m.story_text;
        })
        .catch(() => {});
    }

    // Privacy-safe page view counter (no PII, no cookies)
    if (!isPreview) {
      try {
        fetch("/api/metrics", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ metric: "pv:" + curPath }),
        });
      } catch {}
    }
  }
})();

// Footer Community List signup (excluded on /weddings/)
document.addEventListener("DOMContentLoaded", () => {
  const fClub = document.getElementById("footer-club-form");
  if (fClub && window.handleLeadForm) {
    window.handleLeadForm(fClub, {
      intent: "community_club",
      source: "footer_signup",
      transactionalTemplate: "community_welcome",
      confirmTitle: "You're on the list",
    });
  }
});
