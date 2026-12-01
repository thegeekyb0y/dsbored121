"use client";

import { useEffect, useState, useRef } from "react";

interface PomodroState {
  timeLeft: number;
  isRunning: boolean;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  formattedTime: string;
  initialDuration: number;
}

export function useTimer(
  durationMinutes: number = 25,
  onComplete?: (seconds: number) => void,
): PomodroState {
  const INITIAL_TIME = durationMinutes * 60;
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const endTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(INITIAL_TIME);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!isRunning) return;

    endTimeRef.current = Date.now() + pausedTimeRef.current * 1000;
    let timer: number;

    const tick = () => {
      const now = Date.now();
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - now) / 1000)
      );

      setTimeLeft(remaining);

      if (remaining === 0) {
        setIsRunning(false);
        if (onComplete && !completedRef.current) {
          completedRef.current = true;
          onComplete(INITIAL_TIME);
        }
        return;
      }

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
  }, [isRunning, onComplete, INITIAL_TIME]);

  const startTimer = () => {
    completedRef.current = false;
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    pausedTimeRef.current = timeLeft;
  };

  const resetTimer = () => {
    setTimeLeft(INITIAL_TIME);
    setIsRunning(false);
    pausedTimeRef.current = INITIAL_TIME;
    completedRef.current = false;
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  return {
    timeLeft,
    isRunning,
    startTimer,
    pauseTimer,
    resetTimer,
    formattedTime: formatTime(timeLeft),
    initialDuration: INITIAL_TIME,
  };
}
