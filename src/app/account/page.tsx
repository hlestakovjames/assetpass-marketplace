import type { Metadata } from "next";
import { AccountHome } from "@/components/marketplace/account-home";

export const metadata: Metadata = {
  title: "Marketplace dashboard | AssetPass Marketplace",
  description: "Manage your individual Marketplace participation and organisation representation.",
  robots: { index: false, follow: false },
};

export default function AccountHomePage() {
  return <AccountHome />;
}
