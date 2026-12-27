import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createCheckoutSession } from "../../../shared/checkoutSession.js";
import { postJson } from "../api";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.tourbhookmobile";

type PlanQuote = {
  plan: "monthly" | "annual" | "lifetime";
  label: string;
  quota: string;
  currency: string;
  baseLabel: string;
  gstLabel: string;
  platformLabel: string;
  totalLabel: string;
  rangeHighLabel: string | null;
};

type Offer = {
  country: string;
  countryName: string;
  fallback: boolean;
  plans: PlanQuote[];
  dialCodes: [string, string][];
};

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

const COUNTRIES = [
  ["IN", "India"], ["US", "United States"], ["EU", "Europe / Eurozone"], ["SG", "Singapore"],
  ["BN", "Brunei"], ["AE", "United Arab Emirates"], ["MY", "Malaysia"], ["TH", "Thailand"],
  ["ID", "Indonesia"], ["PH", "Philippines"], ["VN", "Vietnam"], ["KH", "Cambodia"],
  ["LA", "Laos"], ["MM", "Myanmar"], ["TL", "Timor-Leste"], ["CA", "Canada"],
  ["ZA", "South Africa"], ["MU", "Mauritius"], ["MV", "Maldives"], ["EG", "Egypt"],
  ["LK", "Sri Lanka"], ["NP", "Nepal"], ["BT", "Bhutan"],
] as const;

