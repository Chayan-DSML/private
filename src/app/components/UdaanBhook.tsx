import { FormEvent, useState } from "react";
import { createCheckoutSession } from "../../../shared/checkoutSession.js";
import { CONTENT_LANGUAGES } from "../../../shared/contentLanguages.js";
import { postForm, postJson } from "../api";

const ELIGIBILITY = [
  ["Nano", "99–999"],
  ["Micro", "1,000–9,999"],
  ["Middle", "10,000–99,999"],
  ["Upper 1", "1,00,000–1,99,999"],
  ["Upper 2", "2,00,000–2,99,999"],
  ["Upper 3", "3,00,000–3,99,999"],
  ["Upper 4", "4,00,000–4,99,999"],
  ["Higher", "5,00,000+"],
] as const;

const REWARDS = [
  { tier: "Nano", target: "2,500", range: "1,750–2,000", reward: "", low: 1750, high: 2000, goal: 2500 },
  { tier: "Micro", target: "5,000", range: "3,713–3,787", reward: "BANGE Travel Backpack", low: 3713, high: 3787, goal: 5000 },
  { tier: "Middle", target: "10,000", range: "7,425–7,575", reward: "MOKOBARA The Transit Backpack 2.0 30L", low: 7425, high: 7575, goal: 10000 },
  { tier: "Upper 1", target: "15,000", range: "11,138–11,362", reward: "MOKOBARA Transit Cabin Pro 15.6 Inch Laptop Trolley Bag 56cm 40L Blue", low: 11138, high: 11362, goal: 15000 },
  { tier: "Upper 2", target: "25,000", range: "18,563–18,937", reward: "Two-week sponsored international trip to one South Asian destination: Nepal, Sri Lanka, or Bhutan", low: 18563, high: 18937, goal: 25000 },
  { tier: "Upper 3", target: "50,000", range: "37,125–37,875", reward: "Two-week sponsored trip to Thailand", low: 37125, high: 37875, goal: 50000 },
  { tier: "Upper 4", target: "75,000", range: "55,688–56,812", reward: "Two-week sponsored trip to Vietnam", low: 55688, high: 56812, goal: 75000 },
  { tier: "Higher", target: "1,00,000+", range: "74,250–75,750", reward: "Two-week sponsored trip: one week in Kuala Lumpur and one week in Singapore", low: 74250, high: 75750, goal: 100000 },
] as const;

const STEPS = [
  ["Apply with your Instagram profile", "Use the website registration form to share your Instagram handle, two different preferred content languages, a sample Reel, and recent Instagram Insights. Registration includes a fee of ₹11."],
  ["Get approved and learn the app", "TourBhook reviews your Instagram profile and follower count. If you’re shortlisted, the team confirms your tier and start date and shares the product walkthrough, feature checklist, and your referral link and code."],
  ["Publish in your own voice", "Start creating content on your confirmed start date. From that date, you have 21 days to show real travel use cases in your own language. Share your referral link or code so viewers can use your unique code when purchasing on TourBhook."],
  ["Track referrals and submit your posts", "No link submission is required. Tag TourBhook on Instagram when you publish each challenge post, and keep the post public for at least six months. TourBhook verifies the results before announcing the winners."],
] as const;

