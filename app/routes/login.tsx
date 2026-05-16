import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { Form, Link, useActionData, useNavigation, useSearchParams } from "@remix-run/react";
import { getUserFromSession } from "~/lib/session.server";
import { supabaseAdmin } from "~/lib/supabase.server";

export const meta: MetaFunction = () => [
  { title: "Sign in — Roster" },
];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromSession(request);
  if (user) throw redirect("/dashboard");
  return null;
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  try {
    const appUrl = process.env.APP_URL || "http://localhost:5173";
    const { error } = await supabaseAdmin.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${appUrl}/auth/callback`,
        shouldCreateUser: false, // login only — signup has its own flow
      },
    });

    if (error) {
      // If user doesn't exist, guide them to signup
      if (error.message.includes("not found") || error.message.includes("Invalid")) {
        return { error: "No account found with that email. Did you mean to sign up?" };
      }
      return { error: error.message };
    }

    return { success: true, email };
  } catch (err) {
    console.error("Login error:", err);
    return { error: "Something went wrong. Please try again." };
  }
}

export default function Login() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isSubmitting = navigation.state === "submitting";

  const success = actionData && "success" in actionData && actionData.success;
  const error = actionData && "error" in actionData ? actionData.error : null;
  const email = actionData && "email" in actionData ? actionData.email : null;

  return (
    <div className="min-h-dvh bg-bg flex flex-col items-center justify-center px-6 py-12">
      {/* Logo */}
      <Link to="/" className="font-display text-2xl text-ink mb-12 tracking-tight">
        Roster
      </Link>

      <div className="w-full max-w-sm">
        {success ? (
          /* ── Success state ── */
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-surface-raised border border-line flex items-center justify-center mx-auto mb-6">
              <span className="text-xl">✉</span>
            </div>
            <h1 className="font-display text-2xl mb-3">Check your email</h1>
            <p className="text-sm text-ink-muted leading-relaxed mb-6">
              We sent a sign-in link to{" "}
              <span className="text-ink font-medium">{email}</span>.
              Click the link to sign in — it expires in 10 minutes.
            </p>
            <p className="text-xs text-ink-faint">
              {"Didn\u2019t get it? Check your spam folder, or "}
              <button
                onClick={() => window.location.reload()}
                className="text-ink-muted underline hover:text-ink"
              >
                try again
              </button>
              .
            </p>
          </div>
        ) : (
          /* ── Login form ── */
          <>
            <div className="mb-8">
              <h1 className="font-display text-3xl mb-2">Welcome back.</h1>
              <p className="text-sm text-ink-muted">
                {"Don\u2019t have an account? "}
                <Link
                  to={`/signup${searchParams.get("redirect") ? `?redirect=${searchParams.get("redirect")}` : ""}`}
                  className="text-ink underline hover:opacity-70 transition-opacity"
                >
                  Sign up free
                </Link>
              </p>
            </div>

            <Form method="post" className="space-y-4">
              {searchParams.get("redirect") && (
                <input type="hidden" name="redirect" value={searchParams.get("redirect") ?? ""} />
              )}

              <div>
                <label htmlFor="email" className="label block mb-2">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  className={`input ${error ? "input-error" : ""}`}
                />
                {error && (
                  <p className="mt-2 text-xs text-status-error">{error}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary btn-lg w-full"
              >
                {isSubmitting ? "Sending link…" : "Send sign-in link"}
              </button>
            </Form>

            <p className="mt-6 text-center text-xs text-ink-faint">
              We use magic links — no password needed.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
