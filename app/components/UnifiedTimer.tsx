"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import useStopwatch from "@/app/hooks/useStopwatch";
import { useTimer } from "@/app/hooks/useTimer";
import { TimerCard } from "@/app/components/TimerCard";
import { invalidateCache } from "@/lib/client-cache";
import { NO_SUBJECT_LABEL } from "@/lib/subject-colors";

const FOCUS_GOAL_SECONDS = 45 * 60;

interface UnifiedTimerProps {
  mode: "focus" | "pomodoro";
  onComplete: (durationSeconds: number) => void;
  subject: string;
  isGuest?: boolean;
  /** Mode pills rendered in the card header. */
  modeSlot?: ReactNode;
  /** Optional subject picker rendered in the card header. */
  subjectSlot?: ReactNode;
  variant?: "page" | "card";
  /** Elapsed seconds for a session that was already running. */
  initialElapsed?: number;
  /** ISO timestamp the restored session began. */
  initialStartedAt?: string;
  /** Start the stopwatch on mount (restored session). */
  initialRunning?: boolean;
  /** The user just pressed Start: begin now, without waiting for the server. */
  autoStart?: boolean;
}

export default function UnifiedTimer({
  mode,
  onComplete,
  subject,
  isGuest = false,
  modeSlot,
  subjectSlot,
  variant = "page",
  initialElapsed = 0,
  initialStartedAt,
  initialRunning = false,
  autoStart = false,
}: UnifiedTimerProps) {
  const [sessionActive, setSessionActive] = useState(
    Boolean(initialRunning) || initialElapsed > 0 || autoStart
  );
  // Clock time the session began. Stored rather than derived from Date.now()
  // during render, so the "since" label stays put while a session is paused.
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(
    initialStartedAt ? new Date(initialStartedAt).getTime() : null
  );

  // Restored sessions paint as paused/running straight away; a fresh idle card
  // paints as idle. Both are known before any network round-trip.
  const hasRestored = initialRunning || initialElapsed > 0;

  const stopwatch = useStopwatch(initialElapsed);
  const pomodoro = useTimer(25);
  const completionCalledRef = useRef(false);
  const seededRef = useRef(false);
  const autoStartedRef = useRef(false);
  const handleStartRef = useRef<() => Promise<void>>(async () => {});
  const handleStopRef = useRef<() => Promise<void>>(async () => {});

  const { formattedTime, isRunning, startTimer, pauseTimer, resetTimer } =
    mode === "focus" ? stopwatch : pomodoro;

  // A restored session starts counting on mount, without a round-trip.
  useEffect(() => {
    if (!initialRunning || seededRef.current || mode !== "focus") return;
    seededRef.current = true;
    startTimer();
  }, [initialRunning, mode, startTimer]);

  // Warn before leaving with an unsaved session so it is not left dangling.
  useEffect(() => {
    if (isGuest) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!sessionActive) return;
      e.preventDefault();
      e.returnValue = "";
      const blob = new Blob([JSON.stringify({})], {
        type: "application/json",
      });
      navigator.sendBeacon("/api/sessions/stop", blob);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [sessionActive, isGuest]);

  const isInitialState =
    mode === "focus"
      ? stopwatch.elapsedSeconds === 0 && !hasRestored
      : pomodoro.timeLeft === pomodoro.initialDuration;

  const handlePause = async () => {
    pauseTimer();
    setSessionActive(true);
    invalidateCache("active-session");
    if (isGuest) return;
    try {
      await fetch("/api/sessions/pause", { method: "POST" });
    } catch (error) {
      console.error("Failed to pause session:", error);
    }
  };

  const handleResume = async () => {
    startTimer();
    setSessionActive(true);
    invalidateCache("active-session");
    if (isGuest) return;
    try {
      await fetch("/api/sessions/resume", { method: "POST" });
    } catch (error) {
      console.error("Failed to resume session:", error);
    }
  };

  const handleStop = async () => {
    pauseTimer();
    const durationToSave =
      mode === "focus"
        ? stopwatch.elapsedSeconds
        : pomodoro.initialDuration - pomodoro.timeLeft;

    if (mode === "pomodoro") {
      completionCalledRef.current = true;
    }

    // Return to idle immediately. The save below is a background sync; the
    // session-changed event fires once the server has actually stored it.
    setSessionActive(false);
    setSessionStartedAt(null);
    onComplete(durationToSave);
    resetTimer();
    invalidateCache("active-session");

    if (isGuest) return;
    try {
      await fetch("/api/sessions/stop", { method: "POST" });
    } catch (error) {
      console.error("Failed to stop session:", error);
    }
    window.dispatchEvent(new Event("kraked:session-changed"));
  };

  const handleStart = async () => {
    startTimer();
    setSessionActive(true);
    setSessionStartedAt(Date.now());
    if (isGuest) return;
    // Invalidate before the request lands so a concurrent read cannot cache
    // the idle state that is about to change.
    invalidateCache("active-session");
    try {
      await fetch("/api/sessions/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: subject.trim() || NO_SUBJECT_LABEL }),
      });
    } catch (error) {
      console.error("Failed to start session:", error);
    }
    window.dispatchEvent(new Event("kraked:session-changed"));
  };

  // Keep the latest callbacks reachable from effects without re-running them.
  useEffect(() => {
    handleStartRef.current = handleStart;
    handleStopRef.current = handleStop;
  });

  // The user pressed Start before this card mounted: begin immediately.
  useEffect(() => {
    if (!autoStart || isGuest || autoStartedRef.current) return;
    autoStartedRef.current = true;
    void handleStartRef.current();
  }, [autoStart, isGuest]);

  // Finishing a pomodoro stops and saves the session once.
  useEffect(() => {
    if (mode !== "pomodoro") return;
    if (pomodoro.timeLeft === pomodoro.initialDuration) {
      completionCalledRef.current = false;
    }
    if (pomodoro.timeLeft === 0 && !completionCalledRef.current) {
      completionCalledRef.current = true;
      void handleStopRef.current();
    }
  }, [mode, pomodoro.timeLeft, pomodoro.initialDuration]);

  const elapsedSeconds =
    mode === "focus"
      ? stopwatch.elapsedSeconds
      : pomodoro.initialDuration - pomodoro.timeLeft;

  // Focus mode is open-ended but shows progress against a 45 minute goal.
  const goalSeconds =
    mode === "pomodoro" ? pomodoro.initialDuration : FOCUS_GOAL_SECONDS;

  const progress =
    goalSeconds > 0 ? Math.min(1, Math.max(0, elapsedSeconds / goalSeconds)) : 0;

  const goalLabel = `${String(Math.floor(goalSeconds / 60)).padStart(2, "0")}:${String(
    goalSeconds % 60
  ).padStart(2, "0")}`;

  const since =
    sessionStartedAt === null
      ? undefined
      : new Date(sessionStartedAt).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });

  const canStop = elapsedSeconds > 0;

  return (
    <TimerCard
      variant={variant}
      state={isRunning ? "running" : isInitialState ? "idle" : "paused"}
      time={formattedTime}
      isGuest={isGuest}
      progress={progress}
      goal={goalLabel}
      since={since}
      modeSlot={modeSlot}
      subjectSlot={subjectSlot}
      onStart={isInitialState ? handleStart : handleResume}
      onPause={handlePause}
      onResume={handleResume}
      onStop={handleStop}
      onReset={resetTimer}
      canStop={canStop}
    />
  );
}
