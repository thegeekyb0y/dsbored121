import Image from "next/image";
import Link from "next/link";

const linkClass =
  "relative text-text-3 transition-colors duration-[var(--duration-ui)] hover:text-text focus-visible:outline-none focus-visible:shadow-focus after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[linear-gradient(90deg,var(--accent-vivid),var(--accent-vivid-2))] after:transition-transform after:duration-[var(--duration-ui)] after:ease-[var(--ease-out)] hover:after:scale-x-100";

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-content flex-col gap-6 px-6 py-10 text-label text-text-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <Image
          src="/krakedlogo.png"
          alt=""
          width={20}
          height={20}
          className="size-5"
        />
        <span>© {new Date().getFullYear()} Kraked</span>
      </div>
      <nav className="flex flex-wrap items-center gap-5" aria-label="Footer">
        <a href="#features" className={linkClass}>
          Features
        </a>
        <a href="#how-it-works" className={linkClass}>
          How it works
        </a>
        <a href="#faq" className={linkClass}>
          FAQ
        </a>
        <Link href="/login" className={linkClass}>
          Sign in
        </Link>
      </nav>
    </footer>
  );
}
