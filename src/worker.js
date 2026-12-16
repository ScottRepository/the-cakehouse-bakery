/**
 * The CakeHouse Bakery — Cloudflare Worker (API + Static Assets)
 *
 * Bindings expected in Cloudflare Dashboard / wrangler.toml:
 *   - ASSETS : Static Assets binding (./)
 *   - DB     : Cloudflare D1 database (db/schema.sql)
 *   - UPLOADS: Cloudflare R2 bucket for wedding/custom cake inspiration photos
 *   - EMAIL  : Cloudflare Email Service / send_email binding (optional until configured)
 *
 * Environment variables (set in Cloudflare Dashboard, NEVER in code):
 *   - TAM_NOTIFY_EMAIL : interim Hotmail or hello@thecakehouse.ca
 *   - FROM_EMAIL       : e.g. hello@notify.thecakehouse.ca
 *   - REPLY_TO_EMAIL   : e.g. hello@thecakehouse.ca
 */

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Health & binding status check (safe: reveals no secrets)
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

    // 2. Submit any lead / inquiry form (Weddings, Custom Cakes, Class Waitlist, Show QR, Contact, WELCOME10)
    if (url.pathname === "/api/inquiries" && request.method === "POST") {
      return handleInquirySubmit(request, env);
    }

    // 3. Global unsubscribe / suppression endpoint
    if (url.pathname === "/api/unsubscribe" && request.method === "POST") {
      return handleUnsubscribe(request, env);
    }

    // 4. Tam Dashboard API (protected by Cloudflare Access in production)
    if (url.pathname === "/api/tam/summary" && request.method === "GET") {
      return handleTamSummary(env);
    }

    if (url.pathname.startsWith("/api/tam/inquiries/") && request.method === "PATCH") {
      const id = Number(url.pathname.split("/").pop());
      return handleTamInquiryUpdate(id, request, env);
    }

    // 5. Fallback to static assets
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Static assets binding not configured.", { status: 500 });
  },
};

