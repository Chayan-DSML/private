import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { query } from "./db.js";

const SHEET_ID = "1Keb7wKRBunizhsx6CxpOnQomf2FpfrvB13-ilq5PXak";
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;

const FEATURE_NAMES = {
  f1: "AI Itinerary Builder",
  f2: "Offline Maps",
  f3: "Group Trip Planning",
  f4: "Live Transit Tracking",
  f5: "Local Food Discovery",
};

const STORY_NAMES = {
  "pramahar-editorial": "Redefining Travel Through Technology, Human Connections and a Purpose-Driven Vision",
  "android-live": "TourBhook is live on Android",
  "beyond-bookings": "How TourBhook Is Building A Budget-First TravelTech Ecosystem For Indian Travellers",
  "jaipur-vision": "A Founder’s Vision for Simpler Budget Travel",
};

function formatIst(value) {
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
    if (values.some((value, index) => sheetCell(current.values[index]) !== sheetCell(value))) {
      writes.push({ row: current.row, values });
    }
  }
  return writes;
}

function place(row) {
  return [row.latitude ?? "", row.longitude ?? ""];
}

async function loadRows(pool) {
  const waitlist = await query(
    pool,
    `SELECT s.referral_code, s.email, s.referred_by_code, s.reward_credits,
            s.created_at, s.latitude, s.longitude,
            (SELECT COUNT(*) FROM waitlist_signups c WHERE c.referred_by_code = s.referral_code) AS referral_count
     FROM waitlist_signups s ORDER BY s.created_at`,
  );
  const referrals = await query(
    pool,
    `SELECT id, referrer_email, referral_code, referred_email, created_at
     FROM waitlist_referrals ORDER BY created_at`,
  );
  const crew = await query(
    pool,
    `SELECT id, role_id, role_title, full_name, email, phone, linkedin_url, experience,
            github_url, why_join, resume_filename, created_at, latitude, longitude
     FROM job_applications ORDER BY created_at`,
  );
  const seed = await query(
    pool,
    `SELECT id, name, amount_inr, email, note, razorpay_payment_id, razorpay_order_id,
            status, created_at, latitude, longitude
     FROM seed_pledges ORDER BY created_at`,
  );
  const ceo = await query(
    pool,
    `SELECT id, name, email, topic, message, created_at, notified_at, latitude, longitude
     FROM ceo_office_messages ORDER BY created_at`,
  );
  const contact = await query(
    pool,
    `SELECT id, name, email, message, created_at, latitude, longitude
     FROM contact_messages ORDER BY created_at`,
  );
  const partner = await query(
    pool,
    `SELECT id, full_name, phone, experience, location, created_at, latitude, longitude
     FROM partner_applications ORDER BY created_at`,
  );
  const ideas = await query(
    pool,
    "SELECT id, body, created_at FROM feature_ideas ORDER BY created_at",
  );
  const deletions = await query(
    pool,
    `SELECT id, email, name, phone, details, created_at
     FROM account_deletion_requests ORDER BY created_at`,
  );
  const votes = await query(
    pool,
    "SELECT feature_id, votes FROM feature_votes ORDER BY feature_id",
  );
  const reads = await query(
    pool,
    "SELECT slug, read_count FROM pulse_reads ORDER BY slug",
  );
  return [
    {
      name: "waitlist",
      headers: ["referral_id", "email", "referred_by_referral_id", "referral_count", "reward_credits", "created_at", "existing_referral_id_if_duplicate", "latitude", "longitude"],
      rows: waitlist.map((row) => [row.referral_code, row.email, row.referred_by_code || "", row.referral_count, row.reward_credits, formatIst(row.created_at), "", ...place(row)]),
    },
    {
      name: "referrals",
      headers: ["referral_event_id", "referrer_email", "referral_code", "referred_email", "created_at"],
      rows: referrals.map((row) => [row.id, row.referrer_email, row.referral_code, row.referred_email, formatIst(row.created_at)]),
    },
    {
      name: "crewBhook",
      headers: ["application_id", "role_id", "role_title", "full_name", "email", "phone", "linkedin_url", "experience", "github_url", "why_join", "resume_filename", "created_at", "latitude", "longitude"],
      rows: crew.map((row) => [row.id, row.role_id, row.role_title, row.full_name, row.email, row.phone || "", row.linkedin_url || "", row.experience, row.github_url || "", row.why_join, row.resume_filename, formatIst(row.created_at), ...place(row)]),
    },
    {
      name: "seedBhook",
      headers: ["session_id", "name", "amount", "email", "notes", "payment_id", "order_id", "status", "created_at", "latitude", "longitude"],
      rows: seed.map((row) => [row.id, row.name, row.amount_inr, row.email, row.note || "", row.razorpay_payment_id || "", row.razorpay_order_id || "", row.status, formatIst(row.created_at), ...place(row)]),
    },
    {
      name: "ceo-office",
      headers: ["message_id", "name", "email", "topic", "message", "created_at", "notified_at", "latitude", "longitude"],
      rows: ceo.map((row) => [row.id, row.name || "", row.email, row.topic || "", row.message, formatIst(row.created_at), formatIst(row.notified_at), ...place(row)]),
    },
    {
      name: "contact-us",
      headers: ["message_id", "name", "email", "message", "created_at", "latitude", "longitude"],
      rows: contact.map((row) => [row.id, row.name, row.email, row.message, formatIst(row.created_at), ...place(row)]),
    },
    {
      name: "partner",
      headers: ["application_id", "full_name", "phone", "experience", "location", "created_at", "latitude", "longitude"],
      rows: partner.map((row) => [row.id, row.full_name, row.phone, row.experience, row.location, formatIst(row.created_at), ...place(row)]),
    },
    {
      name: "ideas",
      headers: ["idea_id", "idea", "created_at"],
      rows: ideas.map((row) => [row.id, row.body, formatIst(row.created_at)]),
    },
    {
      name: "account-deletions",
      headers: ["request_id", "email", "name", "phone", "details", "created_at"],
      rows: deletions.map((row) => [row.id, row.email, row.name || "", row.phone || "", row.details || "", formatIst(row.created_at)]),
    },
    {
      name: "feature-votes",
      headers: ["feature_id", "feature", "votes"],
      rows: votes.map((row) => [row.feature_id, FEATURE_NAMES[row.feature_id] || row.feature_id, row.votes]),
    },
    {
      name: "pulse-reads",
      headers: ["slug", "story", "reads"],
      rows: reads.map((row) => [row.slug, STORY_NAMES[row.slug] || row.slug, row.read_count]),
    },
  ];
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

async function writeRow(page, rowNumber, values) {
  await goTo(page, `A${rowNumber}`);
  for (let column = 0; column < values.length; column += 1) {
    const value = sheetCell(values[column]);
    if (value) await page.keyboard.type(value);
    else await page.keyboard.press("Delete");
    if (column < values.length - 1) await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await delay(350);
}

async function syncAll(pool) {
  const tables = await loadRows(pool);
  const names = new Set(await workbookSheetNames());
  const jobs = [];
  for (const table of tables) {
    const existing = names.has(table.name) ? await readSheet(table.name) : null;
    const writes = planSheetWrites(table.headers, table.rows, existing);
    if (!names.has(table.name) || writes.length) {
      jobs.push({ name: table.name, create: !names.has(table.name), writes });
    }
  }
  if (!jobs.length) return;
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
    for (const job of jobs) {
      if (job.create) await createSheet(page, job.name);
      else await selectSheet(page, job.name);
      for (const write of job.writes) {
        await writeRow(page, write.row, write.values);
      }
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
        .then(() => syncAll(pool))
        .catch((error) => {
          console.error("sheet sync failed:", error.message);
        })
        .then(resolve);
    }, 500);
  });
  return waiting;
}
