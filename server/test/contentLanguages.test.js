import assert from "node:assert/strict";
import test from "node:test";
import { CONTENT_LANGUAGES, contentLanguagePair } from "../../shared/contentLanguages.js";

test("the language list has no duplicates and every name fits the column", () => {
  assert.equal(new Set(CONTENT_LANGUAGES).size, CONTENT_LANGUAGES.length);
  assert.ok(CONTENT_LANGUAGES.length > 200);
  for (const name of CONTENT_LANGUAGES) {
    assert.ok(name.length > 0 && name.length <= 80);
  }
  assert.equal(CONTENT_LANGUAGES[0], "Abkhaz");
  assert.equal(CONTENT_LANGUAGES.at(-1), "Zulu");
  assert.ok(CONTENT_LANGUAGES.includes("Qʼeqchiʼ"));
});

test("the second language has to be a different listed language", () => {
  assert.deepEqual(contentLanguagePair("Hindi", "English"), {
    primary: "Hindi",
    alternate: "English",
  });
  assert.deepEqual(contentLanguagePair("  Tamil  ", "Telugu"), {
    primary: "Tamil",
    alternate: "Telugu",
  });
  assert.equal(contentLanguagePair("Hindi", "Hindi"), null);
  assert.equal(contentLanguagePair("Hindi", "Klingon"), null);
  assert.equal(contentLanguagePair("", "English"), null);
});
