import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { Showcase } from "./showcase";

export const metadata: Metadata = {
  title: "Design system — Kraked",
  description: "Internal component and token reference.",
  robots: { index: false, follow: false },
};

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="mx-auto flex w-full max-w-content items-center justify-between px-6 py-4">
        <span className="text-mono uppercase tracking-[0.14em] text-text-3">
          Design system
        </span>
        <ThemeToggle />
      </header>
      <Showcase />
    </div>
  );
}
