"use client";

import { useEffect, useRef, useState } from "react";
import useStopwatch from "@/app/hooks/useStopwatch";
import { useTimer } from "@/app/hooks/useTimer";
import { PauseIcon, PlayIcon, RedoIcon, Square } from "lucide-react";

interface UnifiedTimerProps {
  mode: "focus" | "pomodoro";
  onComplete: (durationSeconds: number) => void;
  subject: string;
  onSessionRestored?: (tag: string) => void;
  isGuest?: boolean;
}

export default function UnifiedTimer({
  mode,
  onComplete,
  subject,
  onSessionRestored,
  isGuest = false,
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
      <div className="w-full max-w-lg rounded-panel border border-line bg-surface p-8 text-center">
        <p className="text-body text-text-2">Loading session…</p>
      </div>
    );
  }

  const renderButtons = () => (
    <>
      {!isRunning ? (
        <button
          onClick={isInitialState ? handleStart : handleResume}
          className="flex items-center justify-center gap-2 rounded-card bg-accent-brand p-3 text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-95 md:px-4 md:py-4"
          title="Start"
        >
          <PlayIcon className="w-6 h-6 md:w-5 md:h-5 fill-current" />
          <span className="hidden md:inline">
            {isInitialState ? "Start" : "Resume"}
          </span>
        </button>
      ) : (
        <button
          onClick={handlePause}
          className="flex items-center justify-center gap-2 rounded-card bg-warning p-3 text-white dark:text-black transition-[filter,transform] duration-[var(--duration-ui)] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-focus active:scale-95 md:px-4 md:py-4"
          title="Pause"
        >
          <PauseIcon className="w-6 h-6 md:w-5 md:h-5 fill-current" />
          <span className="hidden md:inline">Pause</span>
        </button>
      )}

      <button
        onClick={handleStop}
        disabled={
          (mode === "focus" && stopwatch.elapsedSeconds === 0) ||
          (mode === "pomodoro" &&
            pomodoro.timeLeft === pomodoro.initialDuration)
        }
        className="flex items-center justify-center gap-2 rounded-card bg-danger p-3 text-white dark:text-black transition-[filter,transform] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-95 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-3 disabled:hover:brightness-100 md:px-4 md:py-4"
        title="Stop & Save"
      >
        <Square className="w-6 h-6 md:w-5 md:h-5 fill-current" />
        <span className="hidden md:inline">
          {isGuest ? "Stop" : "Stop & Save"}
        </span>
      </button>

      <button
        onClick={resetTimer}
        className="flex items-center justify-center gap-2 rounded-card bg-surface-3 p-3 text-text transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-95 md:px-4 md:py-4"
        title="Reset"
      >
        <RedoIcon className="w-6 h-6 md:w-5 md:h-5" />
        <span className="hidden md:inline">Reset</span>
      </button>
    </>
  );

  return (
    <div className="relative flex w-full max-w-lg flex-col justify-between overflow-hidden rounded-hero border border-line bg-surface p-6 shadow-card transition-all duration-500 md:block md:p-8">
      {/* --- Mobile Header (Corners) --- */}
      <div className="flex md:hidden justify-between items-start mb-2 z-10">
        <h2 className="text-title font-semibold text-text tracking-tight">
          Study Timer
        </h2>
        <span className="rounded-card bg-surface-2 px-2 py-1 font-mono text-mono uppercase tracking-widest text-text-2">
          {mode === "focus" ? "Focus" : "Pomodoro"}
        </span>
      </div>

      {/* --- Timer Display (Center) --- */}
      {/* Removed flex-1 to prevent stretching, added my-6 for mobile spacing */}
      <div className="flex items-center justify-center z-10 my-6 md:my-0">
        <div className="font-mono text-6xl font-semibold tracking-tight text-text tabular-nums sm:text-8xl md:pb-8">
          {formattedTime}
        </div>
      </div>

      {/* --- Desktop Subject (Centered Below Timer) --- */}
      {!isGuest && (
        <p className="mt-4 mb-4 hidden text-center text-label text-text-2 md:block">
          Subject: {subject || "—"}
        </p>
      )}

      {/* --- Bottom Section --- */}
      <div className="flex items-end justify-between md:justify-center w-full z-10 md:mt-0">
        {/* Controls (Left on Mobile, Center on Desktop) */}
        <div className="flex gap-3 md:gap-4">{renderButtons()}</div>

        {/* Mobile Subject (Right Corner) */}
        {!isGuest && (
          <div className="block md:hidden text-right max-w-[120px]">
            <p className="mb-0.5 text-mono uppercase tracking-wider text-text-3">
              Studying
            </p>
            <p className="truncate text-label font-medium leading-tight text-text">
              {subject || "No Subject"}
            </p>
          </div>
        )}
      </div>

      {/* --- Desktop Elapsed Text --- */}
      {mode === "focus" && (
        <p className="mt-4 hidden text-center text-mono text-text-3 md:block">
          {stopwatch.elapsedSeconds} seconds elapsed
        </p>
      )}
    </div>
  );
}
