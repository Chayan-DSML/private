import { FormEvent, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Compass,
  Menu,
  Plane,
  Route,
  Users,
  X,
} from "lucide-react";
import { postForm, postJson } from "../api";
import "./UdaanBhook.css";

const NAV = [
  { id: "about", label: "About Us" },
  { id: "explore", label: "Explore" },
  { id: "offerings", label: "Our Offerings" },
  { id: "apply", label: "Apply" },
  { id: "faqs", label: "FAQs" },
  { id: "contact", label: "Contact Us" },
];

const APPLICATION_ENDPOINT = "/api/creator-applications";

const OFFERINGS = [
  {
    title: "The day after landing",
    body: "TourBhook builds a route-aware itinerary for the hours on the ground. Nearby places stay in walking clusters, and the day accounts for transit time and opening hours.",
    image: "/udaan/wing.webp",
    alt: "An aircraft wing above clouds at sunset",
    icon: Route,
    href: "#how",
    cta: "See the sequence",
  },
  {
    title: "A plan you can change",
    body: "Save the day, edit it, or clone an itinerary from a curator and fit it to new dates. The plan is not a fixed brochure.",
    icon: Compass,
    href: "#how",
    cta: "How a plan is made",
  },
  {
    title: "Places worth the stop",
    body: "Review notes are summarized so the useful points are easy to scan. On Voyager plans, smart routing can prefer places rated 4.5 or higher. That routing stays locked on the free Explorer plan.",
    image: "/udaan/hero.webp",
    alt: "A passenger aircraft flying above clouds at sunrise",
    icon: Plane,
    href: "/terms",
    cta: "Read the plan terms",
  },
  {
    title: "Open groups",
    body: "Create or join an open group and plan a trip with other people. Group limits follow the plan in the app. TourBhook does not supervise the people in a group.",
    icon: Users,
    href: "/terms",
    cta: "Read the group terms",
  },
];

const WHY = [
  {
    title: "After the booking",
    body: "Booking sites sell the ticket. TourBhook starts once that purchase already exists, and puts the day in an order that does not cross the city twice.",
  },
  {
    title: "A route, not a list",
    body: "The plan groups places by where they are, then leaves room for a break at a nearby cafe or restaurant when the day runs long.",
  },
  {
    title: "Live on Android",
    body: "The TourBhook app opened on Google Play on 6 December 2026 at 12:00 PM IST. The iOS waitlist is still open.",
  },
  {
    title: "Built in Bengaluru",
    body: "TourBhook is a product of PRAMAHAR Technologies Private Limited. UdaanBhook is this page of that product, not a separate airline or booking desk.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Keep the ticket",
    body: "You book the flight, train, or hotel with the provider. TourBhook does not sell those services.",
  },
  {
    n: "02",
    title: "Set the day",
    body: "Choose a destination, how long you have, and the pace you want.",
  },
  {
    n: "03",
    title: "Follow the route",
    body: "The app orders the day around distance, transit, and opening hours.",
  },
  {
    n: "04",
    title: "Take it with you",
    body: "Save or edit the plan, clone one, or open it with a group.",
  },
];

const FAQS = [
  {
    q: "What is UdaanBhook?",
    a: "UdaanBhook is the TourBhook page for the part of a journey that starts in the air and continues as a planned day on the ground. The planner itself is the TourBhook app, from PRAMAHAR Technologies.",
  },
  {
    q: "Does UdaanBhook book flights or hotels?",
    a: "No. TourBhook does not book, sell, or guarantee flights, hotels, visas, or other travel services. Any booking is a contract between you and that provider.",
  },
  {
    q: "Where do I use it?",
    a: "In the TourBhook mobile app. It is live on Android. iPhone users can join the waitlist on the TourBhook home page.",
  },
  {
    q: "What does the free plan include?",
    a: "Explorer is the free plan. It includes a basic manual trip builder, with AI destination digests and 4.5+ smart routing locked. Paid Voyager plans add those tools, within the quotas published in the Terms.",
  },
  {
    q: "Can I plan with other people?",
    a: "Yes. The app has open groups, with a limit on how many you can create or join at one time. That limit depends on your plan and is set out in the Terms.",
  },
  {
    q: "Who do I contact?",
    a: "Write to info@tourbhook.com, or use the form on this page. Location access is required to send the form, as it is for the other public forms on this site.",
  },
];

