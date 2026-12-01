"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils";

type FormMode = "create" | "join";

export default function NewRoomPage() {
  const { data: session } = useSession();
  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<FormMode>("create");
  const router = useRouter();

  const handleCreate = async () => {
    if (!roomName.trim()) {
      setError("Room name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomName: roomName.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create room");
      }

      router.push(`/rooms/${data.roomCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!roomCode.trim()) {
      setError("Room Code is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode: roomCode.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to join room");
      }

      router.push(`/rooms/${data.roomCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join room");
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="mx-auto mt-16 w-full max-w-sm rounded-[28px] bg-card p-8 text-center text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
        <p className="text-14 text-ink-2">
          You need to sign in to create or join a room.
        </p>
        <button
          type="button"
          onClick={() => signIn()}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-pill bg-[color:var(--accent)] px-5 text-14 font-medium text-white transition-[filter] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus"
        >
          Sign in
        </button>
      </div>
    );
  }

  const title =
    mode === "create" ? "Create a new room" : "Join an existing room";
  const buttonText = mode === "create" ? "Create room" : "Join room";
  const buttonDisabled =
    loading || (mode === "create" ? !roomName.trim() : !roomCode.trim());
  const handler = mode === "create" ? handleCreate : handleJoin;

  return (
    <div className="mx-auto my-10 w-full max-w-md">
      <div className="rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
        <p className="text-12 font-medium uppercase tracking-[0.14em] text-ink-2">
          Rooms
        </p>
        <h1 className="mt-1 text-20 font-semibold text-ink">{title}</h1>

        <div className="mt-6 flex w-full items-center gap-1 rounded-pill bg-[color:var(--tint)] p-1">
          {(["create", "join"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => {
                setMode(value);
                setError("");
              }}
              className={cn(
                "flex-1 rounded-pill px-4 py-2 text-14 font-medium capitalize transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                mode === value
                  ? "bg-[color:var(--accent)] text-white"
                  : "text-ink-2 hover:text-ink"
              )}
            >
              {value}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-2">
          {mode === "create" ? (
            <>
              <label
                htmlFor="room-name"
                className="text-12 font-medium text-ink-2"
              >
                Room name
              </label>
              <input
                id="room-name"
                type="text"
                placeholder="eg. Mission IAS"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="h-11 w-full rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] px-3 text-14 text-ink placeholder:text-ink-3 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />
            </>
          ) : (
            <>
              <label
                htmlFor="room-code"
                className="text-12 font-medium text-ink-2"
              >
                Room code
              </label>
              <input
                id="room-code"
                type="text"
                placeholder="Enter the 6 character room code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                className="h-11 w-full rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] px-3 text-14 text-ink placeholder:text-ink-3 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />
            </>
          )}

          {error ? (
            <p className="mt-1 text-12 font-medium text-[color:var(--danger)]">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handler}
            disabled={buttonDisabled}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-[18px] bg-[color:var(--accent)] text-14 font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? mode === "create"
                ? "Creating…"
                : "Joining…"
              : buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
