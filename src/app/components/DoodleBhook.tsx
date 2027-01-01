import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { DoodleRegistration } from "./DoodleRegistration";

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const themes = [
  'A World Waiting to Be Explored', 'For the Love of Travel', 'Colours Across Cultures',
  'Our Planet, Our Responsibility', 'Beyond the Horizon', 'Oceans Without Borders',
  'Adventures Untold', 'Celebrating Cultural Heritage', 'The World Through Your Eyes',
  'Festivals Without Borders', 'A World Full of Light', 'A Journey to Remember',
]
const descriptions = [
  'From the corners of your hometown to the farthest places you can imagine, show us what a world waiting to be explored looks like to you.',
  'Illustrate the places, people, and little moments that made you fall in love with travel.',
  'Tell a story about culture through the colors, patterns, and traditions that make it distinct.',
  'Imagine what it looks like to explore the world while taking care of it.',
  'Draw the place or possibility you imagine just beyond the edge of the familiar.',
  'Follow the currents and illustrate the people, places, or creatures connected by our oceans.',
  'Tell an adventure that rarely makes it onto a postcard.',
  'Illustrate a tradition, landmark, or craft you want future generations to remember.',
  'Share a view of the world that only you could draw.',
  'Bring to life a celebration that makes people feel at home, wherever they are.',
  'Show how light transforms a place, marks a celebration, or brings people together.',
  'Capture a journey that has stayed with you, long after you came home.',
]
const now = new Date()
const current = now.getFullYear() === 2027 ? now.getMonth() : 0
const timeline = [
  ['01', 'Theme announced', 'A new prompt drops on the 1st.'],
  ['01–20', 'Submissions open', 'Send your original artwork through TourBhook.'],
  ['21–24', 'Review & shortlist', 'The TourBhook team reviews eligible entries.'],
  ['25–27', 'Final judging', 'An internal judging panel selects one winner.'],
  ['28', 'Winner announced', 'We share the winning artwork and credit its creator.'],
  ['Next month', 'Feature & dispatch', 'The artwork goes live in the app and the kit is sent.'],
]
const rewards = ['TourBhook cap', 'TourBhook mug', 'TourBhook T-shirt']
const links = [['How it works', '#how-it-works'], ['2027 Themes', '#themes'], ['Rewards', '#rewards'], ['Gallery', '#gallery']]
const samples = [
  { title: 'The Long Way Home', subject: 'Travel', colors: ['#c5f6fc', '#4adff3', '#005c70'], story: 'A winding road connects the remembered shapes of mountains, bright skies, and the places we call home.' },
  { title: 'City of Lanterns', subject: 'Festivals', colors: ['#dbeafe', '#fbbf78', '#1e293b'], story: 'Lanterns float above a city at dusk, turning an everyday skyline into a gathering place.' },
  { title: 'Where the Water Goes', subject: 'Nature', colors: ['#e8fbfe', '#7ae7f5', '#007892'], story: 'Currents, coastlines, and little islands show how water connects places that seem worlds apart.' },
]

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    arrow: <><path d="M4 12h15M13 6l6 6-6 6" /></>,
    diagonal: <path d="M6 18 18 6M8 6h10v10" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
    gift: <><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C7 8 5 5 7 3c2-2 5 2 5 4Zm0 0c5 1 7-2 5-4-2-2-5 2-5 4Z" /></>,
    star: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    check: <path d="m5 12 4 4L19 6" />,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

