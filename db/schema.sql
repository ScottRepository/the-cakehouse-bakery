-- The CakeHouse Bakery — Master Customer Record & CRM Schema (Cloudflare D1)
-- Single source of truth across thecakehouse.ca (Cloudflare) + future Shopify store.
-- Transactional email is frozen (off/queued); marketing sender is pending reveal decision (proposed: Shopify Messaging).
-- NO secrets stored here.

PRAGMA foreign_keys = ON;

-- 1. Master person record (one row per person across CakeHouse + Wayward Gent)
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  phone TEXT,
  first_name TEXT,
  last_name TEXT,
  primary_brand TEXT NOT NULL DEFAULT 'cakehouse', -- 'cakehouse' | 'wayward' | 'both'
  intents_json TEXT NOT NULL DEFAULT '[]',         -- e.g. ["wedding","class","pantry","show","custom_cake"]
  source TEXT,                                     -- e.g. 'wedding_form', 'show_qr_craftadian_2026', 'pantry_welcome10'
  source_date TEXT,                                -- ISO 8601
  -- Separate CASL consent tracking (inquiry submission is NOT marketing opt-in)
  email_marketing_consent INTEGER NOT NULL DEFAULT 0,   -- 0 = no, 1 = yes
  email_consent_type TEXT,                              -- 'express' | 'implied_inquiry' | 'implied_purchase' | 'none'
  email_consent_date TEXT,
  email_consent_source TEXT,
  implied_consent_expires_at TEXT,                      -- +6 mo from inquiry, +2 yr from purchase
  sms_marketing_consent INTEGER NOT NULL DEFAULT 0,
  sms_consent_date TEXT,
  -- Global suppression (unsubscribe/bounce/complaint anywhere suppresses everywhere)
  suppressed INTEGER NOT NULL DEFAULT 0,
  suppression_reason TEXT,                              -- 'unsubscribe' | 'hard_bounce' | 'complaint' | 'manual'
  suppressed_at TEXT,
  -- Shopify sync state
  shopify_cakehouse_customer_id TEXT,
  shopify_wayward_customer_id TEXT,
  shopify_marketing_state TEXT NOT NULL DEFAULT 'not_subscribed', -- 'subscribed' | 'not_subscribed' | 'unsubscribed'
  -- Wedding pipeline & commerce summary
  wedding_stage TEXT,                                   -- 'inquiry'|'date_check'|'tasting'|'quote_sent'|'booked'|'final_details'|'delivered'|'anniversary'
  wedding_date TEXT,
  lifetime_spend_cents INTEGER NOT NULL DEFAULT 0,
  bakers_box_count INTEGER NOT NULL DEFAULT 0,
  class_count INTEGER NOT NULL DEFAULT 0,
  has_booked_wedding INTEGER NOT NULL DEFAULT 0,
  gold_status INTEGER NOT NULL DEFAULT 0,               -- Rule to confirm: booked wedding OR 3+ boxes OR 2+ classes OR $300+
  gold_score INTEGER NOT NULL DEFAULT 0,
  last_touch_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_contacts_gold ON contacts(gold_status);
CREATE INDEX IF NOT EXISTS idx_contacts_suppressed ON contacts(suppressed);

-- 2. Immutable CASL consent & suppression audit log
CREATE TABLE IF NOT EXISTS consent_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  channel TEXT NOT NULL,           -- 'email' | 'sms'
  event_type TEXT NOT NULL,        -- 'express_opt_in' | 'double_opt_in_confirmed' | 'implied_inquiry' | 'implied_purchase' | 'unsubscribe' | 'hard_bounce' | 'complaint'
  source TEXT NOT NULL,            -- form slug, show slug, shopify webhook, flodesk import
  form_text_snapshot TEXT,         -- exact checkbox wording shown to user
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
);

