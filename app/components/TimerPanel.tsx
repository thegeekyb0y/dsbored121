"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import ModeSelector from "@/app/components/ModeSelector";
import { PomodoroPreset } from "@/app/components/PomodoroPreset";
import SubjectSelect from "@/app/components/SubjectSelect";
import { TimerCard } from "@/app/components/TimerCard";
import UnifiedTimer from "@/app/components/UnifiedTimer";
import {
  DEFAULT_POMODORO_MINUTES,
  loadPomodoroMinutes,
  savePomodoroMinutes,
} from "@/app/lib/pomodoro";
import { cachedJson } from "@/lib/client-cache";
import { formatDuration } from "@/lib/format-duration";
import {
  clearSessionHandoff,
  markSessionHandoff,
  takeSessionHandoff,
  type SessionHandoff,
} from "@/lib/session-handoff";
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
  const router = useRouter();
  const [mode, setMode] = useState<"focus" | "pomodoro">("focus");
  const [pomodoroMinutes, setPomodoroMinutes] = useState(
    DEFAULT_POMODORO_MINUTES
  );
  const [subject, setSubject] = useState("");
  const [restored, setRestored] = useState<RestoredSession | null>(null);
  const [startedByUser, setStartedByUser] = useState(false);
  const userStartedRef = useRef(false);
  const handoffHandledRef = useRef(false);

  useEffect(() => {
    // Deferred read so the first render matches the server.
    const id = setTimeout(() => setPomodoroMinutes(loadPomodoroMinutes()), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    /**
     * A reload wrote a handoff marker before it unloaded. The session is over:
     * do not restore it, and make sure the save landed.
     */
    const reconcileHandoff = async (handoff: SessionHandoff) => {
      // The unload beacon may still be in flight; give it a moment.
      await new Promise((resolve) => setTimeout(resolve, 1200));
      if (userStartedRef.current) {
        clearSessionHandoff();
        return;
      }

      let label = formatDuration(handoff.elapsed);

      const restoreHandoff = () => {
        if (userStartedRef.current) {
          clearSessionHandoff();
          return;
        }
        // Re-arm the marker for a retry; reset the in-memory copy so a later
        // mount reads the freshly written value from sessionStorage.
        clearSessionHandoff();
        markSessionHandoff(handoff.elapsed, handoff.startedAt);
        toast.error("Could not confirm the previous session was saved", {
          description:
            "The save could not be confirmed. Reload the page to try again.",
        });
      };

      try {
        const response = await fetch("/api/sessions/active");
        if (!response.ok) {
          restoreHandoff();
          return;
        }

        const data = await response.json();
        const session = data.activeSession;

        if (session) {
          const serverStartedAt = new Date(session.startedAt).getTime();
          const sameSession =
            handoff.startedAt === null ||
            Math.abs(serverStartedAt - handoff.startedAt) < 15_000;

          // Someone already started a new session: never touch it.
          if (!sameSession || userStartedRef.current) {
            clearSessionHandoff();
            return;
          }

          const stop = await fetch("/api/sessions/stop", { method: "POST" });
          if (!stop.ok) {
            restoreHandoff();
            return;
          }

          const saved = await stop.json().catch(() => null);
          if (typeof saved?.duration === "number") {
            label = formatDuration(saved.duration);
          }
        }
      } catch {
        restoreHandoff();
        return;
      }

      if (userStartedRef.current) {
        clearSessionHandoff();
        return;
      }

      clearSessionHandoff();
      window.dispatchEvent(new Event("kraked:session-changed"));
      toast.success(`Previous session saved · ${label}`, {
        description: "It has been added to your stats.",
        action: { label: "View stats", onClick: () => router.push("/stats") },
      });
    };

    // A StrictMode remount must not run the handoff twice.
    if (handoffHandledRef.current) return;

    const handoff = takeSessionHandoff();
    if (handoff) {
      handoffHandledRef.current = true;
      void reconcileHandoff(handoff);
      return () => {
        cancelled = true;
      };
    }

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
  }, [status, router]);

  const handleStartClick = () => {
    userStartedRef.current = true;
    setStartedByUser(true);
  };

  const handleStartFailed = () => {
    userStartedRef.current = false;
    setStartedByUser(false);
  };

  const handleComplete = () => {
    userStartedRef.current = false;
    setStartedByUser(false);
    setRestored(null);
    setSubject("");
  };

  const handlePomodoroMinutes = (minutes: number) => {
    setPomodoroMinutes(minutes);
    savePomodoroMinutes(minutes);
  };

  const sessionLocked = startedByUser || restored !== null;

  const modePills = (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <ModeSelector
        mode={mode}
        onModeChange={(next) => !sessionLocked && setMode(next)}
        disabled={sessionLocked}
      />
      {mode === "pomodoro" && status !== "unauthenticated" ? (
        <PomodoroPreset
          minutes={pomodoroMinutes}
          onChange={handlePomodoroMinutes}
          disabled={sessionLocked}
        />
      ) : null}
    </div>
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
        pomodoroMinutes={pomodoroMinutes}
        modeSlot={modePills}
        variant={variant}
      />
    ) : startedByUser ? (
      <UnifiedTimer
        mode={mode}
        onComplete={handleComplete}
        subject={subject}
        autoStart
        onStartFailed={handleStartFailed}
        pomodoroMinutes={pomodoroMinutes}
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
        pomodoroMinutes={pomodoroMinutes}
        modeSlot={modePills}
        subjectSlot={subjectPill}
        variant={variant}
      />
    ) : (
      <TimerCard
        variant={variant}
        state="idle"
        time={mode === "pomodoro" ? `${pomodoroMinutes}:00` : "00:00"}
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