// The site routes on the path, so a bare "#section" link would leave /doodlebhook.
function followAnchor(event: MouseEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  const target = document.querySelector(link.hash);
  if (!target) return;
  event.preventDefault();
  window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}${link.hash}`);
  // Wait a frame so a closing mobile menu no longer shifts the target.
  requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
  if (link.hash === "#main") (target as HTMLElement).focus();
}

function Brand() {
  return <a href="#top" onClick={followAnchor} aria-label="doodleBhook home" className="inline-flex min-h-11 items-center gap-2.5">
    <span className="grid size-9 rotate-[-8deg] place-items-center rounded-[10px] border border-ink bg-brand-bright"><Icon name="star" size={24} /></span>
    <span className="font-display text-[25px] leading-none font-bold tracking-[-.075em]">Doodle<span className="text-brand">Bhook</span></span>
  </a>
}

function HeroArt() {
  return <svg className="block h-auto w-full" viewBox="0 0 626 500" role="img" aria-labelledby="hero-art-title">
    <title id="hero-art-title">Illustrated passport poster: a smiling globe, paper plane, mountains, and waves</title>
    <defs>
      <pattern id="field" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#c5f6fc" opacity=".24" /></pattern>
      <pattern id="paperdots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="var(--color-ink)" opacity=".25" /></pattern>
      <clipPath id="poster-clip"><rect width="294" height="364" rx="3" /></clipPath>
      <clipPath id="earth-clip"><circle cx="150" cy="170" r="77" /></clipPath>
    </defs>
    <rect width="626" height="500" fill="#005c70" />
    <rect width="626" height="500" fill="url(#field)" />
    <g fill="none" stroke="#8eecf8" strokeWidth="1.4" strokeLinecap="round">
      <path d="M41 316c60 80 332 102 490 3 79-49 74-114 11-143" strokeDasharray="5 7" />
      <path d="M69 181c-19 24-31 59-20 77s54 23 54-8-69-20-81 14" strokeDasharray="5 7" />
      <path d="M546 82v36m-18-18h36m-29-11 22 22m0-22-22 22M113 373v29m-14-14h28" />
      <circle cx="550" cy="385" r="6" /><circle cx="100" cy="133" r="4" />
    </g>
    <path d="m77 104 5 17 17 5-17 5-5 17-5-17-17-5 17-5zM532 301l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="var(--color-brand-bright)" />
    <g transform="translate(167 63) rotate(8 147 182)">
      <rect x="10" y="13" width="294" height="364" rx="3" fill="#0b2732" />
      <g clipPath="url(#poster-clip)">
        <rect width="294" height="364" fill="#fff1cd" />
        <rect x="11" y="11" width="272" height="342" rx="2" fill="none" stroke="#1d1924" strokeWidth="1.2" />
        <path d="M11 65h272M11 304h272M11 337h272" stroke="#1d1924" strokeWidth="1.2" />
        <text x="147" y="27" textAnchor="middle" fill="#1d1924" fontSize="9" letterSpacing="2.4" fontWeight="700">DOODLEBHOOK · FIELD NOTES</text>
        <text x="147" y="54" textAnchor="middle" fill="#1d1924" fontSize="24" letterSpacing="-1.5" fontWeight="700">THE WORLD IS YOURS.</text>
        <path d="M12 66h270v237H12z" fill="#c5f6fc" />
        <path d="M12 66h270v237H12z" fill="url(#paperdots)" />
        <circle cx="221" cy="115" r="27" fill="#ff894d" stroke="#1d1924" strokeWidth="1.6" />
        <g fill="#fff1cd" stroke="#1d1924" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M30 119h48c-2-6-7-9-13-8-3-12-21-16-27-2-4-1-8 3-8 10Z" />
          <path d="M224 170h42c-1-7-6-9-12-8-4-11-17-11-20-1-6-1-10 3-10 9Z" />
        </g>
        <g stroke="#1d1924" strokeWidth="2" strokeLinejoin="round">
          <path d="m12 272 50-70 39 42 53-49 65 77v31H12Z" fill="#0097b3" />
          <path d="m44 227 18-25 22 23-12-2-8 8-8-10z" fill="#fff1cd" />
          <path d="m172 270 48-68 62 70v31H118Z" fill="#ff864d" />
          <path d="m205 222 15-20 21 24-11-3-8 7-6-10z" fill="#fff1cd" />
          <circle cx="150" cy="170" r="77" fill="#8dbcf4" />
          <g clipPath="url(#earth-clip)">
            <path d="m76 116 35-21 31 5 11 18-12 15-18 3-8 17-19 3 1 17 24 9 8 13-7 14-13 1-5 30-17-9-17-90Z" fill="#64e6c8" />
            <path d="m173 92 15 19 15 2 5 18 19 1 8 36-17 6-20-13-18 4-10-11 9-13-20-9 2-17-14-12zM175 184l20 8 6 20-16 26-29 8-4-23 7-12-4-14z" fill="#64e6c8" />
            <path d="M73 175c35-10 97-10 155 0M84 134c37 9 91 8 130 0M85 212c36-8 87-8 130 0M149 94c-38 34-40 121 3 153m0-153c39 33 43 121 0 153" fill="none" opacity=".3" strokeWidth="1" />
          </g>
          <path d="M116 175c0-7 8-7 8 0m32 0c0-7 8-7 8 0m-33 9c5 8 13 8 18 0" fill="none" strokeLinecap="round" strokeWidth="2.5" />
          <path d="M12 267q31-13 63 0t63 0 63 0 81 1v35H12Z" fill="#7ae7f5" />
          <path d="M18 282q14-8 28 0t28 0 28 0m42 7q14-8 28 0t28 0 28 0m8-11q10-6 20 0t20 0" fill="none" strokeWidth="1.3" />
          <path d="m42 170 42-20-18 35-7-12z" fill="#fff1cd" /><path d="m59 173 25-23" fill="none" />
        </g>
        <text x="147" y="325" textAnchor="middle" fill="#1d1924" fontSize="13" letterSpacing="2.2" fontWeight="700">DRAW YOUR OWN MAP</text>
        <text x="147" y="348" textAnchor="middle" fill="#1d1924" fontSize="7" letterSpacing="2">TOURBHOOK WORLDWIDE ART CLUB</text>
      </g>
      <rect width="294" height="364" rx="3" fill="none" stroke="#1d1924" strokeWidth="2" />
    </g>
    <g transform="translate(496 355) rotate(12)">
      <path d="M0-56 13-50 27-49 36-39 49-32 51-18 57-6 53 8 53 22 43 32 37 45 23 48 10 55-4 52-18 55-30 47-44 42-49 29-57 17-54 3-57-11-49-23-44-37-31-42-20-52-6-51Z" fill="var(--color-brand-bright)" stroke="#1d1924" strokeWidth="2" />
      <circle r="42" fill="none" stroke="#1d1924" strokeWidth="1" strokeDasharray="1.7 2.6" />
      <path d="M-7-21 0-26l7 5-2 8H-5Z" fill="none" stroke="#1d1924" strokeWidth="1.5" />
      <text textAnchor="middle" y="4" fontSize="15" fontWeight="700" fill="#1d1924">MADE TO</text>
      <text textAnchor="middle" y="20" fontSize="15" fontWeight="700" fill="#1d1924">WANDER</text>
    </g>
    <g fill="#fff1cd" fontWeight="700" fontSize="11" letterSpacing="2">
      <text x="25" y="31">THE ART OF EXPLORING</text><text x="600" y="474" textAnchor="end">FIG. 01 / DOODLEBHOOK</text>
    </g>
  </svg>
}

function SampleArt({ index }: { index: number }) {
  const [bg, sun, shade] = samples[index].colors
  return <svg viewBox="0 0 360 213" className="block w-full" aria-hidden="true">
    <rect width="360" height="213" fill={bg} />
    <circle cx={index === 1 ? 180 : 254} cy="70" r="42" fill={sun} stroke="#1d1924" strokeWidth="2" />
    <g stroke="#1d1924" strokeWidth="2" strokeLinejoin="round">
      {index === 0 && <><path d="M0 163 89 53 143 125l43-44 120 132H0Z" fill={shade} /><path d="m66 82 23-29 28 37-14-5-13 13-10-17z" fill="#faf8f1" /><path d="M360 144c-74-34-128 4-155 23-45 32-89 5-140 46h295Z" fill={sun} /><path d="M235 213c-20-30 30-44 68-65" fill="none" stroke="#faf8f1" strokeWidth="4" strokeDasharray="8 6" /></>}
      {index === 1 && <><path d="M0 155h37v-27h32v-21h30v50h38v-38h24l21-25 20 25h25v45h38v-34h29v-25h27v54h39v54H0Z" fill={shade} />{[54, 107, 246, 307].map((x, i) => <g key={x}><path d={`M${x} 0v${34 + i % 2 * 24}`} /><rect x={x - 11} y={34 + i % 2 * 24} width="22" height="30" rx="8" fill={sun} /></g>)}</>}
      {index === 2 && <><path d="M0 128q60-36 120 0t120 0 120 0v85H0Z" fill={shade} /><path d="M0 160q60-36 120 0t120 0 120 0m-360 31q60-36 120 0t120 0 120 0" fill="none" stroke="#faf8f1" /><path d="m122 108 33-56v56zm9 0h59l-19-32zM107 111h93l-15 16h-59z" fill="#faf8f1" /></>}
    </g>
  </svg>
}

const primary = 'inline-flex min-h-[50px] items-center justify-center gap-3 rounded-lg border border-ink bg-brand-bright px-5 py-2.5 text-sm font-bold text-ink shadow-[3px_3px_0_var(--color-ink)] hover:bg-brand-soft motion-safe:transition-colors'
const secondary = 'inline-flex min-h-[50px] items-center justify-center gap-3 rounded-lg border border-ink bg-paper px-5 py-2.5 text-sm font-bold hover:bg-brand-wash motion-safe:transition-colors'
const shell = 'mx-auto w-full max-w-[1376px] px-5 sm:px-9 lg:px-14'
const heading = 'font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[.98] font-bold tracking-[-.07em]'
const eyebrow = 'inline-flex items-center gap-2 text-sm font-bold tracking-[.12em] uppercase'

export function DoodleBhook({ onHome }: { onHome: () => void }) {
  const [menu, setMenu] = useState(false)
  const [month, setMonth] = useState(current)
  const [modal, setModal] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const selected = typeof modal === 'number' ? samples[modal] : null

  useEffect(() => {
    const showHash = () => {
      const target = window.location.hash && document.querySelector(window.location.hash);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    };
    showHash();
    window.addEventListener("popstate", showHash);
    return () => window.removeEventListener("popstate", showHash);
  }, []);

  function openModal(value: number) {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setMenu(false)
    setModal(value)
  }

  useEffect(() => {
    if (modal !== null && !dialog.current?.open) dialog.current?.showModal()
  }, [modal])

  function endModal() {
    setModal(null)
    if (returnFocus.current?.getClientRects().length) returnFocus.current.focus()
    else document.getElementById('menu-toggle')?.focus()
  }

  return <div id="top" className="doodle-page bg-paper font-sans text-ink">
    <a href="#main" onClick={followAnchor} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4">Skip to content</a>
    <header className="border-b border-ink/15">
      <div className={`${shell} flex min-h-[76px] items-center justify-between gap-4`}>
        <div className="flex items-center gap-4">
          <Brand />
          <button type="button" onClick={onHome} className="hidden min-h-11 items-center border-l border-ink/20 pl-4 text-sm font-bold hover:text-brand xl:flex">by TourBhook</button>
        </div>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {links.map(([label, href]) => <a key={href} href={href} onClick={followAnchor} className="inline-flex min-h-11 items-center text-sm font-bold hover:text-brand">{label}</a>)}
        </nav>
        <a href="#registration" onClick={followAnchor} className={`${primary} max-lg:hidden min-h-11`}>Register now <Icon name="diagonal" size={17} /></a>
        <button id="menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-lg border border-ink lg:hidden"><Icon name={menu ? 'close' : 'menu'} /></button>
      </div>
      <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!menu} className={`${shell} border-t border-ink/15 pb-5 lg:hidden`}>
        {links.map(([label, href]) => <a key={href} href={href} onClick={(event) => { followAnchor(event); setMenu(false); }} className="flex min-h-11 items-center border-b border-ink/15 text-sm font-bold">{label}</a>)}
        <a href="#registration" onClick={(event) => { followAnchor(event); setMenu(false); }} className={`${primary} mt-4`}>Register now <Icon name="diagonal" size={17} /></a>
      </nav>
    </header>

    <div id="main" tabIndex={-1}>
      <section className="bg-linear-to-br from-slate-900 via-slate-800 to-[#004454]">
        <div className={`${shell} grid items-center gap-9 pt-10 pb-12 md:grid-cols-[.92fr_1fr] lg:gap-12 lg:pt-12 lg:pb-14`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-bright/40 bg-brand-bright/10 px-3 py-1.5 text-sm font-bold tracking-[.075em] text-brand-soft uppercase"><Icon name="star" size={15} /> Monthly art competition</p>
          <h1 className="mt-6 font-display text-[clamp(2.5rem,5.55vw,5.4rem)] leading-[.96] font-extrabold tracking-[-.075em] text-white">Your Creativity.<br /><span className="relative inline-block text-brand-soft">Our Identity.<svg className="absolute -bottom-[9%] left-[2%] h-[14%] w-[96%]" viewBox="0 0 410 19" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13C111 2 264-3 406 8M81 17c120-8 211-10 278-5" stroke="var(--color-brand-bright)" strokeWidth="3.5" strokeLinecap="round" fill="none" /></svg></span></h1>
          <p className="mt-7 max-w-[490px] text-base leading-[1.65] text-slate-300 lg:text-lg">DoodleBhook invites artists ages 5–12 to reimagine the TourBhook logo by hand, using their imagination, travel experiences, and what they’ve learned about different cultures.</p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <a className={`${primary} focus-visible:outline-white`} href="#registration" onClick={followAnchor}>Register now <Icon name="diagonal" size={18} /></a>
            <a className={`${secondary} focus-visible:outline-white`} href="#how-it-works" onClick={followAnchor}>How it works <Icon name="arrow" size={18} /></a>
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-2 text-sm font-semibold text-slate-300"><span className="size-2.5 rounded-full border border-ink bg-brand-bright" /> ₹5 Indian nationals <span aria-hidden="true">·</span> US$2.00 foreign nationals</p>
        </div>
        <div className="overflow-hidden rounded-[18px] border-[1.5px] border-brand-soft/40 shadow-[5px_6px_0_var(--color-ink)]"><HeroArt /></div>
        </div>
      </section>

      <div className="border-y border-ink bg-brand-bright">
        <ul className={`${shell} grid grid-cols-2 gap-x-3 gap-y-3 py-[17px] md:grid-cols-4`}>
          {[['calendar', 'A new theme every month'], ['globe', 'Open to artists worldwide'], ['gift', 'Exclusive winner rewards'], ['star', 'Featured on the TourBhook app']].map(([icon, label]) => <li key={label} className="flex items-center gap-2.5 text-sm font-bold md:justify-center"><span className="shrink-0"><Icon name={icon} size={21} /></span>{label}</li>)}
        </ul>
      </div>

      <section id="themes" className={`${shell} scroll-mt-5 py-13 lg:py-[72px]`}>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className={`${eyebrow} text-brand`}><Icon name="star" size={17} /> The creative calendar</p>
            <h2 className={`${heading} mt-2.5`}>2027 Monthly Themes</h2>
            <p className="mt-3 text-base text-copy">Twelve months, twelve ways to see the world differently.</p>
          </div>
          <label className="flex items-center gap-2.5 rounded-lg border border-ink bg-white pl-3 text-brand"><Icon name="calendar" size={19} /><span className="sr-only">Choose a theme month</span><select value={month} onChange={e => setMonth(Number(e.target.value))} className="min-h-11 rounded-r-lg bg-white pr-3.5 text-sm font-bold text-ink">{months.map((name, index) => <option key={name} value={index}>{name} 2027</option>)}</select></label>
        </div>
        <div className="mt-7 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12" aria-label="2027 theme months">
          {months.map((name, index) => <button key={name} aria-pressed={month === index} aria-controls="month-theme" aria-label={`${name}: ${themes[index]}`} className={`min-h-11 rounded-lg border border-ink/30 text-sm font-bold ${month === index ? 'border-brand bg-brand text-white focus-visible:outline-ink' : 'bg-white hover:bg-brand-wash'}`} onClick={() => setMonth(index)}>{name.slice(0, 3)}</button>)}
        </div>
        <article id="month-theme" aria-live="polite" className="mt-4 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-ink bg-brand-wash p-6 shadow-[3px_3px_0_var(--color-ink)] sm:p-8">
          <div>
            <p className={`${eyebrow} text-brand`}>{months[month]} 2027 · Theme {String(month + 1).padStart(2, '0')}</p>
            <h3 className="mt-2 font-display text-[clamp(1.9rem,4vw,3.35rem)] leading-none font-bold tracking-[-.055em]">{themes[month]}</h3>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-copy">{descriptions[month]}</p>
          </div>
          <a className={primary} href="#registration" onClick={followAnchor}>Register now <Icon name="arrow" size={18} /></a>
        </article>
      </section>

      <section id="how-it-works" className="scroll-mt-5 border-y border-ink/20 bg-slate-100 py-14 lg:py-19">
        <div className={shell}>
          <p className={`${eyebrow} text-brand`}><Icon name="calendar" size={18} /> From prompt to spotlight</p>
          <h2 className={`${heading} mt-2.5`}>How it works</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-copy">One individual entry per child each month. Junior Artists (5–8) and Young Artists (9–12) are evaluated in their own age categories. Parents may help with written fields, but the child must make the artwork independently. Digital art, computer-generated graphics, and AI-generated or AI-enhanced artwork are not allowed.</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {timeline.map(([day, label, copy]) => <li key={label} className="rounded-xl border border-ink/35 bg-paper p-5">
              <span className="inline-flex items-center rounded-md border border-ink/30 bg-brand-wash px-2.5 py-1 text-sm font-bold text-brand">{day}</span>
              <h3 className="mt-3 font-display text-2xl leading-tight font-bold tracking-tight">{label}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-copy">{copy}</p>
            </li>)}
          </ol>
        </div>
      </section>

      <DoodleRegistration competitionMonth={`${months[current]} 2027`} theme={themes[current]} />

      <section id="rewards" className={`${shell} scroll-mt-5 py-14 lg:py-19`}>
        <div className="grid gap-7 rounded-2xl border border-ink bg-linear-to-br from-slate-900 to-[#004454] p-6 text-white shadow-[4px_4px_0_var(--color-ink)] md:grid-cols-[1fr_.9fr] lg:p-11">
          <div>
            <p className={`${eyebrow} text-brand-soft`}><Icon name="gift" /> One winner each month</p>
            <h2 className={`${heading} mt-3`}>The winner’s kit.</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed">Take home exclusive TourBhook merch. Winning artwork will be featured on the TourBhook platform, subject to publication permissions.</p>
          </div>
          <ul className="divide-y divide-ink/20 rounded-xl border border-ink bg-brand-bright px-4 text-ink sm:px-6">
            {rewards.map(reward => <li key={reward} className="flex min-h-11 items-center gap-3 py-2.5 text-sm font-bold"><span className="shrink-0"><Icon name="check" size={18} /></span>{reward}</li>)}
          </ul>
        </div>
      </section>

      <section id="gallery" className="scroll-mt-5 border-y border-ink/20 bg-slate-100 py-14 lg:py-19">
        <div className={shell}>
          <p className={`${eyebrow} text-brand`}><Icon name="star" size={18} /> A growing creative archive</p>
          <h2 className={`${heading} mt-2.5`}>The doodleBhook Gallery</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-copy">After launch, this gallery is where you’ll find winning artworks, meet the artists, and read what inspired each piece. For now, explore three sample illustrations.</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {samples.map((sample, index) => <button onClick={() => openModal(index)} key={sample.title} className="overflow-hidden rounded-xl border border-ink bg-paper text-left hover:bg-brand-wash motion-safe:transition-colors">
              <SampleArt index={index} />
              <span className="flex min-h-18 items-center justify-between gap-3 px-4 py-3">
                <span><span className="block text-sm font-bold text-brand">Gallery preview · {sample.subject}</span><span className="mt-1 block font-display text-xl leading-tight font-bold">{sample.title}</span></span>
                <span className="shrink-0"><Icon name="diagonal" /></span>
              </span>
            </button>)}
          </div>
        </div>
      </section>

      <section className={`${shell} py-13 lg:py-16`}>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-3xl leading-tight font-bold tracking-[-.045em] sm:text-4xl">Before you enter</h2>
            <p className="mt-2 max-w-2xl text-base text-copy">Keep the original drawing until results are announced. TourBhook will publish its artwork ownership and publication permissions before live entries open.</p>
          </div>
          <a className={secondary} href="#registration" onClick={followAnchor}>Go to registration <Icon name="arrow" size={18} /></a>
        </div>
      </section>
    </div>

    <footer className="border-t border-ink/20 bg-slate-100">
      <div className={`${shell} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5`}>
        <Brand />
        <p className="text-sm font-semibold">A TourBhook initiative for artists everywhere.</p>
        <button type="button" onClick={onHome} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand hover:underline">Visit TourBhook <Icon name="diagonal" size={17} /></button>
      </div>
    </footer>

    <dialog ref={dialog} onClose={endModal} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl border border-ink bg-paper p-5 text-ink shadow-[5px_5px_0_var(--color-ink)] sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className={`${eyebrow} text-brand`}>Gallery preview</p>
        <form method="dialog"><button aria-label="Close dialog" autoFocus className="grid size-11 place-items-center rounded-lg border border-ink hover:bg-brand-wash"><Icon name="close" /></button></form>
      </div>
      {selected && typeof modal === 'number' ? <>
        <h2 id="dialog-title" className="mt-2 font-display text-3xl font-bold tracking-tight">{selected.title}</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-ink"><SampleArt index={modal} /></div>
        <p className="mt-4 text-base leading-relaxed">{selected.story}</p>
        <p className="mt-3 text-sm font-bold text-brand">Sample illustration, not a competition entry.</p>
      </> : null}
    </dialog>
  </div>
}
