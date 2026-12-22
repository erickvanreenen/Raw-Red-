"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useCart } from "@/lib/cart-context";
import { MAX_QTY, formatPrice, rawRooibos } from "@/lib/products";
import { LOCKER_SIZES, METHOD_LABEL, PROVINCES, deliveryPrice, packCount, type DeliveryMethod } from "@/lib/shipping";
import { Icon } from "./Icons";

const inputClasses =
  "min-h-12 w-full rounded-field border-[1.5px] border-edge bg-paper px-4 py-3 text-base text-ink transition-colors duration-150 ease-out-quart focus:border-ember aria-[invalid=true]:border-2 aria-[invalid=true]:border-ember-deep";

const labelClasses = "t-label mb-1.5 block";

type FieldName = "email" | "phone" | "name" | "locker" | "address" | "suburb" | "city" | "province" | "postal";

const FIELDS: Record<FieldName, { label: string; msg: string; ok: (v: string) => boolean }> = {
  email: { label: "Email", msg: "Enter an email address like name@example.co.za", ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
  phone: { label: "Mobile number", msg: "Enter a 10-digit mobile number like 082 123 4567, for the courier", ok: (v) => /^(\+27|0)\d{9}$/.test(v.replace(/[\s()-]/g, "")) },
  name: { label: "Full name", msg: "Enter your full name", ok: (v) => v.length > 0 },
  locker: { label: "Pudo locker", msg: "Enter the Pudo locker you'd like it sent to", ok: (v) => v.length > 0 },
  address: { label: "Street address", msg: "Enter your street address", ok: (v) => v.length > 0 },
  suburb: { label: "Suburb", msg: "Enter your suburb", ok: (v) => v.length > 0 },
  city: { label: "City or town", msg: "Enter your city or town", ok: (v) => v.length > 0 },
  province: { label: "Province", msg: "Choose your province", ok: (v) => PROVINCES.some((p) => p.code === v) },
  postal: { label: "Postal code", msg: "Enter your 4-digit postal code", ok: (v) => /^\d{4}$/.test(v) },
};
const ORDER = Object.keys(FIELDS) as FieldName[];
const EMPTY = Object.fromEntries(ORDER.map((f) => [f, ""])) as Record<FieldName, string>;
const CONTACT: FieldName[] = ["email", "phone", "name"];
const DOOR: FieldName[] = ["address", "suburb", "city", "province", "postal"];

const rand = formatPrice;

// `online`: Paystack is configured, so the customer pays on Paystack. Delivery is priced here from the pack
// count (lib/shipping.ts); the server works the price out again and that is what is charged.
// Otherwise the order opens in the customer's email app, addressed to the shop inbox (D14).
export function CheckoutForm({ online, demo = false, policies }: { online: boolean; demo?: boolean; policies: boolean }) {
  const { items, subtotal, clearCart } = useCart();
  const [values, setValues] = useState(EMPTY);
  const [method, setMethod] = useState<DeliveryMethod>("locker");
  const [errors, setErrors] = useState<Partial<Record<FieldName, boolean>>>({});
  const [summary, setSummary] = useState<FieldName[] | null>(null);
  const [sent, setSent] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const problemRef = useRef<HTMLDivElement>(null);

  if (items.length === 0 && !sent) {
    return (
      <div className="mx-auto my-16 max-w-xl rounded-panel bg-paper px-6 py-14 text-center sm:px-8">
        <h1 className="t-title">Your cart is empty</h1>
        <p className="mt-2 text-base text-ink-soft">
          Add a pack of rooibos and it will show up here.
        </p>
        <Link href="/#shop" className="btn btn-primary mt-6">
          Shop the rooibos<Icon name="arrow" />
        </Link>
      </div>
    );
  }

  const packs = packCount(items);
  const tooMany = packs > MAX_QTY;
  const priceFor = (m: DeliveryMethod) => deliveryPrice(m, packs);
  const delivery = priceFor(method);
  const total = subtotal + (delivery ?? 0);
  const fields = online
    ? [...CONTACT, ...(method === "locker" ? (["locker"] as FieldName[]) : DOOR)]
    : (["email", "name", "address", "city", "postal"] as FieldName[]);

  function set(field: FieldName, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field] && FIELDS[field].ok(value.trim())) setErrors((e) => ({ ...e, [field]: false }));
  }

  // Validate on leaving a field once something was typed, or if it is already flagged.
  function blur(field: FieldName) {
    const v = values[field].trim();
    if (v || errors[field]) setErrors((e) => ({ ...e, [field]: !FIELDS[field].ok(v) }));
  }

  function validate() {
    const v = Object.fromEntries(ORDER.map((f) => [f, values[f].trim()])) as Record<FieldName, string>;
    const bad = fields.filter((f) => !FIELDS[f].ok(v[f]));
    setErrors(Object.fromEntries(fields.map((f) => [f, bad.includes(f)])));
    if (bad.length) {
      setSummary(bad);
      window.setTimeout(() => summaryRef.current?.focus(), 0);
      return null;
    }
    setSummary(null);
    return v;
  }

  function fail(message: string) {
    setProblem(message);
    window.setTimeout(() => problemRef.current?.focus(), 0);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const v = validate();
    if (!v) return;
    setProblem(null);
    if (!online) return emailOrder(v);
    if (tooMany || delivery === null) return fail(`We can send up to ${MAX_QTY} packs per order. For more, ask about bulk.`);

    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: v.name, email: v.email, phone: v.phone.replace(/[\s()-]/g, "") },
          delivery:
            method === "locker"
              ? { method, locker: v.locker }
              : { method, address: { address: v.address, suburb: v.suburb, city: v.city, province: v.province, postal: v.postal } },
          items: items.map((i) => ({ sizeId: i.sizeId, quantity: i.quantity })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Try again in a minute.");
      window.location.assign(json.url);
    } catch (err) {
      fail((err as Error).message);
      setBusy(false);
    }
  }

  function emailOrder(v: Record<FieldName, string>) {
    const lines = items.map(
      (item) => `${item.quantity} × ${rawRooibos.name} ${item.label} (${formatPrice(item.price)} each) = ${formatPrice(item.price * item.quantity)}`
    );
    const body = [
      "Order",
      ...lines,
      `Subtotal: ${formatPrice(subtotal)} (delivery cost to be confirmed)`,
      "",
      "Deliver to",
      v.name,
      v.address,
      `${v.city} ${v.postal}`,
      "",
      `Email: ${v.email}`,
    ].join("\n");
    const subject = `Order from ${v.name}: ${items.map((i) => `${i.quantity} × ${i.label}`).join(", ")}`;
    window.location.href = `mailto:${rawRooibos.bulkContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    window.setTimeout(() => sentRef.current?.focus(), 0);
  }

  if (sent) {
    return (
      <div className="mx-auto my-16 max-w-xl rounded-panel bg-paper px-6 py-14 text-center sm:px-8">
        <h1 className="t-headline" ref={sentRef} tabIndex={-1}>
          Almost done, {values.name.trim()}.
        </h1>
        <p className="mx-auto mt-4 max-w-[50ch] text-base leading-[1.65] text-ink-soft">
          Your email app should have opened with your order filled in. Press send there and we&apos;ll
          reply to {values.email.trim()} to confirm the delivery cost and arrange payment. Nothing
          opened? Email your order to{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href={`mailto:${rawRooibos.bulkContactEmail}`}>
            {rawRooibos.bulkContactEmail}
          </a>
          .
        </p>
        <div className="mt-6 flex flex-col items-center gap-2">
          {cleared ? (
            <p className="text-sm text-ink-soft" role="status">Your cart is cleared.</p>
          ) : (
            items.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  clearCart();
                  setCleared(true);
                }}
              >
                I&apos;ve sent it, clear my cart
              </button>
            )
          )}
          <Link href="/" className="link">
            Back to Raw Rooibos<Icon name="arrow" />
          </Link>
        </div>
      </div>
    );
  }

  const describe = (f: FieldName, hint?: string) => [errors[f] ? `${f}-error` : "", hint ?? ""].filter(Boolean).join(" ") || undefined;
  const error = (f: FieldName) =>
    errors[f] && (
      <p className="field-error mt-2" id={`${f}-error`}>
        <Icon name="alert" />
        <span>{FIELDS[f].msg}</span>
      </p>
    );

  const field = (f: FieldName, type: string, autoComplete: string, inputMode?: "numeric" | "tel", hint?: string) => (
    <>
      <label htmlFor={f} className={labelClasses}>
        {FIELDS[f].label}
      </label>
      <input
        id={f}
        name={f}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className={inputClasses}
        value={values[f]}
        onChange={(e) => set(f, e.target.value)}
        onBlur={() => blur(f)}
        aria-invalid={errors[f] || undefined}
        aria-describedby={describe(f, hint ? `${f}-hint` : undefined)}
      />
      {hint && (
        <p className="note mt-2" id={`${f}-hint`}>
          {hint}
        </p>
      )}
      {error(f)}
    </>
  );

  const methodNote: Record<DeliveryMethod, string> = {
    locker: "Collect from a Pudo locker near you. You get an SMS with a PIN when it arrives.",
    door: "The Courier Guy brings it to your door.",
  };

  return (
    <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_380px] lg:gap-14">
      <form onSubmit={submit} noValidate className="order-2 rounded-panel bg-paper p-6 sm:p-8 lg:order-1">
        <h1 className="t-headline">Checkout</h1>
        {demo && (
          <p className="mt-3 rounded-card bg-clay p-3 text-sm text-ink" role="note">
            Demo mode: payment is pretend. No money moves and nothing is booked.
          </p>
        )}

        {summary && (
          <div className="error-summary mt-6" ref={summaryRef} tabIndex={-1}>
            <h3>Check {summary.length} thing{summary.length === 1 ? "" : "s"} before paying</h3>
            <ul>
              {summary.map((f) => (
                <li key={f}>
                  <a
                    href={`#${f}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(f)?.focus();
                    }}
                  >
                    {FIELDS[f].msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <fieldset className="mt-8">
          <legend className="t-title text-[1.25rem]">Contact</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">{field("name", "text", "name")}</div>
            <div className={online ? "" : "sm:col-span-2"}>{field("email", "email", "email")}</div>
            {online && <div>{field("phone", "tel", "tel", "tel")}</div>}
          </div>
        </fieldset>

        {online && (
          <fieldset className="mt-8">
            <legend className="t-title text-[1.25rem]">Delivery</legend>
            <div className="mt-4 grid gap-3">
              {(["locker", "door"] as DeliveryMethod[]).map((m) => {
                const price = priceFor(m);
                return (
                  <label key={m} className="rate">
                    <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />
                    <span className="rate-name">{METHOD_LABEL[m]}</span>
                    <span className="rate-price">{price === null ? "–" : rand(price)}</span>
                    <span className="rate-when">{methodNote[m]}</span>
                  </label>
                );
              })}
            </div>
            <p className="note mt-3">
              Price depends on how many packs you order: {LOCKER_SIZES.map((s, i) => {
                const from = i === 0 ? 1 : LOCKER_SIZES[i - 1].maxPacks + 1;
                const to = Math.min(s.maxPacks, MAX_QTY);
                return `${from}–${to} packs ${rand(s.locker)} to a locker or ${rand(s.door)} to your door`;
              }).join("; ")}. Usually 2 to 4 working days.
            </p>
          </fieldset>
        )}

        <fieldset className="mt-8">
          <legend className="t-title text-[1.25rem]">{online && method === "locker" ? "Which locker?" : "Delivery address"}</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {online && method === "locker" ? (
              <div className="sm:col-span-2">
                {field(
                  "locker",
                  "text",
                  "off",
                  undefined,
                  "Name the locker and its area, like \u201cPick n Pay Fish Hoek\u201d. Find one near you on the Pudo locker map at pudo.co.za."
                )}
              </div>
            ) : (
              <>
                <div className="sm:col-span-2">{field("address", "text", "address-line1")}</div>
                {online && <div>{field("suburb", "text", "address-level3")}</div>}
                <div>{field("city", "text", "address-level2")}</div>
                {online && (
                  <div>
                    <label htmlFor="province" className={labelClasses}>{FIELDS.province.label}</label>
                    <select
                      id="province"
                      name="province"
                      autoComplete="address-level1"
                      className={inputClasses}
                      value={values.province}
                      onChange={(e) => set("province", e.target.value)}
                      onBlur={() => blur("province")}
                      aria-invalid={errors.province || undefined}
                      aria-describedby={describe("province")}
                    >
                      <option value="">Choose…</option>
                      {PROVINCES.map((p) => (
                        <option key={p.code} value={p.code}>{p.name}</option>
                      ))}
                    </select>
                    {error("province")}
                  </div>
                )}
                <div>{field("postal", "text", "postal-code", "numeric")}</div>
              </>
            )}
          </div>
        </fieldset>

        {problem && (
          <div className="error-summary mt-6" ref={problemRef} tabIndex={-1} role="alert">
            <h3>{problem}</h3>
          </div>
        )}

        {!online && (
          <div className="mt-8 rounded-card bg-clay p-5">
            <p className="text-[0.9375rem] leading-relaxed text-ink">
              Online payment isn&apos;t connected yet. Placing your order opens your email app with
              everything filled in. Send it, and we&apos;ll reply to confirm the delivery cost and arrange
              payment.
            </p>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full sm:w-auto" aria-disabled={busy ? true : undefined}>
          {!online ? "Email my order" : busy ? "Opening secure payment…" : `Pay ${rand(total)}`}
          <Icon name="arrow" />
        </button>
        {online && (
          <p className="note mt-3">
            You&apos;ll pay on Paystack&apos;s secure page by card, Instant EFT or Capitec Pay, then come back here.
            {policies && (
              <>
                {" "}By paying, you accept our{" "}
                <a className="underline underline-offset-4" href="/terms" target="_blank">terms</a> and{" "}
                <a className="underline underline-offset-4" href="/returns" target="_blank">returns policy</a> (they open in a new tab).
              </>
            )}
          </p>
        )}
      </form>

      <aside className="order-1 h-fit rounded-panel bg-paper p-6 sm:p-8 lg:order-2">
        <h2 className="t-title text-[1.25rem]">Order summary</h2>
        <ul className="mt-5 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.sizeId} className="flex items-center justify-between gap-4 text-base text-ink">
              <span>
                {rawRooibos.name}, {item.label} <span className="text-ink-soft">× {item.quantity}</span>
              </span>
              <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-5 text-base text-ink">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {online ? (
          <>
            <div className="mt-2 flex items-center justify-between text-base text-ink">
              <span>Delivery</span>
              <span>{delivery === null ? "Ask about bulk" : rand(delivery)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-lg font-semibold text-ink">
              <span>Total</span>
              <span>{rand(total)}</span>
            </div>
          </>
        ) : (
          <p className="mt-1 text-sm text-ink-soft">Delivery cost confirmed by email.</p>
        )}
      </aside>
    </div>
  );
}
