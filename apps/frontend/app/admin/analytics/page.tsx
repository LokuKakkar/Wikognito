import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAnalyticsPage } from "@/components/admin/analytics/AdminAnalyticsPage";

export const metadata: Metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

export default function AdminAnalyticsRoute() {
  return (
    <Suspense fallback={null}>
      <AdminAnalyticsPage />
    </Suspense>
  );
}
