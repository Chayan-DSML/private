import { useEffect, useRef } from "react";
import { ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export type NavPage = "about" | "pulse" | "subscribe" | "seed" | "miles" | "udaan" | "doodle" | "crewbhook" | "partner" | "ceo";

type NavItem = {
  label: string;
  note?: string;
  page?: NavPage;
  href?: string;
  waitlist?: boolean;
  comingSoon?: boolean;
};

type NavGroup = { label: string; heading?: string; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    label: "Explore",
    items: [
      { label: "pulseBhook", page: "pulse" },
      { label: "subscribeBhook", page: "subscribe" },
    ],
  },
  {
    label: "Community",
    items: [
      { label: "seedBhook", page: "seed" },
      { label: "milesBhook", page: "miles" },
      { label: "udaanBhook", page: "udaan" },
    ],
  },
  {
    label: "Events",
    heading: "Events & Competitions",
    items: [
      { label: "TourBhook Hackathon", note: "Innovate. Build. Shape the future of travel.", comingSoon: true },
      { label: "doodleBhook", note: "A monthly drawing competition for young creative minds.", page: "doodle" },
    ],
  },
  {
    label: "Company",
    items: [
      { label: "crewBhook", page: "crewbhook" },
      { label: "Partner", page: "partner" },
      { label: "CEO's Office", page: "ceo" },
    ],
  },
];

const GET_APP: NavGroup = {
  label: "Get the App",
  items: [
    { label: "Android", note: "Get it on Google Play", href: "https://play.google.com/store/apps/details?id=com.tourbhookmobile" },
    { label: "iOS", note: "Not live yet. Join the waitlist.", waitlist: true },
  ],
};

type Props = {
  currentPage: string;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  dark: boolean;
  onToggleDark: () => void;
  onNavigate: (page: NavPage | "home", section?: string) => void;
  logo: string;
};

function ItemText({ item }: { item: NavItem }) {
  return (
    <span className="block min-w-0">
      <span className="flex items-center gap-2 font-semibold text-slate-900">
        {item.label}
        {item.comingSoon ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Coming soon</span>
        ) : null}
      </span>
      {item.note ? <span className="mt-0.5 block whitespace-normal text-xs font-normal text-slate-500">{item.note}</span> : null}
    </span>
  );
}

export function SiteNav({ currentPage, menuOpen, onMenuOpenChange: setMenuOpen, dark, onToggleDark, onNavigate, logo }: Props) {
  const scrollingToSection = useRef(false);
  const activePage = currentPage === "careers" || currentPage === "job-detail" ? "crewbhook" : currentPage;

  useEffect(() => setMenuOpen(false), [currentPage]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [setMenuOpen]);

  const open = (item: NavItem) => {
    setMenuOpen(false);
    if (item.page) onNavigate(item.page);
    if (item.waitlist) {
      scrollingToSection.current = true;
      // The open mobile menu takes up page height, so measure the target after it closes.
      requestAnimationFrame(() => onNavigate("home", "waitlist"));
    }
  };

  const dropdown = (group: NavGroup, trigger: string) => (
    <DropdownMenu key={group.label} modal={false}>
      <DropdownMenuTrigger className={`group flex cursor-pointer items-center gap-1 ${trigger}`}>
        {group.label}
        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={group === GET_APP ? "end" : "start"}
        sideOffset={12}
        onCloseAutoFocus={(event) => {
          // Focusing the trigger again would cancel the smooth scroll to the section.
          if (scrollingToSection.current) event.preventDefault();
          scrollingToSection.current = false;
        }}
        className={`rounded-2xl border-slate-200 bg-white p-2 text-slate-900 shadow-xl ${group.items.some((item) => item.note) ? "w-72" : "min-w-48"}`}
      >
        {group.heading ? (
          <DropdownMenuLabel className="px-3 text-xs font-semibold uppercase tracking-widest text-teal-700">{group.heading}</DropdownMenuLabel>
        ) : null}
        {group.items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            disabled={item.comingSoon}
            onSelect={() => open(item)}
            asChild={Boolean(item.href)}
            className="cursor-pointer rounded-xl px-3 py-2 focus:bg-slate-100 dark:focus:bg-white/10 data-[disabled]:opacity-100"
          >
            {item.href ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer"><ItemText item={item} /></a>
            ) : (
              <ItemText item={item} />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const themeLabel = dark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <nav aria-label="Main" className="sticky top-0 z-40 w-full border-b border-slate-100/50 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
        <button
          onClick={() => { setMenuOpen(false); onNavigate("home"); }}
          className="group flex shrink-0 items-center gap-3 transition-opacity hover:opacity-90"
        >
          <img src={logo} alt="TourBhook" className="h-12 w-auto shrink-0" />
          <div className="flex shrink-0 flex-col">
            <span className="whitespace-nowrap text-2xl font-bold tracking-tight text-slate-900 text-left">
              Tour<span className="bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">Bhook</span>
            </span>
            <span className="whitespace-nowrap text-[10px] text-slate-500 -mt-1">A Pramahar Technologies Product</span>
          </div>
        </button>

        <div className="hidden items-center gap-x-3 whitespace-nowrap text-sm font-medium text-slate-500 lg:flex xl:gap-x-6">
          <button
            onClick={() => onNavigate("about")}
            aria-current={activePage === "about" ? "page" : undefined}
            className={`cursor-pointer transition-colors hover:text-slate-900 dark:hover:text-white ${activePage === "about" ? "font-semibold text-slate-900" : ""}`}
          >
            About Us
          </button>
          {GROUPS.map((group) => dropdown(
            group,
            `transition-colors hover:text-slate-900 dark:hover:text-white ${group.items.some((item) => item.page === activePage) ? "font-semibold text-slate-900" : ""}`,
          ))}
          <button
            type="button"
            aria-label={themeLabel}
            onClick={onToggleDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-teal-500 hover:text-teal-600"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {dropdown(GET_APP, "rounded-full bg-slate-900 px-4 py-2 font-semibold text-white dark:bg-teal-600")}
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="text-slate-900 lg:hidden"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <button
            onClick={() => open({ label: "About Us", page: "about" })}
            className={`block w-full py-2 text-left font-semibold ${activePage === "about" ? "text-teal-600" : "text-slate-900"}`}
          >
            About Us
          </button>
          {[...GROUPS, GET_APP].map((group) => (
            <div key={group.label} className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">{group.heading || group.label}</p>
              {group.items.map((item) => (item.href ? (
                <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="block py-2"><ItemText item={item} /></a>
              ) : (
                <button
                  key={item.label}
                  onClick={() => open(item)}
                  disabled={item.comingSoon}
                  aria-current={item.page === activePage ? "page" : undefined}
                  className={`block w-full py-2 text-left ${item.page === activePage ? "[&_span]:text-teal-600" : ""}`}
                >
                  <ItemText item={item} />
                </button>
              )))}
            </div>
          ))}
          <button onClick={onToggleDark} className="mt-4 flex w-full items-center gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-slate-900">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {themeLabel}
          </button>
        </div>
      )}
    </nav>
  );
}
