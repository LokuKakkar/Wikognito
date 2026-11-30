import type { Metadata } from "next";
import { ArticleImportPage } from "@/components/admin/ArticleImportPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AdminArticlesRoute() {
  return <ArticleImportPage />;
}
