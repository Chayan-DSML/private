import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import { verifyPaymentSignature } from "../src/razorpay.js";

process.env.DATABASE_HOST = process.env.DATABASE_HOST || "127.0.0.1";
process.env.DATABASE_PORT = process.env.DATABASE_PORT || "3306";
process.env.JWT_SECRET = "test-secret-test-secret";
process.env.ADMIN_EMAIL = "admin@tourbhook.test";
process.env.ADMIN_PASSWORD = "test-password-123";
process.env.BCRYPT_ROUNDS = "4";
process.env.PORT = "0";
process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "tourbhook-uploads-"));

const { start } = await import("../src/index.js");
const { migrate } = await import("../src/db.js");
const { refundDuplicates } = await import("../src/subscriptionRefunds.js");

const started = await start();
const base = `http://127.0.0.1:${started.port}`;

async function login() {
  const response = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    }),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.token);
  return body.token;
}

async function clearLeads() {
  for (const table of [
    "waitlist_referrals",
    "waitlist_signups",
    "seed_pledges",
    "contact_messages",
    "job_applications",
    "creator_applications",
    "partner_applications",
    "feature_ideas",
  ]) {
    await started.pool.query(`TRUNCATE TABLE ${table}`);
  }
}

test.before(clearLeads);

test.after(async () => {
  await clearLeads();
  await started.pool.query("DELETE FROM admin_users WHERE email = ?", [
    "admin@tourbhook.test",
  ]);
  await started.pool.end();
  started.server.close();
});

test("razorpay signature matches the order and payment", () => {
  const previousId = process.env.RAZORPAY_KEY_ID;
  const previousSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = "rzp_test_key";
  process.env.RAZORPAY_KEY_SECRET = "test-secret";
  const signature = crypto
    .createHmac("sha256", "test-secret")
    .update("order_123|pay_456")
    .digest("hex");
  assert.equal(verifyPaymentSignature("order_123", "pay_456", signature), true);
  assert.equal(verifyPaymentSignature("order_123", "pay_456", "deadbeef"), false);
  if (previousId === undefined) delete process.env.RAZORPAY_KEY_ID;
  else process.env.RAZORPAY_KEY_ID = previousId;
  if (previousSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
  else process.env.RAZORPAY_KEY_SECRET = previousSecret;
});

test("health check reaches MySQL", async () => {
  const response = await fetch(`${base}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("waitlist signup is stored and hidden without a JWT", async () => {
  const created = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "Early-Access.Tourbhook@gmail.com", latitude: 12.97, longitude: 77.59 }),
  });
  assert.equal(created.status, 201);
  const createdBody = await created.json();
  assert.equal(createdBody.ok, true);
  assert.equal(createdBody.alreadyJoined, false);
  assert.match(createdBody.referralCode, /^[a-z]{3}\d{3}$/);
  assert.equal(createdBody.referralUrl, `https://www.tourbhook.com/?ref=${createdBody.referralCode}`);
  assert.equal(createdBody.referralCount, 0);

  const again = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "early-access.tourbhook@gmail.com" }),
  });
  assert.equal(again.status, 201);
  const againBody = await again.json();
  assert.equal(againBody.alreadyJoined, true);
  assert.equal(againBody.referralCode, createdBody.referralCode);

  const locked = await fetch(`${base}/api/admin/waitlist`);
  assert.equal(locked.status, 401);

  const token = await login();
  const opened = await fetch(`${base}/api/admin/waitlist`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(opened.status, 200);
  const body = await opened.json();
  assert.equal(body.items.length, 1);
  assert.equal(body.items[0].email, "early-access.tourbhook@gmail.com");
  assert.equal(body.items[0].referral_code, createdBody.referralCode);
  assert.equal(Number(body.items[0].referral_count), 0);
});

test("referral codes are unique and counted for the referrer", async () => {
  const referrer = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "maverick.tourbhook@gmail.com", latitude: 12.97, longitude: 77.59 }),
  });
  const referrerBody = await referrer.json();
  assert.match(referrerBody.referralCode, /^[a-z]{3}\d{3}$/);

  const missingLocation = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "nolocation.tourbhook@gmail.com",
      referralCode: referrerBody.referralCode,
    }),
  });
  assert.equal(missingLocation.status, 400);

  const friend = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "friend.tourbhook@gmail.com",
      referralCode: referrerBody.referralCode,
      latitude: 12.9012,
      longitude: 77.5854,
    }),
  });
  const friendBody = await friend.json();
  assert.equal(friend.status, 201);
  assert.equal(friendBody.referredByCode, referrerBody.referralCode);
  assert.notEqual(friendBody.referralCode, referrerBody.referralCode);

  const repeat = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "friend.tourbhook@gmail.com",
      referralCode: referrerBody.referralCode,
    }),
  });
  const repeatBody = await repeat.json();
  assert.equal(repeatBody.alreadyJoined, true);
  assert.equal(repeatBody.referralCode, friendBody.referralCode);

  const token = await login();
  const opened = await fetch(`${base}/api/admin/waitlist`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const items = (await opened.json()).items;
  const row = items.find((item) => item.email === "maverick.tourbhook@gmail.com");
  assert.equal(Number(row.referral_count), 1);
  assert.equal(Number(row.reward_credits), 1);
});

test("seed payments reject amounts outside the range and a bad signature", async () => {
  const low = await fetch(`${base}/api/seed-orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Ada", email: "ada@example.com", amount: 50 }),
  });
  assert.equal(low.status, 400);

  const high = await fetch(`${base}/api/seed-orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Ada", email: "ada@example.com", amount: 1000001 }),
  });
  assert.equal(high.status, 400);

  const created = await fetch(`${base}/api/seed-orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Ada Lovelace", email: "ada@example.com", amount: 1200, nonRefundable: true, latitude: 12.97, longitude: 77.59 }),
  });
  assert.equal(created.status, 503);

  const progress = await fetch(`${base}/api/seed-progress`);
  const progressBody = await progress.json();
  assert.equal(progress.status, 200);
  assert.equal(progressBody.goal, 10000000);
  assert.equal(typeof progressBody.raised, "number");
  assert.equal(progressBody.email, undefined);

  const verify = await fetch(`${base}/api/seed-payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pledgeId: "11111111-1111-1111-1111-111111111111",
      razorpayOrderId: "order_test",
      razorpayPaymentId: "pay_test",
      razorpaySignature: "not-a-real-signature",
    }),
  });
  assert.equal(verify.status, 400);

  const locked = await fetch(`${base}/api/admin/seed-pledges`);
  assert.equal(locked.status, 401);
});

