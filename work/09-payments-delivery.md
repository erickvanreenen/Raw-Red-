# Payments and delivery: Paystack + Pudo

Date: 2026-11-25, delivery changed 2026-12-22 from Bob Go to Pudo (The Courier Guy Lockers). Status: built and tested in demo mode on a local build. Not live.

> **Why not Bob Go:** its API and "rates at checkout" need the Starter plan (R286.35 a month), and its cheapest door-to-door price outside Cape Town was R91.57 for any parcel up to 2kg. Pudo is R59 locker to locker for the same small parcel, with no monthly fee. The Bob Go account stays on Pay as you go (R0) as a backup. The Paystack comparison below still stands; the fee example used an older delivery price.

## Recommendation

**Use Paystack for payments and Pudo for delivery.**

Why Paystack over Stitch:

- **Instant EFT.** Paystack takes card, Instant EFT (via Ozow) and Capitec Pay. Stitch's small-business product (Stitch Express) takes card, Capitec Pay, Apple/Google Pay and Pay Later, but **no Instant EFT**. Lots of South Africans pay by EFT, and it's cheaper for you (2% vs about 3%).
- **Slightly cheaper on cards.** Paystack 2.9% + R1; Stitch Express 2.95%.
- **Free payouts.** Paystack pays out free, 2 working days after the sale. Stitch charges R2 per payout (R10 for instant).
- **Easier to build on and test.** Paystack has a clean API, a full test mode with test cards, and lots of documentation. Your friend already uses it, so you have someone to ask.
- **Sole proprietors are accepted.** Paystack's South Africa rules let a sole proprietor sign up without a CIPC registration (see documents below).

Where Stitch would win: quicker payouts (instant, for R10), Pay Later, and Apple/Google Pay. None matter much for a R85 to R295 tea order.

### Fees on a typical order (R275 of tea + R99 delivery = R374)

| | Card | Instant EFT / Capitec Pay |
|---|---|---|
| Paystack | 2.9% + R1 = R11.85, + 15% VAT on the fee = **R13.62** | 2% = R7.48 + VAT = **R8.60** |
| Stitch Express | 2.95% = R11.03 + VAT = **R12.69**, plus R2 per payout | Capitec Pay 2%; no Instant EFT |

Fees are on Paystack's and Stitch's own pricing pages, excluding VAT. Neither has a monthly fee.

## Comparison detail

