import { query } from "./db.js";
import { refundRazorpayPayment } from "./razorpay.js";

const RETRY_EVERY_MS = 15 * 60 * 1000;

export async function refundDuplicate(pool, id, paymentId) {
  try {
    const refund = await refundRazorpayPayment(paymentId);
    if (!refund) {
      console.error(`duplicate refund not accepted for subscription ${id}; it will be retried`);
      return false;
    }
    await query(
      pool,
      `UPDATE website_subscriptions
       SET status = 'refunded', razorpay_refund_id = ?
       WHERE id = ? AND status = 'duplicate'`,
      [refund.refundId, id],
    );
    return true;
  } catch (error) {
    console.error(`duplicate refund failed for subscription ${id}:`, error.message);
    return false;
  }
}

export async function refundDuplicates(pool) {
  const rows = await query(
    pool,
    `SELECT id, razorpay_payment_id FROM website_subscriptions
     WHERE status = 'duplicate' AND razorpay_payment_id IS NOT NULL
     ORDER BY created_at`,
  );
  for (const row of rows) {
    await refundDuplicate(pool, row.id, row.razorpay_payment_id);
  }
}

export function scheduleDuplicateRefunds(pool) {
  if (process.env.PORT === "0") return;
  const run = () => refundDuplicates(pool).catch((error) => {
    console.error("duplicate refund retry failed:", error.message);
  });
  run();
  setInterval(run, RETRY_EVERY_MS).unref();
}
