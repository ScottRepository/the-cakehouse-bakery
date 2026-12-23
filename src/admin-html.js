export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CakeHouse Studio Admin | The CakeHouse Bakery</title>
  <link rel="icon" type="image/jpeg" href="/assets/images/logo.jpg" />
  <link rel="apple-touch-icon" href="/assets/images/logo.jpg" />
  <meta name="robots" content="noindex, nofollow" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/css/site.css?v=14" />
  <style>
    .adm-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    @media (min-width: 760px) { .adm-cards { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
    .prod-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px; border-bottom:1px solid var(--border); flex-wrap:wrap; }
    .prod-thumb { width:54px; height:54px; object-fit:cover; border:1px solid var(--border); flex-shrink:0; }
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
        <div class="card" style="padding:18px;margin-bottom:16px;background:var(--surface);">
          <div class="flex-between">
            <div class="grid grid-4" style="flex:1;gap:10px;">
              <div class="pipeline-step"><strong>Products</strong><span id="home-prod-count">0 live / 0 draft</span></div>
              <div class="pipeline-step"><strong>Classes</strong><span id="home-class-count">0</span></div>
              <div class="pipeline-step"><strong>New Inquiries</strong><span id="home-inq-count">0</span></div>
              <div class="pipeline-step"><strong>What’s New</strong><span id="home-wn-status">Default</span></div>
            </div>
            <div class="flex-gap">
              <button type="button" class="btn btn-sage adm-btn-lg" data-jump-panel="panel-products">+ Add Product</button>
              <button type="button" class="btn btn-outline adm-btn-lg" data-jump-panel="panel-whats-new" id="quick-new-month">+ New Month</button>
              <button type="button" class="btn btn-outline adm-btn-lg" data-jump-panel="panel-classes">+ Add Class</button>
              <a href="/?edit=1" class="btn btn-sage adm-btn-lg">Edit Site Visually →</a>
            </div>
          </div>
        </div>

        <div class="adm-cards" role="tablist" aria-label="Admin sections">
          <button type="button" class="adm-card-btn active" data-panel="panel-inquiries"><strong>New Inquiries</strong><span class="sub">Weddings, cakes &amp; waitlists</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-products" id="card-all-products"><strong>Products</strong><span class="sub">Catalogue, prices &amp; drafts</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-products" id="card-recipes-only"><strong>Recipes</strong><span class="sub">Add, price, reorder &amp; hide</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-whats-new"><strong>What’s New</strong><span class="sub">This month at CakeHouse</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-website"><strong>Update Website</strong><span class="sub">Words, popup, SEO &amp; undo</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-classes"><strong>Classes &amp; Seats</strong><span class="sub">Quick-add class dates</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-box"><strong>Baker’s Box</strong><span class="sub">Monthly treats &amp; pricing</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-flash"><strong>Flash Sales</strong><span class="sub">Announce Norwood drops</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-photos"><strong>Photos</strong><span class="sub">Upload &amp; reuse library</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-blog"><strong>Blog</strong><span class="sub">Draft, preview &amp; publish</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-testimonials"><strong>Testimonials</strong><span class="sub">Word on the Street</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-bio-links"><strong>Bio Links</strong><span class="sub">@thecakehouse.ca /links/</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-numbers"><strong>Numbers</strong><span class="sub">50-box goal &amp; stats</span></button>
          <button type="button" class="adm-card-btn" data-panel="panel-test-checklist"><strong>Test Checklist</strong><span class="sub">Scott walkthrough</span></button>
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

        <!-- 1B. PRODUCTS CATALOGUE -->
        <div id="panel-products" class="adm-panel">
          <div class="card" style="padding:22px;">
            <div class="flex-between">
              <div>
                <h2 style="font-size:1.6rem;">Products &amp; Offerings Catalogue</h2>
                <p class="small">Manage Baker’s Box, Classes, Pickup Drops, Recipes, and Sweet Table items. Checkout links connect to Shopify after store setup (Weddings stay inquiry-led).</p>
              </div>
              <button type="button" id="prod-reset-btn" class="btn btn-outline adm-btn-lg">+ New Product</button>
            </div>
            <input type="hidden" id="prod-id" />
            <div class="grid grid-3 mt-3">
              <div class="adm-field"><label for="prod-name">Product Name</label><input id="prod-name" placeholder="e.g. Maple Pecan Cinnamon Buns" /></div>
              <div class="adm-field"><label for="prod-cat">Category</label><select id="prod-cat"><option>Box</option><option>Class</option><option>Pickup Drop</option><option>Recipe</option><option>Tasting Box</option><option>Custom &amp; Sweet Table</option><option>Wayward Add-On</option><option>Gift Card</option><option>Other</option></select></div>
              <div class="adm-field"><label for="prod-price">Price</label><input id="prod-price" placeholder="e.g. $26.00 CAD" /></div>
              <div class="adm-field"><label for="prod-fulfil">Fulfilment</label><select id="prod-fulfil"><option value="ship">Ship Canada-wide</option><option value="pickup">Norwood pickup</option><option value="class_seat">Class seat</option><option value="digital">Digital / Recipe</option><option value="inquiry">Inquiry only</option></select></div>
              <div class="adm-field"><label for="prod-variants">Variants / Options</label><input id="prod-variants" placeholder="e.g. Classic | Gluten-Friendly +$6" /></div>
              <div class="adm-field"><label for="prod-seats">Inventory / Seats</label><input id="prod-seats" type="number" min="0" placeholder="Optional" /></div>
              <div class="adm-field"><label for="prod-dates">Class / Pickup Dates</label><input id="prod-dates" placeholder="Optional (if class or drop)" /></div>
              <div class="adm-field"><label for="prod-order">Sort Order (1 = first)</label><input id="prod-order" type="number" min="1" value="90" /></div>
              <div class="adm-field"><label for="prod-photo">Photo Link (or upload below)</label><input id="prod-photo" placeholder="/media/... or /assets/images/..." /></div>
              <div class="adm-field"><label for="prod-alt">Photo Description (Alt Text)</label><input id="prod-alt" placeholder="Describe the photo" /></div>
            </div>
            <div class="grid grid-2">
              <div class="adm-field"><label for="prod-desc">Description</label><textarea id="prod-desc" rows="2" placeholder="Short plain-language description"></textarea></div>
              <div class="adm-field">
                <label for="prod-file">Upload Photo from Phone (auto-compressed)</label>
                <input id="prod-file" type="file" accept="image/*" />
                <div class="grid grid-3 mt-1" style="gap:8px;">
                  <input id="prod-sh-url" placeholder="Shopify URL (later)" />
                  <input id="prod-sh-handle" placeholder="Shopify Handle" />
                  <input id="prod-sh-sku" placeholder="SKU" />
                </div>
              </div>
            </div>
            <div class="flex-gap">
              <button type="button" id="prod-save-draft" class="btn btn-outline adm-btn-lg">Save Draft</button>
              <button type="button" id="prod-publish" class="btn btn-sage adm-btn-lg">Publish Live</button>
              <a href="/shop/?preview=1" target="_blank" rel="noopener" class="btn btn-outline adm-btn-lg">Preview Shop →</a>
              <button type="button" class="btn btn-outline adm-btn-lg" disabled title="Connects after store setup">Connect Shopify (After Setup)</button>
            </div>
            <span id="prod-msg" class="small mt-2" style="display:block;"></span>
            <hr class="divider" />
            <div id="prod-list"><p class="small">Loading products...</p></div>
          </div>
        </div>

        <!-- 1C. WHAT'S NEW — THIS MONTH AT CAKEHOUSE -->
        <div id="panel-whats-new" class="adm-panel">
          <div class="card" style="padding:22px;">
            <div class="flex-between">
              <div>
                <h2 style="font-size:1.6rem;">This Month at CakeHouse</h2>
                <p class="small">Manage your monthly homepage highlight, flash-sale dates, box flavour, and recipe of the month.</p>
              </div>
              <button type="button" id="wn-new-month-btn" class="btn btn-outline adm-btn-lg">+ New Month (Prefill)</button>
            </div>
            <input type="hidden" id="wn-id" />
            <div class="grid grid-2 mt-3">
              <div class="adm-field"><label for="wn-month">Month Label</label><input id="wn-month" placeholder="e.g. January 2027" /></div>
              <div class="adm-field"><label for="wn-title">Headline</label><input id="wn-title" placeholder="e.g. Winter Warmers &amp; Cinnamon Bun Drops" /></div>
              <div class="adm-field"><label for="wn-photo">Photo Link (or upload from phone below)</label><input id="wn-photo" placeholder="/assets/images/hero-cakehouse.jpg" /></div>
              <div class="adm-field"><label for="wn-alt">Photo Description (Alt Text)</label><input id="wn-alt" placeholder="Describe the photo" /></div>
              <div class="adm-field"><label for="wn-file">Upload New Promo Photo (Phone)</label><input id="wn-file" type="file" accept="image/*" /></div>
              <div class="adm-field">
                <label for="wn-cta-preset">Where Should the Button Go?</label>
                <select id="wn-cta-preset">
                  <option value="">Choose a page or paste custom link...</option>
                  <option value="/bakers-box/|Join Baker's Box Waitlist →">The Baker’s Box (/bakers-box/)</option>
                  <option value="/shop/|Shop &amp; Pickup Drops →">Shop &amp; Pickup (/shop/)</option>
                  <option value="/classes/|See Classes &amp; Recipes →">CakeHouse School (/classes/)</option>
                  <option value="/shows/|See Shows &amp; Markets →">Shows &amp; Markets (/shows/)</option>
                  <option value="/weddings/#check-date|Check Your Wedding Date →">Weddings (/weddings/#check-date)</option>
                  <option value="/#home-brookie-form|Get Free Recipe →">Free Recipe / List Signup</option>
                </select>
              </div>
              <div class="adm-field"><label for="wn-cta-label">Button Text (Call to Action)</label><input id="wn-cta-label" placeholder="e.g. Order This Month's Special →" /></div>
              <div class="adm-field"><label for="wn-cta-url">Button Link (Website Page or Store Link)</label><input id="wn-cta-url" placeholder="/shop/ or https://..." /></div>
              <div class="adm-field"><label for="wn-flash">Flash-Sale Dates</label><input id="wn-flash" placeholder="Optional dates" /></div>
              <div class="adm-field"><label for="wn-class">Class Dates</label><input id="wn-class" placeholder="Optional class dates" /></div>
              <div class="adm-field"><label for="wn-box">Box Flavour of the Month</label><input id="wn-box" placeholder="Optional flavour highlight" /></div>
              <div class="adm-field"><label for="wn-show">Market / Show Dates</label><input id="wn-show" placeholder="Optional market dates" /></div>
            </div>
            <div class="adm-field"><label for="wn-recipe">Recipe of the Month</label><input id="wn-recipe" placeholder="e.g. Oreo Brookie Recipe" /></div>
            <div class="adm-field"><label for="wn-story">Story Text</label><textarea id="wn-story" rows="3" placeholder="Write this month's announcement..."></textarea></div>
            <div class="flex-gap">
              <button type="button" id="wn-save-draft" class="btn btn-outline adm-btn-lg">Save Draft</button>
              <button type="button" id="wn-publish" class="btn btn-sage adm-btn-lg">Publish Live</button>
              <button type="button" id="wn-archive" class="btn btn-outline adm-btn-lg">Archive</button>
              <a href="/?preview=1" target="_blank" rel="noopener" class="btn btn-outline adm-btn-lg">Preview Home →</a>
            </div>
            <span id="wn-msg" class="small mt-2" style="display:block;"></span>
            <hr class="divider" />
            <div id="wn-list"><p class="small">No monthly highlights saved yet.</p></div>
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
              <div class="flex-gap">
                <a href="/?edit=1" class="btn btn-sage adm-btn-lg">Edit Home Visually →</a>
                <a href="/about-tam/?edit=1" class="btn btn-outline adm-btn-lg">Edit About Visually</a>
                <a href="/?preview=1" target="_blank" rel="noopener" class="btn btn-outline adm-btn-lg">Preview Drafts →</a>
              </div>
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
                    <option value="about_headline">About: Headline</option>
                    <option value="about_intro">About: Opening Paragraph</option>
                    <option value="about_ch1">About: Chapter 1 (It all started…)</option>
                    <option value="about_ch2">About: Chapter 2 (The leap)</option>
                    <option value="about_ch3">About: Chapter 3 (Home in Norwood)</option>
                    <option value="about_quote_1">About: Pull-Quote 1</option>
                    <option value="about_quote_2">About: Pull-Quote 2</option>
                    <option value="about_facts">About: Facts Bar</option>
                    <option value="img_panel_weddings">Photo: Weddings Panel</option>
                    <option value="img_panel_box">Photo: Baker's Box Panel</option>
                    <option value="img_panel_school">Photo: School Panel</option>
                    <option value="img_brookie">Photo: Flash Sales / Oreo Brookie</option>
                    <option value="img_tammy_portrait">Photo: About Tammy Portrait</option>
                    <option value="img_box_hero">Photo: Shop / Baker's Box Hero</option>
                    <option value="img_school_hero">Photo: School Classes Panel</option>
                    <option value="img_recipes_hero">Photo: School Recipes Panel</option>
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
                <hr class="divider" />
                <strong style="font-size:12px;text-transform:uppercase;letter-spacing:.08em;">Oreo Brookie Popup Settings</strong>
                <div class="grid grid-3 mt-2">
                  <div class="adm-field"><label for="pop-enabled">Popup</label><select id="pop-enabled"><option value="true">On</option><option value="false">Off</option></select></div>
                  <div class="adm-field"><label for="pop-delay">Delay (sec)</label><input id="pop-delay" type="number" min="3" max="60" value="12" /></div>
                  <div class="adm-field"><label for="pop-snooze">Snooze (days)</label><input id="pop-snooze" type="number" min="1" max="30" value="7" /></div>
                </div>
                <button type="button" id="pop-save-btn" class="btn btn-outline adm-btn-lg">Save Popup Settings</button>
                <span id="pop-save-msg" class="small" style="margin-left:8px;"></span>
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

        <!-- 7B. TESTIMONIALS -->
        <div id="panel-testimonials" class="adm-panel">
          <div class="card" style="padding:22px;">
            <h2 style="font-size:1.6rem;">Word on the Street (Testimonials)</h2>
            <p class="small mt-1">All 7 verified quotes from your original site. Add, hide, edit, or reorder.</p>
            <input type="hidden" id="testi-id" />
            <div class="grid grid-3 mt-3">
              <div class="adm-field"><label for="testi-author">Client Name</label><input id="testi-author" placeholder="e.g. Sydney H." /></div>
              <div class="adm-field"><label for="testi-context">Context</label><input id="testi-context" placeholder="e.g. Wedding Client" /></div>
              <div class="adm-field"><label for="testi-cat">Category</label><select id="testi-cat"><option value="wedding">Wedding</option><option value="cake">Cake</option><option value="cookies">Cookies</option><option value="class">Class</option><option value="general">General</option></select></div>
            </div>
            <div class="grid grid-2">
              <div class="adm-field"><label for="testi-quote">Exact Quote</label><textarea id="testi-quote" rows="2" placeholder="Paste verbatim quote..."></textarea></div>
              <div class="adm-field"><label for="testi-order">Sort Order (1 = first)</label><input id="testi-order" type="number" min="1" value="80" /></div>
            </div>
            <div class="flex-gap">
              <button type="button" id="testi-save" class="btn btn-sage adm-btn-lg">Save Testimonial</button>
              <button type="button" id="testi-reset" class="btn btn-outline adm-btn-lg">Clear</button>
            </div>
            <span id="testi-msg" class="small mt-2" style="display:block;"></span>
            <hr class="divider" />
            <div id="testi-list"><p class="small">Loading testimonials...</p></div>
          </div>
        </div>

        <!-- 8. BIO LINKS (/links/) -->
        <div id="panel-bio-links" class="adm-panel">
          <div class="card" style="padding:22px;">
            <div class="flex-between">
              <div>
                <h2 style="font-size:1.6rem;">Instagram Bio Links (@thecakehouse.ca)</h2>
                <p class="small">Add, edit, hide, or reorder the buttons on <code>/links/</code>. Draft → Preview → Publish with Undo.</p>
              </div>
              <div class="flex-gap">
                <a href="/links/?preview=1" target="_blank" rel="noopener" class="btn btn-outline adm-btn-lg">Preview /links/ →</a>
              </div>
            </div>
            <div id="bio-links-editor" class="mt-3"></div>
            <div class="flex-gap mt-3">
              <button type="button" id="bl-add-btn" class="btn btn-outline adm-btn-lg">+ Add Button</button>
              <button type="button" id="bl-draft-btn" class="btn btn-outline adm-btn-lg">Save Draft</button>
              <button type="button" id="bl-publish-btn" class="btn btn-sage adm-btn-lg">Publish Live</button>
              <button type="button" id="bl-undo-btn" class="btn btn-outline adm-btn-lg">Undo Last</button>
            </div>
            <span id="bl-msg" class="small mt-2" style="display:block;"></span>
          </div>
        </div>

        <!-- 9. NUMBERS & OLD LINKS -->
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

        <!-- 9. SCOTT-ONLY TEST CHECKLIST -->
        <div id="panel-test-checklist" class="adm-panel">
          <div class="card" style="padding:22px;">
            <span class="badge badge-blush">Scott-Only Walkthrough</span>
            <h2 class="mt-1" style="font-size:1.6rem;">Live Admin Acceptance Checklist</h2>
            <p class="small mt-1">Run these checks in order before reveal, then delete/undo any test edits so D1/R2 stay clean for Tammy.</p>
            <ol class="small mt-3" style="line-height:1.9;padding-left:20px;">
              <li><strong>Edit Price → Preview → Publish → Verify → Undo:</strong> Open <em>Update Website</em>, pick <code>School Price Anchor</code>, save draft <code>$65 / seat</code>, open <code>/?preview=1</code> (see $65), click Publish Live, verify on <code>/</code>, then click <strong>Undo</strong> in Version History to restore <code>$60 / seat</code>.</li>
              <li><strong>Add Product + Photo → Publish → Hide → Delete:</strong> Open <em>Products</em>, add a test item with a phone photo + alt text, Publish Live, verify in <code>/api/products</code>, click <strong>Hide</strong>, then click <strong>Delete</strong> to clean up.</li>
              <li><strong>What’s New Publish → Undo / Delete:</strong> Open <em>What’s New</em>, click <code>+ New Month</code>, publish test highlight, verify on <code>/</code>, then Delete to restore default.</li>
              <li><strong>Recipe / Testimonial Edit → Undo:</strong> Open <em>Recipes</em> or <em>Testimonials</em>, edit a sample item or test quote, save, then restore original / delete test row.</li>
              <li><strong>Inquiry Stage PATCH Persists:</strong> Submit 1 test inquiry with <code>scottcarpentier@gmail.com</code>, reload <code>/admin</code>, verify stage update persists, then delete that test row before reveal.</li>
            </ol>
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

  <script src="/assets/js/site.js?v=14"></script>
  <script>
    (function () {
      const cardBtns = document.querySelectorAll(".adm-card-btn");
      const panels = document.querySelectorAll(".adm-panel");
      function openPanel(panelId) {
        cardBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-panel") === panelId));
        panels.forEach((p) => p.classList.toggle("active", p.id === panelId));
      }
      cardBtns.forEach((btn) => {
        btn.addEventListener("click", () => openPanel(btn.getAttribute("data-panel")));
      });
      document.querySelectorAll("[data-jump-panel]").forEach((btn) => {
        btn.addEventListener("click", () => openPanel(btn.getAttribute("data-jump-panel")));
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
          document.getElementById("home-inq-count").textContent = data.counts?.total_inquiries ?? 0;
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

      const CMS_DEFAULTS = {
        hero_headline: "Unforgettable delights for your special moments.",
        hero_subhead: "Tantalizing flavours for your family and friends — wedding cakes to remember, a monthly Baker’s Box of bakery-quality desserts, live classes to learn and grow, and recipes to recreate at home. From “I do” to “Where did you get these?” to “I made this!” The CakeHouse is your one-stop baking partner.",
        weddings_price: "From $8 / serving",
        weddings_desc: 'Say "I do" to the cake they\'ll talk about all night.',
        box_price: "$48/mo · Custom from $85",
        box_desc: "“Where did you get these?” — monthly Baker’s Box treats & custom cakes made to order.",
        school_price: "$60 / seat",
        school_desc: 'Share a class, then say "I made this!" at home.',
        seo_home_title: "The CakeHouse Bakery | Unforgettable Delights for Your Special Moments",
        seo_home_desc: "Unforgettable delights for your special moments: wedding cakes to remember, a monthly Baker's Box to crave, classes to share, and recipes to recreate at home.",
        about_headline: "Meet Tammy",
        about_intro: "I was entirely unaware how making cupcakes for a friend’s sister’s wedding (you get that?) would change my life. I will never forget that first commission and how it got me where I am today.",
        about_ch1: "Before that wedding, I barely remembered baking — aside from making cupcakes in a jar for my own wedding as favours. I love cooking large holiday dinners, hosting dinner parties, and I have been writing a cookbook for the last few years. I’m self-taught and still take classes online and in person — the best way to learn for me is to “just do it haha”.",
        about_ch2: "After 19 years working for the Federal Government, we were left with no before- and after-school childcare for our daughter — so I took a leap of faith to be home with her. We built a dedicated health-inspected kitchen, and I kicked into high gear with both The CakeHouse and Little Tweet Heart giftware.",
        about_ch3: "We moved back to my Peterborough roots, settling in Norwood, and my husband retired from the CBSA. Together we restarted The Wayward Gent (Cocktail Mates and infusions using freeze-dried ingredients!). Being able to work from home and sit down to Sunday dinner after years of shift work means everything — and I am just getting started.",
        about_quote_1: "“Now or never.”",
        about_quote_2: "“I am blessed. And I owe it to all the people and customers who believed in me — Thank you xo”",
        about_facts: "Strictly by appointment only · Norwood, Ontario · Dedicated health-inspected kitchen · Flash sales announced with notice · Orders in writing",
      };

      function syncCmsField() {
        const cur = cmsCache[keySel.value];
        valInput.value = cur ? (cur.draft_value ?? cur.value ?? "") : (CMS_DEFAULTS[keySel.value] || "");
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
        const bl = Object.entries(r.bioLinks || {}).map(([k, v]) => k + ": " + v).join("<br>") || "No bio link clicks yet";
        const g = r.goal50 || { activeSubscribers: 0, waitlistCount: 0, communitySignups: 0, target: 50 };
        el.innerHTML =
          "<div class='pipeline-step'><strong>50-Box Goal</strong><div class='small mt-1'>" + g.activeSubscribers + " / " + g.target + " subscribers<br>Waitlist: " + g.waitlistCount + "<br>List Signups: " + g.communitySignups + "</div></div>" +
          "<div class='pipeline-step'><strong>Page Views</strong><div class='small mt-1'>" + pv + "</div></div>" +
          "<div class='pipeline-step'><strong>Form Submits &amp; Popup</strong><div class='small mt-1'>" + fs + "<br>Popup signups: " + (r.popupSignups || 0) + "</div></div>" +
          "<div class='pipeline-step'><strong>Bio Links Clicks (/links/)</strong><div class='small mt-1'>" + bl + "</div></div>";
      }

      // Bio Links editor (/links/)
      const DEFAULT_BIO_LINKS = [
        { id: "tasting_box", label: "Tasting Box", url: "/weddings/#tasting-box", visible: true, primary: true },
        { id: "weddings", label: "Weddings", url: "/weddings/", visible: true, primary: false },
        { id: "bakers_box", label: "Baker’s Box", url: "/bakers-box/", visible: true, primary: false },
        { id: "classes_recipes", label: "Classes & Recipes", url: "/classes/", visible: true, primary: false },
        { id: "join_list", label: "Join the CakeHouse List", url: "#links-club-form", visible: true, primary: false },
        { id: "wayward_gent", label: "The Wayward Gent", url: "https://waywardgentcocktails.ca", visible: true, primary: false },
      ];
      let bioLinksItems = [...DEFAULT_BIO_LINKS];
      function renderBioLinksEditor() {
        const box = document.getElementById("bio-links-editor");
        if (!box) return;
        box.innerHTML = bioLinksItems.map((it, idx) =>
          "<div class='card mt-2' style='padding:12px;background:var(--surface);'>" +
            "<div class='grid grid-3' style='gap:10px;align-items:end;'>" +
              "<div class='adm-field' style='margin:0;'><label>Button Label</label><input type='text' data-bl-label='" + idx + "' value='" + String(it.label || "").replace(/'/g, "&#39;") + "' /></div>" +
              "<div class='adm-field' style='margin:0;'><label>Destination URL (/page or https://...)</label><input type='text' data-bl-url='" + idx + "' value='" + String(it.url || "").replace(/'/g, "&#39;") + "' /></div>" +
              "<div class='flex-gap' style='flex-wrap:wrap;'>" +
                "<button type='button' class='btn btn-sm btn-outline' data-bl-up='" + idx + "'>↑</button>" +
                "<button type='button' class='btn btn-sm btn-outline' data-bl-dn='" + idx + "'>↓</button>" +
                "<button type='button' class='btn btn-sm btn-outline' data-bl-vis='" + idx + "'>" + (it.visible !== false ? "Hide" : "Show") + "</button>" +
                "<button type='button' class='btn btn-sm btn-outline' data-bl-del='" + idx + "'>Remove</button>" +
              "</div>" +
            "</div>" +
          "</div>"
        ).join("");
        box.querySelectorAll("[data-bl-label]").forEach((el) => el.addEventListener("input", () => { bioLinksItems[Number(el.getAttribute("data-bl-label"))].label = el.value; }));
        box.querySelectorAll("[data-bl-url]").forEach((el) => el.addEventListener("input", () => { bioLinksItems[Number(el.getAttribute("data-bl-url"))].url = el.value; }));
        box.querySelectorAll("[data-bl-up]").forEach((b) => b.addEventListener("click", () => {
          const i = Number(b.getAttribute("data-bl-up"));
          if (i > 0) { [bioLinksItems[i - 1], bioLinksItems[i]] = [bioLinksItems[i], bioLinksItems[i - 1]]; renderBioLinksEditor(); }
        }));
        box.querySelectorAll("[data-bl-dn]").forEach((b) => b.addEventListener("click", () => {
          const i = Number(b.getAttribute("data-bl-dn"));
          if (i < bioLinksItems.length - 1) { [bioLinksItems[i + 1], bioLinksItems[i]] = [bioLinksItems[i], bioLinksItems[i + 1]]; renderBioLinksEditor(); }
        }));
        box.querySelectorAll("[data-bl-vis]").forEach((b) => b.addEventListener("click", () => {
          const i = Number(b.getAttribute("data-bl-vis"));
          bioLinksItems[i].visible = bioLinksItems[i].visible === false;
          renderBioLinksEditor();
        }));
        box.querySelectorAll("[data-bl-del]").forEach((b) => b.addEventListener("click", () => {
          bioLinksItems.splice(Number(b.getAttribute("data-bl-del")), 1);
          renderBioLinksEditor();
        }));
      }
      async function loadBioLinks() {
        const res = await fetch("/api/admin/cms").then((r) => r.json()).catch(() => null);
        const cur = (res?.items || []).find((x) => x.key === "bio_links_json");
        if (cur) {
          try {
            const parsed = JSON.parse(cur.draft_value || cur.value || "[]");
            if (Array.isArray(parsed) && parsed.length) bioLinksItems = parsed;
          } catch {}
        }
        renderBioLinksEditor();
      }
      async function saveBioLinks(action) {
        const msg = document.getElementById("bl-msg");
        msg.textContent = action === "publish" ? "Publishing..." : "Saving draft...";
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: "bio_links_json", value: JSON.stringify(bioLinksItems), action }),
        }).then((x) => x.json()).catch(() => null);
        msg.textContent = r?.ok ? (action === "publish" ? "Published live!" : "Draft saved! Preview at /links/?preview=1") : (r?.error || "Save failed");
      }
      document.getElementById("bl-add-btn")?.addEventListener("click", () => {
        bioLinksItems.push({ id: "link_" + Date.now().toString(36), label: "New Link", url: "/", visible: true, primary: false });
        renderBioLinksEditor();
      });
      document.getElementById("bl-draft-btn")?.addEventListener("click", () => saveBioLinks("draft"));
      document.getElementById("bl-publish-btn")?.addEventListener("click", () => saveBioLinks("publish"));
      document.getElementById("bl-undo-btn")?.addEventListener("click", async () => {
        const res = await fetch("/api/admin/cms").then((r) => r.json()).catch(() => null);
        const ver = (res?.versions || []).find((v) => v.content_key === "bio_links_json");
        if (!ver) { document.getElementById("bl-msg").textContent = "No previous Bio Links version to undo."; return; }
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: "bio_links_json", action: "restore", version_id: ver.id }),
        }).then((x) => x.json()).catch(() => null);
        if (r?.ok) { document.getElementById("bl-msg").textContent = "Restored previous version!"; loadBioLinks(); }
      });
      document.querySelector('[data-panel="panel-bio-links"]')?.addEventListener("click", loadBioLinks);

      // Popup settings
      document.getElementById("pop-save-btn")?.addEventListener("click", async () => {
        const msg = document.getElementById("pop-save-msg");
        msg.textContent = "Saving...";
        await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "popup_enabled", value: document.getElementById("pop-enabled").value, action: "publish" }) });
        await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "popup_delay_sec", value: document.getElementById("pop-delay").value, action: "publish" }) });
        const r = await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "popup_snooze_days", value: document.getElementById("pop-snooze").value, action: "publish" }) }).then((x) => x.json());
        msg.textContent = r.ok ? "Saved!" : "Error";
      });

      let prodFilterCat = "";
      document.getElementById("card-all-products")?.addEventListener("click", () => { prodFilterCat = ""; loadProducts(); });
      document.getElementById("card-recipes-only")?.addEventListener("click", () => {
        prodFilterCat = "Recipe";
        fillProductForm({ category: "Recipe", fulfilment: "digital", price_text: "Tammy to set", sort_order: 85 });
        loadProducts();
      });

      // Products Catalogue
      let productsCache = [];
      function fillProductForm(p) {
        document.getElementById("prod-id").value = p?.id || "";
        document.getElementById("prod-name").value = p?.name || "";
        document.getElementById("prod-cat").value = p?.category || "Box";
        document.getElementById("prod-price").value = p?.price_text || "";
        document.getElementById("prod-fulfil").value = p?.fulfilment || "pickup";
        document.getElementById("prod-variants").value = p?.variants_text || "";
        document.getElementById("prod-seats").value = p?.inventory_or_seats ?? "";
        document.getElementById("prod-dates").value = p?.class_dates || "";
        document.getElementById("prod-order").value = p?.sort_order ?? 90;
        document.getElementById("prod-photo").value = p?.photo_url || "";
        document.getElementById("prod-alt").value = p?.photo_alt || "";
        document.getElementById("prod-desc").value = p?.description || "";
        document.getElementById("prod-sh-url").value = p?.shopify_url || "";
        document.getElementById("prod-sh-handle").value = p?.shopify_handle || "";
        document.getElementById("prod-sh-sku").value = p?.shopify_sku || "";
      }
      document.getElementById("prod-reset-btn")?.addEventListener("click", () => fillProductForm(null));

      async function loadProducts() {
        const r = await fetch("/api/admin/products").then((x) => x.json()).catch(() => null);
        const list = document.getElementById("prod-list");
        if (!r?.ok) { list.innerHTML = '<p class="small">Could not load products.</p>'; return; }
        productsCache = r.products || [];
        const liveCnt = productsCache.filter((p) => p.status === "live").length;
        const draftCnt = productsCache.filter((p) => p.status === "draft").length;
        const classCnt = productsCache.filter((p) => p.category === "Class" && p.status === "live").length;
        document.getElementById("home-prod-count").textContent = liveCnt + " live / " + draftCnt + " draft";
        document.getElementById("home-class-count").textContent = String(classCnt);

        const groups = {};
        productsCache.filter((p) => !prodFilterCat || p.category === prodFilterCat).forEach((p) => { (groups[p.category] = groups[p.category] || []).push(p); });
        list.innerHTML = Object.entries(groups).map(([cat, items]) =>
          "<div class='mt-3'><strong>" + cat + " (" + items.length + ")</strong>" +
          items.map((p) =>
            "<div class='prod-row'><div style='display:flex;align-items:center;gap:12px;'>" +
            (p.photo_url ? "<img class='prod-thumb' src='" + p.photo_url + "' alt='' />" : "") +
            "<div><strong>" + p.name + "</strong> <span class='badge'>" + p.status + "</span> <span class='tiny'>• " + (p.shopify_status === "not_applicable" ? "Inquiry only" : (p.shopify_status === "linked" ? "Shopify linked" : "Shopify not connected")) + "</span>" +
            "<div class='small'>" + (p.price_text || "Price to set") + (p.class_dates ? " • " + p.class_dates : "") + "</div></div></div>" +
            "<div class='flex-gap'>" +
            "<button type='button' class='btn btn-sm btn-outline' data-pedit='" + p.id + "'>Edit</button>" +
            "<button type='button' class='btn btn-sm btn-outline' data-phide='" + p.id + "'>" + (p.status === "hidden" ? "Show" : "Hide") + "</button>" +
            "<button type='button' class='btn btn-sm btn-outline' data-pdup='" + p.id + "'>Duplicate</button>" +
            "<button type='button' class='btn btn-sm btn-outline' data-pdel='" + p.id + "'>Delete</button>" +
            "</div></div>"
          ).join("") + "</div>"
        ).join("");

        list.querySelectorAll("[data-pedit]").forEach((b) => b.addEventListener("click", () => {
          const item = productsCache.find((x) => x.id === Number(b.getAttribute("data-pedit")));
          if (item) { fillProductForm(item); document.getElementById("prod-name").focus(); }
        }));
        list.querySelectorAll("[data-phide]").forEach((b) => b.addEventListener("click", async () => {
          const item = productsCache.find((x) => x.id === Number(b.getAttribute("data-phide")));
          if (!item) return;
          await fetch("/api/admin/products", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...item, status: item.status === "hidden" ? "live" : "hidden" }) });
          loadProducts();
        }));
        list.querySelectorAll("[data-pdup]").forEach((b) => b.addEventListener("click", async () => {
          await fetch("/api/admin/products/" + b.getAttribute("data-pdup") + "/duplicate", { method: "POST" });
          loadProducts();
        }));
        list.querySelectorAll("[data-pdel]").forEach((b) => b.addEventListener("click", async () => {
          await fetch("/api/admin/products/" + b.getAttribute("data-pdel"), { method: "DELETE" });
          loadProducts();
        }));
      }

      async function saveProd(status) {
        const msg = document.getElementById("prod-msg");
        const fEl = document.getElementById("prod-file");
        let photoUrl = document.getElementById("prod-photo").value.trim();
        let photoAlt = document.getElementById("prod-alt").value.trim();
        if (fEl.files?.[0]) {
          if (!photoAlt) { msg.textContent = "Please add a photo description before uploading."; return; }
          msg.textContent = "Uploading photo...";
          const compressed = await compressImage(fEl.files[0]);
          const fd = new FormData();
          fd.append("file", compressed);
          fd.append("alt_text", photoAlt);
          const up = await fetch("/api/admin/media", { method: "POST", body: fd }).then((x) => x.json());
          if (!up.ok) { msg.textContent = up.error || "Photo upload failed"; return; }
          photoUrl = up.url;
          fEl.value = "";
        }
        const payload = {
          id: Number(document.getElementById("prod-id").value) || undefined,
          name: document.getElementById("prod-name").value.trim(),
          category: document.getElementById("prod-cat").value,
          price_text: document.getElementById("prod-price").value.trim(),
          fulfilment: document.getElementById("prod-fulfil").value,
          variants_text: document.getElementById("prod-variants").value.trim(),
          inventory_or_seats: document.getElementById("prod-seats").value,
          class_dates: document.getElementById("prod-dates").value.trim(),
          sort_order: document.getElementById("prod-order").value,
          photo_url: photoUrl,
          photo_alt: photoAlt,
          description: document.getElementById("prod-desc").value.trim(),
          shopify_url: document.getElementById("prod-sh-url").value.trim(),
          shopify_handle: document.getElementById("prod-sh-handle").value.trim(),
          shopify_sku: document.getElementById("prod-sh-sku").value.trim(),
          status,
        };
        const r = await fetch("/api/admin/products", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).then((x) => x.json());
        msg.textContent = r.ok ? (status === "live" ? "Published!" : "Draft saved.") : (r.error || "Save failed");
        if (r.ok) { fillProductForm(null); loadProducts(); loadMedia(); }
      }
      document.getElementById("prod-save-draft")?.addEventListener("click", () => saveProd("draft"));
      document.getElementById("prod-publish")?.addEventListener("click", () => saveProd("live"));

      // What's New ("This Month at CakeHouse")
      let wnCache = [];
      function fillWnForm(m, asNew = false) {
        document.getElementById("wn-id").value = asNew ? "" : (m?.id || "");
        document.getElementById("wn-month").value = asNew ? "" : (m?.month_label || "");
        document.getElementById("wn-title").value = m?.title || "";
        document.getElementById("wn-photo").value = m?.photo_url || "/assets/images/oreo-brookie.jpg";
        document.getElementById("wn-alt").value = m?.photo_alt || "";
        document.getElementById("wn-flash").value = m?.flash_sale_dates || "";
        document.getElementById("wn-class").value = m?.class_dates || "";
        document.getElementById("wn-box").value = m?.box_flavour || "";
        document.getElementById("wn-show").value = m?.show_dates || "";
        document.getElementById("wn-recipe").value = m?.recipe_of_month || "Oreo Brookie Recipe";
        document.getElementById("wn-cta-label").value = m?.cta_label || "";
        document.getElementById("wn-cta-url").value = m?.cta_url || "";
        document.getElementById("wn-story").value = m?.story_text || "";
      }
      document.getElementById("wn-cta-preset")?.addEventListener("change", (e) => {
        const val = e.target.value;
        if (!val) return;
        const [u, lbl] = val.split("|");
        document.getElementById("wn-cta-url").value = u || "";
        document.getElementById("wn-cta-label").value = lbl || "";
      });
      document.getElementById("wn-new-month-btn")?.addEventListener("click", () => fillWnForm(wnCache[0] || null, true));
      document.getElementById("quick-new-month")?.addEventListener("click", () => fillWnForm(wnCache[0] || null, true));

      async function loadWhatsNew() {
        const r = await fetch("/api/admin/whats-new").then((x) => x.json()).catch(() => null);
        const list = document.getElementById("wn-list");
        if (!r?.ok || !r.months?.length) {
          document.getElementById("home-wn-status").textContent = "Default";
          list.innerHTML = '<p class="small">No monthly highlights saved yet.</p>';
          return;
        }
        wnCache = r.months;
        const pub = wnCache.find((x) => x.status === "published");
        document.getElementById("home-wn-status").textContent = pub ? ("Live: " + pub.month_label) : "Draft only";
        list.innerHTML = wnCache.map((m) =>
          "<div class='prod-row'><div><strong>" + m.month_label + " — " + m.title + "</strong> <span class='badge'>" + m.status + "</span></div>" +
          "<div class='flex-gap'><button type='button' class='btn btn-sm btn-outline' data-wnedit='" + m.id + "'>Edit</button>" +
          "<button type='button' class='btn btn-sm btn-outline' data-wndel='" + m.id + "'>Delete</button></div></div>"
        ).join("");
        list.querySelectorAll("[data-wnedit]").forEach((b) => b.addEventListener("click", () => {
          const item = wnCache.find((x) => x.id === Number(b.getAttribute("data-wnedit")));
          if (item) fillWnForm(item, false);
        }));
        list.querySelectorAll("[data-wndel]").forEach((b) => b.addEventListener("click", async () => {
          await fetch("/api/admin/whats-new/" + b.getAttribute("data-wndel"), { method: "DELETE" });
          loadWhatsNew();
        }));
      }
      async function saveWn(status) {
        const wnMsg = document.getElementById("wn-msg");
        const fEl = document.getElementById("wn-file");
        let photoUrl = document.getElementById("wn-photo").value.trim();
        let photoAlt = document.getElementById("wn-alt").value.trim();
        if (fEl?.files?.[0]) {
          if (!photoAlt) { wnMsg.textContent = "Please add a photo description before uploading."; return; }
          wnMsg.textContent = "Uploading photo...";
          const compressed = await compressImage(fEl.files[0]);
          const fd = new FormData();
          fd.append("file", compressed);
          fd.append("alt_text", photoAlt);
          const up = await fetch("/api/admin/media", { method: "POST", body: fd }).then((x) => x.json());
          if (!up.ok) { wnMsg.textContent = up.error || "Photo upload failed"; return; }
          photoUrl = up.url;
          fEl.value = "";
        }
        const payload = {
          id: Number(document.getElementById("wn-id").value) || undefined,
          month_label: document.getElementById("wn-month").value.trim(),
          title: document.getElementById("wn-title").value.trim(),
          photo_url: photoUrl,
          photo_alt: photoAlt,
          flash_sale_dates: document.getElementById("wn-flash").value.trim(),
          class_dates: document.getElementById("wn-class").value.trim(),
          box_flavour: document.getElementById("wn-box").value.trim(),
          show_dates: document.getElementById("wn-show").value.trim(),
          recipe_of_month: document.getElementById("wn-recipe").value.trim(),
          cta_label: document.getElementById("wn-cta-label").value.trim(),
          cta_url: document.getElementById("wn-cta-url").value.trim(),
          story_text: document.getElementById("wn-story").value.trim(),
          status,
        };
        const r = await fetch("/api/admin/whats-new", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).then((x) => x.json());
        wnMsg.textContent = r.ok ? ("Saved (" + status + ")!") : (r.error || "Save failed");
        if (r.ok) { fillWnForm(null, true); loadWhatsNew(); loadMedia(); }
      }
      document.getElementById("wn-save-draft")?.addEventListener("click", () => saveWn("draft"));
      document.getElementById("wn-publish")?.addEventListener("click", () => saveWn("published"));
      document.getElementById("wn-archive")?.addEventListener("click", () => saveWn("archived"));

      // Testimonials CRUD
      let testiCache = [];
      function fillTestiForm(t) {
        document.getElementById("testi-id").value = t?.id || "";
        document.getElementById("testi-author").value = t?.author || "";
        document.getElementById("testi-context").value = t?.context || "";
        document.getElementById("testi-cat").value = t?.category || "wedding";
        document.getElementById("testi-quote").value = t?.quote || "";
        document.getElementById("testi-order").value = t?.sort_order ?? 80;
      }
      document.getElementById("testi-reset")?.addEventListener("click", () => fillTestiForm(null));
      async function loadTestimonials() {
        const r = await fetch("/api/admin/testimonials").then((x) => x.json()).catch(() => null);
        const list = document.getElementById("testi-list");
        if (!r?.ok || !r.testimonials?.length) { list.innerHTML = '<p class="small">No testimonials yet.</p>'; return; }
        testiCache = r.testimonials;
        list.innerHTML = testiCache.map((t) =>
          "<div class='prod-row'><div><strong>" + t.author + "</strong> <span class='badge'>" + t.status + "</span> <span class='tiny'>" + t.context + "</span>" +
          "<div class='small mt-1'>“" + t.quote + "”</div></div>" +
          "<div class='flex-gap'><button type='button' class='btn btn-sm btn-outline' data-tedit='" + t.id + "'>Edit</button>" +
          "<button type='button' class='btn btn-sm btn-outline' data-thide='" + t.id + "'>" + (t.status === "hidden" ? "Show" : "Hide") + "</button>" +
          "<button type='button' class='btn btn-sm btn-outline' data-tdel='" + t.id + "'>Delete</button></div></div>"
        ).join("");
        list.querySelectorAll("[data-tedit]").forEach((b) => b.addEventListener("click", () => {
          const item = testiCache.find((x) => x.id === Number(b.getAttribute("data-tedit")));
          if (item) fillTestiForm(item);
        }));
        list.querySelectorAll("[data-thide]").forEach((b) => b.addEventListener("click", async () => {
          const item = testiCache.find((x) => x.id === Number(b.getAttribute("data-thide")));
          if (!item) return;
          await fetch("/api/admin/testimonials", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...item, status: item.status === "hidden" ? "live" : "hidden" }) });
          loadTestimonials();
        }));
        list.querySelectorAll("[data-tdel]").forEach((b) => b.addEventListener("click", async () => {
          await fetch("/api/admin/testimonials/" + b.getAttribute("data-tdel"), { method: "DELETE" });
          loadTestimonials();
        }));
      }
      document.getElementById("testi-save")?.addEventListener("click", async () => {
        const payload = {
          id: Number(document.getElementById("testi-id").value) || undefined,
          author: document.getElementById("testi-author").value.trim(),
          context: document.getElementById("testi-context").value.trim(),
          category: document.getElementById("testi-cat").value,
          quote: document.getElementById("testi-quote").value.trim(),
          sort_order: document.getElementById("testi-order").value,
          status: "live",
        };
        const r = await fetch("/api/admin/testimonials", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).then((x) => x.json());
        document.getElementById("testi-msg").textContent = r.ok ? "Saved!" : (r.error || "Save failed");
        if (r.ok) { fillTestiForm(null); loadTestimonials(); }
      });

      loadHealthAndInquiries();
      loadCms();
      loadProducts();
      loadWhatsNew();
      loadMedia();
      loadBlog();
      loadTestimonials();
      loadNumbers();
    })();
  </script>
</body>
</html>
`;
