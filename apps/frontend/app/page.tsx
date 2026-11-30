import { Suspense } from "react";
import type { Metadata } from "next";
import { HomeGame } from "@/components/HomeGame";
import { HomeSeoContent } from "@/components/seo/HomeSeoContent";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <>
      <Suspense
        fallback={
          <main className="page">
            <h1 className="page-title">Wikognito: the daily redacted Wikipedia word game</h1>
            <p>Loading today’s puzzle…</p>
          </main>
        }
      >
        <HomeGame />
      </Suspense>
      <HomeSeoContent />
    </>
  );
}
