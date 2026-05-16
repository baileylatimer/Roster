import type { LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { createUserSession } from "~/lib/session.server";
import { supabaseAdmin } from "~/lib/supabase.server";

/**
 * Supabase magic-link callback handler.
 * Supabase redirects here after the user clicks the email link.
 * The URL contains a `code` param (PKCE flow) or `access_token` (implicit).
 * We exchange it for a session and store it in our cookie.
 */
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const handle = url.searchParams.get("handle");
  const name = url.searchParams.get("name");
  const redirectTo = url.searchParams.get("redirect") ?? "/dashboard";

  if (!code) {
    // No code — redirect to login with error
    throw redirect("/login?error=invalid_link");
  }

  try {
    // Exchange code for session
    const { data, error } = await supabaseAdmin.auth.exchangeCodeForSession(code);

    if (error || !data.session) {
      console.error("Auth callback error:", error);
      throw redirect("/login?error=expired_link");
    }

    const { session, user } = data;

    // If this is a new signup (handle + name provided), create the instructor row
    if (handle && name && user) {
      const { data: existing } = await supabaseAdmin
        .from("instructors")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (!existing) {
        const { error: insertError } = await supabaseAdmin.from("instructors").insert({
          id: user.id,
          handle,
          display_name: decodeURIComponent(name),
          theme: "cream",
          timezone: "America/Los_Angeles",
          default_currency: "usd",
          plan: "free",
          stripe_charges_enabled: false,
          cancellation_policy_hours: 12,
          refund_policy: "credit",
        });

        if (insertError) {
          console.error("Failed to create instructor:", insertError);
          // Don't block login — they can complete profile later
        }
      }
    }

    // Create our session cookie
    return createUserSession({
      request,
      user: {
        id: user.id,
        email: user.email ?? "",
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      },
      redirectTo: handle ? "/dashboard/settings?onboarding=1" : redirectTo,
    });
  } catch (err) {
    if (err instanceof Response) throw err;
    console.error("Auth callback unexpected error:", err);
    throw redirect("/login?error=unknown");
  }
}

// This route only runs server-side — no UI needed
export default function AuthCallback() {
  return (
    <div className="min-h-dvh bg-bg flex items-center justify-center">
      <p className="text-sm text-ink-muted">Signing you in…</p>
    </div>
  );
}
