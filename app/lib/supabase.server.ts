// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL ?? "https://placeholder.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "placeholder";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? "placeholder";

// Supabase's realtime client requires a WebSocket implementation.
// On Node < 22 without the `ws` package, it throws at import time.
// We provide a no-op stub since this is a server-only client that never
// uses realtime subscriptions (all DB access is via REST/fetch).
class NoopWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = NoopWebSocket.CLOSED;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(..._args: unknown[]) {}
  close() {}
  send() {}
  addEventListener() {}
  removeEventListener() {}
  dispatchEvent() { return false; }
}

/**
 * Server-side Supabase client using the service role key.
 * This bypasses RLS — only use in server actions/loaders.
 * Never expose this client or its key to the browser.
 *
 * Typed as `any` to avoid Supabase's complex generic inference issues
 * with hand-authored Database types. Cast results to your types explicitly.
 * Replace with generated types from `supabase gen types typescript` once
 * the project is created.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabaseAdmin: SupabaseClient<any> = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: fetch,
      // @ts-expect-error — NoopWebSocket satisfies the interface for server use
      WebSocket: NoopWebSocket,
    },
  }
);

/**
 * Create a Supabase client scoped to a user's JWT.
 * Use this when you want RLS to apply (e.g. reading user's own data).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createUserClient(accessToken: string): SupabaseClient<any> {
  return createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        // @ts-expect-error — NoopWebSocket satisfies the interface for server use
        WebSocket: NoopWebSocket,
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
