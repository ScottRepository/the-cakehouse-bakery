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
    seq: { contacts: 0, consent_events: 0, inquiries: 0, transactional_sends: 0, sync_events: 0 },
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
    throw new Error("Unhandled mock SELECT: " + s);
  }

  async function execRun(sql, args) {
    const s = sql.replace(/\s+/g, " ").trim();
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
