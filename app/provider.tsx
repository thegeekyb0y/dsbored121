"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

import { KubaiIconFocusGuard } from "@/components/kubai-icon-focus-guard";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <KubaiIconFocusGuard />
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "rounded-panel border border-line bg-surface text-text",
            title: "text-label font-medium text-text",
            description: "text-mono text-text-3",
            actionButton: "!bg-accent-brand !text-white !text-label",
            cancelButton: "!bg-surface-2 !text-text !text-label",
          },
        }}
      />
    </SessionProvider>
  );
}
