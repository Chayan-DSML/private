import test from "node:test";
import assert from "node:assert/strict";
import {
  STORE_EMAIL_ERROR,
  STORE_EMAIL_UNCONFIRMED,
  storeLoginEmailError,
} from "../src/storeEmail.js";

test("gmail, googlemail, and icloud addresses are accepted without a lookup", async () => {
  let lookups = 0;
  const resolveMx = async () => {
    lookups += 1;
    return [];
  };
  for (const email of [
    "Ada.Tourbhook@gmail.com",
    "ada@googlemail.com",
    "ada@icloud.com",
    "ada@privaterelay.appleid.com",
  ]) {
    assert.equal(await storeLoginEmailError(email, resolveMx), null);
  }
  assert.equal(lookups, 0);
});

test("yahoo, rediff, hotmail, and outlook are rejected", async () => {
  for (const email of [
    "ada@yahoo.com",
    "ada@yahoo.co.in",
    "ada@rediffmail.com",
    "ada@hotmail.com",
    "ada@outlook.com",
    "ada@mail.yahoo.com",
  ]) {
    assert.equal(await storeLoginEmailError(email, async () => []), STORE_EMAIL_ERROR);
  }
});

test("a custom domain is accepted only when its mail is hosted by Google", async () => {
  assert.equal(
    await storeLoginEmailError("ada@studio.example", async () => ["aspmx.l.google.com"]),
    null,
  );
  assert.equal(
    await storeLoginEmailError("ada@studio.example", async () => ["smtp.google.com"]),
    null,
  );
  assert.equal(
    await storeLoginEmailError("ada@studio.example", async () => ["mx.microsoft.com"]),
    STORE_EMAIL_ERROR,
  );
  assert.equal(
    await storeLoginEmailError("ada@studio.example", async () => {
      throw new Error("servfail");
    }),
    STORE_EMAIL_UNCONFIRMED,
  );
});