test("contact, partner, and idea posts are readable by an admin", async () => {
  const contact = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Avery Chen",
      email: "avery@example.com",
      message: "When does the Bali guide open?",
      latitude: 12.97,
      longitude: 77.59,
    }),
  });
  assert.equal(contact.status, 201);

  const partner = await fetch(`${base}/api/partners`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Ravi Menon",
      phone: "+91 98765 43210",
      experience: "5+ Years",
      location: "Kochi, Kerala",
      latitude: 12.97,
      longitude: 77.59,
    }),
  });
  assert.equal(partner.status, 201);

  const idea = await fetch(`${base}/api/ideas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      body: "Share an itinerary with people who do not have the app.",
    }),
  });
  assert.equal(idea.status, 201);

  const token = await login();
  const headers = { Authorization: `Bearer ${token}` };
  const contacts = await fetch(`${base}/api/admin/contacts`, { headers });
  const partners = await fetch(`${base}/api/admin/partners`, { headers });
  const ideas = await fetch(`${base}/api/admin/ideas`, { headers });
  assert.equal((await contacts.json()).items[0].message, "When does the Bali guide open?");
  assert.equal((await partners.json()).items[0].location, "Kochi, Kerala");
  assert.match((await ideas.json()).items[0].body, /itinerary/);
});

test("job application stores the resume for an admin download", async () => {
  const form = new FormData();
  form.set("roleId", "senior-fullstack");
  form.set("roleTitle", "Senior Full Stack Developer");
  form.set("fullName", "Avery Chen");
  form.set("email", "avery@example.com");
  form.set("phone", "+91 90000 00000");
  form.set("experience", "5+ years");
  form.set("whyJoin", "I would like to help build TourBhook.");
  form.set("linkedinUrl", "https://linkedin.com/in/avery");
  form.set("githubUrl", "https://github.com/avery");
  form.set("latitude", "12.97");
  form.set("longitude", "77.59");
  form.set(
    "resume",
    new File(["%PDF-1.1 resume"], "avery-chen-resume.pdf", {
      type: "application/pdf",
    }),
  );

  const created = await fetch(`${base}/api/applications`, {
    method: "POST",
    body: form,
  });
  assert.equal(created.status, 201);
  const { id } = await created.json();

  const token = await login();
  const headers = { Authorization: `Bearer ${token}` };
  const list = await fetch(`${base}/api/admin/applications`, { headers });
  const items = (await list.json()).items;
  assert.equal(items[0].id, id);
  assert.equal(items[0].resume_filename, "avery-chen-resume.pdf");
  assert.equal(items[0].level, null);

  const resume = await fetch(`${base}/api/admin/applications/${id}/resume`, {
    headers,
  });
  assert.equal(resume.status, 200);
  assert.match(await resume.text(), /resume/);

  const missing = await fetch(`${base}/api/admin/applications/${id}/resume`);
  assert.equal(missing.status, 401);
});

test("doomscrolling applications require a level and store it", async () => {
  const form = new FormData();
  form.set("roleId", "doomscrolling-social-media-intelligence");
  form.set("roleTitle", "Doomscrolling & Social Media Intelligence — Level 2 - Social Media Intelligence Intern");
  form.set("fullName", "Riya Shah");
  form.set("email", "riya@example.com");
  form.set("phone", "+91 90000 00001");
  form.set("experience", "Fresher");
  form.set("whyJoin", "I want to turn social media research into useful insights.");
  form.set("latitude", "12.97");
  form.set("longitude", "77.59");
  form.set(
    "resume",
    new File(["%PDF-1.1 resume"], "riya-shah-resume.pdf", {
      type: "application/pdf",
    }),
  );

  const missingLevel = await fetch(`${base}/api/applications`, {
    method: "POST",
    body: form,
  });
  assert.equal(missingLevel.status, 400);
  assert.equal((await missingLevel.json()).error, "Choose the level you are applying for");

  form.set("level", "Level 2 - Social Media Intelligence Intern");
  const created = await fetch(`${base}/api/applications`, {
    method: "POST",
    body: form,
  });
  assert.equal(created.status, 201);
  const { id } = await created.json();

  const token = await login();
  const list = await fetch(`${base}/api/admin/applications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const item = (await list.json()).items.find((row) => row.id === id);
  assert.equal(item.level, "Level 2 - Social Media Intelligence Intern");
  assert.match(item.role_title, /Level 2/);
});

test("admin login stops password guessing", async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(`${base}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: `wrong-${attempt}`,
      }),
    });
    assert.equal(response.status, 401);
  }
  const blocked = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: "still-wrong",
    }),
  });
  assert.equal(blocked.status, 429);
});

test("opening a pulse story adds one read", async () => {
  const listedResponse = await fetch(`${base}/api/pulse-reads`);
  assert.equal(listedResponse.status, 200);
  const listed = await listedResponse.json();
  assert.ok(listed.reads["pramahar-editorial"] > 150000);
  assert.ok(listed.reads["android-live"] > 150000);
  assert.ok(listed.reads["beyond-bookings"] > 150000);
  assert.ok(listed.reads["jaipur-vision"] > 150000);
  const opened = await fetch(`${base}/api/pulse-reads/beyond-bookings`, { method: "POST" });
  assert.equal(opened.status, 200);
  const body = await opened.json();
  assert.equal(body.reads, listed.reads["beyond-bookings"] + 1);
  const missing = await fetch(`${base}/api/pulse-reads/not-a-story`, { method: "POST" });
  assert.equal(missing.status, 404);
});

test("feature wishlist votes only increase", async () => {
  const listed = await fetch(`${base}/api/feature-votes`);
  assert.equal(listed.status, 200);
  const before = (await listed.json()).votes.f5;
  assert.ok(before >= 445);
  const voted = await fetch(`${base}/api/feature-votes/f5`, { method: "POST" });
  assert.equal(voted.status, 200);
  const body = await voted.json();
  assert.equal(body.votes, before + 1);
  const again = await fetch(`${base}/api/feature-votes/f5`, { method: "POST" });
  assert.equal((await again.json()).votes, before + 2);
  const missing = await fetch(`${base}/api/feature-votes/nope`, { method: "POST" });
  assert.equal(missing.status, 404);
});

test("one caller cannot trigger unlimited country lookups", async (t) => {
  const realFetch = globalThis.fetch;
  let lookups = 0;
  t.mock.method(globalThis, "fetch", (input, init) => {
    if (!String(input).startsWith("https://ipwho.is/")) return realFetch(input, init);
    lookups += 1;
    return Promise.resolve(Response.json({ country_code: "SG" }));
  });
  const countryFor = async (visitor) => {
    const response = await fetch(`${base}/api/subscription-offer`, {
      headers: { "X-Forwarded-For": `${visitor}, 203.0.113.9` },
    });
    assert.equal(response.status, 200);
    return (await response.json()).country;
  };
  const countries = [];
  for (let i = 0; i < 23; i += 1) countries.push(await countryFor(`198.51.100.${i}`));
  assert.equal(lookups, 20);
  assert.deepEqual(countries.slice(19), ["SG", "IN", "IN", "IN"]);
  assert.equal(await countryFor("198.51.100.0"), "SG");
  assert.equal(lookups, 20);
});

test("subscription offer uses the India book price plus GST and the platform fee", async () => {
  const response = await fetch(`${base}/api/subscription-offer?country=IN`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.country, "IN");
  const monthly = body.plans.find((plan) => plan.plan === "monthly");
  assert.equal(monthly.baseMinor, 14900);
  assert.equal(monthly.totalMinor, 17597);
  const lifetime = body.plans.find((plan) => plan.plan === "lifetime");
  assert.equal(lifetime.baseMinor, 699900);
});

function withRazorpayKeys(run) {
  const previousId = process.env.RAZORPAY_KEY_ID;
  const previousSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = "rzp_test_key";
  process.env.RAZORPAY_KEY_SECRET = "test-secret";
  return Promise.resolve()
    .then(run)
    .finally(() => {
      if (previousId === undefined) delete process.env.RAZORPAY_KEY_ID;
      else process.env.RAZORPAY_KEY_ID = previousId;
      if (previousSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
      else process.env.RAZORPAY_KEY_SECRET = previousSecret;
    });
}

function paymentSignature(orderId, paymentId) {
  return crypto.createHmac("sha256", "test-secret").update(`${orderId}|${paymentId}`).digest("hex");
}

async function insertPendingSubscription(id, email, orderId) {
  await started.pool.query(
    `INSERT INTO website_subscriptions
      (id, name, email, phone, dial_code, country, plan, currency,
       base_minor, gst_minor, platform_minor, total_minor,
       razorpay_order_id, status, latitude, longitude)
     VALUES (?, 'Test User', ?, '9876543210', '+91', 'IN', 'annual', 'INR',
       119900, 21582, 120, 141602, ?, 'pending', 12.970000, 77.590000)`,
    [id, email, orderId],
  );
}

async function verifySubscription(id, orderId, paymentId) {
  const response = await fetch(`${base}/api/subscription-payments/verify`, {
    method: "POST",
    // A separate client address per subscription stays under the public write limit.
    headers: { "Content-Type": "application/json", "X-Forwarded-For": `10.0.${parseInt(id.slice(0, 2), 16)}.${parseInt(id.slice(2, 4), 16)}` },
    body: JSON.stringify({
      subscriptionId: id,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: paymentSignature(orderId, paymentId),
    }),
  });
  return { status: response.status, body: await response.json() };
}

test("a formatted subscription phone reaches the location check", async () => {
  const response = await fetch(`${base}/api/subscription-orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "phone-format@example.com",
      phone: "(98765) 43210",
      dialCode: "+91",
      plan: "annual",
      country: "IN",
    }),
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "Location access is required");
});

