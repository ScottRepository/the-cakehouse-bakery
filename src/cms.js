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
]);

const ALLOWED_METRIC_PREFIXES = ["pv:", "form_start:", "form_submit:", "src:", "popup_signup"];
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
  ];
  for (const sql of stmts) {
    await db.prepare(sql).run();
  }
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
    db.prepare("SELECT id, content_key, value, status, edited_by, created_at FROM site_content_versions ORDER BY id DESC LIMIT 40").all(),
  ]);
  return {
    items: contentRes.results || [],
    versions: versionsRes.results || [],
  };
}

export async function saveAdminCmsEdit(db, body, actorEmail) {
  await ensureCmsSchema(db);
  const key = clean(body?.key, 80);
  const meta = ALLOWED_CMS_KEYS.get(key);
  if (!meta) return { ok: false, status: 400, error: "Invalid content key" };

  const action = clean(body?.action || "draft", 20); // 'draft' | 'publish' | 'restore'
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

  const value = clean(body?.value, meta.max);
  if (!value) return { ok: false, status: 400, error: `${meta.label} cannot be empty` };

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
  const res = await db
    .prepare("SELECT metric_key, SUM(count) AS total FROM analytics_daily WHERE day >= date('now', '-30 days') GROUP BY metric_key ORDER BY total DESC")
    .all();
  const rows = res.results || [];
  const pageViews = {};
  const formStarts = {};
  const formSubmits = {};
  const sources = {};
  let popupSignups = 0;

  for (const r of rows) {
    const k = r.metric_key;
    const n = Number(r.total || 0);
    if (k.startsWith("pv:")) pageViews[k.slice(3)] = n;
    else if (k.startsWith("form_start:")) formStarts[k.slice(11)] = n;
    else if (k.startsWith("form_submit:")) formSubmits[k.slice(12)] = n;
    else if (k.startsWith("src:")) sources[k.slice(4)] = n;
    else if (k === "popup_signup") popupSignups += n;
  }

  return { pageViews, formStarts, formSubmits, sources, popupSignups };
}
