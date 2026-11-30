import type { Metadata } from "next";
import { AdminDossiersPage } from "@/components/admin/AdminDossiersPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AdminDossiersRoute() {
  return <AdminDossiersPage />;
}
