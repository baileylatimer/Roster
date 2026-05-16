import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { requireUser } from "~/lib/session.server";
import { supabaseAdmin } from "~/lib/supabase.server";
import { formatMoney } from "~/lib/money";
import { formatClassDate, formatClassTimeOnly } from "~/lib/tz";

export const meta: MetaFunction = () => [{ title: "Dashboard — Roster" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireUser(request);

  // Fetch instructor + upcoming classes + this-month stats in parallel
  const [instructorRes, upcomingRes, statsRes] = await Promise.all([
    supabaseAdmin
      .from("instructors")
      .select("id, display_name, plan, stripe_charges_enabled")
      .eq("id", user.id)
      .single(),

    supabaseAdmin
      .from("classes")
      .select(`
        id, title, slug, starts_at, ends_at, timezone, capacity, status, cover_image_url,
        ticket_types(id, price_cents, capacity_per_purchase),
        bookings(id, status, payment_status)
      `)
      .eq("instructor_id", user.id)
      .eq("status", "published")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(5),

    supabaseAdmin
      .from("payments")
      .select("amount_cents, status")
      .eq("instructor_id", user.id)
      .eq("status", "succeeded")
      .gte("created_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
  ]);

  const instructor = instructorRes.data;
  const upcomingClasses = upcomingRes.data ?? [];

  // Calculate stats
  const monthRevenue = (statsRes.data ?? []).reduce(
    (sum, p) => sum + (p.amount_cents ?? 0),
    0
  );

  const totalBookings = upcomingClasses.reduce(
    (sum, c) => sum + ((c.bookings as { id: string }[])?.length ?? 0),
    0
  );

  return json({
    instructor,
    upcomingClasses,
    stats: {
      monthRevenue,
      totalBookings,
      upcomingCount: upcomingClasses.length,
    },
  });
}

export default function DashboardHome() {
  const { instructor, upcomingClasses, stats } = useLoaderData<typeof loader>();

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto md:px-8 md:py-8">
      {/* ── Header ── */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            {greeting}
          </p>
          <h1 className="font-display text-2xl text-ink">
            {instructor?.display_name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {"Here\u2019s what\u2019s happening today."}
          </p>
        </div>

        <Link
          to="/dashboard/classes/new"
          className="btn btn-primary btn-md"
          aria-label="Create new class"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span className="hidden sm:inline">New class</span>
        </Link>
      </div>

      {/* ── Stats strip ── */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "This month", value: formatMoney(stats.monthRevenue, "usd", { compact: true }) },
          { label: "Bookings", value: stats.totalBookings.toString() },
          { label: "Upcoming", value: stats.upcomingCount.toString() },
        ].map((stat) => (
          <div key={stat.label} className="card p-4 text-center">
            <p className="font-display text-2xl text-ink" style={{ letterSpacing: "-0.02em" }}>
              {stat.value}
            </p>
            <p className="text-xs text-ink-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Stripe connect banner ── */}
      {instructor && !instructor.stripe_charges_enabled && (
        <div className="card p-4 mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Connect Stripe to accept payments</p>
            <p className="text-xs text-ink-muted mt-0.5">
              Set up payouts so students can pay online.
            </p>
          </div>
          <Link
            to="/dashboard/settings/payouts"
            className="btn btn-primary btn-sm shrink-0"
          >
            Connect
          </Link>
        </div>
      )}

      {/* ── Upcoming classes ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg text-ink">Upcoming classes</h2>
          <Link to="/dashboard/classes" className="text-xs text-ink-muted hover:text-ink transition-colors">
            View all
          </Link>
        </div>

        {upcomingClasses.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-sm text-ink-muted mb-4">No upcoming classes yet.</p>
            <Link to="/dashboard/classes/new" className="btn btn-primary btn-md">
              Create your first class
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingClasses.map((cls) => {
              const bookings = (cls.bookings as { id: string; status: string }[]) ?? [];
              const activeBookings = bookings.filter((b) => b.status === "booked" || b.status === "attended" || b.status === "walkin");
              const spotsUsed = activeBookings.length;
              const spotsLeft = cls.capacity - spotsUsed;
              const isFull = spotsLeft <= 0;

              return (
                <Link
                  key={cls.id}
                  to={`/dashboard/classes/${cls.id}`}
                  className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  {/* Cover image or placeholder */}
                  <div className="w-14 h-14 rounded-md bg-surface-raised border border-line overflow-hidden shrink-0">
                    {cls.cover_image_url ? (
                      <img src={cls.cover_image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink-faint">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{cls.title}</p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {formatClassDate(cls.starts_at, cls.timezone)} · {formatClassTimeOnly(cls.starts_at, cls.timezone)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      {/* Capacity bar */}
                      <div className="flex-1 h-1 bg-surface-raised rounded-full overflow-hidden max-w-[80px]">
                        <div
                          className="h-full bg-ink rounded-full transition-all"
                          style={{ width: `${Math.min(100, (spotsUsed / cls.capacity) * 100)}%` }}
                        />
                      </div>
                      <span className="text-2xs text-ink-muted">
                        {spotsUsed}/{cls.capacity}
                      </span>
                      {isFull && (
                        <span className="pill pill-paid text-2xs">Full</span>
                      )}
                    </div>
                  </div>

                  <span className="pill bg-surface-raised text-ink-muted text-2xs shrink-0">
                    Published
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Quick actions ── */}
      <div className="mt-8">
        <h2 className="font-display text-lg text-ink mb-4">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Share your page", to: `/dashboard/settings`, icon: "↗" },
            { label: "View payments", to: "/dashboard/payments", icon: "◎" },
            { label: "Manage packs", to: "/dashboard/packs", icon: "◈" },
            { label: "Promo codes", to: "/dashboard/promos", icon: "◇" },
          ].map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
            >
              <span className="text-lg text-ink-muted">{action.icon}</span>
              <span className="text-sm text-ink">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
