import { Film, Play } from "lucide-react";

const ARTICLE_META = {
  title:
    "Redefining Travel Through Technology, Human Connections and a Purpose-Driven Vision",
  subtitle:
    "The story behind PRAMAHAR, the entrepreneurial vision of TourBhook, and the roadmap towards building a globally recognised travel-tech ecosystem.",
} as const;

const EXECUTIVE_SUMMARY_PARAGRAPHS = [
  "TourBhook is an emerging Indian travel-tech platform built with the ambition of transforming how people discover destinations, plan journeys, manage travel budgets and connect with fellow travellers.",
  "Unlike conventional travel platforms that primarily focus on transactional services such as flight and hotel bookings, TourBhook aims to strengthen the entire travel decision-making journey through discovery, affordability, authentic information, technology and human connections.",
];

const PHILOSOPHY_QUOTE = {
  label: "The philosophy behind TourBhook is simple:",
  statement: "Technology should simplify travel, not complicate it further.",
} as const;

const EXECUTIVE_SUMMARY_CLOSING = [
  "The company recognises several fundamental challenges within the travel industry, including fragmented travel planning, misleading online information, financial constraints, difficulty finding compatible travel companions and concerns surrounding traveller safety.",
  "Through a community-driven and budget-first approach, TourBhook aims to make travel more accessible to students, working professionals, families, solo travellers and adventure enthusiasts.",
  "Beyond its commercial ambitions, the company carries a deeply personal entrepreneurial story through the name PRAMAHAR.",
  "Its long-term vision extends beyond application downloads, revenue generation and international expansion. It aims to create employment opportunities, empower local businesses, establish meaningful strategic partnerships and positively influence people's lives.",
];

const PRAMAHAR_INTRO = [
  "Every entrepreneurial journey begins with an idea, but some begin with an emotion.",
  "PRAMAHAR represents three individuals who hold significant importance in the entrepreneur's personal journey.",
];

const PRAMAHAR_ROWS = [
  { code: "PRA", name: "Pramila", representation: "Mother" },
  { code: "MA", name: "Manoj", representation: "Father" },
  {
    code: "HAR",
    name: "Harshita",
    representation: "Someone who holds a special place in the entrepreneur's life",
  },
  {
    code: "Fourth pillar",
    name: "The entrepreneur himself",
    representation: "The entrepreneur himself",
  },
];

const PRAMAHAR_BODY = [
  "The name was conceived in February 2026, several months before the company's incorporation on August 27, 2026, according to the entrepreneurial account provided.",
  "PRAMAHAR represents the belief that a strong foundation requires four pillars. While three individuals contributed to the emotional foundation of the company, the entrepreneur considers himself the fourth pillar, carrying the responsibility of transforming that foundation into something meaningful.",
  "The company name reflects personal values, relationships, responsibilities and emotions rather than being purely a commercial branding decision.",
  "While PRAMAHAR represents the emotional foundation of the entrepreneurial journey, TourBhook represents its ambition to make a difference in people's lives.",
];

const VISION_ROWS = [
  { pillar: "Travel discovery", vision: "Help people discover destinations and experiences." },
  { pillar: "Travel affordability", vision: "Make travel accessible across different income groups." },
  { pillar: "Human connections", vision: "Enable travellers to meet and explore with new people." },
  { pillar: "Technology and AI", vision: "Simplify travel research and decision-making." },
  { pillar: "Trust and authenticity", vision: "Encourage reliable information and genuine traveller experiences." },
];

const VISION_CLOSING = [
  "Together, these pillars represent TourBhook's ambition to become more than a conventional travel application.",
  "The objective is to build an interconnected ecosystem where travellers, communities and travel-related businesses benefit from one another.",
];

