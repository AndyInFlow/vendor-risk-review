export const checks = {
  retention: { title: "Data retention & deletion", question: "Do deletion windows agree across commitments and operating practices, including backups?" },
  subprocessors: { title: "Subprocessor oversight", question: "Does the evidence identify subprocessors and support the required notice and objection process?" },
  audit: { title: "Customer audit rights", question: "What can the customer inspect, under what conditions, and is independent evidence available?" },
  access: { title: "Privileged access", question: "Are MFA and access reviews in scope for privileged accounts, including exceptions?" },
  resilience: { title: "Recovery readiness", question: "Are recovery targets documented and supported by a recent test?" },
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
