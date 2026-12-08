// Builds the website as plain files for Hostinger (out/), like iron3.app.
// proxy.ts cannot run in a static export, so it is set aside during the build and always put back;
// deploy/hostinger/.htaccess does its job on the server. Checkout, account and admin still need the BLEUSIM API
// (NEXT_PUBLIC_API_URL at build time); without it they show their "can't reach the server" messages.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const proxy = join(root, "proxy.ts");
const aside = join(root, ".proxy.ts.static-build");
rmSync(join(root, "out"), { recursive: true, force: true });
if (existsSync(proxy)) renameSync(proxy, aside);
let status = 1;
try {
  status = spawnSync("npx", ["next", "build"], { cwd: root, stdio: "inherit", env: { ...process.env, BLEUSIM_STATIC: "1" } }).status ?? 1;
} finally {
  if (existsSync(aside)) renameSync(aside, proxy);
}
if (status !== 0) process.exit(status);
// The site address comes from SITE_URL only (SEO mission T1), here as everywhere else.
const site = (process.env.SITE_URL ?? "https://bleusim.com").replace(/\/+$/, "");
const host = new URL(site).host;
const htaccess = readFileSync(join(root, "deploy/hostinger/.htaccess"), "utf8")
  .replaceAll("{{SITE_URL}}", site).replaceAll("{{SITE_HOST_RE}}", host.replace(/\./g, "\\."));
// Country addresses renamed to the name people search for (lib/slug.ts): 301 from the old address, every language.
const renames = JSON.parse(readFileSync(join(root, "lib/slug-renames.json"), "utf8"));
const renameRules = Object.entries(renames).map(([from, to]) => `RewriteRule ^((?:(?:fr|es|de|ar|pt|it)/)?esim/)${from}/?$ ${site}/$1${to}/ [R=301,L]`).join("\n");
writeFileSync(join(root, "out/.htaccess"), htaccess.replace("# {{SLUG_RENAMES}}", `# Renamed country addresses (lib/slug-renames.json)\n${renameRules}`));
// IndexNow key file (T18), only when a key is set.
const indexNowKey = process.env.INDEXNOW_KEY;
if (indexNowKey && /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)) writeFileSync(join(root, `out/${indexNowKey}.txt`), indexNowKey);
console.log("Static site ready in apps/web/out (with .htaccess). Upload its contents to public_html.");
