import type { Metadata } from "next";
import { AdminDossierEditPage } from "@/components/admin/AdminDossierEditPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AdminDossierEditRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminDossierEditPage id={id} />;
}
