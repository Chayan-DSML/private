import { FormEvent, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { createCheckoutSession } from "../../../shared/checkoutSession.js";
import { DIAL_CODES, PRICE_COUNTRIES, offerForCountry } from "../../../shared/subscriptionCatalog.js";
import { postJson } from "../api";
import { SubscribeMap } from "./SubscribeMap";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.tourbhookmobile";
const PLAN_IDS = ["monthly", "annual", "lifetime"] as const;
const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500";

function loadRazorpay() {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function deviceLocation() {
  return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location access is required, and this browser cannot share it."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => reject(new Error("Location access is required. Allow location to continue.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  });
}

export function SubscribeBhook() {
  const [country, setCountry] = useState("IN");
  const [fallback, setFallback] = useState(false);
  const [planIndex, setPlanIndex] = useState(1);
  const [dialCode, setDialCode] = useState("+91");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [paid, setPaid] = useState<{ email: string; temporaryPassword: string; emailed: boolean } | null>(null);
  const [passwordNote, setPasswordNote] = useState("");
  const [email, setEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const countryPicked = useRef(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const offer = offerForCountry(country);
  const selected = offer.plans[planIndex]!;

  const pickCountry = (code: string) => {
    countryPicked.current = true;
    setFallback(false);
    setCountry(code);
  };

  useEffect(() => {
    let ignore = false;
    fetch("/api/subscription-offer")
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (ignore || !response.ok || !data?.country || countryPicked.current) return;
        setCountry(data.country);
        setFallback(Boolean(data.fallback));
        const dial = DIAL_CODES.find(([code]) => code === data.detectedCountry)
          || DIAL_CODES.find(([code]) => code === data.country);
        if (dial) setDialCode(dial[1]!);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const sendCode = async () => {
    if (!emailInput.current?.reportValidity()) return;
    setCodeNote("");
    setSendingCode(true);
    try {
      await postJson("/api/subscription-email-code", { email });
      setEmailCode("");
      setCodeNote(`We emailed a 6-digit code to ${email}. Check spam if you do not see it.`);
    } catch (error) {
      setCodeNote(error instanceof Error ? error.message : "Could not send the code");
    } finally {
      setSendingCode(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setFeedback("");
    setPending(true);
    try {
      const phone = String(data.get("phone") || "").replace(/\D+/g, "");
      const place = await deviceLocation();
      const order = await postJson("/api/subscription-orders", {
        name: String(data.get("name") || ""),
        email,
        emailCode,
        phone,
        dialCode,
        plan: selected.plan,
        country: offer.country,
        latitude: place.latitude,
        longitude: place.longitude,
      });
      const ready = await loadRazorpay();
      if (!ready || !window.Razorpay) throw new Error("Could not open the payment window");
      setPending(false);
      await new Promise<void>((resolve, reject) => {
        const session = createCheckoutSession();
        let settled = false;
        const finish = (error?: Error) => {
          if (settled) return;
          settled = true;
          if (error) reject(error);
          else resolve();
        };
        const checkout = new window.Razorpay({
          key: order.keyId,
          amount: order.amountMinor,
          currency: order.currency,
          name: "TourBhook",
          description: `${selected.label} subscription`,
          order_id: order.orderId,
          prefill: {
            name: String(data.get("name") || ""),
            email: String(data.get("email") || ""),
            contact: `${dialCode}${phone}`,
          },
          handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            const result = session.paymentSucceeded();
            if (result === "ignored") return;
            try {
              const verified = await postJson("/api/subscription-payments/verify", {
                subscriptionId: order.subscriptionId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              if (verified.temporaryPassword) {
                setPaid({
                  email: verified.email,
                  temporaryPassword: verified.temporaryPassword,
                  emailed: Boolean(verified.emailed),
                });
                setFeedback("");
              } else {
                setFeedback("This payment is confirmed. Sign in with the temporary password from the confirmation, or with the password you set later.");
              }
              finish();
            } catch (error) {
              finish(error instanceof Error ? error : new Error("Could not confirm the payment"));
            }
          },
          modal: {
            ondismiss: () => {
              const outcome = session.dismissed();
              if (outcome === "failed") {
                finish(new Error("Payment did not go through. You can try again."));
                return;
              }
              if (outcome === "cancelled") finish();
            },
          },
        });
        checkout.on("payment.failed", () => {
          session.paymentFailed();
        });
        checkout.open();
      });
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not start the payment");
    } finally {
      setPending(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPasswordNote("");
    try {
      await postJson("/api/subscription-password", {
        email: String(data.get("accountEmail") || ""),
        currentPassword: String(data.get("currentPassword") || ""),
        newPassword: String(data.get("newPassword") || ""),
      });
      setPasswordNote("Password updated. Use the new password the next time you sign in.");
      event.currentTarget.reset();
    } catch (error) {
      setPasswordNote(error instanceof Error ? error.message : "Could not change the password");
    }
  };

  return (
    <div className="bg-white text-slate-900">
      <div className="mx-auto max-w-[1080px] px-5 pt-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">subscribeBhook</p>
      </div>
      <SubscribeMap selected={country} onSelect={pickCountry} />
      <section className="mx-auto max-w-[1080px] px-5 pb-14 sm:px-6 sm:pb-16">
        <h1 className="text-[clamp(1.9rem,5vw,2.25rem)] font-bold leading-tight text-slate-900">Subscribe to TourBhook</h1>
        <p className="mt-4 max-w-3xl text-base leading-6 text-slate-600">
          Pay the Voyager subscription on this page. Prices follow the country you are viewing from, and they update if you change the country. The plan price is exclusive of 18% GST and a 0.1% platform fee. Both are added before payment.
        </p>

        <div className="mt-8 max-w-sm">
          <label htmlFor="price-country" className="text-sm font-semibold text-slate-900">Country for prices</label>
          <div className="relative mt-2">
            <select
              id="price-country"
              value={country}
              onChange={(event) => pickCountry(event.target.value)}
              className="block min-h-11 w-full appearance-none rounded-[14px] border border-slate-200 bg-white py-2 pl-5 pr-9 text-sm font-medium"
            >
              {PRICE_COUNTRIES.map(({ code, name }) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
          </div>
          {fallback ? (
            <p className="mt-2 text-sm text-slate-500">This country is not in the price book, so United States prices are shown.</p>
          ) : null}
        </div>

        <div role="tablist" aria-label="Subscription plans" className="mt-8 flex flex-wrap gap-2">
          {PLAN_IDS.map((id, index) => (
            <button
              key={id}
              ref={(node) => { tabs.current[index] = node; }}
              id={`plan-tab-${id}`}
              type="button"
              role="tab"
              tabIndex={planIndex === index ? 0 : -1}
              aria-controls="plan-prices"
              aria-selected={planIndex === index}
              onClick={() => setPlanIndex(index)}
              onKeyDown={(event) => {
                const next = event.key === "ArrowRight" ? (index + 1) % PLAN_IDS.length
                  : event.key === "ArrowLeft" ? (index + PLAN_IDS.length - 1) % PLAN_IDS.length
                  : event.key === "Home" ? 0
                  : event.key === "End" ? PLAN_IDS.length - 1
                  : null;
                if (next === null) return;
                event.preventDefault();
                setPlanIndex(next);
                tabs.current[next]?.focus();
              }}
              className={`min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${planIndex === index ? "bg-slate-900 text-white dark:bg-teal-600" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              {offer.plans[index]!.label}
            </button>
          ))}
        </div>

        <div id="plan-prices" role="tabpanel" aria-labelledby={`plan-tab-${selected.plan}`} className="mt-6 max-w-xl rounded-3xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-2xl font-bold text-slate-900">{selected.label}</h2>
          <p className="mt-2 text-slate-600">{selected.quota}</p>
          <dl aria-live="polite" className="mt-4 space-y-2 text-sm text-slate-700">
            {[
              ["Plan price", selected.rangeHighLabel ? `${selected.baseLabel} – ${selected.rangeHighLabel}` : selected.baseLabel],
              ["GST 18%", selected.gstLabel],
              ["Platform fee 0.1%", selected.platformLabel],
              ["Total", selected.totalLabel],
            ].map(([label, value]) => (
              <div key={label} className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-3 ${label === "Total" ? "font-semibold text-slate-900" : ""}`}>
                <dt>{label}</dt>
                <dd className="text-right tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {selected.rangeHighLabel ? (
            <p className="mt-3 text-sm text-slate-600">The subscription book lists a lifetime range for this country. Checkout uses the lower amount.</p>
          ) : null}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-[1080px] gap-8 px-5 py-12 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:py-16">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Pay for the subscription</h2>
            <p className="mt-4 max-w-xl text-slate-600">
              Enter your name, email, and phone number, then the code we email to you. After Razorpay confirms the payment, this page shows the app download link, sign-in steps, and a temporary password.
            </p>
          </div>
          {paid ? (
            <div className="self-start rounded-3xl border border-slate-200 bg-white p-6">
              <h3 className="text-xl font-bold text-slate-900">Payment confirmed</h3>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  Download TourBhook on Android from{" "}
                  <a className="font-semibold text-teal-700 underline" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Google Play</a>.
                  The iOS App Store listing is not published yet.
                </li>
                <li>Open the app and sign in with <span className="font-semibold">{paid.email}</span> and this temporary password.</li>
                <li>After you sign in, change the password. You can also change it in the form below.</li>
              </ol>
              <p className="mt-4 rounded-2xl bg-slate-900 px-4 py-3 font-mono text-lg text-white">{paid.temporaryPassword}</p>
              <p className="mt-3 text-sm text-slate-500">
                {paid.emailed ? "The same details were sent to your email." : "Save this password now. It is shown on this page after payment."}
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 self-start rounded-3xl border border-slate-200 bg-white p-6">
              <div>
                <p className="font-semibold text-slate-900">{selected.label} · {offer.countryName}</p>
                <p className="mt-2 text-sm text-slate-600">
                  Total: <strong className="text-slate-900">{selected.totalLabel}</strong>, including GST and the platform fee.
                </p>
              </div>
              <label className="grid gap-2 text-sm font-semibold text-slate-900">
                Full name
                <input name="name" required maxLength={200} className={fieldClass} />
              </label>
              <div className="grid gap-2">
                <label htmlFor="subscriber-email" className="text-sm font-semibold text-slate-900">Email</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    ref={emailInput}
                    id="subscriber-email"
                    name="email"
                    type="email"
                    required
                    maxLength={320}
                    readOnly={sendingCode}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setEmailCode("");
                      setCodeNote("");
                    }}
                    className={fieldClass}
                  />
                  <button type="button" onClick={sendCode} disabled={sendingCode || pending} className="min-h-11 shrink-0 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-60">
                    {sendingCode ? "Sending" : "Send code"}
                  </button>
                </div>
                {codeNote ? <p className="text-sm text-slate-600" role="status">{codeNote}</p> : null}
              </div>
              <label className="grid gap-2 text-sm font-semibold text-slate-900">
                Email code
                <input
                  name="emailCode"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  readOnly={sendingCode}
                  title="Enter the 6-digit code from your email"
                  placeholder="6-digit code"
                  value={emailCode}
                  onChange={(event) => setEmailCode(event.target.value.replace(/\D+/g, ""))}
                  className={fieldClass}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <label className="grid gap-2 text-sm font-semibold text-slate-900">
                  Country code
                  <select className={fieldClass} value={dialCode} onChange={(event) => setDialCode(event.target.value)}>
                    {DIAL_CODES.map(([code, dial]) => (
                      <option key={`${code}-${dial}`} value={dial}>{dial}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-slate-900">
                  Phone number
                  <input name="phone" inputMode="numeric" required className={fieldClass} />
                </label>
              </div>
              <button type="submit" disabled={pending || sendingCode} className="min-h-11 w-full cursor-pointer rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60 dark:bg-teal-600!">
                {pending ? "Please wait" : `Pay ${selected.totalLabel}`}
              </button>
              {feedback ? <p className="text-sm text-slate-700" role="status">{feedback}</p> : null}
            </form>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1080px] px-5 py-12 sm:px-6 lg:py-16">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Change password</h2>
        <p className="mt-3 max-w-2xl text-slate-600">After you sign in with the temporary password, you can set a new password here.</p>
        <form onSubmit={changePassword} className="mt-6 grid max-w-xl gap-4">
          <input name="accountEmail" type="email" required placeholder="Email" className={fieldClass} />
          <input name="currentPassword" type="password" required placeholder="Current password" className={fieldClass} />
          <input name="newPassword" type="password" required minLength={8} placeholder="New password" className={fieldClass} />
          <button type="submit" className="min-h-11 cursor-pointer rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white dark:bg-teal-600">Update password</button>
          {passwordNote ? <p className="text-sm text-slate-700" role="status">{passwordNote}</p> : null}
        </form>
      </section>
    </div>
  );
}
