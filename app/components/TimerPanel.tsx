"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import ModeSelector from "@/app/components/ModeSelector";
import SubjectSelect from "@/app/components/SubjectSelect";
import { TimerCard } from "@/app/components/TimerCard";
import UnifiedTimer from "@/app/components/UnifiedTimer";
import { cachedJson } from "@/lib/client-cache";
import { NO_SUBJECT_LABEL } from "@/lib/subject-colors";

type RestoredSession = {
  tag: string;
  startedAt: string;
  isPaused: boolean;
  pausedAt: string | null;
};

/**
 * Owns the timer state (mode, subject, active session) and renders it either
 * as the /timer page body or as the dashboard card.
 *
 * The card is never gated on a network round-trip: it paints immediately in
 * its idle (or locally-known) state and reconciles with the server in the
 * background. If the user starts a session first, the restore is discarded —
 * the last action wins.
 */
export function TimerPanel({ variant = "page" }: { variant?: "page" | "card" }) {
  const { status } = useSession();
  const [mode, setMode] = useState<"focus" | "pomodoro">("focus");
  const [subject, setSubject] = useState("");
  const [restored, setRestored] = useState<RestoredSession | null>(null);
  const [startedByUser, setStartedByUser] = useState(false);
  const userStartedRef = useRef(false);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    const checkActiveSession = async () => {
      try {
        const data = await cachedJson<{
          activeSession?: {
            tag?: string;
            startedAt: string;
            isPaused?: boolean;
            pausedAt?: string | null;
          } | null;
        }>("active-session", "/api/sessions/active", 4_000);
        if (cancelled || userStartedRef.current) return;

        const session = data?.activeSession;
        if (!session) return;

        const tag: string = session.tag ?? "";
        setSubject(tag === NO_SUBJECT_LABEL ? "" : tag);
        setRestored({
          tag,
          startedAt: session.startedAt,
          isPaused: Boolean(session.isPaused),
          pausedAt: session.pausedAt ?? null,
        });
      } catch (error) {
        console.error("Failed to check active session:", error);
      }
    };

    checkActiveSession();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const handleStartClick = () => {
    userStartedRef.current = true;
    setStartedByUser(true);
  };

  const handleComplete = () => {
    userStartedRef.current = false;
    setStartedByUser(false);
    setRestored(null);
    setSubject("");
  };

  const modePills = (
    <ModeSelector
      mode={mode}
      onModeChange={(next) => !(startedByUser || restored) && setMode(next)}
      disabled={startedByUser || restored !== null}
    />
  );

  const subjectPill =
    status === "unauthenticated" ? undefined : (
      <SubjectSelect
        compact
        value={subject}
        onChange={setSubject}
        disabled={startedByUser || restored !== null}
      />
    );

  // Seed the timer from what we already know, so a returning user sees the
  // running card on the first paint instead of idle-then-running.
  const seedElapsed = restored
    ? Math.max(
        0,
        Math.floor(
          ((restored.isPaused && restored.pausedAt
            ? new Date(restored.pausedAt)
            : new Date()
          ).getTime() -
            new Date(restored.startedAt).getTime()) /
            1000
        )
      )
    : undefined;

  const shell =
    status === "unauthenticated" ? (
      <UnifiedTimer
        mode={mode}
        onComplete={() => {}}
        subject=""
        isGuest={true}
        modeSlot={modePills}
        variant={variant}
      />
    ) : startedByUser ? (
      <UnifiedTimer
        mode={mode}
        onComplete={handleComplete}
        subject={subject}
        autoStart
        modeSlot={modePills}
        subjectSlot={subjectPill}
        variant={variant}
      />
    ) : restored ? (
      <UnifiedTimer
        mode={mode}
        onComplete={handleComplete}
        subject={subject}
        initialElapsed={seedElapsed}
        initialStartedAt={restored.startedAt}
        initialRunning={!restored.isPaused}
        modeSlot={modePills}
        subjectSlot={subjectPill}
        variant={variant}
      />
    ) : (
      <TimerCard
        variant={variant}
        state="idle"
        time={mode === "pomodoro" ? "25:00" : "00:00"}
        modeSlot={modePills}
        subjectSlot={subjectPill}
        onStart={handleStartClick}
      />
    );

  if (variant === "page") {
    return (
      <div className="flex w-full flex-col items-center gap-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-32 font-semibold text-ink">Study timer</h1>
          <p className="max-w-md text-14 text-ink-2">
            {status === "unauthenticated"
              ? "Guest sessions are not recorded. Sign in to keep streaks and stats."
              : startedByUser || restored
                ? "Session running. Pauses are recorded, not estimated."
                : "Pick a mode, add a subject if you like, then start."}
          </p>
        </header>
        {shell}
      </div>
    );
  }

  return shell;
}
