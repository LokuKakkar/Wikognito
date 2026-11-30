import Link from "next/link";
import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/how-to-play");

export default function HowToPlayRoute() {
  return (
    <StaticPage path="/how-to-play" title="How to Play Wikognito">
      <p>
        Wikognito gives you one Wikipedia article a day with most of its words blacked out. Common words stay
        visible. Everything else is hidden. The title of the article is the name of the case, and your job is to
        work out what it is by guessing words.
      </p>
      <h2>The basics</h2>
      <ol>
        <li>Type a word and submit your guess.</li>
        <li>If the word is in the article, it is revealed everywhere it appears, and it stays in your notes.</li>
        <li>Tap a correct guess in your notes to jump to where it appears in the file.</li>
        <li>Tap a black bar to see how many letters it hides.</li>
        <li>Find every word of the title to close the case.</li>
      </ol>
      <h2>Word forms count</h2>
      <p>
        Guessing “city” also reveals “cities”. You do not need to guess every plural, tense or variant
        separately.
      </p>
      <h2>Difficulty</h2>
      <p>
        Easy leaves more everyday words visible. Hard blacks out more of them. You can change the setting at any
        time, and it applies to the puzzles that follow.
      </p>
      <h2>Tips for solving faster</h2>
      <ul>
        <li>Start with broad words that appear in many articles: places, dates, roles, common verbs.</li>
        <li>Use the revealed words around a bar to guess what the hidden word could be.</li>
        <li>Think about the category first (a person, a place, an event, a scientific idea), then narrow it down.</li>
        <li>Short words are the cheapest probes. Long, rare words are usually answers, not probes.</li>
      </ul>
      <h2>More ways to play</h2>
      <p>
        Missed a day? Replay earlier cases from the <Link href="/archive">archive</Link>, or try a themed set in
        the <Link href="/dossiers">dossiers</Link>. Questions about accounts, spoilers and streaks are answered in
        the <Link href="/faq">FAQ</Link>.
      </p>
    </StaticPage>
  );
}
