const GST_RATE = 0.18;
const PLATFORM_RATE = 0.001;

const EUROZONE = new Set([
  "AT", "BE", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES", "HR",
]);

const PLANS = {
  monthly: {
    id: "monthly",
    sku: "voyager_monthly",
    label: "Monthly",
    quota: "Up to 2 AI-planned trips per month with unlimited edits",
  },
  annual: {
    id: "annual",
    sku: "voyager_annual",
    label: "Annual",
    quota: "Up to 10 AI-planned trips per year with unlimited edits",
  },
  lifetime: {
    id: "lifetime",
    sku: "voyager_lifetime",
    label: "Lifetime",
    quota: "Up to 10 AI-planned trips every year — for life with unlimited edits",
  },
};

const REGIONS = {
  IN: { name: "India", currency: "INR", exponent: 2, monthly: 149, annual: 1199, lifetime: 6999 },
  US: { name: "United States", currency: "USD", exponent: 2, monthly: 7.99, annual: 49.99, lifetime: 189 },
  EU: { name: "Europe / Eurozone", currency: "EUR", exponent: 2, monthly: 7.99, annual: 49.99, lifetime: 189 },
  SG: { name: "Singapore", currency: "SGD", exponent: 2, monthly: 9.99, annual: 69.99, lifetime: 249 },
  BN: { name: "Brunei", currency: "BND", exponent: 2, monthly: 9.99, annual: 69.99, lifetime: 249 },
  AE: { name: "United Arab Emirates", currency: "AED", exponent: 2, monthly: 29, annual: 189, lifetime: 699 },
  MY: { name: "Malaysia", currency: "MYR", exponent: 2, monthly: 19.9, annual: 129, lifetime: 249, lifetimeHigh: 299 },
  TH: { name: "Thailand", currency: "THB", exponent: 2, monthly: 89, annual: 599, lifetime: 1690, lifetimeHigh: 2390 },
  ID: { name: "Indonesia", currency: "IDR", exponent: 2, monthly: 49000, annual: 349000, lifetime: 799000, lifetimeHigh: 1099000 },
  PH: { name: "Philippines", currency: "PHP", exponent: 2, monthly: 149, annual: 999, lifetime: 2799, lifetimeHigh: 3899 },
  VN: { name: "Vietnam", currency: "VND", exponent: 0, monthly: 119000, annual: 799000, lifetime: 1199000, lifetimeHigh: 1699000 },
  KH: { name: "Cambodia", currency: "USD", exponent: 2, monthly: 2.99, annual: 19.99, lifetime: 49, lifetimeHigh: 69 },
  LA: { name: "Laos", currency: "USD", exponent: 2, monthly: 2.99, annual: 19.99, lifetime: 49, lifetimeHigh: 69 },
  MM: { name: "Myanmar", currency: "USD", exponent: 2, monthly: 2.99, annual: 19.99, lifetime: 49, lifetimeHigh: 69 },
  TL: { name: "Timor-Leste", currency: "USD", exponent: 2, monthly: 2.99, annual: 19.99, lifetime: 49, lifetimeHigh: 69 },
  CA: { name: "Canada", currency: "CAD", exponent: 2, monthly: 9.99, annual: 64.99, lifetime: 249 },
  ZA: { name: "South Africa", currency: "ZAR", exponent: 2, monthly: 89, annual: 549, lifetime: 1999 },
  MU: { name: "Mauritius", currency: "MUR", exponent: 2, monthly: 199, annual: 1199, lifetime: 4499 },
  MV: { name: "Maldives", currency: "MVR", exponent: 2, monthly: 79, annual: 499, lifetime: 1799 },
  EG: { name: "Egypt", currency: "EGP", exponent: 2, monthly: 99, annual: 699, lifetime: 2499 },
  LK: { name: "Sri Lanka", currency: "LKR", exponent: 2, monthly: 799, annual: 4999, lifetime: 17999 },
  NP: { name: "Nepal", currency: "NPR", exponent: 2, monthly: 299, annual: 1999, lifetime: 7999 },
  BT: { name: "Bhutan", currency: "BTN", exponent: 2, monthly: 149, annual: 1199, lifetime: 6999 },
};

