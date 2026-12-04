"use client";

import { useSession, signIn } from "next-auth/react";
import { UserLock } from "lucide-react";
import { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface AuthGateProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

function AuthGateFallback() {
  return (
    <div
      className="flex h-full min-h-[240px] flex-col gap-3 rounded-panel border border-line bg-surface p-6"
      aria-hidden="true"
    >
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-28 w-full rounded-panel" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

export default function AuthGate({
  children,
  title = "Sign in required",
  description = "Sign in to access this feature and sync your progress.",
}: AuthGateProps) {
  const { status } = useSession();
  const isGuest = status === "unauthenticated";
  const isAuthenticated = status === "authenticated";

  return (
    <div className="relative h-full w-full">
      {isGuest ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center rounded-panel border border-line bg-bg/70 p-6 text-center backdrop-blur-sm">
          <div className="flex max-w-xs flex-col items-center gap-4 rounded-panel border border-line bg-surface p-6 shadow-lift">
            <span className="inline-flex size-12 items-center justify-center rounded-panel bg-surface-2 text-text-2">
              <UserLock className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-title font-semibold text-text">{title}</h3>
              <p className="text-label text-text-2">{description}</p>
            </div>
            <Button size="sm" onClick={() => signIn()}>
              Sign in to unlock
            </Button>
          </div>
        </div>
      ) : null}

      <div
        className={
          isGuest
            ? "pointer-events-none h-full opacity-20 blur-sm transition-all duration-500"
            : "h-full transition-all duration-500"
        }
      >
        {isAuthenticated ? children : <AuthGateFallback />}
      </div>
    </div>
  );
}
