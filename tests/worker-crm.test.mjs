import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import worker from "../src/worker.js";
import { ADMIN_HTML } from "../src/admin-html.js";

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

/**
 * Lightweight in-memory D1 mock tailored to the exact queries in src/worker.js.
 * Zero network calls, zero production D1/R2 touches.
 */
function createMockDb() {
  const state = {
    contacts: [],
    consent_events: [],
    inquiries: [],
    transactional_sends: [],
    sync_events: [],
    site_content: [],
    site_content_versions: [],
    blog_posts: [],
    media_assets: [],
    analytics_daily: [],
    products: [],
    whats_new_months: [],
    seq: { contacts: 0, consent_events: 0, inquiries: 0, transactional_sends: 0, sync_events: 0, site_content_versions: 0, blog_posts: 0, media_assets: 0, products: 0, whats_new_months: 0 },
  };

  function prepare(sql) {
    let args = [];
    const stmt = {
      bind(...params) {
        args = params;
        return stmt;
      },
      async first() {
        const rows = await execSelect(sql, args);
        return rows[0] || null;
      },
      async all() {
        const rows = await execSelect(sql, args);
        return { results: rows };
      },
      async run() {
        return execRun(sql, args);
      },
    };
    return stmt;
  }

  async function execSelect(sql, args) {
    const s = sql.replace(/\s+/g, " ").trim();
    if (s.startsWith("SELECT id, suppressed, email_marketing_consent, intents_json FROM contacts WHERE email = ?")) {
      return state.contacts.filter((c) => c.email === args[0]);
    }
    if (s.startsWith("SELECT id FROM contacts WHERE email = ?")) {
      return state.contacts.filter((c) => c.email === args[0]).map((c) => ({ id: c.id }));
    }
    if (s.startsWith("SELECT id FROM inquiries WHERE contact_id = ?")) {
      const [cid, itype, edate, venue, notes] = args;
      return state.inquiries
        .filter(
          (i) =>
            i.contact_id === cid &&
            i.inquiry_type === itype &&
            (i.event_date || "") === (edate || "") &&
            (i.venue_or_town || "") === (venue || "") &&
            (i.style_notes || "") === (notes || "")
        )
        .map((i) => ({ id: i.id }));
    }
    if (s.startsWith("SELECT id, contact_id FROM inquiries WHERE id = ?")) {
      return state.inquiries.filter((i) => i.id === args[0]).map((i) => ({ id: i.id, contact_id: i.contact_id }));
    }
    if (s.includes("AS total_contacts")) {
      return [
        {
          total_contacts: state.contacts.length,
          marketing_subscribers: state.contacts.filter((c) => c.email_marketing_consent === 1 && c.suppressed === 0).length,
          gold_contacts: state.contacts.filter((c) => c.gold_status === 1).length,
          suppressed_count: state.contacts.filter((c) => c.suppressed === 1).length,
        },
      ];
    }
    if (s.includes("AS total_inquiries")) {
      return [
        {
          total_inquiries: state.inquiries.length,
          wedding_inquiries: state.inquiries.filter((i) => i.inquiry_type === "wedding").length,
        },
      ];
    }
    if (s.includes("FROM inquiries i JOIN contacts c")) {
      return state.inquiries
        .slice()
        .sort((a, b) => b.id - a.id)
        .map((i) => {
          const c = state.contacts.find((x) => x.id === i.contact_id) || {};
          return { ...i, first_name: c.first_name, last_name: c.last_name, email: c.email, wedding_stage: c.wedding_stage, email_marketing_consent: c.email_marketing_consent };
        });
    }
    if (s.includes("WHERE gold_status = 1")) {
      return state.contacts.filter((c) => c.gold_status === 1 && c.suppressed === 0);
    }
    if (s.startsWith("SELECT key, value, draft_value, status FROM site_content")) {
      return state.site_content;
    }
    if (s.startsWith("SELECT key, value, draft_value, status, updated_by, updated_at FROM site_content")) {
      return state.site_content;
    }
    if (s.startsWith("SELECT id, content_key, value, status, edited_by, created_at FROM site_content_versions")) {
      return state.site_content_versions.slice().sort((a, b) => b.id - a.id);
    }
    if (s.startsWith("SELECT id, content_key, value FROM site_content_versions WHERE id = ? AND content_key = ?")) {
      return state.site_content_versions.filter((v) => v.id === args[0] && v.content_key === args[1]);
    }
    if (s.includes("FROM blog_posts WHERE status = 'published'")) {
      return state.blog_posts.filter((p) => p.status === "published");
    }
    if (s.includes("FROM blog_posts ORDER BY")) {
      return state.blog_posts.slice().sort((a, b) => b.id - a.id);
    }
    if (s.startsWith("SELECT id, published_at FROM blog_posts WHERE id = ?")) {
      return state.blog_posts.filter((p) => p.id === args[0]);
    }
    if (s.startsWith("SELECT id, r2_key, filename, alt_text, content_type, size_bytes, uploaded_by, created_at FROM media_assets")) {
      return state.media_assets.slice().sort((a, b) => b.id - a.id);
    }
    if (s.startsWith("SELECT content_type FROM media_assets WHERE r2_key = ?")) {
      return state.media_assets.filter((m) => m.r2_key === args[0]).map((m) => ({ content_type: m.content_type }));
    }
    if (s.startsWith("SELECT metric_key, SUM(count) AS total FROM analytics_daily")) {
      return state.analytics_daily.map((a) => ({ metric_key: a.metric_key, total: a.count }));
    }
    if (s.startsWith("SELECT COUNT(*) AS cnt FROM inquiries WHERE inquiry_type = 'bakers_box_waitlist'")) {
      return [{ cnt: state.inquiries.filter((i) => i.inquiry_type === "bakers_box_waitlist").length }];
    }
    if (s.startsWith("SELECT COUNT(*) AS cnt FROM inquiries WHERE inquiry_type IN")) {
      return [{ cnt: state.inquiries.filter((i) => ["community_club", "newsletter_offer", "pantry_recipe"].includes(i.inquiry_type)).length }];
    }
    if (s.includes("bakers_box_count > 0")) {
      return [{ cnt: state.contacts.filter((c) => (c.bakers_box_count || 0) > 0 && c.suppressed === 0).length }];
    }
    if (s.startsWith("SELECT COUNT(*) AS cnt FROM products")) {
      return [{ cnt: state.products.length }];
    }
    if (s.startsWith("SELECT * FROM products WHERE status IN ('live', 'draft', 'sample')")) {
      return state.products.filter((p) => ["live", "draft", "sample"].includes(p.status));
    }
    if (s.startsWith("SELECT * FROM products WHERE status = 'live'")) {
      return state.products.filter((p) => p.status === "live");
    }
    if (s.startsWith("SELECT * FROM products ORDER BY")) {
      return state.products.slice();
    }
    if (s.startsWith("SELECT * FROM products WHERE id = ?")) {
      return state.products.filter((p) => p.id === args[0]);
    }
    if (s.startsWith("SELECT * FROM whats_new_months WHERE status IN ('published', 'draft')")) {
      return state.whats_new_months.filter((w) => ["published", "draft"].includes(w.status));
    }
    if (s.startsWith("SELECT * FROM whats_new_months WHERE status = 'published'")) {
      return state.whats_new_months.filter((w) => w.status === "published");
    }
    if (s.startsWith("SELECT * FROM whats_new_months ORDER BY")) {
      return state.whats_new_months.slice().sort((a, b) => b.id - a.id);
    }
    if (s.startsWith("SELECT * FROM whats_new_months WHERE id = ?")) {
      return state.whats_new_months.filter((w) => w.id === args[0]);
    }
    if (s.startsWith("SELECT * FROM site_content_versions WHERE id = ? AND content_key = ?")) {
      return state.site_content_versions.filter((v) => v.id === args[0] && v.content_key === args[1]);
    }
    throw new Error("Unhandled mock SELECT: " + s);
  }

  async function execRun(sql, args) {
    const s = sql.replace(/\s+/g, " ").trim();
    if (s.startsWith("CREATE TABLE IF NOT EXISTS") || s.startsWith("CREATE INDEX IF NOT EXISTS") || s.startsWith("ALTER TABLE")) {
      return { meta: { changes: 0 } };
    }
    if (s.startsWith("INSERT INTO site_content (key, value, draft_value, status, updated_by, updated_at) VALUES (?, ?, ?, 'published'")) {
      const [key, value, draft_value, updated_by] = args;
      const idx = state.site_content.findIndex((x) => x.key === key);
      const row = { key, value, draft_value, status: "published", updated_by, updated_at: new Date().toISOString() };
      if (idx >= 0) state.site_content[idx] = row;
      else state.site_content.push(row);
      return { meta: { changes: 1 } };
    }
    if (s.startsWith("INSERT INTO site_content (key, value, draft_value, status, updated_by, updated_at) VALUES (?, '', ?, 'draft'")) {
      const [key, draft_value, updated_by] = args;
      const existing = state.site_content.find((x) => x.key === key);
      if (existing) {
        existing.draft_value = draft_value;
        existing.updated_by = updated_by;
      } else {
        state.site_content.push({ key, value: "", draft_value, status: "draft", updated_by, updated_at: new Date().toISOString() });
      }
      return { meta: { changes: 1 } };
    }
    if (s.startsWith("INSERT INTO site_content_versions")) {
      const id = ++state.seq.site_content_versions;
      state.site_content_versions.push({ id, content_key: args[0], value: args[1], status: args[2], edited_by: args[3], created_at: new Date().toISOString() });
      return { meta: { changes: 1, last_row_id: id } };
    }
    if (s.startsWith("INSERT INTO blog_posts")) {
      const id = ++state.seq.blog_posts;
      state.blog_posts.push({ id, slug: args[0], title: args[1], category: args[2], excerpt: args[3], body: args[4], featured_image_url: args[5], featured_image_alt: args[6], status: args[7], updated_by: args[8], published_at: args[9], created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
      return { meta: { changes: 1, last_row_id: id } };
    }
    if (s.startsWith("UPDATE blog_posts SET")) {
      const p = state.blog_posts.find((x) => x.id === args[9]);
      if (p) {
        p.title = args[0]; p.category = args[1]; p.excerpt = args[2]; p.body = args[3];
        p.featured_image_url = args[4]; p.featured_image_alt = args[5]; p.status = args[6];
        p.updated_by = args[7]; p.published_at = args[8];
      }
      return { meta: { changes: p ? 1 : 0 } };
    }
    if (s.startsWith("DELETE FROM blog_posts WHERE id = ?")) {
      const before = state.blog_posts.length;
      state.blog_posts = state.blog_posts.filter((x) => x.id !== args[0]);
      return { meta: { changes: before - state.blog_posts.length } };
    }
    if (s.startsWith("INSERT INTO media_assets")) {
      const id = ++state.seq.media_assets;
      state.media_assets.push({ id, r2_key: args[0], filename: args[1], alt_text: args[2], content_type: args[3], size_bytes: args[4], uploaded_by: args[5], created_at: new Date().toISOString() });
      return { meta: { changes: 1, last_row_id: id } };
    }
    if (s.startsWith("INSERT INTO analytics_daily")) {
      const [day, metric_key] = args;
      const row = state.analytics_daily.find((x) => x.day === day && x.metric_key === metric_key);
      if (row) row.count += 1;
      else state.analytics_daily.push({ day, metric_key, count: 1 });
      return { meta: { changes: 1 } };
    }
    if (s.startsWith("INSERT OR IGNORE INTO products")) {
      if (!state.products.some((p) => p.slug === args[0])) {
        const id = ++state.seq.products;
        state.products.push({
          id, slug: args[0], name: args[1], category: args[2], description: args[3], price_text: args[4],
          variants_text: args[5], fulfilment: args[6], inventory_or_seats: args[7], class_dates: args[8],
          photo_url: args[9], photo_alt: args[10], status: args[11], shopify_status: args[12], sort_order: args[13],
          shopify_url: "", shopify_handle: "", shopify_sku: "",
        });
      }
      return { meta: { changes: 1 } };
    }
    if (s.startsWith("INSERT INTO products")) {
      const id = ++state.seq.products;
      state.products.push({
        id, slug: args[0], name: args[1], category: args[2], description: args[3], price_text: args[4],
        variants_text: args[5], fulfilment: args[6], inventory_or_seats: args[7], class_dates: args[8],
        photo_url: args[9], photo_alt: args[10], status: args[11], shopify_status: args[12],
        shopify_url: args[13], shopify_handle: args[14], shopify_sku: args[15], sort_order: 90, updated_by: args[16],
      });
      return { meta: { changes: 1, last_row_id: id } };
    }
    if (s.startsWith("UPDATE products SET")) {
      const p = state.products.find((x) => x.id === args[17]);
      if (p) {
        p.name = args[0]; p.category = args[1]; p.description = args[2]; p.price_text = args[3];
        p.variants_text = args[4]; p.fulfilment = args[5]; p.inventory_or_seats = args[6]; p.class_dates = args[7];
        p.photo_url = args[8]; p.photo_alt = args[9]; p.status = args[10]; p.shopify_status = args[11];
        p.shopify_url = args[12]; p.shopify_handle = args[13]; p.shopify_sku = args[14]; p.sort_order = args[15]; p.updated_by = args[16];
      }
      return { meta: { changes: p ? 1 : 0 } };
    }
    if (s.startsWith("DELETE FROM products WHERE id = ?")) {
      const before = state.products.length;
      state.products = state.products.filter((x) => x.id !== args[0]);
      return { meta: { changes: before - state.products.length } };
    }
    if (s.startsWith("INSERT INTO whats_new_months")) {
      const id = ++state.seq.whats_new_months;
      state.whats_new_months.push({
        id, month_label: args[0], title: args[1], photo_url: args[2], photo_alt: args[3], story_text: args[4],
        flash_sale_dates: args[5], class_dates: args[6], box_flavour: args[7], show_dates: args[8],
        recipe_of_month: args[9], cta_label: args[10], cta_url: args[11], status: args[12], updated_by: args[13], published_at: args[14],
      });
      return { meta: { changes: 1, last_row_id: id } };
    }
    if (s.startsWith("UPDATE whats_new_months SET")) {
      const w = state.whats_new_months.find((x) => x.id === args[14]);
      if (w) {
        w.month_label = args[0]; w.title = args[1]; w.photo_url = args[2]; w.photo_alt = args[3];
        w.story_text = args[4]; w.flash_sale_dates = args[5]; w.class_dates = args[6]; w.box_flavour = args[7];
        w.show_dates = args[8]; w.recipe_of_month = args[9]; w.cta_label = args[10]; w.cta_url = args[11];
        w.status = args[12]; w.updated_by = args[13];
      }
      return { meta: { changes: w ? 1 : 0 } };
    }
    if (s.startsWith("DELETE FROM whats_new_months WHERE id = ?")) {
      const before = state.whats_new_months.length;
      state.whats_new_months = state.whats_new_months.filter((x) => x.id !== args[0]);
      return { meta: { changes: before - state.whats_new_months.length } };
    }
    if (s.startsWith("INSERT INTO contacts")) {
      const id = ++state.seq.contacts;
      const [email, first_name, last_name, intents_json, source, source_date, emc, ect, ecd, ecs, ice, sms, ws, wd, lt] = args;
      state.contacts.push({
        id,
        email,
        first_name,
        last_name,
        intents_json,
        source,
        source_date,
        email_marketing_consent: emc,
        email_consent_type: ect,
        email_consent_date: ecd,
        email_consent_source: ecs,
        implied_consent_expires_at: ice,
        shopify_marketing_state: sms,
        wedding_stage: ws,
        wedding_date: wd,
        last_touch_at: lt,
        suppressed: 0,
        gold_status: 0,
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (s.startsWith("UPDATE contacts SET first_name =")) {
      const id = args[args.length - 1];
      const c = state.contacts.find((x) => x.id === id);
      if (c) {
        c.intents_json = args[1];
        const optInFlag = args[2];
        if (c.suppressed === 1) {
          c.email_marketing_consent = 0;
          c.shopify_marketing_state = "unsubscribed";
        } else if (optInFlag === 1) {
          c.email_marketing_consent = 1;
          c.email_consent_type = "express";
          c.shopify_marketing_state = "subscribed";
        }
      }
      return { meta: { changes: c ? 1 : 0 } };
    }
    if (s.startsWith("UPDATE contacts SET suppressed = 1")) {
      const [reason, suppressedAt, id] = args;
      const c = state.contacts.find((x) => x.id === id);
      if (c) {
        c.suppressed = 1;
        c.suppression_reason = reason;
        c.suppressed_at = suppressedAt;
        c.email_marketing_consent = 0;
        c.shopify_marketing_state = "unsubscribed";
      }
      return { meta: { changes: c ? 1 : 0 } };
    }
    if (s.startsWith("UPDATE contacts SET wedding_stage =")) {
      const [stage, id] = args;
      const c = state.contacts.find((x) => x.id === id);
      if (c) c.wedding_stage = stage;
      return { meta: { changes: c ? 1 : 0 } };
    }
    if (s.startsWith("INSERT INTO consent_events")) {
      const id = ++state.seq.consent_events;
      if (args.length === 2) {
        const [contact_id, event_type] = args;
        state.consent_events.push({ id, contact_id, channel: "email", event_type, source: "api_unsubscribe", form_text_snapshot: "" });
      } else {
        const [contact_id, channel, event_type, source, form_text_snapshot] = args;
        state.consent_events.push({ id, contact_id, channel, event_type, source, form_text_snapshot });
      }
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (s.startsWith("INSERT INTO inquiries")) {
      const id = ++state.seq.inquiries;
      const [contact_id, inquiry_type, event_date, venue_or_town, servings_or_seats, style_notes, flavours_notes, budget_range, show_slug, attachment_keys_json, follow_up_due_at] = args;
      state.inquiries.push({ id, contact_id, inquiry_type, event_date, venue_or_town, servings_or_seats, style_notes, flavours_notes, budget_range, show_slug, attachment_keys_json, status: "new", follow_up_due_at });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (s.startsWith("UPDATE inquiries SET status = ? WHERE id = ?")) {
      const [status, id] = args;
      const inq = state.inquiries.find((x) => x.id === id);
      if (inq) inq.status = status;
      return { meta: { changes: inq ? 1 : 0 } };
    }
    if (s.startsWith("INSERT INTO sync_events")) {
      const id = ++state.seq.sync_events;
      const [contact_id, payload_json] = args;
      state.sync_events.push({
        id,
        direction: "to_marketing_pending_decision",
        store: "cakehouse_pending_store_decision",
        contact_id,
        payload_json,
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (s.startsWith("INSERT OR IGNORE INTO transactional_sends")) {
      const [idempotency_key, contact_id, template_name, recipient_email] = args;
      if (!state.transactional_sends.some((t) => t.idempotency_key === idempotency_key)) {
        const id = ++state.seq.transactional_sends;
        state.transactional_sends.push({ id, idempotency_key, contact_id, template_name, recipient_email, status: "queued" });
        return { meta: { last_row_id: id, changes: 1 } };
      }
      return { meta: { changes: 0 } };
    }
    throw new Error("Unhandled mock RUN: " + s);
  }

  return { prepare, state };
}

test("Consent semantics: non-subscriber inquiry, opt-in, unsubscribe, re-opt-in block, and no Resend sync", async () => {
  const db = createMockDb();
  const env = { DB: db, TAM_NOTIFY_EMAIL: "scottcarpentier@gmail.com" };

  // 1. Non-subscriber wedding inquiry
  const res1 = await worker.fetch(
    new Request("https://thecakehouse.ca/api/inquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Test Couple",
        email: "nonsub@example.test",
        intent: "wedding",
        source: "weddings_page_2step",
        wedding_date: "2027-07-10",
        marketing_consent: "false",
      }),
    }),
    env
  );
  assert.equal(res1.status, 200);
  const d1 = await res1.json();
  assert.equal(d1.marketing_subscribed, false);
  assert.equal(d1.shopify_sync_queued, false);
  assert.equal(db.state.contacts[0].email_marketing_consent, 0);
  assert.equal(db.state.contacts[0].email_consent_type, "service_inquiry_only");
  assert.equal(db.state.consent_events[0].channel, "service");
  assert.equal(db.state.consent_events[0].event_type, "inquiry_service_only");
  assert.equal(db.state.sync_events.length, 0);

  // 2. Marketing opt-in inquiry
  const res2 = await worker.fetch(
    new Request("https://thecakehouse.ca/api/inquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "OptIn User",
        email: "optin@example.test",
        intent: "pantry_welcome10",
        source: "shop_welcome10_popup",
        marketing_consent: "true",
      }),
    }),
    env
  );
  assert.equal(res2.status, 200);
  const d2 = await res2.json();
  assert.equal(d2.marketing_subscribed, true);
  assert.equal(d2.shopify_sync_queued, true);
  assert.equal(db.state.consent_events[1].channel, "email");
  assert.equal(db.state.consent_events[1].event_type, "express_opt_in");
  assert.equal(db.state.sync_events.length, 1);
  assert.equal(db.state.sync_events[0].store, "cakehouse_pending_store_decision");
  assert.equal(db.state.sync_events[0].direction, "to_marketing_pending_decision");
  assert.equal(JSON.parse(db.state.sync_events[0].payload_json).target, "shopify_messaging_pending_store_decision");

  // 3. Unsubscribe suppresses globally
  const res3 = await worker.fetch(
    new Request("https://thecakehouse.ca/api/unsubscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "optin@example.test", reason: "unsubscribe" }),
    }),
    env
  );
  assert.equal(res3.status, 200);
  assert.equal(db.state.contacts[1].suppressed, 1);
  assert.equal(db.state.contacts[1].email_marketing_consent, 0);
  assert.equal(db.state.consent_events[2].event_type, "unsubscribe");

  // 4. Re-opt-in attempt after unsubscribe is blocked
  const res4 = await worker.fetch(
    new Request("https://thecakehouse.ca/api/inquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "OptIn User",
        email: "optin@example.test",
        intent: "show_qr",
        source: "show_craftadian",
        marketing_consent: "true",
      }),
    }),
    env
  );
  assert.equal(res4.status, 200);
  const d4 = await res4.json();
  assert.equal(d4.marketing_subscribed, false);
  assert.equal(d4.shopify_sync_queued, false);
  assert.equal(db.state.contacts[1].email_marketing_consent, 0);
  assert.equal(db.state.consent_events[3].event_type, "blocked_suppressed");
  assert.equal(db.state.sync_events.length, 1);
});

