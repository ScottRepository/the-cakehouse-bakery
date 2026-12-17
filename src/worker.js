/**
 * The CakeHouse Bakery — Cloudflare Worker (API + Static Assets)
 *
 * Bindings (synced in wrangler.toml):
 *   - ASSETS : Static Assets binding (./)
 *   - DB     : Cloudflare D1 database (cakehouse-crm)
 *   - UPLOADS: Cloudflare R2 bucket (cakehouse-inquiries, private)
 *   - EMAIL  : Optional Cloudflare Email Service binding (currently OFF)
 *
 * Env vars:
 *   - TAM_NOTIFY_EMAIL, REPLY_TO_EMAIL, FROM_EMAIL, ADMIN_EMAIL
 *   - Optional ACCESS_TEAM_DOMAIN, ACCESS_AUD (for full RS256 JWKS verification)
 */

import { ADMIN_HTML } from "./admin-html.js";
import { verifyAccessJwt } from "./auth.js";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
};

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const ALLOWED_INQUIRY_STATUSES = new Set([
  "new",
  "replied",
  "follow_up_scheduled",
  "closed",
]);
const ALLOWED_WEDDING_STAGES = new Set([
  "inquiry",
  "date_check",
  "tasting",
  "quote_sent",
  "booked",
  "final_details",
  "delivered",
  "anniversary",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB per photo
const MAX_UPLOAD_COUNT = 5;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function cleanText(val, max = 500) {
  return String(val ?? "").trim().slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function addMonthsIso(isoDate, months) {
  const d = new Date(isoDate);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString();
}

function isAdminPath(pathname) {
  return pathname === "/tam-dashboard" || pathname.startsWith("/tam-dashboard/") || pathname.startsWith("/api/tam/");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Enforce Cloudflare Access on /tam-dashboard/* and /api/tam/* before any data is read
    if (isAdminPath(url.pathname)) {
      const auth = await verifyAccessJwt(request, env);
      if (!auth.ok) {
        if (url.pathname.startsWith("/api/")) {
          return json({ ok: false, error: auth.reason }, auth.status);
        }
        return new Response(
          "<!DOCTYPE html><html><head><meta name='robots' content='noindex,nofollow'><title>401 Unauthorized</title></head><body style='font-family:sans-serif;padding:40px;'><h1>401 Unauthorized</h1><p>Admin access requires Cloudflare Access authentication.</p></body></html>",
          {
            status: auth.status,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store",
              "x-robots-tag": "noindex, nofollow",
            },
          }
        );
      }
      if (url.pathname === "/tam-dashboard" || url.pathname === "/tam-dashboard/") {
        return new Response(ADMIN_HTML, {
          status: 200,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "x-robots-tag": "noindex, nofollow",
          },
        });
      }
    }

    // 2. Health & binding status check (safe: reveals no secrets)
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        bindings: {
          db: Boolean(env.DB),
          uploads: Boolean(env.UPLOADS),
          email: Boolean(env.EMAIL),
        },
        timestamp: new Date().toISOString(),
      });
    }

    // 3. Submit any lead / inquiry form
    if (url.pathname === "/api/inquiries" && request.method === "POST") {
      return handleInquirySubmit(request, env);
    }

    // 4. Global unsubscribe / suppression endpoint
    if (url.pathname === "/api/unsubscribe" && request.method === "POST") {
      return handleUnsubscribe(request, env);
    }

    // 5. Protected Tam Dashboard API
    if (url.pathname === "/api/tam/summary" && request.method === "GET") {
      return handleTamSummary(env);
    }

    if (url.pathname.startsWith("/api/tam/inquiries/") && request.method === "PATCH") {
      const id = Number(url.pathname.split("/").pop());
      return handleTamInquiryUpdate(id, request, env);
    }

    // 6. Serve static assets with noindex header during preview
    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }
    return new Response("Static assets binding not configured.", { status: 500 });
  },
};

async function handleInquirySubmit(request, env) {
  if (!env.DB) {
    return json(
      { ok: false, code: "DB_NOT_BOUND", error: "Cloudflare D1 database (DB) is not bound yet." },
      503
    );
  }

  let formData;
  const ctype = request.headers.get("content-type") || "";
  if (ctype.includes("multipart/form-data")) {
    formData = await request.formData();
  } else if (ctype.includes("application/json")) {
    const body = await request.json();
    formData = new Map(Object.entries(body));
  } else {
    formData = await request.formData();
  }

  const get = (k) => cleanText(formData.get(k), 1000);
  const email = get("email").toLowerCase();
  const name = get("name") || get("first_name");
  const intent = get("intent") || get("intent_topic") || "contact";
  const source = get("source") || "website_form";
  const marketingConsent = get("marketing_consent") === "true" || get("marketing_consent") === "on";
  const consentSnapshot = get("consent_snapshot") || "";
  const eventDate = get("wedding_date") || get("event_date") || null;
  const venue = get("venue") || null;
  const notes = get("style") || get("occasion") || get("message") || null;

  if (!isValidEmail(email) || !name) {
    return json({ ok: false, error: "Please provide a valid name and email address." }, 400);
  }

  // Validate photo attachments BEFORE writing DB records
  const validFiles = [];
  if (typeof formData.getAll === "function") {
    const files = formData.getAll("photos").filter((f) => f && typeof f === "object" && f.size > 0);
    if (files.length > MAX_UPLOAD_COUNT) {
      return json({ ok: false, error: `Maximum ${MAX_UPLOAD_COUNT} photos allowed.` }, 400);
    }
    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return json({ ok: false, error: `Unsupported file type: ${file.type || "unknown"}. Use JPG, PNG, WEBP, or HEIC.` }, 400);
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return json({ ok: false, error: `File ${file.name} exceeds 5 MB limit.` }, 400);
      }
      validFiles.push(file);
    }
  }

  const now = new Date().toISOString();
  const impliedExpiry = addMonthsIso(now, 6);
  const nameParts = name.split(/\s+/);
  const firstName = nameParts[0] || name;
  const lastName = nameParts.slice(1).join(" ") || "";

  const existing = await env.DB.prepare(
    "SELECT id, suppressed, email_marketing_consent, intents_json FROM contacts WHERE email = ?"
  )
    .bind(email)
    .first();

  let contactId;
  let effectiveMarketingConsent = false;

  if (!existing) {
    const intents = JSON.stringify([intent]);
    effectiveMarketingConsent = marketingConsent;
    const res = await env.DB.prepare(
      `INSERT INTO contacts (
        email, first_name, last_name, primary_brand, intents_json, source, source_date,
        email_marketing_consent, email_consent_type, email_consent_date, email_consent_source,
        implied_consent_expires_at, shopify_marketing_state, wedding_stage, wedding_date, last_touch_at
      ) VALUES (?, ?, ?, 'cakehouse', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        email,
        firstName,
        lastName,
        intents,
        source,
        now,
        marketingConsent ? 1 : 0,
        marketingConsent ? "express" : "service_inquiry_only",
        now,
        source,
        impliedExpiry,
        marketingConsent ? "subscribed" : "not_subscribed",
        intent === "wedding" ? "inquiry" : null,
        eventDate,
        now
      )
      .run();
    contactId = res.meta.last_row_id;
  } else {
    contactId = existing.id;
    let intents = [];
    try {
      intents = JSON.parse(existing.intents_json || "[]");
    } catch {
      intents = [];
    }
    if (!intents.includes(intent)) intents.push(intent);

    // Never re-subscribe someone who is globally suppressed
    const canOptIn = existing.suppressed === 0 && (existing.email_marketing_consent === 1 || marketingConsent);
    effectiveMarketingConsent = canOptIn;

    await env.DB.prepare(
      `UPDATE contacts SET
        first_name = COALESCE(NULLIF(first_name, ''), ?),
        intents_json = ?,
        email_marketing_consent = CASE WHEN suppressed = 1 THEN 0 WHEN ? = 1 THEN 1 ELSE email_marketing_consent END,
        email_consent_type = CASE WHEN suppressed = 1 THEN email_consent_type WHEN ? = 1 THEN 'express' ELSE email_consent_type END,
        email_consent_date = CASE WHEN suppressed = 0 AND ? = 1 AND email_marketing_consent = 0 THEN ? ELSE email_consent_date END,
        email_consent_source = CASE WHEN suppressed = 0 AND ? = 1 AND email_marketing_consent = 0 THEN ? ELSE email_consent_source END,
        shopify_marketing_state = CASE WHEN suppressed = 1 THEN 'unsubscribed' WHEN ? = 1 THEN 'subscribed' ELSE shopify_marketing_state END,
        implied_consent_expires_at = ?,
        wedding_stage = COALESCE(wedding_stage, ?),
        wedding_date = COALESCE(wedding_date, ?),
        last_touch_at = ?,
        updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(
        firstName,
        JSON.stringify(intents),
        marketingConsent ? 1 : 0,
        marketingConsent ? 1 : 0,
        marketingConsent ? 1 : 0,
        now,
        marketingConsent ? 1 : 0,
        source,
        canOptIn ? 1 : 0,
        impliedExpiry,
        intent === "wedding" ? "inquiry" : null,
        eventDate,
        now,
        contactId
      )
      .run();
  }

  // Idempotency check: prevent duplicate inquiry rows for identical re-submits
  const dupInquiry = await env.DB.prepare(
    `SELECT id FROM inquiries
     WHERE contact_id = ?
       AND inquiry_type = ?
       AND COALESCE(event_date, '') = COALESCE(?, '')
       AND COALESCE(venue_or_town, '') = COALESCE(?, '')
       AND COALESCE(style_notes, '') = COALESCE(?, '')
       AND created_at >= datetime('now', '-1 day')
     LIMIT 1`
  )
    .bind(contactId, intent, eventDate, venue, notes)
    .first();

  if (dupInquiry) {
    return json({
      ok: true,
      deduplicated: true,
      inquiry_id: dupInquiry.id,
      contact_id: contactId,
      marketing_subscribed: effectiveMarketingConsent,
      shopify_sync_queued: false,
      attachments_uploaded: 0,
      transactional_email: { sent: false, queued: false, reason: "DUPLICATE_SUBMISSION" },
    });
  }

  // Immutable CASL audit event:
  // - Inquiry without opt-in records service/inquiry basis ONLY (never marketing granted)
  // - Suppressed contacts attempting opt-in record 'blocked_suppressed'
  // - Explicit opt-in records 'express_opt_in' on channel 'email'
  const isSuppressed = existing && existing.suppressed === 1;
  const auditChannel = isSuppressed ? "email" : marketingConsent ? "email" : "service";
  const auditEventType = isSuppressed
    ? marketingConsent
      ? "blocked_suppressed"
      : "inquiry_service_only"
    : marketingConsent
      ? "express_opt_in"
      : "inquiry_service_only";

  await env.DB.prepare(
    "INSERT INTO consent_events (contact_id, channel, event_type, source, form_text_snapshot) VALUES (?, ?, ?, ?, ?)"
  )
    .bind(contactId, auditChannel, auditEventType, source, consentSnapshot)
    .run();

  // Upload validated photos to private R2
  const uploadedKeys = [];
  if (env.UPLOADS && validFiles.length) {
    for (const file of validFiles) {
      const safeName = cleanText(file.name || "photo.jpg", 80).replace(/[^a-zA-Z0-9._-]/g, "_");
      const key = `inquiries/${contactId}/${Date.now()}-${safeName}`;
      await env.UPLOADS.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
      });
      uploadedKeys.push(key);
    }
  }

  // Insert inquiry record with 48h follow-up reminder
  const followUpDue = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const inqRes = await env.DB.prepare(
    `INSERT INTO inquiries (
      contact_id, inquiry_type, event_date, venue_or_town, servings_or_seats,
      style_notes, flavours_notes, budget_range, show_slug, attachment_keys_json, status, follow_up_due_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
  )
    .bind(
      contactId,
      intent,
      eventDate,
      venue,
      Number(get("servings")) || null,
      notes,
      get("flavours") || null,
      get("budget") || null,
      get("show_slug") || null,
      JSON.stringify(uploadedKeys),
      followUpDue
    )
    .run();
  const inquiryId = inqRes.meta.last_row_id;

  // Queue marketing sync ONLY when explicit marketing consent is active and not suppressed.
  // Queued-only until Shopify store & Shopify Messaging decision is finalized after reveal.
  if (effectiveMarketingConsent) {
    await env.DB.prepare(
      "INSERT INTO sync_events (direction, store, contact_id, payload_json) VALUES ('to_marketing_pending_decision', 'cakehouse_pending_store_decision', ?, ?)"
    )
      .bind(
        contactId,
        JSON.stringify({
          target: "shopify_messaging_pending_store_decision",
          status: "queued_pending_decision",
          email,
          first_name: firstName,
          tags: [intent, source, "marketing_opted_in"],
          accepts_marketing: true,
        })
      )
      .run();
  }

  const emailResult = await sendTransactionalPair(env, {
    inquiryId,
    contactId,
    email,
    firstName,
    intent,
    source,
    eventDate,
    venue,
    servings: get("servings"),
    notes,
  });

  return json({
    ok: true,
    deduplicated: false,
    inquiry_id: inquiryId,
    contact_id: contactId,
    marketing_subscribed: effectiveMarketingConsent,
    shopify_sync_queued: effectiveMarketingConsent,
    attachments_uploaded: uploadedKeys.length,
    attachment_keys: uploadedKeys,
    transactional_email: emailResult,
  });
}

async function sendTransactionalPair(env, ctx) {
  const userKey = `inq_${ctx.inquiryId}_ack`;
  const tamKey = `inq_${ctx.inquiryId}_tam`;
  const tamAddr = env.TAM_NOTIFY_EMAIL;

  // Email is currently OFF: record honest 'queued' rows, never claim sent
  if (!env.EMAIL) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO transactional_sends (idempotency_key, contact_id, template_name, recipient_email, provider_message_id, status) VALUES (?, ?, ?, ?, 'EMAIL_BINDING_OFF', 'queued')"
    )
      .bind(userKey, ctx.contactId, `${ctx.intent}_ack`, ctx.email)
      .run();

    if (tamAddr) {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO transactional_sends (idempotency_key, contact_id, template_name, recipient_email, provider_message_id, status) VALUES (?, ?, 'tam_new_inquiry_alert', ?, 'EMAIL_BINDING_OFF', 'queued')"
      )
        .bind(tamKey, ctx.contactId, tamAddr)
        .run();
    }
    return { sent: false, queued: true, reason: "EMAIL_BINDING_NOT_CONFIGURED" };
  }

  const fromAddr = env.FROM_EMAIL || "hello@notify.thecakehouse.ca";
  const replyTo = env.REPLY_TO_EMAIL || "scottcarpentier@gmail.com";

  try {
    const ackRes = await env.DB.prepare(
      "INSERT OR IGNORE INTO transactional_sends (idempotency_key, contact_id, template_name, recipient_email, status) VALUES (?, ?, ?, ?, 'sent')"
    )
      .bind(userKey, ctx.contactId, `${ctx.intent}_ack`, ctx.email)
      .run();

    if (ackRes.meta.changes > 0) {
      await env.EMAIL.send({
        from: `The CakeHouse Bakery <${fromAddr}>`,
        to: [ctx.email],
        replyTo,
        subject: `We received your ${ctx.intent.replace("_", " ")} inquiry — The CakeHouse`,
        text:
          `Hi ${ctx.firstName},\n\n` +
          `Thank you for reaching out to The CakeHouse Bakery! We have received your details` +
          (ctx.eventDate ? ` for ${ctx.eventDate}` : "") +
          ` and will reply personally within 48 hours.\n\n` +
          `Warmly,\nThe CakeHouse Bakery — Norwood, Ontario (By Appointment Only)\n`,
      });
    }

    if (tamAddr) {
      const tamRes = await env.DB.prepare(
        "INSERT OR IGNORE INTO transactional_sends (idempotency_key, contact_id, template_name, recipient_email, status) VALUES (?, ?, 'tam_new_inquiry_alert', ?, 'sent')"
      )
        .bind(tamKey, ctx.contactId, tamAddr)
        .run();

      if (tamRes.meta.changes > 0) {
        await env.EMAIL.send({
          from: `CakeHouse Website <${fromAddr}>`,
          to: [tamAddr],
          replyTo: ctx.email,
          subject: `[New ${ctx.intent.toUpperCase()}] ${ctx.firstName}${ctx.eventDate ? " — " + ctx.eventDate : ""}`,
          text:
            `New inquiry from ${ctx.firstName} (${ctx.email})\n` +
            `Type: ${ctx.intent} | Source: ${ctx.source}\n` +
            (ctx.eventDate ? `Date: ${ctx.eventDate}\n` : "") +
            (ctx.venue ? `Venue/Town: ${ctx.venue}\n` : "") +
            (ctx.servings ? `Servings: ${ctx.servings}\n` : "") +
            (ctx.notes ? `Notes: ${ctx.notes}\n` : ""),
        });
      }
    }
    return { sent: true, queued: false };
  } catch (err) {
    await env.DB.prepare(
      "UPDATE transactional_sends SET status = 'failed', provider_message_id = ? WHERE idempotency_key IN (?, ?)"
    )
      .bind(cleanText(err?.message || "send_error", 160), userKey, tamKey)
      .run();
    return { sent: false, queued: false, reason: cleanText(err?.message || "EMAIL_SEND_FAILED", 160) };
  }
}

async function handleUnsubscribe(request, env) {
  if (!env.DB) return json({ ok: false, code: "DB_NOT_BOUND" }, 503);
  const { email, reason = "unsubscribe" } = await request.json();
  const clean = cleanText(email, 200).toLowerCase();
  if (!isValidEmail(clean)) return json({ ok: false, error: "Invalid email" }, 400);

  const now = new Date().toISOString();
  const contact = await env.DB.prepare("SELECT id FROM contacts WHERE email = ?").bind(clean).first();
  if (contact) {
    await env.DB.prepare(
      `UPDATE contacts SET
        suppressed = 1, suppression_reason = ?, suppressed_at = ?,
        email_marketing_consent = 0, shopify_marketing_state = 'unsubscribed',
        updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(reason, now, contact.id)
      .run();

    await env.DB.prepare(
      "INSERT INTO consent_events (contact_id, channel, event_type, source) VALUES (?, 'email', ?, 'api_unsubscribe')"
    )
      .bind(contact.id, reason === "hard_bounce" ? "hard_bounce" : reason === "complaint" ? "complaint" : "unsubscribe")
      .run();
  }
  return json({ ok: true, suppressed: clean });
}

async function handleTamSummary(env) {
  if (!env.DB) {
    return json({ ok: false, code: "DB_NOT_BOUND", error: "D1 database not bound yet." }, 503);
  }

  const [contactStats, inquiryStats, inquiries, goldList] = await Promise.all([
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total_contacts,
        COALESCE(SUM(CASE WHEN email_marketing_consent = 1 AND suppressed = 0 THEN 1 ELSE 0 END), 0) AS marketing_subscribers,
        COALESCE(SUM(CASE WHEN gold_status = 1 THEN 1 ELSE 0 END), 0) AS gold_contacts,
        COALESCE(SUM(CASE WHEN suppressed = 1 THEN 1 ELSE 0 END), 0) AS suppressed_count
       FROM contacts`
    ).first(),
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total_inquiries,
        COALESCE(SUM(CASE WHEN inquiry_type = 'wedding' THEN 1 ELSE 0 END), 0) AS wedding_inquiries
       FROM inquiries`
    ).first(),
    env.DB.prepare(
      `SELECT i.id, i.inquiry_type, i.event_date, i.venue_or_town, i.servings_or_seats,
              i.style_notes, i.budget_range, i.status, i.follow_up_due_at, i.created_at,
              c.first_name, c.last_name, c.email, c.wedding_stage, c.email_marketing_consent
       FROM inquiries i
       JOIN contacts c ON c.id = i.contact_id
       ORDER BY i.created_at DESC, i.id DESC
       LIMIT 30`
    ).all(),
    env.DB.prepare(
      `SELECT id, first_name, last_name, email, lifetime_spend_cents, bakers_box_count, class_count, has_booked_wedding
       FROM contacts
       WHERE gold_status = 1 AND suppressed = 0
       ORDER BY lifetime_spend_cents DESC
       LIMIT 20`
    ).all(),
  ]);

  const counts = {
    total_contacts: Number(contactStats?.total_contacts ?? 0),
    marketing_subscribers: Number(contactStats?.marketing_subscribers ?? 0),
    gold_count: Number(contactStats?.gold_contacts ?? 0),
    goldContacts: Number(contactStats?.gold_contacts ?? 0),
    suppressed_count: Number(contactStats?.suppressed_count ?? 0),
    total_inquiries: Number(inquiryStats?.total_inquiries ?? 0),
    wedding_inquiries: Number(inquiryStats?.wedding_inquiries ?? 0),
    weddingInquiries: Number(inquiryStats?.wedding_inquiries ?? 0),
  };

  return json({
    ok: true,
    counts,
    inquiries: inquiries.results || [],
    gold_contacts: goldList.results || [],
  });
}

async function handleTamInquiryUpdate(id, request, env) {
  if (!env.DB) return json({ ok: false, code: "DB_NOT_BOUND" }, 503);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ ok: false, error: "Invalid inquiry id" }, 400);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ ok: false, error: "Invalid request payload" }, 400);
  }

  const hasStatus = Object.prototype.hasOwnProperty.call(body, "status") && body.status !== undefined && body.status !== "";
  const hasStage = Object.prototype.hasOwnProperty.call(body, "wedding_stage") && body.wedding_stage !== undefined && body.wedding_stage !== "";
  if (!hasStatus && !hasStage) {
    return json({ ok: false, error: "Provide status or wedding_stage to update" }, 400);
  }

  const status = hasStatus ? cleanText(body.status, 40) : null;
  const weddingStage = hasStage ? cleanText(body.wedding_stage, 40) : null;

  if (status !== null && !ALLOWED_INQUIRY_STATUSES.has(status)) {
    return json({ ok: false, error: `Invalid status. Allowed: ${[...ALLOWED_INQUIRY_STATUSES].join(", ")}` }, 400);
  }
  if (weddingStage !== null && !ALLOWED_WEDDING_STAGES.has(weddingStage)) {
    return json({ ok: false, error: `Invalid wedding_stage. Allowed: ${[...ALLOWED_WEDDING_STAGES].join(", ")}` }, 400);
  }

  const existing = await env.DB.prepare("SELECT id, contact_id FROM inquiries WHERE id = ?").bind(id).first();
  if (!existing) {
    return json({ ok: false, error: "Inquiry not found" }, 404);
  }

  if (status !== null) {
    await env.DB.prepare("UPDATE inquiries SET status = ? WHERE id = ?").bind(status, id).run();
  }
  if (weddingStage !== null) {
    await env.DB.prepare("UPDATE contacts SET wedding_stage = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(weddingStage, existing.contact_id)
      .run();
  }
  return json({ ok: true, id, status, wedding_stage: weddingStage });
}
