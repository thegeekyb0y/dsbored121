"use client";

import { useEffect, useState, useRef } from "react";

interface StopwatchState {
  elapsedSeconds: number;
  isRunning: boolean;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  formattedTime: string;
}

export default function useStopwatch(
  initialSeconds: number = 0
): StopwatchState {
  const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(initialSeconds);

  useEffect(() => {
    if (!isRunning) return;

    startTimeRef.current = Date.now() - pausedTimeRef.current * 1000;
    let timer: number;

    const tick = () => {
      const now = Date.now();
      setElapsedSeconds(Math.floor((now - startTimeRef.current) / 1000));
      // Re-align to the next whole second so the digits flip on time.
      timer = window.setTimeout(tick, 1000 - (now % 1000));
    };

    const onVisibility = () => {
      if (!document.hidden) tick();
    };

    // Deferred first tick so the effect body never sets state synchronously.
    timer = window.setTimeout(tick, 0);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isRunning]);

  const startTimer = () => {
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    pausedTimeRef.current = elapsedSeconds;
  };

  const resetTimer = () => {
    setElapsedSeconds(0);
    setIsRunning(false);
    startTimeRef.current = Date.now();
    pausedTimeRef.current = 0;
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}:${String(remainingSeconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  return {
    elapsedSeconds,
    isRunning,
    pauseTimer,
    startTimer,
    resetTimer,
    formattedTime: formatTime(elapsedSeconds),
  };
}
