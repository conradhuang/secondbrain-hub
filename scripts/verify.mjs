import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "..", "dist");

for (const f of ["index.html", "ads.txt", "robots.txt", "sitemap.xml", "llms.txt", "manifest.webmanifest", "404.html", ".nojekyll", "assets/main.css", "assets/main.js", "assets/favicon.svg", "assets/og-image.png"]) {
  assert.ok(fs.existsSync(path.join(DIST, f)), `Missing required file: ${f}`);
}

const home = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
assert.ok(home.includes("ca-pub-2672836598884148"), "Missing AdSense client ID in index.html");
assert.ok(home.includes("https://cabinfit.secondbrain.one/"), "Missing CabinFit link");
assert.ok(home.includes("https://marginledger.secondbrain.one/"), "Missing MarginLedger link");
assert.ok(home.includes("https://homemath.secondbrain.one/"), "Missing HomeMathPro link");
assert.ok(home.includes('property="og:image"'), "Missing og:image");

const ads = fs.readFileSync(path.join(DIST, "ads.txt"), "utf8");
assert.ok(ads.includes("google.com, pub-2672836598884148, DIRECT, f08c47fec0942fa0"), "Invalid ads.txt");

console.log("[SecondBrain Hub] Verification PASSED!");
