import type { Metadata } from "next";
import { OrganizationApplicationStatus } from "@/components/marketplace/organization-application-status";

export const metadata: Metadata = {
  title: "Organisation application status | AssetPass Marketplace",
  description: "View the status of your Marketplace organisation application.",
};

export default function OrganizationApplicationStatusPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5 py-12">
      <div className="w-full max-w-2xl">
        <OrganizationApplicationStatus />
      </div>
    </main>
  );
}
