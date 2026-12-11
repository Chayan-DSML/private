import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { attachmentDisposition } from "../src/attachmentName.js";

test("a non-latin filename is a header Node can send", () => {
  const value = attachmentDisposition("स्क्रीनशॉट insights.png");
  const response = new http.ServerResponse({ method: "GET" });
  response.setHeader("Content-Disposition", value);
  assert.equal(response.getHeader("Content-Disposition"), value);
  assert.match(value, /filename="_{5,} insights\.png"/);
  assert.match(value, /filename\*=UTF-8''%E0%A4%B8/);
});

test("quotes and line breaks cannot break out of the filename", () => {
  const value = attachmentDisposition('report"\r\nX-Injected: 1.pdf');
  assert.equal(value.includes("\r"), false);
  assert.equal(value.includes("\n"), false);
  assert.match(value, /filename="reportX-Injected: 1\.pdf"/);
});
