import assert from "node:assert/strict";
import test from "node:test";
import { renderCard } from "../src/card.ts";
import { parseJsonl } from "../src/stats.ts";

const NL = String.fromCharCode(10);

const sample = [
  JSON.stringify({ text: "GET /health 200", label: "ok" }),
  JSON.stringify({ text: "", label: "ok" }),
  JSON.stringify({ text: "POST /login 401", label: "auth" }),
  "{not json",
  JSON.stringify({ text: "GET /missing 404", label: "not_found" }),
].join(NL);

test("parseJsonl counts records and labels", () => {
  const stats = parseJsonl(sample);
  assert.equal(stats.totalLines, 5);
  assert.equal(stats.parsedRecords, 4);
  assert.equal(stats.invalidLines, 1);
  assert.equal(stats.emptyText, 1);
  assert.equal(stats.uniqueLabels, 3);
  assert.deepEqual(stats.labelCounts, [
    { label: "ok", count: 2 },
    { label: "auth", count: 1 },
    { label: "not_found", count: 1 },
  ]);
  assert.equal(stats.avgTextLength, 11.5);
  assert.equal(stats.minTextLength, 0);
  assert.equal(stats.maxTextLength, 16);
});

test("renderCard includes summary and label rows", () => {
  const stats = parseJsonl(sample);
  const card = renderCard(stats, {
    title: "Nginx Access Labels",
    sourceName: "data.jsonl",
    generatedAt: new Date("2025-01-02T00:00:00Z"),
  });
  assert.ok(card.startsWith("# Nginx Access Labels"));
  assert.ok(card.includes("Generated from data.jsonl on 2025-01-02."));
  assert.ok(card.includes("| Records | 4 |"));
  assert.ok(card.includes("| ok | 2 | 50.0% |"));
  assert.ok(card.includes("Invalid lines are counted"));
});

test("renderCard handles empty input", () => {
  const stats = parseJsonl("");
  const card = renderCard(stats, { generatedAt: new Date("2025-01-02T00:00:00Z") });
  assert.ok(card.includes("| Records | 0 |"));
  assert.ok(card.includes("| _none_ | 0 | 0.0% |"));
});
