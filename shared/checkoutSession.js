export function createCheckoutSession() {
  let settled = false;
  let failed = false;
  return {
    paymentFailed() {
      failed = true;
    },
    paymentSucceeded() {
      if (settled) return "ignored";
      settled = true;
      return "paid";
    },
    dismissed() {
      if (settled) return "ignored";
      settled = true;
      return failed ? "failed" : "cancelled";
    },
  };
}
