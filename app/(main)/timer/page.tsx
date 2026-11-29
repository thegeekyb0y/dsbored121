"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { PlayIcon } from "lucide-react";

import ModeSelector from "@/app/components/ModeSelector";
import SubjectSelect from "@/app/components/SubjectSelect";
import UnifiedTimer from "@/app/components/UnifiedTimer";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Skeleton } from "@/components/ui/skeleton";

export default function TimerPage() {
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

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-display-2 font-semibold text-text">Study timer</h1>
          <p className="max-w-md text-body text-text-2">
            Guest sessions are not recorded. Sign in to keep streaks and stats.
          </p>
        </header>
        <ModeSelector mode={mode} onModeChange={setMode} />
        <UnifiedTimer
          mode={mode}
          onComplete={() => {}}
          subject="Guest Session"
          isGuest={true}
        />
      </div>
    );
  }

  if (isCheckingSession) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full rounded-panel" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-display-2 font-semibold text-text">Study timer</h1>
        <p className="max-w-md text-body text-text-2">
          {timerActive
            ? "Session running. Pauses are recorded, not estimated."
            : "Pick a mode and a subject, then start the session."}
        </p>
      </header>

      <ModeSelector
        mode={mode}
        onModeChange={(newMode) => !timerActive && setMode(newMode)}
      />

      {showSubjectSelect ? (
        <div className="w-full max-w-sm rounded-panel border border-line bg-surface p-5 shadow-card">
          <SubjectSelect value={subject} onChange={setSubject} />
          <FieldError className="mt-2">{error}</FieldError>
          <div className="mt-4 flex gap-3">
            <Button className="flex-1" onClick={handleSubjectConfirm} disabled={!subject}>
              Start
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowSubjectSelect(false);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {showSubjectSelect ? null : !timerActive ? (
        <Button size="lg" onClick={handleStartClick} className="px-8">
          <PlayIcon className="size-5 fill-current" />
          Start study session
        </Button>
      ) : (
        <UnifiedTimer
          mode={mode}
          onComplete={handleComplete}
          subject={subject}
          onSessionRestored={handleSessionRestored}
        />
      )}
    </div>
  );
}