export const PRICE_COUNTRIES = Object.entries(REGIONS).map(([code, region]) => ({
  code,
  name: region.name,
}));

export const DIAL_CODES = [
  ["IN", "+91"], ["US", "+1"], ["CA", "+1"], ["GB", "+44"], ["AE", "+971"],
  ["SG", "+65"], ["MY", "+60"], ["TH", "+66"], ["ID", "+62"], ["PH", "+63"],
  ["VN", "+84"], ["AU", "+61"], ["NZ", "+64"], ["ZA", "+27"], ["LK", "+94"],
  ["NP", "+977"], ["BT", "+975"], ["BD", "+880"], ["PK", "+92"], ["SA", "+966"],
  ["QA", "+974"], ["KW", "+965"], ["OM", "+968"], ["BH", "+973"], ["DE", "+49"],
  ["FR", "+33"], ["IT", "+39"], ["ES", "+34"], ["NL", "+31"], ["IE", "+353"],
  ["JP", "+81"], ["KR", "+82"], ["CN", "+86"], ["HK", "+852"], ["BR", "+55"],
  ["MX", "+52"], ["EG", "+20"], ["MU", "+230"], ["MV", "+960"], ["KH", "+855"],
  ["LA", "+856"], ["MM", "+95"], ["BN", "+673"], ["TL", "+670"],
];

export function regionForCountry(country) {
  const code = String(country || "").trim().toUpperCase();
  if (REGIONS[code]) return { code, ...REGIONS[code] };
  if (EUROZONE.has(code)) return { code: "EU", ...REGIONS.EU };
  return { code: "US", ...REGIONS.US, fallback: true };
}

function factor(exponent) {
  return 10 ** exponent;
}

function roundMinor(amount, exponent) {
  return Math.round(Number(amount) * factor(exponent));
}

export function quotePlan(country, planId) {
  const plan = PLANS[planId];
  if (!plan) return null;
  const region = regionForCountry(country);
  const base = region[planId];
  const baseMinor = roundMinor(base, region.exponent);
  const gstMinor = Math.round(baseMinor * GST_RATE);
  const platformMinor = Math.round(baseMinor * PLATFORM_RATE);
  const totalMinor = baseMinor + gstMinor + platformMinor;
  const high = planId === "lifetime" ? region.lifetimeHigh : null;
  return {
    country: region.code,
    countryName: region.name,
    fallback: Boolean(region.fallback),
    plan: plan.id,
    sku: plan.sku,
    label: plan.label,
    quota: plan.quota,
    currency: region.currency,
    exponent: region.exponent,
    baseMinor,
    gstMinor,
    platformMinor,
    totalMinor,
    rangeHighMinor: high == null ? null : roundMinor(high, region.exponent),
  };
}

export function formatMinor(minor, currency, exponent) {
  const value = Number(minor) / factor(exponent);
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      minimumFractionDigits: exponent,
      maximumFractionDigits: exponent,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(exponent)}`;
  }
}

export function publicQuote(country, planId) {
  const quote = quotePlan(country, planId);
  if (!quote) return null;
  return {
    ...quote,
    baseLabel: formatMinor(quote.baseMinor, quote.currency, quote.exponent),
    gstLabel: formatMinor(quote.gstMinor, quote.currency, quote.exponent),
    platformLabel: formatMinor(quote.platformMinor, quote.currency, quote.exponent),
    totalLabel: formatMinor(quote.totalMinor, quote.currency, quote.exponent),
    rangeHighLabel: quote.rangeHighMinor == null
      ? null
      : formatMinor(quote.rangeHighMinor, quote.currency, quote.exponent),
  };
}

export function offerForCountry(country) {
  const region = regionForCountry(country);
  return {
    country: region.code,
    countryName: region.name,
    fallback: Boolean(region.fallback),
    currency: region.currency,
    plans: ["monthly", "annual", "lifetime"].map((planId) => publicQuote(region.code, planId)),
  };
}