const FAQS: { q: string; a: string[] }[] = [
  {
    q: "What counts as a verified referral purchase, and how are app downloads and Instagram follows tracked?",
    a: [
      "A new user counts once toward your reward target when they enter your unique referral code at sign-up and successfully pay for a TourBhook subscription. The ₹149, ₹1,199 and ₹6,999 plans all qualify, as do subscriptions purchased at the applicable local plan price outside India.",
      "The reward target counts paid subscriptions. TourBhook tracks verified Instagram follows separately using the Instagram account connected through the app’s “Connect your Instagram account” feature.",
    ],
  },
  {
    q: "Which TourBhook plans count, and is there a minimum purchase amount?",
    a: [
      "Any TourBhook subscription plan qualifies when a new user signs up with your referral code and pays directly through the TourBhook platform. There is no separate minimum purchase amount. A discounted subscription also qualifies once the user successfully pays the final plan price directly through TourBhook.",
      "Payments made to a third-party company or individual are ineligible. After a successful payment through TourBhook, the subscription activates on the user’s TourBhook account.",
    ],
  },
  {
    q: "Can existing TourBhook users make qualifying purchases, and can one buyer count more than once?",
    a: ["Only new TourBhook users are eligible. Each eligible buyer counts once toward the reward target, even if they make multiple purchases."],
  },
  {
    q: "Where does a new user enter my referral code?",
    a: ["During sign-up in the TourBhook app, enter the creator’s code in the “Do you have a referral code?” field. If you use Google Sign-In, this field does not appear, so you cannot enter a referral code. The referral counts toward the creator’s reward target once the new user completes a paid subscription."],
  },
  {
    q: "What happens to my referral count if a purchase is cancelled, refunded, or disputed?",
    a: ["Cancelled, refunded, or disputed purchases are ineligible. Your referral count updates after the refund period ends, and you’ll receive an update if a purchase is excluded."],
  },
  {
    q: "Where can I track my verified referral purchases, and when are the counts updated?",
    a: ["You’ll receive an email as soon as a referred purchase is completed. Your verified referral count will be updated in accordance with TourBhook’s Terms and Conditions."],
  },
  {
    q: "What can I do if a qualifying purchase is missing from my referral count?",
    a: ["Your referral count updates automatically. A qualifying purchase is credited to you only if the buyer entered your unique referral code when signing up."],
  },
  {
    q: "What’s the difference between my tier’s target and the Average Expectations range, and what’s the exact minimum I need to qualify?",
    a: [],
  },
  {
    q: "Does every creator who reaches the minimum receive the tier reward, or are there limited winners?",
    a: [],
  },
  {
    q: "When and how are cash rewards paid?",
    a: [],
  },
  {
    q: "What expenses are covered by the sponsored trip, and which costs do I pay?",
    a: [],
  },
  {
    q: "How are the closest near misses selected for TourBhook merchandise, and what happens if creators tie for the last spot?",
    a: [],
  },
  {
    q: "When will I hear if I’m shortlisted, and when does my 21-day challenge start and end?",
    a: [],
  },
  {
    q: "How many posts or reels do I need to publish, and are there required formats or platforms?",
    a: [],
  },
  {
    q: "How and when do I submit my published post links?",
    a: [
      "No link submission is required. Tag TourBhook on Instagram when you publish each challenge post. Keep the post public and visible to everyone, including TourBhook, for at least six months from the date you publish it. If you delete, archive, remove, or otherwise make the post unavailable to the public before the six months are up, the post becomes invalid and all referral counts attributed to it are disqualified, including any already credited.",
      "After the 21-day challenge ends, TourBhook will monitor your published challenge content for six months. We will compile a performance report and review how your content performed and grew over that period.",
    ],
  },
  {
    q: "When will TourBhook confirm the final referral counts and announce the results?",
    a: [],
  },
];

const COLUMN_HELP = {
  "Creator tier": "The challenge category for a creator, based on the Instagram follower count on the profile page.",
  "Instagram followers": "The follower count shown on the creator’s Instagram profile page. This count decides the creator tier.",
  "Verified purchasers target": "The published verified-purchaser goal for that tier. A verified purchaser is a new user who completes a purchase on TourBhook using the creator’s unique referral code.",
  "Average Expectations": "The expected range of verified purchasers for that tier. A creator qualifies for the tier reward when the count reaches the lower end of this range or higher.",
  Reward: "The prize for creators in that tier who meet the qualification minimum.",
} as const;

function ColumnHead({
  label,
  open,
  onToggle,
}: {
  label: keyof typeof COLUMN_HELP;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {label}
      <button
        type="button"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/70 text-[10px] font-bold leading-none text-white"
        aria-label={`What ${label} means`}
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
      >
        i
      </button>
    </span>
  );
}

function ColumnHelp({ label }: { label: keyof typeof COLUMN_HELP | null }) {
  if (!label) return null;
  return (
    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600" role="status">
      <span className="font-semibold text-slate-900">{label}. </span>
      {COLUMN_HELP[label]}
    </p>
  );
}

const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500";
const selectClass = "h-12 w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-sm font-normal text-slate-900 outline-none focus:border-teal-500";

type PaidFee = {
  feeId: string;
  orderId: string;
  paymentId: string;
  signature: string;
};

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

