"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          boxSizing: "border-box",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1rem",
          backgroundColor: "#04101c",
          color: "#eaf4ff",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "26rem",
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              color: "#9fb8d1",
            }}
          >
            Something went wrong
          </p>
          <h1
            style={{
              margin: "0.75rem 0 0",
              fontSize: "1.375rem",
              lineHeight: 1.2,
              fontWeight: 600,
            }}
          >
            The app ran into an unexpected error
          </h1>
          <p
            style={{
              margin: "0.75rem 0 0",
              fontSize: "0.875rem",
              lineHeight: 1.6,
              color: "#9fb8d1",
            }}
          >
            Try again, or return to the home page.
          </p>
          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                height: "2.75rem",
                padding: "0 1.25rem",
                border: "1px solid #0e7ce0",
                borderRadius: "9999px",
                backgroundColor: "#0e7ce0",
                color: "#ffffff",
                font: "inherit",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Retry
            </button>
            {/* A full reload is deliberate: the root error boundary may run
                with the client router in an unusable state. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "2.75rem",
                padding: "0 1.25rem",
                border: "1px solid #29425c",
                borderRadius: "9999px",
                color: "#eaf4ff",
                fontSize: "0.875rem",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