| | Paystack | Stitch Express |
|---|---|---|
| Local cards | 2.9% + R1 (R1 waived under R10) | 2.95% |
| International cards | 3.1% + R1 | 3.4% |
| Instant EFT | 2%, via Ozow | Not offered |
| Capitec Pay | 2% | 2% |
| Other | Amex, SnapScan/Scan to Pay QR | Apple Pay, Google Pay, Pay Later 5.7% |
| Payouts | Free, 2 working days (Monday's sales arrive Wednesday) | R2 standard (up to 3 working days), R10 instant |
| Monthly fee | None | None |
| Sign-up | Self sign-up. Sole proprietor: ID, proof of address (under 6 months), bank confirmation letter (under 6 months), all in the same name. Instant EFT and Capitec Pay need an extra check, about 3 working days. | Self sign-up, "verified within 1 business day"; documents depend on business type (not published) |
| Test mode | Yes: test keys and test cards | Yes: test credentials, less documented |
| From a Next.js site on Vercel | Simple REST API, redirect to Paystack's hosted page, webhook with signature | REST API with payment links; webhooks via Svix (one extra package) |

Unconfirmed, ask Paystack if it matters: whether Instant EFT and Capitec Pay can be tried in test mode (card certainly can), and the sole-proprietor collection limit (Paystack's own pages say both R80,000 and R1,000,000).

## Pudo (The Courier Guy Lockers)

- **What it is:** The Courier Guy's locker network, booked at customer.tcglocker.co.za. You drop the parcel at any Pudo locker; it goes to the customer's chosen locker (they get an SMS with a PIN) or their door.
- **Cost:** no monthly fee; you pay per shipment from a prepaid balance. Price depends only on the locker size, not on distance or weight.
- **Prices the checkout charges** (in `lib/shipping.ts`; update them when The Courier Guy changes its prices):

| Packs (250g) | Locker | Locker to locker | Locker to door |
|---|---|---|---|
| 1 – 4 | XS, 60 × 17 × 8 cm, 2kg | R59 | R79 |
| 5 – 8 | S, 60 × 41 × 8 cm, 5kg | R69 | R89 |
| more than 8 | bulk enquiry | | |

- Locker-to-locker prices and sizes checked in your account on 22 Dec 2026. Locker-to-door prices come from The Courier Guy's November 2026 list as published by insaka.co.za, and exclude a monthly fuel surcharge, which comes out of the tea price.
- A 250g pouch is 25 × 8 × 5 cm. Lying flat, 4 fit the XS locker with room for a flyer bag. Post orders in a flat flyer bag, not a box.
- **API:** Settings > API Keys in the portal, no plan needed. Not connected yet: for now you book each order by hand.

## How the new checkout works

1. Customer fills in name, email and mobile, and picks **Pudo locker** (and types which one) or **Courier to your door** (and gives the address). The price shows straight away from the table above.
2. **Pay**: the site works out the total from its own pack price and the delivery table, and sends the customer to Paystack's secure page. The browser never sets a price.
3. Paystack calls the site's webhook when money arrives. The site checks the signature, asks Paystack again for the payment, and checks the amount matches the order.
4. **You get an order email** with the packs, the customer, where to send it, and what to book: "Locker to locker, size XS" or "Locker to door, size S", with the order number to use as the reference. Book it at customer.tcglocker.co.za and drop the parcel at a locker.
5. The customer gets a confirmation email (from the site) and a receipt (from Paystack), and sees a thank-you page.

Safety built in:

- Prices can't be edited in the browser: the server prices every order itself, and checks the paid amount against its own prices again after payment.
- A payment that doesn't add up to a valid order gets a "CHECK" email instead of an order email: don't ship it until you've looked.
- Old saved carts (with 100g packs or the old R110 price) are cleaned up when the page loads.
- Until the Paystack key is set, checkout falls back to today's "Email my order" flow, so merging this early doesn't break the shop.

## Setup checklist for Erick

You need to do these yourself (accounts, ID documents, keys). I can't open accounts or handle your keys.

### 1. Paystack (about 15 minutes, then a few days' review)
- [ ] Sign up at paystack.com/za as a South African business (sole proprietor is fine).
- [ ] Upload: ID, proof of address (under 6 months), bank confirmation letter (under 6 months). Names must match.
- [ ] Settings > Preferences: switch on **Instant EFT** and **Capitec Pay** (extra review, about 3 working days).
- [ ] Settings > API Keys & Webhooks, **Test mode**: copy the test secret key (`sk_test_…`).
- [ ] Same page, test webhook URL: `https://<your preview link>/api/webhooks/paystack` while testing; later the live one: `https://rawrooibos.com/api/webhooks/paystack`.

### 2. Pudo
- [ ] Load credit in your Courier Guy account (customer.tcglocker.co.za) before the first order.
- [ ] Optional: start a New order to a home address and check the locker-to-door price and fuel surcharge.

### 3. Email (recommended, about 10 minutes)
- [ ] Sign up at resend.com (free up to 3,000 emails a month), add rawrooibos.com, and add the DNS records it shows.
- [ ] Create an API key.
- Without this, the order email to you and the customer's confirmation aren't sent. Paystack still emails the customer a receipt, and each order's details (packs, name, phone, where to send it) are on the payment in the Paystack dashboard.

### 4. Netlify environment variables (Project configuration > Environment variables)
Set test keys first, for **Branch deploys** and **Deploy Previews**. Tick "Contains secret values" for the keys only. See `.env.example`.

| Name | Value |
|---|---|
| `PAYSTACK_SECRET_KEY` | `sk_test_…` (later `sk_live_…`, Production only) |
| `RESEND_API_KEY` | from Resend |
| `SITE_URL` | not needed: the live site uses `https://rawrooibos.com` |

### 5. Test on a preview, then go live
- [ ] I push this to a branch; Netlify builds a test copy (free).
- [ ] Place a test order with Paystack test card `4084 0840 8408 4081`, expiry `11/27`, CVV `408`.
- [ ] Check: the emails arrive and the payment shows in Paystack (test mode).
- [ ] When happy: swap to the live key in Production, register the live webhook, and give the OK to merge to `main` (which publishes rawrooibos.com).

## Not done yet (later, if wanted)
- Booking the Pudo shipment automatically after payment, and a locker picker on the map (needs a Pudo API key).
- Refunds from the site (do them in the Paystack dashboard).
- Demo mode (pretend payments) for trying the flow without accounts: on automatically for test copies without a Paystack test key, or set `CHECKOUT_DEMO=1` locally. It never runs on the live site.

## Sources
- Paystack pricing: https://paystack.com/za/pricing
- Paystack pay by bank (Instant EFT, Capitec Pay): https://support.paystack.com/hc/en-us/articles/360019166720-Pay-with-EFT
- Paystack South Africa compliance: https://support.paystack.com/hc/en-us/articles/360021063639
- Paystack API: https://paystack.com/docs/payments/accept-payments/ and /webhooks/
- Stitch Express pricing: https://www.stitch.money/express ; API: https://express.stitch.money/api-docs
- Bob Go pricing: https://www.bobgo.co.za/pricing ; API: https://developer.bobgo.co.za
