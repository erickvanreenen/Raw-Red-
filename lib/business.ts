// Who the shop is, as South African law (ECT Act s43) and Paystack require it to appear on the site.
// null = not confirmed yet: the policy pages show a marked gap, and none of them are published until it is filled in.
export const business = {
  tradingName: "Raw Rooibos",
  website: "rawrooibos.com",
  email: "hello@rawrooibos.com",
  // Full legal name of the person or company that owns the shop. Must match the Paystack account.
  legalName: null as string | null,
  // For example "sole proprietor", or "private company, registration 2026/123456/07".
  legalStatus: null as string | null,
  physicalAddress: null as string | null,
  phone: null as string | null,
  // The person who answers privacy questions. For a sole proprietor that is the owner.
  informationOfficer: null as string | null,
};

export const policiesUpdated = "21 December 2026";

export const missingFacts = [
  !business.legalName && "legal name",
  !business.legalStatus && "legal status",
  !business.physicalAddress && "physical address",
  !business.phone && "phone number",
  !business.informationOfficer && "information officer",
].filter((v): v is string => Boolean(v));

// Drafts can be read locally and on test copies, never on the live site (DEPLOY_ENV: next.config.mjs).
export const policiesVisible = missingFacts.length === 0 || process.env.DEPLOY_ENV !== "production";

export const policyLinks = [
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns and refunds" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];
