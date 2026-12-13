import test from "node:test";
import assert from "node:assert/strict";
import { catalog, twists, twistFor, decks } from "../src/catalog";
import {
  initial,
  restore,
  draw,
  matches,
  modes,
  stats,
  winner,
} from "../src/engine";
import { decode, transferURL, type AdventureTransferV1 } from "../src/transfer";
import { themeNames, themeVariants } from "../src/palettes";
test("complete playable catalogue", () => {
  assert.equal(catalog.length, 421);
  assert.equal(new Set(catalog.map((q) => q.id)).size, 421);
  assert.equal(decks.length, 12);
  assert.ok(new Set(twists).size >= 100);
  for (const q of catalog) {
    assert.ok(!q.description.includes("@"));
    assert.ok(q.description.length > 15);
    const t = twistFor(q);
    assert.notEqual(twistFor(q, t), t);
  }
  assert.ok(stats([]).length >= 25);
});
test("all modes and strict limits", () => {
  for (const mode of modes) {
    const s = {
      ...initial,
      filters: {
        ...initial.filters,
        time: "30",
        budget: "0",
        bare: true,
        seated: true,
      },
    };
    const result = draw(catalog, s, mode);
    assert.equal(
      result.length,
      ["Adventure Chain", "Pick Three", "Pass & Play"].includes(mode) ? 3 : 1,
    );
    assert.ok(result.every((q) => matches(q, s.filters)));
    if (mode === "Adventure Chain") {
      assert.equal(new Set(result.map((q) => q.place)).size, 1);
      assert.ok(result.reduce((n, q) => n + q.minutes, 0) <= 30);
    }
    if (mode === "Quick Fix") assert.ok(result[0].minutes <= 15);
  }
  assert.deepEqual(
    draw(
      catalog,
      { ...initial, filters: { ...initial.filters, who: "Solo" } },
      "Pass & Play",
    ),
    [],
  );
  assert.equal(winner([1, 2, 2]), 2);
  assert.ok([1, 2].includes(winner([1, 2])));
});
test("recent and empty pools", () => {
  assert.equal(
    draw(
      catalog.slice(0, 2),
      { ...initial, recent: [catalog[0]] },
      "Classic",
    )[0],
    catalog[1],
  );
  assert.deepEqual(draw([], initial, "Classic"), []);
  assert.equal(draw([catalog[0]], initial, "Classic")[0], catalog[0]);
});
test("journal round trip and invalid backups", () => {
  const data = { ...initial, saved: catalog };
  assert.deepEqual(restore(JSON.stringify(data)), data);
  for (const extra of [
    { version: 2 },
    { saved: [{}] },
    { filters: {} },
    { theme: "oops" },
    { active: {} },
  ])
    assert.throws(() => restore(JSON.stringify({ ...initial, ...extra })));
});
test("links preserve edits and reject malformed input", () => {
  const d: AdventureTransferV1 = {
    v: 1,
    title: "Pizza 🍕 & tea?",
    description: "Five dollars! #2",
    minutes: 15,
    category: "Social",
    kind: "ping",
  };
  assert.deepEqual(
    decode(new URL(transferURL(d)).searchParams.get("adventure")),
    d,
  );
  for (const x of [
    { v: 0 },
    { title: "" },
    { minutes: -1 },
    { description: "a".repeat(501) },
    { category: "bad" },
  ])
    assert.equal(decode(JSON.stringify({ ...d, ...x })), null);
  assert.equal(decode("!!!"), null);
});
test("complete theme pairs", () => {
  assert.equal(themeNames.length, 10);
  for (const n of themeNames)
    for (const p of Object.values(themeVariants[n]))
      assert.ok(/^#[0-9A-F]{6}$/i.test(p.green));
});

test("chains never mix incompatible group sizes or exceed the full budget", () => {
  const templates = [catalog[0], catalog[5], catalog[10]];
  const cards = templates.map((q, i) => ({
    ...q,
    people: ["Solo", "Group", "Anyone"][i],
    cost: 5,
  }));
  assert.deepEqual(draw(cards, initial, "Adventure Chain"), []);
  cards[0].people = "Group";
  assert.deepEqual(draw(cards, {...initial, filters: {...initial.filters, budget:"5"}}, "Adventure Chain"), []);
  assert.equal(draw(cards, initial, "Adventure Chain").length, 3);
});

test("excluded decks and hidden quests stay out even when there is only one candidate", () => {
  const q = catalog[0];
  assert.deepEqual(draw([q], {...initial, hidden:[q.id]}, "Classic"), []);
  assert.deepEqual(draw([q], {...initial, exclude:[q.deck]}, "Classic"), []);
  assert.deepEqual(draw([q], {...initial, filters:{...initial.filters, time:"5"}}, "Classic"), []);
});
