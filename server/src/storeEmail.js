import { Resolver } from "node:dns/promises";

export const STORE_EMAIL_ERROR =
  "Use a Gmail, Google Workspace, or iCloud address. It has to be one you can sign in with on Google Play or the App Store.";

export const STORE_EMAIL_UNCONFIRMED =
  "We couldn't confirm this domain signs in to Google Workspace. Use Gmail or iCloud, or try again.";

const ALLOWED = new Set([
  "gmail.com",
  "googlemail.com",
  "google.com",
  "icloud.com",
  "me.com",
  "mac.com",
]);

const BLOCKED = [
  "yahoo.com",
  "yahoo.co.in",
  "yahoo.in",
  "yahoo.co.uk",
  "yahoo.ca",
  "yahoo.com.au",
  "yahoo.co.jp",
  "yahoo.fr",
  "yahoo.de",
  "yahoo.es",
  "yahoo.it",
  "yahoo.com.br",
  "yahoo.com.mx",
  "yahoo.com.sg",
  "yahoo.com.hk",
  "ymail.com",
  "rocketmail.com",
  "rediffmail.com",
  "rediff.com",
  "hotmail.com",
  "hotmail.co.uk",
  "hotmail.co.in",
  "hotmail.fr",
  "outlook.com",
  "outlook.in",
  "outlook.co.in",
  "live.com",
  "live.in",
  "live.co.uk",
  "msn.com",
  "aol.com",
  "aim.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "gmx.com",
  "gmx.net",
  "gmx.de",
  "mail.com",
  "email.com",
  "inbox.com",
  "yandex.com",
  "yandex.ru",
  "zoho.com",
  "fastmail.com",
  "fastmail.fm",
  "tutanota.com",
  "tuta.com",
  "mail.ru",
  "bk.ru",
  "list.ru",
  "inbox.ru",
  "qq.com",
  "163.com",
  "126.com",
  "yeah.net",
  "naver.com",
  "daum.net",
  "hanmail.net",
  "gawab.com",
  "indiatimes.com",
  "sify.com",
];

const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function emailDomain(email) {
  const normalized = String(email || "").trim().toLowerCase();
  const at = normalized.lastIndexOf("@");
  if (at <= 0) return "";
  return normalized.slice(at + 1).replace(/\.$/, "");
}

function matchesDomain(domain, suffix) {
  return domain === suffix || domain.endsWith(`.${suffix}`);
}

export function blockedStoreDomain(domain) {
  return BLOCKED.some((suffix) => matchesDomain(domain, suffix));
}

export function allowedStoreDomain(domain) {
  if (ALLOWED.has(domain)) return true;
  return domain === "appleid.com" || domain.endsWith(".appleid.com");
}

function googleMailHost(exchange) {
  const host = String(exchange || "").trim().toLowerCase().replace(/\.$/, "");
  if (!host) return false;
  return host === "google.com" || host === "googlemail.com" || host.endsWith(".google.com") || host.endsWith(".googlemail.com");
}

export async function resolveMailExchanges(domain) {
  const resolver = new Resolver();
  const records = await Promise.race([
    resolver.resolveMx(domain),
    new Promise((_, reject) => {
      const timer = setTimeout(() => {
        const error = new Error("timeout");
        error.code = "ETIMEOUT";
        reject(error);
      }, 4000);
      timer.unref?.();
    }),
  ]);
  return records.map((record) => record.exchange);
}

export async function storeLoginEmailError(email, resolveMx = resolveMailExchanges) {
  const domain = emailDomain(email);
  if (!HOST.test(domain)) return "Enter a valid email address";
  if (allowedStoreDomain(domain)) return null;
  if (blockedStoreDomain(domain)) return STORE_EMAIL_ERROR;
  let exchanges;
  try {
    exchanges = await resolveMx(domain);
  } catch {
    return STORE_EMAIL_UNCONFIRMED;
  }
  if (!exchanges.some(googleMailHost)) return STORE_EMAIL_ERROR;
  return null;
}
