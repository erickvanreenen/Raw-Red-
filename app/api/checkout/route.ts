import { NextResponse } from "next/server";
import { checkoutReady } from "@/lib/server/config";
import {
  OrderError,
  newReference,
  parseCustomer,
  parseDelivery,
  priceCart,
  priceDelivery,
  subtotalOf,
  toCents,
} from "@/lib/server/order";
import { initializePayment } from "@/lib/server/paystack";

// POST { customer, delivery, items } -> { url } of the Paystack payment page.
// The total is worked out here from our own pack prices and the Pudo price table.
export async function POST(req: Request) {
  if (!checkoutReady()) return NextResponse.json({ error: "Online checkout isn't set up yet." }, { status: 503 });
  try {
    const body = await req.json();
    const customer = parseCustomer(body.customer);
    const delivery = parseDelivery(body.delivery);
    const lines = priceCart(body.items);
    const deliveryPrice = priceDelivery(delivery, lines);
    const total = subtotalOf(lines) + deliveryPrice;
    const reference = newReference();
    const { url } = await initializePayment({
      reference,
      email: customer.email,
      amountCents: toCents(total),
      metadata: {
        items: lines.map((l) => ({ sizeId: l.sizeId, quantity: l.quantity })),
        customer,
        delivery,
        deliveryPrice,
      },
    });
    return NextResponse.json({ url, reference });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("checkout failed", e);
    return NextResponse.json({ error: "We couldn't start the payment. Nothing was charged. Try again in a minute." }, { status: 502 });
  }
}
