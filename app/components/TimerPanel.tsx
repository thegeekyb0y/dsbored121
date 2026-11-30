"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import ModeSelector from "@/app/components/ModeSelector";
import SubjectSelect from "@/app/components/SubjectSelect";
import { TimerCard } from "@/app/components/TimerCard";
import UnifiedTimer from "@/app/components/UnifiedTimer";
import { FieldError } from "@/components/ui/field-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Owns the timer route state (mode, subject, active session) and renders it
 * either as the /timer page body or as the dashboard timer card.
 */
export function TimerPanel({ variant = "page" }: { variant?: "page" | "card" }) {
  const { status } = useSession();
  const [mode, setMode] = useState<"focus" | "pomodoro">("focus");
  const [subject, setSubject] = useState("");
  const [timerActive, setTimerActive] = useState(false);
  const [showSubjectSelect, setShowSubjectSelect] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [error, setError] = useState("");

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
          setSubject(data.activeSession.tag);
          setTimerActive(true);
          setShowSubjectSelect(false);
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

  const handleStartClick = () => {
    setError("");
    setShowSubjectSelect(true);
  };

  const handleSubjectConfirm = () => {
    if (!subject) {
      setError("Pick a subject before starting.");
      return;
    }
    setError("");
    setShowSubjectSelect(false);
    setTimerActive(true);
  };

  const handleComplete = () => {
    setTimerActive(false);
    setShowSubjectSelect(false);
    setSubject("");
  };

  const handleSessionRestored = (restoredTag: string) => {
    setSubject(restoredTag);
    setTimerActive(true);
    setShowSubjectSelect(false);
  };

  const modePills = (
    <ModeSelector
      mode={mode}
      onModeChange={(next) => !timerActive && setMode(next)}
      disabled={timerActive}
    />
  );

  function renderShell() {
    if (status === "unauthenticated") {
      return (
        <UnifiedTimer
          mode={mode}
          onComplete={() => {}}
          subject="Guest Session"
          isGuest={true}
          modeSlot={modePills}
          variant={variant}
        />
      );
    }

    if (showSubjectSelect) {
      return (
        <TimerCard
          variant={variant}
          state="idle"
          time={mode === "pomodoro" ? "25:00" : "00:00"}
          subject={subject}
          progress={mode === "pomodoro" ? 0 : null}
          progressLabel="Pomodoro · 25 min"
          modeSlot={modePills}
        >
          <div className="rounded-panel border border-hairline bg-tint p-5">
            <SubjectSelect value={subject} onChange={setSubject} />
            <FieldError className="mt-2">{error}</FieldError>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSubjectConfirm}
                disabled={!subject}
                className="inline-flex h-11 items-center justify-center rounded-pill bg-[color:var(--accent)] px-5 text-14 font-medium text-white transition-[filter,opacity] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-45"
              >
                Start
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubjectSelect(false);
                  setError("");
                }}
                className="inline-flex h-11 items-center justify-center rounded-pill px-5 text-14 font-medium text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-tint hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
              >
                Cancel
              </button>
            </div>
          </div>
        </TimerCard>
      );
    }

    if (!timerActive) {
      return (
        <TimerCard
          variant={variant}
          state="idle"
          time={mode === "pomodoro" ? "25:00" : "00:00"}
          subject={subject}
          progress={mode === "pomodoro" ? 0 : null}
          progressLabel="Pomodoro · 25 min"
          modeSlot={modePills}
          onStart={handleStartClick}
          startLabel={
            mode === "pomodoro" ? "Start pomodoro" : "Start focus session"
          }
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
        variant={variant}
      />
    );
  }

  const content = isCheckingSession ? (
    <div
      className={cn(
        "flex w-full flex-col rounded-[28px] bg-card shadow-card",
        "dark:border dark:border-white/6 dark:shadow-none",
        variant === "card" ? "p-6 sm:p-8 md:p-10" : "max-w-[720px] p-8 md:p-10"
      )}
    >
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-8 h-16 w-56 md:h-24 md:w-72" />
      <Skeleton className="mt-8 h-1.5 w-full rounded-pill" />
      <Skeleton className="mt-8 h-12 w-44 rounded-pill" />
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
                : "Pick a mode and a subject, then start the session."}
          </p>
        </header>
        {content}
      </div>
    );
  }

  return content;
}
