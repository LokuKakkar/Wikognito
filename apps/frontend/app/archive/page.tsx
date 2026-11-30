import type { Metadata } from "next";
import { ArchivePage } from "@/components/ArchivePage";

export const metadata: Metadata = {
  title: "Case Archive: Past Redacted Wikipedia Puzzles",
  description: "Browse every past Wikognito case and replay earlier redacted Wikipedia puzzles from the daily archive.",
  alternates: { canonical: "/archive" },
};

export default function ArchiveRoute() {
  return <ArchivePage />;
}