async function handleInquirySubmit(request, env) {
  if (!env.DB) {
    return json(
      {
        ok: false,
        code: "DB_NOT_BOUND",
        error: "Cloudflare D1 database (DB) is not bound yet.",
      },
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

  if (!isValidEmail(email) || !name) {
    return json({ ok: false, error: "Please provide a valid name and email address." }, 400);
  }

  const now = new Date().toISOString();
  const impliedExpiry = addMonthsIso(now, 6); // CASL 6-month implied consent window for inquiries
  const nameParts = name.split(/\s+/);
  const firstName = nameParts[0] || name;
  const lastName = nameParts.slice(1).join(" ") || "";

  // Check if contact already exists (preserve global suppression!)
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
        marketingConsent ? "express" : "implied_inquiry",
        now,
        source,
        impliedExpiry,
        marketingConsent ? "subscribed" : "not_subscribed",
        intent === "wedding" ? "inquiry" : null,
        get("wedding_date") || get("event_date") || null,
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
        get("wedding_date") || get("event_date") || null,
        now,
        contactId
      )
      .run();
  }

  // Immutable CASL consent audit event
  await env.DB.prepare(
    "INSERT INTO consent_events (contact_id, channel, event_type, source, form_text_snapshot) VALUES (?, 'email', ?, ?, ?)"
  )
    .bind(contactId, marketingConsent ? "express_opt_in" : "implied_inquiry", source, consentSnapshot)
    .run();

  // Handle optional inspiration photo uploads to R2
  const uploadedKeys = [];
  if (env.UPLOADS && typeof formData.getAll === "function") {
    const files = formData.getAll("photos");
    for (const file of files) {
      if (file && typeof file === "object" && file.size > 0 && file.size <= 10 * 1024 * 1024) {
        const safeName = cleanText(file.name || "photo.jpg", 80).replace(/[^a-zA-Z0-9._-]/g, "_");
        const key = `inquiries/${contactId}/${Date.now()}-${safeName}`;
        await env.UPLOADS.put(key, await file.arrayBuffer(), {
          httpMetadata: { contentType: file.type || "application/octet-stream" },
        });
        uploadedKeys.push(key);
      }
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
      get("wedding_date") || get("event_date") || null,
      get("venue") || null,
      Number(get("servings")) || null,
      get("style") || get("occasion") || get("message") || null,
      get("flavours") || null,
      get("budget") || null,
      get("show_slug") || null,
      JSON.stringify(uploadedKeys),
      followUpDue
    )
    .run();
  const inquiryId = inqRes.meta.last_row_id;

  // Queue Shopify sync ONLY if marketing consent is active and not suppressed
  if (effectiveMarketingConsent) {
    await env.DB.prepare(
      "INSERT INTO sync_events (direction, store, contact_id, payload_json) VALUES ('to_shopify', 'cakehouse', ?, ?)"
    )
      .bind(
        contactId,
        JSON.stringify({
          email,
          first_name: firstName,
          tags: [intent, source, "marketing_opted_in"],
          accepts_marketing: true,
        })
      )
      .run();
  }

  // Send idempotent transactional service confirmation + Tam alert via Cloudflare Email Service (when bound)
  const emailResult = await sendTransactionalPair(env, {
    inquiryId,
    contactId,
    email,
    firstName,
    intent,
    source,
    eventDate: get("wedding_date") || get("event_date"),
    venue: get("venue"),
    servings: get("servings"),
    notes: get("style") || get("occasion") || get("message"),
  });

  return json({
    ok: true,
    inquiry_id: inquiryId,
    contact_id: contactId,
    marketing_subscribed: effectiveMarketingConsent,
    shopify_sync_queued: effectiveMarketingConsent,
    attachments_uploaded: uploadedKeys.length,
    transactional_email: emailResult,
  });
}

async function sendTransactionalPair(env, ctx) {
  const userKey = `inq_${ctx.inquiryId}_ack`;
  const tamKey = `inq_${ctx.inquiryId}_tam`;

  // Always record idempotency rows so state is auditable even before EMAIL binding is active
  if (!env.EMAIL) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO transactional_sends (idempotency_key, contact_id, template_name, recipient_email, status) VALUES (?, ?, ?, ?, 'queued')"
    )
      .bind(userKey, ctx.contactId, `${ctx.intent}_ack`, ctx.email)
      .run();
    return { sent: false, reason: "EMAIL_BINDING_NOT_CONFIGURED" };
  }

  const fromAddr = env.FROM_EMAIL || "hello@notify.thecakehouse.ca";
  const replyTo = env.REPLY_TO_EMAIL || "hello@thecakehouse.ca";
  const tamAddr = env.TAM_NOTIFY_EMAIL;

  // 1. Customer service confirmation (sent regardless of marketing opt-in)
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
        `Thank you for reaching out to The CakeHouse Bakery! Tam has received your details` +
        (ctx.eventDate ? ` for ${ctx.eventDate}` : "") +
        ` and will reply personally within 48 hours.\n\n` +
        `Warmly,\nTam — The CakeHouse Bakery\nNorwood, Ontario (By Appointment Only)\n`,
    });
  }

  // 2. Notification to Tam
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
          (ctx.notes ? `Notes: ${ctx.notes}\n` : "") +
          `\nReply directly to this email to answer ${ctx.firstName}.`,
      });
    }
  }

  return { sent: true };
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

  const [counts, inquiries, goldContacts] = await Promise.all([
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total_contacts,
        SUM(CASE WHEN email_marketing_consent = 1 AND suppressed = 0 THEN 1 ELSE 0 END) AS marketing_subscribers,
        SUM(CASE WHEN gold_status = 1 THEN 1 ELSE 0 END) AS gold_count,
        SUM(CASE WHEN suppressed = 1 THEN 1 ELSE 0 END) AS suppressed_count
       FROM contacts`
    ).first(),
    env.DB.prepare(
      `SELECT i.id, i.inquiry_type, i.event_date, i.venue_or_town, i.servings_or_seats,
              i.style_notes, i.budget_range, i.status, i.follow_up_due_at, i.created_at,
              c.first_name, c.last_name, c.email, c.wedding_stage, c.email_marketing_consent
       FROM inquiries i
       JOIN contacts c ON c.id = i.contact_id
       ORDER BY i.created_at DESC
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

  return json({
    ok: true,
    counts,
    inquiries: inquiries.results || [],
    gold_contacts: goldContacts.results || [],
  });
}

async function handleTamInquiryUpdate(id, request, env) {
  if (!env.DB) return json({ ok: false, code: "DB_NOT_BOUND" }, 503);
  if (!id || Number.isNaN(id)) return json({ ok: false, error: "Invalid inquiry id" }, 400);

  const body = await request.json();
  const status = cleanText(body.status, 40);
  const weddingStage = cleanText(body.wedding_stage, 40);

  if (status) {
    await env.DB.prepare("UPDATE inquiries SET status = ? WHERE id = ?").bind(status, id).run();
  }
  if (weddingStage) {
    const inq = await env.DB.prepare("SELECT contact_id FROM inquiries WHERE id = ?").bind(id).first();
    if (inq) {
      await env.DB.prepare("UPDATE contacts SET wedding_stage = ?, updated_at = datetime('now') WHERE id = ?")
        .bind(weddingStage, inq.contact_id)
        .run();
    }
  }
  return json({ ok: true, id });
}