const PRESS_QUESTIONS: {
  number: string;
  question: string;
  highlights: string[];
  highlightLabel?: string;
  highlightStatement?: string;
}[] = [
  {
    number: "01",
    question: "Why does the world need another travel application?",
    highlights: [
      "Existing travel planning experiences are fragmented.",
      "Travellers depend on multiple applications for a single journey.",
      "TourBhook aims to simplify the decision-making process.",
      "The focus is on the overall travel experience rather than transactions alone.",
    ],
    highlightLabel: "Highlight statement",
    highlightStatement:
      "We don't need to become another version of an existing platform. We need to solve problems that travellers still face.",
  },
  {
    number: "02",
    question: "How will TourBhook differentiate itself from established travel companies?",
    highlights: [
      "Discovery before booking.",
      "Budget-first travel planning.",
      "Community-driven experiences.",
      "Connecting compatible travellers.",
      "Supporting informed travel decisions.",
    ],
    highlightLabel: "Strategic positioning",
    highlightStatement:
      "TourBhook should establish its own identity rather than simply attempting to replicate MakeMyTrip, Booking.com or Tripadvisor.",
  },
  {
    number: "03",
    question: "Can travel become accessible to everyone, irrespective of their financial background?",
    highlights: [
      "Affordable travel opportunities for students.",
      "Weekend travel for working professionals.",
      "Budget-conscious family vacations.",
      "Destination discovery based on available spending capacity.",
      "Encouraging people to travel without unnecessary financial pressure.",
    ],
    highlightStatement: "Travel should not be treated as a luxury reserved for a particular section of society.",
  },
  {
    number: "04",
    question: "How will TourBhook tackle fake reviews and misleading travel information?",
    highlights: [
      "Authentic traveller-generated content.",
      "Transparent destination information.",
      "Responsible content moderation.",
      "Genuine community reviews.",
      "Clear differentiation between sponsored and organic content.",
    ],
    highlightStatement: "Trust is something we must earn, not simply claim.",
  },
  {
    number: "05",
    question: "Can travelling with strangers become a safer and more reliable experience?",
    highlights: [
      "Responsible community interactions.",
      "Safety considerations for solo and female travellers.",
      "Traveller identity verification as a potential future feature.",
      "Community reporting mechanisms.",
      "Individual freedom to accept or reject travel invitations.",
    ],
    highlightStatement:
      "TourBhook must ensure that its ambition to promote stranger travelling is supported by appropriate safety infrastructure.",
  },
  {
    number: "06",
    question: "What role will artificial intelligence play in the future of TourBhook?",
    highlights: [
      "Personalised travel recommendations.",
      "Budget-based destination suggestions.",
      "Intelligent itinerary planning.",
      "Relevant travel companion recommendations.",
      "Reduction in travel research time.",
    ],
    highlightStatement: "Technology is an enabler, but the human experience must always remain at the centre.",
  },
  {
    number: "07",
    question: "How will TourBhook build a financially sustainable business?",
    highlights: [
      "Premium subscriptions and services.",
      "Strategic commercial partnerships.",
      "Tourism and hospitality collaborations.",
      "Long-term customer retention.",
      "Revenue generation without compromising user trust.",
    ],
    highlightStatement:
      "The company's success should be measured through sustainable business growth rather than application downloads alone.",
  },
  {
    number: "08",
    question: "How can airlines, airports, hotels and local businesses benefit from TourBhook?",
    highlights: [
      "Access to travellers during the early decision-making stage.",
      "Increased visibility for lesser-known destinations.",
      "Promotion of restaurants and local experiences.",
      "Potential travel-demand generation for aviation and hospitality partners.",
      "Connecting small businesses with relevant audiences.",
    ],
    highlightStatement: "This represents an opportunity for TourBhook to develop both B2C and B2B business models.",
  },
  {
    number: "09",
    question: "Can an Indian travel-tech company build a global presence?",
    highlights: [
      "Establishing a strong foundation in India.",
      "Understanding regional traveller behaviour.",
      "Building scalable technology infrastructure.",
      "Exploring Southeast Asian and Middle Eastern markets.",
      "Expanding internationally based on demand and operational readiness.",
    ],
  },
  {
    number: "10",
    question: "What is the emotional significance behind PRAMAHAR?",
    highlights: [
      "The three individuals behind the company's name.",
      "The four-pillar philosophy.",
      "The importance of personal values in entrepreneurship.",
      "Building an organisation with a deeper purpose.",
    ],
    highlightStatement:
      "This is one of the strongest human-interest angles for media coverage because it introduces the emotional identity behind the business.",
  },
  {
    number: "11",
    question: "Who inspires the entrepreneur behind TourBhook?",
    highlights: [
      "Family values and discipline.",
      "Personal relationships and emotional foundations.",
      "Responsibility towards society.",
      "Building something that extends beyond individual achievement.",
    ],
  },
  {
    number: "12",
    question: "What legacy does TourBhook ultimately want to create?",
    highlights: [
      "Employment generation.",
      "Supporting local businesses.",
      "Making travel accessible.",
      "Creating meaningful human connections.",
      "Building an organisation that earns public trust.",
      "Contributing positively to society.",
    ],
    highlightStatement: "Revenue will measure our business performance, but the impact we create will define our legacy.",
  },
];

