// Which kind of copy this is, worked out while building because Netlify only gives CONTEXT and
// DEPLOY_PRIME_URL to the build, not to the running site. Vercel is kept so the old host works until the switch.
//   "production" = the live site, "preview" = a test copy, "" = a laptop.
// Anything unfamiliar on a host counts as production, so demo mode can never turn on there by accident.
const onNetlify = process.env.NETLIFY === "true";
const deployEnv = onNetlify
  ? ["deploy-preview", "branch-deploy"].includes(process.env.CONTEXT) ? "preview" : "production"
  : process.env.VERCEL
    ? process.env.VERCEL_ENV === "preview" ? "preview" : "production"
    : "";
const deployUrl = onNetlify
  ? process.env.DEPLOY_PRIME_URL
  : process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Neither value is a secret: both end up in the public JavaScript.
  env: { DEPLOY_ENV: deployEnv, DEPLOY_COPY_URL: deployUrl ?? "" },
};

export default nextConfig;
