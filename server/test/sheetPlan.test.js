import test from "node:test";
import assert from "node:assert/strict";
import { planSheetWrites, parseSheetCsv } from "../src/sheetSync.js";

const headers = ["message_id", "name", "email"];

test("a new sheet gets a header and every row", () => {
  const writes = planSheetWrites(headers, [
    ["a", "Ada", "ada@example.com"],
    ["b", "Grace", "grace@example.com"],
  ], null);
  assert.deepEqual(writes, [
    { row: 1, values: headers },
    { row: 2, values: ["a", "Ada", "ada@example.com"] },
    { row: 3, values: ["b", "Grace", "grace@example.com"] },
  ]);
});

test("an existing row is rewritten when a later value changes", () => {
  const writes = planSheetWrites(
    headers,
    [
      ["a", "Ada", "ada@example.com"],
      ["b", "Grace", "paid"],
    ],
    [
      headers,
      ["a", "Ada", "ada@example.com"],
      ["b", "Grace", "pending"],
    ],
  );
  assert.deepEqual(writes, [
    { row: 3, values: ["b", "Grace", "paid"] },
  ]);
});

test("a new response is appended after the last stored row", () => {
  const writes = planSheetWrites(
    headers,
    [
      ["a", "Ada", "ada@example.com"],
      ["c", "Lin", "lin@example.com"],
    ],
    [headers, ["a", "Ada", "ada@example.com"]],
  );
  assert.deepEqual(writes, [
    { row: 3, values: ["c", "Lin", "lin@example.com"] },
  ]);
});

test("quoted commas in a sheet export stay in one cell", () => {
  const rows = parseSheetCsv('"id","note"\n"a","hello, world"\n');
  assert.deepEqual(rows, [
    ["id", "note"],
    ["a", "hello, world"],
  ]);
});
