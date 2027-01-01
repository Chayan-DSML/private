CREATE TABLE IF NOT EXISTS waitlist_signups (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  referral_code VARCHAR(12) NULL,
  referred_by_code VARCHAR(12) NULL,
  reward_credits INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY waitlist_email (email),
  UNIQUE KEY waitlist_referral_code (referral_code)
);

CREATE TABLE IF NOT EXISTS waitlist_referrals (
  id CHAR(36) NOT NULL PRIMARY KEY,
  referrer_email VARCHAR(320) NOT NULL,
  referral_code VARCHAR(12) NOT NULL,
  referred_email VARCHAR(320) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY referred_email (referred_email),
  KEY referral_code (referral_code)
);

CREATE TABLE IF NOT EXISTS seed_pledges (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(320) NOT NULL,
  amount_inr INT NOT NULL,
  subscription_months INT NOT NULL,
  note VARCHAR(500) NULL,
  razorpay_order_id VARCHAR(64) NULL,
  razorpay_payment_id VARCHAR(64) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(320) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS job_applications (
  id CHAR(36) NOT NULL PRIMARY KEY,
  role_id VARCHAR(80) NOT NULL,
  role_title VARCHAR(200) NOT NULL,
  level VARCHAR(120) NULL,
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(320) NOT NULL,
  phone VARCHAR(40) NULL,
  linkedin_url VARCHAR(500) NULL,
  experience VARCHAR(80) NOT NULL,
  github_url VARCHAR(500) NULL,
  why_join TEXT NOT NULL,
  resume_filename VARCHAR(255) NOT NULL,
  resume_stored_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS partner_applications (
  id CHAR(36) NOT NULL PRIMARY KEY,
  full_name VARCHAR(200) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  experience VARCHAR(80) NOT NULL,
  location VARCHAR(200) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS feature_ideas (
  id CHAR(36) NOT NULL PRIMARY KEY,
  body TEXT NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS ceo_office_messages (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(200) NULL,
  email VARCHAR(320) NOT NULL,
  topic VARCHAR(80) NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  notified_at TIMESTAMP(3) NULL
);

CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  name VARCHAR(200) NULL,
  phone VARCHAR(40) NULL,
  details TEXT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS pulse_reads (
  slug VARCHAR(80) NOT NULL PRIMARY KEY,
  read_count INT NOT NULL
);

CREATE TABLE IF NOT EXISTS creator_applications (
  id CHAR(36) NOT NULL PRIMARY KEY,
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(320) NOT NULL,
  instagram_handle VARCHAR(31) NOT NULL,
  content_language VARCHAR(80) NOT NULL,
  content_language_2 VARCHAR(80) NOT NULL,
  sample_reel_url VARCHAR(500) NOT NULL,
  insights_filename VARCHAR(255) NOT NULL,
  insights_stored_name VARCHAR(255) NOT NULL,
  registration_fee_inr INT NOT NULL DEFAULT 11,
  razorpay_order_id VARCHAR(64) NULL,
  razorpay_payment_id VARCHAR(64) NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS creator_registration_fees (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  amount_inr INT NOT NULL,
  razorpay_order_id VARCHAR(64) NOT NULL,
  razorpay_payment_id VARCHAR(64) NULL,
  status VARCHAR(16) NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS website_subscriptions (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(320) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  dial_code VARCHAR(8) NOT NULL,
  country VARCHAR(8) NOT NULL,
  plan VARCHAR(20) NOT NULL,
  currency CHAR(3) NOT NULL,
  base_minor INT NOT NULL,
  gst_minor INT NOT NULL,
  platform_minor INT NOT NULL,
  total_minor INT NOT NULL,
  password_hash VARCHAR(255) NULL,
  razorpay_order_id VARCHAR(64) NOT NULL,
  razorpay_payment_id VARCHAR(64) NULL,
  razorpay_refund_id VARCHAR(64) NULL,
  temporary_password_seal VARCHAR(255) NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  paid_at TIMESTAMP(3) NULL,
  paid_email VARCHAR(320) GENERATED ALWAYS AS (CASE WHEN status = 'paid' THEN email ELSE NULL END) STORED,
  KEY subscription_email (email),
  KEY subscription_order (razorpay_order_id),
  UNIQUE KEY subscription_paid_email (paid_email)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY admin_email (email)
);

CREATE TABLE IF NOT EXISTS subscription_email_codes (
  email VARCHAR(320) NOT NULL PRIMARY KEY,
  code_hash CHAR(64) NULL,
  expires_at TIMESTAMP(3) NULL,
  sent_at TIMESTAMP(3) NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  sends INT UNSIGNED NOT NULL DEFAULT 0,
  window_started_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doodle_email_codes (
  email VARCHAR(320) NOT NULL PRIMARY KEY,
  code_hash CHAR(64) NULL,
  expires_at TIMESTAMP(3) NULL,
  sent_at TIMESTAMP(3) NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  sends INT UNSIGNED NOT NULL DEFAULT 0,
  window_started_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doodle_registration_fees (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  participant_key VARCHAR(280) NOT NULL,
  competition_month CHAR(7) NOT NULL,
  fee_class VARCHAR(16) NOT NULL,
  currency CHAR(3) NOT NULL,
  amount_minor INT NOT NULL,
  razorpay_order_id VARCHAR(64) NOT NULL,
  razorpay_payment_id VARCHAR(64) NULL,
  razorpay_refund_id VARCHAR(64) NULL,
  status VARCHAR(16) NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY doodle_fee_payment (razorpay_payment_id),
  KEY doodle_fee_order (razorpay_order_id)
);

CREATE TABLE IF NOT EXISTS doodle_registrations (
  id CHAR(36) NOT NULL PRIMARY KEY,
  participant_name VARCHAR(200) NOT NULL,
  date_of_birth DATE NOT NULL,
  age TINYINT UNSIGNED NOT NULL,
  age_category VARCHAR(40) NOT NULL,
  gender VARCHAR(40) NULL,
  nationality CHAR(2) NULL,
  residence_country CHAR(2) NOT NULL,
  residence_region VARCHAR(120) NOT NULL,
  city VARCHAR(120) NOT NULL,
  postal_code VARCHAR(20) NULL,
  school_name VARCHAR(200) NULL,
  grade VARCHAR(40) NULL,
  school_city VARCHAR(120) NULL,
  school_board VARCHAR(40) NULL,
  art_academy VARCHAR(200) NULL,
  art_teacher VARCHAR(200) NULL,
  participation VARCHAR(40) NOT NULL,
  guardian_name VARCHAR(200) NOT NULL,
  relationship VARCHAR(40) NOT NULL,
  email VARCHAR(320) NOT NULL,
  mobile VARCHAR(40) NOT NULL,
  whatsapp VARCHAR(40) NULL,
  language VARCHAR(40) NULL,
  competition_month CHAR(7) NOT NULL,
  theme VARCHAR(120) NOT NULL,
  artwork_title VARCHAR(200) NULL,
  paper_size VARCHAR(20) NULL,
  inspiration TEXT NULL,
  story TEXT NULL,
  completed_on DATE NULL,
  materials VARCHAR(255) NULL,
  artwork_filename VARCHAR(255) NULL,
  artwork_stored_name VARCHAR(255) NULL,
  progress_filename VARCHAR(255) NULL,
  progress_stored_name VARCHAR(255) NULL,
  fee_class VARCHAR(16) NOT NULL,
  currency CHAR(3) NOT NULL,
  amount_minor INT NOT NULL,
  razorpay_order_id VARCHAR(64) NOT NULL,
  razorpay_payment_id VARCHAR(64) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'paid',
  participant_key VARCHAR(280) NOT NULL,
  submitted_at TIMESTAMP(3) NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  paid_participant VARCHAR(300) GENERATED ALWAYS AS (CASE WHEN status = 'paid' THEN CONCAT(competition_month, '|', participant_key) ELSE NULL END) STORED,
  UNIQUE KEY doodle_paid_participant (paid_participant),
  UNIQUE KEY doodle_registration_payment (razorpay_payment_id),
  KEY doodle_registration_email (email)
);
