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
  limited: { label: "Limited coverage", plural: "Limited controls" },
} as const;

export const sampleFindings = {
  retention: {
    status: "conflict",
    finding: "The data processing addendum (DPA) requires deletion within 30 days. The security brief says backups expire after 90 days and can’t be deleted early.",
    gap: "The documents show no backup exception or proof of deletion within 30 days.",
    followUp: "Ask Meridian’s privacy lead for proof of 30-day deletion or a revised contract that reflects the backup timeline.",
    owner: "Privacy + Legal",
    citations: [{ document: "dpa", excerpt: "deletion" }, { document: "security", excerpt: "backups" }],
  },
  subprocessors: {
    status: "missing",
    finding: "Meridian added Northwind Support on 18 June. The DPA requires 30 days’ written notice before adding a subprocessor.",
    gap: "The packet includes no copy of the notice or proof of when Meridian sent it.",
    followUp: "Ask the vendor manager for the notice, proof of delivery, and the deadline to object.",
    owner: "Procurement + Privacy",
    citations: [{ document: "dpa", excerpt: "notice" }, { document: "subprocessors", excerpt: "listing" }],
  },
  audit: {
    status: "limited",
    finding: "The DPA offers an independent assurance report on request. On-site audits are available only when a regulator requires them.",
    gap: "The packet leaves out the report, the controls it covers, and any corrective actions.",
    followUp: "Request the latest report. Ask Legal whether the audit terms meet onboarding requirements.",
    owner: "Legal + Security",
    citations: [{ document: "dpa", excerpt: "audit" }],
  },
  access: {
    status: "limited",
    finding: "Production admins use MFA. Meridian checks named admin accounts quarterly and exempts emergency access credentials.",
    gap: "The packet doesn’t say how Meridian reviews emergency access or its use.",
    followUp: "Request the emergency access policy and the results of the latest credential review.",
    owner: "Security",
    citations: [{ document: "security", excerpt: "access" }],
  },
  resilience: {
    status: "missing",
    finding: "Meridian says it runs annual recovery tests and aims to restore service within 4 hours with up to 1 hour of data loss.",
    gap: "The packet includes no test date, scope, or results to verify those targets.",
    followUp: "Request the latest test report, including actual restore time, data loss, and fixes still owed.",
    owner: "Security + Continuity",
    citations: [{ document: "security", excerpt: "recovery" }],
  },
} as const satisfies Record<CheckId, { status: keyof typeof statuses; finding: string; gap: string; followUp: string; owner: string; citations: readonly Citation[] }>;
