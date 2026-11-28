"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthPanel } from "@/components/auth/auth-panel";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoginPage() {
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
      title="Welcome back"
      subtitle="Sign in to keep your streak and pick up where you stopped."
      actionLabel="Continue with Google"
      alternateText="New here?"
      alternateHref="/signup"
      alternateLabel="Create an account"
      image="/signin.jpg"
      imageAlt="A quiet study desk"
      quote="Success is the sum of small efforts, repeated day in and day out."
      author="Robert Collier"
      onContinue={() => signIn("google", { callbackUrl: "/dashboard" })}
    />
  );
}
