"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import useStopwatch from "@/app/hooks/useStopwatch";
import { useTimer } from "@/app/hooks/useTimer";
import { TimerCard } from "@/app/components/TimerCard";

interface UnifiedTimerProps {
  mode: "focus" | "pomodoro";
  onComplete: (durationSeconds: number) => void;
  subject: string;
  onSessionRestored?: (tag: string) => void;
  isGuest?: boolean;
  /** Mode pills rendered in the card header. */
  modeSlot?: ReactNode;
  variant?: "page" | "card";
}

export default function UnifiedTimer({
  mode,
  onComplete,
  subject,
  onSessionRestored,
  isGuest = false,
  modeSlot,
  variant = "page",
}: UnifiedTimerProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [restoredElapsed, setRestoredElapsed] = useState(0);

  const stopwatch = useStopwatch(restoredElapsed);
  const pomodoro = useTimer(25);
  const completionCalledRef = useRef(false);
  const hasRestoredRef = useRef(false);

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

          if (onSessionRestored) {
            onSessionRestored(tag);
          }

          if (!isPaused) {
            setTimeout(() => {
              stopwatch.startTimer();
            }, 100);
          }
        }
      } catch (error) {
        console.error("Failed to restore session:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    fetchAndRestoreSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // bugfix
  useEffect(() => {
    if (mode !== "pomodoro") return;
    if (pomodoro.timeLeft === pomodoro.initialDuration) {
      completionCalledRef.current = false;
    }
    if (pomodoro.timeLeft === 0 && !completionCalledRef.current) {
      completionCalledRef.current = true;
      handleStop();
    }
  }, [mode, pomodoro.timeLeft, pomodoro.initialDuration, onComplete]);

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
  };

  const handleStart = async () => {
    startTimer();
    setSessionActive(true);
    if (isGuest) return;
    try {
      await fetch("/api/sessions/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: subject }),
      });
    } catch (error) {
      console.error("Failed to start session:", error);
    }
  };

  if (isInitializing) {
    return (
      <TimerCard
        variant={variant}
        state="loading"
        time="--:--"
        subject={isGuest ? undefined : subject}
        isGuest={isGuest}
        modeSlot={modeSlot}
      />
    );
  }

  const progress =
    mode === "pomodoro"
      ? (pomodoro.initialDuration - pomodoro.timeLeft) /
        pomodoro.initialDuration
      : null;

  const canStop =
    mode === "focus"
      ? stopwatch.elapsedSeconds > 0
      : pomodoro.timeLeft < pomodoro.initialDuration;

  const startLabel =
    mode === "pomodoro" ? "Start pomodoro" : "Start focus session";

  return (
    <TimerCard
      variant={variant}
      state={isRunning ? "running" : isInitialState ? "idle" : "paused"}
      time={formattedTime}
      subject={subject}
      isGuest={isGuest}
      progress={progress}
      progressLabel="Pomodoro · 25 min"
      modeSlot={modeSlot}
      onStart={isInitialState ? handleStart : handleResume}
      onPause={handlePause}
      onResume={handleResume}
      onStop={handleStop}
      onReset={resetTimer}
      canStop={canStop}
      startLabel={isInitialState ? startLabel : "Resume"}
    />
  );
}
