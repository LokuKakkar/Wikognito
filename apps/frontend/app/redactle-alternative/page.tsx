import Link from "next/link";
import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/redactle-alternative");

export default function RedactleAlternativeRoute() {
  return (
    <StaticPage path="/redactle-alternative" title="Redactle Alternative: Wikognito">
      <p>
        Wikognito is a free daily detective word game for the browser: each day a Wikipedia article is redacted and
        you guess words to uncover it and name the article. It is a good fit if you like Wordle-style daily puzzles
        and Redactle-style guessing games.
      </p>
      <p>
        Redactle popularised the idea of guessing words to uncover a redacted Wikipedia article. Wikognito is a
        separate game in the same family with its own puzzles and features. This page describes Wikognito; we are
        not affiliated with Redactle.
      </p>
      <h2>What Wikognito offers</h2>
      <table>
        <thead>
          <tr><th>Feature</th><th>Wikognito</th></tr>
        </thead>
        <tbody>
          <tr><td>Daily puzzle</td><td>One redacted Wikipedia article per day</td></tr>
          <tr><td>Archive</td><td>Replay past days from the <Link href="/archive">archive</Link></td></tr>
          <tr><td>Themed sets</td><td><Link href="/dossiers">Dossiers</Link> grouped by topic</td></tr>
          <tr><td>Difficulty</td><td>Easy and hard settings change how many everyday words stay visible</td></tr>
          <tr><td>Accounts</td><td>Optional; keeps history, streaks and leaderboard results</td></tr>
          <tr><td>Cost</td><td>Free</td></tr>
        </tbody>
      </table>
      {/* TODO(owner): add an honest, verified feature comparison with other games before claiming differences. */}
      <p>
        New to the format? Read <Link href="/how-to-play">how to play</Link>, then start today&rsquo;s case on the{" "}
        <Link href="/">home page</Link>.
      </p>
    </StaticPage>
  );
}
