import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Baseline H.4 policy. `frame-src` is the only addition: the landing page
// embeds Supademo and the Spotify widget embeds open.spotify.com; without an
// explicit frame-src both would fall back to default-src 'self' and be blocked.
function buildContentSecurityPolicy(nonce: string) {
  // React only needs eval for its development-time debugging helpers.
  const scriptEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${scriptEval}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com",
    "font-src 'self'",
    "connect-src 'self' https://*.pusher.com wss://*.pusher.com https://*.upstash.io https://vitals.vercel-insights.com",
    "frame-src https://app.supademo.com https://open.spotify.com",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const contentSecurityPolicy = buildContentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);
  // Overwrite any client-supplied values so the nonce cannot be chosen by the
  // caller and Next.js reads the same policy we send to the browser.
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);
  return response;
}

export const config = {
  matcher: [
    // Pages and RSC navigations only. Static assets, API routes, the image
    // optimizer, Vercel endpoints, and non-HTML files keep their existing
    // headers without a per-request nonce.
    "/((?!api(?:/|$)|_next/static|_next/image|_next/data|_vercel|favicon.ico|.*\\.(?:png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|otf|txt|xml|json|map|mp4|webm|css|js)$).*)",
  ],
};
