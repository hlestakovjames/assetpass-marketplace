import { InfoPage } from "@/components/marketplace/info-page";

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Marketplace contact"
      title="Get in touch with the Marketplace team."
      intro="For questions about Marketplace discovery, participation or support, contact the appropriate team using the addresses below."
      sections={[
        {
          title: "Marketplace enquiries",
          body: (
            <div>
              <p>For general questions about AssetPass Marketplace, listings, providers and participation.</p>
              <a className="font-semibold text-[var(--teal-dark)] underline" href="mailto:marketplace@nexushubgroup.co.ke">
                marketplace@nexushubgroup.co.ke
              </a>
            </div>
          ),
        },
        {
          title: "Marketplace support",
          body: (
            <div>
              <p>For assistance with Marketplace access, account support and using Marketplace features.</p>
              <a className="font-semibold text-[var(--teal-dark)] underline" href="mailto:marketplace.support@nexushubgroup.co.ke">
                marketplace.support@nexushubgroup.co.ke
              </a>
            </div>
          ),
        },
      ]}
      notice="Please do not send passwords, authentication codes, payment card details or sensitive identity documents by email."
      actionLabel="Explore Marketplace"
      actionHref="/"
    />
  );
}
