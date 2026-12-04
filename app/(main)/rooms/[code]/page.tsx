"use client";

import { usePusher } from "@/app/hooks/usePusher";
import { getAvatarById } from "@/lib/constants";
import { roomChannel } from "@/app/lib/pusher-channels";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { CopyButton } from "@/app/components/rooms/CopyButton";
import { RoomDetailSkeleton } from "@/app/components/RoomsSkeleton";
import LiveTimer from "@/app/components/LiveTimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { peekCache, writeCache } from "@/lib/client-cache";
import { formatClock } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

interface Member {
  id: string;
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    avatarId?: string | null;
  };
}

interface ActiveSessionState {
  startedAt: string;
  tag: string;
  completedToday: number;
  isPaused: boolean;
  pausedAt: string | null;
}

interface SessionStartedData {
  userId: string;
  startedAt: string;
  tag: string;
  completedToday: number;
}

interface ActiveSession extends ActiveSessionState {
  userId: string;
}

interface RoomData {
  room: {
    id: string;
    code: string;
    name: string;
    hostId: string;
    createdAt: string;
  };
  members: Member[];
}

const getUserImage = (user: {
  image?: string | null;
  avatarId?: string | null;
}) => {
  if (user.avatarId) {
    const avatar = getAvatarById(user.avatarId);
    if (avatar) return avatar.src;
  }
  return user.image;
};

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const code = params.code as string;
  const { channel, connected } = usePusher(roomChannel(code));

  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [activeSessions, setActiveSessions] = useState<
    Map<string, ActiveSessionState>
  >(new Map());
  const [studyDurations, setStudyDurations] = useState<Record<string, number>>(
    {}
  );

  const activeInFlightRef = useRef(false);
  const activeDirtyRef = useRef(false);
  const lastActiveFetchRef = useRef(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const lastReconcileRef = useRef(0);
  const wasConnectedRef = useRef(false);
  const scheduleReconcileRef = useRef<(delay?: number) => void>(() => {});

  const fetchRoomData = useCallback(async () => {
    try {
      const response = await fetch(`/api/rooms/${code}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setRoomData(data);
      writeCache(`room:${code}`, data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load room");
    } finally {
      setLoading(false);
    }
  }, [code]);

  const applyActiveSnapshot = useCallback(
    (data: {
      activeSessions: ActiveSession[];
      studyDurationToday?: Record<string, number>;
    }) => {
      const sessionsMap = new Map<string, ActiveSessionState>();
      data.activeSessions.forEach((s) => {
        sessionsMap.set(s.userId, {
          startedAt: s.startedAt,
          tag: s.tag,
          completedToday: s.completedToday,
          isPaused: s.isPaused,
          pausedAt: s.pausedAt,
        });
      });
      setActiveSessions(sessionsMap);
      setStudyDurations(data.studyDurationToday ?? {});
    },
    []
  );

  const fetchActiveSessions = useCallback(async () => {
    if (activeInFlightRef.current) {
      activeDirtyRef.current = true;
      return;
    }
    activeInFlightRef.current = true;

    try {
      const timeZone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const response = await fetch(
        `/api/rooms/${code}/active?tz=${encodeURIComponent(timeZone)}`
      );
      if (!response.ok) return;

      const data = await response.json();
      if (!data.activeSessions) return;

      applyActiveSnapshot(data);
      writeCache(`roomActive:${code}`, data);
      lastActiveFetchRef.current = Date.now();
    } catch (error) {
      console.error("Failed to fetch active sessions:", error);
    } finally {
      activeInFlightRef.current = false;
      if (activeDirtyRef.current) {
        activeDirtyRef.current = false;
        scheduleReconcileRef.current(800);
      }
    }
  }, [applyActiveSnapshot, code]);

  const scheduleReconcile = useCallback(
    (delay = 600) => {
      if (reconnectTimerRef.current !== null) return;

      const wait = Math.max(delay, lastReconcileRef.current + 2000 - Date.now());
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        lastReconcileRef.current = Date.now();
        void fetchActiveSessions();
      }, Math.max(0, wait));
    },
    [fetchActiveSessions]
  );

  useEffect(() => {
    scheduleReconcileRef.current = scheduleReconcile;
  }, [scheduleReconcile]);

  useEffect(() => {
    const cachedRoom = peekCache<RoomData>(`room:${code}`, 30_000);
    if (cachedRoom) {
      setRoomData(cachedRoom);
      setLoading(false);
    } else {
      setRoomData(null);
      setLoading(true);
    }

    const cachedActive = peekCache<{
      activeSessions: ActiveSession[];
      studyDurationToday?: Record<string, number>;
    }>(`roomActive:${code}`, 10_000);
    if (cachedActive?.activeSessions) {
      applyActiveSnapshot(cachedActive);
    }

    fetchRoomData();
    fetchActiveSessions();
  }, [code, fetchRoomData, fetchActiveSessions, applyActiveSnapshot]);

  useEffect(() => {
    return () => {
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
    };
  }, []);

  // Reconnect or returning to the tab: push the snapshot back to truth.
  useEffect(() => {
    if (!connected) {
      wasConnectedRef.current = false;
      return;
    }
    if (!wasConnectedRef.current) {
      wasConnectedRef.current = true;
      return;
    }
    scheduleReconcile(0);
  }, [connected, scheduleReconcile]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActiveFetchRef.current < 15_000) return;
      scheduleReconcile(0);
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [scheduleReconcile]);

  useEffect(() => {
    if (!channel) return;

    const onStarted = (data: SessionStartedData) => {
      setActiveSessions((prev) => {
        const updated = new Map(prev);
        updated.set(data.userId, {
          startedAt: data.startedAt,
          tag: data.tag,
          completedToday: data.completedToday,
          isPaused: false,
          pausedAt: null,
        });
        return updated;
      });
      scheduleReconcile();
    };

    const onStopped = (data: {
      userId: string;
      duration: number;
      tag: string;
    }) => {
      setActiveSessions((prev) => {
        const updated = new Map(prev);
        updated.delete(data.userId);
        return updated;
      });
      setStudyDurations((prev) => ({
        ...prev,
        [data.userId]: (prev[data.userId] || 0) + data.duration,
      }));
      scheduleReconcile();
    };

    const onPaused = (data: { userId: string; pausedAt: string }) => {
      setActiveSessions((prev) => {
        const updated = new Map(prev);
        const session = updated.get(data.userId);
        if (session) {
          updated.set(data.userId, {
            ...session,
            isPaused: true,
            pausedAt: data.pausedAt,
          });
        }
        return updated;
      });
      scheduleReconcile();
    };

    const onResumed = (data: { userId: string; newStartedAt: string }) => {
      setActiveSessions((prev) => {
        const updated = new Map(prev);
        const session = updated.get(data.userId);
        if (session) {
          updated.set(data.userId, {
            ...session,
            startedAt: data.newStartedAt,
            isPaused: false,
            pausedAt: null,
          });
        }
        return updated;
      });
      scheduleReconcile();
    };

    const onMemberJoined = (data: { member: Member }) => {
      setRoomData((prev) => {
        if (!prev) return prev;
        if (prev.members.some((m) => m.user.id === data.member.user.id)) {
          return prev;
        }
        return { ...prev, members: [...prev.members, data.member] };
      });
      scheduleReconcile(0);
    };

    channel.bind("session-started", onStarted);
    channel.bind("session-stopped", onStopped);
    channel.bind("session-paused", onPaused);
    channel.bind("session-resumed", onResumed);
    channel.bind("member-joined", onMemberJoined);

    return () => {
      channel.unbind("session-started", onStarted);
      channel.unbind("session-stopped", onStopped);
      channel.unbind("session-paused", onPaused);
      channel.unbind("session-resumed", onResumed);
      channel.unbind("member-joined", onMemberJoined);
    };
  }, [channel, scheduleReconcile]);

  if (loading) return <RoomDetailSkeleton />;
  if (error || !roomData) {
    return (
      <div className="mx-auto max-w-md rounded-panel border border-line bg-surface p-8 text-center">
        <h1 className="text-title font-semibold text-text">
          Room unavailable
        </h1>
        <p className="mt-2 text-body text-text-2">
          {error || "This room could not be found."}
        </p>
        <Button className="mt-6" onClick={() => router.push("/rooms")}>
          Back to rooms
        </Button>
      </div>
    );
  }

  const isHost = session?.user?.id === roomData.room.hostId;
  const studyingCount = Array.from(activeSessions.values()).filter(
    (active) => !active.isPaused
  ).length;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-5 rounded-panel border border-line bg-surface p-6 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to rooms"
              onClick={() => router.back()}
              className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <ArrowLeft className="size-5" />
            </button>
            <div>
              <h1 className="text-title font-semibold text-text">
                {roomData.room.name}
              </h1>
              <p className="mt-1 text-label text-text-2">
                Share this code to invite people
              </p>
            </div>
          </div>
          {isHost ? <Badge variant="warning">Host</Badge> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <code className="rounded-card border border-line bg-surface-2 px-3 py-2 font-mono text-mono tracking-[0.2em] text-text">
            {roomData.room.code}
          </code>
          <CopyButton
            value={roomData.room.code}
            label="Copy code"
            copiedLabel="Copied"
            toastMessage="Room code copied to clipboard"
            onToast={showToast}
          />
        </div>
      </header>

      <section className="overflow-hidden rounded-panel border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-label font-medium text-text">
            Members ({roomData.members.length})
          </h2>
          <span className="text-mono text-text-3">
            {studyingCount} studying
            {connected ? "" : " · reconnecting"}
          </span>
        </div>

        <ul className="divide-y divide-line">
          {roomData.members.map((member) => {
            const activeSession = activeSessions.get(member.user.id);
            const isActive = !!activeSession && !activeSession.isPaused;
            const isPaused = !!activeSession && activeSession.isPaused;
            const studyDuration = studyDurations[member.user.id] || 0;
            const pausedSeconds =
              isPaused && activeSession.pausedAt
                ? Math.max(
                    0,
                    Math.floor(
                      (new Date(activeSession.pausedAt).getTime() -
                        new Date(activeSession.startedAt).getTime()) /
                        1000
                    )
                  )
                : 0;
            const studiedToday = studyDuration + pausedSeconds;
            const isSelf = session?.user?.id === member.user.id;
            const userImageSrc = getUserImage(member.user);
            const isHostMember = member.user.id === roomData.room.hostId;

            return (
              <li
                key={member.id}
                className={cn(
                  "flex items-center gap-3 px-6 py-3",
                  isSelf && "bg-surface-2"
                )}
              >
                <span
                  aria-hidden="true"
                  title={isActive ? "Active" : isPaused ? "Paused" : "Not studying"}
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    isActive
                      ? "animate-pulse bg-success"
                      : isPaused
                        ? "bg-warning"
                        : "bg-line-strong"
                  )}
                />

                <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-surface-3">
                  {userImageSrc ? (
                    <Image
                      src={userImageSrc}
                      alt={member.user.name || "User"}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-mono font-medium text-text-2">
                      {member.user.name ? member.user.name[0] : "U"}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-label font-medium text-text">
                    <span className="truncate">
                      {member.user.name || "Unknown"}
                    </span>
                    {isSelf ? (
                      <span className="text-mono text-text-3">(you)</span>
                    ) : null}
                  </p>

                  {isActive ? (
                    <p className="mt-0.5 flex items-center gap-2 text-mono text-text-2">
                      <LiveTimer
                        startedAt={activeSession.startedAt}
                        completedToday={activeSession.completedToday}
                        className="font-medium text-success"
                      />
                      <span className="text-text-3">·</span>
                      <span className="truncate">{activeSession.tag}</span>
                    </p>
                  ) : isPaused ? (
                    <p className="mt-0.5 text-mono text-warning">
                      Paused
                      <span className="ml-2 text-text-3">
                        Studied today: {formatClock(studiedToday)}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-0.5 text-mono text-text-3">
                      Not studying
                      <span className="ml-2">
                        Studied today: {formatClock(studyDuration)}
                      </span>
                    </p>
                  )}
                </div>

                {isHostMember ? (
                  <Badge variant="neutral" className="shrink-0">
                    Host
                  </Badge>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center md:bottom-6">
          <div
            role="status"
            aria-live="polite"
            className="rounded-pill bg-[#08233d] px-4 py-2 text-12 font-medium text-white shadow-lift animate-[room-toast-in_180ms_ease-out] dark:bg-white dark:text-[#08233d]"
          >
            {toast}
          </div>
        </div>
      ) : null}
    </div>
  );
}
