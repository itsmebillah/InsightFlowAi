import assert from "node:assert/strict";
import test from "node:test";

import { escapeCsvCell, rowsToCsv } from "../lib/csv.ts";

test("quotes values containing commas, quotes, and newlines", () => {
  assert.equal(escapeCsvCell("Dhaka, Bangladesh"), '"Dhaka, Bangladesh"');
  assert.equal(escapeCsvCell('say "hi"'), '"say ""hi"""');
  assert.equal(escapeCsvCell("line1\nline2"), '"line1\nline2"');
  assert.equal(escapeCsvCell("plain"), "plain");
});

test("keeps every column aligned for ragged rows", () => {
  const csv = rowsToCsv([
    { Region: "Dhaka", Sales: 100 },
    { Sales: 200, Category: "Food" },
  ]);
  assert.equal(
    csv,
    "Region,Sales,Category\r\nDhaka,100,\r\n,200,Food"
  );
});

test("neutralizes formula-like string cells but not numbers", () => {
  assert.equal(escapeCsvCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell("  @cmd"), "'  @cmd");
  assert.equal(escapeCsvCell("+8801700000000"), "'+8801700000000");
  assert.equal(escapeCsvCell(-5), "-5");
  assert.equal(escapeCsvCell(0), "0");
});

test("formats dates, booleans, and empty values", () => {
  assert.equal(
    escapeCsvCell(new Date("2026-12-30T00:00:00.000Z")),
    "2026-12-30T00:00:00.000Z"
  );
  assert.equal(escapeCsvCell(new Date("not a date")), "");
  assert.equal(escapeCsvCell(true), "true");
  assert.equal(escapeCsvCell(null), "");
  assert.equal(escapeCsvCell(undefined), "");
});

test("returns empty string for no rows", () => {
  assert.equal(rowsToCsv([]), "");
});