function payRegistrationFee(order: {
  keyId: string;
  amountPaise: number;
  orderId: string;
  feeId: string;
}, name: string, email: string, onLatePayment: (fee: PaidFee) => void) {
  return new Promise<PaidFee | null>((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("Could not open the payment window"));
      return;
    }
    const session = createCheckoutSession();
    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amountPaise,
      currency: "INR",
      name: "TourBhook",
      description: "udaanBhook registration fee",
      order_id: order.orderId,
      prefill: { name, email },
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const result = session.paymentSucceeded();
        if (result === "ignored") return;
        const paid = {
          feeId: order.feeId,
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        };
        if (result === "late") onLatePayment(paid);
        else resolve(paid);
      },
      modal: {
        ondismiss: () => {
          const outcome = session.dismissed();
          if (outcome === "failed") {
            reject(new Error("Payment did not go through. You can try again."));
            return;
          }
          if (outcome === "cancelled") resolve(null);
        },
      },
    });
    checkout.on("payment.failed", () => {
      session.paymentFailed();
    });
    checkout.open();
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

export function UdaanBhook() {
  const [tier, setTier] = useState(0);
  const [reward, setReward] = useState(0);
  const [eligibilityHelp, setEligibilityHelp] = useState<"Creator tier" | "Instagram followers" | null>(null);
  const [rewardsHelp, setRewardsHelp] = useState<"Creator tier" | "Verified purchasers target" | "Average Expectations" | "Reward" | null>(null);
  const [openFaq, setOpenFaq] = useState(-1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [language, setLanguage] = useState("");
  const [secondLanguage, setSecondLanguage] = useState("");
  const [paidFee, setPaidFee] = useState<PaidFee | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    setFeedback("");
    setSubmitting(true);
    try {
      const place = await deviceLocation();
      data.set("latitude", String(place.latitude));
      data.set("longitude", String(place.longitude));
      let fee = paidFee;
      if (!fee) {
        const order = await postJson("/api/creator-fee-orders", {
          email,
          latitude: place.latitude,
          longitude: place.longitude,
        });
        const ready = await loadRazorpay();
        if (!ready) throw new Error("Could not open the payment window");
        setSubmitting(false);
        const captured = { current: null as PaidFee | null };
        let checkoutClosed = false;
        fee = await payRegistrationFee(order, name, email, (paid) => {
          captured.current = paid;
          setPaidFee(paid);
          if (checkoutClosed) {
            setFeedback("The ₹11 fee is paid. Submit the application to finish.");
          }
        });
        checkoutClosed = true;
        fee = fee || captured.current;
        if (!fee) {
          setFeedback("The ₹11 registration fee is required.");
          return;
        }
        setPaidFee(fee);
        setSubmitting(true);
      }
      data.set("feeId", fee.feeId);
      data.set("razorpayOrderId", fee.orderId);
      data.set("razorpayPaymentId", fee.paymentId);
      data.set("razorpaySignature", fee.signature);
      await postForm("/api/creator-applications", data);
      form.reset();
      setLanguage("");
      setSecondLanguage("");
      setPaidFee(null);
      setFeedback("Application received. The ₹11 fee is paid. We will reply by email.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not send the application");
    } finally {
      setSubmitting(false);
    }
  };

  const chosen = REWARDS[reward];

  return (
    <div className="animate-in fade-in duration-500">
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold md:text-6xl">udaanBhook</h1>
          <p className="mt-4 text-xl font-semibold text-teal-200 md:text-2xl">TourBhook’s 21-Day Creator Challenge</p>
          <p className="mt-4 text-lg text-slate-300">
            Show your audience how you use TourBhook to plan a trip. Share your referral code and compete for your tier’s reward.
          </p>
          <a href="#register" className="mt-8 inline-flex rounded-full bg-[#00d2eb] px-6 py-3 font-bold text-slate-900 transition hover:bg-[#7ae7f5]">
            Apply
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Why udaanBhook?</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
          udaan means flight. Bhook is the hunger to explore. Together, they capture the urge to go somewhere new and bring back a story worth sharing.
        </p>
        <h2 className="mt-14 text-3xl font-bold text-slate-900">Why join the challenge?</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Learn TourBhook hands-on.", "Try the app and turn real trip-planning problems into demos your audience can use."],
            ["Create in your own voice.", "Show what works for you, in the language your audience connects with."],
            ["See the impact of your content.", "Track your referrals over 21 days and compete for your tier’s reward."],
          ].map(([title, body]) => (
            <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="font-bold text-slate-900">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-slate-900">How to participate?</h2>
          <div
            className="mx-auto mt-8 flex aspect-video w-full max-w-xl items-center justify-center rounded-2xl border border-slate-200 bg-slate-900 text-slate-300"
            role="img"
            aria-label="Video"
          >
            <p className="text-sm font-semibold uppercase tracking-widest">Video</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Creator tier eligibility</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Creator tier" open={eligibilityHelp === "Creator tier"} onToggle={() => setEligibilityHelp((value) => value === "Creator tier" ? null : "Creator tier")} /></th>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Instagram followers" open={eligibilityHelp === "Instagram followers"} onToggle={() => setEligibilityHelp((value) => value === "Instagram followers" ? null : "Instagram followers")} /></th>
              </tr>
            </thead>
            <tbody>
              {ELIGIBILITY.map(([name, followers], index) => {
                const selected = tier === index;
                return (
                  <tr
                    key={name}
                    className={`cursor-pointer border-t border-slate-200 transition-colors ${selected ? "bg-teal-50" : "bg-white hover:bg-slate-50"}`}
                    aria-selected={selected}
                    onClick={() => setTier(index)}
                  >
                    <th scope="row" className="px-4 py-4 font-semibold text-slate-900">
                      <button type="button" className="text-left" aria-pressed={selected} onClick={() => setTier(index)}>
                        {name}
                      </button>
                    </th>
                    <td className="px-4 py-4 text-slate-700">{followers}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ColumnHelp label={eligibilityHelp} />
        <p className="mt-4 text-sm font-semibold text-teal-700" aria-live="polite">
          {ELIGIBILITY[tier][0]}: {ELIGIBILITY[tier][1]} Instagram followers
        </p>
      </section>

      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-slate-900">How to apply?</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-2">
            {STEPS.map(([title, body], index) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-xs font-bold uppercase tracking-widest text-teal-600">{index + 1}</div>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Targets & Rewards</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-slate-600">
          <p>During the 21-day challenge, each verified user counts once toward your goal when they complete a purchase on TourBhook using your unique referral code. A download, sign-up, or Instagram follow alone does not count.</p>
          <p>You qualify for your tier’s reward when your count reaches the lower end of its Average Expectations range or higher. For Nano, the minimum is 1,750 verified purchasers. For Micro, the minimum is 3,713 verified purchasers.</p>
        </div>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Creator tier" open={rewardsHelp === "Creator tier"} onToggle={() => setRewardsHelp((value) => value === "Creator tier" ? null : "Creator tier")} /></th>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Verified purchasers target" open={rewardsHelp === "Verified purchasers target"} onToggle={() => setRewardsHelp((value) => value === "Verified purchasers target" ? null : "Verified purchasers target")} /></th>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Average Expectations" open={rewardsHelp === "Average Expectations"} onToggle={() => setRewardsHelp((value) => value === "Average Expectations" ? null : "Average Expectations")} /></th>
                <th scope="col" className="px-4 py-3 font-semibold"><ColumnHead label="Reward" open={rewardsHelp === "Reward"} onToggle={() => setRewardsHelp((value) => value === "Reward" ? null : "Reward")} /></th>
              </tr>
            </thead>
            <tbody>
              {REWARDS.map((row, index) => {
                const selected = reward === index;
                const start = (row.low / row.goal) * 100;
                const width = ((row.high - row.low) / row.goal) * 100;
                return (
                  <tr
                    key={row.tier}
                    className={`cursor-pointer border-t border-slate-200 align-top transition-colors ${selected ? "bg-teal-50" : "bg-white hover:bg-slate-50"}`}
                    onClick={() => setReward(index)}
                  >
                    <th scope="row" className="px-4 py-4 font-semibold text-slate-900">
                      <button type="button" className="text-left" aria-pressed={selected} onClick={() => setReward(index)}>
                        {row.tier}
                      </button>
                    </th>
                    <td className="px-4 py-4 text-slate-700">{row.target}</td>
                    <td className="px-4 py-4 text-slate-700">
                      <div>{row.range}</div>
                      {selected ? (
                        <div className="relative mt-2 h-2 w-40 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                          <span
                            className="absolute top-0 h-full rounded-full bg-teal-500 motion-safe:transition-all motion-safe:duration-700"
                            style={{ left: `${start}%`, width: `${Math.max(width, 1.5)}%` }}
                          />
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{row.reward || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ColumnHelp label={rewardsHelp} />
        <p className="mt-4 text-sm font-semibold text-teal-700" aria-live="polite">
          {chosen.reward ? `${chosen.tier}: ${chosen.reward}. Average Expectations ${chosen.range}.` : `${chosen.tier}: Average Expectations ${chosen.range}.`}
        </p>
        <h3 className="mt-12 text-2xl font-bold text-slate-900">TourBhook merchandise</h3>
        <p className="mt-4 max-w-3xl text-slate-600">
          In each tier, up to five creators below the reward eligibility minimum receive TourBhook merchandise. The creators closest to that minimum rank first. Merchandise is reserved for creators who fall short of the cash or trip reward.
        </p>
      </section>

      <section id="register" className="scroll-mt-24 bg-slate-50 px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Register</h2>
            <p className="mt-4 text-slate-600">
              Use this form to share your Instagram handle, two different preferred content languages, a sample Reel, and recent Instagram Insights. Registration includes a fee of ₹11. Location access is required before it can send.
            </p>
          </div>
          <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="creator-name" className="text-sm font-semibold text-slate-900">Full name (as per PAN Card)</label>
                <input id="creator-name" name="name" autoComplete="name" required maxLength={200} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="creator-email" className="text-sm font-semibold text-slate-900">Email address</label>
                <input id="creator-email" name="email" type="email" autoComplete="email" required maxLength={320} className={fieldClass} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="instagram-profile" className="text-sm font-semibold text-slate-900">Instagram handle</label>
                <input id="instagram-profile" name="instagramHandle" pattern="@?[A-Za-z0-9._]{1,30}" placeholder="@yourhandle" autoCapitalize="none" spellCheck={false} required maxLength={31} className={fieldClass} />
              </div>
              <div className="grid min-w-0 gap-2">
                <label htmlFor="content-language" className="flex min-h-10 items-end text-sm font-semibold leading-5 text-slate-900">Preferred content language</label>
                <div className="relative min-w-0">
                  <select
                    id="content-language"
                    name="contentLanguage"
                    required
                    value={language}
                    onChange={(event) => {
                      const next = event.target.value;
                      setLanguage(next);
                      if (next === secondLanguage) setSecondLanguage("");
                    }}
                    className={selectClass}
                  >
                    <option value="">Select a language</option>
                    {CONTENT_LANGUAGES.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">▾</span>
                </div>
              </div>
              <div className="grid min-w-0 gap-2">
                <label htmlFor="content-language-2" className="flex min-h-10 items-end text-sm font-semibold leading-5 text-slate-900">Second preferred language</label>
                <div className="relative min-w-0">
                  <select
                    id="content-language-2"
                    name="contentLanguage2"
                    required
                    aria-describedby="second-language-help"
                    value={secondLanguage}
                    onChange={(event) => setSecondLanguage(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select a language</option>
                    {CONTENT_LANGUAGES.filter((name) => name !== language).map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">▾</span>
                </div>
              </div>
              <p id="second-language-help" className="text-xs text-slate-500 sm:col-span-2">Choose a language different from the first.</p>
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="sample-reel" className="text-sm font-semibold text-slate-900">Sample Reel link</label>
                <input id="sample-reel" name="sampleReelUrl" type="url" placeholder="https://www.instagram.com/reel/…" required maxLength={500} className={fieldClass} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="instagram-insights" className="text-sm font-semibold text-slate-900">Recent Instagram Insights</label>
                <input id="instagram-insights" name="instagramInsights" type="file" accept=".png,.jpg,.jpeg,.pdf" aria-describedby="insights-help" required className={`${fieldClass} file:mr-4 file:rounded-full file:border-0 file:bg-teal-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white`} />
                <small id="insights-help" className="text-xs text-slate-500">Upload a screenshot or PDF of your recent Insights.</small>
              </div>
            </div>
            <button type="submit" disabled={submitting} className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
              {submitting ? "Submitting…" : paidFee ? "Submit application" : "Pay ₹11 and register"}
            </button>
            <p role="status" className="text-sm text-slate-700">{feedback}</p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Frequently asked questions</h2>
        <ol className="mt-6 list-decimal space-y-0 divide-y divide-slate-200 border-y border-slate-200 pl-6">
          {FAQS.map((item, index) => {
            const open = openFaq === index;
            const hasAnswer = item.a.length > 0;
            return (
              <li key={item.q} className="py-5">
                {hasAnswer ? (
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-4 text-left"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : index)}
                  >
                    <span className="font-semibold text-slate-900">{item.q}</span>
                    <span className="text-teal-600" aria-hidden="true">{open ? "–" : "+"}</span>
                  </button>
                ) : (
                  <p className="font-semibold text-slate-900">{item.q}</p>
                )}
                {open && hasAnswer ? (
                  <div className="mt-3 space-y-3">
                    {item.a.map((paragraph) => (
                      <p key={paragraph} className="text-sm leading-relaxed text-slate-600">{paragraph}</p>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
