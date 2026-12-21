import { Mail, PolicyPage, policyMetadata } from "@/components/PolicyPage";

export const metadata = policyMetadata("Returns and refunds", "How to return Raw Rooibos tea, what we refund, and how long a refund takes.");

export default function ReturnsPage() {
  return (
    <PolicyPage title="Returns and refunds" intro="If something is wrong with your tea, we'll replace it or refund you. You choose.">
      <h2>If something is wrong</h2>
      <p>This covers tea that arrives damaged, is the wrong pack, or isn&apos;t good quality.</p>
      <ol>
        <li>Email <Mail /> with your order number, what&apos;s wrong, and a photo if you can.</li>
        <li>Tell us whether you want a replacement or a refund.</li>
        <li>If we need the tea back, we&apos;ll arrange the collection and pay for it.</li>
      </ol>
      <p>
        Please tell us as soon as you notice. By law you have six months from delivery to return goods that are
        faulty or not of good quality.
      </p>

      <h2>If you change your mind</h2>
      <p>
        You can return unopened packs within 7 days of receiving them. Email us first. You pay to send them back,
        and we refund the price of the tea once it arrives sealed and undamaged. We don&apos;t refund the original
        delivery cost.
      </p>
      <p>Because this is food, we can&apos;t take back an opened pack unless something is wrong with it.</p>

      <h2>If you want to cancel</h2>
      <p>Email us before the courier collects your order and we&apos;ll refund you in full, including delivery.</p>

      <h2>How refunds are paid</h2>
      <p>
        We start your refund within 5 working days of agreeing to it, or of receiving the tea back. It goes to the
        card or account you paid with, and usually takes 3 to 10 working days to show. If we can&apos;t send it
        back that way, we&apos;ll ask for your bank details and pay you by EFT.
      </p>

      <h2>Your rights</h2>
      <p>This policy adds to your rights under South African law, including the Consumer Protection Act. It doesn&apos;t replace them.</p>
    </PolicyPage>
  );
}
