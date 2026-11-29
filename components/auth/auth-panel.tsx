"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

function GoogleMark() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export type AuthPanelProps = {
  title: string;
  subtitle: string;
  actionLabel: string;
  alternateText: string;
  alternateHref: string;
  alternateLabel: string;
  image: string;
  imageAlt: string;
  quote: string;
  author: string;
  onContinue: () => void;
};

export function AuthPanel({
  title,
  subtitle,
  actionLabel,
  alternateText,
  alternateHref,
  alternateLabel,
  image,
  imageAlt,
  quote,
  author,
  onContinue,
}: AuthPanelProps) {
  return (
    <div className="grid min-h-screen bg-bg text-text lg:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-card px-1 py-1 text-label text-text-2 transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-sm flex-col gap-8">
            <div className="flex flex-col items-center gap-4 text-center">
              <Image
                src="/krakedlogo.png"
                alt="Kraked"
                width={40}
                height={40}
                className="size-10"
                unoptimized
              />
              <div className="flex flex-col gap-2">
                <h1 className="text-display-2 font-semibold text-text">
                  {title}
                </h1>
                <p className="text-body text-text-2">{subtitle}</p>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-card bg-white px-5 text-label font-medium text-black transition-[background-color,transform] duration-[var(--duration-ui)] hover:bg-white/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.99]"
              >
                <GoogleMark />
                {actionLabel}
              </button>

              <div className="flex items-center gap-3 text-mono uppercase tracking-[0.14em] text-text-3">
                <span className="h-px flex-1 bg-line" />
                {alternateText}
                <span className="h-px flex-1 bg-line" />
              </div>

              <Link
                href={alternateHref}
                className={buttonVariants({
                  variant: "secondary",
                  className: "w-full",
                })}
              >
                {alternateLabel}
              </Link>
            </div>

            <p className="text-center text-mono text-text-3">
              One account for rooms, timers and stats.
            </p>
          </div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden border-l border-line lg:block">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
        <figure className="absolute inset-x-8 bottom-8 flex flex-col gap-2 text-white">
          <blockquote className="text-title font-medium">
            “{quote}”
          </blockquote>
          <figcaption className="text-label text-white/70">
            {author}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
