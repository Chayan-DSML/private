import { FormEvent, useState } from "react";
import { postForm } from "../api";

const ELIGIBILITY = [
  ["Micro", "1,000–9,999"],
  ["Middle", "10,000–99,999"],
  ["Upper 1", "1,00,000–1,99,999"],
  ["Upper 2", "2,00,000–2,99,999"],
  ["Upper 3", "3,00,000–3,99,999"],
  ["Upper 4", "4,00,000–4,99,999"],
  ["Higher", "5,00,000+"],
] as const;

const REWARDS = [
  { tier: "Micro", target: "5,000", range: "3,713–3,787", reward: "BANGE Travel Backpack", low: 3713, high: 3787, goal: 5000 },
  { tier: "Middle", target: "10,000", range: "7,425–7,575", reward: "MOKOBARA The Transit Backpack 2.0 30L", low: 7425, high: 7575, goal: 10000 },
  { tier: "Upper 1", target: "15,000", range: "11,138–11,362", reward: "MOKOBARA Transit Cabin Pro 15.6 Inch Laptop Trolley Bag 56cm 40L Blue", low: 11138, high: 11362, goal: 15000 },
  { tier: "Upper 2", target: "25,000", range: "18,563–18,937", reward: "Two-week sponsored international trip to one South Asian destination: Nepal, Sri Lanka, or Bhutan", low: 18563, high: 18937, goal: 25000 },
  { tier: "Upper 3", target: "50,000", range: "37,125–37,875", reward: "Two-week sponsored trip to Thailand", low: 37125, high: 37875, goal: 50000 },
  { tier: "Upper 4", target: "75,000", range: "55,688–56,812", reward: "Two-week sponsored trip to Vietnam", low: 55688, high: 56812, goal: 75000 },
  { tier: "Higher", target: "1,00,000+", range: "74,250–75,750", reward: "Two-week sponsored trip: one week in Kuala Lumpur and one week in Singapore", low: 74250, high: 75750, goal: 100000 },
] as const;

const STEPS = [
  ["Apply with your Instagram profile", "Use the website registration form to share your Instagram handle, preferred content language, a sample Reel, and recent Instagram Insights."],
  ["Get approved and learn the app", "TourBhook reviews your Instagram profile and follower count. If you’re shortlisted, the team confirms your tier and start date and shares the product walkthrough, feature checklist, and your referral link and code."],
  ["Publish in your own voice", "Start creating content on your confirmed start date. From that date, you have 21 days to show real travel use cases in your own language. Share your referral link or code so viewers can use your unique code when purchasing on TourBhook."],
  ["Track referrals and submit your posts", "Check your referral progress during the challenge and submit your published post links before it closes. TourBhook verifies the results before announcing the winners."],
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
    a: ["The target is the benchmark shown for your creator tier. The lower end of your tier’s Average Expectations range is the exact reward eligibility minimum. For example, Micro creators need at least 3,713 verified purchasers. Check Targets & Rewards for the minimum in your tier."],
  },
  {
    q: "Does every creator who reaches the minimum receive the tier reward, or are there limited winners?",
    a: ["Reaching the minimum makes you eligible for your tier’s reward, subject to final verification. TourBhook will confirm whether winner caps apply in the final challenge Terms & Conditions."],
  },
  {
    q: "When and how are cash rewards paid?",
    a: ["TourBhook will email confirmed cash reward recipients with the payout method, any verification steps, and the expected payment timeline after results are finalized."],
  },
  {
    q: "What expenses are covered by the sponsored trip, and which costs do I pay?",
    a: ["The trip duration and destination are listed under Targets & Rewards. TourBhook will confirm which expenses are covered and which you’ll pay before you accept the trip. Check the final Terms & Conditions for coverage details."],
  },
  {
    q: "How are the closest near misses selected for TourBhook merchandise, and what happens if creators tie for the last spot?",
    a: ["Each tier can award merchandise to up to five eligible creators whose verified purchaser counts come closest to the tier’s minimum without reaching it. If creators tie for the last spot, TourBhook will apply the tie-break rule published in the final Terms & Conditions."],
  },
  {
    q: "When will I hear if I’m shortlisted, and when does my 21-day challenge start and end?",
    a: ["If you’re shortlisted, TourBhook will email you at the address you registered with. Your challenge runs for 21 days from the start date confirmed in that email. Follow the dates in your confirmation, including the submission deadline."],
  },
  {
    q: "How many posts or reels do I need to publish, and are there required formats or platforms?",
    a: ["There is no minimum or maximum number of pieces of content. You can publish Instagram Stories, feed posts, or Reels during the challenge. Publish all challenge content on your own Instagram account that TourBhook verified and approved for participation."],
  },
  {
    q: "How and when do I submit my published post links?",
    a: ["Submit your Instagram post and Reel links before your 21-day challenge closes, using the instructions sent by TourBhook. Since Stories expire, follow the submission instructions for saving and sharing proof of each Story before it disappears."],
  },
  {
    q: "When will TourBhook confirm the final referral counts and announce the results?",
    a: ["TourBhook will confirm final referral counts after verifying qualifying purchases and accounting for cancellations, refunds, and disputes. TourBhook will share the results announcement date with participants. TourBhook will track the performance of your challenge content for six months after the 21-day challenge ends."],
  },
];