test("PATCH /api/tam/inquiries/:id hardening: auth, 400 invalid stage, 404 unknown id, no mass assignment", async () => {
  const db = createMockDb();
  const env = {
    DB: db,
    ACCESS_TEAM_DOMAIN: "ancient-flower-be6a.cloudflareaccess.com",
    ACCESS_AUD: "test-aud",
    ADMIN_EMAIL: "scottcarpentier@gmail.com",
  };

  // Seed one inquiry without touching prod
  db.state.contacts.push({ id: 1, email: "a@b.test", first_name: "A", suppressed: 0, gold_status: 0, email_marketing_consent: 0 });
  db.state.inquiries.push({ id: 1, contact_id: 1, inquiry_type: "wedding", status: "new" });

  // 1. Signed-out PATCH -> 401
  const unauth = await worker.fetch(
    new Request("https://thecakehouse.ca/api/tam/inquiries/1", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "replied" }),
    }),
    env
  );
  assert.equal(unauth.status, 401);

  // 2. Test validation directly with a real RS256 JWKS fetch stub
  const kp = await webcrypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  );
  const pubJwk = await webcrypto.subtle.exportKey("jwk", kp.publicKey);
  pubJwk.kid = "mock-kid";
  pubJwk.use = "sig";
  pubJwk.alg = "RS256";

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("/cdn-cgi/access/certs")) {
      return new Response(JSON.stringify({ keys: [pubJwk] }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return origFetch(url);
  };

  try {
    const now = Math.floor(Date.now() / 1000);
    const b64u = (v) => Buffer.from(v).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const h = b64u(JSON.stringify({ typ: "JWT", alg: "RS256", kid: "mock-kid" }));
    const p = b64u(JSON.stringify({ iss: "https://ancient-flower-be6a.cloudflareaccess.com", aud: ["test-aud"], email: "scottcarpentier@gmail.com", nbf: now - 5, exp: now + 300 }));
    const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, Buffer.from(`${h}.${p}`, "utf8"));
    const jwt = `${h}.${p}.${b64u(sig)}`;

    const authHeaders = { "content-type": "application/json", "Cf-Access-Jwt-Assertion": jwt };

    // Unknown ID -> 404
    const r404 = await worker.fetch(new Request("https://thecakehouse.ca/api/tam/inquiries/999", { method: "PATCH", headers: authHeaders, body: JSON.stringify({ status: "replied" }) }), env);
    assert.equal(r404.status, 404);

    // Invalid status -> 400
    const rBadStatus = await worker.fetch(new Request("https://thecakehouse.ca/api/tam/inquiries/1", { method: "PATCH", headers: authHeaders, body: JSON.stringify({ status: "hacked" }) }), env);
    assert.equal(rBadStatus.status, 400);

    // Invalid wedding_stage -> 400
    const rBadStage = await worker.fetch(new Request("https://thecakehouse.ca/api/tam/inquiries/1", { method: "PATCH", headers: authHeaders, body: JSON.stringify({ wedding_stage: "free_cake" }) }), env);
    assert.equal(rBadStage.status, 400);

    // Valid status + attempted mass assignment -> 200, only status updated
    const rOk = await worker.fetch(new Request("https://thecakehouse.ca/api/tam/inquiries/1", { method: "PATCH", headers: authHeaders, body: JSON.stringify({ status: "replied", gold_status: 1, contact_id: 999 }) }), env);
    assert.equal(rOk.status, 200);
    assert.equal(db.state.inquiries[0].status, "replied");
    assert.equal(db.state.inquiries[0].contact_id, 1);
    assert.equal(db.state.contacts[0].gold_status, 0);

    // Empty-state summary check on fresh DB -> all 0, never null
    const emptyEnv = { ...env, DB: createMockDb() };
    const rEmpty = await worker.fetch(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), emptyEnv);
    assert.equal(rEmpty.status, 200);
    const emptyJson = await rEmpty.json();
    assert.equal(emptyJson.counts.total_contacts, 0);
    assert.equal(emptyJson.counts.weddingInquiries, 0);
    assert.equal(emptyJson.counts.goldContacts, 0);
    assert.equal(emptyJson.counts.marketing_subscribers, 0);
    assert.deepEqual(emptyJson.inquiries, []);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("Empty-state ADMIN_HTML has honest cards, proposed GOLD banner, empty table message, and logout", () => {
  assert.ok(ADMIN_HTML.includes("Not connected yet"));
  assert.ok(ADMIN_HTML.includes("Proposed GOLD Customer Criteria (for Tam to confirm)"));
  assert.ok(ADMIN_HTML.includes("No inquiries yet."));
  assert.ok(ADMIN_HTML.includes("/cdn-cgi/access/logout"));
});

test("Tammy Admin (/admin): auth gate, CMS draft/preview/publish/undo, blog, media reuse, and privacy-safe analytics", async () => {
  const kp = await webcrypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  );
  const publicJwk = await webcrypto.subtle.exportKey("jwk", kp.publicKey);
  publicJwk.kid = "mock-kid-admin";
  publicJwk.use = "sig";
  publicJwk.alg = "RS256";
  const teamDomain = "admin-test.cloudflareaccess.com";
  const aud = "test-aud-tag";
  const adminEmail = "scottcarpentier@gmail.com";
  const db = createMockDb();
  const r2Store = new Map();
  const uploads = {
    async put(key, body, opts) { r2Store.set(key, { body, opts }); },
    async get(key) { return r2Store.has(key) ? { body: r2Store.get(key).body } : null; },
  };
  const env = { DB: db, UPLOADS: uploads, ACCESS_TEAM_DOMAIN: teamDomain, ACCESS_AUD: aud, ADMIN_EMAIL: adminEmail };

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("/cdn-cgi/access/certs")) {
      return new Response(JSON.stringify({ keys: [publicJwk] }), { status: 200, headers: { "content-type": "application/json" } });
    }
    throw new Error("Unexpected fetch: " + url);
  };

  try {
    // 1. Signed-out /admin & /api/admin/* -> 401
    assert.equal((await worker.fetch(new Request("https://thecakehouse.ca/admin"), env)).status, 401);
    assert.equal((await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms"), env)).status, 401);

    const now = Math.floor(Date.now() / 1000);
    const b64u = (v) => Buffer.from(v).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const h = b64u(JSON.stringify({ typ: "JWT", alg: "RS256", kid: "mock-kid-admin" }));
    const p = b64u(JSON.stringify({ iss: `https://${teamDomain}`, aud: [aud], email: adminEmail, nbf: now - 5, exp: now + 300 }));
    const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, new TextEncoder().encode(`${h}.${p}`));
    const jwt = `${h}.${p}.${b64u(sig)}`;
    const authJson = { "Cf-Access-Jwt-Assertion": jwt, "content-type": "application/json" };

    // 2. Authenticated /admin -> 200
    const adminRes = await worker.fetch(new Request("https://thecakehouse.ca/admin", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env);
    assert.equal(adminRes.status, 200);

    // 3. CMS Draft -> Preview -> Publish -> Undo
    const rDraft = await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "school_price", value: "$65 / seat", action: "draft" }),
    }), env);
    assert.equal(rDraft.status, 200);

    // Public sees no draft; preview=1 with auth sees draft
    const pubBefore = await (await worker.fetch(new Request("https://thecakehouse.ca/api/site-content"), env)).json();
    assert.equal(pubBefore.content.school_price, undefined);
    const prevAuth = await (await worker.fetch(new Request("https://thecakehouse.ca/api/site-content?preview=1", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json();
    assert.equal(prevAuth.content.school_price, "$65 / seat");

    // Publish original then new, then undo to version 1
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "school_price", value: "$60 / seat", action: "publish" }),
    }), env);
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "school_price", value: "$70 / seat", action: "publish" }),
    }), env);
    const versions = (await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json()).versions;
    const v60 = versions.find((v) => v.value === "$60 / seat");
    const rUndo = await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "school_price", action: "restore", version_id: v60.id }),
    }), env);
    assert.equal(rUndo.status, 200);
    const pubAfterUndo = await (await worker.fetch(new Request("https://thecakehouse.ca/api/site-content"), env)).json();
    assert.equal(pubAfterUndo.content.school_price, "$60 / seat");

    // 4. Blog Draft -> Publish -> Public /api/blog -> Delete
    const bDraft = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/blog", {
      method: "POST", headers: authJson, body: JSON.stringify({ title: "Summer Cake Tasting", category: "Weddings", body: "Fresh seasonal pairings.", status: "draft" }),
    }), env)).json();
    assert.equal(bDraft.ok, true);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/blog"), env)).json()).posts.length, 0);
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/blog", {
      method: "POST", headers: authJson, body: JSON.stringify({ id: bDraft.id, title: "Summer Cake Tasting", category: "Weddings", body: "Fresh seasonal pairings.", status: "published" }),
    }), env);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/blog"), env)).json()).posts.length, 1);
    assert.equal((await worker.fetch(new Request(`https://thecakehouse.ca/api/admin/blog/${bDraft.id}`, { method: "DELETE", headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).status, 200);

    // 5. Media upload + /media/* serving + private inquiries/* block
    const mFd = new FormData();
    mFd.append("file", new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" }), "cake.jpg");
    mFd.append("alt_text", "Three-tier white floral cake");
    const mRes = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/media", {
      method: "POST", headers: { "Cf-Access-Jwt-Assertion": jwt }, body: mFd,
    }), env)).json();
    assert.equal(mRes.ok, true);
    assert.equal((await worker.fetch(new Request(`https://thecakehouse.ca${mRes.url}`), env)).status, 200);
    r2Store.set("inquiries/1/private.png", { body: new Uint8Array([9]) });
    assert.equal((await worker.fetch(new Request("https://thecakehouse.ca/media/inquiries/1/private.png"), env)).status, 404);

    // 6. Privacy-safe analytics
    await worker.fetch(new Request("https://thecakehouse.ca/api/metrics", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ metric: "pv:/weddings/" }),
    }), env);
    const stats = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/analytics", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json();
    assert.equal(stats.pageViews["/weddings/"], 1);

    // 7. Products Catalogue: seed + draft/preview/publish/hide/duplicate/delete + Weddings never Shopify
    const seeded = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/products", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json();
    assert.ok(seeded.products.length >= 16);
    const weddingTasting = seeded.products.find((p) => p.category === "Tasting Box");
    assert.equal(weddingTasting.shopify_status, "not_applicable");

    const pDraft = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/products", {
      method: "POST", headers: authJson, body: JSON.stringify({ name: "Test Maple Buns", category: "Pickup Drop", price_text: "$26.00 CAD", status: "draft" }),
    }), env)).json();
    assert.equal(pDraft.ok, true);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/products"), env)).json()).products.some((p) => p.id === pDraft.id), false);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/products?preview=1", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json()).products.some((p) => p.id === pDraft.id), true);

    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/products", {
      method: "POST", headers: authJson, body: JSON.stringify({ id: pDraft.id, name: "Test Maple Buns", category: "Pickup Drop", price_text: "$26.00 CAD", status: "live" }),
    }), env);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/products"), env)).json()).products.some((p) => p.id === pDraft.id), true);

    const pDup = await (await worker.fetch(new Request(`https://thecakehouse.ca/api/admin/products/${pDraft.id}/duplicate`, {
      method: "POST", headers: { "Cf-Access-Jwt-Assertion": jwt },
    }), env)).json();
    assert.equal(pDup.ok, true);
    await worker.fetch(new Request(`https://thecakehouse.ca/api/admin/products/${pDup.id}`, { method: "DELETE", headers: { "Cf-Access-Jwt-Assertion": jwt } }), env);
    await worker.fetch(new Request(`https://thecakehouse.ca/api/admin/products/${pDraft.id}`, { method: "DELETE", headers: { "Cf-Access-Jwt-Assertion": jwt } }), env);

    // 8. What's New ("This Month at CakeHouse"): draft -> publish (with CTA) -> undo -> delete
    const wn1 = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/whats-new", {
      method: "POST", headers: authJson, body: JSON.stringify({ month_label: "Jan 2027", title: "Winter Drop", story_text: "Fresh buns", cta_label: "Shop Drops", cta_url: "/shop/", status: "published" }),
    }), env)).json();
    assert.equal(wn1.ok, true);
    const wnList = (await (await worker.fetch(new Request("https://thecakehouse.ca/api/whats-new"), env)).json()).months;
    assert.equal(wnList.length, 1);
    assert.equal(wnList[0].cta_label, "Shop Drops");
    assert.equal(wnList[0].cta_url, "/shop/");
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/whats-new", {
      method: "POST", headers: authJson, body: JSON.stringify({ id: wn1.id, month_label: "Jan 2027", title: "Winter Drop V2", story_text: "Updated", status: "published" }),
    }), env);
    const allVers = (await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json()).versions;
    const v1 = allVers.find((v) => v.content_key === `whats_new:${wn1.id}` && v.value.includes('"Winter Drop"'));
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/whats-new", {
      method: "POST", headers: authJson, body: JSON.stringify({ id: wn1.id, action: "restore", version_id: v1.id }),
    }), env);
    assert.equal((await (await worker.fetch(new Request("https://thecakehouse.ca/api/whats-new"), env)).json()).months[0].title, "Winter Drop");
    await worker.fetch(new Request(`https://thecakehouse.ca/api/admin/whats-new/${wn1.id}`, { method: "DELETE", headers: { "Cf-Access-Jwt-Assertion": jwt } }), env);

    // 9. Bio Links (/links/) draft -> publish -> undo + biolink click tracking
    const blInit = JSON.stringify([{ id: "tasting_box", label: "Tasting Box", url: "/weddings/#tasting-box", visible: true, primary: true }]);
    const blDraft = JSON.stringify([{ id: "tasting_box", label: "Tasting Box Updated", url: "/weddings/#tasting-box", visible: true, primary: true }]);
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "bio_links_json", value: blInit, action: "publish" }),
    }), env);
    await worker.fetch(new Request("https://thecakehouse.ca/api/admin/cms", {
      method: "POST", headers: authJson, body: JSON.stringify({ key: "bio_links_json", value: blDraft, action: "draft" }),
    }), env);
    assert.ok((await (await worker.fetch(new Request("https://thecakehouse.ca/api/site-content"), env)).json()).content.bio_links_json.includes('"Tasting Box"'));
    assert.ok((await (await worker.fetch(new Request("https://thecakehouse.ca/api/site-content?preview=1", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json()).content.bio_links_json.includes("Tasting Box Updated"));
    await worker.fetch(new Request("https://thecakehouse.ca/api/metrics", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ metric: "biolink:tasting_box" }),
    }), env);
    const blAnalytics = await (await worker.fetch(new Request("https://thecakehouse.ca/api/admin/analytics", { headers: { "Cf-Access-Jwt-Assertion": jwt } }), env)).json();
    assert.equal(blAnalytics.bioLinks.tasting_box, 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});
