// UI + offline checks with Playwright. Run: node tests/ui.test.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "../dist/pwa");
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };

(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(root, q.url.split("?")[0] === "/" ? "index.html" : q.url.split("?")[0]);
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); r.end(fs.readFileSync(f));
  }).listen(8765);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("http://localhost:8765/");
  ok((await p.locator(".gi").count()) === 33, "33 guides listed");
  await p.fill("#q", "BLEACH");
  ok(await p.locator('.gi[href="#water-purify"]').count() === 1, "search BLEACH finds water-purify");
  await p.fill("#q", "zzzz");
  ok((await p.textContent("#gl")).includes("No results"), "no-results message");
  await p.goto("http://localhost:8765/#checklist");
  await p.click('[data-p="2"]');
  ok((await p.textContent("#r-water")).includes("Need 28 gal"), "2 people x 14 days = 28 gal");
  await p.fill("#h-water", "30"); await p.press("#h-water", "Tab");
  ok(await p.locator("#r-water.ok").count() === 1, "water ready at 30");
  await p.click('[data-p="4"]');
  ok((await p.textContent("#r-water")).includes("Short 26 gal"), "switch to 4 people keeps count: short 26");
  await p.click('[data-t="fak"]');
  await p.reload();
  ok(await p.locator("#r-fak.ok").count() === 1 && (await p.inputValue("#h-water")) === "30", "counts persist after reload");
  await p.click("#miss");
  ok(await p.locator("#r-fak").count() === 0, "missing-only hides ready items");
  await p.click("#miss");
  await p.fill("#newn", "Dog food"); await p.fill("#newq", "3"); await p.click("#addb");
  ok((await p.textContent("#main")).includes("Dog food"), "custom item added");
  await p.click('.x'); ok(!(await p.textContent("#main")).includes("Dog food"), "custom item removed");
  await p.evaluate(() => localStorage.setItem("survival-v1", "{bad json"));
  await p.reload();
  ok(await p.locator(".item").count() > 40, "corrupt storage still loads");
  // offline
  await p.goto("http://localhost:8765/");
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); await p.waitForTimeout(500);
  srv.close(); await ctx.setOffline(true);
  await p.goto("http://localhost:8765/#grid-gen");
  ok((await p.textContent("#main")).includes("Generator safety"), "works offline (airplane mode)");
  ok(errs.length === 0, "no script errors " + errs.join("; "));
  await b.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
