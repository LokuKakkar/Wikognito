import Link from "next/link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { STATIC_PAGES, absoluteUrl } from "@/lib/site";

interface StaticPageProps {
  path: string;
  title: string;
  children: ReactNode;
  /** Extra JSON-LD objects (for example FAQPage). */
  extraJsonLd?: Record<string, unknown>[];
}

export function StaticPage({ path, title, children, extraJsonLd = [] }: StaticPageProps) {
  const crumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Wikognito", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: title, item: absoluteUrl(path) },
    ],
  };
  return (
    <AppShell>
      <JsonLd data={crumb} />
      {extraJsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <main className="page seo-content">
        <nav className="seo-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Wikognito</Link> / {title}
        </nav>
        <h1 className="page-title">{title}</h1>
        {children}
      </main>
    </AppShell>
  );
}

/** Build page metadata from the central STATIC_PAGES table. */
export function staticMetadata(path: string) {
  const def = STATIC_PAGES.find((p) => p.path === path);
  if (!def) throw new Error(`Unknown static page ${path}`);
  return {
    title: def.title,
    description: def.description,
    alternates: { canonical: path },
    openGraph: { title: def.title, description: def.description, url: path },
  };
}

export interface FaqItem {
  q: string;
  a: string;
}

export function faqJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <>
      {items.map((i) => (
        <section key={i.q}>
          <h2>{i.q}</h2>
          <p>{i.a}</p>
        </section>
      ))}
    </>
  );
}
