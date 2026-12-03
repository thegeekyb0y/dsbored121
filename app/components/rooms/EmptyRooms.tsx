"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EmptyRoomsIllustration } from "@/app/components/rooms/EmptyRoomsIllustration";
import { RoomCodeBoxes } from "@/app/components/rooms/RoomCodeBoxes";
import { RoomFeatures } from "@/app/components/rooms/RoomFeatures";
import { MIN_CODE } from "@/app/lib/room-code-client";
import { joinRoom } from "@/app/lib/rooms-client";
import { Button } from "@/components/ui/button";

interface EmptyRoomsProps {
  onCreate: (trigger: HTMLElement) => void;
}

export function EmptyRooms({ onCreate }: EmptyRoomsProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [shake, setShake] = useState(0);

  const handleJoin = async () => {
    if (code.length < MIN_CODE || joining) return;

    setJoining(true);
    setJoinError("");

    const result = await joinRoom(code);
    if (!result.ok) {
      setJoinError(result.error);
      setShake((value) => value + 1);
      setJoining(false);
      return;
    }

    setJoining(false);
    router.push(`/rooms/${result.roomCode}`);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="grid overflow-hidden rounded-[28px] border border-[color:var(--line)] bg-[color:var(--surface)] shadow-[var(--shadow-lift)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="order-2 flex min-w-0 items-center justify-center bg-[color:var(--surface-2)] p-6 sm:p-8 lg:order-1 lg:p-10">
          <EmptyRoomsIllustration className="h-auto w-full max-w-[420px] text-[color:var(--ink)]" />
        </div>

        <div className="order-1 flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:order-2 lg:p-10">
          <div>
            <p className="text-12 font-medium uppercase tracking-[0.14em] text-[color:var(--ink-2)]">
              Study rooms
            </p>
            <h2 className="mt-2 text-32 font-semibold text-[color:var(--ink)]">
              No rooms yet
            </h2>
            <p className="mt-2 max-w-sm text-16 leading-7 text-[color:var(--ink-2)]">
              Study with friends in a shared, quiet room. Create one, or join
              with a code you already have.
            </p>
          </div>

          <Button
            onClick={(event) => onCreate(event.currentTarget)}
            className="h-12 w-full sm:w-fit"
          >
            <Plus className="size-4" />
            Create room
          </Button>

          <div className="border-t border-[color:var(--line)] pt-5">
            <p className="text-12 font-medium uppercase tracking-[0.12em] text-[color:var(--ink-2)]">
              Have a code?
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <RoomCodeBoxes
                code={code}
                onCodeChange={(next) => {
                  setCode(next);
                  setJoinError("");
                }}
                shake={shake}
                invalid={Boolean(joinError)}
                className="min-w-0 flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleJoin}
                disabled={code.length < MIN_CODE || joining}
                className="h-12 shrink-0"
              >
                {joining ? "Joining…" : "Join room"}
              </Button>
            </div>
            {joinError ? (
              <p
                role="alert"
                className="mt-2 text-12 font-medium text-[color:var(--danger)]"
              >
                {joinError}
              </p>
            ) : (
              <p className="mt-2 text-12 text-[color:var(--ink-2)]">
                Codes are 8 characters. Older rooms may use 6.
              </p>
            )}
          </div>
        </div>
      </section>

      <RoomFeatures />
    </div>
  );
}
