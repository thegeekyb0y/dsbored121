"use client";

import { usePusher } from "@/app/hooks/usePusher";
import { getAvatarById } from "@/lib/constants";
import { roomChannel } from "@/app/lib/pusher-channels";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Copy } from "lucide-react";
import { RoomDetailSkeleton } from "@/app/components/RoomsSkeleton";
import LiveTimer from "@/app/components/LiveTimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  studyDurationToday: Record<string, number>;
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

// 櫨 Helper to determine which image to show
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
  const { channel } = usePusher(roomChannel(code));

  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeSessions, setActiveSessions] = useState<
    Map<string, ActiveSessionState>
  >(new Map());

  const [studyDurations, setStudyDurations] = useState<Record<string, number>>(
    {}
  );

  const fetchRoomData = useCallback(async () => {
    try {
      const response = await fetch(`/api/rooms/${code}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setRoomData(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load room");
    } finally {
      setLoading(false);
    }
  }, [code]);

  const fetchActiveSessions = useCallback(async () => {
    try {
      const response = await fetch(`/api/rooms/${code}/active`);
      const data = await response.json();

      if (response.ok && data.activeSessions) {
        const sessionsMap = new Map<string, ActiveSessionState>();

        data.activeSessions.forEach((s: ActiveSession) => {
          sessionsMap.set(s.userId, {
            startedAt: s.startedAt,
            tag: s.tag,
            completedToday: s.completedToday,
            isPaused: s.isPaused,
            pausedAt: s.pausedAt,
          });
          // Update local study durations map from initial fetch data
          setStudyDurations((prev) => ({
            ...prev,
            [s.userId]: data.studyDurationToday[s.userId] || 0,
          }));
        });
        setActiveSessions(sessionsMap);

        // Also ensure study durations for offline members are initialized
        setStudyDurations((prev) => ({
          ...prev,
          ...data.studyDurationToday,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch active sessions:", error);
    }
  }, [code]);

  useEffect(() => {
    // Initialize/Update member study durations from the initial fetch
    if (roomData?.studyDurationToday) {
      setStudyDurations(roomData.studyDurationToday);
    }
  }, [roomData]);

  useEffect(() => {
    fetchRoomData();
    fetchActiveSessions();
  }, [code, fetchRoomData, fetchActiveSessions]);

  useEffect(() => {
    if (!channel) return;

    // --- Start Listener ---
    channel.bind("session-started", (data: SessionStartedData) => {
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
    });

    // --- Stop Listener ---
    channel.bind(
      "session-stopped",
      (data: { userId: string; duration: number; tag: string }) => {
        setActiveSessions((prev) => {
          const updated = new Map(prev);
          updated.delete(data.userId);
          return updated;
        });
        // Update the total study duration upon session completion
        setStudyDurations((prev) => ({
          ...prev,
          [data.userId]: (prev[data.userId] || 0) + data.duration,
        }));
      }
    );

    // --- PAUSE Listener ---
    channel.bind(
      "session-paused",
      (data: { userId: string; pausedAt: string }) => {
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
      }
    );

    // --- RESUME Listener ---
    channel.bind(
      "session-resumed",
      (data: { userId: string; newStartedAt: string }) => {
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
      }
    );

    return () => {
      channel.unbind("session-started");
      channel.unbind("session-stopped");
      channel.unbind("session-paused");
      channel.unbind("session-resumed");
    };
  }, [channel]);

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

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(roomData.room.code);
      } else {
        const el = document.createElement("textarea");
        el.value = roomData.room.code;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (copyError) {
      console.error("Failed to copy room code:", copyError);
    }
  };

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
              <p className="mt-1 text-label text-text-3">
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
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy code"}
          </Button>
        </div>
      </header>

      <section className="overflow-hidden rounded-panel border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-label font-medium text-text">
            Members ({roomData.members.length})
          </h2>
          <span className="text-mono text-text-3">
            {activeSessions.size} studying
          </span>
        </div>

        <ul className="divide-y divide-line">
          {roomData.members.map((member) => {
            const activeSession = activeSessions.get(member.user.id);
            const isActive = !!activeSession && !activeSession.isPaused;
            const isPaused = !!activeSession && activeSession.isPaused;
            const studyDuration = studyDurations[member.user.id] || 0;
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
                  title={isActive ? "Active" : isPaused ? "Paused" : "Offline"}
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
                      className="object-cover"
                      unoptimized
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
                        Studied today: {formatDuration(studyDuration)}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-0.5 text-mono text-text-3">
                      Offline
                      <span className="ml-2">
                        Studied today: {formatDuration(studyDuration)}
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
    </div>
  );
}
