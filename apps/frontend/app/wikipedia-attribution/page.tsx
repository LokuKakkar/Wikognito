import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/wikipedia-attribution");

export default function AttributionRoute() {
  return (
    <StaticPage path="/wikipedia-attribution" title="Wikipedia Attribution and Licensing">
      <p>
        Wikognito puzzles are derived from articles on{" "}
        <a href="https://www.wikipedia.org" rel="noopener noreferrer">Wikipedia</a>. Wikipedia text is available
        under the{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener noreferrer">
          Creative Commons Attribution-ShareAlike 4.0 license (CC BY-SA 4.0)
        </a>
        .
      </p>
      <h2>What we change</h2>
      <p>
        We black out most words of an article to turn it into a puzzle. Revealed text is a modified version of the
        original article. Authors are credited in each article&rsquo;s page history on Wikipedia.
      </p>
      <h2>Not affiliated</h2>
      <p>Wikognito is an independent project and is not affiliated with or endorsed by the Wikimedia Foundation.</p>
    </StaticPage>
  );
}
