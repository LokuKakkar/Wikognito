import type { Metadata } from "next";
import { AdminPuzzlesPage } from "@/components/admin/AdminPuzzlesPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AdminPuzzlesRoute() {
  return <AdminPuzzlesPage />;
}
