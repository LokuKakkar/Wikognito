import type { Metadata } from "next";
import { StatsPage } from "@/components/StatsPage";

export const metadata: Metadata = {
  title: "Case Statistics",
  description: "Solve rates and guess statistics for Wikognito daily cases.",
  alternates: { canonical: "/stats" },
};

export default function StatsRoute() {
  return <StatsPage />;
}
