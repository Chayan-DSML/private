import crypto from "node:crypto";
import { jwtSecret } from "./auth.js";
import { query } from "./db.js";
import { createMailer, sendVerificationCodeMail } from "./subscriptionAccount.js";

const VALID_MINUTES = 15;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 5;
const WINDOW_EXPIRED = "window_started_at < CURRENT_TIMESTAMP(3) - INTERVAL 1 HOUR";
const NEEDS_NEW_CODE = `(expires_at IS NULL OR expires_at < CURRENT_TIMESTAMP(3) OR attempts >= ${MAX_ATTEMPTS})`;

// The code_hash column holds a random seed. Deriving the code from it lets every resend carry
// the same code, so a late or failed send never cancels an email the buyer already has.
function codeFor(email, seed) {
  const digest = crypto.createHmac("sha256", jwtSecret()).update(`${email}:${seed}`).digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

const CODE_TABLES = new Set(["subscription_email_codes", "doodle_email_codes"]);

function codeTable(table) {
  if (!CODE_TABLES.has(table)) throw new Error("Unknown email code table");
  return table;
}

// Returns "sent", "wait", "unavailable" (no mail settings), or "failed".
export async function sendEmailCode(pool, email, options = {}) {
  const table = codeTable(options.table || "subscription_email_codes");
  const sendMail = options.sendMail || sendVerificationCodeMail;
  const mailer = createMailer();
  if (!mailer) return "unavailable";
  await query(pool, `INSERT IGNORE INTO ${table} (email) VALUES (?)`, [email]);
  // MySQL assigns left to right, so each IF reads the values from before this update.
  const claimed = await query(
    pool,
    `UPDATE ${table}
     SET sends = IF(${WINDOW_EXPIRED}, 1, sends + 1),
       window_started_at = IF(${WINDOW_EXPIRED}, CURRENT_TIMESTAMP(3), window_started_at),
       code_hash = IF(${NEEDS_NEW_CODE}, ?, code_hash),
       attempts = IF(${NEEDS_NEW_CODE}, 0, attempts),
       expires_at = CURRENT_TIMESTAMP(3) + INTERVAL ${VALID_MINUTES} MINUTE,
       sent_at = CURRENT_TIMESTAMP(3)
     WHERE email = ?
       AND (sent_at IS NULL OR sent_at < CURRENT_TIMESTAMP(3) - INTERVAL 1 MINUTE)
       AND (sends < ${MAX_SENDS_PER_HOUR} OR ${WINDOW_EXPIRED})`,
    [crypto.randomBytes(32).toString("hex"), email],
  );
  if (!claimed.affectedRows) return "wait";
  const [row] = await query(
    pool,
    `SELECT code_hash AS seed, CAST(sent_at AS CHAR) AS claim FROM ${table} WHERE email = ?`,
    [email],
  );
  try {
    await sendMail(mailer, { email, code: codeFor(email, row.seed), minutes: VALID_MINUTES });
  } catch (error) {
    console.error("verification code email failed:", error.message);
    await query(
      pool,
      `UPDATE ${table}
       SET sends = IF(sends > 0, sends - 1, 0), sent_at = IF(sent_at = ?, NULL, sent_at)
       WHERE email = ?`,
      [row.claim, email],
    );
    return "failed";
  }
  return "sent";
}

export async function checkEmailCode(pool, email, code, options = {}) {
  const table = codeTable(options.table || "subscription_email_codes");
  // Counting the attempt before comparing keeps parallel guesses within the limit.
  const reserved = await query(
    pool,
    `UPDATE ${table} SET attempts = attempts + 1
     WHERE email = ? AND expires_at > CURRENT_TIMESTAMP(3) AND attempts < ${MAX_ATTEMPTS}`,
    [email],
  );
  if (!reserved.affectedRows) return false;
  const [row] = await query(pool, `SELECT code_hash AS seed FROM ${table} WHERE email = ?`, [email]);
  const expected = Buffer.from(codeFor(email, row.seed));
  const given = Buffer.from(code);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return false;
  await query(
    pool,
    `UPDATE ${table} SET attempts = attempts - 1 WHERE email = ? AND attempts > 0`,
    [email],
  );
  return true;
}
