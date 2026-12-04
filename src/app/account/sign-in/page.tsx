import { permanentRedirect } from "next/navigation";

export default function LegacyMarketplaceSignInPage() {
  permanentRedirect("/sign-in");
}
