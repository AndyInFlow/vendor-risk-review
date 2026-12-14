export const checks = {
  retention: { title: "Data retention and deletion", question: "Do the vendor’s deletion timelines, including backups, match the contract?" },
  subprocessors: { title: "Subprocessor notice", question: "Who handles the data, and did the vendor give customers time to object?" },
  audit: { title: "Customer audit rights", question: "When can customers audit the vendor, and can they get an independent report?" },
  access: { title: "Privileged access", question: "Which admin accounts require MFA and regular access reviews?" },
  resilience: { title: "Disaster recovery", question: "Did a recent test show the vendor can meet its recovery targets?" },
} as const;

export type CheckId = keyof typeof checks;

export const roles = [
  { id: "procurement", label: "Procurement", description: "Contract commitments and onboarding decisions", checks: ["retention", "subprocessors", "audit"] },
  { id: "privacy", label: "Privacy", description: "Data handling, vendor changes, and access scope", checks: ["retention", "subprocessors", "access"] },
  { id: "security", label: "Security", description: "Independent assurance and operating controls", checks: ["audit", "access", "resilience"] },
] as const satisfies readonly { id: string; label: string; description: string; checks: readonly CheckId[] }[];

export type ReviewRole = (typeof roles)[number];
export const maxFiles = 5;
export const maxUploadBytes = 4 * 1024 * 1024;
export const maxUploadLabel = "4 MB total";
