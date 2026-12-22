// Delivery data the browser and the server both use. No secrets here.
//
// Courier: Pudo (now "The Courier Guy Lockers"). Prices depend only on the locker size, not on distance or
// weight, so the checkout works them out here instead of asking the courier for a quote.
// Locker-to-locker prices checked in Erick's Courier Guy account on 22 Dec 2026. Locker-to-door prices are from
// The Courier Guy's November 2026 list as published by insaka.co.za (not yet seen in the account) and exclude a
// monthly fuel surcharge, which comes out of the tea price. Update these when The Courier Guy changes its prices.

export const PROVINCES = [
  { code: "WC", name: "Western Cape" },
  { code: "EC", name: "Eastern Cape" },
  { code: "NC", name: "Northern Cape" },
  { code: "FS", name: "Free State" },
  { code: "KZN", name: "KwaZulu-Natal" },
  { code: "NW", name: "North West" },
  { code: "GP", name: "Gauteng" },
  { code: "MP", name: "Mpumalanga" },
  { code: "LP", name: "Limpopo" },
] as const;

export type ProvinceCode = (typeof PROVINCES)[number]["code"];

export type DeliveryMethod = "locker" | "door";

// A packed 250g pouch is 25 × 8 × 5 cm. Lying flat, 4 fit the XS locker (60 × 17 × 8 cm, 2kg) with room for a
// flyer bag; the S locker (60 × 41 × 8 cm, 5kg) takes up to 11. The shop caps an order at 8 (MAX_QTY).
export const LOCKER_SIZES = [
  { code: "XS", maxPacks: 4, locker: 59, door: 79 },
  { code: "S", maxPacks: 11, locker: 69, door: 89 },
] as const;

export const TRACKING_URL = "https://thecourierguy.co.za/";

// Pack count in 250g units, so a future smaller pack doesn't push an order into a bigger locker on its own.
export const packCount = (lines: { grams: number; quantity: number }[]) =>
  Math.ceil(lines.reduce((sum, l) => sum + l.grams * l.quantity, 0) / 250);

export function lockerFor(packs: number) {
  return LOCKER_SIZES.find((s) => packs <= s.maxPacks) ?? null;
}

export function deliveryPrice(method: DeliveryMethod, packs: number): number | null {
  const size = lockerFor(packs);
  return size ? size[method] : null;
}

export const METHOD_LABEL: Record<DeliveryMethod, string> = {
  locker: "Pudo locker",
  door: "Courier to your door",
};

export interface Customer {
  name: string;
  email: string;
  phone: string;
}

export interface DeliveryAddress {
  address: string;
  suburb: string;
  city: string;
  province: ProvinceCode;
  postal: string;
}

// What the customer chose. A locker is named in their own words (e.g. "Fish Hoek Town Square"); Erick books the
// shipment to it in The Courier Guy's portal.
export type DeliveryChoice = { method: "locker"; locker: string } | { method: "door"; address: DeliveryAddress };

export function deliveryWhere(d: DeliveryChoice): string {
  if (d.method === "locker") return `Pudo locker: ${d.locker}`;
  const a = d.address;
  const province = PROVINCES.find((p) => p.code === a.province)?.name ?? a.province;
  return `${a.address}, ${a.suburb}, ${a.city}, ${province}, ${a.postal}`;
}
