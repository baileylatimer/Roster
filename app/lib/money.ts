/**
 * Money utilities — all amounts stored as cents (integers) in the DB.
 * Never use floating point for money.
 */

/**
 * Format cents as a display string.
 * formatMoney(5000) → "$50.00"
 * formatMoney(5000, 'usd', { compact: true }) → "$50"
 */
export function formatMoney(
  cents: number,
  currency = "usd",
  options: { compact?: boolean } = {}
): string {
  const amount = cents / 100;
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: options.compact && cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return formatted;
}

/**
 * Parse a dollar string to cents.
 * parseToCents("50") → 5000
 * parseToCents("50.50") → 5050
 */
export function parseToCents(dollarString: string): number {
  const cleaned = dollarString.replace(/[^0-9.]/g, "");
  const amount = parseFloat(cleaned);
  if (isNaN(amount)) return 0;
  return Math.round(amount * 100);
}

/**
 * Apply a promo code discount to an amount.
 */
export function applyDiscount(
  amountCents: number,
  kind: "percent" | "amount",
  value: number
): number {
  if (kind === "percent") {
    const discount = Math.round(amountCents * (value / 100));
    return Math.max(0, amountCents - discount);
  }
  // kind === "amount" — value is in cents
  return Math.max(0, amountCents - value);
}

/**
 * Calculate Stripe's processing fee (passed to student).
 * 2.9% + $0.30 for US cards.
 */
export function stripeProcessingFee(amountCents: number): number {
  return Math.round(amountCents * 0.029) + 30;
}

/**
 * Total amount student pays including Stripe fee.
 */
export function totalWithStripeFee(amountCents: number): number {
  return amountCents + stripeProcessingFee(amountCents);
}