async function withSmtp(run, beforeAccept) {
  const sent = [];
  const smtp = net.createServer((socket) => {
    let buffer = "";
    let message = null;
    socket.write("220 test\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk;
      let end;
      while ((end = buffer.indexOf("\r\n")) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (message !== null) {
          if (line === ".") {
            sent.push(message);
            message = null;
            Promise.resolve(beforeAccept?.(sent.length - 1)).then(() => socket.write("250 queued\r\n"));
          } else message += `${line}\n`;
        } else if (line.startsWith("EHLO")) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
        else if (line.startsWith("AUTH")) socket.write("235 ok\r\n");
        else if (line === "DATA") {
          message = "";
          socket.write("354 go\r\n");
        } else if (line === "QUIT") socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      }
    });
  });
  await new Promise((resolve) => smtp.listen(0, "127.0.0.1", resolve));
  Object.assign(process.env, {
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(smtp.address().port),
    SMTP_USER: "sender@example.com",
    SMTP_PASS: "test",
    SMTP_IGNORE_TLS: "true",
  });
  try {
    await run(sent);
  } finally {
    for (const name of ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_IGNORE_TLS"]) delete process.env[name];
    await new Promise((resolve) => smtp.close(resolve));
  }
}

async function postSubscription(path, body, ip) {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

function orderRequest(email, emailCode, ip) {
  return postSubscription("/api/subscription-orders", {
    name: "Test User", email, emailCode, phone: "9876543210", dialCode: "+91",
    plan: "annual", country: "IN", latitude: 12.97, longitude: 77.59,
  }, ip);
}

const mailedCode = (message) => message.match(/code is (\d{6})/)[1];
const otherCode = (code) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

test("a payment order needs the code emailed to that address", async () => {
  const email = `code-${crypto.randomUUID().slice(0, 8)}@example.com`;
  await withSmtp(async (sent) => {
    assert.equal((await orderRequest(email, "123456", "10.1.0.1")).status, 403);
    assert.equal((await postSubscription("/api/subscription-email-code", { email }, "10.1.0.1")).status, 200);
    const code = mailedCode(sent[0]);
    assert.equal((await orderRequest(email, "", "10.1.0.1")).status, 403);
    assert.equal((await orderRequest(email, otherCode(code), "10.1.0.1")).status, 403);
    assert.equal((await orderRequest(`other-${email}`, code, "10.1.0.1")).status, 403);
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => (String(url).startsWith("https://api.razorpay.com/")
      ? new Response(JSON.stringify({ id: `order_${email.slice(5, 13)}`, amount: 141602 }))
      : realFetch(url, options));
    try {
      await withRazorpayKeys(async () => {
        assert.equal((await orderRequest(email, code, "10.1.0.1")).status, 201);
      });
    } finally {
      globalThis.fetch = realFetch;
    }
  });
  await started.pool.query("DELETE FROM website_subscriptions WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM subscription_email_codes WHERE email = ?", [email]);
});

test("an email code locks after five wrong guesses and expires", async () => {
  const email = `guess-${crypto.randomUUID().slice(0, 8)}@example.com`;
  await withSmtp(async (sent) => {
    await postSubscription("/api/subscription-email-code", { email }, "10.1.0.2");
    let code = mailedCode(sent[0]);
    for (let guess = 0; guess < 5; guess += 1) {
      await orderRequest(email, otherCode(code), "10.1.0.2");
    }
    assert.equal((await orderRequest(email, code, "10.1.0.2")).status, 403);

    assert.equal((await postSubscription("/api/subscription-email-code", { email }, "10.1.0.3")).status, 429);
    await started.pool.query("UPDATE subscription_email_codes SET sent_at = sent_at - INTERVAL 2 MINUTE WHERE email = ?", [email]);
    assert.equal((await postSubscription("/api/subscription-email-code", { email }, "10.1.0.3")).status, 200);
    code = mailedCode(sent[1]);
    assert.notEqual((await orderRequest(email, code, "10.1.0.3")).status, 403);
    await started.pool.query("UPDATE subscription_email_codes SET expires_at = CURRENT_TIMESTAMP(3) - INTERVAL 1 SECOND WHERE email = ?", [email]);
    assert.equal((await orderRequest(email, code, "10.1.0.3")).status, 403);

    await started.pool.query("UPDATE subscription_email_codes SET sends = 5, sent_at = NULL WHERE email = ?", [email]);
    assert.equal((await postSubscription("/api/subscription-email-code", { email }, "10.1.0.3")).status, 429);
    assert.equal(sent.length, 2);
  });
  await started.pool.query("DELETE FROM subscription_email_codes WHERE email = ?", [email]);
});

test("a failed resend keeps the delivered code and does not use up the hourly limit", async () => {
  const email = `resend-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const stored = async () => {
    const [rows] = await started.pool.query(
      "SELECT code_hash, sends, sent_at FROM subscription_email_codes WHERE email = ?",
      [email],
    );
    return rows[0];
  };
  await withSmtp(async (sent) => {
    await postSubscription("/api/subscription-email-code", { email }, "10.1.0.5");
    const delivered = await stored();
    await started.pool.query("UPDATE subscription_email_codes SET sent_at = sent_at - INTERVAL 2 MINUTE WHERE email = ?", [email]);
    process.env.SMTP_PORT = "1";
    for (let attempt = 0; attempt < 6; attempt += 1) {
      assert.equal((await postSubscription("/api/subscription-email-code", { email }, "10.1.0.6")).status, 502);
    }
    assert.deepEqual(await stored(), { code_hash: delivered.code_hash, sends: 1, sent_at: null });
    const order = await orderRequest(email, mailedCode(sent[0]), "10.1.0.5");
    assert.notEqual(order.status, 403);
  });
  await started.pool.query("DELETE FROM subscription_email_codes WHERE email = ?", [email]);
});

test("a slow send stays valid whether a later resend succeeds or fails", async () => {
  for (const [laterFails, ip] of [[false, "10.1.0.7"], [true, "10.1.0.8"]]) {
    const email = `slow-${crypto.randomUUID().slice(0, 8)}@example.com`;
    let arrived;
    let release;
    const firstArrived = new Promise((resolve) => { arrived = resolve; });
    const held = new Promise((resolve) => { release = resolve; });
    await withSmtp(async (sent) => {
      const slow = postSubscription("/api/subscription-email-code", { email }, ip);
      await firstArrived;
      await started.pool.query("UPDATE subscription_email_codes SET sent_at = sent_at - INTERVAL 2 MINUTE WHERE email = ?", [email]);
      const port = process.env.SMTP_PORT;
      if (laterFails) process.env.SMTP_PORT = "1";
      const later = await postSubscription("/api/subscription-email-code", { email }, ip);
      assert.equal(later.status, laterFails ? 502 : 200);
      process.env.SMTP_PORT = port;
      release();
      assert.equal((await slow).status, 200);
      if (!laterFails) assert.equal(mailedCode(sent[1]), mailedCode(sent[0]));
      assert.notEqual((await orderRequest(email, mailedCode(sent[0]), ip)).status, 403);
    }, (index) => {
      if (index !== 0) return undefined;
      arrived();
      return held;
    });
    await started.pool.query("DELETE FROM subscription_email_codes WHERE email = ?", [email]);
  }
});

test("no code can be requested when email sending is not set up", async () => {
  const result = await postSubscription("/api/subscription-email-code", { email: "nomail@example.com" }, "10.1.0.4");
  assert.equal(result.status, 503);
});

test("overlapping confirmations return the stored temporary password", async () => {
  await withRazorpayKeys(async () => {
    const id = crypto.randomUUID();
    const orderId = `order_${id.slice(0, 8)}`;
    const paymentId = `pay_${id.slice(0, 8)}`;
    await insertPendingSubscription(id, `overlap-${id.slice(0, 8)}@example.com`, orderId);
    const [first, second] = await Promise.all([
      verifySubscription(id, orderId, paymentId),
      verifySubscription(id, orderId, paymentId),
    ]);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.ok(first.body.temporaryPassword);
    assert.equal(first.body.temporaryPassword, second.body.temporaryPassword);
    const again = await verifySubscription(id, orderId, paymentId);
    assert.equal(again.body.temporaryPassword, first.body.temporaryPassword);
    await started.pool.query(
      "UPDATE website_subscriptions SET paid_at = paid_at - INTERVAL 11 MINUTE WHERE id = ?",
      [id],
    );
    const late = await verifySubscription(id, orderId, paymentId);
    assert.equal(late.status, 200);
    assert.equal(late.body.temporaryPassword, undefined);
    await started.pool.query("DELETE FROM website_subscriptions WHERE id = ?", [id]);
  });
});

test("changing the password stops a later confirmation from returning it", async () => {
  await withRazorpayKeys(async () => {
    const id = crypto.randomUUID();
    const email = `changed-${id.slice(0, 8)}@example.com`;
    const orderId = `order_${id.slice(0, 8)}`;
    const paymentId = `pay_${id.slice(0, 8)}`;
    await insertPendingSubscription(id, email, orderId);
    const confirmed = await verifySubscription(id, orderId, paymentId);
    assert.equal(confirmed.status, 200);
    const changed = await fetch(`${base}/api/subscription-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        currentPassword: confirmed.body.temporaryPassword,
        newPassword: "new-password-1",
      }),
    });
    assert.equal(changed.status, 200);
    const again = await verifySubscription(id, orderId, paymentId);
    assert.equal(again.status, 200);
    assert.equal(again.body.temporaryPassword, undefined);
    await started.pool.query("DELETE FROM website_subscriptions WHERE id = ?", [id]);
  });
});

