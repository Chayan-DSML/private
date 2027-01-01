import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { randomReferralCode } from "./codes.js";

const schemaPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "schema.sql",
);

export function createPool() {
  const user = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD;
  const database = process.env.DATABASE_NAME;
  if (!user || !password || !database) {
    throw new Error(
      "DATABASE_USER, DATABASE_PASSWORD, and DATABASE_NAME are required",
    );
  }
  const config = {
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    timezone: "Z",
  };
  if (process.env.DATABASE_SOCKET) {
    config.socketPath = process.env.DATABASE_SOCKET;
  } else {
    config.host = process.env.DATABASE_HOST || "127.0.0.1";
    config.port = Number(process.env.DATABASE_PORT || 3306);
  }
  return mysql.createPool(config);
}

export async function query(pool, sql, params = []) {
  const [result] = await pool.query(sql, params);
  return result;
}

export async function migrate(pool) {
  const sql = fs.readFileSync(schemaPath, "utf8");
  const statements = sql
    .split(/;\s*(?:\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) {
    await pool.query(statement);
  }
  const [columns] = await pool.query(
    "SHOW COLUMNS FROM ceo_office_messages LIKE 'notified_at'",
  );
  if (columns.length === 0) {
    await pool.query(
      "ALTER TABLE ceo_office_messages ADD COLUMN notified_at TIMESTAMP(3) NULL",
    );
  }
  await ensureWaitlistReferrals(pool);
  await ensureColumn(
    pool,
    "creator_applications",
    "content_language_2",
    "VARCHAR(80) NOT NULL DEFAULT ''",
  );
  await ensureColumn(
    pool,
    "creator_applications",
    "registration_fee_inr",
    "INT NOT NULL DEFAULT 11",
  );
  await ensureColumn(
    pool,
    "creator_applications",
    "razorpay_order_id",
    "VARCHAR(64) NULL",
  );
  await ensureColumn(
    pool,
    "creator_applications",
    "razorpay_payment_id",
    "VARCHAR(64) NULL",
  );
  await ensureSeedPayments(pool);
  await ensureWebsiteSubscriptions(pool);
  await ensurePulseReads(pool);
  await ensureFeatureVotes(pool);
  await ensureDoodleSubmissions(pool);
}

async function ensureDoodleSubmissions(pool) {
  const [tables] = await pool.query("SHOW TABLES LIKE 'doodle_registrations'");
  if (!tables.length) return;
  await pool.query(
    `ALTER TABLE doodle_registrations
       MODIFY artwork_title VARCHAR(200) NULL,
       MODIFY paper_size VARCHAR(20) NULL,
       MODIFY materials VARCHAR(255) NULL,
       MODIFY artwork_filename VARCHAR(255) NULL,
       MODIFY artwork_stored_name VARCHAR(255) NULL`,
  );
  await ensureColumn(pool, "doodle_registrations", "submitted_at", "TIMESTAMP(3) NULL");
  await pool.query(
    `UPDATE doodle_registrations
     SET submitted_at = created_at
     WHERE submitted_at IS NULL AND artwork_stored_name IS NOT NULL`,
  );
  const [feeTables] = await pool.query("SHOW TABLES LIKE 'doodle_registration_fees'");
  if (feeTables.length) {
    await ensureColumn(pool, "doodle_registration_fees", "razorpay_refund_id", "VARCHAR(64) NULL");
    await ensureUniqueIndex(pool, "doodle_registration_fees", "doodle_fee_payment", "razorpay_payment_id");
  }
  await ensureUniqueIndex(pool, "doodle_registrations", "doodle_registration_payment", "razorpay_payment_id");
}

async function ensureUniqueIndex(pool, table, name, column) {
  const [indexes] = await pool.query(`SHOW INDEX FROM ${table} WHERE Key_name = ?`, [name]);
  if (indexes.length) return;
  await pool.query(`ALTER TABLE ${table} ADD UNIQUE KEY ${name} (${column})`);
}

async function ensureWebsiteSubscriptions(pool) {
  await ensureColumn(
    pool,
    "website_subscriptions",
    "temporary_password_seal",
    "VARCHAR(255) NULL",
  );
  await ensureColumn(
    pool,
    "website_subscriptions",
    "razorpay_refund_id",
    "VARCHAR(64) NULL",
  );
  const [columns] = await pool.query(
    "SHOW COLUMNS FROM website_subscriptions LIKE 'paid_email'",
  );
  if (columns.length === 0) {
    await pool.query(
      `ALTER TABLE website_subscriptions
       ADD COLUMN paid_email VARCHAR(320)
       GENERATED ALWAYS AS (CASE WHEN status = 'paid' THEN email ELSE NULL END) STORED`,
    );
  }
  await pool.query(
    `UPDATE website_subscriptions AS extra
     INNER JOIN website_subscriptions AS keeper
       ON keeper.email = extra.email
      AND keeper.status = 'paid'
      AND extra.status = 'paid'
      AND (
        COALESCE(keeper.paid_at, keeper.created_at) < COALESCE(extra.paid_at, extra.created_at)
        OR (
          COALESCE(keeper.paid_at, keeper.created_at) = COALESCE(extra.paid_at, extra.created_at)
          AND keeper.id < extra.id
        )
      )
     SET extra.status = 'duplicate'`,
  );
  const [indexes] = await pool.query(
    "SHOW INDEX FROM website_subscriptions WHERE Key_name = 'subscription_paid_email'",
  );
  if (indexes.length === 0) {
    await pool.query(
      "ALTER TABLE website_subscriptions ADD UNIQUE KEY subscription_paid_email (paid_email)",
    );
  }
}

const PULSE_READ_FLOOR = 150001;
const PULSE_READ_CEILING = 199999;

const PULSE_READ_SLUGS = {
  "pramahar-editorial": true,
  "android-live": true,
  "beyond-bookings": true,
  "jaipur-vision": true,
};

export function pulseReadSlugs() {
  return PULSE_READ_SLUGS;
}

export function randomPulseReads() {
  return PULSE_READ_FLOOR + Math.floor(Math.random() * (PULSE_READ_CEILING - PULSE_READ_FLOOR + 1));
}

async function ensurePulseReads(pool) {
  for (const slug of Object.keys(PULSE_READ_SLUGS)) {
    const reads = randomPulseReads();
    await pool.query(
      "INSERT IGNORE INTO pulse_reads (slug, read_count) VALUES (?, ?)",
      [slug, reads],
    );
    await pool.query(
      "UPDATE pulse_reads SET read_count = ? WHERE slug = ? AND read_count < ?",
      [reads, slug, PULSE_READ_FLOOR],
    );
  }
}

const FEATURE_VOTE_START = {
  f1: 1243,
  f2: 987,
  f3: 876,
  f4: 698,
  f5: 445,
};

export function featureVoteIds() {
  return FEATURE_VOTE_START;
}

async function ensureFeatureVotes(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS feature_votes (
      feature_id VARCHAR(16) NOT NULL PRIMARY KEY,
      votes INT NOT NULL
    )
  `);
  for (const [featureId, votes] of Object.entries(FEATURE_VOTE_START)) {
    await pool.query(
      "INSERT IGNORE INTO feature_votes (feature_id, votes) VALUES (?, ?)",
      [featureId, votes],
    );
  }
}

async function ensureColumn(pool, table, column, definition) {
  const [columns] = await pool.query(
    `SHOW COLUMNS FROM \`${table}\` LIKE ?`,
    [column],
  );
  if (columns.length === 0) {
    await pool.query(
      `ALTER TABLE \`${table}\` ADD COLUMN ${column} ${definition}`,
    );
  }
}

