"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import ModeSelector from "@/app/components/ModeSelector";
import SubjectSelect from "@/app/components/SubjectSelect";
import { TimerCard } from "@/app/components/TimerCard";
import UnifiedTimer from "@/app/components/UnifiedTimer";
import { Skeleton } from "@/components/ui/skeleton";
import { NO_SUBJECT_LABEL } from "@/lib/subject-colors";
import { cn } from "@/lib/utils";

/**
 * Owns the timer route state (mode, subject, active session) and renders it
 * either as the /timer page body or as the dashboard timer card.
 *
 * A subject is optional: the session starts regardless and is stored as
 * "Focus" when none is picked.
 */
export function TimerPanel({ variant = "page" }: { variant?: "page" | "card" }) {
  const { status } = useSession();
  const [mode, setMode] = useState<"focus" | "pomodoro">("focus");
  const [subject, setSubject] = useState("");
  const [timerActive, setTimerActive] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    if (status !== "authenticated") {
      if (status === "unauthenticated") {
        // Defer to avoid a synchronous setState inside the effect body.
        const timer = setTimeout(() => setIsCheckingSession(false), 0);
        return () => clearTimeout(timer);
      }
      return;
    }

    let cancelled = false;

    async function checkActiveSession() {
      try {
        const response = await fetch("/api/sessions/active");
        const data = await response.json();
        if (!cancelled && data.activeSession) {
          const tag: string = data.activeSession.tag ?? "";
          setSubject(tag === NO_SUBJECT_LABEL ? "" : tag);
          setTimerActive(true);
        }
      } catch (err) {
        console.error("Failed to check active session:", err);
      } finally {
        if (!cancelled) setIsCheckingSession(false);
      }
    }

    checkActiveSession();
    return () => {
      cancelled = true;
    };
  }, [status]);

  // The calendar can ask the timer to start from an empty slot.
  useEffect(() => {
    const onStart = () => setTimerActive(true);
    window.addEventListener("kraked:start-session", onStart);
    return () => window.removeEventListener("kraked:start-session", onStart);
  }, []);

  const handleStartClick = () => {
    setTimerActive(true);
  };

  const handleComplete = () => {
    setTimerActive(false);
    setSubject("");
  };

  const handleSessionRestored = (restoredTag: string) => {
    setSubject(restoredTag === NO_SUBJECT_LABEL ? "" : restoredTag);
    setTimerActive(true);
  };

  const modePills = (
    <ModeSelector
      mode={mode}
      onModeChange={(next) => !timerActive && setMode(next)}
      disabled={timerActive}
    />
  );

  const subjectPill =
    status === "unauthenticated" ? undefined : (
      <SubjectSelect
        compact
        value={subject}
        onChange={setSubject}
        disabled={timerActive}
      />
    );

  function renderShell() {
    if (status === "unauthenticated") {
      return (
        <UnifiedTimer
          mode={mode}
          onComplete={() => {}}
          subject=""
          isGuest={true}
          modeSlot={modePills}
          variant={variant}
        />
      );
    }

    if (!timerActive) {
      return (
        <TimerCard
          variant={variant}
          state="idle"
          time={mode === "pomodoro" ? "25:00" : "00:00"}
          modeSlot={modePills}
          subjectSlot={subjectPill}
          onStart={handleStartClick}
        />
      );
    }

    return (
      <UnifiedTimer
        mode={mode}
        onComplete={handleComplete}
        subject={subject}
        onSessionRestored={handleSessionRestored}
        modeSlot={modePills}
        subjectSlot={subjectPill}
        variant={variant}
      />
    );
  }

  const content = isCheckingSession ? (
    <div
      className={cn(
        "flex w-full flex-col rounded-[28px] bg-card shadow-card",
        "dark:border dark:border-white/6 dark:shadow-none",
        variant === "card" ? "p-6 sm:p-8 md:p-10" : "max-w-[760px] p-8 md:p-10"
      )}
    >
      <Skeleton className="h-9 w-48 rounded-pill" />
      <Skeleton className="mt-8 h-16 w-56 md:h-24 md:w-72" />
      <Skeleton className="mt-8 h-1.5 w-full rounded-pill" />
      <Skeleton className="mt-8 h-14 w-44 rounded-[18px]" />
    </div>
  ) : (
    renderShell()
  );

  if (variant === "page") {
    return (
      <div className="flex w-full flex-col items-center gap-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-32 font-semibold text-ink">Study timer</h1>
          <p className="max-w-md text-14 text-ink-2">
            {status === "unauthenticated"
              ? "Guest sessions are not recorded. Sign in to keep streaks and stats."
              : timerActive
                ? "Session running. Pauses are recorded, not estimated."
                : "Pick a mode, add a subject if you like, then start."}
          </p>
        </header>
        {content}
      </div>
    );
  }

  return content;
}
