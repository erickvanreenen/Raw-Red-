// Server-only. Prices and totals. The browser only ever sends pack ids, quantities, contact details and the
// delivery choice; every price is looked up here, so a tampered cart cannot change what the customer pays.
import { MAX_QTY, rawRooibos } from "@/lib/products";
import {
  PROVINCES,
  deliveryPrice,
  packCount,
  type Customer,
  type DeliveryAddress,
  type DeliveryChoice,
} from "@/lib/shipping";

export interface OrderLine {
  sizeId: string;
  label: string;
  grams: number;
  price: number;
  quantity: number;
}

// What we store on the Paystack transaction and read back after payment.
export interface OrderMetadata {
  items: { sizeId: string; quantity: number }[];
  customer: Customer;
  delivery: DeliveryChoice;
  deliveryPrice: number;
}

export class OrderError extends Error {}

export function priceCart(raw: unknown): OrderLine[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new OrderError("Your cart is empty.");
  const seen = new Set<string>();
  const lines = raw.map((entry) => {
    const sizeId = String((entry as { sizeId?: unknown })?.sizeId ?? "");
    const quantity = Number((entry as { quantity?: unknown })?.quantity);
    const size = rawRooibos.sizes.find((s) => s.id === sizeId);
    if (!size || seen.has(sizeId)) throw new OrderError("Your cart has an item we don't recognise.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) throw new OrderError("Check the quantities in your cart.");
    seen.add(sizeId);
    return { sizeId, label: size.label, grams: size.grams, price: size.price, quantity };
  });
  if (packCount(lines) > MAX_QTY) throw new OrderError(`We can send up to ${MAX_QTY} packs per order. For more, ask about bulk.`);
  return lines;
}

export const subtotalOf = (lines: OrderLine[]) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

const clean = (v: unknown, max = 120) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

export function parseCustomer(raw: unknown): Customer {
  const r = (raw ?? {}) as Record<string, unknown>;
  const c: Customer = {
    name: clean(r.name, 80),
    email: clean(r.email, 120),
    phone: clean(r.phone, 20).replace(/[^\d+]/g, ""),
  };
  const ok = c.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) && /^(\+27|0)\d{9}$/.test(c.phone);
  if (!ok) throw new OrderError("Check your contact details.");
  return c;
}

export function parseDelivery(raw: unknown): DeliveryChoice {
  const r = (raw ?? {}) as Record<string, unknown>;
  if (r.method === "locker") {
    const locker = clean(r.locker, 120);
    if (!locker) throw new OrderError("Tell us which Pudo locker to send it to.");
    return { method: "locker", locker };
  }
  if (r.method === "door") {
    const a = (r.address ?? {}) as Record<string, unknown>;
    const address: DeliveryAddress = {
      address: clean(a.address),
      suburb: clean(a.suburb, 80),
      city: clean(a.city, 80),
      province: clean(a.province, 3).toUpperCase() as DeliveryAddress["province"],
      postal: clean(a.postal, 4),
    };
    const ok =
      address.address && address.suburb && address.city &&
      /^\d{4}$/.test(address.postal) &&
      PROVINCES.some((p) => p.code === address.province);
    if (!ok) throw new OrderError("Check your delivery address.");
    return { method: "door", address };
  }
  throw new OrderError("Choose a delivery option.");
}

export function priceDelivery(delivery: DeliveryChoice, lines: OrderLine[]): number {
  const price = deliveryPrice(delivery.method, packCount(lines));
  if (price === null) throw new OrderError(`We can send up to ${MAX_QTY} packs per order. For more, ask about bulk.`);
  return price;
}

// "RR-" plus date and random letters, e.g. RR-251125-K7QD2M. Used as the Paystack reference and on the waybill.
export function newReference() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => alphabet[b % alphabet.length]).join("");
  return `RR-${ymd}-${rand}`;
}

export const toCents = (rand: number) => Math.round(rand * 100);
