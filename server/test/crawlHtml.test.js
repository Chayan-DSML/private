import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  applyCrawlTemplate,
  crawlPageForPath,
  crawlWordCount,
} from "../src/crawlHtml.js";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

const template = `<!DOCTYPE html>
<html lang="en">
<head>
<title>Placeholder</title>
<link rel="canonical" href="https://www.tourbhook.com/" />
<meta name="description" content="Placeholder description" />
</head>
<body>
<main id="crawl-summary"><h1>Placeholder</h1></main>
</body>
</html>`;

const routes = ["/", "/about", "/partner", "/faqs", "/pulsebhook", "/pulsebhook/pramahar-editorial", "/pulsebhook/android-live", "/seedbhook", "/milesbhook", "/udaanbhook", "/crewbhook", "/crewbhook/careers", "/crewbhook/roles/ai-video-ads-intern", "/crewbhook/roles/doomscrolling-social-media-intelligence", "/crewbhook/roles/professional-doomscroller-contract"];

test("each public route has one h1, its own canonical, and at least 250 words", () => {
  const titles = new Set();
  const headings = new Set();
  for (const route of routes) {
    const html = applyCrawlTemplate(template, route);
    const h1 = html.match(/<h1>([^<]*)<\/h1>/g) || [];
    assert.equal(h1.length, 1, route);
    assert.ok(!headings.has(h1[0]), h1[0]);
    headings.add(h1[0]);
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    titles.add(title);
    const canonical =
      route === "/"
        ? "https://www.tourbhook.com/"
        : `https://www.tourbhook.com${route}`;
    assert.match(html, new RegExp(`href="${canonical}"`));
    assert.ok(crawlWordCount(html) >= 250, `${route} has ${crawlWordCount(html)} words`);
    assert.equal(html.includes("</main></main>"), false);
  }
  assert.equal(titles.size, routes.length);
  assert.equal(crawlPageForPath("/faqs/").path, "/faqs");
  assert.equal(crawlPageForPath("/robots.txt"), null);
  assert.equal(applyCrawlTemplate(template, "/robots.txt"), template);
});

test("closed or unknown crew roles are not published as open job pages", () => {
  for (const route of [
    "/crewbhook/roles/ios-app-developer",
    "/crewbhook/roles/%",
    "/crewbhook/roles/not-a-role",
    "/crewbhook/roles/constructor",
    "/crewbhook/roles/__proto__",
    '/crewbhook/roles/%22%3E%3Cscript%3Ealert(1)%3C/script%3E',
  ]) {
    const page = crawlPageForPath(route);
    assert.equal(page.title, "Role not found | crewBhook", route);
    assert.equal(page.path, "/crewbhook/careers", route);
    const html = applyCrawlTemplate(template, route);
    assert.match(html, /<h1>Role not found<\/h1>/);
    assert.match(html, /href="https:\/\/www\.tourbhook\.com\/crewbhook\/careers"/);
    assert.equal(html.includes("publishes the description"), false, route);
    assert.equal(html.includes("<script>alert(1)</script>"), false, route);
    assert.ok(crawlWordCount(html) >= 250, `${route} has ${crawlWordCount(html)} words`);
  }
});

test("llms.txt is markdown with an h1, a summary, and absolute links", () => {
  const text = fs.readFileSync(path.join(root, "public/llms.txt"), "utf8");
  assert.match(text, /^# TourBhook\n/);
  assert.match(text, /\n> TourBhook is an AI travel planner/);
  assert.equal(/<!doctype|<html|<script/i.test(text), false);
  const links = text.match(/^- \[.+\]\((https:\/\/www\.tourbhook\.com[^)]*)\).*$/gm);
  assert.ok(links && links.length >= 7);
  assert.match(text, /^## Pages$/m);
  assert.match(text, /^## Optional$/m);
});

test("the investor film publishes a crawl summary and fifteen chapters", () => {
  const html = fs.readFileSync(path.join(root, "public/investor/index.html"), "utf8");
  assert.match(html, /<title>TourBhook investor film \| Scalability and flywheel<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.tourbhook\.com\/investor">/);
  assert.match(html, /id="crawl-summary"/);
  assert.match(html, /#crawl-summary\{[^}]*clip:\s*rect\(0,\s*0,\s*0,\s*0\)/);
  assert.equal(html.includes("<main id=\"crawl-summary\">"), false);
  assert.match(html, /filmChapterIndex/);
  assert.match(html, /queuedChapter/);
  assert.match(html, /touchstart/);
  assert.match(html, /touchmove/);
  assert.match(html, /pointerdown/);
  assert.match(html, /filmScrollbar/);
  assert.match(html, /clientWidth\+\.5/);
  assert.equal(html.includes("clientWidth-16"), false);
  assert.match(html, /prefers-reduced-motion/);
  assert.match(html, /filmScrollExpected/);
  assert.match(html, /ArrowDown/);
  assert.match(html, /CHAPTER \$\{String\(i\+1\)\.padStart\(2,'0'\)\} \/ 15/);
  const summary = html.match(/id="crawl-summary">([\s\S]*?)<\/div>/)[1];
  const words = summary.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
  assert.ok(words.length >= 250, `investor crawl summary has ${words.length} words`);
  const sitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
  assert.match(sitemap, /https:\/\/www\.tourbhook\.com\/investor/);
  const llms = fs.readFileSync(path.join(root, "public/llms.txt"), "utf8");
  assert.match(llms, /https:\/\/www\.tourbhook\.com\/investor/);
});

test("the homepage source hides the crawl summary without hiding the app", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /<main id="crawl-summary">/);
  assert.match(html, /#crawl-summary\s*\{[^}]*clip:\s*rect\(0,\s*0,\s*0,\s*0\)/);
  assert.equal(html.includes("#root > main"), false);
});
