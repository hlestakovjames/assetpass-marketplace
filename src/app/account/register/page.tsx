import type { Metadata } from "next";
import { MarketplaceRegistrationForm } from "@/components/marketplace/marketplace-registration-form";

export const metadata: Metadata = {
  title: "Join Marketplace | AssetPass Marketplace",
  description: "Create an AssetPass identity and explicitly activate Marketplace participation.",
};

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5 py-12">
      <div className="w-full max-w-2xl">
        <MarketplaceRegistrationForm />
      </div>
    </main>
  );
}
