import type { Metadata } from "next";
import { DossierListPage } from "@/components/dossiers/DossierListPage";

export const metadata: Metadata = {
  title: "Themed Dossiers: Detective Word Puzzles by Topic",
  description: "Themed collections of redacted Wikipedia case files. Pick a topic dossier and solve its cases one by one.",
  alternates: { canonical: "/dossiers" },
};

export default function DossiersRoute() {
  return <DossierListPage />;
}
