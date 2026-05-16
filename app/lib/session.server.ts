import { createCookieSessionStorage, redirect } from "@remix-run/node";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is required");
}

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__roster_session",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secrets: [process.env.SESSION_SECRET],
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
});

export async function getSession(request: Request) {
  return sessionStorage.getSession(request.headers.get("Cookie"));
}

export async function commitSession(session: Awaited<ReturnType<typeof getSession>>) {
  return sessionStorage.commitSession(session);
}

export async function destroySession(session: Awaited<ReturnType<typeof getSession>>) {
  return sessionStorage.destroySession(session);
}

// ── Auth helpers ───────────────────────────────────────────────────────────────

export interface SessionUser {
  id: string;
  email: string;
  accessToken: string;
  refreshToken: string;
}

export async function getUserFromSession(request: Request): Promise<SessionUser | null> {
  const session = await getSession(request);
  const user = session.get("user") as SessionUser | undefined;
  return user ?? null;
}

/**
 * Require an authenticated instructor session.
 * Redirects to /login if not authenticated.
 */
export async function requireUser(request: Request): Promise<SessionUser> {
  const user = await getUserFromSession(request);
  if (!user) {
    const url = new URL(request.url);
    throw redirect(`/login?redirect=${encodeURIComponent(url.pathname)}`);
  }
  return user;
}

export async function createUserSession({
  request,
  user,
  redirectTo,
}: {
  request: Request;
  user: SessionUser;
  redirectTo: string;
}) {
  const session = await getSession(request);
  session.set("user", user);
  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  });
}

export async function logout(request: Request, redirectTo = "/login") {
  const session = await getSession(request);
  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await destroySession(session),
    },
  });
}