const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500";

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
  const [openFaq, setOpenFaq] = useState(-1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setFeedback("");
    setSubmitting(true);
    try {
      const place = await deviceLocation();
      data.set("latitude", String(place.latitude));
      data.set("longitude", String(place.longitude));
      await postForm("/api/creator-applications", data);
      form.reset();
      setFeedback("Application received. We will reply by email.");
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
        <div className="mx-auto max-w-[1920px]">
          <h2 className="mx-auto max-w-6xl text-3xl font-bold text-slate-900">How to participate?</h2>
          <div
            className="mx-auto mt-8 flex aspect-video w-full max-w-[1920px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-900 text-slate-300"
            role="img"
            aria-label="Video container, 1920 by 1080"
          >
            <p className="text-sm font-semibold uppercase tracking-widest">1920 × 1080</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">Creator tier eligibility</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Creator tier</th>
                <th scope="col" className="px-4 py-3 font-semibold">Instagram followers</th>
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
          <p>You qualify for your tier’s reward when your count reaches the lower end of its Average Expectations range or higher. For Micro, the minimum is 3,713 verified purchasers.</p>
        </div>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Creator tier</th>
                <th scope="col" className="px-4 py-3 font-semibold">Verified purchasers target</th>
                <th scope="col" className="px-4 py-3 font-semibold">Average Expectations</th>
                <th scope="col" className="px-4 py-3 font-semibold">Reward</th>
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
                    <td className="px-4 py-4 text-slate-700">{row.reward}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm font-semibold text-teal-700" aria-live="polite">
          {chosen.tier}: {chosen.reward}. Average Expectations {chosen.range}.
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
              Use this form to share your Instagram handle, preferred content language, a sample Reel, and recent Instagram Insights. Location access is required before it can send.
            </p>
          </div>
          <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="creator-name" className="text-sm font-semibold text-slate-900">Full name</label>
                <input id="creator-name" name="name" autoComplete="name" required maxLength={200} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="creator-email" className="text-sm font-semibold text-slate-900">Email address</label>
                <input id="creator-email" name="email" type="email" autoComplete="email" required maxLength={320} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="instagram-profile" className="text-sm font-semibold text-slate-900">Instagram handle</label>
                <input id="instagram-profile" name="instagramHandle" pattern="@?[A-Za-z0-9._]{1,30}" placeholder="@yourhandle" autoCapitalize="none" spellCheck={false} required maxLength={31} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="content-language" className="text-sm font-semibold text-slate-900">Preferred content language</label>
                <input id="content-language" name="contentLanguage" required maxLength={80} className={fieldClass} />
              </div>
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
              {submitting ? "Submitting…" : "Submit application"}
            </button>
            <p role="status" className="text-sm text-slate-700">{feedback}</p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <h2 className="text-3xl font-bold text-slate-900">FAQs</h2>
        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {FAQS.map((item, index) => {
            const open = openFaq === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : index)}
                >
                  <span className="font-semibold text-slate-900">{item.q}</span>
                  <span className="text-teal-600" aria-hidden="true">{open ? "–" : "+"}</span>
                </button>
                {open ? (
                  <div className="space-y-3 pb-5">
                    {item.a.map((paragraph) => (
                      <p key={paragraph} className="text-sm leading-relaxed text-slate-600">{paragraph}</p>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
