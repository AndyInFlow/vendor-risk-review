export const siteName = "Vendor Evidence Review";
export const siteTagline = "Evidence checks for vendor onboarding";
export const siteDescription =
  "Compare vendor agreements, security overviews, and subprocessor registers. Explore a fictional review with role-specific checklists, cited findings, and human disposition.";
export const siteShortDescription =
  "A vendor evidence review demo for procurement, privacy, and security teams, with an optional local Eve agent.";
export const siteKeywords = [
  "vendor evidence review",
  "third-party risk assessment",
  "vendor due diligence",
  "data processing addendum",
  "subprocessor review",
  "vercel eve",
];

export function getSiteUrl(): URL {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    "http://localhost:3000";
  return new URL(configuredUrl.startsWith("http") ? configuredUrl : `https://${configuredUrl}`);
}
