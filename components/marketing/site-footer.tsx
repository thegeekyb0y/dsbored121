import Image from "next/image";
import Link from "next/link";
import { Github } from "lucide-react";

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
    title: "Learn",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Interactive demo", href: "#demo" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Start",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Create a room", href: "/rooms/new" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

export function SiteFooter({ stars }: { stars?: number | null }) {
  return (
    <footer className="relative overflow-hidden bg-[#04101c] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-44 size-[30rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.18), transparent 65%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-content px-6 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/krakedlogo.png"
                alt=""
                width={28}
                height={28}
                className="size-7 brightness-0 invert"
              />
              <span className="text-label font-semibold tracking-tight text-white">
                Kraked
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-label text-white/55">
              Study together. Stay focused. A timer that tells the truth and a
              room that stays quiet.
            </p>

            <a
              href="https://github.com/thegeekyb0y/dsbored121"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/5 px-3 py-1.5 text-mono text-white/70 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
            >
              <Github className="size-4" aria-hidden="true" />
              {typeof stars === "number" ? (
                <span>
                  {stars} {stars === 1 ? "star" : "stars"}
                </span>
              ) : (
                "GitHub"
              )}
            </a>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-mono uppercase tracking-[0.14em] text-white/40">
                {column.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-label text-white/70 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-mono text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Kraked. Built for focused study.</span>
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[#34d399]" />
            All systems quiet
          </span>
        </div>
      </div>
    </footer>
  );
}
