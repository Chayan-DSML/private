import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function temporaryPassword() {
  const bytes = crypto.randomBytes(12);
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

export async function hashPassword(password) {
  const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
  return bcrypt.hash(password, rounds);
}

export function passwordMatches(password, hash) {
  return bcrypt.compare(password, hash);
}

function sealKey() {
  const secret = String(process.env.JWT_SECRET || "");
  if (secret.length < 16) {
    throw new Error("JWT_SECRET must be at least 16 characters");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

export function sealPassword(password) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", sealKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(password), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64");
}

export function openPassword(sealed) {
  if (!sealed) return null;
  try {
    const raw = Buffer.from(String(sealed), "base64");
    if (raw.length < 29) return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", sealKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const raw = forwarded || req.ip || "";
  return raw.replace(/^::ffff:/, "");
}

const countryCache = new Map();
const COUNTRY_CACHE_MS = 24 * 60 * 60_000;
const COUNTRY_CACHE_SIZE = 5000;

export async function countryFromRequest(req, mayLookUp) {
  const header = String(req.headers["cf-ipcountry"] || req.headers["x-appengine-country"] || "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(header) && header !== "ZZ") return header;
  const ip = clientIp(req);
  if (!ip || ip === "127.0.0.1" || ip === "::1") return null;
  const cached = countryCache.get(ip);
  if (cached && Date.now() - cached.at < COUNTRY_CACHE_MS) return cached.code;
  if (!mayLookUp()) return null;
  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const body = await response.json();
    const code = String(body?.country_code || "").trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) return null;
    if (countryCache.size >= COUNTRY_CACHE_SIZE) countryCache.delete(countryCache.keys().next().value);
    countryCache.set(ip, { code, at: Date.now() });
    return code;
  } catch {
    return null;
  }
}

export function createMailer() {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "");
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass },
    ignoreTLS: process.env.SMTP_IGNORE_TLS === "true",
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
  const from = String(process.env.SMTP_FROM || user).trim();
  return (message) => transport.sendMail({ from, ...message });
}

export async function sendVerificationCodeMail(mailer, { email, code, minutes }) {
  await mailer({
    to: email,
    subject: "Your TourBhook email code",
    text: [
      `Your TourBhook email code is ${code}`,
      "",
      `Enter it on the subscribeBhook page to continue to payment. It is valid for ${minutes} minutes.`,
      "",
      "If you did not ask for this code, ignore this email.",
      "",
      "TourBhook",
    ].join("\n"),
  });
}

export async function sendSubscriptionMail({ email, name, planLabel, password }) {
  const mailer = createMailer();
  if (!mailer) return false;
  await mailer({
    to: email,
    subject: "Your TourBhook subscription",
    text: [
      `Hello ${name},`,
      "",
      `Your ${planLabel} subscription payment is confirmed.`,
      "",
      "Download the app:",
      "Google Play: https://play.google.com/store/apps/details?id=com.tourbhookmobile",
      "The iOS App Store listing is not published yet.",
      "",
      "Open TourBhook and sign in with this email and temporary password:",
      password,
      "",
      "After you sign in, change this password.",
      "",
      "TourBhook",
    ].join("\n"),
  });
  return true;
}
