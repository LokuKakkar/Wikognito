import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmailPage } from "@/components/VerifyEmailPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function VerifyEmailRoute() {
  return (
    <Suspense fallback={<main className="page"><p>Verifying…</p></main>}>
      <VerifyEmailPage />
    </Suspense>
  );
}
