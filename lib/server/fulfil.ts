// Server-only. What happens once Paystack confirms a payment: check it, then email the shop (with everything
// needed to book the Pudo shipment) and the customer. Safe to run more than once for the same payment.
import { formatPrice, rawRooibos } from "@/lib/products";
import { METHOD_LABEL, deliveryWhere, lockerFor, packCount } from "@/lib/shipping";
import { email } from "./config";
import { sendEmail } from "./email";
import { parseCustomer, parseDelivery, priceCart, priceDelivery, subtotalOf, toCents, type OrderLine } from "./order";
import type { PaidTransaction } from "./paystack";

export type CheckResult =
  | { ok: true; lines: OrderLine[]; subtotal: number; deliveryPrice: number; total: number }
  | { ok: false; reason: string };

// The amount paid must equal what our own price list and our own delivery table add up to.
// This catches a payment started outside our checkout with made-up order details.
export function checkPayment(tx: PaidTransaction): CheckResult {
  if (tx.status !== "success") return { ok: false, reason: `Payment status is ${tx.status}` };
  if (tx.currency !== "ZAR") return { ok: false, reason: `Unexpected currency ${tx.currency}` };
  try {
    const m = tx.metadata;
    const lines = priceCart(m.items);
    parseCustomer(m.customer);
    const deliveryPrice = priceDelivery(parseDelivery(m.delivery), lines);
    // A price change between paying and this check would show here; Erick sorts those out by hand.
    if (deliveryPrice !== m.deliveryPrice) return { ok: false, reason: `Delivery was R${m.deliveryPrice}, the table now says R${deliveryPrice}` };
    const subtotal = subtotalOf(lines);
    const total = subtotal + deliveryPrice;
    if (toCents(total) !== tx.amountCents) return { ok: false, reason: `Paid ${tx.amountCents / 100}, expected ${total}` };
    return { ok: true, lines, subtotal, deliveryPrice, total };
  } catch (e) {
    return { ok: false, reason: `Order details unreadable: ${(e as Error).message}` };
  }
}

function orderText(tx: PaidTransaction, lines: OrderLine[], subtotal: number, deliveryPrice: number, total: number) {
  const { customer: c, delivery: d } = tx.metadata;
  return [
    `Order ${tx.reference}`,
    "",
    ...lines.map((l) => `${l.quantity} × ${rawRooibos.name} ${l.label} = ${formatPrice(l.price * l.quantity)}`),
    `Subtotal: ${formatPrice(subtotal)}`,
    `Delivery (${METHOD_LABEL[d.method]}): ${formatPrice(deliveryPrice)}`,
    `Total paid: ${formatPrice(total)}`,
    "",
    "Send to",
    c.name,
    deliveryWhere(d),
    `Phone: ${c.phone}`,
    `Email: ${c.email}`,
  ].join("\n");
}

export async function fulfilOrder(tx: PaidTransaction): Promise<{ ok: boolean; note: string }> {
  const shop = email().shop;
  const check = checkPayment(tx);
  if (!check.ok) {
    // Money arrived but the order doesn't add up: don't ship, flag it for Erick.
    await sendEmail(shop, `CHECK: payment ${tx.reference} needs a look`,
      `Paystack reports a payment we could not match to a valid order.\nReason: ${check.reason}\nReference: ${tx.reference}\nAmount: R${(tx.amountCents / 100).toFixed(2)}\n\nDon't ship it yet. Look it up in the Paystack dashboard.`);
    return { ok: false, note: check.reason };
  }
  const { lines, subtotal, deliveryPrice, total } = check;
  const { customer, delivery } = tx.metadata;
  const size = lockerFor(packCount(lines))?.code ?? "?";
  const booking =
    delivery.method === "locker"
      ? `Book it: The Courier Guy Lockers > New order > Locker to locker, size ${size}, to the locker above.`
      : `Book it: The Courier Guy Lockers > New order > Locker to door, size ${size}, to the address above.`;

  const text = orderText(tx, lines, subtotal, deliveryPrice, total);
  // Paystack retries the webhook until it gets a 200, so a repeat can send this email twice; the reference
  // in the subject makes a duplicate easy to spot.
  await sendEmail(shop, `New order ${tx.reference}: ${lines.map((l) => `${l.quantity} × ${l.label}`).join(", ")}`, `${text}\n\n${booking}\nUse ${tx.reference} as the reference.`, customer.email);
  await sendEmail(
    customer.email,
    `Your Raw Rooibos order ${tx.reference}`,
    `Hi ${customer.name.split(" ")[0]},\n\nThanks for your order. Your payment went through and we're packing it now. The Courier Guy will send you a tracking link once it's on its way${delivery.method === "locker" ? ", and a PIN to open the locker when it arrives" : ""}.\n\n${text}\n\nQuestions? Reply to this email or write to ${shop}.\n\nRaw Rooibos`,
    shop
  );
  return { ok: true, note: `Emailed shop and customer (${delivery.method}, size ${size})` };
}
