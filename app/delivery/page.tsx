import Link from "next/link";
import { Mail, PolicyPage, policyMetadata } from "@/components/PolicyPage";

export const metadata = policyMetadata("Delivery", "Where Raw Rooibos delivers, how long it takes, what it costs, and what happens if a parcel is late.");

export default function DeliveryPage() {
  return (
    <PolicyPage title="Delivery" intro="We deliver anywhere in South Africa, usually in 2 to 4 working days.">
      <h2>What it costs</h2>
      <p>
        Up to 4 packs: R59 to a Pudo locker, or R79 to your door. 5 to 8 packs: R69 to a locker, or R89 to your
        door. You see the full total at checkout, before you pay. Nothing is added afterwards.
      </p>

      <h2>How long it takes</h2>
      <p>
        Most orders arrive 2 to 4 working days after you pay. Farms and small towns can take longer, and so can
        orders placed around public holidays.
      </p>
      <p>
        We send your order with The Courier Guy, to a Pudo locker you choose or to your door. We share your name
        and phone number with them so they can reach you. For a locker, you get an SMS with a PIN when it arrives.
      </p>

      <h2>If your parcel is late or lost</h2>
      <p>
        Email <Mail /> with your order number and we&apos;ll follow it up with the courier. If the parcel is lost,
        we&apos;ll send your order again or refund you in full, including delivery. You choose.
      </p>
      <p>
        If your order hasn&apos;t arrived within 30 days, you can cancel it by giving us seven days&apos; written
        notice, and we&apos;ll refund you in full.
      </p>

      <h2>If we run out</h2>
      <p>
        We&apos;re a small farm. If we can&apos;t fill your order, we&apos;ll tell you straight away and refund
        everything you paid.
      </p>

      <h2>Check your address</h2>
      <p>
        If you spot a mistake after ordering, email us as soon as you can. We can change the address or locker until
        we send it. If a parcel comes back because the address was wrong, we&apos;ll ask you to pay for the
        second delivery.
      </p>

      <h2>Large orders</h2>
      <p>For more than 8 packs (2kg), <Link href="/#bulk">ask about bulk</Link> and we&apos;ll quote delivery separately.</p>
    </PolicyPage>
  );
}
