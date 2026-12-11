export function createCheckoutSession() {
  let closed = false;
  let paid = false;
  let failed = false;
  return {
    paymentFailed() {
      failed = true;
    },
    paymentSucceeded() {
      if (paid) return "ignored";
      paid = true;
      return closed ? "late" : "paid";
    },
    dismissed() {
      if (paid || closed) return "ignored";
      closed = true;
      return failed ? "failed" : "cancelled";
    },
  };
}
