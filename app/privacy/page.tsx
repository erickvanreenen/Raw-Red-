import { Fact, Mail, PolicyPage, ShopDetails, policyMetadata } from "@/components/PolicyPage";
import { business } from "@/lib/business";

export const metadata = policyMetadata("Privacy", "What Raw Rooibos collects when you order, who sees it, how long we keep it, and your rights under POPIA.");

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy" intro="We only collect what we need to sell you tea and get it to you. We don't sell your details or use them for adverts.">
      <h2>What we collect and why</h2>
      <ul>
        <li><strong>When you order:</strong> your name, email, phone number, delivery address and what you bought, so we can deliver it, contact you about it and keep a record.</li>
        <li><strong>When you ask about bulk:</strong> your name, email, business name if you give it, and your message, so we can reply.</li>
        <li><strong>When you visit the site:</strong> our hosting company records basic technical details, such as your IP address, to run the site and keep it secure.</li>
      </ul>
      <p>
        You choose whether to give us these details, but we can&apos;t deliver an order without them.
      </p>

      <h2>Your card details</h2>
      <p>
        You pay on Paystack&apos;s secure page. Your card number and banking details go to Paystack, not to us, and
        we never see or store them. Paystack&apos;s{" "}
        <a href="https://paystack.com/za/terms#privacy">privacy policy</a> explains how it handles them.
      </p>

      <h2>Your cart and cookies</h2>
      <p>
        Your cart and the pack size you last bought are saved in your own browser so they&apos;re there when you
        come back. We don&apos;t use advertising or tracking cookies.
      </p>

      <h2>Who else sees your details</h2>
      <p>We share only what each one needs to do its job:</p>
      <ul>
        <li>Paystack, which takes your payment</li>
        <li>The Courier Guy (Pudo), who deliver your order</li>
        <li>our website host and email provider, which run the site and send your order emails</li>
        <li>the tax authorities or the police, if the law requires it</li>
      </ul>
      <p>
        Some of these companies store information outside South Africa, including in Ireland and the United States.
        We use established companies that commit to protecting it.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep order records for at least five years, because tax law requires it. We delete bulk enquiries that don&apos;t
        lead to an order after 12 months.
      </p>

      <h2>Your rights</h2>
      <p>
        Under the Protection of Personal Information Act (POPIA) you can ask to see the details we hold about you,
        correct them, object to how we use them, or ask us to delete them. We may have to keep some records that
        the law requires. Email <Mail /> and we&apos;ll answer within 30 days.
      </p>
      <p>We&apos;ll only send you marketing emails if you ask for them.</p>

      <h2>Who to contact</h2>
      <p>
        Privacy questions go to our information officer, <Fact value={business.informationOfficer} label="Information officer" />.
      </p>
      <ShopDetails />
      <p>
        If we don&apos;t sort it out, you can complain to the Information Regulator at{" "}
        <a href="mailto:POPIAComplaints@inforegulator.org.za">POPIAComplaints@inforegulator.org.za</a>, on 010 023
        5200, or at <a href="https://inforegulator.org.za/complaints/">inforegulator.org.za</a>. Its address is
        Woodmead North Office Park, 54 Maxwell Drive, Woodmead, Johannesburg, 2191.
      </p>
    </PolicyPage>
  );
}
