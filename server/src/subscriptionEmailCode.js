import crypto from "node:crypto";
import { jwtSecret } from "./auth.js";
import { query } from "./db.js";
import { createMailer, sendVerificationCodeMail } from "./subscriptionAccount.js";

const VALID_MINUTES = 15;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 5;
const WINDOW_EXPIRED = "window_started_at < CURRENT_TIMESTAMP(3) - INTERVAL 1 HOUR";

function codeHash(email, code) {
  return crypto.createHmac("sha256", jwtSecret()).update(`${email}:${code}`).digest("hex");
}

// Returns "sent", "wait", "unavailable" (no mail settings), or "failed".
export async function sendEmailCode(pool, email) {
  const mailer = createMailer();
  if (!mailer) return "unavailable";
  await query(pool, "INSERT IGNORE INTO subscription_email_codes (email) VALUES (?)", [email]);
  const code = String(crypto.randomInt(1_000_000)).padStart(6, "0");
  // MySQL assigns left to right, so `sends` reads the window before it is moved.
  const claimed = await query(
    pool,
    `UPDATE subscription_email_codes
     SET sends = IF(${WINDOW_EXPIRED}, 1, sends + 1),
       window_started_at = IF(${WINDOW_EXPIRED}, CURRENT_TIMESTAMP(3), window_started_at),
       sent_at = CURRENT_TIMESTAMP(3)
     WHERE email = ?
       AND (sent_at IS NULL OR sent_at < CURRENT_TIMESTAMP(3) - INTERVAL 1 MINUTE)
       AND (sends < ${MAX_SENDS_PER_HOUR} OR ${WINDOW_EXPIRED})`,
    [email],
  );
  if (!claimed.affectedRows) return "wait";
  // A send can outlast the one-minute cooldown, so later writes apply only while this claim is current.
  const [{ claim }] = await query(
    pool,
    "SELECT CAST(sent_at AS CHAR) AS claim FROM subscription_email_codes WHERE email = ?",
    [email],
  );
  try {
    await sendVerificationCodeMail(mailer, { email, code, minutes: VALID_MINUTES });
  } catch (error) {
    console.error("verification code email failed:", error.message);
    await query(
      pool,
      "UPDATE subscription_email_codes SET sent_at = NULL, sends = IF(sends > 0, sends - 1, 0) WHERE email = ? AND sent_at = ?",
      [email, claim],
    );
    return "failed";
  }
  // Saved only after delivery, so a failed resend leaves the earlier code usable.
  const saved = await query(
    pool,
    `UPDATE subscription_email_codes
     SET code_hash = ?, attempts = 0, expires_at = CURRENT_TIMESTAMP(3) + INTERVAL ${VALID_MINUTES} MINUTE
     WHERE email = ? AND sent_at = ?`,
    [codeHash(email, code), email, claim],
  );
  return saved.affectedRows ? "sent" : "wait";
}

export async function checkEmailCode(pool, email, code) {
  // Counting the attempt before comparing keeps parallel guesses within the limit.
  const reserved = await query(
    pool,
    `UPDATE subscription_email_codes SET attempts = attempts + 1
     WHERE email = ? AND expires_at > CURRENT_TIMESTAMP(3) AND attempts < ${MAX_ATTEMPTS}`,
    [email],
  );
  if (!reserved.affectedRows) return false;
  const rows = await query(pool, "SELECT code_hash FROM subscription_email_codes WHERE email = ?", [email]);
  const stored = Buffer.from(rows[0]?.code_hash || "");
  const given = Buffer.from(codeHash(email, code));
  if (stored.length !== given.length || !crypto.timingSafeEqual(stored, given)) return false;
  await query(
    pool,
    "UPDATE subscription_email_codes SET attempts = attempts - 1 WHERE email = ? AND attempts > 0",
    [email],
  );
  return true;
}
