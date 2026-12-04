import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-16 text-text">
      <div className="w-full max-w-md rounded-panel border border-line bg-surface p-6 text-center shadow-card sm:p-8">
        <p className="text-label font-medium text-text-2">404</p>
        <h1 className="mt-3 text-title font-semibold text-text">
          Page not found
        </h1>
        <p className="mt-3 text-label leading-6 text-text-2">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-pill bg-accent-brand px-5 text-label font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
          >
            Back to home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-pill border border-line bg-surface-2 px-5 text-label font-medium text-text transition-colors duration-[var(--duration-ui)] hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
