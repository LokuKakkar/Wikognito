import type { Metadata } from "next";
import { ProfilePage } from "@/components/ProfilePage";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
