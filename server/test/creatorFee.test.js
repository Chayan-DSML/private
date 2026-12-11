import assert from "node:assert/strict";
import test from "node:test";
import { CREATOR_FEE_INR } from "../src/creatorFee.js";

test("udaanBhook registration fee is ₹11", () => {
  assert.equal(CREATOR_FEE_INR, 11);
});
