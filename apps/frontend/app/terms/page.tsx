import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/terms");

export default function TermsRoute() {
  return (
    <StaticPage path="/terms" title="Terms of Use">
      {/* TODO(owner): have these terms reviewed; add jurisdiction and contact. */}
      <p>By using Wikognito you agree to these terms.</p>
      <h2>Use of the service</h2>
      <p>
        Wikognito is a free game provided as is, without warranty. Do not attempt to disrupt the service, scrape
        it at high volume, or use automation to gain an unfair leaderboard position.
      </p>
      <h2>Accounts</h2>
      <p>You are responsible for keeping your account credentials safe. We may remove accounts that abuse the service.</p>
      <h2>Content</h2>
      <p>
        Puzzle content is derived from Wikipedia and is available under CC BY-SA. See the attribution page.
      </p>
    </StaticPage>
  );
}
