import React from "react";

import { AppShell } from "@/components/app-shell";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <AppShell />
      <main
        id="main"
        className="mx-auto w-full max-w-content flex-1 px-4 py-8 md:px-6"
      >
        {children}
      </main>
    </div>
  );
}