-- 3. Inquiries (weddings, custom cakes, private classes, show QR, contact hub)
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  inquiry_type TEXT NOT NULL,      -- 'wedding' | 'custom_cake' | 'class_waitlist' | 'private_class' | 'show_qr' | 'contact' | 'vendor_partnership'
  event_date TEXT,
  venue_or_town TEXT,
  servings_or_seats INTEGER,
  style_notes TEXT,
  flavours_notes TEXT,
  budget_range TEXT,
  show_slug TEXT,
  attachment_keys_json TEXT NOT NULL DEFAULT '[]', -- R2 object keys
  status TEXT NOT NULL DEFAULT 'new',              -- 'new' | 'replied' | 'follow_up_scheduled' | 'closed'
  follow_up_due_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
);

-- 4. Transactional email log with idempotency (prevents duplicate sends on retry)
CREATE TABLE IF NOT EXISTS transactional_sends (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idempotency_key TEXT NOT NULL UNIQUE,
  contact_id INTEGER,
  template_name TEXT NOT NULL,     -- 'wedding_inquiry_ack' | 'tam_new_inquiry_alert' | 'custom_cake_ack' | 'class_waitlist_ack'
  recipient_email TEXT NOT NULL,
  provider_message_id TEXT,
  status TEXT NOT NULL DEFAULT 'queued', -- 'queued' | 'sent' | 'bounced' | 'complained' | 'failed'
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
);

-- 5. Sync queue (backend -> Shopify customer tags/metafields for marketing-consented contacts only)
CREATE TABLE IF NOT EXISTS sync_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  direction TEXT NOT NULL,         -- 'to_shopify' | 'from_shopify'
  store TEXT NOT NULL,             -- 'cakehouse' | 'wayward'
  contact_id INTEGER,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'done' | 'failed'
  error_message TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);

-- 6. Tammy Admin CMS content (draft / published) + version history for Undo
CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published', -- 'draft' | 'published'
  draft_value TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_content_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_key TEXT NOT NULL,
  value TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published', -- 'draft' | 'published' | 'restored'
  edited_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_cms_versions_key ON site_content_versions(content_key, id DESC);

-- 7. Blog CMS (draft / published posts; zero fabricated Wix posts)
CREATE TABLE IF NOT EXISTS blog_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Weddings',
  excerpt TEXT,
  body TEXT NOT NULL,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft' | 'published'
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT
);

-- 8. R2 Media Library (publicly servable via /media/<r2_key>; separate from private inquiry uploads)
CREATE TABLE IF NOT EXISTS media_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  r2_key TEXT NOT NULL UNIQUE,
  filename TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 9. Privacy-safe aggregated analytics ("Numbers" card — zero PII, no cookies, no visitor IDs)
CREATE TABLE IF NOT EXISTS analytics_daily (
  day TEXT NOT NULL,
  metric_key TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, metric_key)
);

-- 10. Products & Offerings Catalogue (Draft/Preview/Publish + future Shopify fields)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Box' | 'Class' | 'Recipe' | 'Pickup Drop' | 'Tasting Box' | 'Custom & Sweet Table' | 'Wayward Add-On' | 'Gift Card' | 'Other'
  description TEXT NOT NULL DEFAULT '',
  price_text TEXT NOT NULL DEFAULT '',
  variants_text TEXT NOT NULL DEFAULT '',
  fulfilment TEXT NOT NULL DEFAULT 'pickup', -- 'ship' | 'pickup' | 'digital' | 'class_seat' | 'inquiry'
  inventory_or_seats INTEGER,
  class_dates TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  photo_alt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft', -- 'live' | 'draft' | 'hidden' | 'sample'
  shopify_status TEXT NOT NULL DEFAULT 'not_connected', -- 'not_connected' | 'linked' | 'not_applicable'
  shopify_url TEXT NOT NULL DEFAULT '',
  shopify_handle TEXT NOT NULL DEFAULT '',
  shopify_sku TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 100,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 11. What's New — This Month at CakeHouse
CREATE TABLE IF NOT EXISTS whats_new_months (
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
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft' | 'published' | 'archived'
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT
);

-- 12. Testimonials ("Word on the Street" — seeded verbatim from old Wix site)
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general', -- 'wedding' | 'cake' | 'cookies' | 'class' | 'general'
  status TEXT NOT NULL DEFAULT 'live', -- 'live' | 'hidden'
  sort_order INTEGER NOT NULL DEFAULT 10,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
