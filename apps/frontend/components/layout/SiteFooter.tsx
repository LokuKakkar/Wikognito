import Link from "next/link";

const LINKS = [
  { href: "/how-to-play", label: "How to play" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/redactle-alternative", label: "Redactle alternative" },
  { href: "/wikipedia-attribution", label: "Attribution" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Footer">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>
        Puzzles are derived from{" "}
        <a href="https://www.wikipedia.org" rel="noopener noreferrer">
          Wikipedia
        </a>{" "}
        articles, licensed under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener noreferrer">
          CC BY-SA 4.0
        </a>
        .
      </p>
    </footer>
  );
}
