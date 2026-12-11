export const FORBIDDEN_ALIASES = [
  // Tes sous-domaines et chemins actuels
  "api",
  "app",
  "www",
  "sso",
  "auth",
  "backoffice",
  "admin",
  "studio",
  "shop",
  "account",
  "status",
  "support",

  // Environnements
  "staging",
  "dev",
  "test",
  "preview",
  "demo",
  "sandbox",
  "beta",
  "localhost",

  // Messagerie et DNS : à bloquer absolument
  "mail",
  "webmail",
  "smtp",
  "imap",
  "pop",
  "mx",
  "ns",
  "ns1",
  "ns2",
  "autodiscover",
  "autoconfig",
  "ftp",

  // Ressources techniques
  "static",
  "cdn",
  "assets",
  "media",
  "files",
  "uploads",
  "img",
  "ws",
  "socket",

  // Pages sensibles, que l'on pourrait imiter
  "login",
  "signin",
  "signup",
  "register",
  "accounts",
  "billing",
  "payment",
  "pay",
  "security",
  "support",
  "help",
  "docs",
  "root",
  "system",
  "official",
  "team",

  // Site public et marque
  "blog",
  "news",
  "legal",
  "privacy",
  "about",
  "contact",
  "careers",
  "jobs",
  "kanopa",
  "getkanopa",
];

export function isForbiddenAlias(alias: string) {
  const value = alias.trim().toLowerCase();
  return FORBIDDEN_ALIASES.includes(value) || value.startsWith('xn--') || value.includes('kanopa');
}
