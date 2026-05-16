import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  apiVersion: "2026-04-22.dahlia",
  typescript: true,
});

/**
 * Create a Stripe Connect Express account for an instructor.
 * Returns the account ID to store in the DB.
 */
export async function createConnectAccount(email: string) {
  const account = await stripe.accounts.create({
    type: "express",
    email,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
    business_type: "individual",
    settings: {
      payouts: {
        schedule: { interval: "daily" },
      },
    },
  });
  return account;
}

/**
 * Generate an onboarding link for a Connect Express account.
 */
export async function createAccountLink(
  accountId: string,
  refreshUrl: string,
  returnUrl: string
) {
  return stripe.accountLinks.create({
    account: accountId,
    refresh_url: refreshUrl,
    return_url: returnUrl,
    type: "account_onboarding",
  });
}

/**
 * Create a PaymentIntent for a class booking.
 * Money flows directly to the instructor's Connect account.
 * Roster takes no application fee (subscription model).
 */
export async function createBookingPaymentIntent({
  amountCents,
  currency = "usd",
  instructorStripeAccountId,
  metadata,
}: {
  amountCents: number;
  currency?: string;
  instructorStripeAccountId: string;
  metadata: Record<string, string>;
}) {
  return stripe.paymentIntents.create({
    amount: amountCents,
    currency,
    automatic_payment_methods: { enabled: true },
    transfer_data: {
      destination: instructorStripeAccountId,
    },
    metadata,
  });
}

/**
 * Verify a Stripe webhook signature and return the event.
 * Throws if the signature is invalid.
 */
export async function verifyWebhookSignature(
  payload: string,
  signature: string
): Promise<Stripe.Event> {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error("STRIPE_WEBHOOK_SECRET is required");
  }
  return stripe.webhooks.constructEventAsync(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );
}

/**
 * Issue a full or partial refund on a PaymentIntent.
 */
export async function refundPaymentIntent(
  paymentIntentId: string,
  amountCents?: number
) {
  return stripe.refunds.create({
    payment_intent: paymentIntentId,
    ...(amountCents ? { amount: amountCents } : {}),
  });
}
