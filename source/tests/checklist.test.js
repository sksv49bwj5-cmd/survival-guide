const test = require("node:test");
const assert = require("node:assert");
const { ITEMS, CHECK_CATS, need, status, summary } = require("../src/checklist.js");
const G = require("../src/guides.json");
const byId = id => ITEMS.find(i => i.id === id);

test("water: 1 gal/person/day", () => {
  assert.equal(need(byId("water"), 4, 14), 56);
  assert.equal(need(byId("water"), 2, 3), 6);
});
test("per-person fixed item", () => assert.equal(need(byId("flash"), 3, 14), 3));
test("household fixed item ignores people/days", () => assert.equal(need(byId("fak"), 4, 30), 1));
test("food counts days", () => assert.equal(need(byId("food"), 4, 30), 30));
test("weekly item rounds weeks up", () => assert.equal(need(byId("tp"), 2, 3), 2));
test("status short floors at 0; bad input = 0", () => {
  assert.deepEqual(status(byId("water"), 60, 4, 14), { need: 56, have: 60, short: 0, ok: true });
  assert.equal(status(byId("water"), "abc", 4, 14).short, 56);
  assert.equal(status(byId("water"), -5, 4, 14).have, 0);
});
test("summary tolerates null map", () => {
  const s = summary(ITEMS, null, 4, 14);
  assert.equal(s.ready, 0); assert.equal(s.total, ITEMS.length);
});
test("ids unique, cats valid", () => {
  assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length);
  ITEMS.forEach(i => assert.ok(CHECK_CATS[i.cat], i.id));
});
test("guides well formed", () => {
  const cats = new Set(G.cats.map(c => c.id));
  assert.equal(new Set(G.guides.map(g => g.id)).size, G.guides.length);
  G.guides.forEach(g => { assert.ok(cats.has(g.cat), g.id); assert.ok(g.steps.length >= 3, g.id); });
  G.cats.forEach(c => assert.ok(G.guides.some(g => g.cat === c.id), c.id));
});
