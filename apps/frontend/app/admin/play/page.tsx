import type { Metadata } from "next";
import { AdminPlayPickerPage } from "@/components/admin/AdminPlayPickerPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AdminPlayRoute() {
  return <AdminPlayPickerPage />;
}
