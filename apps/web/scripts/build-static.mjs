// Builds the website as plain files for Hostinger (out/), like iron3.app.
// proxy.ts cannot run in a static export, so it is set aside during the build and always put back;
// deploy/hostinger/.htaccess does its job on the server. Checkout, account and admin still need the BLEUSIM API
// (NEXT_PUBLIC_API_URL at build time); without it they show their "can't reach the server" messages.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, renameSync, rmSync } from "node:fs";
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
copyFileSync(join(root, "deploy/hostinger/.htaccess"), join(root, "out/.htaccess"));
console.log("Static site ready in apps/web/out (with .htaccess). Upload its contents to public_html.");
