import Image from "next/image";
import Link from "next/link";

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
        <a href="#features" className="hover:text-text">
          Features
        </a>
        <a href="#how-it-works" className="hover:text-text">
          How it works
        </a>
        <a href="#faq" className="hover:text-text">
          FAQ
        </a>
        <Link href="/login" className="hover:text-text">
          Sign in
        </Link>
      </nav>
    </footer>
  );
}
