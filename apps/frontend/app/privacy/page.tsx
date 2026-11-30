import { StaticPage, staticMetadata } from "@/components/seo/StaticPage";

export const metadata = staticMetadata("/privacy");

export default function PrivacyRoute() {
  return (
    <StaticPage path="/privacy" title="Privacy Policy">
      {/* TODO(owner): review every statement below against what you actually collect, add a contact email and legal jurisdiction. */}
      <p>This page explains what Wikognito stores when you play and how it is used.</p>
      <h2>What we store</h2>
      <ul>
        <li>A session cookie that keeps your game progress and sign-in state.</li>
        <li>If you create an account: your email address (or Google account identifier), display name and password hash.</li>
        <li>Your gameplay history, such as guesses, solves, streaks and leaderboard results.</li>
      </ul>
      <h2>How it is used</h2>
      <p>
        This data is used only to run the game: saving progress, showing your history and ranking the leaderboard.
        We do not sell personal data.
      </p>
      <h2>Third parties</h2>
      <p>If you sign in with Google, Google handles that sign-in under its own privacy policy.</p>
      <h2>Deleting your data</h2>
      <p>You can ask for your account and its data to be deleted. Contact details will be listed on the About page.</p>
    </StaticPage>
  );
}