const CHALLENGE_FAQS: { q: string; a: string[] }[] = [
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
    a: [
      "Only new TourBhook users are eligible. Each eligible buyer counts once toward the reward target, even if they make multiple purchases.",
    ],
  },
  {
    q: "Where does a new user enter my referral code?",
    a: [
      "During sign-up in the TourBhook app, enter the creator’s code in the “Do you have a referral code?” field. If you use Google Sign-In, this field does not appear, so you cannot enter a referral code. The referral counts toward the creator’s reward target once the new user completes a paid subscription.",
    ],
  },
  {
    q: "What happens to my referral count if a purchase is cancelled, refunded, or disputed?",
    a: [
      "Cancelled, refunded, or disputed purchases are ineligible. Your referral count updates after the refund period ends, and you’ll receive an update if a purchase is excluded.",
    ],
  },
  {
    q: "Where can I track my verified referral purchases, and when are the counts updated?",
    a: [
      "You’ll receive an email as soon as a referred purchase is completed. Your verified referral count will be updated in accordance with TourBhook’s Terms and Conditions.",
    ],
  },
  {
    q: "What can I do if a qualifying purchase is missing from my referral count?",
    a: [
      "Your referral count updates automatically. A qualifying purchase is credited to you only if the buyer entered your unique referral code when signing up.",
    ],
  },
  {
    q: "What’s the difference between my tier’s target and the Average Expectations range, and what’s the exact minimum I need to qualify?",
    a: [
      "The target is the benchmark shown for your creator tier. The lower end of your tier’s Average Expectations range is the exact reward eligibility minimum. For example, Micro creators need at least 3,713 verified purchasers. Check Targets & Rewards for the minimum in your tier.",
    ],
  },
  {
    q: "Does every creator who reaches the minimum receive the tier reward, or are there limited winners?",
    a: [
      "Reaching the minimum makes you eligible for your tier’s reward, subject to final verification. TourBhook will confirm whether winner caps apply in the final challenge Terms & Conditions.",
    ],
  },
  {
    q: "When and how are cash rewards paid?",
    a: [
      "TourBhook will email confirmed cash reward recipients with the payout method, any verification steps, and the expected payment timeline after results are finalized.",
    ],
  },
  {
    q: "What expenses are covered by the sponsored trip, and which costs do I pay?",
    a: [
      "The trip duration and destination are listed under Targets & Rewards. TourBhook will confirm which expenses are covered and which you’ll pay before you accept the trip. Check the final Terms & Conditions for coverage details.",
    ],
  },
  {
    q: "How are the closest near misses selected for TourBhook merchandise, and what happens if creators tie for the last spot?",
    a: [
      "Each tier can award merchandise to up to five eligible creators whose verified purchaser counts come closest to the tier’s minimum without reaching it. If creators tie for the last spot, TourBhook will apply the tie-break rule published in the final Terms & Conditions.",
    ],
  },
  {
    q: "When will I hear if I’m shortlisted, and when does my 21-day challenge start and end?",
    a: [
      "If you’re shortlisted, TourBhook will email you at the address you registered with. Your challenge runs for 21 days from the start date confirmed in that email. Follow the dates in your confirmation, including the submission deadline.",
    ],
  },
  {
    q: "How many posts or reels do I need to publish, and are there required formats or platforms?",
    a: [
      "There is no minimum or maximum number of pieces of content. You can publish Instagram Stories, feed posts, or Reels during the challenge. Publish all challenge content on your own Instagram account that TourBhook verified and approved for participation.",
    ],
  },
  {
    q: "How and when do I submit my published post links?",
    a: [
      "Submit your Instagram post and Reel links before your 21-day challenge closes, using the instructions sent by TourBhook. Since Stories expire, follow the submission instructions for saving and sharing proof of each Story before it disappears.",
    ],
  },
  {
    q: "When will TourBhook confirm the final referral counts and announce the results?",
    a: [
      "TourBhook will confirm final referral counts after verifying qualifying purchases and accounting for cancellations, refunds, and disputes. TourBhook will share the results announcement date with participants. TourBhook will track the performance of your challenge content for six months after the 21-day challenge ends.",
    ],
  },
];

