/**
 * The CakeHouse Bakery — Tammy Admin CMS, Blog, R2 Media Library & Privacy-Safe Numbers
 *
 * All writes require Cloudflare Access JWT (verified before calling).
 * Never stores PII in analytics_daily.
 */

export const ALLOWED_CMS_KEYS = new Map([
  ["hero_headline", { label: "Homepage Headline", max: 140 }],
  ["hero_subhead", { label: "Homepage Subhead", max: 420 }],
  ["weddings_desc", { label: "Weddings Card Description", max: 260 }],
  ["weddings_price", { label: "Weddings Price Anchor", max: 60 }],
  ["box_desc", { label: "Baker's Box Description", max: 260 }],
  ["box_price", { label: "Baker's Box Price Anchor", max: 60 }],
  ["box_contents", { label: "Baker's Box Monthly Contents", max: 500 }],
  ["school_desc", { label: "CakeHouse School Description", max: 260 }],
  ["school_price", { label: "CakeHouse School Price Anchor", max: 60 }],
  ["classes_next_note", { label: "Next Class Dates & Seats", max: 400 }],
  ["flash_sales_title", { label: "Flash Sale Headline", max: 120 }],
  ["flash_sales_copy", { label: "Flash Sale Announcement", max: 500 }],
  ["flavours_note", { label: "Flavours Menu Note", max: 400 }],
  ["testimonial_1", { label: "Featured Client Quote", max: 500 }],
  ["seo_home_title", { label: "Home SEO Title", max: 120 }],
  ["seo_home_desc", { label: "Home SEO Description", max: 200 }],
  ["seo_weddings_title", { label: "Weddings SEO Title", max: 120 }],
  ["seo_weddings_desc", { label: "Weddings SEO Description", max: 200 }],
  ["popup_enabled", { label: "Popup Enabled (true/false)", max: 10 }],
  ["popup_delay_sec", { label: "Popup Delay (seconds)", max: 10 }],
  ["popup_snooze_days", { label: "Popup Snooze After Close (days)", max: 10 }],
  ["about_headline", { label: "About: Headline", max: 120 }],
  ["about_intro", { label: "About: Opening Paragraph", max: 600 }],
  ["about_ch1", { label: "About: Chapter 1 (It all started…)", max: 800 }],
  ["about_ch2", { label: "About: Chapter 2 (The leap)", max: 800 }],
  ["about_ch3", { label: "About: Chapter 3 (Home in Norwood)", max: 800 }],
  ["about_quote_1", { label: "About: Pull-Quote 1", max: 200 }],
  ["about_quote_2", { label: "About: Pull-Quote 2", max: 300 }],
  ["about_facts", { label: "About: Facts Bar", max: 300 }],
  ["img_panel_weddings", { label: "Photo: Weddings Panel", max: 300 }],
  ["img_panel_box", { label: "Photo: Baker's Box Panel", max: 300 }],
  ["img_panel_school", { label: "Photo: School Panel", max: 300 }],
  ["img_brookie", { label: "Photo: Flash Sales / Oreo Brookie", max: 300 }],
  ["img_tammy_portrait", { label: "Photo: About Tammy Portrait", max: 300 }],
  ["img_box_hero", { label: "Photo: Shop / Baker's Box Hero", max: 300 }],
  ["img_school_hero", { label: "Photo: School Classes Panel", max: 300 }],
  ["img_recipes_hero", { label: "Photo: School Recipes Panel", max: 300 }],
  ["bio_links_json", { label: "Instagram Bio Links", max: 8000 }],
]);

const ALLOWED_FONT_FAMILIES = new Set([
  "",
  "Cormorant Garamond",
  "Montserrat",
  "Playfair Display",
  "Lora",
  "Inter",
]);

function getCmsKeyMeta(key) {
  const fixed = ALLOWED_CMS_KEYS.get(key);
  if (fixed) {
    return {
      ...fixed,
      kind: key === "bio_links_json" ? "bio_links" : key.startsWith("img_") ? "image" : "text",
    };
  }
  if (/^auto:[a-z0-9/_:-]{2,100}$/.test(key)) {
    return { label: key, max: 1500, kind: "text" };
  }
  if (/^autoimg:[a-z0-9/_:-]{2,100}$/.test(key)) {
    return { label: key, max: 300, kind: "image" };
  }
  if (/^style:[a-z0-9/_:-]{2,100}$/.test(key)) {
    return { label: key, max: 300, kind: "style" };
  }
  return null;
}

const ALLOWED_METRIC_PREFIXES = ["pv:", "form_start:", "form_submit:", "src:", "popup_signup", "biolink:"];
const ALLOWED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

let schemaReady = false;

