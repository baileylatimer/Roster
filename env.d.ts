/// <reference types="@remix-run/node" />
/// <reference types="vite/client" />

declare namespace NodeJS {
  interface ProcessEnv {
    // Sanity
    SANITY_PROJECT_ID: string;
    SANITY_DATASET: string;
    SANITY_API_VERSION: string;
    SANITY_READ_TOKEN?: string;

    // Supabase
    SUPABASE_URL: string;
    SUPABASE_ANON_KEY: string;
    SUPABASE_SERVICE_ROLE_KEY: string;

    // Stripe (platform account)
    STRIPE_SECRET_KEY: string;
    STRIPE_PUBLISHABLE_KEY: string;
    STRIPE_WEBHOOK_SECRET: string;
    STRIPE_CONNECT_CLIENT_ID: string;
    STRIPE_PRICE_PRO_MONTHLY?: string;

    // Resend
    RESEND_API_KEY: string;
    EMAIL_FROM: string;

    // Twilio (post-MVP, feature-flagged)
    TWILIO_ACCOUNT_SID?: string;
    TWILIO_AUTH_TOKEN?: string;
    TWILIO_FROM_NUMBER?: string;

    // App
    APP_URL: string;
    SESSION_SECRET: string;
    NODE_ENV: "development" | "production" | "test";
  }
}