test("the same email cannot finish two paid subscriptions", async () => {
  await withRazorpayRefunds(() => ({ id: "rfnd_duplicate" }), async () => {
    const email = `twice-${crypto.randomUUID().slice(0, 8)}@example.com`;
    const firstId = crypto.randomUUID();
    const secondId = crypto.randomUUID();
    await insertPendingSubscription(firstId, email, `order_${firstId.slice(0, 8)}`);
    await insertPendingSubscription(secondId, email, `order_${secondId.slice(0, 8)}`);
    const first = await verifySubscription(firstId, `order_${firstId.slice(0, 8)}`, `pay_${firstId.slice(0, 8)}`);
    const second = await verifySubscription(secondId, `order_${secondId.slice(0, 8)}`, `pay_${secondId.slice(0, 8)}`);
    assert.equal(first.status, 200);
    assert.equal(second.status, 409);
    const [rows] = await started.pool.query(
      "SELECT status FROM website_subscriptions WHERE email = ? ORDER BY status",
      [email],
    );
    assert.deepEqual(rows.map((row) => row.status).sort(), ["paid", "refunded"]);
    assert.match(second.body.error, /was refunded/);
    await started.pool.query("DELETE FROM website_subscriptions WHERE email = ?", [email]);
  });
});

async function withRazorpayRefunds(reply, run) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (!String(url).startsWith("https://api.razorpay.com/")) return realFetch(url, options);
    const body = reply(String(url).split("/v1/payments/")[1], options?.method || "GET");
    return new Response(JSON.stringify(body || {}), { status: body ? 200 : 400 });
  };
  try {
    await withRazorpayKeys(run);
  } finally {
    globalThis.fetch = realFetch;
  }
}