export async function ensureCmsSchema(db) {
  if (!db || schemaReady) return;
  const stmts = [
    `CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      draft_value TEXT,
      updated_by TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS site_content_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_key TEXT NOT NULL,
      value TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      edited_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_cms_versions_key ON site_content_versions(content_key, id DESC)`,
    `CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Weddings',
      excerpt TEXT,
      body TEXT NOT NULL,
      featured_image_url TEXT,
      featured_image_alt TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      updated_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      published_at TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS media_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      r2_key TEXT NOT NULL UNIQUE,
      filename TEXT NOT NULL,
      alt_text TEXT NOT NULL,
      content_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      uploaded_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS analytics_daily (
      day TEXT NOT NULL,
      metric_key TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, metric_key)
    )`,
    `CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price_text TEXT NOT NULL DEFAULT '',
      variants_text TEXT NOT NULL DEFAULT '',
      fulfilment TEXT NOT NULL DEFAULT 'pickup',
      inventory_or_seats INTEGER,
      class_dates TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      photo_alt TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      shopify_status TEXT NOT NULL DEFAULT 'not_connected',
      shopify_url TEXT NOT NULL DEFAULT '',
      shopify_handle TEXT NOT NULL DEFAULT '',
      shopify_sku TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 100,
      updated_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS whats_new_months (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      month_label TEXT NOT NULL,
      title TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      photo_alt TEXT NOT NULL DEFAULT '',
      story_text TEXT NOT NULL DEFAULT '',
      flash_sale_dates TEXT NOT NULL DEFAULT '',
      class_dates TEXT NOT NULL DEFAULT '',
      box_flavour TEXT NOT NULL DEFAULT '',
      show_dates TEXT NOT NULL DEFAULT '',
      recipe_of_month TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT '',
      cta_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      updated_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      published_at TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      context TEXT NOT NULL DEFAULT '',
      quote TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      status TEXT NOT NULL DEFAULT 'live',
      sort_order INTEGER NOT NULL DEFAULT 10,
      updated_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ];
  for (const sql of stmts) {
    await db.prepare(sql).run();
  }
  try { await db.prepare("ALTER TABLE whats_new_months ADD COLUMN cta_label TEXT NOT NULL DEFAULT ''").run(); } catch {}
  try { await db.prepare("ALTER TABLE whats_new_months ADD COLUMN cta_url TEXT NOT NULL DEFAULT ''").run(); } catch {}
  schemaReady = true;
}

export function resetCmsSchemaCache() {
  schemaReady = false;
}

function clean(val, max = 500) {
  return String(val ?? "").trim().slice(0, max);
}

function slugify(str) {
  return clean(str, 120)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function getPublicSiteContent(db, includeDrafts = false) {
  if (!db) return {};
  await ensureCmsSchema(db);
  const res = await db.prepare("SELECT key, value, draft_value, status FROM site_content").all();
  const out = {};
  for (const row of res.results || []) {
    if (includeDrafts && row.draft_value !== null && row.draft_value !== undefined) {
      out[row.key] = row.draft_value;
    } else if (row.status === "published" && row.value !== "") {
      out[row.key] = row.value;
    }
  }
  return out;
}

export async function getAdminCmsState(db) {
  await ensureCmsSchema(db);
  const [contentRes, versionsRes] = await Promise.all([
    db.prepare("SELECT key, value, draft_value, status, updated_by, updated_at FROM site_content").all(),
    db.prepare("SELECT id, content_key, value, status, edited_by, created_at FROM site_content_versions ORDER BY id DESC LIMIT 100").all(),
  ]);
  return {
    items: contentRes.results || [],
    versions: versionsRes.results || [],
  };
}

export async function saveAdminCmsEdit(db, body, actorEmail) {
  await ensureCmsSchema(db);
  const key = clean(body?.key, 110);
  const meta = getCmsKeyMeta(key);
  if (!meta) return { ok: false, status: 400, error: "Invalid content key" };

  const action = clean(body?.action || "draft", 20); // 'draft' | 'publish' | 'restore' | 'reset'
  if (action === "reset") {
    const existing = await db.prepare("SELECT value, draft_value FROM site_content WHERE key = ?").bind(key).first();
    if (existing) {
      await db
        .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, 'reset', ?)")
        .bind(key, existing.draft_value || existing.value || "", actorEmail)
        .run();
      await db.prepare("DELETE FROM site_content WHERE key = ?").bind(key).run();
    }
    return { ok: true, key, status: "reset" };
  }

  if (action === "restore") {
    const versionId = Number(body?.version_id);
    if (!Number.isInteger(versionId) || versionId <= 0) {
      return { ok: false, status: 400, error: "Invalid version_id" };
    }
    const ver = await db
      .prepare("SELECT id, content_key, value FROM site_content_versions WHERE id = ? AND content_key = ?")
      .bind(versionId, key)
      .first();
    if (!ver) return { ok: false, status: 404, error: "Version not found" };

    await db
      .prepare(
        `INSERT INTO site_content (key, value, draft_value, status, updated_by, updated_at)
         VALUES (?, ?, ?, 'published', ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, draft_value = excluded.draft_value, status = 'published', updated_by = excluded.updated_by, updated_at = datetime('now')`
      )
      .bind(key, ver.value, ver.value, actorEmail)
      .run();

    await db
      .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, 'restored', ?)")
      .bind(key, ver.value, actorEmail)
      .run();

    return { ok: true, key, status: "published", value: ver.value, restored_from: versionId };
  }

  let value = clean(body?.value, meta.max);
  if (!value) return { ok: false, status: 400, error: `${meta.label} cannot be empty` };
  if (meta.kind === "image" && !value.startsWith("/assets/") && !value.startsWith("/media/") && !value.startsWith("https://")) {
    return { ok: false, status: 400, error: "Image URL must start with /assets/, /media/, or https://" };
  }
  if (meta.kind === "bio_links") {
    try {
      const arr = JSON.parse(value);
      if (!Array.isArray(arr) || arr.length > 25) {
        return { ok: false, status: 400, error: "Invalid bio links list" };
      }
      const cleaned = arr.map((it, idx) => {
        const label = clean(it?.label, 80);
        const url = clean(it?.url, 300);
        const id = clean(it?.id || `link_${idx + 1}`, 40).replace(/[^a-z0-9_-]/gi, "_").toLowerCase();
        if (!label || (!url.startsWith("/") && !url.startsWith("#") && !url.startsWith("https://"))) {
          throw new Error("Invalid bio link item");
        }
        return {
          id,
          label,
          url,
          visible: it?.visible !== false,
          primary: Boolean(it?.primary),
        };
      });
      value = JSON.stringify(cleaned);
    } catch {
      return { ok: false, status: 400, error: "Each bio link needs a label and valid URL (/, #, or https://)" };
    }
  }
  if (meta.kind === "style") {
    try {
      const parsed = JSON.parse(value);
      const ff = typeof parsed?.fontFamily === "string" ? parsed.fontFamily.trim() : "";
      const fs = typeof parsed?.fontSize === "string" ? parsed.fontSize.trim() : "";
      if (!ALLOWED_FONT_FAMILIES.has(ff)) {
        return { ok: false, status: 400, error: "Unsupported font family" };
      }
      if (fs && (!/^\d{2}px$/.test(fs) || Number(fs.slice(0, 2)) < 10 || Number(fs.slice(0, 2)) > 96)) {
        return { ok: false, status: 400, error: "Invalid font size" };
      }
      value = JSON.stringify({ fontFamily: ff, fontSize: fs });
    } catch {
      return { ok: false, status: 400, error: "Invalid style payload" };
    }
  }

  if (action === "publish") {
    await db
      .prepare(
        `INSERT INTO site_content (key, value, draft_value, status, updated_by, updated_at)
         VALUES (?, ?, ?, 'published', ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, draft_value = excluded.draft_value, status = 'published', updated_by = excluded.updated_by, updated_at = datetime('now')`
      )
      .bind(key, value, value, actorEmail)
      .run();

    await db
      .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, 'published', ?)")
      .bind(key, value, actorEmail)
      .run();

    return { ok: true, key, status: "published", value };
  }

  // Default: autosave / save draft
  await db
    .prepare(
      `INSERT INTO site_content (key, value, draft_value, status, updated_by, updated_at)
       VALUES (?, '', ?, 'draft', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET draft_value = excluded.draft_value, updated_by = excluded.updated_by, updated_at = datetime('now')`
    )
    .bind(key, value, actorEmail)
    .run();

  await db
    .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, 'draft', ?)")
    .bind(key, value, actorEmail)
    .run();

  return { ok: true, key, status: "draft", draft_value: value };
}

export async function listBlogPosts(db, publicOnly = false) {
  await ensureCmsSchema(db);
  const sql = publicOnly
    ? "SELECT id, slug, title, category, excerpt, body, featured_image_url, featured_image_alt, status, published_at FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT 30"
    : "SELECT id, slug, title, category, excerpt, body, featured_image_url, featured_image_alt, status, updated_by, created_at, updated_at, published_at FROM blog_posts ORDER BY updated_at DESC, id DESC LIMIT 50";
  const res = await db.prepare(sql).all();
  return res.results || [];
}

export async function saveBlogPost(db, body, actorEmail) {
  await ensureCmsSchema(db);
  const title = clean(body?.title, 160);
  const content = clean(body?.body, 15000);
  if (!title || !content) return { ok: false, status: 400, error: "Title and story text are required" };

  const category = clean(body?.category || "Weddings", 60);
  const excerpt = clean(body?.excerpt, 300);
  const imgUrl = clean(body?.featured_image_url, 300);
  const imgAlt = clean(body?.featured_image_alt, 200);
  const status = body?.status === "published" ? "published" : "draft";
  const id = Number(body?.id);

  if (Number.isInteger(id) && id > 0) {
    const existing = await db.prepare("SELECT id, published_at FROM blog_posts WHERE id = ?").bind(id).first();
    if (!existing) return { ok: false, status: 404, error: "Blog post not found" };
    const pubAt = status === "published" ? existing.published_at || new Date().toISOString() : existing.published_at;
    await db
      .prepare(
        `UPDATE blog_posts SET title = ?, category = ?, excerpt = ?, body = ?, featured_image_url = ?, featured_image_alt = ?, status = ?, updated_by = ?, updated_at = datetime('now'), published_at = ? WHERE id = ?`
      )
      .bind(title, category, excerpt, content, imgUrl, imgAlt, status, actorEmail, pubAt, id)
      .run();
    return { ok: true, id, status };
  }

  const baseSlug = slugify(body?.slug || title) || `post-${Date.now()}`;
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const pubAt = status === "published" ? new Date().toISOString() : null;
  const res = await db
    .prepare(
      `INSERT INTO blog_posts (slug, title, category, excerpt, body, featured_image_url, featured_image_alt, status, updated_by, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(slug, title, category, excerpt, content, imgUrl, imgAlt, status, actorEmail, pubAt)
    .run();
  return { ok: true, id: res.meta.last_row_id, slug, status };
}

export async function deleteBlogPost(db, id) {
  await ensureCmsSchema(db);
  if (!Number.isInteger(id) || id <= 0) return { ok: false, status: 400, error: "Invalid post id" };
  const res = await db.prepare("DELETE FROM blog_posts WHERE id = ?").bind(id).run();
  if (!res.meta.changes) return { ok: false, status: 404, error: "Blog post not found" };
  return { ok: true, deleted: id };
}

export async function listMediaAssets(db, search = "") {
  await ensureCmsSchema(db);
  const q = clean(search, 80).toLowerCase();
  if (q) {
    const res = await db
      .prepare("SELECT id, r2_key, filename, alt_text, content_type, size_bytes, uploaded_by, created_at FROM media_assets WHERE lower(filename) LIKE ? OR lower(alt_text) LIKE ? ORDER BY id DESC LIMIT 60")
      .bind(`%${q}%`, `%${q}%`)
      .all();
    return res.results || [];
  }
  const res = await db
    .prepare("SELECT id, r2_key, filename, alt_text, content_type, size_bytes, uploaded_by, created_at FROM media_assets ORDER BY id DESC LIMIT 60")
    .all();
  return res.results || [];
}

export async function uploadMediaAsset(db, uploads, formData, actorEmail) {
  if (!uploads) return { ok: false, status: 503, error: "Photo storage is not connected yet" };
  await ensureCmsSchema(db);

  const file = formData.get("file");
  const altText = clean(formData.get("alt_text"), 220);
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return { ok: false, status: 400, error: "Please choose a photo to upload" };
  }
  if (!altText) {
    return { ok: false, status: 400, error: "Please add a short photo description (alt text) for accessibility" };
  }
  if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
    return { ok: false, status: 400, error: "Unsupported image type (use JPEG, PNG, or WebP)" };
  }
  if (file.size > MAX_MEDIA_BYTES) {
    return { ok: false, status: 400, error: "Photo exceeds 5 MB limit" };
  }

  const safeName = clean(file.name || "photo.jpg", 80).replace(/[^a-zA-Z0-9._-]/g, "_");
  const r2Key = `media/${Date.now()}-${safeName}`;
  await uploads.put(r2Key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
    customMetadata: { altText, uploadedBy: actorEmail },
  });

  const res = await db
    .prepare(
      "INSERT INTO media_assets (r2_key, filename, alt_text, content_type, size_bytes, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(r2Key, safeName, altText, file.type, file.size, actorEmail)
    .run();

  return {
    ok: true,
    id: res.meta.last_row_id,
    r2_key: r2Key,
    url: `/${r2Key}`,
    alt_text: altText,
  };
}

export async function recordAnalyticsMetric(db, rawKey) {
  if (!db) return false;
  const key = clean(rawKey, 80);
  if (!key || !ALLOWED_METRIC_PREFIXES.some((p) => key === p || key.startsWith(p))) {
    return false;
  }
  await ensureCmsSchema(db);
  const day = new Date().toISOString().slice(0, 10);
  await db
    .prepare(
      `INSERT INTO analytics_daily (day, metric_key, count) VALUES (?, ?, 1)
       ON CONFLICT(day, metric_key) DO UPDATE SET count = count + 1`
    )
    .bind(day, key)
    .run();
  return true;
}

export async function getAnalyticsSummary(db) {
  await ensureCmsSchema(db);
  const [res, boxWaitlistRes, clubRes, activeSubRes] = await Promise.all([
    db.prepare("SELECT metric_key, SUM(count) AS total FROM analytics_daily WHERE day >= date('now', '-30 days') GROUP BY metric_key ORDER BY total DESC").all(),
    db.prepare("SELECT COUNT(*) AS cnt FROM inquiries WHERE inquiry_type = 'bakers_box_waitlist'").first().catch(() => ({ cnt: 0 })),
    db.prepare("SELECT COUNT(*) AS cnt FROM inquiries WHERE inquiry_type IN ('community_club', 'newsletter_offer', 'pantry_recipe')").first().catch(() => ({ cnt: 0 })),
    db.prepare("SELECT COALESCE(SUM(CASE WHEN bakers_box_count > 0 AND suppressed = 0 THEN 1 ELSE 0 END), 0) AS cnt FROM contacts").first().catch(() => ({ cnt: 0 })),
  ]);
  const rows = res.results || [];
  const pageViews = {};
  const formStarts = {};
  const formSubmits = {};
  const sources = {};
  const bioLinks = {};
  let popupSignups = 0;

  for (const r of rows) {
    const k = r.metric_key;
    const n = Number(r.total || 0);
    if (k.startsWith("pv:")) pageViews[k.slice(3)] = n;
    else if (k.startsWith("form_start:")) formStarts[k.slice(11)] = n;
    else if (k.startsWith("form_submit:")) formSubmits[k.slice(12)] = n;
    else if (k.startsWith("src:")) sources[k.slice(4)] = n;
    else if (k.startsWith("biolink:")) bioLinks[k.slice(8)] = n;
    else if (k === "popup_signup") popupSignups += n;
  }

  return {
    pageViews,
    formStarts,
    formSubmits,
    sources,
    bioLinks,
    popupSignups,
    goal50: {
      activeSubscribers: Number(activeSubRes?.cnt || 0),
      waitlistCount: Number(boxWaitlistRes?.cnt || 0),
      communitySignups: Number(clubRes?.cnt || 0),
      target: 50,
    },
  };
}

// Seed catalogue from verified existing site content only (never invent offers/prices)
const SEED_PRODUCTS = [
  { slug: "bakers-box-subscription", name: "Monthly Baker's Box Subscription", category: "Box", description: "6 giant NYC stuffed cookies & 6 fudge brownies, shipped Canada-wide.", price_text: "$48.00 CAD / mo", variants_text: "Classic | Non-Celiac GF (+$6) | Vegan-Friendly", fulfilment: "ship", inventory_or_seats: 50, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Monthly Baker's Box stuffed cookies and fudge brownies", status: "live", shopify_status: "not_connected", sort_order: 10 },
  { slug: "bakers-box-gift", name: "Baker's Box One-Time Gift", category: "Box", description: "One-time gift box of 6 giant stuffed cookies & 6 fudge brownies, shipped Canada-wide.", price_text: "$52.00 CAD", variants_text: "Classic | Non-Celiac GF (+$6) | Vegan-Friendly", fulfilment: "ship", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Baker's Box one-time gift box", status: "live", shopify_status: "not_connected", sort_order: 15 },
  { slug: "class-royal-icing", name: "Seasonal Royal Icing Workshop", category: "Class", description: "2-hour hands-on cookie decorating class at Norwood Town Hall. All supplies & hot chocolate bar included.", price_text: "$60.00 / seat", variants_text: "Single Seat", fulfilment: "class_seat", inventory_or_seats: null, class_dates: "Waitlist open — dates coming soon", photo_url: "/assets/images/class-workshop.jpg", photo_alt: "CakeHouse School baking and decorating class", status: "live", shopify_status: "not_connected", sort_order: 20 },
  { slug: "class-spring-floral", name: "Spring Floral Sugar Cookies", category: "Class", description: "2-hour small-group decorating class at Norwood Town Hall.", price_text: "$60.00 / seat", variants_text: "Single Seat", fulfilment: "class_seat", inventory_or_seats: null, class_dates: "Upcoming — dates coming soon", photo_url: "/assets/images/hero-cakehouse.jpg", photo_alt: "Floral decorating class inspiration", status: "live", shopify_status: "not_connected", sort_order: 25 },
  { slug: "pickup-classic-buns", name: "Classic Brioche Cinnamon Buns (6-pack)", category: "Pickup Drop", description: "Bi-weekly Norwood studio pickup drop.", price_text: "$24.00 CAD", variants_text: "6-pack", fulfilment: "pickup", inventory_or_seats: null, photo_url: "/assets/images/ig-gingerbread-eggnog-buns.jpg", photo_alt: "Brioche cinnamon buns", status: "live", shopify_status: "not_connected", sort_order: 30 },
  { slug: "pickup-gourmet-buns", name: "Gourmet Assorted Buns (6-pack)", category: "Pickup Drop", description: "Bi-weekly Norwood studio pickup drop.", price_text: "$28.00 CAD", variants_text: "6-pack", fulfilment: "pickup", inventory_or_seats: null, photo_url: "/assets/images/ig-gingerbread-eggnog-buns.jpg", photo_alt: "Gourmet assorted cinnamon buns", status: "live", shopify_status: "not_connected", sort_order: 32 },
  { slug: "pickup-market-cookies", name: "Market Cookie 6-Pack", category: "Pickup Drop", description: "Bi-weekly Norwood studio pickup drop.", price_text: "$22.00 CAD", variants_text: "6-pack", fulfilment: "pickup", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Market cookie 6-pack", status: "live", shopify_status: "not_connected", sort_order: 34 },
  { slug: "wayward-old-fashioned", name: "Wayward Gent Old Fashioned Infusion Jar", category: "Wayward Add-On", description: "Artisan cocktail infusion jar (also available as +$18 Baker's Box add-on).", price_text: "$18.00 CAD", variants_text: "Single Jar", fulfilment: "ship", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Wayward Gent Old Fashioned infusion jar", status: "live", shopify_status: "not_connected", sort_order: 40 },
  { slug: "wayward-wild-berry-mule", name: "Wayward Gent Wild Berry Mule Infusion Jar", category: "Wayward Add-On", description: "Artisan cocktail infusion jar.", price_text: "$18.00 CAD", variants_text: "Single Jar", fulfilment: "ship", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Wayward Gent Wild Berry Mule jar", status: "live", shopify_status: "not_connected", sort_order: 42 },
  { slug: "wayward-rimmer-tin", name: "Wayward Gent Cocktail Rimmer Tin", category: "Wayward Add-On", description: "Handcrafted cocktail glass rimmer tin.", price_text: "$10.00 CAD", variants_text: "Single Tin", fulfilment: "ship", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Wayward Gent cocktail rimmer tin", status: "live", shopify_status: "not_connected", sort_order: 44 },
  { slug: "wedding-tasting-box", name: "Wedding Cake Tasting Box (6 pairings)", category: "Tasting Box", description: "Quarterly wedding tasting box (studio pickup or Canada-wide shipping). Weddings stay inquiry-led, never Shopify.", price_text: "$45.00 CAD", variants_text: "6 miniature pairings", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/bespoke-wedding-cake.jpg", photo_alt: "Wedding cake tasting box", status: "live", shopify_status: "not_applicable", sort_order: 50 },
  { slug: "custom-celebration-cakes", name: "Custom Celebration Cakes", category: "Custom & Sweet Table", description: "Bespoke celebration cakes by inquiry.", price_text: "From $85", variants_text: "Custom sizing", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/hero-cakehouse.jpg", photo_alt: "Custom celebration cakes", status: "live", shopify_status: "not_applicable", sort_order: 60 },
  { slug: "sweet-table-cupcakes", name: "Artisanal Cupcakes", category: "Custom & Sweet Table", description: "Hand-piped floral & classic cupcakes.", price_text: "$2.00 – $4.50 each", variants_text: "Per cupcake", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/hero-cakehouse.jpg", photo_alt: "Hand-piped floral cupcakes", status: "live", shopify_status: "not_applicable", sort_order: 62 },
  { slug: "sweet-table-macarons", name: "Macarons & Macaron Towers", category: "Custom & Sweet Table", description: "French macarons and tiered display towers.", price_text: "$42/doz · Towers $275–$570", variants_text: "Dozen / Tower", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/bespoke-wedding-cake.jpg", photo_alt: "Macarons and towers", status: "live", shopify_status: "not_applicable", sort_order: 64 },
  { slug: "sweet-table-croquembouche", name: "Croquembouche", category: "Custom & Sweet Table", description: "Choux pastry tower spun with caramel.", price_text: "$36/doz · Towers $220–$475", variants_text: "Dozen / Tower", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/bespoke-wedding-cake.jpg", photo_alt: "Croquembouche tower", status: "live", shopify_status: "not_applicable", sort_order: 66 },
  { slug: "sweet-table-meringues-tarts", name: "Meringues, Cream Tarts & Brioche Donuts", category: "Custom & Sweet Table", description: "Meringues ($24/doz, towers $175–$350), Cream Tarts ($150–$450), Brioche Donuts ($48–$60/doz), Gourmet & Decorated Cookies ($24–$85/doz).", price_text: "$24 – $450", variants_text: "By inquiry", fulfilment: "inquiry", inventory_or_seats: null, photo_url: "/assets/images/ig-holiday-cookies.jpg", photo_alt: "Decorated sugar cookies", status: "live", shopify_status: "not_applicable", sort_order: 68 },
  { slug: "recipe-oreo-brookie-sample", name: "Oreo Brookie (SAMPLE — Tammy to confirm)", category: "Recipe", description: "Layering fudgy brownie batter over cookie dough for a clean bakery slice.", price_text: "Free lead magnet", variants_text: "Beginner • 45 min • 1 pan", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/oreo-brookie.jpg", photo_alt: "Oreo Brookie Recipe", status: "sample", shopify_status: "not_applicable", sort_order: 80 },
  { slug: "recipe-cinnamon-buns-sample", name: "Classic Brioche Cinnamon Buns (SAMPLE — Tammy to confirm)", category: "Recipe", description: "Enriched brioche dough fermentation, tight spiral rolling, and cream-cheese glaze.", price_text: "Tammy to set", variants_text: "Intermediate • 2.5 hrs • 12 buns", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/ig-gingerbread-eggnog-buns.jpg", photo_alt: "Classic Brioche Cinnamon Buns", status: "sample", shopify_status: "not_connected", sort_order: 82 },
  { slug: "recipe-royal-icing-sample", name: "Royal Icing + Sugar Cookie Base (SAMPLE — Tammy to confirm)", category: "Recipe", description: "No-spread cookie dough chilling and outline vs. flood icing consistencies.", price_text: "Tammy to set", variants_text: "Beginner • 1.5 hrs • 24 cookies", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/ig-holiday-cookies.jpg", photo_alt: "Royal Icing and Sugar Cookie Base", status: "sample", shopify_status: "not_connected", sort_order: 84 },
  { slug: "recipe-pink-champagne-sample", name: "Pink Champagne Cake + Raspberry Filling (SAMPLE — Tammy to confirm)", category: "Recipe", description: "Champagne reduction sponge, scratch raspberry compote, and Swiss meringue buttercream.", price_text: "Tammy to set", variants_text: "Intermediate • 2 hrs • 3-layer cake", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/bespoke-wedding-cake.jpg", photo_alt: "Pink Champagne Cake and Raspberry Filling", status: "sample", shopify_status: "not_connected", sort_order: 86 },
  { slug: "recipe-brownie-cookie-sample", name: "Fudge Brownie + Stuffed Cookie Base (SAMPLE — Tammy to confirm)", category: "Recipe", description: "Shiny crackle-top brownies and tall NYC-style stuffed cookie shaping.", price_text: "Tammy to set", variants_text: "Beginner • 1 hr • 12 treats", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/bakers-box.jpg", photo_alt: "Fudge Brownie and Stuffed Cookie Base", status: "sample", shopify_status: "not_connected", sort_order: 88 },
  { slug: "recipe-seasonal-cookies-sample", name: "Seasonal Decorated Sugar Cookies (SAMPLE — Tammy to confirm)", category: "Recipe", description: "Wet-on-wet floral piping, colour mixing, and crisp detail drying.", price_text: "Tammy to set", variants_text: "All Levels • 2 hrs • 18 cookies", fulfilment: "digital", inventory_or_seats: null, photo_url: "/assets/images/hero-cakehouse.jpg", photo_alt: "Seasonal Decorated Sugar Cookies", status: "sample", shopify_status: "not_connected", sort_order: 90 },
];

export async function ensureSeedProducts(db) {
  await ensureCmsSchema(db);
  const cnt = await db.prepare("SELECT COUNT(*) AS cnt FROM products").first();
  if (Number(cnt?.cnt || 0) > 0) return;
  for (const p of SEED_PRODUCTS) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO products (slug, name, category, description, price_text, variants_text, fulfilment, inventory_or_seats, class_dates, photo_url, photo_alt, status, shopify_status, sort_order, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'system_seed')`
      )
      .bind(
        p.slug, p.name, p.category, p.description, p.price_text, p.variants_text, p.fulfilment,
        p.inventory_or_seats ?? null, p.class_dates || "", p.photo_url, p.photo_alt,
        p.status, p.shopify_status, p.sort_order
      )
      .run();
  }
}

export async function listProducts(db, { publicOnly = false, includeDrafts = false } = {}) {
  await ensureSeedProducts(db);
  const sql = publicOnly
    ? includeDrafts
      ? "SELECT * FROM products WHERE status IN ('live', 'draft', 'sample') ORDER BY sort_order ASC, id DESC"
      : "SELECT * FROM products WHERE status = 'live' ORDER BY sort_order ASC, id DESC"
    : "SELECT * FROM products ORDER BY sort_order ASC, id DESC";
  const res = await db.prepare(sql).all();
  return res.results || [];
}

export async function saveProduct(db, body, actorEmail) {
  await ensureSeedProducts(db);
  const name = clean(body?.name, 140);
  const category = clean(body?.category || "Other", 60);
  if (!name) return { ok: false, status: 400, error: "Product name is required" };

  const description = clean(body?.description, 1000);
  const priceText = clean(body?.price_text, 80);
  const variantsText = clean(body?.variants_text, 240);
  const fulfilment = clean(body?.fulfilment || "pickup", 40);
  const inv = body?.inventory_or_seats === "" || body?.inventory_or_seats === null || body?.inventory_or_seats === undefined
    ? null
    : Number(body.inventory_or_seats);
  const classDates = clean(body?.class_dates, 160);
  const photoUrl = clean(body?.photo_url, 300);
  const photoAlt = clean(body?.photo_alt, 200);
  const allowedStatuses = new Set(["live", "draft", "hidden", "sample"]);
  const status = allowedStatuses.has(body?.status) ? body.status : "draft";
  const isWedding = category === "Tasting Box" || category === "Wedding";
  const shopifyStatus = isWedding ? "not_applicable" : clean(body?.shopify_status || "not_connected", 40);
  const shopifyUrl = clean(body?.shopify_url, 300);
  const shopifyHandle = clean(body?.shopify_handle, 120);
  const shopifySku = clean(body?.shopify_sku, 80);
  const sortOrder = Number.isFinite(Number(body?.sort_order)) && body?.sort_order !== "" ? Number(body.sort_order) : 90;
  const id = Number(body?.id);

  if (Number.isInteger(id) && id > 0) {
    const existing = await db.prepare("SELECT * FROM products WHERE id = ?").bind(id).first();
    if (!existing) return { ok: false, status: 404, error: "Product not found" };
    await db
      .prepare(
        `UPDATE products SET name=?, category=?, description=?, price_text=?, variants_text=?, fulfilment=?, inventory_or_seats=?, class_dates=?, photo_url=?, photo_alt=?, status=?, shopify_status=?, shopify_url=?, shopify_handle=?, shopify_sku=?, sort_order=?, updated_by=?, updated_at=datetime('now') WHERE id=?`
      )
      .bind(name, category, description, priceText, variantsText, fulfilment, inv, classDates, photoUrl, photoAlt, status, shopifyStatus, shopifyUrl, shopifyHandle, shopifySku, sortOrder, actorEmail, id)
      .run();
    await db
      .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, ?, ?)")
      .bind(`product:${id}`, JSON.stringify({ name, category, description, price_text: priceText, variants_text: variantsText, fulfilment, inventory_or_seats: inv, class_dates: classDates, photo_url: photoUrl, photo_alt: photoAlt, status }), status, actorEmail)
      .run();
    return { ok: true, id, status };
  }

  const slug = `${slugify(name) || "item"}-${Date.now().toString(36).slice(-4)}`;
  const res = await db
    .prepare(
      `INSERT INTO products (slug, name, category, description, price_text, variants_text, fulfilment, inventory_or_seats, class_dates, photo_url, photo_alt, status, shopify_status, shopify_url, shopify_handle, shopify_sku, sort_order, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 90, ?)`
    )
    .bind(slug, name, category, description, priceText, variantsText, fulfilment, inv, classDates, photoUrl, photoAlt, status, shopifyStatus, shopifyUrl, shopifyHandle, shopifySku, actorEmail)
    .run();
  const newId = res.meta.last_row_id;
  await db
    .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, ?, ?)")
    .bind(`product:${newId}`, JSON.stringify({ name, category, description, price_text: priceText, variants_text: variantsText, fulfilment, inventory_or_seats: inv, class_dates: classDates, photo_url: photoUrl, photo_alt: photoAlt, status }), status, actorEmail)
    .run();
  return { ok: true, id: newId, slug, status };
}

export async function duplicateProduct(db, id, actorEmail) {
  await ensureSeedProducts(db);
  const src = await db.prepare("SELECT * FROM products WHERE id = ?").bind(id).first();
  if (!src) return { ok: false, status: 404, error: "Product not found" };
  const newSlug = `${src.slug}-copy-${Date.now().toString(36).slice(-4)}`;
  const res = await db
    .prepare(
      `INSERT INTO products (slug, name, category, description, price_text, variants_text, fulfilment, inventory_or_seats, class_dates, photo_url, photo_alt, status, shopify_status, shopify_url, shopify_handle, shopify_sku, sort_order, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?)`
    )
    .bind(newSlug, `${src.name} (Copy)`, src.category, src.description, src.price_text, src.variants_text, src.fulfilment, src.inventory_or_seats, src.class_dates, src.photo_url, src.photo_alt, src.shopify_status, src.shopify_url, src.shopify_handle, src.shopify_sku, src.sort_order + 1, actorEmail)
    .run();
  return { ok: true, id: res.meta.last_row_id, status: "draft" };
}

export async function deleteProduct(db, id) {
  await ensureSeedProducts(db);
  if (!Number.isInteger(id) || id <= 0) return { ok: false, status: 400, error: "Invalid product id" };
  const res = await db.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
  if (!res.meta.changes) return { ok: false, status: 404, error: "Product not found" };
  return { ok: true, deleted: id };
}

export async function listWhatsNew(db, { publicOnly = false, includeDrafts = false } = {}) {
  await ensureCmsSchema(db);
  const sql = publicOnly
    ? includeDrafts
      ? "SELECT * FROM whats_new_months WHERE status IN ('published', 'draft') ORDER BY id DESC LIMIT 10"
      : "SELECT * FROM whats_new_months WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT 5"
    : "SELECT * FROM whats_new_months ORDER BY id DESC LIMIT 20";
  const res = await db.prepare(sql).all();
  return res.results || [];
}

export async function saveWhatsNew(db, body, actorEmail) {
  await ensureCmsSchema(db);
  const monthLabel = clean(body?.month_label, 60);
  const title = clean(body?.title, 160);
  if (!monthLabel || !title) return { ok: false, status: 400, error: "Month label and headline are required" };

  const photoUrl = clean(body?.photo_url, 300);
  const photoAlt = clean(body?.photo_alt, 200);
  const storyText = clean(body?.story_text, 2000);
  const flashDates = clean(body?.flash_sale_dates, 300);
  const classDates = clean(body?.class_dates, 300);
  const boxFlavour = clean(body?.box_flavour, 200);
  const showDates = clean(body?.show_dates, 300);
  const recipeMonth = clean(body?.recipe_of_month, 200);
  const ctaLabel = clean(body?.cta_label, 80);
  const rawCtaUrl = clean(body?.cta_url, 300);
  const ctaUrl = rawCtaUrl.startsWith("/") || rawCtaUrl.startsWith("https://") ? rawCtaUrl : "";
  const allowed = new Set(["draft", "published", "archived"]);
  const status = allowed.has(body?.status) ? body.status : "draft";
  const id = Number(body?.id);

  if (Number.isInteger(id) && id > 0) {
    const existing = await db.prepare("SELECT * FROM whats_new_months WHERE id = ?").bind(id).first();
    if (!existing) return { ok: false, status: 404, error: "Month entry not found" };
    const pubAt = status === "published" ? existing.published_at || new Date().toISOString() : existing.published_at;
    await db
      .prepare(
        `UPDATE whats_new_months SET month_label=?, title=?, photo_url=?, photo_alt=?, story_text=?, flash_sale_dates=?, class_dates=?, box_flavour=?, show_dates=?, recipe_of_month=?, cta_label=?, cta_url=?, status=?, updated_by=?, updated_at=datetime('now'), published_at=? WHERE id=?`
      )
      .bind(monthLabel, title, photoUrl, photoAlt, storyText, flashDates, classDates, boxFlavour, showDates, recipeMonth, ctaLabel, ctaUrl, status, actorEmail, pubAt, id)
      .run();
    await db
      .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, ?, ?)")
      .bind(`whats_new:${id}`, JSON.stringify({ month_label: monthLabel, title, photo_url: photoUrl, photo_alt: photoAlt, story_text: storyText, flash_sale_dates: flashDates, class_dates: classDates, box_flavour: boxFlavour, show_dates: showDates, recipe_of_month: recipeMonth, cta_label: ctaLabel, cta_url: ctaUrl, status }), status, actorEmail)
      .run();
    return { ok: true, id, status };
  }

  const pubAt = status === "published" ? new Date().toISOString() : null;
  const res = await db
    .prepare(
      `INSERT INTO whats_new_months (month_label, title, photo_url, photo_alt, story_text, flash_sale_dates, class_dates, box_flavour, show_dates, recipe_of_month, cta_label, cta_url, status, updated_by, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(monthLabel, title, photoUrl, photoAlt, storyText, flashDates, classDates, boxFlavour, showDates, recipeMonth, ctaLabel, ctaUrl, status, actorEmail, pubAt)
    .run();
  const newId = res.meta.last_row_id;
  await db
    .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, ?, ?)")
    .bind(`whats_new:${newId}`, JSON.stringify({ month_label: monthLabel, title, photo_url: photoUrl, photo_alt: photoAlt, story_text: storyText, flash_sale_dates: flashDates, class_dates: classDates, box_flavour: boxFlavour, show_dates: showDates, recipe_of_month: recipeMonth, cta_label: ctaLabel, cta_url: ctaUrl, status }), status, actorEmail)
    .run();
  return { ok: true, id: newId, status };
}

export async function restoreWhatsNewVersion(db, id, versionId, actorEmail) {
  await ensureCmsSchema(db);
  const ver = await db
    .prepare("SELECT * FROM site_content_versions WHERE id = ? AND content_key = ?")
    .bind(versionId, `whats_new:${id}`)
    .first();
  if (!ver) return { ok: false, status: 404, error: "Version not found" };
  const d = JSON.parse(ver.value);
  return saveWhatsNew(db, { ...d, id }, actorEmail);
}

export async function deleteWhatsNew(db, id) {
  await ensureCmsSchema(db);
  if (!Number.isInteger(id) || id <= 0) return { ok: false, status: 400, error: "Invalid id" };
  const res = await db.prepare("DELETE FROM whats_new_months WHERE id = ?").bind(id).run();
  if (!res.meta.changes) return { ok: false, status: 404, error: "Month entry not found" };
  return { ok: true, deleted: id };
}

const SEED_TESTIMONIALS = [
  { author: "Ab. L.", context: "Wedding Client", quote: "Perfectly personalized and elegant cake. Tamara was wonderful to work with. She was responsive and had great ideas to make our wedding cake fit our theme and colours. It was not only pretty to look at but delicious as well - definitely a highlight of the wedding. Highly, highly recommended!", category: "wedding", sort_order: 10 },
  { author: "Alex", context: "Wedding Client", quote: "Tammy made us a beautiful semi-naked wedding cake with gold leaf detailing. We were able to pick up a cake-tasting box to decide on the flavour, and opted for 'pink champagne', though all of her flavours were amazing!", category: "wedding", sort_order: 20 },
  { author: "Sydney H.", context: "Wedding Client", quote: "Tam provided dessert for our wedding and it was a hit! The cake, cupcakes, macarons and dessert bars were absolutely delicious and the croquembouche brought everyone up for seconds. Tam is truly a talented baker!", category: "wedding", sort_order: 30 },
  { author: "Jessica M.", context: "Wedding Client", quote: "The wedding cake was so amazing and tasted great we agreed that we will come to you for our cake needs.", category: "wedding", sort_order: 40 },
  { author: "Britt S.", context: "Cake Client", quote: "Thank you sooo much for the cake!! It was delicious and everyone loved it 🤍", category: "cake", sort_order: 50 },
  { author: "Victoria M.", context: "Cookie Client", quote: "let me tell you, I made a huge mistake only buying one pack of cookies! They are to die for!", category: "cookies", sort_order: 60 },
  { author: "Katherine M.", context: "Cake Client", quote: "He LOVED the cake & it was DELICIOUS!!!", category: "cake", sort_order: 70 },
];

export async function ensureSeedTestimonials(db) {
  await ensureCmsSchema(db);
  const cnt = await db.prepare("SELECT COUNT(*) AS cnt FROM testimonials").first();
  if (Number(cnt?.cnt || 0) > 0) return;
  for (const t of SEED_TESTIMONIALS) {
    await db
      .prepare("INSERT INTO testimonials (author, context, quote, category, status, sort_order, updated_by) VALUES (?, ?, ?, ?, 'live', ?, 'system_seed')")
      .bind(t.author, t.context, t.quote, t.category, t.sort_order)
      .run();
  }
}

export async function listTestimonials(db, publicOnly = false) {
  await ensureSeedTestimonials(db);
  const sql = publicOnly
    ? "SELECT * FROM testimonials WHERE status = 'live' ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC";
  const res = await db.prepare(sql).all();
  return res.results || [];
}

export async function saveTestimonial(db, body, actorEmail) {
  await ensureSeedTestimonials(db);
  const author = clean(body?.author, 80);
  const quote = clean(body?.quote, 1000);
  if (!author || !quote) return { ok: false, status: 400, error: "Reviewer name and quote are required" };
  const context = clean(body?.context, 80);
  const category = clean(body?.category || "general", 40);
  const status = body?.status === "hidden" ? "hidden" : "live";
  const sortOrder = Number.isFinite(Number(body?.sort_order)) && body?.sort_order !== "" ? Number(body.sort_order) : 80;
  const id = Number(body?.id);

  if (Number.isInteger(id) && id > 0) {
    const existing = await db.prepare("SELECT * FROM testimonials WHERE id = ?").bind(id).first();
    if (!existing) return { ok: false, status: 404, error: "Testimonial not found" };
    await db
      .prepare("UPDATE testimonials SET author=?, context=?, quote=?, category=?, status=?, sort_order=?, updated_by=?, updated_at=datetime('now') WHERE id=?")
      .bind(author, context, quote, category, status, sortOrder, actorEmail, id)
      .run();
    await db
      .prepare("INSERT INTO site_content_versions (content_key, value, status, edited_by) VALUES (?, ?, ?, ?)")
      .bind(`testimonial:${id}`, JSON.stringify({ author, context, quote, category, status, sort_order: sortOrder }), status, actorEmail)
      .run();
    return { ok: true, id, status };
  }

  const res = await db
    .prepare("INSERT INTO testimonials (author, context, quote, category, status, sort_order, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(author, context, quote, category, status, sortOrder, actorEmail)
    .run();
  return { ok: true, id: res.meta.last_row_id, status };
}

export async function deleteTestimonial(db, id) {
  await ensureSeedTestimonials(db);
  if (!Number.isInteger(id) || id <= 0) return { ok: false, status: 400, error: "Invalid id" };
  const res = await db.prepare("DELETE FROM testimonials WHERE id = ?").bind(id).run();
  if (!res.meta.changes) return { ok: false, status: 404, error: "Testimonial not found" };
  return { ok: true, deleted: id };
}
