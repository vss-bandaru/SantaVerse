const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const frontend = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(frontend, "redesign", "index.html"), "utf8");
const js = fs.readFileSync(path.join(frontend, "redesign", "app.js"), "utf8");

assert.ok(html.includes('class="hero"'), "redesign hero is present");
assert.ok(html.includes('class="giftstack"'), "interactive gift stack is present");
assert.ok(html.includes('data-depth="10"'), "gift stack retains parallax depth");
assert.ok(html.includes("@font-face"), "redesign declares local fonts");
assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html), "redesign does not require Google Fonts");
assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html + js), "redesign source contains no emoji graphics");
assert.ok(html.includes("prefers-reduced-motion: reduce"), "reduced motion is supported");
assert.ok(html.includes('aria-label="Open the present on top of the gift stack"'), "hero interaction is labelled");
assert.ok(html.includes('id="boot-error"'), "startup failures have a visible diagnostic");
assert.ok(js.includes("Vue did not load"), "missing Vue is reported clearly");

console.log("10 redesign foundation checks passed.");
