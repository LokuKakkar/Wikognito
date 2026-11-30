import type { Metadata } from "next";
import { ForgotPasswordPage } from "@/components/ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />;
}
