import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import compression from "compression";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import { ensureAdmin, jwtSecret, loginAdmin, requireAdmin } from "./auth.js";
import { createPool, featureVoteIds, migrate, pulseReadSlugs, query } from "./db.js";
import { sendCeoOfficeNote } from "./ceoMail.js";
import { CREATOR_FEE_INR } from "./creatorFee.js";
import { contentLanguagePair } from "../../shared/contentLanguages.js";
import { attachmentDisposition } from "./attachmentName.js";
import { deleteResume, isCloudResume, openResume, saveResume } from "./resumes.js";
import { joinWaitlist, readLocation } from "./waitlist.js";
import { scheduleSheetSync } from "./sheetSync.js";
import { applyCrawlTemplate } from "./crawlHtml.js";
import {
  createRazorpayOrder,
  refundRazorpayPayment,
  verifyPaymentSignature,
} from "./razorpay.js";
import { refundDuplicate, scheduleDuplicateRefunds } from "./subscriptionRefunds.js";
import { checkEmailCode, sendEmailCode } from "./subscriptionEmailCode.js";
import { readDoodleLookup, readDoodleOrder, readDoodleRegistration, readDoodleSubmission, sendDoodleCodeMail } from "./doodleRegistration.js";
import { doodleWindow } from "../../shared/doodleCompetition.js";
import { DIAL_CODES, offerForCountry, quotePlan } from "../../shared/subscriptionCatalog.js";
import {
  countryFromRequest,
  hashPassword,
  openPassword,
  passwordMatches,
  sealPassword,
  sendSubscriptionMail,
  temporaryPassword,
} from "./subscriptionAccount.js";

const serverRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
dotenv.config({ path: path.join(serverRoot, ".env") });

function requireLocation(body, res) {
  const location = readLocation(body);
  if (!location) {
    res.status(400).json({ error: "Location access is required" });
    return null;
  }
  return location;
}

function duplicatePaymentMessage(refunded) {
  return refunded
    ? "This email already has a subscription. The extra payment was refunded."
    : "This email already has a subscription. The extra payment was recorded and will be refunded.";
}

// The confirmation request can be replayed, so it repeats the password only briefly.
const PASSWORD_REPLAY_COLUMN = "paid_at >= CURRENT_TIMESTAMP(3) - INTERVAL 10 MINUTE AS password_replayable";

function paidSubscriptionResponse(row, paymentId) {
  const password = row.razorpay_payment_id === paymentId && row.password_replayable
    ? openPassword(row.temporary_password_seal)
    : null;
  return {
    ok: true,
    alreadyPaid: true,
    email: row.email,
    ...(password ? { temporaryPassword: password } : {}),
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.tourbhookmobile",
  };
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const APPLICATION_LEVELS = {
  "doomscrolling-social-media-intelligence": [
    "Level 1 - Doomscroller Intern",
    "Level 2 - Social Media Intelligence Intern",
    "Level 3 - Advanced Social Media Intelligence Intern",
  ],
};
const INSTAGRAM_HANDLE = /^@?[A-Za-z0-9._]{1,30}$/;
const CEO_TOPICS = new Set([
  "Product improvement",
  "New feature",
  "Customer support",
  "Something else",
]);
const hits = new Map();

function text(value, max) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function optionalUrl(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "";
  if (trimmed.length > 500) return null;
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

function takeHit(key, max, windowMs) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}

function rateLimit(max, windowMs) {
  return (req, res, next) => {
    if (!takeHit(`${req.ip}:${req.path}`, max, windowMs)) {
      return res
        .status(429)
        .json({ error: "Too many requests. Try again shortly." });
    }
    return next();
  };
}

const loginFailures = new Map();

function recordLoginFailure(keys) {
  const now = Date.now();
  for (const key of keys) {
    const recent = loginFailures.get(key) || [];
    recent.push(now);
    loginFailures.set(key, recent);
  }
}

function adminLoginLimit(maxFailures, windowMs) {
  return (req, res, next) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const keys = [`ip:${req.ip}`];
    if (email) keys.push(`email:${email}`);
    const now = Date.now();
    for (const key of keys) {
      const recent = (loginFailures.get(key) || []).filter(
        (time) => now - time < windowMs,
      );
      loginFailures.set(key, recent);
      if (recent.length >= maxFailures) {
        return res
          .status(429)
          .json({ error: "Too many sign-in attempts. Try again later." });
      }
    }
    const send = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 401) recordLoginFailure(keys);
      return send(body);
    };
    return next();
  };
}

