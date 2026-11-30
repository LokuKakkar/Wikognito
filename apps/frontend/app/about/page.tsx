import Link from "next/link";
import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/about");

export default function AboutRoute() {
  return (
    <StaticPage path="/about" title="About Wikognito">
      <p>
        Wikognito is an independent daily word game. Each day you investigate a redacted Wikipedia article and
        uncover it one word at a time. It is free to play.
      </p>
      <h2>Why it exists</h2>
      <p>
        Wikipedia is full of things most people have never read about. Turning an article into a puzzle is a fun
        way to stumble into them. Wikognito is built as a small, focused project rather than a big platform.
      </p>
      <h2>How articles are chosen</h2>
      <p>
        Articles come from Wikipedia and are prepared into puzzles ahead of time. Themed collections are grouped
        into <Link href="/dossiers">dossiers</Link>. See <Link href="/wikipedia-attribution">attribution</Link> for
        licensing.
      </p>
      {/* TODO(owner): add maker name/bio, contact email and social links (also feed JSON-LD sameAs). */}
    </StaticPage>
  );
}
