// Server-only: import this from route handlers and server components, never from a "use client" file.
// All checkout settings come from environment variables (Netlify > Project configuration >
// Environment variables, or .env.local on a laptop). None of them belong in the repo. See .env.example and work/09-payments-delivery.md.

const env = (name: string) => process.env[name]?.trim() || undefined;

// Demo mode fakes Paystack and email so the whole flow can be clicked through without any accounts.
// On: CHECKOUT_DEMO=1, or a test copy without a Paystack test key. Off: CHECKOUT_DEMO=0. Never on the live site.
// A test copy that has been given the live key always runs as a demo, so a test order can't charge a real card.
// DEPLOY_ENV is set in next.config.mjs.
export const isDemo = () => {
  if (process.env.DEPLOY_ENV === "production") return false;
  const isCopy = process.env.DEPLOY_ENV === "preview";
  const key = env("PAYSTACK_SECRET_KEY");
  if (isCopy && key && !key.startsWith("sk_test_")) return true;
  const flag = env("CHECKOUT_DEMO");
  if (flag) return flag === "1";
  return isCopy && !key;
};

// Where Paystack sends the customer back to. A test copy always uses its own address, even if SITE_URL is set.
export function siteUrl() {
  const copyUrl = process.env.DEPLOY_COPY_URL;
  if (process.env.DEPLOY_ENV === "preview" && copyUrl) return copyUrl.replace(/\/$/, "");
  const explicit = env("SITE_URL");
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.DEPLOY_ENV === "production") return "https://rawrooibos.com";
  return "http://localhost:3000";
}

// Signs the pretend payment in demo mode. Not needed on the live site. Any long random string.
export function signingSecret() {
  const s = env("ORDER_SIGNING_SECRET");
  if (s) return s;
  if (isDemo() || process.env.NODE_ENV !== "production") return "dev-only-signing-secret";
  throw new Error("ORDER_SIGNING_SECRET is not set");
}

export const paystack = () => ({
  secretKey: env("PAYSTACK_SECRET_KEY"),
  // Optional: the newer "whsec_" webhook signing secret (Paystack > Settings > API Keys & Webhooks).
  webhookSecret: env("PAYSTACK_WEBHOOK_SECRET"),
});

export const email = () => ({
  resendKey: env("RESEND_API_KEY"),
  from: env("ORDER_EMAIL_FROM") ?? "Raw Rooibos <orders@rawrooibos.com>",
  shop: env("SHOP_EMAIL") ?? "hello@rawrooibos.com",
});

// True when the live checkout has what it needs. The checkout page shows an email fallback otherwise.
export function checkoutReady() {
  if (isDemo()) return true;
  return Boolean(paystack().secretKey);
}
