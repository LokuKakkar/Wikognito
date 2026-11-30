import type { Metadata } from "next";
import { LoginPage } from "@/components/LoginPage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function LoginRoute() {
  return <LoginPage />;
}