type Props = {
  playStoreUrl: string;
  onTourBhook: () => void;
  onWaitlist: () => void;
};

function scrollToId(id: string) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (id === "top") {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

function deviceLocation() {
  return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location access is required, and this browser cannot share it."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      () => reject(new Error("Location access is required. Allow location to continue.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  });
}

export function UdaanBhook({ playStoreUrl, onTourBhook, onWaitlist }: Props) {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [openChallenge, setOpenChallenge] = useState(-1);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const applicationEndpoint = APPLICATION_ENDPOINT;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-udaan-reveal]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const image = document.querySelector<HTMLElement>("[data-udaan-parallax]");
    if (!image) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 700);
        image.style.transform = `translate3d(0, ${y * 0.16}px, 0) scale(1.08)`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    try {
      const place = await deviceLocation();
      await postJson("/api/contact", {
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        message: String(data.get("message") || ""),
        latitude: place.latitude,
        longitude: place.longitude,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the message");
    } finally {
      setPending(false);
    }
  };

  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!applicationEndpoint) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setFeedback("");
    setSubmitting(true);
    try {
      const place = await deviceLocation();
      data.set("latitude", String(place.latitude));
      data.set("longitude", String(place.longitude));
      await postForm(applicationEndpoint, data);
      form.reset();
      setFeedback("Application received. We will reply by email.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not send the application");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = "w-full rounded-xl border border-white/15 bg-[#050C12] px-4 py-3 text-sm font-normal text-white outline-none placeholder:text-[#A3B5C4] focus:border-[#00CEFF]";

  return (
    <div className="udaan">
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          solid || menuOpen ? "bg-[#050C12]/95 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button type="button" onClick={() => go("top")} className="text-left">
            <span className="block text-xl font-extrabold tracking-tight text-white">
              Udaan<span className="text-[#00CEFF]">Bhook</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#A3B5C4]">
              A TourBhook page
            </span>
          </button>
          <nav className="hidden items-center gap-6 xl:flex" aria-label="UdaanBhook">
            <button type="button" onClick={() => go("top")} className="text-sm font-medium text-[#A3B5C4] transition hover:text-white">
              Home
            </button>
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className="text-sm font-medium text-[#A3B5C4] transition hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full bg-[#00CEFF] px-4 py-2 text-sm font-semibold text-[#050C12] transition hover:bg-white sm:inline-flex"
            >
              Get the app
            </a>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center text-white xl:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav className="border-t border-white/10 bg-[#050C12] px-4 py-4 xl:hidden" aria-label="UdaanBhook mobile">
            <div className="flex flex-col">
              <button type="button" onClick={() => go("top")} className="py-3 text-left text-base font-semibold text-white">
                Home
              </button>
              {NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className="border-t border-white/10 py-3 text-left text-base font-medium text-[#A3B5C4]"
                >
                  {item.label}
                </button>
              ))}
              <a
                href={playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex justify-center rounded-full bg-[#00CEFF] px-4 py-3 text-sm font-semibold text-[#050C12]"
              >
                Get the app
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <section id="top" className="relative min-h-[100svh] overflow-hidden">
        <img
          data-udaan-parallax
          src="/udaan/hero.webp"
          alt="A passenger aircraft flying above a layer of clouds at sunrise"
          className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
          width={1002}
          height={555}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050C12]/55 via-[#071B2B]/35 to-[#050C12]" />
        <div className="udaan-topo pointer-events-none absolute inset-0 opacity-70" />
        <svg className="pointer-events-none absolute inset-x-0 top-28 h-40 w-full text-[#00CEFF]" viewBox="0 0 1200 160" fill="none" aria-hidden="true">
          <path className="udaan-route" d="M0 120 C 180 120, 240 40, 420 48 S 640 130, 800 70 S 1020 24, 1200 56" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="420" cy="48" r="3.5" fill="currentColor" />
          <circle cx="800" cy="70" r="3.5" fill="currentColor" />
        </svg>
        <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-16 pt-32 sm:px-6 sm:pb-24">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#00CEFF]">
            After takeoff · Before the day begins
          </p>
          <h1 className="max-w-4xl text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-8xl">
            The Sky Is Just the Beginning.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D5E2EA] sm:text-lg">
            Discover new possibilities, embrace the freedom of flight, and experience a world beyond the ordinary with UdaanBhook.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => go("offerings")}
              className="rounded-full bg-[#00CEFF] px-6 py-3 text-sm font-semibold text-[#050C12] transition hover:bg-white"
            >
              Explore UdaanBhook
            </button>
            <button
              type="button"
              onClick={() => go("about")}
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
            >
              Discover More
            </button>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-28">
          <div data-udaan-reveal className="udaan-reveal">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00CEFF]">About UdaanBhook</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl">
              More Than a Journey. A New Perspective.
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#A3B5C4]">
              <p>
                UdaanBhook is the sky-facing page of TourBhook. The name sits beside pulseBhook, seedBhook, milesBhook, and crewBhook. It is not a separate airline, a flight shop, or a training school.
              </p>
              <p>
                TourBhook is an AI travel planner from PRAMAHAR Technologies. It starts after the trip is booked. A destination, a duration, and a pace become a day that stays in order, instead of jumping across a city between disconnected stops.
              </p>
              <p>
                The aircraft gets you there. The plan is what you do next.
              </p>
            </div>
            <button
              type="button"
              onClick={onTourBhook}
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#00CEFF] transition hover:text-white"
            >
              Back to TourBhook
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
          <figure data-udaan-reveal className="udaan-reveal overflow-hidden rounded-3xl border border-white/10">
            <img
              src="/udaan/wing.webp"
              alt="Looking along an aircraft wing toward the sunset and the clouds below"
              className="h-full max-h-[560px] w-full object-cover transition duration-700 hover:scale-[1.03]"
              width={1024}
              height={669}
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      <section id="offerings" className="scroll-mt-24 bg-[#071B2B] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div data-udaan-reveal className="udaan-reveal max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00CEFF]">Our offerings</p>
            <h2 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">What the planner actually does</h2>
            <p className="mt-4 text-[#A3B5C4]">
              These are the TourBhook capabilities already published on this site. UdaanBhook does not add flight booking, aviation training, or recruitment.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {OFFERINGS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  data-udaan-reveal
                  className="udaan-reveal group overflow-hidden rounded-3xl border border-white/10 bg-[#050C12]"
                >
                  {item.image ? (
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050C12] to-transparent" />
                    </div>
                  ) : (
                    <div className="udaan-topo relative h-52 bg-[#09282F]">
                      <svg className="absolute inset-0 h-full w-full text-[#00CEFF]/70" viewBox="0 0 640 220" fill="none" aria-hidden="true">
                        <path className="udaan-route" d="M20 160 C 140 160, 180 60, 300 70 S 460 180, 620 90" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                    </div>
                  )}
                  <div className="p-6">
                    <Icon className="h-5 w-5 text-[#00CEFF]" aria-hidden="true" />
                    <h3 className="mt-4 text-2xl font-semibold text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A3B5C4]">{item.body}</p>
                    <a href={item.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#00CEFF] transition hover:text-white">
                      {item.cta}
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 data-udaan-reveal className="udaan-reveal text-4xl font-semibold text-white sm:text-5xl">Why UdaanBhook</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {WHY.map((item) => (
              <article key={item.title} data-udaan-reveal className="udaan-reveal bg-[#050C12] p-7">
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A3B5C4]">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="explore" className="scroll-mt-24 relative min-h-[70svh] overflow-hidden">
        <img
          src="/udaan/wing.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-[#050C12]/70" />
        <div className="relative mx-auto flex min-h-[70svh] max-w-5xl flex-col justify-center px-4 py-24 sm:px-6">
          <h2 className="text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            Every Takeoff Begins With a Dream.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#D5E2EA]">
            The flight is the start of the day, not the plan. TourBhook picks up when the question is no longer the aircraft: where to walk, when a place opens, and how to keep from crossing the city twice.
          </p>
        </div>
      </section>

      <section id="how" className="scroll-mt-24 bg-[#071B2B] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-4xl font-semibold text-white sm:text-5xl">How it works</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.n} className="relative">
                {index < STEPS.length - 1 ? (
                  <span className="absolute left-8 top-5 hidden h-px w-[calc(100%-1rem)] border-t border-dashed border-[#00CEFF]/50 md:block" aria-hidden="true" />
                ) : null}
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#00CEFF] bg-[#071B2B] text-xs font-semibold text-[#00CEFF]">
                  {step.n}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A3B5C4]">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="apply" className="scroll-mt-24 border-t border-white/10 py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00CEFF]">Apply</p>
            <h2 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">Creator application</h2>
            <p className="mt-4 text-[#A3B5C4]">
              Shortlisted creators take part in a 21-day challenge. The form needs location access before it can send, matching the other public forms on this site.
            </p>
          </div>
          <form onSubmit={submitApplication} className="grid gap-4 rounded-3xl border border-white/10 bg-[#071B2B] p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="creator-name" className="text-sm font-semibold text-white">Full name</label>
                <input id="creator-name" name="name" autoComplete="name" required maxLength={200} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="creator-email" className="text-sm font-semibold text-white">Email address</label>
                <input id="creator-email" name="email" type="email" autoComplete="email" required maxLength={320} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="instagram-profile" className="text-sm font-semibold text-white">Instagram handle</label>
                <input id="instagram-profile" name="instagramHandle" pattern="@?[A-Za-z0-9._]{1,30}" placeholder="@yourhandle" autoCapitalize="none" spellCheck={false} required maxLength={31} className={fieldClass} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="content-language" className="text-sm font-semibold text-white">Preferred content language</label>
                <input id="content-language" name="contentLanguage" required maxLength={80} className={fieldClass} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="sample-reel" className="text-sm font-semibold text-white">Sample Reel link</label>
                <input id="sample-reel" name="sampleReelUrl" type="url" placeholder="https://www.instagram.com/reel/…" required maxLength={500} className={fieldClass} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="instagram-insights" className="text-sm font-semibold text-white">Recent Instagram Insights</label>
                <input id="instagram-insights" name="instagramInsights" type="file" accept=".png,.jpg,.jpeg,.pdf" aria-describedby="insights-help" required className={`${fieldClass} file:mr-4 file:rounded-full file:border-0 file:bg-[#00CEFF] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#050C12]`} />
                <small id="insights-help" className="text-xs font-normal text-[#A3B5C4]">Upload a screenshot or PDF of your recent Insights.</small>
              </div>
            </div>
            <button type="submit" disabled={!applicationEndpoint || submitting} className="rounded-full bg-[#00CEFF] px-5 py-3 text-sm font-semibold text-[#050C12] disabled:opacity-60">
              {submitting ? "Submitting…" : "Submit application"}
            </button>
            {!applicationEndpoint ? <p className="text-sm text-[#A3B5C4]">Applications aren’t open yet.</p> : null}
            <p role="status" className="text-sm text-[#D5E2EA]">{feedback}</p>
          </form>
        </div>
      </section>

      <section id="faqs" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-4xl font-semibold text-white sm:text-5xl">Questions</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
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
                    <span className="text-base font-semibold text-white">{item.q}</span>
                    <span className="text-[#00CEFF]" aria-hidden="true">{open ? "–" : "+"}</span>
                  </button>
                  {open ? <p className="pb-5 text-sm leading-relaxed text-[#A3B5C4]">{item.a}</p> : null}
                </div>
              );
            })}
          </div>
          <h2 id="faq-title" className="mt-16 text-4xl font-semibold text-white sm:text-5xl">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {CHALLENGE_FAQS.map((item, index) => {
              const open = openChallenge === index;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    aria-expanded={open}
                    onClick={() => setOpenChallenge(open ? -1 : index)}
                  >
                    <span className="text-base font-semibold text-white">{item.q}</span>
                    <span className="text-[#00CEFF]" aria-hidden="true">{open ? "–" : "+"}</span>
                  </button>
                  {open ? (
                    <div className="space-y-3 pb-5">
                      {item.a.map((paragraph) => (
                        <p key={paragraph} className="text-sm leading-relaxed text-[#A3B5C4]">{paragraph}</p>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="challenge-terms" className="scroll-mt-24 border-t border-white/10 py-20" aria-labelledby="terms-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="terms-title" className="text-4xl font-semibold text-white sm:text-5xl">Terms & Conditions</h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#A3B5C4]">
            <p>Only shortlisted creators can take part. Your 21-day challenge begins on the start date confirmed by TourBhook.</p>
            <p>TourBhook does not pay for or reimburse ads, paid promotions, or post boosting for challenge content.</p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <img src="/udaan/hero.webp" alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-[#050C12]/80" />
        <div className="relative mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
          <h2 className="text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            Your Next Chapter Begins Above the Clouds.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[#D5E2EA]">
            The TourBhook app is open on Google Play. If you use an iPhone, the waitlist on the home page is still the way in.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#00CEFF] px-6 py-3 text-sm font-semibold text-[#050C12] transition hover:bg-white"
            >
              Get it on Google Play
            </a>
            <button
              type="button"
              onClick={onWaitlist}
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
            >
              Join the iOS waitlist
            </button>
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 border-t border-white/10 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl font-semibold text-white">Contact us</h2>
            <p className="mt-4 text-[#A3B5C4]">
              Questions about UdaanBhook go to the same desk as TourBhook. The form needs location access before it can send, matching the other public forms on this site.
            </p>
            <a href="mailto:info@tourbhook.com" className="mt-6 inline-block text-sm font-semibold text-[#00CEFF] hover:text-white">
              info@tourbhook.com
            </a>
          </div>
          {sent ? (
            <p className="rounded-3xl border border-white/10 bg-[#071B2B] p-8 text-white">Message received. We will reply by email.</p>
          ) : (
            <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-white/10 bg-[#071B2B] p-6">
              <label className="grid gap-2 text-sm font-semibold text-white">
                Name
                <input name="name" required maxLength={200} autoComplete="name" className="rounded-xl border border-white/15 bg-[#050C12] px-4 py-3 font-normal text-white outline-none focus:border-[#00CEFF]" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-white">
                Email
                <input name="email" type="email" required maxLength={320} autoComplete="email" className="rounded-xl border border-white/15 bg-[#050C12] px-4 py-3 font-normal text-white outline-none focus:border-[#00CEFF]" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-white">
                Message
                <textarea name="message" required rows={5} maxLength={5000} className="rounded-xl border border-white/15 bg-[#050C12] px-4 py-3 font-normal text-white outline-none focus:border-[#00CEFF]" />
              </label>
              {error ? <p className="text-sm text-[#ffb4b4]">{error}</p> : null}
              <button type="submit" disabled={pending} className="rounded-full bg-[#00CEFF] px-5 py-3 text-sm font-semibold text-[#050C12] disabled:opacity-60">
                {pending ? "Sending..." : "Send message"}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#050C12] py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-xl font-extrabold text-white">
              Udaan<span className="text-[#00CEFF]">Bhook</span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A3B5C4]">
              A page of TourBhook, the AI travel planner from PRAMAHAR Technologies Private Limited. The plan starts after the booking. The flight itself is not for sale here.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">On this page</p>
            <ul className="mt-3 space-y-2 text-sm text-[#A3B5C4]">
              {NAV.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => go(item.id)} className="hover:text-white">
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={onTourBhook} className="hover:text-white">
                  TourBhook home
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">TourBhook</p>
            <ul className="mt-3 space-y-2 text-sm text-[#A3B5C4]">
              <li><a className="hover:text-white" href="https://www.instagram.com/tourbhook/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a className="hover:text-white" href="https://www.youtube.com/channel/UCBzIPyW9ZMjDisnH4DmcaCA" target="_blank" rel="noopener noreferrer">YouTube</a></li>
              <li><a className="hover:text-white" href="https://www.linkedin.com/company/pramahar/" target="_blank" rel="noopener noreferrer">PRAMAHAR on LinkedIn</a></li>
              <li><a className="hover:text-white" href="/privacy-policy">Privacy Policy</a></li>
              <li><a className="hover:text-white" href="/terms">Terms and Conditions</a></li>
              <li><a className="hover:text-white" href="mailto:info@tourbhook.com">info@tourbhook.com</a></li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-7xl px-4 text-xs text-[#A3B5C4] sm:px-6">
          © 2026 TourBhook by PRAMAHAR Technologies Private Limited
        </p>
      </footer>
    </div>
  );
}
