"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthPanel } from "@/components/auth/auth-panel";
import { Skeleton } from "@/components/ui/skeleton";

export default function SignupPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  return (
    <AuthPanel
      title="Create your account"
      subtitle="One Google account gives you rooms, timers and stats."
      actionLabel="Sign up with Google"
      alternateText="Already have an account?"
      alternateHref="/login"
      alternateLabel="Sign in"
      image="/statsfocus.jpg"
      imageAlt="A focused study session"
      quote="The future depends on what you do today."
      author="Mahatma Gandhi"
      onContinue={() => signIn("google", { callbackUrl: "/dashboard" })}
    />
  );
}
