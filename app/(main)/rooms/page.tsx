"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Calendar, LogIn, Plus, Users } from "lucide-react";

import { RoomDialog } from "@/app/components/rooms/RoomDialog";
import { EmptyRooms } from "@/app/components/rooms/EmptyRooms";
import { RoomsSkeleton } from "@/app/components/RoomsSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cachedJson, peekCache } from "@/lib/client-cache";
import { morphOriginFromElement, type MorphOrigin } from "@/lib/morph";

interface Room {
  code: string;
  name: string;
  memberCount: number;
  isHost: boolean;
  joinedAt: string;
}

type DialogState = {
  tab: "create" | "join";
  code?: string;
  origin?: MorphOrigin;
} | null;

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

  const openDialog = (
    tab: "create" | "join",
    code?: string,
    trigger?: HTMLElement | null
  ) => {
    setDialog((current) => ({
      tab,
      code,
      origin: trigger
        ? morphOriginFromElement(trigger, 480)
        : current?.origin,
    }));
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
    origin: dialog?.origin,
    onOpenChange: (open: boolean) => {
      if (!open) closeDialog();
    },
    onTabChange: (tab: "create" | "join") =>
      openDialog(tab, tab === "join" ? dialog?.code : undefined),
  };

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-center py-12">
        <div className="flex max-w-xl flex-col items-center gap-4 rounded-[28px] border border-[color:var(--line)] bg-[color:var(--surface)] p-8 text-center shadow-[var(--shadow-lift)]">
          <span className="inline-flex size-12 items-center justify-center rounded-panel border border-[color:var(--line)] bg-[color:var(--surface-2)] text-[color:var(--ink-2)]">
            <LogIn className="size-5" />
          </span>
          <h1 className="text-title font-semibold text-[color:var(--ink)]">
            Sign in to use study rooms
          </h1>
          <p className="max-w-sm text-body text-[color:var(--ink-2)]">
            Rooms are private to their members. Sign in with Google, then create or
            join one with a code.
          </p>
          <Button onClick={() => router.push("/api/auth/signin")}>
            Sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-2 font-semibold text-white">Rooms</h1>
          <p className="text-body text-white/75">Study together, quietly.</p>
        </div>
        {!loading && rooms.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="glass"
              onClick={(event) =>
                openDialog("join", undefined, event.currentTarget)
              }
            >
              Join with code
            </Button>
            <Button
              onClick={(event) =>
                openDialog("create", undefined, event.currentTarget)
              }
            >
              <Plus /> New room
            </Button>
          </div>
        ) : null}
      </header>

      {loading ? (
        <RoomsSkeleton />
      ) : rooms.length === 0 ? (
        <EmptyRooms
          onCreate={(trigger) => openDialog("create", undefined, trigger)}
        />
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
            onClick={(event) =>
              openDialog("create", undefined, event.currentTarget)
            }
            className="flex min-h-[12rem] flex-col items-center justify-center gap-2 rounded-panel border border-dashed border-white/30 bg-white/10 p-6 text-center transition-colors duration-[var(--duration-ui)] hover:bg-white/15 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-card bg-white/15 text-white">
              <Plus className="size-5" />
            </span>
            <span className="text-label font-medium text-white">
              Create new room
            </span>
            <span className="text-label text-white/70">
              Start studying together
            </span>
          </button>
        </div>
      )}

      <RoomDialog {...dialogProps} />
    </div>
  );
}
