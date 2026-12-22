import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { verifyAccessJwt } from "../src/auth.js";

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

const TEAM_DOMAIN = "ancient-flower-be6a.cloudflareaccess.com";
const AUD = "53ef5cab01b4d16d8749eaa53de13a54386b0e040860b3d68892934129b55c86";
const ADMIN_EMAIL = "scottcarpentier@gmail.com";
const KID = "test-kid-1";

function toBase64Url(input) {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : Buffer.from(input);
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function setupKeys() {
  const kp = await webcrypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  );
  const pubJwk = await webcrypto.subtle.exportKey("jwk", kp.publicKey);
  pubJwk.kid = KID;
  pubJwk.use = "sig";
  pubJwk.alg = "RS256";
  return { privateKey: kp.privateKey, jwks: { keys: [pubJwk] } };
}

async function signJwt(privateKey, payloadOverrides = {}, headerOverrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const header = { typ: "JWT", alg: "RS256", kid: KID, ...headerOverrides };
  const payload = {
    iss: `https://${TEAM_DOMAIN}`,
    aud: [AUD],
    email: ADMIN_EMAIL,
    iat: now - 10,
    nbf: now - 10,
    exp: now + 300,
    ...payloadOverrides,
  };
  const h = toBase64Url(JSON.stringify(header));
  const p = toBase64Url(JSON.stringify(payload));
  const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, Buffer.from(`${h}.${p}`, "utf8"));
  return `${h}.${p}.${toBase64Url(sig)}`;
}

const env = {
  ACCESS_TEAM_DOMAIN: TEAM_DOMAIN,
  ACCESS_AUD: AUD,
  ADMIN_EMAIL,
};

test("verifyAccessJwt accepts valid RS256 token and rejects all invalid cases with 401", async () => {
  const { privateKey, jwks } = await setupKeys();
  const opts = { jwksOverride: jwks };
  const now = Math.floor(Date.now() / 1000);

  // 1. Valid
  const validTok = await signJwt(privateKey);
  const resValid = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": validTok } }), env, opts);
  assert.equal(resValid.ok, true);
  assert.equal(resValid.email, ADMIN_EMAIL);

  // 1b. Second comma-separated admin email (Tammy)
  const multiEnv = { ...env, ADMIN_EMAIL: `${ADMIN_EMAIL}, hello@thecakehouse.ca` };
  const tamTok = await signJwt(privateKey, { email: "hello@thecakehouse.ca" });
  const resTam = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": tamTok } }), multiEnv, opts);
  assert.equal(resTam.ok, true);
  assert.equal(resTam.email, "hello@thecakehouse.ca");

  // 2. Expired
  const expTok = await signJwt(privateKey, { exp: now - 5 });
  const resExp = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": expTok } }), env, opts);
  assert.equal(resExp.ok, false);
  assert.equal(resExp.status, 401);

  // 3. Future nbf
  const nbfTok = await signJwt(privateKey, { nbf: now + 120 });
  const resNbf = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": nbfTok } }), env, opts);
  assert.equal(resNbf.ok, false);
  assert.equal(resNbf.status, 401);

  // 4. Wrong aud
  const audTok = await signJwt(privateKey, { aud: ["wrong-aud"] });
  const resAud = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": audTok } }), env, opts);
  assert.equal(resAud.ok, false);
  assert.equal(resAud.status, 401);

  // 5. Wrong issuer
  const issTok = await signJwt(privateKey, { iss: "https://evil.cloudflareaccess.com" });
  const resIss = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": issTok } }), env, opts);
  assert.equal(resIss.ok, false);
  assert.equal(resIss.status, 401);

  // 6. Tampered signature
  const parts = validTok.split(".");
  const tamperedTok = `${parts[0]}.${parts[1]}.${parts[2].slice(0, -4)}AAAA`;
  const resTamper = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": tamperedTok } }), env, opts);
  assert.equal(resTamper.ok, false);
  assert.equal(resTamper.status, 401);

  // 7. Wrong email
  const emailTok = await signJwt(privateKey, { email: "stranger@example.com" });
  const resEmail = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary", { headers: { "Cf-Access-Jwt-Assertion": emailTok } }), env, opts);
  assert.equal(resEmail.ok, false);
  assert.equal(resEmail.status, 401);

  // 8. Missing header
  const resMissing = await verifyAccessJwt(new Request("https://thecakehouse.ca/api/tam/summary"), env, opts);
  assert.equal(resMissing.ok, false);
  assert.equal(resMissing.status, 401);
});
