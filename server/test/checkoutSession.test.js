import assert from "node:assert/strict";
import test from "node:test";
import { createCheckoutSession } from "../../shared/checkoutSession.js";

test("a failed checkout can still succeed on the same order", () => {
  const session = createCheckoutSession();
  session.paymentFailed();
  assert.equal(session.paymentSucceeded(), "paid");
  assert.equal(session.dismissed(), "ignored");
  assert.equal(session.paymentSucceeded(), "ignored");
});

test("closing after a failure reports the failure", () => {
  const session = createCheckoutSession();
  session.paymentFailed();
  session.paymentFailed();
  assert.equal(session.dismissed(), "failed");
  assert.equal(session.dismissed(), "ignored");
});

test("closing before any attempt cancels the checkout", () => {
  const session = createCheckoutSession();
  assert.equal(session.dismissed(), "cancelled");
  assert.equal(session.paymentFailed(), undefined);
  assert.equal(session.dismissed(), "ignored");
});

test("a payment that completes after the window closes is still recorded", () => {
  const session = createCheckoutSession();
  assert.equal(session.dismissed(), "cancelled");
  assert.equal(session.paymentSucceeded(), "late");
  assert.equal(session.paymentSucceeded(), "ignored");
  assert.equal(session.dismissed(), "ignored");
});