async function subscriptionRow(id) {
  const [rows] = await started.pool.query(
    "SELECT status, razorpay_refund_id FROM website_subscriptions WHERE id = ?",
    [id],
  );
  return rows[0];
}

test("a failed duplicate refund is retried until it is recorded", async () => {
  const email = `retry-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const firstId = crypto.randomUUID();
  const secondId = crypto.randomUUID();
  const orderId = `order_${secondId.slice(0, 8)}`;
  const paymentId = `pay_${secondId.slice(0, 8)}`;
  let razorpayUp = false;
  await withRazorpayRefunds(
    (path) => (razorpayUp && path === `${paymentId}/refund` ? { id: "rfnd_retry" } : null),
    async () => {
      await insertPendingSubscription(firstId, email, `order_${firstId.slice(0, 8)}`);
      await insertPendingSubscription(secondId, email, orderId);
      await verifySubscription(firstId, `order_${firstId.slice(0, 8)}`, `pay_${firstId.slice(0, 8)}`);
      const failed = await verifySubscription(secondId, orderId, paymentId);
      assert.match(failed.body.error, /will be refunded/);
      assert.equal((await subscriptionRow(secondId)).status, "duplicate");
      razorpayUp = true;
      await refundDuplicates(started.pool);
      assert.deepEqual(await subscriptionRow(secondId), { status: "refunded", razorpay_refund_id: "rfnd_retry" });
      const again = await verifySubscription(secondId, orderId, paymentId);
      assert.equal(again.status, 409);
      assert.match(again.body.error, /was refunded/);
    },
  );
  await started.pool.query("DELETE FROM website_subscriptions WHERE email = ?", [email]);
});

test("a refund that was made but not saved is recorded without a second refund", async () => {
  const id = crypto.randomUUID();
  const paymentId = `pay_${id.slice(0, 8)}`;
  await insertPendingSubscription(id, `saved-${id.slice(0, 8)}@example.com`, `order_${id.slice(0, 8)}`);
  await started.pool.query(
    "UPDATE website_subscriptions SET status = 'duplicate', razorpay_payment_id = ? WHERE id = ?",
    [paymentId, id],
  );
  await withRazorpayRefunds(
    (path) => {
      if (path === paymentId) return { refund_status: "full" };
      if (path === `${paymentId}/refunds`) return { items: [{ id: "rfnd_earlier" }] };
      return null;
    },
    () => refundDuplicates(started.pool),
  );
  assert.deepEqual(await subscriptionRow(id), { status: "refunded", razorpay_refund_id: "rfnd_earlier" });
  await started.pool.query("DELETE FROM website_subscriptions WHERE id = ?", [id]);
});

test("paid email migration keeps the earlier paid subscription", async () => {
  const email = `migrate-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const firstId = crypto.randomUUID();
  const secondId = crypto.randomUUID();
  await started.pool.query("ALTER TABLE website_subscriptions DROP INDEX subscription_paid_email");
  await insertPendingSubscription(firstId, email, `order_${firstId.slice(0, 8)}`);
  await insertPendingSubscription(secondId, email, `order_${secondId.slice(0, 8)}`);
  await started.pool.query(
    "UPDATE website_subscriptions SET status = 'paid', paid_at = '2026-01-01 00:00:00.000' WHERE id = ?",
    [firstId],
  );
  await started.pool.query(
    "UPDATE website_subscriptions SET status = 'paid', paid_at = '2026-01-02 00:00:00.000' WHERE id = ?",
    [secondId],
  );
  await migrate(started.pool);
  const [rows] = await started.pool.query(
    "SELECT id, status FROM website_subscriptions WHERE email = ?",
    [email],
  );
  const byId = Object.fromEntries(rows.map((row) => [row.id, row.status]));
  assert.equal(byId[firstId], "paid");
  assert.equal(byId[secondId], "duplicate");
  const [indexes] = await started.pool.query(
    "SHOW INDEX FROM website_subscriptions WHERE Key_name = 'subscription_paid_email'",
  );
  assert.ok(indexes.length > 0);
  await started.pool.query("DELETE FROM website_subscriptions WHERE email = ?", [email]);
});

function doodleSignature(orderId, paymentId) {
  return crypto.createHmac("sha256", "test-secret").update(`${orderId}|${paymentId}`).digest("hex");
}

function doodlePng() {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
}

test("doodle registration and the submission portal share the 1st to 20th window", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  const openDay = doodleWindow(new Date("2027-01-20T12:00:00+05:30"));
  const closedDay = doodleWindow(new Date("2027-01-21T12:00:00+05:30"));
  const february = doodleWindow(new Date("2027-02-01T12:00:00+05:30"));
  assert.equal(openDay.open, true);
  assert.equal(openDay.registrationOpen, true);
  assert.equal(openDay.monthKey, "2027-01");
  assert.equal(openDay.competitionMonth, "January 2027");
  assert.equal(closedDay.open, false);
  assert.equal(closedDay.registrationOpen, false);
  assert.equal(february.open, true);
  assert.equal(february.monthKey, "2027-02");
  assert.equal(february.competitionMonth, "February 2027");
  assert.equal(february.theme, "For the Love of Travel");
});

