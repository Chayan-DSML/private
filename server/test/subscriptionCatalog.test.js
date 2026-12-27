import test from "node:test";
import assert from "node:assert/strict";
import { offerForCountry, quotePlan } from "../../shared/subscriptionCatalog.js";

test("India monthly quote adds 18% GST and a 0.1% platform fee", () => {
  const quote = quotePlan("IN", "monthly");
  assert.equal(quote.currency, "INR");
  assert.equal(quote.baseMinor, 14900);
  assert.equal(quote.gstMinor, 2682);
  assert.equal(quote.platformMinor, 15);
  assert.equal(quote.totalMinor, 17597);
});

test("India lifetime follows the subscription book price", () => {
  const quote = quotePlan("IN", "lifetime");
  assert.equal(quote.baseMinor, 699900);
});

test("a eurozone country uses the euro prices", () => {
  const offer = offerForCountry("DE");
  assert.equal(offer.country, "EU");
  assert.equal(offer.currency, "EUR");
  assert.equal(offer.plans[1].plan, "annual");
});

test("an unlisted country falls back to the United States prices", () => {
  const offer = offerForCountry("JP");
  assert.equal(offer.country, "US");
  assert.equal(offer.fallback, true);
  assert.equal(offer.plans[0].currency, "USD");
});

test("Vietnam amounts stay in whole dong", () => {
  const quote = quotePlan("VN", "monthly");
  assert.equal(quote.exponent, 0);
  assert.equal(quote.baseMinor, 119000);
  assert.equal(quote.totalMinor, 119000 + Math.round(119000 * 0.18) + Math.round(119000 * 0.001));
});
