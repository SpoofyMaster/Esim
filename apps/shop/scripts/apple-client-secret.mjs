#!/usr/bin/env node
// Makes the "Secret Key (for OAuth)" that Supabase needs for Sign in with Apple on the web: a JWT signed with the
// Apple key (.p8). Apple accepts it for at most 6 months, so run this again before it expires (date printed below).
// Usage: node apps/shop/scripts/apple-client-secret.mjs ~/Downloads/AuthKey_XXXXXXXXXX.p8 [out-file]
// The secret is written to the out file (mode 600), never printed.
import { createPrivateKey, sign } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const TEAM_ID = "CUAG92WZ8A";
const CLIENT_ID = "com.bleusim.web"; // Services ID
const [, , keyPath, out = `${process.env.HOME}/Projects/Esim/.apple-client-secret.txt`] = process.argv;
if (!keyPath) { console.error("Usage: apple-client-secret.mjs <AuthKey_KEYID.p8> [out-file]"); process.exit(1); }
const keyId = (basename(keyPath).match(/AuthKey_([A-Z0-9]{10})\.p8$/) ?? [])[1];
if (!keyId) { console.error("The file name must be AuthKey_<KEY ID>.p8"); process.exit(1); }

const now = Math.floor(Date.now() / 1000);
const exp = now + 180 * 24 * 3600 - 3600;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const head = b64({ alg: "ES256", kid: keyId, typ: "JWT" });
const body = b64({ iss: TEAM_ID, iat: now, exp, aud: "https://appleid.apple.com", sub: CLIENT_ID });
const sig = sign("sha256", Buffer.from(`${head}.${body}`), { key: createPrivateKey(readFileSync(keyPath)), dsaEncoding: "ieee-p1363" });
writeFileSync(out, `${head}.${body}.${sig.toString("base64url")}\n`, { mode: 0o600 });
console.log(`Secret written to ${out} (key ${keyId}). Valid until ${new Date(exp * 1000).toISOString().slice(0, 10)}.`);
