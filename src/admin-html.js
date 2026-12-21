export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CakeHouse Studio Admin | The CakeHouse Bakery</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/css/site.css?v=8" />
  <style>
    .adm-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    @media (min-width: 760px) { .adm-cards { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .adm-card-btn {
      display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between;
      text-align: left; padding: 18px; min-height: 112px; background: #fff;
      border: 1.5px solid var(--border); cursor: pointer; font-family: var(--sans);
      transition: border-color .15s, background .15s;
    }
    .adm-card-btn:hover, .adm-card-btn.active { border-color: var(--sage); background: var(--sage-light); }
    .adm-card-btn strong { font-family: var(--serif); font-size: 1.35rem; font-weight: 500; color: var(--ink); }
    .adm-card-btn span.sub { font-size: 11px; color: var(--muted); margin-top: 4px; }
    .adm-panel { display: none; margin-top: 24px; }
    .adm-panel.active { display: block; }
    .adm-btn-lg { min-height: 44px; padding: 10px 16px; font-size: 12px; }
    .adm-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .adm-field label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--ink); }
    .adm-field input, .adm-field textarea, .adm-field select {
      width: 100%; padding: 11px 12px; border: 1px solid var(--border); font-family: var(--sans); font-size: 14px; background: #fff;
    }
    .media-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    @media (min-width: 760px) { .media-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .media-item { border: 1px solid var(--border); background: #fff; padding: 10px; }
    .media-item img { width: 100%; aspect-ratio: 1/1; object-fit: cover; }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/">
        <img src="/assets/images/logo.jpg" width="44" height="44" alt="The CakeHouse Bakery logo" />
        <span>
          <span class="brand-name">The CakeHouse</span>
          <span class="brand-sub">Studio Admin</span>
        </span>
      </a>
      <div class="header-actions">
        <a href="/?preview=1" target="_blank" rel="noopener" class="btn btn-sm btn-outline">Preview Site</a>
        <a href="/cdn-cgi/access/logout" class="btn btn-sm">Sign out</a>
      </div>
    </div>
  </header>

  <main>
    <section class="section-tight" style="border-bottom:1px solid var(--border);background:var(--sage-light);">
      <div class="container flex-between">
        <div>
          <div class="eyebrow">CakeHouse Studio • Private Admin</div>
          <h1 class="mt-1" style="font-size:clamp(1.85rem,4vw,2.75rem);">Manage Your Bakery</h1>
          <p class="small mt-1">Simple, locked-layout tools to update words, prices, photos, classes, blog stories, and inquiries.</p>
        </div>
        <span id="tam-binding-status" class="badge">Checking status...</span>
      </div>
    </section>

    <section class="section-tight">
      <div class="container">
        <div class="adm-cards" role="tablist" aria-label="Admin sections">
          <button type="button" class="adm-card-btn active" data-panel="panel-inquiries"><strong>New Inquiries</strong><span class="sub">Weddings, cakes &amp; waitlists</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-website"><strong>Update Website</strong><span class="sub">Words, prices, SEO &amp; undo</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-classes"><strong>Classes &amp; Seats</strong><span class="sub">Quick-add class dates</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-box"><strong>Baker’s Box</strong><span class="sub">Monthly treats &amp; pricing</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-flash"><strong>Flash Sales</strong><span class="sub">Announce Norwood drops</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-photos"><strong>Photos</strong><span class="sub">Upload &amp; reuse library</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-blog"><strong>Blog</strong><span class="sub">Draft, preview &amp; publish</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-numbers"><strong>Numbers</strong><span class="sub">Privacy-safe page stats</span></button>
        </div>

        <!-- 1. NEW INQUIRIES -->
        <div id="panel-inquiries" class="adm-panel active">
          <div class="grid grid-3">
            <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Mailbox &amp; Reply Alerts</h3><p class="small">Automatic email replies and inbox alerts stay paused until launch.</p></div></div>
            <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Online Checkout (Store)</h3><p class="small">Baker’s Box subscriptions &amp; class seat checkouts connect after store setup.</p></div></div>
            <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Monthly Email List</h3><p class="small">Campaign sending connects after list import &amp; launch.</p></div></div>
          </div>

          <div id="gold-rule" class="note mt-3">
            <strong>Proposed GOLD Customer Criteria (for Tam to confirm):</strong> Booked wedding client, <strong>3+ Baker’s Boxes</strong>, <strong>2+ classes</strong>, or <strong>$300+ lifetime spend</strong>.
          </div>

          <div id="tam-metrics" class="grid grid-4 mt-3">
            <div class="pipeline-step"><strong>Total Contacts</strong><span id="m-contacts">0</span></div>
            <div class="pipeline-step"><strong>Wedding Inquiries</strong><span id="m-weddings">0</span></div>
            <div class="pipeline-step"><strong>GOLD Customers</strong><span id="m-gold">0</span></div>
            <div class="pipeline-step"><strong>Marketing Subscribed</strong><span id="m-subs">0</span></div>
          </div>

          <div class="card mt-3" style="padding:18px;">
            <div class="flex-between">
              <strong>Quick Wedding Reply Template</strong>
              <button type="button" id="copy-reply-tpl" class="btn btn-sm btn-outline adm-btn-lg">Copy Reply Text</button>
            </div>
            <p id="wedding-reply-tpl" class="small mt-1" style="margin-bottom:0;">Hi! Thank you so much for reaching out about your wedding cake. Your date is open on my calendar — I’d love to send over tasting box details and chat about your vision, servings, and favourite flavours. Warmly, Tammy</p>
          </div>

          <div id="tam-inquiries-wrap" class="table-wrap mt-3">
            <table class="clean">
              <thead>
                <tr><th>Ref</th><th>Who</th><th>Type &amp; Date</th><th>Marketing</th><th>Stage / Status</th></tr>
              </thead>
              <tbody id="tam-inquiries-body">
                <tr><td colspan="5" class="small">No inquiries yet.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 2. UPDATE WEBSITE (Draft -> Preview -> Publish + Autosave + Undo) -->
        <div id="panel-website" class="adm-panel">
          <div class="card" style="padding:22px;">
            <div class="flex-between">
              <div>
                <h2 style="font-size:1.6rem;">Update Website Words, Prices &amp; SEO</h2>
                <p class="small">Layout and fonts stay locked so your site always looks editorial. Changes autosave as a draft until you tap Publish.</p>
              </div>
              <a href="/?preview=1" target="_blank" rel="noopener" class="btn btn-outline adm-btn-lg">Preview Drafts →</a>
            </div>
            <div class="grid grid-2 mt-3">
              <div>
                <div class="adm-field">
                  <label for="cms-key-select">Section to Edit</label>
                  <select id="cms-key-select">
                    <option value="hero_headline">Homepage Headline</option>
                    <option value="hero_subhead">Homepage Subhead</option>
                    <option value="weddings_price">Weddings Price Anchor</option>
                    <option value="weddings_desc">Weddings Description</option>
                    <option value="box_price">Baker's Box Price Anchor</option>
                    <option value="box_desc">Baker's Box Description</option>
                    <option value="box_contents">Baker's Box Monthly Contents</option>
                    <option value="school_price">CakeHouse School Price Anchor</option>
                    <option value="school_desc">CakeHouse School Description</option>
                    <option value="classes_next_note">Next Class Dates &amp; Seats</option>
                    <option value="flash_sales_title">Flash Sale Headline</option>
                    <option value="flash_sales_copy">Flash Sale Announcement</option>
                    <option value="flavours_note">Flavours Menu Note</option>
                    <option value="testimonial_1">Featured Client Quote</option>
                    <option value="seo_home_title">SEO: Home Page Title (max 65 chars)</option>
                    <option value="seo_home_desc">SEO: Home Page Description (max 155 chars)</option>
                    <option value="seo_weddings_title">SEO: Weddings Page Title (max 65 chars)</option>
                    <option value="seo_weddings_desc">SEO: Weddings Description (max 155 chars)</option>
                  </select>
                </div>
                <div class="adm-field">
                  <label for="cms-value-input">Your Text</label>
                  <textarea id="cms-value-input" rows="4" placeholder="Type your update here..."></textarea>
                  <span id="cms-status-msg" class="tiny">Drafts autosave shortly after you stop typing.</span>
                </div>
                <div class="flex-gap">
                  <button type="button" id="cms-save-draft" class="btn btn-outline adm-btn-lg">Save Draft</button>
                  <button type="button" id="cms-publish" class="btn btn-sage adm-btn-lg">Publish Live</button>
                </div>
              </div>
              <div>
                <strong style="font-size:12px;text-transform:uppercase;letter-spacing:.08em;">Undo / Version History</strong>
                <div id="cms-versions-list" class="mt-2" style="max-height:280px;overflow-y:auto;border:1px solid var(--border);padding:10px;background:var(--surface);">
                  <p class="small">No saved versions yet.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. CLASSES & SEATS -->
        <div id="panel-classes" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Quick Template: Add a Class Date</h2>
            <p class="small mt-1">Updates your School page right away. Online seat checkout connects after store setup.</p>
            <div class="grid grid-2 mt-3">
              <div class="adm-field"><label for="tpl-class-name">Class Name</label><input id="tpl-class-name" placeholder="e.g. Spring Floral Sugar Cookies" /></div>
              <div class="adm-field"><label for="tpl-class-date">Date, Time &amp; Seats</label><input id="tpl-class-date" placeholder="e.g. Sat May 16, 1–3 PM • 12 seats at Norwood Town Hall" /></div>
            </div>
            <button type="button" id="tpl-class-publish" class="btn btn-sage adm-btn-lg">Publish Class Update</button>
            <span id="tpl-class-msg" class="small" style="margin-left:10px;"></span>
          </div>
        </div>

        <!-- 4. BAKER'S BOX -->
        <div id="panel-box" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">The Baker’s Box Summary</h2>
            <p class="small mt-1">Update what goes inside this month’s box. Subscriptions and gift checkout connect after store setup.</p>
            <div class="adm-field mt-3"><label for="tpl-box-contents">This Month’s Box Treats</label><textarea id="tpl-box-contents" rows="3" placeholder="6 giant stuffed cookies + 6 fudge brownies (Classic, Non-Celiac GF +$6, or Vegan-Friendly)"></textarea></div>
            <button type="button" id="tpl-box-publish" class="btn btn-sage adm-btn-lg">Publish Box Update</button>
            <span id="tpl-box-msg" class="small" style="margin-left:10px;"></span>
          </div>
        </div>

        <!-- 5. FLASH SALES -->
        <div id="panel-flash" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Quick Template: Announce a Flash Sale</h2>
            <p class="small mt-1">Updates the What’s New &amp; Flash Sales card on your homepage.</p>
            <div class="adm-field mt-3"><label for="tpl-flash-title">Flash Sale Headline</label><input id="tpl-flash-title" placeholder="e.g. Saturday Cinnamon Bun Pop-Up" /></div>
            <div class="adm-field"><label for="tpl-flash-copy">Details &amp; Pickup Window</label><textarea id="tpl-flash-copy" rows="3" placeholder="e.g. Fresh brioche cinnamon buns &amp; market cookies ready this Saturday 10–1 in Norwood. Message to reserve."></textarea></div>
            <button type="button" id="tpl-flash-publish" class="btn btn-sage adm-btn-lg">Publish Flash Sale</button>
            <span id="tpl-flash-msg" class="small" style="margin-left:10px;"></span>
          </div>
        </div>

        <!-- 6. PHOTOS -->
        <div id="panel-photos" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Photos Library</h2>
            <p class="small mt-1">Upload from your phone — photos automatically resize and compress before saving.</p>
            <div class="grid grid-2 mt-3">
              <div class="adm-field"><label for="media-file">Choose Photo</label><input id="media-file" type="file" accept="image/*" /></div>
              <div class="adm-field"><label for="media-alt">Describe This Photo (for search &amp; accessibility)</label><input id="media-alt" placeholder="e.g. Three-tier white buttercream wedding cake with blush roses" /></div>
            </div>
            <button type="button" id="media-upload-btn" class="btn btn-sage adm-btn-lg">Upload Photo</button>
            <span id="media-msg" class="small" style="margin-left:10px;"></span>
            <hr class="divider" />
            <div class="flex-between">
              <strong>Saved Photos</strong>
              <input id="media-search" type="search" placeholder="Search photos..." style="padding:8px 10px;border:1px solid var(--border);max-width:240px;" />
            </div>
            <div id="media-grid" class="media-grid mt-2"><p class="small">No uploaded photos yet.</p></div>
          </div>
        </div>

        <!-- 7. BLOG -->
        <div id="panel-blog" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Blog Stories</h2>
            <p class="small mt-1">Write wedding stories, seasonal menus, or baking tips. Save as draft first or publish live.</p>
            <input type="hidden" id="blog-id" />
            <div class="grid grid-2 mt-3">
              <div class="adm-field"><label for="blog-title">Story Title</label><input id="blog-title" placeholder="e.g. Choosing Your Summer Wedding Cake Flavours" /></div>
              <div class="adm-field"><label for="blog-cat">Category</label><select id="blog-cat"><option>Weddings</option><option>Baker's Box</option><option>Classes</option><option>Studio News</option></select></div>
            </div>
            <div class="grid grid-2">
              <div class="adm-field"><label for="blog-img">Featured Photo Link (optional — copy from Photos)</label><input id="blog-img" placeholder="/media/..." /></div>
              <div class="adm-field"><label for="blog-alt">Featured Photo Description</label><input id="blog-alt" placeholder="Short description of the photo" /></div>
            </div>
            <div class="adm-field"><label for="blog-excerpt">Short Summary</label><input id="blog-excerpt" placeholder="1–2 sentence preview" /></div>
            <div class="adm-field"><label for="blog-body">Story Text</label><textarea id="blog-body" rows="5" placeholder="Write your story..."></textarea></div>
            <div class="flex-gap">
              <button type="button" id="blog-save-draft" class="btn btn-outline adm-btn-lg">Save Draft</button>
              <button type="button" id="blog-publish" class="btn btn-sage adm-btn-lg">Publish Story</button>
              <button type="button" id="blog-reset" class="btn btn-outline adm-btn-lg">Clear Form</button>
            </div>
            <span id="blog-msg" class="small mt-2" style="display:block;"></span>
            <hr class="divider" />
            <div id="blog-list"><p class="small">No blog stories saved yet.</p></div>
          </div>
        </div>

        <!-- 8. NUMBERS & OLD LINKS -->
        <div id="panel-numbers" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Numbers (Last 30 Days • Privacy-Safe)</h2>
            <p class="small mt-1">Simple page and form counts with zero personal tracking.</p>
            <div id="numbers-summary" class="grid grid-3 mt-3"><p class="small">Loading stats...</p></div>
            <hr class="divider" />
            <details>
              <summary style="cursor:pointer;font-weight:600;">Old Website Links Ready for Launch Redirects (thecakehousebakery.ca → thecakehouse.ca)</summary>
              <p class="small mt-1">All old Wix pages (<code>/items/pricing</code>, <code>/services-5</code>, <code>/shop</code>, <code>/courses</code>, <code>/about-3</code>, <code>/about-5</code>, <code>/contact-4</code>, and 10 wedding <code>/post/*</code> stories) are mapped in <code>_redirects</code> to activate at launch.</p>
            </details>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container flex-between">
      <span class="small">The CakeHouse Studio Admin</span>
      <a href="/cdn-cgi/access/logout" class="small">Sign out</a>
    </div>
  </footer>

  <script src="/assets/js/site.js?v=8"></script>
  <script>
    (function () {
      const cardBtns = document.querySelectorAll(".adm-card-btn");
      const panels = document.querySelectorAll(".adm-panel");
      cardBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          cardBtns.forEach((b) => b.classList.remove("active"));
          panels.forEach((p) => p.classList.remove("active"));
          btn.classList.add("active");
          document.getElementById(btn.getAttribute("data-panel"))?.classList.add("active");
        });
      });

      const badge = document.getElementById("tam-binding-status");
      const tbody = document.getElementById("tam-inquiries-body");
      let cmsCache = {};

      async function loadHealthAndInquiries() {
        try {
          const h = await fetch("/api/health").then((r) => r.json());
          badge.textContent = "DB: " + (h.bindings?.db ? "ready" : "off") + " • Photos: " + (h.bindings?.uploads ? "ready" : "off") + " • Email: paused";
          badge.classList.add(h.bindings?.db ? "badge-sage" : "badge-blush");
          if (!h.bindings?.db) return;

          const data = await fetch("/api/admin/summary").then((r) => r.json());
          if (!data.ok) return;
          document.getElementById("m-contacts").textContent = data.counts?.total_contacts ?? 0;
          document.getElementById("m-weddings").textContent = data.counts?.weddingInquiries ?? 0;
          document.getElementById("m-gold").textContent = data.counts?.goldContacts ?? 0;
          document.getElementById("m-subs").textContent = data.counts?.marketing_subscribers ?? 0;
          if (!data.inquiries.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="small">No inquiries yet.</td></tr>';
            return;
          }
          tbody.innerHTML = data.inquiries.map((row) =>
            "<tr><td>#" + row.id + "</td><td><strong>" + (row.first_name || "Friend") + "</strong><br><span class='tiny'>" + (row.email || "") + "</span></td><td>" +
            row.inquiry_type + (row.event_date ? " • " + row.event_date : "") + "</td><td>" +
            (row.email_marketing_consent ? "Subscribed" : "Service only") + "</td><td>" + (row.wedding_stage || row.status) + "</td></tr>"
          ).join("");
        } catch {
          badge.textContent = "Status unavailable";
        }
      }

      document.getElementById("copy-reply-tpl")?.addEventListener("click", () => {
        const txt = document.getElementById("wedding-reply-tpl")?.textContent || "";
        navigator.clipboard?.writeText(txt);
        window.showToast?.("Reply template copied.");
      });

      const keySel = document.getElementById("cms-key-select");
      const valInput = document.getElementById("cms-value-input");
      const cmsMsg = document.getElementById("cms-status-msg");
      const verList = document.getElementById("cms-versions-list");

      async function loadCms() {
        const res = await fetch("/api/admin/cms").then((r) => r.json()).catch(() => null);
        if (!res?.ok) return;
        cmsCache = {};
        (res.items || []).forEach((it) => { cmsCache[it.key] = it; });
        syncCmsField();
        if (!res.versions?.length) {
          verList.innerHTML = '<p class="small">No saved versions yet.</p>';
        } else {
          verList.innerHTML = res.versions.map((v) =>
            "<div style='padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:8px;align-items:center;'>" +
            "<div><strong style='font-size:11px;'>" + v.content_key + "</strong> <span class='tiny'>(" + v.status + ")</span><div class='tiny'>" + String(v.value).slice(0, 70) + "</div></div>" +
            "<button type='button' class='btn btn-sm btn-outline' data-restore-id='" + v.id + "' data-restore-key='" + v.content_key + "'>Undo</button></div>"
          ).join("");
          verList.querySelectorAll("[data-restore-id]").forEach((b) => {
            b.addEventListener("click", async () => {
              const r = await fetch("/api/admin/cms", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ key: b.getAttribute("data-restore-key"), action: "restore", version_id: Number(b.getAttribute("data-restore-id")) }),
              }).then((x) => x.json());
              if (r.ok) { window.showToast?.("Version restored."); loadCms(); }
            });
          });
        }
      }

      function syncCmsField() {
        const cur = cmsCache[keySel.value];
        valInput.value = cur ? (cur.draft_value ?? cur.value ?? "") : "";
      }
      keySel?.addEventListener("change", syncCmsField);

      async function saveCms(action) {
        const val = valInput.value.trim();
        if (!val) return;
        cmsMsg.textContent = action === "publish" ? "Publishing..." : "Saving draft...";
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: keySel.value, value: val, action }),
        }).then((x) => x.json()).catch(() => ({ ok: false }));
        cmsMsg.textContent = r.ok ? (action === "publish" ? "Published live!" : "Draft saved.") : (r.error || "Save failed.");
        if (r.ok) loadCms();
      }
      let autoTimer;
      valInput?.addEventListener("input", () => {
        clearTimeout(autoTimer);
        cmsMsg.textContent = "Typing...";
        autoTimer = setTimeout(() => saveCms("draft"), 1200);
      });
      document.getElementById("cms-save-draft")?.addEventListener("click", () => saveCms("draft"));
      document.getElementById("cms-publish")?.addEventListener("click", () => saveCms("publish"));

      // Quick templates
      document.getElementById("tpl-class-publish")?.addEventListener("click", async () => {
        const n = document.getElementById("tpl-class-name").value.trim();
        const d = document.getElementById("tpl-class-date").value.trim();
        if (!n || !d) return;
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: "classes_next_note", value: n + " — " + d, action: "publish" }),
        }).then((x) => x.json());
        document.getElementById("tpl-class-msg").textContent = r.ok ? "Published!" : (r.error || "Error");
      });
      document.getElementById("tpl-box-publish")?.addEventListener("click", async () => {
        const v = document.getElementById("tpl-box-contents").value.trim();
        if (!v) return;
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: "box_contents", value: v, action: "publish" }),
        }).then((x) => x.json());
        document.getElementById("tpl-box-msg").textContent = r.ok ? "Published!" : (r.error || "Error");
      });
      document.getElementById("tpl-flash-publish")?.addEventListener("click", async () => {
        const t = document.getElementById("tpl-flash-title").value.trim();
        const c = document.getElementById("tpl-flash-copy").value.trim();
        if (!t || !c) return;
        await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "flash_sales_title", value: t, action: "publish" }) });
        const r = await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "flash_sales_copy", value: c, action: "publish" }) }).then((x) => x.json());
        document.getElementById("tpl-flash-msg").textContent = r.ok ? "Published!" : (r.error || "Error");
      });

      // Photos (client-side resize + compress before upload)
      async function compressImage(file) {
        if (!file.type.startsWith("image/") || file.size < 350000) return file;
        const bmp = await createImageBitmap(file);
        const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bmp.width * scale);
        canvas.height = Math.round(bmp.height * scale);
        canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
      }
      async function loadMedia(q = "") {
        const r = await fetch("/api/admin/media?q=" + encodeURIComponent(q)).then((x) => x.json()).catch(() => null);
        const grid = document.getElementById("media-grid");
        if (!r?.ok || !r.assets?.length) { grid.innerHTML = '<p class="small">No uploaded photos yet.</p>'; return; }
        grid.innerHTML = r.assets.map((a) =>
          "<div class='media-item'><img src='/" + a.r2_key + "' alt='" + a.alt_text.replace(/'/g, "&#39;") + "' />" +
          "<div class='tiny mt-1'>" + a.alt_text + "</div>" +
          "<button type='button' class='btn btn-sm btn-outline btn-block mt-1' data-copy-url='/" + a.r2_key + "'>Copy Photo Link</button></div>"
        ).join("");
        grid.querySelectorAll("[data-copy-url]").forEach((b) => {
          b.addEventListener("click", () => {
            navigator.clipboard?.writeText(b.getAttribute("data-copy-url"));
            window.showToast?.("Photo link copied.");
          });
        });
      }
      document.getElementById("media-upload-btn")?.addEventListener("click", async () => {
        const fEl = document.getElementById("media-file");
        const alt = document.getElementById("media-alt").value.trim();
        const msg = document.getElementById("media-msg");
        if (!fEl.files?.[0] || !alt) { msg.textContent = "Choose a photo and add a description first."; return; }
        msg.textContent = "Compressing & uploading...";
        const compressed = await compressImage(fEl.files[0]);
        const fd = new FormData();
        fd.append("file", compressed);
        fd.append("alt_text", alt);
        const r = await fetch("/api/admin/media", { method: "POST", body: fd }).then((x) => x.json());
        msg.textContent = r.ok ? "Uploaded!" : (r.error || "Upload failed");
        if (r.ok) { fEl.value = ""; document.getElementById("media-alt").value = ""; loadMedia(); }
      });
      document.getElementById("media-search")?.addEventListener("input", (e) => loadMedia(e.target.value));

      // Blog CMS
      async function loadBlog() {
        const r = await fetch("/api/admin/blog").then((x) => x.json()).catch(() => null);
        const list = document.getElementById("blog-list");
        if (!r?.ok || !r.posts?.length) { list.innerHTML = '<p class="small">No blog stories saved yet.</p>'; return; }
        list.innerHTML = r.posts.map((p) =>
          "<div style='padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:10px;align-items:center;'>" +
          "<div><strong>" + p.title + "</strong> <span class='badge'>" + p.status + "</span><div class='tiny'>" + p.category + "</div></div>" +
          "<button type='button' class='btn btn-sm btn-outline' data-del-blog='" + p.id + "'>Delete</button></div>"
        ).join("");
        list.querySelectorAll("[data-del-blog]").forEach((b) => {
          b.addEventListener("click", async () => {
            await fetch("/api/admin/blog/" + b.getAttribute("data-del-blog"), { method: "DELETE" });
            loadBlog();
          });
        });
      }
      async function saveBlog(status) {
        const payload = {
          id: Number(document.getElementById("blog-id").value) || undefined,
          title: document.getElementById("blog-title").value.trim(),
          category: document.getElementById("blog-cat").value,
          featured_image_url: document.getElementById("blog-img").value.trim(),
          featured_image_alt: document.getElementById("blog-alt").value.trim(),
          excerpt: document.getElementById("blog-excerpt").value.trim(),
          body: document.getElementById("blog-body").value.trim(),
          status,
        };
        const r = await fetch("/api/admin/blog", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).then((x) => x.json());
        document.getElementById("blog-msg").textContent = r.ok ? (status === "published" ? "Story published!" : "Draft saved.") : (r.error || "Save failed");
        if (r.ok) loadBlog();
      }
      document.getElementById("blog-save-draft")?.addEventListener("click", () => saveBlog("draft"));
      document.getElementById("blog-publish")?.addEventListener("click", () => saveBlog("published"));
      document.getElementById("blog-reset")?.addEventListener("click", () => {
        ["blog-id", "blog-title", "blog-img", "blog-alt", "blog-excerpt", "blog-body"].forEach((id) => { document.getElementById(id).value = ""; });
      });

      // Numbers (privacy-safe stats)
      async function loadNumbers() {
        const r = await fetch("/api/admin/analytics").then((x) => x.json()).catch(() => null);
        const el = document.getElementById("numbers-summary");
        if (!r?.ok) { el.innerHTML = '<p class="small">Stats unavailable.</p>'; return; }
        const pv = Object.entries(r.pageViews || {}).map(([k, v]) => k + ": " + v).join("<br>") || "No views recorded yet";
        const fs = Object.entries(r.formSubmits || {}).map(([k, v]) => k + ": " + v).join("<br>") || "No submits yet";
        el.innerHTML =
          "<div class='pipeline-step'><strong>Page Views</strong><div class='small mt-1'>" + pv + "</div></div>" +
          "<div class='pipeline-step'><strong>Form Submits</strong><div class='small mt-1'>" + fs + "</div></div>" +
          "<div class='pipeline-step'><strong>Popup Signups</strong><div class='small mt-1'>" + (r.popupSignups || 0) + "</div></div>";
      }

      loadHealthAndInquiries();
      loadCms();
      loadMedia();
      loadBlog();
      loadNumbers();
    })();
  </script>
</body>
</html>
`;
