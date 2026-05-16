import type { MetaFunction } from "@remix-run/node";
import { Link } from "@remix-run/react";
import { useEffect, useRef } from "react";

export const meta: MetaFunction = () => [
  { title: "Roster — Booking for independent instructors" },
  {
    name: "description",
    content:
      "Replace Calendly, spreadsheets, and DM bookings with one clean platform. Built for dance instructors, yoga teachers, and movement creators.",
  },
];

// ── Feature data ──────────────────────────────────────────────────────────────

const features = [
  {
    icon: "↗",
    title: "Shareable booking links",
    body: "Every class gets a link optimized for Instagram stories, link-in-bio, TikTok, and WhatsApp. One tap to register.",
  },
  {
    icon: "◎",
    title: "Live attendance roster",
    body: "Check students in at the door from your phone. See who's paid, who's on Zelle, who's a walk-in — all in one view.",
  },
  {
    icon: "⬡",
    title: "Stripe + manual payments",
    body: "Accept cards and Apple Pay online. Track Zelle, Venmo, and cash manually. Mark comps and walk-ins with one tap.",
  },
  {
    icon: "◈",
    title: "Packs & passes",
    body: "Sell class packs, monthly memberships, and workshops. Credits track automatically — no spreadsheet needed.",
  },
  {
    icon: "◇",
    title: "Promo codes & tier pricing",
    body: "Run bring-a-friend deals, first-class discounts, and custom ticket types. The flexibility Calendly never had.",
  },
  {
    icon: "◉",
    title: "Your brand, not ours",
    body: "Five curated themes. Your photos, your colors, your vibe. Booking pages that feel like you — not generic software.",
  },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    description: "For instructors just getting started.",
    features: [
      "Up to 4 classes per month",
      "Shareable booking page",
      "Card & Apple Pay via Stripe",
      "Manual payment tracking",
      "Booking confirmation emails",
      "1 brand theme",
    ],
    cta: "Get started free",
    href: "/signup",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "per month",
    description: "For instructors running a real business.",
    features: [
      "Unlimited classes",
      "Packs, passes & memberships",
      "Promo codes & tier pricing",
      "Waitlist management",
      "24h reminder emails",
      "All 5 brand themes",
      "Custom handle",
      "No Roster watermark",
    ],
    cta: "Start free trial",
    href: "/signup?plan=pro",
    highlight: true,
  },
];