async function ensureWaitlistReferrals(pool) {
  await ensureColumn(pool, "waitlist_signups", "referral_code", "VARCHAR(12) NULL");
  await ensureColumn(
    pool,
    "waitlist_signups",
    "referred_by_code",
    "VARCHAR(12) NULL",
  );
  await ensureColumn(
    pool,
    "waitlist_signups",
    "reward_credits",
    "INT NOT NULL DEFAULT 0",
  );
  await ensureColumn(pool, "waitlist_signups", "latitude", "DECIMAL(9,6) NULL");
  await ensureColumn(pool, "waitlist_signups", "longitude", "DECIMAL(9,6) NULL");
  for (const table of [
    "seed_pledges",
    "contact_messages",
    "ceo_office_messages",
    "partner_applications",
    "job_applications",
  ]) {
    await ensureColumn(pool, table, "latitude", "DECIMAL(9,6) NULL");
    await ensureColumn(pool, table, "longitude", "DECIMAL(9,6) NULL");
  }
  await ensureColumn(pool, "job_applications", "level", "VARCHAR(120) NULL");

  const [missing] = await pool.query(
    "SELECT id FROM waitlist_signups WHERE referral_code IS NULL",
  );
  for (const row of missing) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      try {
        await pool.query(
          "UPDATE waitlist_signups SET referral_code = ? WHERE id = ? AND referral_code IS NULL",
          [randomReferralCode(), row.id],
        );
        break;
      } catch (error) {
        if (error?.code !== "ER_DUP_ENTRY") throw error;
      }
    }
  }

  const [indexes] = await pool.query(
    "SHOW INDEX FROM waitlist_signups WHERE Key_name = 'waitlist_referral_code'",
  );
  if (indexes.length === 0) {
    await pool.query(
      "ALTER TABLE waitlist_signups ADD UNIQUE KEY waitlist_referral_code (referral_code)",
    );
  }
}

async function ensureSeedPayments(pool) {
  await ensureColumn(
    pool,
    "seed_pledges",
    "razorpay_order_id",
    "VARCHAR(64) NULL",
  );
  await ensureColumn(
    pool,
    "seed_pledges",
    "razorpay_payment_id",
    "VARCHAR(64) NULL",
  );
  await ensureColumn(
    pool,
    "seed_pledges",
    "status",
    "VARCHAR(20) NOT NULL DEFAULT 'pending'",
  );
}
