import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { PRIVATE_PATHS, STATIC_PAGES, absoluteUrl } from "@/lib/site";
import { metadata as loginMeta } from "@/app/login/page";
import { metadata as profileMeta } from "@/app/profile/page";

describe("seo", () => {
  it("robots disallows private paths and lists sitemap", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual([...PRIVATE_PATHS]);
    expect(r.sitemap).toBe(absoluteUrl("/sitemap.xml"));
  });

  it("sitemap has only static public URLs", () => {
    const urls = sitemap().map((s) => s.url);
    expect(urls).toContain(absoluteUrl("/"));
    for (const p of PRIVATE_PATHS) {
      expect(urls.some((u) => u.includes(p))).toBe(false);
    }
    expect(urls.some((u) => /archive\/|dossiers\//.test(u))).toBe(false);
  });

  it("static pages have unique titles and descriptions", () => {
    expect(new Set(STATIC_PAGES.map((p) => p.title)).size).toBe(STATIC_PAGES.length);
    expect(new Set(STATIC_PAGES.map((p) => p.description)).size).toBe(STATIC_PAGES.length);
  });

  it("private pages are noindex", () => {
    expect(loginMeta.robots).toEqual({ index: false, follow: false });
    expect(profileMeta.robots).toEqual({ index: false, follow: false });
  });
});
