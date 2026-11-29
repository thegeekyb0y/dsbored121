import Link from "next/link";
import { ArrowRight } from "kubai-icons-react/line";

const GITHUB = "https://github.com/thegeekyb0y/dsbored121";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Timer", href: "/timer" },
      { label: "Rooms", href: "/rooms" },
      { label: "Stats", href: "/stats" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Interactive demo", href: "#demo" },
      { label: "FAQ", href: "#faq" },
      { label: "GitHub", href: GITHUB, external: true },
    ],
  },
];

export function SiteFooter({ stars }: { stars?: number | null }) {
  return (
    <footer className="relative flex min-h-svh flex-col overflow-hidden bg-[color:var(--ocean-950)] text-white">
      <div className="mx-auto w-full max-w-content px-6 pt-20 md:pt-28">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <h2 className="max-w-xl text-balance text-display-2 font-semibold text-white">
              Study together, starting now.
            </h2>
            <p className="mt-4 max-w-md text-body text-white/60">
              Open a room, share the six-character code, and let the timer do
              the rest. No setup, no noise.
            </p>

            <Link
              href="/rooms/new"
              className="group mt-8 inline-flex items-center gap-3 rounded-pill bg-[color:var(--ocean-50)] py-1.5 pl-5 pr-1.5 text-[color:var(--ocean-950)] transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:shadow-focus"
            >
              <span className="text-label font-semibold">Start a room</span>
              <span className="grid size-10 place-items-center rounded-full bg-[color:var(--ocean-950)] text-[color:var(--ocean-50)] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="text-mono uppercase tracking-[0.14em] text-white/40">
                  {column.title}
                </p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-label text-white/70 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          {link.label}
                          {typeof stars === "number" ? (
                            <span className="rounded-pill bg-white/10 px-2 py-0.5 text-mono text-white/60 tabular-nums">
                              {stars}
                            </span>
                          ) : null}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-label text-white/70 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-white/10 pt-6 text-mono text-white/45 md:mt-20 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-1">
            <span>
              Built by the Kraked team.{" "}
              <a
                href={`${GITHUB}/issues`}
                target="_blank"
                rel="noreferrer"
                className="text-white/65 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Report an issue
              </a>
              .
            </span>
            <span>Free to use. No tokens, no ads.</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>© {new Date().getFullYear()} Kraked</span>
            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              GitHub
            </a>
            <a
              href={`${GITHUB}/issues`}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              Contact
            </a>
          </div>
        </div>
      </div>

      <div className="relative mt-auto overflow-hidden pt-16 md:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[92%] opacity-80"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 100%, var(--ocean-400) 0%, var(--ocean-700) 46%, transparent 74%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 md:h-36"
          style={{
            background:
              "linear-gradient(180deg, var(--ocean-950) 0%, transparent 100%)",
          }}
        />
        <p
          aria-hidden="true"
          className="relative w-full translate-y-[18%] whitespace-nowrap text-center font-display text-wordmark font-semibold text-[color:var(--ocean-50)] tracking-[-0.04em]"
        >
          Kraked
        </p>
      </div>
    </footer>
  );
}
