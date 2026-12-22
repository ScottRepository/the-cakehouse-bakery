/**
 * Cloudflare Access RS256 JWT verifier (Web Crypto API — works in Workers & Node 18+).
 * Validates: RS256 signature against Cloudflare Access JWKS, iss, aud, exp, nbf, email == ADMIN_EMAIL.
 */

const jwksCache = new Map(); // teamDomain -> { keysByKid: Map<string, CryptoKey>, fetchedAt: number }
const JWKS_TTL_MS = 10 * 60 * 1000;

function base64UrlToUint8Array(b64u) {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob(padded);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function decodeJsonSegment(b64u) {
  const bytes = base64UrlToUint8Array(b64u);
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function importRsaKey(jwk) {
  return crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
}

async function getSigningKey(teamDomain, kid, forceRefresh = false, jwksOverride = null) {
  if (jwksOverride) {
    const match = (jwksOverride.keys || []).find((k) => k.kid === kid && k.kty === "RSA");
    return match ? importRsaKey(match) : null;
  }

  const cached = jwksCache.get(teamDomain);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < JWKS_TTL_MS) {
    if (cached.keysByKid.has(kid)) return cached.keysByKid.get(kid);
  }

  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
  if (!res.ok) return null;
  const data = await res.json();
  const keysByKid = new Map();
  for (const jwk of data.keys || []) {
    if (jwk.kty === "RSA" && jwk.kid) {
      keysByKid.set(jwk.kid, await importRsaKey(jwk));
    }
  }
  jwksCache.set(teamDomain, { keysByKid, fetchedAt: Date.now() });
  return keysByKid.get(kid) || null;
}

export async function verifyAccessJwt(request, env, opts = {}) {
  const jwt = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!jwt) {
    return { ok: false, status: 401, reason: "Missing Cloudflare Access assertion" };
  }

  const teamDomain = env.ACCESS_TEAM_DOMAIN;
  const expectedAud = env.ACCESS_AUD;
  if (!teamDomain || !expectedAud) {
    return { ok: false, status: 401, reason: "Access verification not configured" };
  }

  const parts = jwt.split(".");
  if (parts.length !== 3) {
    return { ok: false, status: 401, reason: "Malformed Access token" };
  }

  let header, payload;
  try {
    header = decodeJsonSegment(parts[0]);
    payload = decodeJsonSegment(parts[1]);
  } catch {
    return { ok: false, status: 401, reason: "Malformed Access token encoding" };
  }

  if (!header || header.alg !== "RS256" || !header.kid) {
    return { ok: false, status: 401, reason: "Unsupported Access token algorithm" };
  }

  const sigBytes = base64UrlToUint8Array(parts[2]);
  const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);

  let key = await getSigningKey(teamDomain, header.kid, false, opts.jwksOverride || null);
  if (!key && !opts.jwksOverride) {
    key = await getSigningKey(teamDomain, header.kid, true, null);
  }
  if (!key) {
    return { ok: false, status: 401, reason: "Unknown Access signing key" };
  }

  const sigValid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sigBytes, signingInput);
  if (!sigValid) {
    return { ok: false, status: 401, reason: "Invalid Access token signature" };
  }

  const nowSec = typeof opts.nowSec === "number" ? opts.nowSec : Math.floor(Date.now() / 1000);
  if (!payload || typeof payload.exp !== "number" || payload.exp <= nowSec) {
    return { ok: false, status: 401, reason: "Access token expired" };
  }
  if (typeof payload.nbf === "number" && payload.nbf > nowSec) {
    return { ok: false, status: 401, reason: "Access token not yet valid" };
  }

  const expectedIss = `https://${teamDomain}`;
  if (payload.iss !== expectedIss) {
    return { ok: false, status: 401, reason: "Invalid Access token issuer" };
  }

  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audList.includes(expectedAud)) {
    return { ok: false, status: 401, reason: "Invalid Access token audience" };
  }

  const allowedEmails = (env.ADMIN_EMAIL || "scottcarpentier@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!payload.email || !allowedEmails.includes(String(payload.email).trim().toLowerCase())) {
    return { ok: false, status: 401, reason: "Unauthorized email" };
  }

  return { ok: true, email: payload.email };
}
