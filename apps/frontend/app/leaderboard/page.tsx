import type { Metadata } from "next";
import { LeaderboardPage } from "@/components/LeaderboardPage";

export const metadata: Metadata = {
  title: "Today\u2019s Leaderboard",
  description: "See today’s fastest Wikognito detectives and how you rank on the daily redacted Wikipedia puzzle.",
  alternates: { canonical: "/leaderboard" },
};

export default function Page() {
  return <LeaderboardPage />;
}
