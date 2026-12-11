import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { query } from "./db.js";

const SHEET_ID = "1Keb7wKRBunizhsx6CxpOnQomf2FpfrvB13-ilq5PXak";
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;

export function sheetCell(value) {
  return String(value ?? "").replace(/[\t\r\n]/g, " ").trim();
}

export function parseSheetCsv(text) {
  const rows = [];
  let row = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i += 1;
        } else quoted = false;
      } else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(current);
      current = "";
    } else if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
    } else if (char !== "\r") current += char;
  }
  if (current.length || row.length) {
    row.push(current);
    rows.push(row);
  }
  return rows.filter((item) => item.some((value) => value !== ""));
}

const NUMERIC_HEADERS = new Set(["registration_fee_inr", "latitude", "longitude"]);

export function sameSheetCell(left, right, numeric = false) {
  const a = sheetCell(left);
  const b = sheetCell(right);
  if (a === b) return true;
  if (!numeric || a === "" || b === "") return false;
  const an = Number(a);
  const bn = Number(b);
  return Number.isFinite(an) && Number.isFinite(bn) && an === bn;
}

export function plainNumber(value) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : sheetCell(value);
}

function looksLikeSheetNumber(text) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text);
}

export function sheetKeystrokes(value, asNumber = false) {
  const text = sheetCell(value);
  if (!text) return "";
  const keepLiteral =
    text.startsWith("@") ||
    text.startsWith("=") ||
    text.startsWith("+") ||
    text.startsWith("-") ||
    (!asNumber && looksLikeSheetNumber(text));
  if (keepLiteral) return `="${text.replaceAll('"', '""')}"`;
  return text;
}

export function planSheetWrites(headers, desired, existingRows) {
  const wanted = desired.filter((row) => sheetCell(row[0]) !== "");
  if (!existingRows) {
    return [
      { row: 1, values: headers },
      ...wanted.map((values, index) => ({ row: index + 2, values })),
    ];
  }
  const writes = [];
  const header = existingRows[0] || [];
  if (headers.some((value, index) => sheetCell(header[index]) !== sheetCell(value))) {
    writes.push({ row: 1, values: headers });
  }
  const byKey = new Map();
  existingRows.slice(1).forEach((row, index) => {
    const key = sheetCell(row[0]);
    if (key) byKey.set(key, { row: index + 2, values: row });
  });
  let next = Math.max(existingRows.length, 1) + 1;
  for (const values of wanted) {
    const current = byKey.get(sheetCell(values[0]));
    if (!current) {
      writes.push({ row: next, values });
      next += 1;
      continue;
    }
    if (values.some((value, index) => !sameSheetCell(
      current.values[index],
      value,
      NUMERIC_HEADERS.has(sheetCell(headers[index])),
    ))) {
      writes.push({ row: current.row, values });
    }
  }
  return writes;
}

export function formatIst(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")} IST`;
}

export const UDAAN_HEADERS = [
  "application_id",
  "full_name",
  "email",
  "instagram_handle",
  "content_language",
  "content_language_2",
  "sample_reel_url",
  "insights_filename",
  "registration_fee_inr",
  "razorpay_order_id",
  "razorpay_payment_id",
  "created_at",
  "latitude",
  "longitude",
];

export function udaanSheetRows(applications) {
  return applications.map((row) => [
    row.id,
    row.full_name,
    row.email,
    row.instagram_handle,
    row.content_language,
    row.content_language_2 || "",
    row.sample_reel_url,
    row.insights_filename,
    plainNumber(row.registration_fee_inr),
    row.razorpay_order_id || "",
    row.razorpay_payment_id || "",
    formatIst(row.created_at),
    plainNumber(row.latitude),
    plainNumber(row.longitude),
  ]);
}

async function loadUdaan(pool) {
  const applications = await query(
    pool,
    `SELECT id, full_name, email, instagram_handle, content_language,
            content_language_2, sample_reel_url, insights_filename,
            registration_fee_inr, razorpay_order_id, razorpay_payment_id,
            created_at, latitude, longitude
     FROM creator_applications ORDER BY created_at`,
  );
  return {
    name: "udaanBhook",
    headers: UDAAN_HEADERS,
    rows: udaanSheetRows(applications),
  };
}

