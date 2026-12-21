import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { business, missingFacts, policiesUpdated, policiesVisible } from "@/lib/business";

export const policyMetadata = (title: string, description: string): Metadata => ({
  title: `${title} | Raw Rooibos`,
  description,
  ...(missingFacts.length ? { robots: { index: false } } : {}),
});

export function PolicyPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  if (!policiesVisible) notFound();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <article className="wrap policy">
          {missingFacts.length > 0 && (
            <p className="policy-draft" role="note">
              Draft, not published. Still to confirm: {missingFacts.join(", ")}.
            </p>
          )}
          <h1 className="t-headline">{title}</h1>
          <p className="t-lead">{intro}</p>
          {children}
          <p className="note">Last updated {policiesUpdated}</p>
        </article>
      </main>
      <Footer />
    </>
  );
}

// A confirmed fact, or a marked gap when it is still missing.
export function Fact({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <mark className="policy-gap">[{label}: to confirm]</mark>;
}

export function Mail() {
  return <a href={`mailto:${business.email}`}>{business.email}</a>;
}

export function ShopDetails() {
  return (
    <dl className="policy-facts">
      <div><dt>Shop</dt><dd>{business.tradingName}, {business.website}</dd></div>
      <div><dt>Owner</dt><dd><Fact value={business.legalName} label="Legal name" /></dd></div>
      <div><dt>Legal status</dt><dd><Fact value={business.legalStatus} label="Legal status" /></dd></div>
      <div><dt>Address, also for legal documents</dt><dd><Fact value={business.physicalAddress} label="Physical address" /></dd></div>
      <div><dt>Phone</dt><dd><Fact value={business.phone} label="Phone number" /></dd></div>
      <div><dt>Email</dt><dd><Mail /></dd></div>
    </dl>
  );
}
