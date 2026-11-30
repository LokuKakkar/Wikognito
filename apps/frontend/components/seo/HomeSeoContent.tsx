import Link from "next/link";
import { FaqList, faqJsonLd } from "@/components/seo/StaticPage";
import { FAQ_ITEMS } from "@/components/seo/faq-items";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

const gameJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: absoluteUrl("/"),
  genre: ["Word game", "Puzzle"],
  gamePlatform: "Web browser",
  operatingSystem: "Any",
  applicationCategory: "Game",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

/** Crawlable copy for the home page. Contains no puzzle data. */
export function HomeSeoContent() {
  return (
    <section className="page seo-content" aria-labelledby="home-about">
      <JsonLd data={gameJsonLd} />
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />
      <h2 id="home-about">A daily detective word game on Wikipedia</h2>
      <p>
        Every day Wikognito hands you a case file: a Wikipedia article with most of its words blacked out. Guess
        words to reveal them, use the clues that appear, and work out the title of the article. It is free, works
        in your browser, and a new case arrives every day.
      </p>
      <p>
        New here? Read <Link href="/how-to-play">how to play</Link>. Missed a day? Replay the{" "}
        <Link href="/archive">case archive</Link> or work through a themed <Link href="/dossiers">dossier</Link>.
        Coming from a similar game? See the <Link href="/redactle-alternative">Redactle alternative</Link> page.
      </p>
      <h2>Frequently asked questions</h2>
      <FaqList items={FAQ_ITEMS} />
    </section>
  );
}
