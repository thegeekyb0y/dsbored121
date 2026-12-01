"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Calendar, LogIn, Plus, Users } from "lucide-react";

import { RoomDialog } from "@/app/components/rooms/RoomDialog";
import { RoomsSkeleton } from "@/app/components/RoomsSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cachedJson, peekCache } from "@/lib/client-cache";

interface Room {
  code: string;
  name: string;
  memberCount: number;
  isHost: boolean;
  joinedAt: string;
}

type DialogState = { tab: "create" | "join"; code?: string } | null;

export default function RoomsListPage() {
  const { status } = useSession();
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<DialogState>(null);
  const prefetchTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (prefetchTimer.current !== null) {
        window.clearTimeout(prefetchTimer.current);
      }
    };
  }, []);

  // Warm the room snapshot while the pointer is on a card, so entering the
  // room paints from cache instead of waiting for the API.
  const schedulePrefetch = (code: string) => {
    if (prefetchTimer.current !== null) {
      window.clearTimeout(prefetchTimer.current);
    }
    prefetchTimer.current = window.setTimeout(() => {
      prefetchTimer.current = null;
      void cachedJson(`room:${code}`, `/api/rooms/${code}`, 30_000);
    }, 180);
  };

  const cancelPrefetch = () => {
    if (prefetchTimer.current !== null) {
      window.clearTimeout(prefetchTimer.current);
      prefetchTimer.current = null;
    }
  };

  useEffect(() => {
    let cancelled = false;

    const cached = peekCache<{ rooms: Room[] }>("rooms", 30_000);
    if (cached?.rooms) {
      setRooms(cached.rooms);
      setLoading(false);
    }

    async function load() {
      try {
        const data = await cachedJson<{ rooms: Room[] }>(
          "rooms",
          "/api/rooms/my-rooms",
          0
        );
        if (!cancelled && data?.rooms) setRooms(data.rooms);
      } catch (error) {
        console.error("Failed to fetch rooms:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (status === "authenticated") {
      load();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [status]);

  // Deep links: /rooms?dialog=create|join&code=XXXX
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("dialog");
    if (value !== "create" && value !== "join") return;

    const code = params.get("code") ?? undefined;
    const frame = requestAnimationFrame(() => setDialog({ tab: value, code }));
    return () => cancelAnimationFrame(frame);
  }, []);

  const openDialog = (tab: "create" | "join", code?: string) => {
    setDialog({ tab, code });
    const params = new URLSearchParams({ dialog: tab });
    if (code) params.set("code", code);
    router.replace(`/rooms?${params.toString()}`, { scroll: false });
  };

  const closeDialog = () => {
    setDialog(null);
    router.replace("/rooms", { scroll: false });
  };

  const dialogProps = {
    open: dialog !== null,
    tab: dialog?.tab ?? ("create" as const),
    initialCode: dialog?.code,
    onOpenChange: (open: boolean) => {
      if (!open) closeDialog();
    },
    onTabChange: (tab: "create" | "join") =>
      openDialog(tab, tab === "join" ? dialog?.code : undefined),
  };

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-panel border border-line bg-surface-2 text-text-2">
          <LogIn className="size-5" />
        </span>
        <h1 className="text-title font-semibold text-text">
          Sign in to use study rooms
        </h1>
        <p className="max-w-sm text-body text-text-2">
          Rooms are private to their members. Sign in with Google, then create or
          join one with a code.
        </p>
        <Button onClick={() => router.push("/api/auth/signin")}>
          Sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-2 font-semibold text-text">Rooms</h1>
          <p className="text-body text-text-2">
            {loading
              ? "Loading your rooms…"
              : rooms.length === 0
                ? "You have not joined a room yet."
                : `You are in ${rooms.length} ${rooms.length === 1 ? "room" : "rooms"}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => openDialog("join")}
          >
            Join with code
          </Button>
          <Button onClick={() => openDialog("create")}>
            <Plus /> New room
          </Button>
        </div>
      </header>

      {loading ? (
        <RoomsSkeleton />
      ) : rooms.length === 0 ? (
        <Card className="items-center py-14 text-center">
          <CardHeader className="items-center">
            <span className="mb-2 inline-flex size-12 items-center justify-center rounded-panel bg-surface-2 text-text-3">
              <Users className="size-5" />
            </span>
            <h2 className="text-title font-semibold text-text">No rooms yet</h2>
            <p className="max-w-sm text-body text-text-2">
              Create a room and share its code, or join one you have been invited
              to.
            </p>
          </CardHeader>
          <CardContent className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => openDialog("create")}>
              <Plus /> Create room
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDialog("join")}
            >
              Join room
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <Link
              key={room.code}
              href={`/rooms/${room.code}`}
              onMouseEnter={() => schedulePrefetch(room.code)}
              onMouseLeave={cancelPrefetch}
              onFocus={() => schedulePrefetch(room.code)}
              onBlur={cancelPrefetch}
              className="group rounded-panel border border-line bg-surface p-6 shadow-card transition-[border-color,box-shadow] duration-[var(--duration-ui)] hover:border-line-strong hover:shadow-lift focus-visible:outline-none focus-visible:shadow-focus"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-title font-semibold text-text">
                    {room.name}
                  </h2>
                  <p className="mt-1 font-mono text-mono text-text-3">
                    {room.code}
                  </p>
                </div>
                {room.isHost ? <Badge variant="warning">Host</Badge> : null}
              </div>

              <dl className="mt-5 flex flex-col gap-2 text-label text-text-2">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-text-3" />
                  <span>
                    {room.memberCount}{" "}
                    {room.memberCount === 1 ? "member" : "members"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-text-3" />
                  <span>
                    Joined{" "}
                    {new Date(room.joinedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <span className="text-label text-text-2">View room</span>
                <ArrowRight className="size-4 text-text-3 transition-transform duration-[var(--duration-ui)] group-hover:translate-x-0.5 group-hover:text-text" />
              </div>
            </Link>
          ))}

          <button
            type="button"
            onClick={() => openDialog("create")}
            className="flex min-h-[12rem] flex-col items-center justify-center gap-2 rounded-panel border border-dashed border-line-strong bg-surface-2/40 p-6 text-center transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-card bg-surface text-text-2">
              <Plus className="size-5" />
            </span>
            <span className="text-label font-medium text-text">
              Create new room
            </span>
            <span className="text-label text-text-3">
              Start studying together
            </span>
          </button>
        </div>
      )}

      <RoomDialog {...dialogProps} />
    </div>
  );
}