const CONCLUSION = [
  "The story of TourBhook is not simply about introducing another application into the travel industry.",
  "It is about questioning why travel planning has become complicated, why authentic experiences are difficult to discover, why financial limitations discourage exploration and why people often postpone meaningful journeys because they cannot find the right companions.",
  "TourBhook aims to address these challenges by combining technology, affordability, community and trust.",
  "Behind this ambition stands PRAMAHAR - a name rooted in personal relationships, emotional significance and the belief that every strong foundation requires meaningful pillars.",
  "The company's ultimate success will not be defined exclusively by its valuation, revenue, application downloads or geographical presence.",
  "It will also be defined by the student who finally takes an independent trip, the working professional who rediscovers life beyond the workplace, the strangers who become lifelong friends and the local business that gains opportunities it never had before.",
];

const CONCLUSION_LINES = [
  "PRAMAHAR is the foundation.",
  "TourBhook is the vision.",
  "Human experiences are the purpose.",
  "And the legacy will be determined by the difference the company makes in people's lives.",
];

function embedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  const youtube = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (youtube?.[1]) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0`;
  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo?.[1]) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function RoundedVideoBox({
  videoSrc = "",
  posterSrc,
  captionsSrc,
  caption,
}: {
  videoSrc?: string;
  posterSrc?: string;
  captionsSrc?: string;
  caption: string;
}) {
  const cleanSrc = videoSrc.trim();
  const embedded = embedUrl(cleanSrc);

  return (
    <figure className="my-10">
      <div className="relative aspect-video w-full overflow-hidden rounded-[28px] border border-slate-200 bg-slate-900 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)]">
        {embedded ? (
          <iframe
            src={embedded}
            title={caption}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : cleanSrc ? (
          <video
            src={cleanSrc}
            poster={posterSrc}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black object-cover"
          >
            {captionsSrc ? <track kind="captions" srcLang="en" label="English" src={captionsSrc} default /> : null}
          </video>
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black p-6 text-center sm:p-10">
            <div className="relative z-10 mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-teal-400/40 bg-teal-400/15 text-teal-300 sm:h-20 sm:w-20">
              <Play className="ml-0.5 h-7 w-7 fill-current sm:h-8 sm:w-8" />
            </div>
            <p className="relative z-10 mb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-teal-300">Video</p>
            <p className="relative z-10 max-w-md text-base font-bold tracking-tight text-white sm:text-xl">{caption}</p>
          </div>
        )}
      </div>
      <figcaption className="mt-3 flex items-center gap-2 px-1 text-xs text-slate-500">
        <Film className="h-3.5 w-3.5 shrink-0 text-teal-600" />
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

function Callout({ label, children }: { label?: string; children: string }) {
  return (
    <div className="my-7 rounded-2xl border border-slate-200 border-l-4 border-l-teal-400 bg-slate-50 p-6">
      {label ? (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-600">{label}</p>
      ) : null}
      <p className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">{children}</p>
    </div>
  );
}

export function PulseEditorial({
  date,
  reads,
  videoSrc,
  posterSrc,
  captionsSrc,
  videoCaption,
  onBack,
}: {
  date: string;
  reads?: number;
  videoSrc?: string;
  posterSrc?: string;
  captionsSrc?: string;
  videoCaption: string;
  onBack: () => void;
}) {
  return (
    <article className="bg-white text-slate-900">
      <div className="mx-auto max-w-[780px] px-5 pb-20 pt-12 sm:px-7 sm:pt-16">
        <button type="button" onClick={onBack} className="mb-6 text-sm font-semibold text-teal-700">
          pulseBhook
        </button>
        <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal-600">
          <span>{date}</span>
          {reads != null ? <span>{reads.toLocaleString("en-IN")} reads</span> : null}
        </div>
        <header className="border-b border-slate-200 pb-10">
          <h1 className="text-3xl font-extrabold leading-[1.18] tracking-tight sm:text-[42px]">{ARTICLE_META.title}</h1>
          <p className="mt-5 text-base leading-[1.7] text-slate-500 sm:text-lg">{ARTICLE_META.subtitle}</p>
        </header>

        <section aria-label="Featured video" className="border-b border-slate-200 py-4">
          <RoundedVideoBox
            videoSrc={videoSrc}
            posterSrc={posterSrc}
            captionsSrc={captionsSrc}
            caption={videoCaption}
          />
        </section>

        <section className="scroll-mt-20 border-b border-slate-200 py-12">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">Section 01</p>
          <h2 className="mb-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-[28px]">1. Executive Summary</h2>
          <div className="space-y-5 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            {EXECUTIVE_SUMMARY_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Callout label={PHILOSOPHY_QUOTE.label}>{PHILOSOPHY_QUOTE.statement}</Callout>
            {EXECUTIVE_SUMMARY_CLOSING.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="scroll-mt-20 border-b border-slate-200 py-12">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">Section 02</p>
          <h2 className="mb-2 text-2xl font-extrabold leading-snug tracking-tight sm:text-[28px]">2. The Story Behind PRAMAHAR</h2>
          <p className="mb-6 text-base font-bold text-teal-600 sm:text-lg">Three names. Four pillars. One vision.</p>
          <div className="space-y-5 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            {PRAMAHAR_INTRO.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="my-8 overflow-hidden rounded-2xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-900 text-xs font-bold uppercase tracking-[0.14em] text-teal-300">
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Representation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm sm:text-[15px]">
                  {PRAMAHAR_ROWS.map((row) => (
                    <tr key={row.code} className="bg-white">
                      <td className="px-5 py-3.5 align-top">
                        <span className="block font-bold text-teal-600">{row.code}</span>
                        <span className="text-sm font-semibold text-slate-900">{row.name}</span>
                      </td>
                      <td className="px-5 py-3.5 align-middle text-slate-700">{row.representation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-5 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            {PRAMAHAR_BODY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Callout>PRAMAHAR represents emotion. TourBhook represents a purpose.</Callout>
            <p>The ultimate ambition is not merely to establish a profitable organisation but to build a company worthy of the meaning behind its name.</p>
          </div>
        </section>

        <section className="scroll-mt-20 border-b border-slate-200 py-12">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">Section 03</p>
          <h2 className="mb-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-[28px]">3. The Fundamental Vision of TourBhook</h2>
          <p className="mb-6 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            TourBhook aims to position itself at the intersection of five major areas.
          </p>
          <div className="my-8 overflow-hidden rounded-2xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-900 text-xs font-bold uppercase tracking-[0.14em] text-teal-300">
                    <th className="px-5 py-3.5">Pillar</th>
                    <th className="px-5 py-3.5">Vision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm sm:text-[15px]">
                  {VISION_ROWS.map((row) => (
                    <tr key={row.pillar} className="bg-white">
                      <td className="whitespace-nowrap px-5 py-3.5 font-bold text-slate-900">{row.pillar}</td>
                      <td className="px-5 py-3.5 text-slate-700">{row.vision}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-5 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            {VISION_CLOSING.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="scroll-mt-20 border-b border-slate-200 py-12">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">Section 04</p>
          <h2 className="mb-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-[28px]">
            4. Important Questions to Highlight in the Article
          </h2>
          <p className="mb-10 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            These questions represent the most significant discussion points from the press conference and can also be used as headlines for media publications, interviews, LinkedIn articles and corporate communication.
          </p>
          <div className="divide-y divide-slate-200">
            {PRESS_QUESTIONS.map((item) => (
              <div key={item.number} className="py-9 first:pt-2 last:pb-2">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-600">Question {item.number}</p>
                <h3 className="mb-4 text-lg font-bold leading-snug tracking-tight sm:text-xl">
                  Question {item.number} — {item.question}
                </h3>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Key highlights:</p>
                <ul className="space-y-2.5 text-[15px] leading-[1.75] text-slate-700 sm:text-[16px]">
                  {item.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                {item.highlightStatement ? (
                  <div className="mt-5 rounded-xl border border-slate-200 border-l-4 border-l-teal-400 bg-slate-50 p-4 sm:p-5">
                    {item.highlightLabel ? (
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-600">{item.highlightLabel}</p>
                    ) : null}
                    <p className="text-[15px] font-semibold leading-relaxed text-slate-900 sm:text-base">{item.highlightStatement}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section className="scroll-mt-20 pt-12">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">Section 05</p>
          <h2 className="mb-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-[28px]">
            5. Conclusion — Building a Company That Stands for Something
          </h2>
          <div className="space-y-5 text-[15.5px] leading-[1.82] text-slate-700 sm:text-[16.5px]">
            {CONCLUSION.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-9 rounded-[28px] border border-teal-400/30 bg-slate-900 p-7 text-white sm:p-9">
            <div className="space-y-2.5">
              {CONCLUSION_LINES.slice(0, 3).map((line, index) => (
                <p
                  key={line}
                  className={`text-xl font-extrabold leading-snug tracking-tight sm:text-2xl ${index === 1 ? "text-teal-300" : "text-white"}`}
                >
                  {line}
                </p>
              ))}
              <p className="pt-2 text-base font-medium leading-relaxed text-slate-300 sm:text-lg">{CONCLUSION_LINES[3]}</p>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