async function workbookSheetNames() {
  const response = await fetch(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/htmlview?t=${Date.now()}`,
  );
  if (!response.ok) throw new Error("Could not read the response workbook");
  const html = await response.text();
  return [...html.matchAll(/\{name: "([^"]+)"/g)].map((match) => match[1]);
}

async function readSheet(name) {
  const response = await fetch(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(name)}&t=${Date.now()}`,
  );
  if (!response.ok) throw new Error(`Could not read ${name}`);
  return parseSheetCsv(await response.text());
}

function chromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  for (const candidate of ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"]) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error("Chrome is not installed");
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tabList(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".docs-sheet-tab")].map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        text: (el.innerText || "").replace(/\s+/g, " ").trim(),
        active: el.classList.contains("docs-sheet-active-tab"),
        x: rect.x,
        y: rect.y,
        width: rect.width,
      };
    }),
  );
}

async function selectSheet(page, name) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const tabs = await tabList(page);
    const tab = tabs.find((item) => item.text === name || item.text.startsWith(`${name} `));
    if (!tab) throw new Error(`Missing sheet ${name}`);
    await page.mouse.click(tab.x + Math.min(30, tab.width / 2), tab.y + 10);
    await delay(600);
    const active = (await tabList(page)).find((item) => item.active);
    if (active && (active.text === name || active.text.startsWith(`${name} `))) return;
  }
  throw new Error(`Could not open ${name}`);
}

async function renameSheet(page, current, next) {
  const tabs = await tabList(page);
  const tab = tabs.find((item) => item.text === current);
  if (!tab) throw new Error(`Missing sheet ${current}`);
  await page.mouse.click(tab.x + Math.min(30, tab.width / 2), tab.y + 10, { button: "right" });
  await delay(400);
  const menu = await page.evaluate(() => {
    const item = [...document.querySelectorAll(".goog-menuitem")].find(
      (el) => el.innerText.trim() === "Rename" && el.getClientRects().length,
    );
    if (!item) return null;
    const rect = item.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  if (!menu) throw new Error(`Rename menu missing for ${current}`);
  await page.mouse.click(menu.x, menu.y);
  await delay(400);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.type(next);
  await page.keyboard.press("Enter");
  await delay(800);
  const names = (await tabList(page)).map((item) => item.text);
  if (!names.some((item) => item === next || item.startsWith(`${next} `))) {
    throw new Error(`Could not name the sheet ${next}`);
  }
}

async function createSheet(page, name) {
  const before = new Set((await tabList(page)).map((item) => item.text));
  await page.click(".docs-sheet-add-button");
  await delay(1000);
  const created = (await tabList(page)).map((item) => item.text).find((item) => !before.has(item));
  if (!created) throw new Error(`Could not create ${name}`);
  await renameSheet(page, created, name);
}

async function goTo(page, cell) {
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyJ");
  await page.keyboard.up("Control");
  await delay(180);
  await page.keyboard.type(cell);
  await page.keyboard.press("Enter");
  await delay(220);
}

async function writeRow(page, rowNumber, values, headers = []) {
  await goTo(page, `A${rowNumber}`);
  for (let column = 0; column < values.length; column += 1) {
    const asNumber = rowNumber > 1 && NUMERIC_HEADERS.has(sheetCell(headers[column]));
    const value = sheetKeystrokes(values[column], asNumber);
    if (value) await page.keyboard.type(value);
    else await page.keyboard.press("Delete");
    if (column < values.length - 1) await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await delay(350);
}

async function syncUdaan(pool) {
  const table = await loadUdaan(pool);
  const names = new Set(await workbookSheetNames());
  const existing = names.has(table.name) ? await readSheet(table.name) : null;
  const writes = planSheetWrites(table.headers, table.rows, existing);
  if (names.has(table.name) && !writes.length) return;
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 900 });
    await page.goto(SHEET_URL, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForSelector(".docs-sheet-tab", { timeout: 60000 });
    await delay(1200);
    if (!names.has(table.name)) await createSheet(page, table.name);
    else await selectSheet(page, table.name);
    for (const write of writes) {
      await writeRow(page, write.row, write.values, table.headers);
    }
  } finally {
    await browser.close();
  }
}

let chain = Promise.resolve();
let timer = null;
let waiting = null;

export function scheduleSheetSync(pool) {
  if (process.env.PORT === "0" || process.env.SHEET_SYNC === "off") return Promise.resolve();
  if (waiting) return waiting;
  waiting = new Promise((resolve) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      waiting = null;
      chain = chain
        .then(() => syncUdaan(pool))
        .catch((error) => {
          console.error("sheet sync failed:", error.message);
        })
        .then(resolve);
    }, 500);
  });
  return waiting;
}
