import type { MetadataRoute } from "next";
import { STATIC_PAGES, absoluteUrl } from "@/lib/site";

/** Static URLs only. Never add puzzle-derived URLs without reviewing spoiler safety. */
export default function sitemap(): MetadataRoute.Sitemap {
  const core = ["/", "/archive", "/dossiers", "/leaderboard"];
  return [...core, ...STATIC_PAGES.map((p) => p.path)].map((path) => ({
    url: absoluteUrl(path),
  }));
}