test("a later month's doodle registration cannot be submitted in the current month", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  const window = doodleWindow();
  if (!window.open || window.monthKey !== "2027-01") return;
  const email = `doodle-feb-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const participant = `Feb ${crypto.randomUUID().slice(0, 6)}`;
  await started.pool.query(
    `INSERT INTO doodle_registrations (
       id, participant_name, date_of_birth, age, age_category, residence_country, residence_region, city,
       participation, guardian_name, relationship, email, mobile, competition_month, theme,
       fee_class, currency, amount_minor, razorpay_order_id, razorpay_payment_id, status, participant_key,
       latitude, longitude
     ) VALUES (?, ?, '2018-06-01', 8, 'Junior Artists (5–8)', 'IN', 'Karnataka', 'Bengaluru',
       'Independent', 'Parent', 'Parent', ?, '+91 9876543210', '2027-02', 'For the Love of Travel',
       'indian', 'INR', 500, ?, ?, 'paid', ?, 12.97, 77.59)`,
    [crypto.randomUUID(), participant, email, `order_${email.slice(11, 19)}`, `pay_${email.slice(11, 19)}`, `${participant.toLowerCase()}|2018-06-01`],
  );
  await withSmtp(async (sent) => {
    assert.equal((await postSubscription("/api/doodle-email-code", { email }, "10.6.0.1")).status, 200);
    const code = mailedCode(sent[0]);
    const lookup = await postSubscription("/api/doodle-submission-lookup", {
      participantName: participant, email, emailCode: code,
    }, "10.6.0.2");
    assert.equal(lookup.status, 404);
    assert.match(lookup.body.error, /January 2027/);
    assert.match(lookup.body.error, /only during that month/);
    const artwork = new FormData();
    artwork.set("participantName", participant);
    artwork.set("email", email);
    artwork.set("emailCode", code);
    artwork.set("artworkTitle", "River");
    artwork.set("paperSize", "A4");
    artwork.set("materials", "Crayons");
    artwork.set("artwork", new Blob([doodlePng()], { type: "image/png" }), "river.png");
    const submitted = await fetch(`${base}/api/doodle-submissions`, {
      method: "POST",
      headers: { "X-Forwarded-For": "10.6.0.3" },
      body: artwork,
    });
    assert.equal(submitted.status, 404);
    const [rows] = await started.pool.query(
      "SELECT submitted_at FROM doodle_registrations WHERE email = ?",
      [email],
    );
    assert.equal(rows[0].submitted_at, null);
  });
  await started.pool.query("DELETE FROM doodle_registrations WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_email_codes WHERE email = ?", [email]);
});

test("doodle registration needs the emailed code and a paid fee", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  const window = doodleWindow();
  if (!window.registrationOpen) {
    const closed = await postSubscription("/api/doodle-email-code", { email: "closed@example.com" }, "10.2.0.9");
    assert.equal(closed.status, 403);
    return;
  }
  const email = `doodle-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const participant = `Asha ${crypto.randomUUID().slice(0, 6)}`;
  await withSmtp(async (sent) => {
    const missing = await postSubscription("/api/doodle-orders", {
      email, emailCode: "123456", participantName: participant, dateOfBirth: "2018-06-01",
      nationality: "IN", latitude: 12.97, longitude: 77.59,
    }, "10.2.0.1");
    assert.equal(missing.status, 403);

    assert.equal((await postSubscription("/api/doodle-email-code", { email }, "10.2.0.1")).status, 200);
    const code = mailedCode(sent[0]);
    assert.match(sent[0], /doodleBhook email code/);
    const wrong = await postSubscription("/api/doodle-orders", {
      email, emailCode: "123456" === code ? "000000" : "123456", participantName: participant,
      dateOfBirth: "2018-06-01", nationality: "IN", latitude: 12.97, longitude: 77.59,
    }, "10.2.0.1");
    assert.equal(wrong.status, 403);

    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => (String(url).startsWith("https://api.razorpay.com/")
      ? new Response(JSON.stringify({ id: `order_${email.slice(7, 15)}`, amount: 500 }))
      : realFetch(url, options));
    let order;
    try {
      await withRazorpayKeys(async () => {
        order = await postSubscription("/api/doodle-orders", {
          email, emailCode: code, participantName: participant, dateOfBirth: "2018-06-01",
          nationality: "IN", latitude: 12.97, longitude: 77.59,
        }, "10.2.0.1");
      });
    } finally {
      globalThis.fetch = realFetch;
    }
    assert.equal(order.status, 201);
    assert.equal(order.body.currency, "INR");
    assert.equal(order.body.amountMinor, 500);

    const registration = {
      email, participantName: participant, dateOfBirth: "2018-06-01", nationality: "IN",
      residenceCountry: "IN", residenceRegion: "Karnataka", city: "Bengaluru",
      participation: "Independent", guardianName: "Parent", relationship: "Parent",
      mobile: "+91 9876543210", guardianConfirm: "yes", latitude: 12.97, longitude: 77.59,
    };
    assert.equal((await postSubscription("/api/doodle-registrations", registration, "10.2.0.2")).status, 400);

    await withRazorpayKeys(async () => {
      const paymentId = `pay_${email.slice(7, 15)}`;
      const saved = await postSubscription("/api/doodle-registrations", {
        ...registration,
        feeId: order.body.feeId,
        razorpayOrderId: order.body.orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: doodleSignature(order.body.orderId, paymentId),
      }, "10.2.0.2");
      assert.equal(saved.status, 201);
      const again = await postSubscription("/api/doodle-orders", {
        email, emailCode: code, participantName: participant, dateOfBirth: "2018-06-01",
        nationality: "IN", latitude: 12.97, longitude: 77.59,
      }, "10.2.0.3");
      assert.equal(again.status, 409);

      if (!window.open) {
        const closed = await postSubscription("/api/doodle-submission-lookup", {
          participantName: participant, email, emailCode: code,
        }, "10.2.0.4");
        assert.equal(closed.status, 403);
        return;
      }
      const noCode = await postSubscription("/api/doodle-submission-lookup", {
        participantName: participant, email,
      }, "10.2.0.4");
      assert.equal(noCode.status, 403);
      const missing = await postSubscription("/api/doodle-submission-lookup", {
        participantName: participant, email: `other-${email}`, emailCode: code,
      }, "10.2.0.4");
      assert.equal(missing.status, 403);
      const found = await postSubscription("/api/doodle-submission-lookup", {
        participantName: participant, email, emailCode: code,
      }, "10.2.0.4");
      assert.equal(found.status, 200);

      const artwork = new FormData();
      artwork.set("participantName", participant);
      artwork.set("email", email);
      artwork.set("emailCode", code);
      artwork.set("artworkTitle", "River");
      artwork.set("paperSize", "A4");
      artwork.set("materials", "Crayons");
      artwork.set("artwork", new Blob([doodlePng()], { type: "image/png" }), "river.png");
      const submitted = await fetch(`${base}/api/doodle-submissions`, {
        method: "POST",
        headers: { "X-Forwarded-For": "10.2.0.5" },
        body: artwork,
      });
      assert.equal(submitted.status, 201);
      const twice = await postSubscription("/api/doodle-submission-lookup", {
        participantName: participant, email, emailCode: code,
      }, "10.2.0.6");
      assert.equal(twice.status, 409);
    });
  });
  await started.pool.query("DELETE FROM doodle_registrations WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_registration_fees WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_email_codes WHERE email = ?", [email]);
});

