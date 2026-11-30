/** Single source of truth for the public origin. Never hard-code the hostname elsewhere. */
export const SITE_NAME = "Wikognito";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:3002"
).replace(/\/$/, "");

export const SITE_DESCRIPTION =
  "Wikognito is a free daily detective word game: guess words to uncover a redacted Wikipedia article.";

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Paths that must never be indexed or listed in robots allow rules. */
export const PRIVATE_PATHS = [
  "/admin",
  "/api",
  "/login",
  "/profile",
  "/settings",
  "/history",
  "/reset-password",
  "/verify-email",
  "/forgot-password",
] as const;

export interface StaticPageDef {
  path: string;
  title: string;
  description: string;
}

/** Indexable static content pages (no puzzle-derived data). */
export const STATIC_PAGES: StaticPageDef[] = [
  {
    path: "/how-to-play",
    title: "How to Play Wikognito: Rules and Tips",
    description:
      "Learn how to play Wikognito, the daily redacted Wikipedia word game: how guesses work, word forms, difficulty, scoring and tips for solving the case faster.",
  },
  {
    path: "/about",
    title: "About Wikognito",
    description:
      "Wikognito is an independent daily word game built around redacted Wikipedia articles. Learn who makes it, why, and how articles are chosen.",
  },
  {
    path: "/faq",
    title: "Wikognito FAQ: Spoilers, Accounts, Streaks",
    description:
      "Answers to common questions about Wikognito: how articles are chosen, spoilers, accounts, streaks, the leaderboard and privacy.",
  },
  {
    path: "/privacy",
    title: "Privacy Policy",
    description:
      "How Wikognito handles your data: what we store for accounts and gameplay, cookies, third parties and how to ask for deletion.",
  },
  {
    path: "/terms",
    title: "Terms of Use",
    description:
      "The terms for using Wikognito, a free daily word game based on Wikipedia articles.",
  },
  {
    path: "/wikipedia-attribution",
    title: "Wikipedia Attribution and Licensing",
    description:
      "Wikognito puzzles are derived from Wikipedia articles licensed under CC BY-SA. How attribution and licensing work on this site.",
  },
  {
    path: "/redactle-alternative",
    title: "Redactle Alternative: Wikognito Compared",
    description:
      "Looking for a Redactle alternative? See how Wikognito, a daily redacted Wikipedia guessing game with dossiers and an archive, works and differs.",
  },
];
