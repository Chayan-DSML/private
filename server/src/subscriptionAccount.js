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

export function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const raw = forwarded || req.ip || "";
  return raw.replace(/^::ffff:/, "");
}

export async function countryFromRequest(req) {
  const header = String(req.headers["cf-ipcountry"] || req.headers["x-appengine-country"] || "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(header) && header !== "ZZ") return header;
  const ip = clientIp(req);
  if (!ip || ip === "127.0.0.1" || ip === "::1") return null;
  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const body = await response.json();
    const code = String(body?.country_code || "").trim().toUpperCase();
    return /^[A-Z]{2}$/.test(code) ? code : null;
  } catch {
    return null;
  }
}

export async function sendSubscriptionMail({ email, name, planLabel, password }) {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "");
  if (!user || !pass) return false;
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass },
    ignoreTLS: process.env.SMTP_IGNORE_TLS === "true",
  });
  const sender = String(process.env.SMTP_FROM || user).trim();
  await transport.sendMail({
    from: sender,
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
