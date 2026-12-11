import test from "node:test";
import assert from "node:assert/strict";
import { planSheetWrites, parseSheetCsv, udaanSheetRows, UDAAN_HEADERS, sheetKeystrokes } from "../src/sheetSync.js";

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

test("an udaanBhook application becomes one sheet row", () => {
  const rows = udaanSheetRows([
    {
      id: "app-1",
      full_name: "Asha Rao",
      email: "asha@example.com",
      instagram_handle: "asha",
      content_language: "Hindi",
      content_language_2: "English",
      sample_reel_url: "https://www.instagram.com/reel/abc",
      insights_filename: "insights.png",
      registration_fee_inr: 11,
      razorpay_order_id: "order_1",
      razorpay_payment_id: "pay_1",
      created_at: "2026-12-11T12:00:00.000Z",
      latitude: "12.970000",
      longitude: "77.590000",
    },
  ]);
  assert.equal(rows[0].length, UDAAN_HEADERS.length);
  assert.equal(rows[0][0], "app-1");
  assert.equal(rows[0][1], "Asha Rao");
  assert.equal(rows[0][5], "English");
  assert.equal(rows[0][8], "11");
  assert.equal(rows[0][12], "12.97");
  assert.equal(rows[0][13], "77.59");
  assert.equal(rows[0][11], "2026-12-11 17:30 IST");
});

test("sheet coordinates match after trailing zeros are dropped", () => {
  const headers = ["application_id", "latitude", "longitude"];
  const writes = planSheetWrites(
    headers,
    [["app-1", "12.97", "77.59"]],
    [headers, ["app-1", "12.970000", "77.590000"]],
  );
  assert.deepEqual(writes, []);
});

test("a registration fee matches after trailing zeros are dropped", () => {
  const headers = ["application_id", "registration_fee_inr"];
  const writes = planSheetWrites(
    headers,
    [["app-1", "11"]],
    [headers, ["app-1", "11.00"]],
  );
  assert.deepEqual(writes, []);
});

test("an Instagram handle is entered as text", () => {
  assert.equal(sheetKeystrokes("@asha"), '="@asha"');
  assert.equal(sheetKeystrokes("-2+2"), '="-2+2"');
  assert.equal(sheetKeystrokes("asha"), "asha");
  assert.equal(sheetKeystrokes("00123"), '="00123"');
  assert.equal(sheetKeystrokes("1e5"), '="1e5"');
  assert.equal(sheetKeystrokes("1.50"), '="1.50"');
  assert.equal(sheetKeystrokes("12.97", true), "12.97");
});

test("a numeric-looking handle is rewritten when digits were dropped", () => {
  const headers = ["application_id", "instagram_handle", "latitude"];
  const writes = planSheetWrites(
    headers,
    [["app-1", "00123", "12.97"], ["app-2", "1e5", "12.97"], ["app-3", "1.50", "12.97"]],
    [
      headers,
      ["app-1", "123", "12.970000"],
      ["app-2", "100000", "12.97"],
      ["app-3", "1.5", "12.97"],
    ],
  );
  assert.deepEqual(writes, [
    { row: 2, values: ["app-1", "00123", "12.97"] },
    { row: 3, values: ["app-2", "1e5", "12.97"] },
    { row: 4, values: ["app-3", "1.50", "12.97"] },
  ]);
});

test("quoted commas in a sheet export stay in one cell", () => {
  const rows = parseSheetCsv('"id","note"\n"a","hello, world"\n');
  assert.deepEqual(rows, [
    ["id", "note"],
    ["a", "hello, world"],
  ]);
});
