import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "@remix-run/react";
import type { LinksFunction, MetaFunction } from "@remix-run/node";

import styles from "./styles/tailwind.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: styles },
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
];

export const meta: MetaFunction = () => [
  { charSet: "utf-8" },
  { name: "viewport", content: "width=device-width,initial-scale=1,viewport-fit=cover" },
  { name: "theme-color", content: "#0E0D0B" },
  { name: "apple-mobile-web-app-capable", content: "yes" },
  { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
  { title: "Roster — Booking for independent instructors" },
  {
    name: "description",
    content:
      "The all-in-one booking and payment platform for dance instructors, yoga teachers, and movement creators.",
  },
  { property: "og:site_name", content: "Roster" },
  { property: "og:type", content: "website" },
];

export default function App() {
  return (
    <html lang="en" className="no-tap scroll-smooth">
      <head>
        <Meta />
        <Links />
      </head>
      <body className="bg-bg text-ink antialiased">
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function ErrorBoundary() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Something went wrong — Roster</title>
        <Links />
      </head>
      <body
        style={{
          background: "#F7F3EC",
          color: "#0E0D0B",
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100dvh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#A09890",
              marginBottom: "12px",
            }}
          >
            Roster
          </p>
          <h1
            style={{
              fontSize: "clamp(2rem, 5vw, 3rem)",
              fontFamily: "Georgia, serif",
              fontWeight: 400,
              letterSpacing: "-0.02em",
              marginBottom: "16px",
            }}
          >
            Something went wrong.
          </h1>
          <p style={{ color: "#6B655B", marginBottom: "32px" }}>
            We hit an unexpected error. Please try again.
          </p>
          <a
            href="/"
            style={{
              display: "inline-block",
              background: "#0E0D0B",
              color: "#F7F3EC",
              padding: "12px 24px",
              borderRadius: "10px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            Go home
          </a>
        </div>
        <Scripts />
      </body>
    </html>
  );
}