test("a repeated doodle payment confirm keeps the paid registration", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  if (!doodleWindow().registrationOpen) return;
  const email = `doodle-race-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const participant = `Race ${crypto.randomUUID().slice(0, 6)}`;
  let refunds = 0;
  await withSmtp(async (sent) => {
    assert.equal((await postSubscription("/api/doodle-email-code", { email }, "10.3.0.1")).status, 200);
    const code = mailedCode(sent[0]);
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => {
      const href = String(url);
      if (href.startsWith("https://api.razorpay.com/v1/orders")) {
        return new Response(JSON.stringify({ id: `order_${email.slice(12, 20)}`, amount: 500 }));
      }
      if (href.startsWith("https://api.razorpay.com/v1/payments/")) {
        refunds += 1;
        return new Response(JSON.stringify({ id: "rfnd_should_not_run" }));
      }
      return realFetch(url, options);
    };
    try {
      await withRazorpayKeys(async () => {
        const order = await postSubscription("/api/doodle-orders", {
          email, emailCode: code, participantName: participant, dateOfBirth: "2018-06-01",
          nationality: "IN", latitude: 12.97, longitude: 77.59,
        }, "10.3.0.1");
        assert.equal(order.status, 201);
        const paymentId = `pay_${email.slice(12, 20)}`;
        const registration = {
          email, participantName: participant, dateOfBirth: "2018-06-01", nationality: "IN",
          residenceCountry: "IN", residenceRegion: "Karnataka", city: "Bengaluru",
          participation: "Independent", guardianName: "Parent", relationship: "Parent",
          mobile: "+91 9876543210", guardianConfirm: "yes", latitude: 12.97, longitude: 77.59,
          feeId: order.body.feeId,
          razorpayOrderId: order.body.orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: doodleSignature(order.body.orderId, paymentId),
        };
        const [first, second] = await Promise.all([
          postSubscription("/api/doodle-registrations", registration, "10.3.0.2"),
          postSubscription("/api/doodle-registrations", registration, "10.3.0.3"),
        ]);
        const statuses = [first.status, second.status].sort();
        assert.deepEqual(statuses, [200, 201]);
        const saved = first.status === 201 ? first : second;
        const replay = first.status === 200 ? first : second;
        assert.equal(replay.body.alreadySaved, true);
        assert.equal(replay.body.id, saved.body.id);
        const [rows] = await started.pool.query(
          "SELECT id, status FROM doodle_registrations WHERE email = ?",
          [email],
        );
        assert.equal(rows.length, 1);
        assert.equal(rows[0].status, "paid");
        const [fees] = await started.pool.query(
          "SELECT status, razorpay_refund_id FROM doodle_registration_fees WHERE id = ?",
          [order.body.feeId],
        );
        assert.deepEqual(fees[0], { status: "used", razorpay_refund_id: null });
        assert.equal(refunds, 0);
      });
    } finally {
      globalThis.fetch = realFetch;
    }
  });
  await started.pool.query("DELETE FROM doodle_registrations WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_registration_fees WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_email_codes WHERE email = ?", [email]);
});

test("a reused doodle payment cannot refund a saved registration", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  if (!doodleWindow().registrationOpen) return;
  const stamp = crypto.randomUUID().slice(0, 8);
  const firstEmail = `doodle-keep-${stamp}@example.com`;
  const secondEmail = `doodle-other-${stamp}@example.com`;
  const firstName = `Keep ${stamp}`;
  const secondName = `Other ${stamp}`;
  let refunds = 0;
  await withSmtp(async (sent) => {
    assert.equal((await postSubscription("/api/doodle-email-code", { email: firstEmail }, "10.4.0.1")).status, 200);
    assert.equal((await postSubscription("/api/doodle-email-code", { email: secondEmail }, "10.4.0.2")).status, 200);
    const firstCode = mailedCode(sent[0]);
    const secondCode = mailedCode(sent[1]);
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => {
      const href = String(url);
      if (href.startsWith("https://api.razorpay.com/v1/orders")) {
        const receipt = JSON.parse(options.body).receipt;
        return new Response(JSON.stringify({ id: `order_${receipt.slice(0, 8)}`, amount: 500 }));
      }
      if (href.startsWith("https://api.razorpay.com/v1/payments/")) {
        refunds += 1;
        return new Response(JSON.stringify({ id: "rfnd_should_not_run" }));
      }
      return realFetch(url, options);
    };
    try {
      await withRazorpayKeys(async () => {
        const orderBody = (email, code, name) => ({
          email, emailCode: code, participantName: name, dateOfBirth: "2018-06-01",
          nationality: "IN", latitude: 12.97, longitude: 77.59,
        });
        const firstOrder = await postSubscription("/api/doodle-orders", orderBody(firstEmail, firstCode, firstName), "10.4.0.1");
        const secondOrder = await postSubscription("/api/doodle-orders", orderBody(secondEmail, secondCode, secondName), "10.4.0.2");
        assert.equal(firstOrder.status, 201);
        assert.equal(secondOrder.status, 201);
        const paymentId = `pay_${stamp}`;
        const form = (email, name) => ({
          email, participantName: name, dateOfBirth: "2018-06-01", nationality: "IN",
          residenceCountry: "IN", residenceRegion: "Karnataka", city: "Bengaluru",
          participation: "Independent", guardianName: "Parent", relationship: "Parent",
          mobile: "+91 9876543210", guardianConfirm: "yes", latitude: 12.97, longitude: 77.59,
        });
        const paid = {
          razorpayOrderId: firstOrder.body.orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: doodleSignature(firstOrder.body.orderId, paymentId),
        };
        const early = await postSubscription("/api/doodle-registrations", { ...form(secondEmail, secondName), feeId: secondOrder.body.feeId, ...paid }, "10.4.0.3");
        assert.equal(early.status, 400);
        assert.equal(early.body.error, "The registration fee did not match this form.");
        assert.equal(refunds, 0);
        const [saved, reused] = await Promise.all([
          postSubscription("/api/doodle-registrations", { ...form(firstEmail, firstName), feeId: firstOrder.body.feeId, ...paid }, "10.4.0.4"),
          postSubscription("/api/doodle-registrations", { ...form(secondEmail, secondName), feeId: secondOrder.body.feeId, ...paid }, "10.4.0.5"),
        ]);
        assert.equal(saved.status, 201);
        assert.ok(reused.status === 400 || reused.status === 200);
        if (reused.status === 200) assert.equal(reused.body.alreadySaved, true);
        else assert.equal(reused.body.error, "The registration fee did not match this form.");
        const replay = await postSubscription("/api/doodle-registrations", { ...form(secondEmail, secondName), feeId: secondOrder.body.feeId, ...paid }, "10.4.0.6");
        assert.equal(replay.status, 200);
        assert.equal(replay.body.alreadySaved, true);
        assert.equal(replay.body.id, saved.body.id);
        const [rows] = await started.pool.query(
          "SELECT email, status FROM doodle_registrations WHERE razorpay_payment_id = ?",
          [paymentId],
        );
        assert.equal(rows.length, 1);
        assert.equal(rows[0].email, firstEmail);
        assert.equal(rows[0].status, "paid");
        const [fees] = await started.pool.query(
          "SELECT id, status, razorpay_refund_id FROM doodle_registration_fees WHERE id IN (?, ?)",
          [firstOrder.body.feeId, secondOrder.body.feeId],
        );
        const byId = Object.fromEntries(fees.map((fee) => [fee.id, fee]));
        assert.equal(byId[firstOrder.body.feeId].status, "used");
        assert.equal(byId[secondOrder.body.feeId].status, "pending");
        assert.equal(byId[secondOrder.body.feeId].razorpay_refund_id, null);
        assert.equal(refunds, 0);
      });
    } finally {
      globalThis.fetch = realFetch;
    }
  });
  await started.pool.query("DELETE FROM doodle_registrations WHERE email IN (?, ?)", [firstEmail, secondEmail]);
  await started.pool.query("DELETE FROM doodle_registration_fees WHERE email IN (?, ?)", [firstEmail, secondEmail]);
  await started.pool.query("DELETE FROM doodle_email_codes WHERE email IN (?, ?)", [firstEmail, secondEmail]);
});

test("many doodle payment confirms finish without waiting on the connection pool", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  if (!doodleWindow().registrationOpen) return;
  const stamp = crypto.randomUUID().slice(0, 8);
  const count = 12;
  const people = Array.from({ length: count }, (_, index) => ({
    email: `doodle-pool-${stamp}-${index}@example.com`,
    participant: `Pool ${stamp} ${index}`,
  }));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    const href = String(url);
    if (href.startsWith("https://api.razorpay.com/v1/orders")) {
      const receipt = JSON.parse(options.body).receipt;
      return new Response(JSON.stringify({ id: `order_${receipt.slice(0, 8)}`, amount: 500 }));
    }
    return realFetch(url, options);
  };
  try {
    await withSmtp(async (sent) => {
      await withRazorpayKeys(async () => {
        const prepared = [];
        for (const [index, person] of people.entries()) {
          const ip = `10.7.0.${index + 1}`;
          assert.equal((await postSubscription("/api/doodle-email-code", { email: person.email }, ip)).status, 200);
          const code = mailedCode(sent[index]);
          const order = await postSubscription("/api/doodle-orders", {
            email: person.email, emailCode: code, participantName: person.participant, dateOfBirth: "2018-06-01",
            nationality: "IN", latitude: 12.97, longitude: 77.59,
          }, ip);
          assert.equal(order.status, 201);
          const paymentId = `pay_${stamp}_${index}`;
          prepared.push({
            ip,
            body: {
              email: person.email, participantName: person.participant, dateOfBirth: "2018-06-01", nationality: "IN",
              residenceCountry: "IN", residenceRegion: "Karnataka", city: "Bengaluru",
              participation: "Independent", guardianName: "Parent", relationship: "Parent",
              mobile: "+91 9876543210", guardianConfirm: "yes", latitude: 12.97, longitude: 77.59,
              feeId: order.body.feeId,
              razorpayOrderId: order.body.orderId,
              razorpayPaymentId: paymentId,
              razorpaySignature: doodleSignature(order.body.orderId, paymentId),
            },
          });
        }
        const results = await Promise.all(prepared.map((item) => postSubscription("/api/doodle-registrations", item.body, item.ip)));
        assert.deepEqual(results.map((result) => result.status), Array(count).fill(201));
      });
    });
  } finally {
    globalThis.fetch = realFetch;
    for (const person of people) {
      await started.pool.query("DELETE FROM doodle_registrations WHERE email = ?", [person.email]);
      await started.pool.query("DELETE FROM doodle_registration_fees WHERE email = ?", [person.email]);
      await started.pool.query("DELETE FROM doodle_email_codes WHERE email = ?", [person.email]);
    }
  }
});

test("a refunded doodle fee can be retried and a failed refund can finish", async () => {
  const { doodleWindow } = await import("../../shared/doodleCompetition.js");
  if (!doodleWindow().registrationOpen) return;
  const email = `doodle-refund-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const participant = `Refund ${crypto.randomUUID().slice(0, 6)}`;
  let refundPosts = 0;
  await withSmtp(async (sent) => {
    assert.equal((await postSubscription("/api/doodle-email-code", { email }, "10.5.0.1")).status, 200);
    const code = mailedCode(sent[0]);
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => {
      const href = String(url);
      if (href.startsWith("https://api.razorpay.com/v1/orders")) {
        return new Response(JSON.stringify({ id: `order_${email.slice(14, 22)}`, amount: 500 }));
      }
      if (href.includes("/refund") && options?.method === "POST") {
        refundPosts += 1;
        if (refundPosts === 1) return new Response("no", { status: 500 });
        return new Response(JSON.stringify({ id: "rfnd_doodle_retry" }));
      }
      if (href.startsWith("https://api.razorpay.com/v1/payments/")) {
        return new Response(JSON.stringify({ refund_status: null }));
      }
      return realFetch(url, options);
    };
    try {
      await withRazorpayKeys(async () => {
        const order = await postSubscription("/api/doodle-orders", {
          email, emailCode: code, participantName: participant, dateOfBirth: "2018-06-01",
          nationality: "IN", latitude: 12.97, longitude: 77.59,
        }, "10.5.0.1");
        assert.equal(order.status, 201);
        const paymentId = `pay_${email.slice(14, 22)}`;
        const mismatch = {
          email, participantName: "Different Child", dateOfBirth: "2018-06-01", nationality: "IN",
          residenceCountry: "IN", residenceRegion: "Karnataka", city: "Bengaluru",
          participation: "Independent", guardianName: "Parent", relationship: "Parent",
          mobile: "+91 9876543210", guardianConfirm: "yes", latitude: 12.97, longitude: 77.59,
          feeId: order.body.feeId,
          razorpayOrderId: order.body.orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: doodleSignature(order.body.orderId, paymentId),
        };
        const failed = await postSubscription("/api/doodle-registrations", mismatch, "10.5.0.2");
        assert.equal(failed.status, 400);
        assert.match(failed.body.error, /will be refunded/);
        const [refunding] = await started.pool.query(
          "SELECT status FROM doodle_registration_fees WHERE id = ?",
          [order.body.feeId],
        );
        assert.equal(refunding[0].status, "refunding");
        const finished = await postSubscription("/api/doodle-registrations", mismatch, "10.5.0.3");
        assert.equal(finished.status, 400);
        assert.match(finished.body.error, /was refunded/);
        const again = await postSubscription("/api/doodle-registrations", mismatch, "10.5.0.4");
        assert.equal(again.status, 400);
        assert.match(again.body.error, /was refunded/);
        const [fees] = await started.pool.query(
          "SELECT status, razorpay_refund_id FROM doodle_registration_fees WHERE id = ?",
          [order.body.feeId],
        );
        assert.deepEqual(fees[0], { status: "refunded", razorpay_refund_id: "rfnd_doodle_retry" });
        assert.equal(refundPosts, 2);
      });
    } finally {
      globalThis.fetch = realFetch;
    }
  });
  await started.pool.query("DELETE FROM doodle_registrations WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_registration_fees WHERE email = ?", [email]);
  await started.pool.query("DELETE FROM doodle_email_codes WHERE email = ?", [email]);
});

test("invalid public payloads are rejected", async () => {
  const response = await fetch(`${base}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email" }),
  });
  assert.equal(response.status, 400);
});