const RESUME_TYPES = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function createApp(pool, uploadDir) {
  const resumeBucket = process.env.RESUME_BUCKET || "";
  fs.mkdirSync(uploadDir, { recursive: true });
  const upload = multer({
    storage: resumeBucket
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: uploadDir,
          filename: (_req, file, callback) => {
            const ext = path.extname(file.originalname).toLowerCase();
            callback(null, `${crypto.randomUUID()}${ext}`);
          },
        }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const allowed = ext === ".pdf" || ext === ".doc" || ext === ".docx";
      callback(
        allowed ? null : new Error("Resume must be a PDF, DOC, or DOCX"),
        allowed,
      );
    },
  });
  const INSIGHT_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".pdf": "application/pdf",
  };
  const insightUpload = multer({
    storage: resumeBucket
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: uploadDir,
          filename: (_req, file, callback) => {
            const ext = path.extname(file.originalname).toLowerCase();
            callback(null, `${crypto.randomUUID()}${ext}`);
          },
        }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const allowed = Object.prototype.hasOwnProperty.call(INSIGHT_TYPES, ext);
      callback(
        allowed ? null : new Error("Insights must be a PNG, JPG, or PDF"),
        allowed,
      );
    },
  });

  const DOODLE_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
  };
  const doodleUpload = multer({
    storage: resumeBucket
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: uploadDir,
          filename: (_req, file, callback) => {
            const ext = path.extname(file.originalname).toLowerCase();
            callback(null, `${crypto.randomUUID()}${ext}`);
          },
        }),
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const allowed = Object.prototype.hasOwnProperty.call(DOODLE_TYPES, ext);
      callback(
        allowed ? null : new Error("Artwork must be a JPG, JPEG, or PNG"),
        allowed,
      );
    },
  });

  const app = express();
  app.set("trust proxy", 1);
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "http://127.0.0.1:5173",
    }),
  );
  app.use(compression({ threshold: 1024 }));
  app.use((_req, res, next) => {
    res.setHeader("Strict-Transport-Security", "max-age=31536000");
    next();
  });
  app.use((req, res, next) => {
    const host = req.hostname;
    if (
      req.get("x-forwarded-proto") === "http" &&
      (host === "www.tourbhook.com" || host === "tourbhook.com")
    ) {
      return res.redirect(301, `https://www.tourbhook.com${req.originalUrl}`);
    }
    return next();
  });
  app.use(express.json({ limit: "100kb" }));

  const publicWrite = rateLimit(8, 10 * 60_000);
  const adminLogin = adminLoginLimit(5, 15 * 60_000);

  app.get("/api/health", async (_req, res, next) => {
    try {
      await query(pool, "SELECT 1");
      res.json({ status: "ok" });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/waitlist", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Enter a valid email address" });
      }
      const joined = await joinWaitlist(
        pool,
        email,
        req.body?.referralCode,
        readLocation(req.body),
      );
      scheduleSheetSync(pool);
      return res.status(joined.status).json(joined.body);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/feature-votes", async (_req, res, next) => {
    try {
      const rows = await query(pool, "SELECT feature_id, votes FROM feature_votes");
      const votes = {};
      for (const row of rows) votes[row.feature_id] = Number(row.votes) || 0;
      res.json({ votes });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/feature-votes/:id", rateLimit(60, 60_000), async (req, res, next) => {
    try {
      const id = String(req.params.id || "");
      if (!Object.hasOwn(featureVoteIds(), id)) {
        return res.status(404).json({ error: "Feature not found" });
      }
      await query(
        pool,
        "UPDATE feature_votes SET votes = votes + 1 WHERE feature_id = ?",
        [id],
      );
      scheduleSheetSync(pool);
      const rows = await query(
        pool,
        "SELECT votes FROM feature_votes WHERE feature_id = ?",
        [id],
      );
      return res.json({ id, votes: Number(rows[0]?.votes) || 0 });
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/pulse-reads", async (_req, res, next) => {
    try {
      const rows = await query(pool, "SELECT slug, read_count FROM pulse_reads");
      const reads = {};
      for (const row of rows) reads[row.slug] = Number(row.read_count) || 0;
      res.json({ reads });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/pulse-reads/:slug", publicWrite, async (req, res, next) => {
    try {
      const slug = String(req.params.slug || "");
      if (!Object.hasOwn(pulseReadSlugs(), slug)) {
        return res.status(404).json({ error: "Story not found" });
      }
      await query(
        pool,
        "UPDATE pulse_reads SET read_count = read_count + 1 WHERE slug = ?",
        [slug],
      );
      scheduleSheetSync(pool);
      const rows = await query(
        pool,
        "SELECT read_count FROM pulse_reads WHERE slug = ?",
        [slug],
      );
      return res.json({ slug, reads: Number(rows[0]?.read_count) || 0 });
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/seed-progress", async (_req, res, next) => {
    try {
      const rows = await query(
        pool,
        `SELECT COALESCE(SUM(amount_inr), 0) AS raised, COUNT(*) AS backers
         FROM seed_pledges WHERE status = 'paid'`,
      );
      res.json({
        raised: Number(rows[0].raised) || 0,
        goal: 10_000_000,
        backers: Number(rows[0].backers) || 0,
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/seed-orders", publicWrite, async (req, res, next) => {
    try {
      const name = text(req.body?.name, 200);
      const email = text(req.body?.email, 320)?.toLowerCase();
      const amount = Number(req.body?.amount);
      const note = String(req.body?.note ?? "").trim();
      if (!name || !email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Name and a valid email are required" });
      }
      if (!Number.isInteger(amount) || amount < 100 || amount > 1_000_000) {
        return res.status(400).json({ error: "Choose an amount from ₹100 to ₹10,00,000" });
      }
      const location = requireLocation(req.body, res);
      if (!location) return;
      if (note.length > 500) {
        return res.status(400).json({ error: "Note must be 500 characters or less" });
      }
      if (req.body?.nonRefundable !== true) {
        return res.status(400).json({ error: "Confirm that this payment is non-refundable" });
      }
      const id = crypto.randomUUID();
      let order;
      try {
        order = await createRazorpayOrder({ amountInr: amount, receipt: id });
      } catch (error) {
        return res.status(error.status || 502).json({ error: error.message });
      }
      await query(
        pool,
        `INSERT INTO seed_pledges
           (id, name, email, amount_inr, subscription_months, note, razorpay_order_id, status, latitude, longitude)
         VALUES (?, ?, ?, ?, 0, ?, ?, 'pending', ?, ?)`,
        [id, name, email, amount, note || null, order.orderId, location.latitude, location.longitude],
      );
      scheduleSheetSync(pool);
      return res.status(201).json({
        ok: true,
        pledgeId: id,
        orderId: order.orderId,
        amountPaise: order.amountPaise,
        currency: "INR",
        keyId: order.keyId,
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/seed-payments/verify", publicWrite, async (req, res, next) => {
    try {
      const pledgeId = text(req.body?.pledgeId, 36);
      const orderId = text(req.body?.razorpayOrderId, 64);
      const paymentId = text(req.body?.razorpayPaymentId, 64);
      const signature = text(req.body?.razorpaySignature, 128);
      if (!pledgeId || !orderId || !paymentId || !signature) {
        return res.status(400).json({ error: "Payment confirmation is incomplete" });
      }
      if (!verifyPaymentSignature(orderId, paymentId, signature)) {
        return res.status(400).json({ error: "Payment could not be verified" });
      }
      const rows = await query(
        pool,
        "SELECT id, amount_inr, razorpay_order_id, status FROM seed_pledges WHERE id = ?",
        [pledgeId],
      );
      const pledge = rows[0];
      if (!pledge || pledge.razorpay_order_id !== orderId) {
        return res.status(404).json({ error: "Pledge was not found" });
      }
      await query(
        pool,
        `UPDATE seed_pledges
         SET status = 'paid', razorpay_payment_id = ?
         WHERE id = ? AND razorpay_order_id = ?`,
        [paymentId, pledgeId, orderId],
      );
      scheduleSheetSync(pool);
      return res.json({ ok: true, amount: pledge.amount_inr });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/contact", publicWrite, async (req, res, next) => {
    try {
      const name = text(req.body?.name, 200);
      const email = text(req.body?.email, 320)?.toLowerCase();
      const message = text(req.body?.message, 5000);
      if (!name || !email || !EMAIL.test(email) || !message) {
        return res.status(400).json({ error: "Name, email, and message are required" });
      }
      const location = requireLocation(req.body, res);
      if (!location) return;
      const id = crypto.randomUUID();
      await query(
        pool,
        `INSERT INTO contact_messages (id, name, email, message, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, name, email, message, location.latitude, location.longitude],
      );
      scheduleSheetSync(pool);
      return res.status(201).json({ ok: true, id });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/ceo-feedback", publicWrite, async (req, res, next) => {
    try {
      const name = String(req.body?.name ?? "").trim();
      const email = text(req.body?.email, 320)?.toLowerCase();
      const topic = String(req.body?.topic ?? "").trim();
      const message = text(req.body?.message, 5000);
      if (name.length > 200) {
        return res.status(400).json({ error: "Name is too long" });
      }
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Enter a valid email address" });
      }
      if (topic && !CEO_TOPICS.has(topic)) {
        return res.status(400).json({ error: "Choose a topic from the list" });
      }
      if (!message) {
        return res.status(400).json({ error: "Write your feedback or suggestion" });
      }
      const location = requireLocation(req.body, res);
      if (!location) return;
      const id = crypto.randomUUID();
      await query(
        pool,
        `INSERT INTO ceo_office_messages (id, name, email, topic, message, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, name || null, email, topic || null, message, location.latitude, location.longitude],
      );
      try {
        await sendCeoOfficeNote({ id, name, email, topic, message });
        await query(
          pool,
          "UPDATE ceo_office_messages SET notified_at = CURRENT_TIMESTAMP(3) WHERE id = ?",
          [id],
        );
      } catch (mailError) {
        console.error("CEO office email was not sent:", mailError.message);
      }
      scheduleSheetSync(pool);
      return res.status(201).json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/account-deletions", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      const name = String(req.body?.name ?? "").trim();
      const phone = String(req.body?.phone ?? "").trim();
      const details = String(req.body?.details ?? "").trim();
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Enter the email address on the account" });
      }
      if (name.length > 200 || phone.length > 40 || details.length > 2000) {
        return res.status(400).json({ error: "One of the fields is too long" });
      }
      await query(
        pool,
        `INSERT INTO account_deletion_requests (id, email, name, phone, details)
         VALUES (?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), email, name || null, phone || null, details || null],
      );
      scheduleSheetSync(pool);
      return res.status(201).json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/partners", publicWrite, async (req, res, next) => {
    try {
      const fullName = text(req.body?.fullName, 200);
      const phone = text(req.body?.phone, 40);
      const experience = text(req.body?.experience, 80);
      const city = text(req.body?.location, 200);
      if (!fullName || !phone || !experience || !city) {
        return res.status(400).json({ error: "All partner fields are required" });
      }
      const place = requireLocation(req.body, res);
      if (!place) return;
      const id = crypto.randomUUID();
      await query(
        pool,
        `INSERT INTO partner_applications (id, full_name, phone, experience, location, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, fullName, phone, experience, city, place.latitude, place.longitude],
      );
      scheduleSheetSync(pool);
      return res.status(201).json({ ok: true, id });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/ideas", publicWrite, async (req, res, next) => {
    try {
      const body = text(req.body?.body, 2000);
      if (!body) {
        return res.status(400).json({ error: "Describe the idea you want us to build" });
      }
      const id = crypto.randomUUID();
      await query(
        pool,
        "INSERT INTO feature_ideas (id, body) VALUES (?, ?)",
        [id, body],
      );
      scheduleSheetSync(pool);
      return res.status(201).json({ ok: true, id });
    } catch (error) {
      return next(error);
    }
  });

  app.post(
    "/api/applications",
    publicWrite,
    upload.single("resume"),
    async (req, res, next) => {
      try {
        const roleId = text(req.body?.roleId, 80);
        const roleTitle = text(req.body?.roleTitle, 200);
        const fullName = text(req.body?.fullName, 200);
        const email = text(req.body?.email, 320)?.toLowerCase();
        const phone = String(req.body?.phone ?? "").trim();
        const experience = text(req.body?.experience, 80);
        const whyJoin = text(req.body?.whyJoin, 5000);
        const linkedinUrl = optionalUrl(req.body?.linkedinUrl);
        const githubUrl = optionalUrl(req.body?.githubUrl);
        const level = text(req.body?.level, 120) || "";
        const requiredLevels = Object.hasOwn(APPLICATION_LEVELS, roleId)
          ? APPLICATION_LEVELS[roleId]
          : null;
        if (
          !roleId ||
          !roleTitle ||
          !fullName ||
          !email ||
          !EMAIL.test(email) ||
          !experience ||
          !whyJoin ||
          linkedinUrl === null ||
          githubUrl === null ||
          phone.length > 40 ||
          !req.file
        ) {
          if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
          return res.status(400).json({
            error: "Name, email, experience, resume, and a short note are required",
          });
        }
        if (requiredLevels && !requiredLevels.includes(level)) {
          if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
          return res.status(400).json({
            error: "Choose the level you are applying for",
          });
        }
        const place = requireLocation(req.body, res);
        if (!place) {
          if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
          return;
        }
        const id = crypto.randomUUID();
        const ext = path.extname(req.file.originalname).toLowerCase();
        const storedName = resumeBucket
          ? `resumes/${crypto.randomUUID()}${ext}`
          : req.file.filename;
        if (resumeBucket) {
          await saveResume(
            resumeBucket,
            storedName,
            req.file.buffer,
            RESUME_TYPES[ext] || "application/octet-stream",
          );
        }
        try {
          await query(
            pool,
            `INSERT INTO job_applications (
               id, role_id, role_title, level, full_name, email, phone, linkedin_url,
               experience, github_url, why_join, resume_filename, resume_stored_name,
               latitude, longitude
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              id,
              roleId,
              roleTitle,
              requiredLevels ? level : null,
              fullName,
              email,
              phone,
              linkedinUrl,
              experience,
              githubUrl,
              whyJoin,
              path.basename(req.file.originalname),
              storedName,
              place.latitude,
              place.longitude,
            ],
          );
          scheduleSheetSync(pool);
        } catch (error) {
          if (resumeBucket) await deleteResume(resumeBucket, storedName);
          throw error;
        }
        return res.status(201).json({ ok: true, id });
      } catch (error) {
        if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
        return next(error);
      }
    },
  );

  app.post("/api/creator-fee-orders", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "A valid email is required" });
      }
      const location = requireLocation(req.body, res);
      if (!location) return;
      const id = crypto.randomUUID();
      let order;
      try {
        order = await createRazorpayOrder({ amountInr: CREATOR_FEE_INR, receipt: id });
      } catch (error) {
        return res.status(error.status || 502).json({ error: error.message });
      }
      await query(
        pool,
        `INSERT INTO creator_registration_fees
           (id, email, amount_inr, razorpay_order_id, status, latitude, longitude)
         VALUES (?, ?, ?, ?, 'pending', ?, ?)`,
        [id, email, CREATOR_FEE_INR, order.orderId, location.latitude, location.longitude],
      );
      return res.status(201).json({
        ok: true,
        feeId: id,
        orderId: order.orderId,
        amountPaise: order.amountPaise,
        currency: "INR",
        keyId: order.keyId,
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post(
    "/api/creator-applications",
    publicWrite,
    insightUpload.single("instagramInsights"),
    async (req, res, next) => {
      const removeUpload = async () => {
        if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
      };
      try {
        const fullName = text(req.body?.name, 200);
        const email = text(req.body?.email, 320)?.toLowerCase();
        const instagramHandle = text(req.body?.instagramHandle, 31);
        const languages = contentLanguagePair(req.body?.contentLanguage, req.body?.contentLanguage2);
        const sampleReelUrl = optionalUrl(req.body?.sampleReelUrl);
        if (
          !fullName ||
          !email ||
          !EMAIL.test(email) ||
          !instagramHandle ||
          !INSTAGRAM_HANDLE.test(instagramHandle) ||
          !languages ||
          !sampleReelUrl ||
          !req.file
        ) {
          await removeUpload();
          return res.status(400).json({
            error: languages
              ? "Name, email, Instagram handle, reel link, and Insights file are required"
              : "Choose two different languages from the list",
          });
        }
        const place = requireLocation(req.body, res);
        if (!place) {
          await removeUpload();
          return;
        }
        const feeId = text(req.body?.feeId, 36);
        const orderId = text(req.body?.razorpayOrderId, 64);
        const paymentId = text(req.body?.razorpayPaymentId, 64);
        const signature = text(req.body?.razorpaySignature, 128);
        if (!feeId || !orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
          await removeUpload();
          return res.status(400).json({ error: "The ₹11 registration fee is required" });
        }
        const id = crypto.randomUUID();
        const ext = path.extname(req.file.originalname).toLowerCase();
        const storedName = resumeBucket
          ? `insights/${crypto.randomUUID()}${ext}`
          : req.file.filename;
        if (resumeBucket) {
          await saveResume(
            resumeBucket,
            storedName,
            req.file.buffer,
            INSIGHT_TYPES[ext] || "application/octet-stream",
          );
        }
        const connection = await pool.getConnection();
        try {
          await connection.beginTransaction();
          const [fees] = await connection.query(
            `SELECT id, email, amount_inr, razorpay_order_id, status
             FROM creator_registration_fees WHERE id = ? FOR UPDATE`,
            [feeId],
          );
          const fee = fees[0];
          if (
            !fee ||
            fee.status !== "pending" ||
            fee.email !== email ||
            fee.razorpay_order_id !== orderId ||
            Number(fee.amount_inr) !== CREATOR_FEE_INR
          ) {
            await connection.rollback();
            await removeUpload();
            if (resumeBucket) await deleteResume(resumeBucket, storedName);
            return res.status(400).json({ error: "The ₹11 registration fee is required" });
          }
          await connection.query(
            `INSERT INTO creator_applications (
               id, full_name, email, instagram_handle, content_language,
               content_language_2, sample_reel_url, insights_filename,
               insights_stored_name, registration_fee_inr, razorpay_order_id,
               razorpay_payment_id, latitude, longitude
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              id,
              fullName,
              email,
              instagramHandle,
              languages.primary,
              languages.alternate,
              sampleReelUrl,
              path.basename(req.file.originalname).replace(/[\r\n"]/g, ""),
              storedName,
              CREATOR_FEE_INR,
              orderId,
              paymentId,
              place.latitude,
              place.longitude,
            ],
          );
          await connection.query(
            `UPDATE creator_registration_fees
             SET status = 'used', razorpay_payment_id = ?
             WHERE id = ? AND status = 'pending'`,
            [paymentId, feeId],
          );
          await connection.commit();
          scheduleSheetSync(pool);
        } catch (error) {
          await connection.rollback().catch(() => {});
          if (resumeBucket) await deleteResume(resumeBucket, storedName);
          throw error;
        } finally {
          connection.release();
        }
        return res.status(201).json({ ok: true, id });
      } catch (error) {
        await removeUpload();
        return next(error);
      }
    },
  );

  app.get("/api/subscription-offer", async (req, res, next) => {
    try {
      const requested = text(req.query?.country, 8);
      const mayLookUp = () => takeHit(`${req.ip}:country-lookup`, 20, 10 * 60_000);
      const detected = requested || (await countryFromRequest(req, mayLookUp)) || "IN";
      res.json({
        ...offerForCountry(detected),
        detectedCountry: requested ? null : detected,
        dialCodes: DIAL_CODES,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/doodle-window", (_req, res) => {
    const window = doodleWindow();
    res.json({
      open: window.open,
      registrationOpen: window.registrationOpen,
      competitionMonth: window.competitionMonth,
      theme: window.theme,
    });
  });

  app.post("/api/doodle-email-code", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Enter a valid email" });
      }
      if (!doodleWindow().registrationOpen) {
        return res.status(403).json({ error: "doodleBhook registration and payment are open from the 1st to the 20th of each month." });
      }
      const result = await sendEmailCode(pool, email, {
        table: "doodle_email_codes",
        sendMail: sendDoodleCodeMail,
      });
      if (result === "unavailable") {
        return res.status(503).json({ error: "We cannot email a code right now, so registration is paused. Please try again later." });
      }
      if (result === "wait") {
        return res.status(429).json({ error: "A code was sent to this email recently. Wait a minute, or an hour if you have asked several times." });
      }
      if (result === "failed") {
        return res.status(502).json({ error: "The code could not be sent. Check the email address and try again." });
      }
      return res.json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/doodle-orders", publicWrite, async (req, res, next) => {
    try {
      const entry = readDoodleOrder(req.body);
      if (entry.error) return res.status(400).json({ error: entry.error });
      const location = requireLocation(req.body, res);
      if (!location) return;
      const emailCode = String(req.body?.emailCode ?? "").trim();
      if (!/^[0-9]{6}$/.test(emailCode) || !(await checkEmailCode(pool, entry.email, emailCode, { table: "doodle_email_codes" }))) {
        return res.status(403).json({ error: "The email code is wrong or has expired. Request a new code." });
      }
      const existing = await query(
        pool,
        "SELECT id FROM doodle_registrations WHERE competition_month = ? AND participant_key = ? AND status = 'paid' LIMIT 1",
        [entry.window.monthKey, entry.participantKey],
      );
      if (existing[0]) {
        return res.status(409).json({ error: "This participant is already registered for this month. Open the submission portal to send the artwork." });
      }
      const id = crypto.randomUUID();
      let order;
      try {
        order = await createRazorpayOrder({
          amountMinor: entry.fee.amountMinor,
          currency: entry.fee.currency,
          receipt: id,
        });
      } catch (error) {
        return res.status(error.status || 502).json({ error: error.message });
      }
      await query(
        pool,
        `INSERT INTO doodle_registration_fees
           (id, email, participant_key, competition_month, fee_class, currency, amount_minor,
            razorpay_order_id, status, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [
          id, entry.email, entry.participantKey, entry.window.monthKey, entry.fee.feeClass,
          entry.fee.currency, entry.fee.amountMinor, order.orderId, location.latitude, location.longitude,
        ],
      );
      return res.status(201).json({
        ok: true,
        feeId: id,
        orderId: order.orderId,
        amountMinor: order.amountPaise,
        currency: entry.fee.currency,
        keyId: order.keyId,
        label: entry.fee.label,
      });
    } catch (error) {
      return next(error);
    }
  });

  async function withDoodlePaymentLock(paymentId, work) {
    // Keep the named lock on the same connection that confirms the payment.
    // Holding one pooled connection and then waiting for another can exhaust the pool.
    const connection = await pool.getConnection();
    const lockName = crypto.createHash("sha256").update(`doodle-pay:${paymentId}`).digest("hex");
    try {
      const [rows] = await connection.query("SELECT GET_LOCK(?, 15) AS locked", [lockName]);
      if (Number(rows[0]?.locked) !== 1) {
        const error = new Error("The registration fee could not be confirmed. Try again.");
        error.status = 503;
        throw error;
      }
      try {
        return await work(connection);
      } finally {
        await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
      }
    } finally {
      connection.release();
    }
  }

  async function refundUnusedDoodleFee(connection, feeId, paymentId, orderId) {
    let shouldRefund = false;
    try {
      await connection.beginTransaction();
      // Lock the fee first, matching registration confirm, so a second confirm waits
      // until the first one has either saved the payment or released the fee.
      const [fees] = await connection.query(
        "SELECT status, razorpay_payment_id, razorpay_order_id FROM doodle_registration_fees WHERE id = ? FOR UPDATE",
        [feeId],
      );
      const fee = fees[0];
      const [saved] = await connection.query(
        "SELECT id FROM doodle_registrations WHERE razorpay_payment_id = ? LIMIT 1 FOR UPDATE",
        [paymentId],
      );
      if (saved[0]) {
        await connection.commit();
        return { savedId: saved[0].id };
      }
      // A signed payment belongs to one order. Naming a different fee must not refund it.
      if (!fee || fee.razorpay_order_id !== orderId) {
        await connection.commit();
        return { refunded: false, foreignPayment: true };
      }
      if (fee.status === "used" && fee.razorpay_payment_id === paymentId) {
        await connection.commit();
        return { refunded: false };
      }
      if (fee.status === "refunded" && fee.razorpay_payment_id === paymentId) {
        await connection.commit();
        return { refunded: true };
      }
      if (fee.status === "refunding" && fee.razorpay_payment_id === paymentId) {
        shouldRefund = true;
      } else if (fee.status === "pending") {
        await connection.query(
          "UPDATE doodle_registration_fees SET status = 'refunding', razorpay_payment_id = ? WHERE id = ? AND status = 'pending'",
          [paymentId, feeId],
        );
        shouldRefund = true;
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    if (!shouldRefund) return { refunded: false };
    const refund = await refundRazorpayPayment(paymentId, "doodleBhook registration could not be saved");
    if (!refund?.refundId) return { refunded: false };
    await connection.query(
      `UPDATE doodle_registration_fees
       SET status = 'refunded', razorpay_refund_id = ?
       WHERE id = ? AND status = 'refunding' AND razorpay_payment_id = ?`,
      [refund.refundId, feeId, paymentId],
    );
    return { refunded: true };
  }

  async function requireDoodleEmailCode(email, code, res) {
    if (!/^[0-9]{6}$/.test(code) || !(await checkEmailCode(pool, email, code, { table: "doodle_email_codes" }))) {
      res.status(403).json({ error: "The email code is wrong or has expired. Request a new code." });
      return false;
    }
    return true;
  }

  app.post("/api/doodle-registrations", publicWrite, async (req, res, next) => {
    try {
      const entry = readDoodleRegistration(req.body);
      if (entry.error) return res.status(400).json({ error: entry.error });
      const place = requireLocation(req.body, res);
      if (!place) return;
      const feeId = text(req.body?.feeId, 36);
      if (!entry.window.registrationOpen) {
        const pending = feeId
          ? await query(pool, "SELECT id FROM doodle_registration_fees WHERE id = ? AND status IN ('pending', 'used', 'refunding', 'refunded') LIMIT 1", [feeId])
          : [];
        if (!pending[0]) {
          return res.status(403).json({ error: "doodleBhook registration and payment are open from the 1st to the 20th of each month." });
        }
      }
      const orderId = text(req.body?.razorpayOrderId, 64);
      const paymentId = text(req.body?.razorpayPaymentId, 64);
      const signature = text(req.body?.razorpaySignature, 128);
      if (!feeId || !orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
        return res.status(400).json({ error: "The registration fee is required" });
      }
      return await withDoodlePaymentLock(paymentId, async (connection) => {
        const [paidAlready] = await connection.query(
          "SELECT id FROM doodle_registrations WHERE razorpay_payment_id = ? LIMIT 1",
          [paymentId],
        );
        if (paidAlready[0]) return res.json({ ok: true, id: paidAlready[0].id, alreadySaved: true });
        const id = crypto.randomUUID();
        try {
          await connection.beginTransaction();
          const [fees] = await connection.query(
            `SELECT id, email, participant_key, competition_month, fee_class, currency, amount_minor,
                    razorpay_order_id, status
             FROM doodle_registration_fees WHERE id = ? FOR UPDATE`,
            [feeId],
          );
          const fee = fees[0];
          if (
            !fee ||
            fee.status !== "pending" ||
            fee.email !== entry.email ||
            fee.participant_key !== entry.participantKey ||
            fee.competition_month !== entry.window.monthKey ||
            fee.fee_class !== entry.fee.feeClass ||
            fee.currency !== entry.fee.currency ||
            Number(fee.amount_minor) !== entry.fee.amountMinor ||
            fee.razorpay_order_id !== orderId
          ) {
            await connection.rollback();
            const outcome = await refundUnusedDoodleFee(connection, feeId, paymentId, orderId);
            if (outcome.savedId) return res.json({ ok: true, id: outcome.savedId, alreadySaved: true });
            if (outcome.foreignPayment) {
              return res.status(400).json({ error: "The registration fee did not match this form." });
            }
            return res.status(400).json({
              error: outcome.refunded
                ? "The registration fee did not match this form. The payment was refunded."
                : "The registration fee did not match this form. The payment will be refunded.",
            });
          }
          await connection.query(
            `INSERT INTO doodle_registrations (
               id, participant_name, date_of_birth, age, age_category, gender, nationality,
               residence_country, residence_region, city, postal_code, school_name, grade,
               school_city, school_board, art_academy, art_teacher, participation, guardian_name,
               relationship, email, mobile, whatsapp, language, competition_month, theme,
               fee_class, currency, amount_minor, razorpay_order_id, razorpay_payment_id,
               status, participant_key, latitude, longitude
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?)`,
            [
              id, entry.participantName, entry.dateOfBirth, entry.age, entry.ageCategory, entry.gender,
              entry.nationality, entry.residenceCountry, entry.residenceRegion, entry.city, entry.postalCode,
              entry.schoolName, entry.grade, entry.schoolCity, entry.schoolBoard, entry.artAcademy,
              entry.artTeacher, entry.participation, entry.guardianName, entry.relationship, entry.email,
              entry.mobile, entry.whatsapp, entry.language, entry.window.monthKey, entry.window.theme,
              entry.fee.feeClass, entry.fee.currency, entry.fee.amountMinor,
              orderId, paymentId, entry.participantKey, place.latitude, place.longitude,
            ],
          );
          await connection.query(
            `UPDATE doodle_registration_fees
             SET status = 'used', razorpay_payment_id = ?
             WHERE id = ? AND status = 'pending'`,
            [paymentId, feeId],
          );
          await connection.commit();
        } catch (error) {
          await connection.rollback();
          if (error?.code === "ER_DUP_ENTRY") {
            const outcome = await refundUnusedDoodleFee(connection, feeId, paymentId, orderId);
            if (outcome.savedId) return res.json({ ok: true, id: outcome.savedId, alreadySaved: true });
            if (outcome.foreignPayment) {
              return res.status(409).json({ error: "This participant is already registered for this month." });
            }
            return res.status(409).json({
              error: outcome.refunded
                ? "This participant is already registered for this month. The extra payment was refunded."
                : "This participant is already registered for this month. The extra payment will be refunded.",
            });
          }
          throw error;
        }
        return res.status(201).json({ ok: true, id });
      });
    } catch (error) {
      return next(error);
    }
  });

  async function findPaidRegistration(participantName, email, monthKey, dateOfBirth) {
    return query(
      pool,
      `SELECT id, participant_name, email, competition_month, theme, submitted_at
       FROM doodle_registrations
       WHERE competition_month = ? AND status = 'paid' AND email = ?
         AND LOWER(participant_name) = LOWER(?)
         AND (? IS NULL OR date_of_birth = ?)`,
      [monthKey, email, participantName, dateOfBirth, dateOfBirth],
    );
  }

  function registrationMatchError(rows, dateOfBirth) {
    if (rows.length > 1 && !dateOfBirth) {
      return "More than one registration matches that name and email. Enter the participant date of birth.";
    }
    if (rows.length > 1) return "More than one registration matches that name, email, and date of birth.";
    return `No paid registration matches that participant name and email for ${doodleWindow().competitionMonth}. Artwork for each month is submitted only during that month.`;
  }

  app.post("/api/doodle-submission-lookup", publicWrite, async (req, res, next) => {
    try {
      const lookup = readDoodleLookup(req.body);
      if (lookup.error) return res.status(400).json({ error: lookup.error });
      if (!lookup.window.open) {
        return res.status(403).json({ error: `${lookup.window.competitionMonth} artwork can be submitted only from the 1st to the 20th of that month.` });
      }
      if (!(await requireDoodleEmailCode(lookup.email, String(req.body?.emailCode ?? "").trim(), res))) return;
      const rows = await findPaidRegistration(lookup.participantName, lookup.email, lookup.window.monthKey, lookup.dateOfBirth);
      if (rows.length !== 1) {
        return res.status(rows.length ? 409 : 404).json({ error: registrationMatchError(rows, lookup.dateOfBirth) });
      }
      if (rows[0].submitted_at) {
        return res.status(409).json({ error: "Artwork for this registration has already been submitted." });
      }
      return res.json({
        ok: true,
        participantName: rows[0].participant_name,
        competitionMonth: lookup.window.competitionMonth,
        theme: lookup.window.theme,
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post(
    "/api/doodle-submissions",
    publicWrite,
    doodleUpload.fields([{ name: "artwork", maxCount: 1 }, { name: "progress", maxCount: 1 }]),
    async (req, res, next) => {
      const files = [...(req.files?.artwork || []), ...(req.files?.progress || [])];
      const removeUploads = async () => {
        await Promise.all(files.map((file) => (file.path ? fs.promises.unlink(file.path).catch(() => {}) : null)));
      };
      try {
        const entry = readDoodleSubmission(req.body);
        const artwork = req.files?.artwork?.[0];
        if (entry.error || !artwork) {
          await removeUploads();
          return res.status(entry.error?.includes("1st to the 20th") ? 403 : 400).json({
            error: entry.error || "Upload the artwork image",
          });
        }
        if (!(await requireDoodleEmailCode(entry.email, String(req.body?.emailCode ?? "").trim(), res))) {
          await removeUploads();
          return;
        }
        const rows = await findPaidRegistration(entry.participantName, entry.email, entry.window.monthKey, entry.dateOfBirth);
        if (rows.length !== 1) {
          await removeUploads();
          return res.status(rows.length ? 409 : 404).json({ error: registrationMatchError(rows, entry.dateOfBirth) });
        }
        if (rows[0].submitted_at) {
          await removeUploads();
          return res.status(409).json({ error: "Artwork for this registration has already been submitted." });
        }
        const progress = req.files?.progress?.[0];
        const cloudNames = [];
        const saveImage = async (file) => {
          const ext = path.extname(file.originalname).toLowerCase();
          const storedName = resumeBucket ? `doodle/${crypto.randomUUID()}${ext}` : file.filename;
          if (resumeBucket) {
            await saveResume(resumeBucket, storedName, file.buffer, DOODLE_TYPES[ext]);
            cloudNames.push(storedName);
          }
          return {
            filename: path.basename(file.originalname).replace(/[\r\n"]/g, ""),
            storedName,
          };
        };
        const removeCloud = async () => {
          if (!resumeBucket) return;
          await Promise.all(cloudNames.map((name) => deleteResume(resumeBucket, name)));
        };
        try {
          const artworkFile = await saveImage(artwork);
          const progressFile = progress ? await saveImage(progress) : null;
          const updated = await query(
            pool,
            `UPDATE doodle_registrations
             SET artwork_title = ?, paper_size = ?, inspiration = ?, story = ?, completed_on = ?,
                 materials = ?, artwork_filename = ?, artwork_stored_name = ?,
                 progress_filename = ?, progress_stored_name = ?, submitted_at = CURRENT_TIMESTAMP(3)
             WHERE id = ? AND submitted_at IS NULL`,
            [
              entry.artworkTitle, entry.paperSize, entry.inspiration, entry.story, entry.completedOn,
              entry.materials, artworkFile.filename, artworkFile.storedName,
              progressFile?.filename || null, progressFile?.storedName || null, rows[0].id,
            ],
          );
          if (!updated.affectedRows) {
            await removeUploads();
            await removeCloud();
            return res.status(409).json({ error: "Artwork for this registration has already been submitted." });
          }
          return res.status(201).json({ ok: true, id: rows[0].id });
        } catch (error) {
          await removeCloud();
          throw error;
        }
      } catch (error) {
        await removeUploads();
        return next(error);
      }
    },
  );

  app.post("/api/subscription-email-code", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      if (!email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Enter a valid email" });
      }
      const result = await sendEmailCode(pool, email);
      if (result === "unavailable") {
        return res.status(503).json({ error: "We cannot email a code right now, so payments are paused. Please try again later." });
      }
      if (result === "wait") {
        return res.status(429).json({ error: "A code was sent to this email recently. Wait a minute, or an hour if you have asked several times." });
      }
      if (result === "failed") {
        return res.status(502).json({ error: "The code could not be sent. Check the email address and try again." });
      }
      return res.json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/subscription-orders", publicWrite, async (req, res, next) => {
    try {
      const name = text(req.body?.name, 200);
      const email = text(req.body?.email, 320)?.toLowerCase();
      const phoneRaw = String(req.body?.phone ?? "").trim();
      const phone = phoneRaw.replace(/\D+/g, "");
      const dialCode = text(req.body?.dialCode, 8);
      const plan = text(req.body?.plan, 20);
      const country = text(req.body?.country, 8);
      if (!name || !email || !EMAIL.test(email)) {
        return res.status(400).json({ error: "Name and a valid email are required" });
      }
      if (!phoneRaw || phoneRaw.length > 40 || !/^[0-9]{6,15}$/.test(phone) || !dialCode || !/^\+[0-9]{1,4}$/.test(dialCode)) {
        return res.status(400).json({ error: "Phone number and country code are required" });
      }
      const quote = quotePlan(country, plan);
      if (!quote) {
        return res.status(400).json({ error: "Choose monthly, annual, or lifetime" });
      }
      const location = requireLocation(req.body, res);
      if (!location) return;
      const emailCode = String(req.body?.emailCode ?? "").trim();
      if (!/^[0-9]{6}$/.test(emailCode) || !(await checkEmailCode(pool, email, emailCode))) {
        return res.status(403).json({ error: "The email code is wrong or has expired. Request a new code." });
      }
      const existing = await query(
        pool,
        "SELECT id FROM website_subscriptions WHERE email = ? AND status = 'paid' LIMIT 1",
        [email],
      );
      if (existing[0]) {
        return res.status(409).json({ error: "This email already has a subscription. Sign in and change the password if needed." });
      }
      const id = crypto.randomUUID();
      let order;
      try {
        order = await createRazorpayOrder({
          amountMinor: quote.totalMinor,
          currency: quote.currency,
          receipt: id,
        });
      } catch (error) {
        return res.status(error.status || 502).json({ error: error.message });
      }
      await query(
        pool,
        `INSERT INTO website_subscriptions
           (id, name, email, phone, dial_code, country, plan, currency,
            base_minor, gst_minor, platform_minor, total_minor,
            razorpay_order_id, status, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [
          id, name, email, phone, dialCode, quote.country, quote.plan, quote.currency,
          quote.baseMinor, quote.gstMinor, quote.platformMinor, quote.totalMinor,
          order.orderId, location.latitude, location.longitude,
        ],
      );
      return res.status(201).json({
        ok: true,
        subscriptionId: id,
        orderId: order.orderId,
        amountMinor: order.amountPaise,
        currency: quote.currency,
        keyId: order.keyId,
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/subscription-payments/verify", publicWrite, async (req, res, next) => {
    try {
      const subscriptionId = text(req.body?.subscriptionId, 36);
      const orderId = text(req.body?.razorpayOrderId, 64);
      const paymentId = text(req.body?.razorpayPaymentId, 64);
      const signature = text(req.body?.razorpaySignature, 128);
      if (!subscriptionId || !orderId || !paymentId || !signature) {
        return res.status(400).json({ error: "Payment confirmation is incomplete" });
      }
      if (!verifyPaymentSignature(orderId, paymentId, signature)) {
        return res.status(400).json({ error: "Payment could not be verified" });
      }
      const rows = await query(
        pool,
        `SELECT id, name, email, plan, razorpay_order_id, razorpay_payment_id, status, temporary_password_seal,
           ${PASSWORD_REPLAY_COLUMN}
         FROM website_subscriptions WHERE id = ?`,
        [subscriptionId],
      );
      const row = rows[0];
      if (!row || row.razorpay_order_id !== orderId) {
        return res.status(404).json({ error: "Subscription was not found" });
      }
      if (row.status === "paid") {
        return res.json(paidSubscriptionResponse(row, paymentId));
      }
      if (row.status !== "pending") {
        const refunded = row.status === "refunded"
          || (row.status === "duplicate" && await refundDuplicate(pool, row.id, row.razorpay_payment_id));
        return res.status(409).json({ error: duplicatePaymentMessage(refunded) });
      }
      const password = temporaryPassword();
      const passwordHash = await hashPassword(password);
      let updated;
      try {
        updated = await query(
          pool,
          `UPDATE website_subscriptions
           SET status = 'paid', razorpay_payment_id = ?, password_hash = ?, temporary_password_seal = ?, paid_at = CURRENT_TIMESTAMP(3)
           WHERE id = ? AND razorpay_order_id = ? AND status = 'pending'`,
          [paymentId, passwordHash, sealPassword(password), subscriptionId, orderId],
        );
      } catch (error) {
        if (error?.code !== "ER_DUP_ENTRY") throw error;
        await query(
          pool,
          `UPDATE website_subscriptions
           SET status = 'duplicate', razorpay_payment_id = ?
           WHERE id = ? AND status = 'pending'`,
          [paymentId, subscriptionId],
        );
        const refunded = await refundDuplicate(pool, subscriptionId, paymentId);
        return res.status(409).json({ error: duplicatePaymentMessage(refunded) });
      }
      if (!updated.affectedRows) {
        const again = await query(
          pool,
          `SELECT email, razorpay_payment_id, status, temporary_password_seal,
             ${PASSWORD_REPLAY_COLUMN}
           FROM website_subscriptions WHERE id = ?`,
          [subscriptionId],
        );
        if (again[0]?.status === "paid") {
          return res.json(paidSubscriptionResponse(again[0], paymentId));
        }
        return res.status(409).json({ error: "This subscription cannot be confirmed" });
      }
      const planLabel = quotePlan("IN", row.plan)?.label || row.plan;
      let emailed = false;
      try {
        emailed = await sendSubscriptionMail({
          email: row.email,
          name: row.name,
          planLabel,
          password,
        });
      } catch (error) {
        console.error(error);
      }
      return res.json({
        ok: true,
        email: row.email,
        temporaryPassword: password,
        emailed,
        playStoreUrl: "https://play.google.com/store/apps/details?id=com.tourbhookmobile",
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/subscription-password", publicWrite, async (req, res, next) => {
    try {
      const email = text(req.body?.email, 320)?.toLowerCase();
      const currentPassword = text(req.body?.currentPassword, 80);
      const newPassword = text(req.body?.newPassword, 80);
      if (!email || !EMAIL.test(email) || !currentPassword || !newPassword) {
        return res.status(400).json({ error: "Email, current password, and new password are required" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ error: "Use a new password of at least 8 characters" });
      }
      const rows = await query(
        pool,
        `SELECT id, password_hash FROM website_subscriptions
         WHERE email = ? AND status = 'paid' ORDER BY paid_at DESC LIMIT 1`,
        [email],
      );
      const row = rows[0];
      if (!row?.password_hash || !(await passwordMatches(currentPassword, row.password_hash))) {
        return res.status(401).json({ error: "Email or current password is incorrect" });
      }
      await query(
        pool,
        "UPDATE website_subscriptions SET password_hash = ?, temporary_password_seal = NULL WHERE id = ?",
        [await hashPassword(newPassword), row.id],
      );
      return res.json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/admin/login", adminLogin, async (req, res, next) => {
    try {
      const session = await loginAdmin(pool, req.body?.email, req.body?.password);
      if (!session) {
        return res.status(401).json({ error: "Email or password is incorrect" });
      }
      return res.json(session);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/admin/waitlist", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT s.id, s.email, s.referral_code, s.referred_by_code, s.reward_credits,
                s.created_at,
                (SELECT COUNT(*) FROM waitlist_signups c
                  WHERE c.referred_by_code = s.referral_code) AS referral_count
         FROM waitlist_signups s
         ORDER BY s.created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/seed-pledges", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, name, email, amount_inr, status, razorpay_order_id, razorpay_payment_id, note, created_at
         FROM seed_pledges ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/ceo-feedback", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, name, email, topic, message, created_at, notified_at
         FROM ceo_office_messages ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/contacts", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        "SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC",
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/partners", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, full_name, phone, experience, location, created_at
         FROM partner_applications ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/ideas", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        "SELECT id, body, created_at FROM feature_ideas ORDER BY created_at DESC",
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/applications", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, role_id, role_title, level, full_name, email, phone, linkedin_url,
                experience, github_url, why_join, resume_filename, created_at
         FROM job_applications ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/applications/:id/resume", requireAdmin, async (req, res, next) => {
    try {
      const rows = await query(
        pool,
        "SELECT resume_filename, resume_stored_name FROM job_applications WHERE id = ?",
        [req.params.id],
      );
      const row = rows[0];
      if (!row) return res.status(404).json({ error: "Application not found" });
      const downloadName = path.basename(row.resume_filename).replace(/[\r\n"]/g, "");
      if (isCloudResume(row.resume_stored_name)) {
        const stream = await openResume(resumeBucket, row.resume_stored_name);
        if (!stream) return res.status(404).json({ error: "Resume file not found" });
        res.setHeader("Content-Disposition", attachmentDisposition(row.resume_filename));
        stream.on("error", next);
        return stream.pipe(res);
      }
      const stored = path.basename(row.resume_stored_name);
      const filePath = path.join(uploadDir, stored);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Resume file not found" });
      }
      return res.download(filePath, downloadName);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/admin/creator-applications", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, full_name, email, instagram_handle, content_language,
                content_language_2, sample_reel_url, insights_filename,
                registration_fee_inr, razorpay_payment_id, created_at
         FROM creator_applications ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/creator-applications/:id/insights", requireAdmin, async (req, res, next) => {
    try {
      const rows = await query(
        pool,
        "SELECT insights_filename, insights_stored_name FROM creator_applications WHERE id = ?",
        [req.params.id],
      );
      const row = rows[0];
      if (!row) return res.status(404).json({ error: "Application not found" });
      const downloadName = path.basename(row.insights_filename).replace(/[\r\n"]/g, "");
      if (isCloudResume(row.insights_stored_name)) {
        const stream = await openResume(resumeBucket, row.insights_stored_name);
        if (!stream) return res.status(404).json({ error: "Insights file not found" });
        res.setHeader("Content-Disposition", attachmentDisposition(row.insights_filename));
        stream.on("error", next);
        return stream.pipe(res);
      }
      const stored = path.basename(row.insights_stored_name);
      const filePath = path.join(uploadDir, stored);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Insights file not found" });
      }
      return res.download(filePath, downloadName);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/admin/doodle-registrations", requireAdmin, async (_req, res, next) => {
    try {
      const items = await query(
        pool,
        `SELECT id, participant_name, date_of_birth, age_category, email, guardian_name,
                competition_month, theme, artwork_title, fee_class, currency, amount_minor,
                razorpay_payment_id, artwork_filename, progress_filename, created_at
         FROM doodle_registrations ORDER BY created_at DESC`,
      );
      res.json({ items });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/doodle-registrations/:id/:kind", requireAdmin, async (req, res, next) => {
    try {
      const kind = req.params.kind === "progress" ? "progress" : req.params.kind === "artwork" ? "artwork" : "";
      if (!kind) return res.status(404).json({ error: "File not found" });
      const rows = await query(
        pool,
        `SELECT ${kind}_filename AS filename, ${kind}_stored_name AS stored_name
         FROM doodle_registrations WHERE id = ?`,
        [req.params.id],
      );
      const row = rows[0];
      if (!row?.stored_name) return res.status(404).json({ error: "File not found" });
      if (isCloudResume(row.stored_name)) {
        const stream = await openResume(resumeBucket, row.stored_name);
        if (!stream) return res.status(404).json({ error: "File not found" });
        res.setHeader("Content-Disposition", attachmentDisposition(row.filename));
        stream.on("error", next);
        return stream.pipe(res);
      }
      const filePath = path.join(uploadDir, path.basename(row.stored_name));
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      return res.download(filePath, path.basename(row.filename).replace(/[\r\n"]/g, ""));
    } catch (error) {
      return next(error);
    }
  });

  const distDir = process.env.STATIC_DIR
    ? path.resolve(process.env.STATIC_DIR)
    : path.resolve(serverRoot, "../dist");
  const sendLegalPage = (file) => (req, res, next) => {
    const full = path.join(distDir, file);
    if (!fs.existsSync(full)) return next();
    res.setHeader("Cache-Control", "public, max-age=300");
    res.type("html");
    return res.sendFile(full);
  };
  app.get(
    ["/privacy-policy", "/privacy-policy/"],
    sendLegalPage("privacy-policy/index.html"),
  );
  app.get(["/terms", "/terms/"], sendLegalPage("terms/index.html"));
  app.get(
    ["/cookie-policy", "/cookie-policy/"],
    sendLegalPage("cookie-policy/index.html"),
  );
  app.get(
    ["/disclaimer", "/disclaimer/"],
    sendLegalPage("disclaimer/index.html"),
  );
  app.get(
    ["/delete-account", "/delete-account/"],
    sendLegalPage("delete-account/index.html"),
  );
  const publicDir = path.resolve(serverRoot, "../public");
  const llmsPath = () => {
    const built = path.join(distDir, "llms.txt");
    if (fs.existsSync(built)) return built;
    const source = path.join(publicDir, "llms.txt");
    return fs.existsSync(source) ? source : "";
  };
  let appTemplate = { mtimeMs: 0, html: "" };
  const readAppTemplate = () => {
    const home = path.join(distDir, "index.html");
    if (!fs.existsSync(home)) return "";
    const stat = fs.statSync(home);
    if (stat.mtimeMs !== appTemplate.mtimeMs) {
      appTemplate = { mtimeMs: stat.mtimeMs, html: fs.readFileSync(home, "utf8") };
    }
    return appTemplate.html;
  };
  const sendAppHtml = (req, res, next) => {
    const template = readAppTemplate();
    if (!template) return next();
    res.setHeader("Cache-Control", "public, max-age=0");
    res.type("html");
    return res.send(applyCrawlTemplate(template, req.path));
  };
  app.get(["/llms.txt", "/llms.txt/"], (req, res, next) => {
    const file = llmsPath();
    if (!file) return next();
    res.setHeader("Cache-Control", "public, max-age=300");
    res.type("text/plain; charset=utf-8");
    return res.sendFile(file);
  });
  app.get(["/about", "/about/", "/partner", "/partner/", "/faqs", "/faqs/", "/pulsebhook", "/pulsebhook/", "/seedbhook", "/seedbhook/", "/milesbhook", "/milesbhook/", "/udaanbhook", "/udaanbhook/", "/subscribebhook", "/subscribebhook/", "/doodlebhook", "/doodlebhook/", "/crewbhook", "/crewbhook/", "/crewbhook/careers", "/crewbhook/careers/"], sendAppHtml);
  app.get("/crewbhook/roles/:role", sendAppHtml);

  if (fs.existsSync(path.join(distDir, "index.html"))) {
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      return sendAppHtml(req, res, next);
    });
  }

  app.use((error, _req, res, _next) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      const label = error.field === "instagramInsights" ? "Insights" : error.field === "artwork" || error.field === "progress" ? "Artwork" : "Resume";
      const limit = label === "Artwork" ? "20MB" : "5MB";
      return res.status(400).json({ error: `${label} must be ${limit} or smaller` });
    }
    if (error?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON" });
    }
    if (error instanceof Error && /^(Resume|Insights|Artwork) must be/.test(error.message)) {
      return res.status(400).json({ error: error.message });
    }
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  });

  return app;
}

export async function start() {
  jwtSecret();
  const pool = createPool();
  await migrate(pool);
  await ensureAdmin(pool);
  const uploadDir = path.resolve(
    serverRoot,
    process.env.UPLOAD_DIR || "uploads",
  );
  const app = createApp(pool, uploadDir);
  const port = Number(process.env.PORT || 8787);
  const server = await new Promise((resolve) => {
    const listener = app.listen(port, "0.0.0.0", () => resolve(listener));
  });
  const address = server.address();
  const boundPort = typeof address === "object" && address ? address.port : port;
  scheduleSheetSync(pool);
  scheduleDuplicateRefunds(pool);
  return { server, pool, port: boundPort };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  start()
    .then(({ port }) => {
      console.log(`Tourbhook API listening on ${port}`);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
