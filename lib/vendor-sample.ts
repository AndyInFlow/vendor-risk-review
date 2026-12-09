import type { CheckId } from "./vendor-review.js";

export const documents = {
  dpa: { name: "Data Processing Addendum", format: "DPA", version: "Version 2.1 · 12 May 2026", excerpts: {
    deletion: { section: "§ 4.2 · Post-termination deletion", text: "Meridian will delete all customer data, including backups, within 30 calendar days of termination." },
    notice: { section: "§ 5.1 · Change notice", text: "Meridian will give customers at least 30 days’ written notice before adding a subprocessor. Customers may object within that period on reasonable data protection grounds." },
    audit: { section: "§ 8.1 · Assurance reports", text: "On request, Meridian will provide its current independent assurance report under confidentiality. Customer on-site audits are available only if expressly required by an applicable regulator." },
  } },
  security: { name: "Security & Recovery Overview", format: "Security brief", version: "Version 1.4 · 9 June 2026", excerpts: {
    backups: { section: "§ 2 · Backup lifecycle", text: "Nightly backups that contain customer data are immutable and age out after 90 days. Early deletion of individual customer data from backups is unavailable." },
    access: { section: "§ 3 · Production access", text: "Production administrators authenticate with phishing-resistant MFA. The security team reviews named administrator access quarterly. Break-glass credentials are exempt from the quarterly review." },
    recovery: { section: "§ 5 · Disaster recovery", text: "Our recovery time objective is four hours and our recovery point objective is one hour. We run a recovery exercise annually." },
  } },
  subprocessors: { name: "Subprocessor Register", format: "Register", version: "Updated 18 June 2026", excerpts: {
    listing: { section: "Current providers · Cloud hosting and support", text: "Harborline Compute — cloud hosting, EU. Northwind Support — customer support tooling, US; added 18 June 2026." },
  } },
} as const;

export type DocumentId = keyof typeof documents;
export type Citation = {
  [Id in DocumentId]: { document: Id; excerpt: keyof (typeof documents)[Id]["excerpts"] }
}[DocumentId];

export function getExcerpt(citation: Citation): { section: string; text: string } {
  switch (citation.document) {
    case "dpa": return documents.dpa.excerpts[citation.excerpt];
    case "security": return documents.security.excerpts[citation.excerpt];
    case "subprocessors": return documents.subprocessors.excerpts[citation.excerpt];
  }
}

export const statuses = {
  conflict: { label: "Conflict", plural: "Conflicts" },
  missing: { label: "Evidence missing", plural: "Evidence gaps" },
  limited: { label: "Coverage limited", plural: "Limited controls" },
} as const;

export const sampleFindings = {
  retention: {
    status: "conflict",
    finding: "The DPA promises backup deletion within 30 days. Operations retain immutable backups for 90 days.",
    gap: "The packet provides no backup exception or evidence that operations can meet the 30-day commitment.",
    followUp: "Ask Meridian’s privacy lead for the actual backup expiry timeline and a revised DPA or evidence of 30-day deletion.",
    owner: "Privacy + Legal",
    citations: [{ document: "dpa", excerpt: "deletion" }, { document: "security", excerpt: "backups" }],
  },
  subprocessors: {
    status: "missing",
    finding: "The current register lists Northwind Support as added on 18 June. The DPA requires 30 days’ written notice before adding a subprocessor.",
    gap: "The packet contains no notice or delivery record. The register alone cannot establish whether notice was timely.",
    followUp: "Request the dated Northwind Support notice, delivery record, and objection window from the vendor manager.",
    owner: "Procurement + Privacy",
    citations: [{ document: "dpa", excerpt: "notice" }, { document: "subprocessors", excerpt: "listing" }],
  },
  audit: {
    status: "limited",
    finding: "The DPA offers an independent assurance report on request and restricts on-site audits to regulator requirements.",
    gap: "The report, its scope, and any remediations are absent from the supplied packet.",
    followUp: "Request the latest assurance report and ask Legal whether the restricted audit right satisfies onboarding requirements.",
    owner: "Legal + Security",
    citations: [{ document: "dpa", excerpt: "audit" }],
  },
  access: {
    status: "limited",
    finding: "The security brief describes MFA and quarterly review for named production admins. Break-glass credentials are excluded from quarterly review.",
    gap: "The packet does not describe how break-glass use or access is reviewed.",
    followUp: "Request the emergency access policy and evidence from the most recent review of break-glass credentials.",
    owner: "Security",
    citations: [{ document: "security", excerpt: "access" }],
  },
  resilience: {
    status: "missing",
    finding: "Meridian states a 4-hour recovery time objective and a 1-hour recovery point objective, with annual recovery exercises.",
    gap: "No exercise date, scope, or results are supplied. The stated objectives are unverified.",
    followUp: "Request the latest recovery exercise report with observed restore time, data loss, and open corrective actions.",
    owner: "Security + Continuity",
    citations: [{ document: "security", excerpt: "recovery" }],
  },
} as const satisfies Record<CheckId, { status: keyof typeof statuses; finding: string; gap: string; followUp: string; owner: string; citations: readonly Citation[] }>;