const testimonials = [
  {
    quote:
      "I used to spend 30 minutes before every class chasing Zelle payments and checking my DMs. Now I just open Roster.",
    name: "Rocío M.",
    role: "Reggaetón Heels Instructor · Los Angeles",
  },
  {
    quote:
      "My students love that they can book in two taps from my Instagram story. The booking page actually looks like my brand.",
    name: "Daniela V.",
    role: "Yoga & Pilates · Miami",
  },
  {
    quote:
      "The pack system is a game changer. My regulars buy a 10-class pack and I don't have to think about it again.",
    name: "Ashley K.",
    role: "Contemporary Dance · New York",
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function Index() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // GSAP animations — loaded dynamically to avoid SSR issues
    let ctx: { revert: () => void } | null = null;

    import("gsap").then(({ gsap }) => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          // Hero entrance
          gsap.from(".hero-word", {
            y: 60,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            delay: 0.1,
          });

          gsap.from(".hero-sub", {
            y: 20,
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            delay: 0.6,
          });

          gsap.from(".hero-cta", {
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            delay: 0.85,
          });

          // Feature cards stagger on scroll
          gsap.from(".feature-card", {
            y: 40,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: featuresRef.current,
              start: "top 80%",
            },
          });

          // Testimonials
          gsap.from(".testimonial-card", {
            y: 30,
            opacity: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".testimonials-section",
              start: "top 80%",
            },
          });
        });
      });
    });

    return () => ctx?.revert();
  }, []);

  return (
    <div className="min-h-dvh bg-bg">
      {/* ── Nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-bg/80 backdrop-blur-md border-b border-line">
        <span className="font-display text-xl tracking-tight text-ink">Roster</span>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm text-ink-muted hover:text-ink transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="btn btn-primary btn-sm"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-dvh flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center overflow-hidden"
      >
        {/* Subtle grain texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />

        <p className="label mb-6 hero-sub">
          Booking for independent instructors
        </p>

        <h1 className="font-display text-balance max-w-3xl mx-auto mb-8" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", lineHeight: 1.0 }}>
          {"Your classes.\nYour students.\nOne place.".split("\n").map((line, i) => (
            <span key={i} className="block overflow-hidden">
              <span className="hero-word block">{line}</span>
            </span>
          ))}
        </h1>

        <p className="hero-sub text-ink-muted text-lg max-w-md mx-auto mb-10 leading-relaxed">
          Replace Calendly, spreadsheets, and DM bookings with one clean platform built for dance instructors, yoga teachers, and movement creators.
        </p>

        <div className="hero-cta flex flex-col sm:flex-row items-center gap-3">
          <Link to="/signup" className="btn btn-primary btn-lg w-full sm:w-auto">
            Start for free
          </Link>
          <Link to="/pricing" className="btn btn-secondary btn-lg w-full sm:w-auto">
            See pricing
          </Link>
        </div>

        <p className="hero-sub mt-6 text-xs text-ink-faint">
          Free forever · No credit card required · Setup in 5 minutes
        </p>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <div className="w-px h-12 bg-ink-muted" style={{ animation: "pulse 2s ease-in-out infinite" }} />
        </div>
      </section>

      {/* ── Social proof strip ── */}
      <section className="border-y border-line py-6 px-6 overflow-hidden">
        <div className="flex items-center justify-center gap-8 flex-wrap text-center">
          {[
            { value: "2 min", label: "to set up a class" },
            { value: "1 link", label: "to share anywhere" },
            { value: "0 DMs", label: "chasing payments" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <span className="font-display text-3xl text-ink" style={{ letterSpacing: "-0.03em" }}>
                {stat.value}
              </span>
              <span className="text-xs text-ink-muted mt-1">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section ref={featuresRef} className="px-6 py-24 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="label mb-4">What Roster does</p>
          <h2 className="font-display text-balance" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
            Everything you need.<br />{"Nothing you don\u2019t."}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="feature-card card p-6 hover:shadow-md transition-shadow duration-200"
            >
              <span className="text-2xl mb-4 block text-ink-muted">{f.icon}</span>
              <h3 className="font-display text-xl mb-2 text-ink">{f.title}</h3>
              <p className="text-sm text-ink-muted leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="bg-surface border-y border-line px-6 py-24">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <p className="label mb-4">How it works</p>
            <h2 className="font-display text-balance" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
              From idea to booked class in minutes.
            </h2>
          </div>

          <div className="space-y-0">
            {[
              {
                step: "01",
                title: "Create your profile",
                body: "Claim your handle, add your bio and photo, pick a theme. Your booking page is live instantly.",
              },
              {
                step: "02",
                title: "Add a class",
                body: "Set the date, time, location, capacity, and price. Add ticket types for drop-ins, packs, or bring-a-friend deals.",
              },
              {
                step: "03",
                title: "Share the link",
                body: "Drop your class link in your Instagram story, bio, or WhatsApp. Students book and pay in two taps.",
              },
              {
                step: "04",
                title: "Show up and teach",
                body: "Open the roster on your phone at the door. Check students in, add walk-ins, see who's paid.",
              },
            ].map((item, i, arr) => (
              <div
                key={item.step}
                className={`flex gap-6 py-8 ${i < arr.length - 1 ? "border-b border-line" : ""}`}
              >
                <span className="font-display text-4xl text-ink-faint shrink-0 w-12 leading-none">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-display text-xl mb-2">{item.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="testimonials-section px-6 py-24 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="label mb-4">From instructors</p>
          <h2 className="font-display text-balance" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
            Built for how you actually teach.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <div key={t.name} className="testimonial-card card p-6">
              <p className="text-sm text-ink leading-relaxed mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div>
                <p className="text-sm font-medium text-ink">{t.name}</p>
                <p className="text-xs text-ink-muted mt-0.5">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="bg-surface border-y border-line px-6 py-24" id="pricing">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <p className="label mb-4">Pricing</p>
            <h2 className="font-display text-balance" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
              Simple, honest pricing.
            </h2>
            <p className="text-ink-muted mt-4 text-sm">
              No per-booking fees. No hidden charges. Just a flat monthly rate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl p-8 ${
                  plan.highlight
                    ? "bg-ink text-accent-fg"
                    : "card"
                }`}
              >
                <div className="mb-6">
                  <p
                    className={`text-xs font-medium uppercase tracking-widest mb-2 ${
                      plan.highlight ? "text-accent-fg/60" : "text-ink-muted"
                    }`}
                  >
                    {plan.name}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span
                      className="font-display"
                      style={{ fontSize: "3rem", letterSpacing: "-0.03em", lineHeight: 1 }}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-sm ${plan.highlight ? "text-accent-fg/60" : "text-ink-muted"}`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <p
                    className={`text-sm mt-2 ${plan.highlight ? "text-accent-fg/70" : "text-ink-muted"}`}
                  >
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-2.5 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={`mt-0.5 shrink-0 ${plan.highlight ? "text-accent-fg/60" : "text-ink-muted"}`}
                      >
                        ✓
                      </span>
                      <span className={plan.highlight ? "text-accent-fg" : "text-ink"}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={plan.href}
                  className={`btn btn-lg w-full ${
                    plan.highlight
                      ? "bg-accent-fg text-ink hover:opacity-90"
                      : "btn-primary"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-6 py-24 text-center max-w-2xl mx-auto">
        <h2
          className="font-display text-balance mb-6"
          style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)" }}
        >
          Your students are waiting.
        </h2>
        <p className="text-ink-muted mb-10 text-lg leading-relaxed">
          Set up your Roster page in 5 minutes. Share your first class link today.
        </p>
        <Link to="/signup" className="btn btn-primary btn-lg">
          Create your free account
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-line px-6 py-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-display text-lg text-ink">Roster</span>
          <div className="flex items-center gap-6 text-sm text-ink-muted">
            <Link to="/pricing" className="hover:text-ink transition-colors">
              Pricing
            </Link>
            <Link to="/legal/privacy" className="hover:text-ink transition-colors">
              Privacy
            </Link>
            <Link to="/legal/terms" className="hover:text-ink transition-colors">
              Terms
            </Link>
            <Link to="/login" className="hover:text-ink transition-colors">
              Sign in
            </Link>
          </div>
          <p className="text-xs text-ink-faint">
            © {new Date().getFullYear()} Roster
          </p>
        </div>
      </footer>
    </div>
  );
}
