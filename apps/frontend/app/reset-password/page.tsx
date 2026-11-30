import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordPage } from "@/components/ResetPasswordPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function ResetPasswordRoute() {
  return (
    <Suspense fallback={<main className="page"><p>Loading…</p></main>}>
      <ResetPasswordPage />
    </Suspense>
  );
}
