import type { Metadata } from "next";
import { AdminPlayGamePage } from "@/components/admin/AdminPlayGamePage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AdminPlayArticleRoute({
  params,
}: {
  params: Promise<{ articleId: string }>;
}) {
  const { articleId } = await params;
  return <AdminPlayGamePage articleId={decodeURIComponent(articleId)} />;
}
