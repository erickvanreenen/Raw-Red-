import Link from "next/link";
import { Mail, PolicyPage, ShopDetails, policyMetadata } from "@/components/PolicyPage";

export const metadata = policyMetadata("Terms", "Who Raw Rooibos is and the terms that apply when you buy from us.");

export default function TermsPage() {
  return (
    <PolicyPage title="Terms" intro="These terms apply when you buy tea from this site.">
      <h2>Who you&apos;re buying from</h2>
      <ShopDetails />

      <h2>What we sell</h2>
      <p>
        We sell 100% rooibos (Aspalathus linearis), unpasteurised, with nothing added. Batches vary a little in
        colour and taste. Always brew it with freshly boiled water.
      </p>

      <h2>Prices</h2>
      <p>
        Prices are in South African rand. Checkout shows the price of your tea, the delivery cost and the full
        total before you pay. If we list a price that is clearly a mistake, we&apos;ll contact you, and you can pay
        the right price or cancel for a full refund.
      </p>

      <h2>Placing an order</h2>
      <p>
        You can check and change your cart, address and delivery option before you pay, or leave without buying.
        You need to be 18 or older to order.
      </p>
      <p>
        Payment goes through Paystack, by card or another method shown on its page. Your order is confirmed when
        the payment succeeds. We&apos;ll email you a summary; please keep it as your record, and ask us if you need
        another copy.
      </p>

      <h2>Delivery, returns and privacy</h2>
      <p>These pages are part of these terms:</p>
      <ul>
        <li><Link href="/delivery">Delivery</Link></li>
        <li><Link href="/returns">Returns and refunds</Link></li>
        <li><Link href="/privacy">Privacy</Link></li>
      </ul>

      <h2>If something goes wrong</h2>
      <p>
        Email <Mail /> first and we&apos;ll try to put it right. If we can&apos;t agree, you can take your complaint
        to the National Consumer Commission at <a href="https://thencc.org.za">thencc.org.za</a>.
      </p>
      <p>
        South African law applies. Nothing in these terms takes away your rights under the Consumer Protection Act
        or the Electronic Communications and Transactions Act.
      </p>

      <h2>Changes to these terms</h2>
      <p>If we change these terms, the version on this page when you order is the one that applies to that order.</p>
    </PolicyPage>
  );
}
