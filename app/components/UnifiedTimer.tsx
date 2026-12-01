"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import useStopwatch from "@/app/hooks/useStopwatch";
import { useTimer } from "@/app/hooks/useTimer";
import { TimerCard } from "@/app/components/TimerCard";
import { NO_SUBJECT_LABEL } from "@/lib/subject-colors";

const FOCUS_GOAL_SECONDS = 45 * 60;

interface UnifiedTimerProps {
  mode: "focus" | "pomodoro";
  onComplete: (durationSeconds: number) => void;
  subject: string;
  onSessionRestored?: (tag: string) => void;
  isGuest?: boolean;
  /** Mode pills rendered in the card header. */
  modeSlot?: ReactNode;
  /** Optional subject picker rendered in the card header. */
  subjectSlot?: ReactNode;
  variant?: "page" | "card";
}

export default function UnifiedTimer({
  mode,
  onComplete,
  subject,
  onSessionRestored,
  isGuest = false,
  modeSlot,
  subjectSlot,
  variant = "page",
}: UnifiedTimerProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [restoredElapsed, setRestoredElapsed] = useState(0);

  const stopwatch = useStopwatch(restoredElapsed);
  const pomodoro = useTimer(25);
  const completionCalledRef = useRef(false);
  const hasRestoredRef = useRef(false);
  const handleStopRef = useRef<() => void>(() => {});
  const restoreActionsRef = useRef<{
    onSessionRestored?: (tag: string) => void;
    startTimer: () => void;
    handleStart: () => void;
  }>({ startTimer: () => {}, handleStart: () => {} });

  useEffect(() => {
    if (isGuest) {
      setIsInitializing(false);
      return;
    }

    const fetchAndRestoreSession = async () => {
      try {
        const response = await fetch("/api/sessions/active");
        const data = await response.json();

        if (data.activeSession) {
          const { startedAt, tag, isPaused, pausedAt } = data.activeSession;
          let elapsed: number;

          if (isPaused && pausedAt) {
            elapsed = Math.floor(
              (new Date(pausedAt).getTime() - new Date(startedAt).getTime()) /
                1000
            );
          } else {
            elapsed = Math.floor(
              (Date.now() - new Date(startedAt).getTime()) / 1000
            );
          }

          setRestoredElapsed(elapsed);
          setSessionActive(true);
          hasRestoredRef.current = true;

          restoreActionsRef.current.onSessionRestored?.(tag);

          if (!isPaused) {
            setTimeout(() => {
              restoreActionsRef.current.startTimer();
            }, 100);
          }
        } else {
          // Mounted without a live session means the user just pressed Start,
          // so begin immediately - a subject is optional. The POST is fired
          // without awaiting so the UI never sits on the loading state.
          void restoreActionsRef.current.handleStart();
        }
      } catch (error) {
        console.error("Failed to restore session:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    fetchAndRestoreSession();
  }, [isGuest]);

  useEffect(() => {
    if (isGuest) return;

    const handleBeforeUnload = async (e: BeforeUnloadEvent) => {
      if (sessionActive) {
        e.preventDefault();
        e.returnValue = "";
        const blob = new Blob([JSON.stringify({})], {
          type: "application/json",
        });
        navigator.sendBeacon("/api/sessions/stop", blob);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [sessionActive, isGuest]);


  const { formattedTime, isRunning, startTimer, pauseTimer, resetTimer } =
    mode === "focus" ? stopwatch : pomodoro;

  const isInitialState =
    mode === "focus"
      ? stopwatch.elapsedSeconds === 0 && !hasRestoredRef.current
      : pomodoro.timeLeft === pomodoro.initialDuration;

  const handlePause = async () => {
    pauseTimer();
    if (isGuest) return;
    try {
      await fetch("/api/sessions/pause", { method: "POST" });
    } catch (error) {
      console.error("Failed to pause session:", error);
    }
  };

  const handleResume = async () => {
    startTimer();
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

    if (!isGuest) {
      try {
        await fetch("/api/sessions/stop", { method: "POST" });
      } catch (error) {
        console.error("Failed to stop session:", error);
      }
    }

    if (mode === "pomodoro") {
      completionCalledRef.current = true;
    }

    setSessionActive(false);
    hasRestoredRef.current = false;
    setRestoredElapsed(0);
    onComplete(durationToSave);
    resetTimer();
    window.dispatchEvent(new Event("kraked:session-changed"));
  };

  // Keep the latest stop handler reachable from the completion effect without
  // making that effect depend on a function recreated every render.
  useEffect(() => {
    handleStopRef.current = handleStop;
  });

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

  const handleStart = async () => {
    startTimer();
    setSessionActive(true);
    if (isGuest) return;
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

  restoreActionsRef.current = {
    onSessionRestored,
    startTimer: stopwatch.startTimer,
    handleStart,
  };

  if (isInitializing) {
    return (
      <TimerCard
        variant={variant}
        state="loading"
        time="--:--"
        isGuest={isGuest}
        modeSlot={modeSlot}
        subjectSlot={subjectSlot}
      />
    );
  }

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

  const since = new Date(Date.now() - elapsedSeconds * 1000).toLocaleTimeString(
    "en-US",
    { hour: "numeric", minute: "2-digit" }
  );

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
