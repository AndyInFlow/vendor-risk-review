import { ContractReviewApp } from "@/app/_components/contract-review-app";
import { VendorReviewApp } from "@/app/_components/vendor-review-app";
import { isLiveReviewEnabled } from "@/lib/live-review";
import { getSiteUrl, siteDescription, siteKeywords, siteName } from "@/lib/site";

export default function Page() {
  const siteUrl = getSiteUrl();
  const webApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteName,
    url: siteUrl.toString(),
    description: siteDescription,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    keywords: siteKeywords.join(", "),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: ["Role-specific vendor evidence checklists", "Cross-document findings with source excerpts", "Human disposition", "Optional local Eve review"],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApp).replace(/</g, "\\u003c") }} />
      <VendorReviewApp liveReview={isLiveReviewEnabled() ? <ContractReviewApp /> : undefined} />
    </>
  );
}