export function SubscribeBhook() {
  const [country, setCountry] = useState("IN");
  const [offer, setOffer] = useState<Offer | null>(null);
  const [plan, setPlan] = useState<"monthly" | "annual" | "lifetime">("annual");
  const [dialCode, setDialCode] = useState("+91");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [paid, setPaid] = useState<{ email: string; temporaryPassword: string; emailed: boolean } | null>(null);
  const [passwordNote, setPasswordNote] = useState("");
  const countryPicked = useRef(false);

  useEffect(() => {
    let ignore = false;
    setOffer(null);
    fetch(`/api/subscription-offer?country=${encodeURIComponent(country)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok || data?.country !== country || !Array.isArray(data?.plans)) {
          throw new Error("Could not load subscription prices.");
        }
        return data as Offer;
      })
      .then((data) => {
        if (!ignore) setOffer(data);
      })
      .catch(() => {
        if (!ignore) {
          setOffer(null);
          setFeedback("Could not load subscription prices.");
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]);

  useEffect(() => {
    let ignore = false;
    fetch("/api/subscription-offer")
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.country) return null;
        return data;
      })
      .then((data) => {
        if (ignore || !data || countryPicked.current) return;
        setCountry(data.country);
        const match = (data.dialCodes as [string, string][] | undefined)?.find(([code]) => code === data.detectedCountry || code === data.country);
        if (match) setDialCode(match[1]);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const offerMatches = Boolean(offer && offer.country === country);
  const selected = useMemo(
    () => (offerMatches ? offer?.plans.find((item) => item.plan === plan) || null : null),
    [offer, offerMatches, plan],
  );

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setFeedback("");
    setPending(true);
    try {
      if (!offer || offer.country !== country || !selected) {
        throw new Error("Wait for the prices for the selected country.");
      }
      const phone = String(data.get("phone") || "").replace(/\D+/g, "");
      const place = await deviceLocation();
      const order = await postJson("/api/subscription-orders", {
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        phone,
        dialCode,
        plan,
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
    <div className="bg-white">
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">subscribeBhook</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Subscribe to TourBhook</h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          Pay the Voyager subscription on this page. Prices follow the country you are viewing from, and they update if you change the country. The plan price is exclusive of 18% GST and a 0.1% platform fee. Both are added before payment.
        </p>

        <div className="mt-8 max-w-sm">
          <label htmlFor="price-country" className="text-sm font-semibold text-slate-900">Country for prices</label>
          <select
            id="price-country"
            className={`${fieldClass} mt-2`}
            value={country}
            onChange={(event) => {
              countryPicked.current = true;
              setCountry(event.target.value);
            }}
          >
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
          {offer?.fallback ? (
            <p className="mt-2 text-sm text-slate-500">This country is not in the price book, so United States prices are shown.</p>
          ) : null}
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Subscription plans">
          {(["monthly", "annual", "lifetime"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={plan === id}
              onClick={() => setPlan(id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${plan === id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {id === "monthly" ? "Monthly" : id === "annual" ? "Annual" : "Lifetime"}
            </button>
          ))}
        </div>

        {!selected ? (
          <p className="mt-6 text-sm text-slate-500">Updating prices for the selected country.</p>
        ) : null}

        {selected ? (
          <div className="mt-6 max-w-xl rounded-3xl border border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-900">{selected.label}</h2>
            <p className="mt-2 text-slate-600">{selected.quota}</p>
            <dl className="mt-4 space-y-2 text-sm text-slate-700">
              <div className="flex justify-between gap-4"><dt>Plan price</dt><dd>{selected.baseLabel}{selected.rangeHighLabel ? ` – ${selected.rangeHighLabel}` : ""}</dd></div>
              <div className="flex justify-between gap-4"><dt>GST 18%</dt><dd>{selected.gstLabel}</dd></div>
              <div className="flex justify-between gap-4"><dt>Platform fee 0.1%</dt><dd>{selected.platformLabel}</dd></div>
              <div className="flex justify-between gap-4 font-semibold text-slate-900"><dt>Total</dt><dd>{selected.totalLabel}</dd></div>
            </dl>
            {selected.rangeHighLabel ? (
              <p className="mt-3 text-sm text-slate-500">The subscription book lists a lifetime range for this country. Checkout uses the lower amount.</p>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Pay for the subscription</h2>
            <p className="mt-4 text-slate-600">
              Enter your name, email, phone number, and country code. After Razorpay confirms the payment, this page shows the app download link, sign-in steps, and a temporary password.
            </p>
          </div>
          {paid ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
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
            <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6">
              <label className="grid gap-2 text-sm font-semibold text-slate-900">
                Full name
                <input name="name" required maxLength={200} className={fieldClass} />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-slate-900">
                Email
                <input name="email" type="email" required maxLength={320} className={fieldClass} />
              </label>
              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <label className="grid gap-2 text-sm font-semibold text-slate-900">
                  Country code
                  <select className={fieldClass} value={dialCode} onChange={(event) => setDialCode(event.target.value)}>
                    {(offer?.dialCodes || [["IN", "+91"]]).map(([code, dial]) => (
                      <option key={`${code}-${dial}`} value={dial}>{dial}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-slate-900">
                  Phone number
                  <input name="phone" inputMode="numeric" required className={fieldClass} />
                </label>
              </div>
              <button type="submit" disabled={pending || !selected} className="rounded-full bg-teal-600 px-6 py-3 font-semibold text-white disabled:opacity-60">
                {pending ? "Please wait" : `Pay ${selected?.totalLabel || ""}`}
              </button>
              {feedback ? <p className="text-sm text-slate-700" role="status">{feedback}</p> : null}
            </form>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Change password</h2>
        <p className="mt-3 max-w-2xl text-slate-600">After you sign in with the temporary password, you can set a new password here.</p>
        <form onSubmit={changePassword} className="mt-6 grid max-w-xl gap-4">
          <input name="accountEmail" type="email" required placeholder="Email" className={fieldClass} />
          <input name="currentPassword" type="password" required placeholder="Current password" className={fieldClass} />
          <input name="newPassword" type="password" required minLength={8} placeholder="New password" className={fieldClass} />
          <button type="submit" className="rounded-full bg-slate-900 px-6 py-3 font-semibold text-white">Update password</button>
          {passwordNote ? <p className="text-sm text-slate-700" role="status">{passwordNote}</p> : null}
        </form>
      </section>
    </div>
  );
}
