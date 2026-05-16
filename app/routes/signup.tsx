import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { Form, Link, useActionData, useNavigation, useSearchParams } from "@remix-run/react";
import { z } from "zod";
import { getUserFromSession } from "~/lib/session.server";
import { supabaseAdmin } from "~/lib/supabase.server";

export const meta: MetaFunction = () => [
  { title: "Create your account — Roster" },
];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromSession(request);
  if (user) throw redirect("/dashboard");
  return null;
}

const SignupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  handle: z
    .string()
    .min(3, "Handle must be at least 3 characters")
    .max(30, "Handle must be 30 characters or less")
    .regex(/^[a-z0-9_-]+$/, "Handle can only contain lowercase letters, numbers, - and _"),
});

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const raw = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    handle: String(formData.get("handle") ?? "").trim().toLowerCase(),
  };

  // Validate
  const result = SignupSchema.safeParse(raw);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as string;
      fieldErrors[field] = issue.message;
    });
    return { fieldErrors, values: raw };
  }

  const { name, email, handle } = result.data;

  try {
    // Check handle availability
    const { data: existingHandle } = await supabaseAdmin
      .from("instructors")
      .select("handle")
      .eq("handle", handle)
      .maybeSingle();

    if (existingHandle) {
      return {
        fieldErrors: { handle: "That handle is already taken. Try another." },
        values: raw,
      };
    }

    // Check reserved handles
    const { data: reserved } = await supabaseAdmin
      .from("reserved_handles")
      .select("handle")
      .eq("handle", handle)
      .maybeSingle();

    if (reserved) {
      return {
        fieldErrors: { handle: "That handle is reserved. Please choose another." },
        values: raw,
      };
    }

    // Create Supabase auth user + send magic link
    const appUrl = process.env.APP_URL || "http://localhost:5173";
    const { error } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: {
        redirectTo: `${appUrl}/auth/callback?handle=${handle}&name=${encodeURIComponent(name)}`,
      },
    });

    if (error) {
      return { error: error.message, values: raw };
    }

    return { success: true, email };
  } catch (err) {
    console.error("Signup error:", err);
    return { error: "Something went wrong. Please try again.", values: raw };
  }
}

export default function Signup() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isSubmitting = navigation.state === "submitting";

  const success = actionData && "success" in actionData && actionData.success;
  const error = actionData && "error" in actionData ? actionData.error : null;
  const fieldErrors = actionData && "fieldErrors" in actionData ? actionData.fieldErrors : {};
  const values = actionData && "values" in actionData ? actionData.values : null;
  const email = actionData && "email" in actionData ? actionData.email : null;
  const plan = searchParams.get("plan");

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
              We sent a confirmation link to{" "}
              <span className="text-ink font-medium">{email}</span>.
              Click the link to finish setting up your account.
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
          /* ── Signup form ── */
          <>
            <div className="mb-8">
              <h1 className="font-display text-3xl mb-2">
                {plan === "pro" ? "Start your free trial." : "Create your account."}
              </h1>
              <p className="text-sm text-ink-muted">
                Already have an account?{" "}
                <Link to="/login" className="text-ink underline hover:opacity-70 transition-opacity">
                  Sign in
                </Link>
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-status-error-bg border border-status-error/20">
                <p className="text-xs text-status-error">{error}</p>
              </div>
            )}

            <Form method="post" className="space-y-4">
              {plan && <input type="hidden" name="plan" value={plan} />}

              <div>
                <label htmlFor="name" className="label block mb-2">
                  Your name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Rocío Martinez"
                  defaultValue={values?.name ?? ""}
                  className={`input ${fieldErrors && "name" in fieldErrors ? "input-error" : ""}`}
                />
                {fieldErrors && "name" in fieldErrors && (
                  <p className="mt-1.5 text-xs text-status-error">{fieldErrors.name}</p>
                )}
              </div>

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
                  defaultValue={values?.email ?? ""}
                  className={`input ${fieldErrors && "email" in fieldErrors ? "input-error" : ""}`}
                />
                {fieldErrors && "email" in fieldErrors && (
                  <p className="mt-1.5 text-xs text-status-error">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="handle" className="label block mb-2">
                  Your handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint select-none">
                    roster.app/
                  </span>
                  <input
                    id="handle"
                    name="handle"
                    type="text"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    placeholder="rocio"
                    defaultValue={values?.handle ?? ""}
                    className={`input pl-[5.5rem] ${fieldErrors && "handle" in fieldErrors ? "input-error" : ""}`}
                  />
                </div>
                {fieldErrors && "handle" in fieldErrors ? (
                  <p className="mt-1.5 text-xs text-status-error">{fieldErrors.handle}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-faint">
                    Lowercase letters, numbers, - and _ only. Cannot be changed later.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary btn-lg w-full"
              >
                {isSubmitting ? "Creating account…" : "Create account"}
              </button>
            </Form>

            <p className="mt-6 text-center text-xs text-ink-faint">
              By signing up you agree to our{" "}
              <Link to="/legal/terms" className="underline hover:text-ink-muted">
                Terms
              </Link>{" "}
              and{" "}
              <Link to="/legal/privacy" className="underline hover:text-ink-muted">
                Privacy Policy
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}
