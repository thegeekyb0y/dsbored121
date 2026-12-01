"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, LoaderCircle, X } from "kubai-icons-react/line";

import { ShareRoom } from "@/app/components/rooms/ShareRoom";
import { invalidateCache } from "@/lib/client-cache";
import { readClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

type Tab = "create" | "join";

type Preview = {
  code: string;
  name: string;
  hostName: string | null;
  memberCount: number;
  studyingNow: number;
  alreadyMember: boolean;
  members: { name: string | null; image: string | null }[];
};

const CODE_LENGTH = 8;
const MIN_CODE = 6;

function extractCode(text: string) {
  const groups = text.toUpperCase().match(/[A-Z0-9]{6,10}/g);
  if (!groups || groups.length === 0) return "";
  return groups[groups.length - 1].slice(0, CODE_LENGTH);
}

function AnimatedHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const element = inner.current;
    if (!element) return;

    const frame = requestAnimationFrame(() => setHeight(element.offsetHeight));
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      style={{ height }}
      className="overflow-hidden transition-[height] duration-200 ease-out"
    >
      <div ref={inner}>{children}</div>
    </div>
  );
}

function CodeBoxes({
  code,
  onCodeChange,
  shake,
  invalid,
}: {
  code: string;
  onCodeChange: (next: string) => void;
  shake: number;
  invalid: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const focusAt = (index: number) => {
    const element = refs.current[Math.max(0, Math.min(CODE_LENGTH - 1, index))];
    element?.focus();
    element?.select();
  };

  const handleChange = (index: number, raw: string) => {
    const char = raw.replace(/[^A-Za-z0-9]/g, "").slice(-1).toUpperCase();
    if (!char) return;
    const next = (code.slice(0, index) + char + code.slice(index + 1)).slice(
      0,
      CODE_LENGTH
    );
    onCodeChange(next);
    focusAt(index + 1);
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      if (code[index]) {
        onCodeChange(code.slice(0, index) + code.slice(index + 1));
        focusAt(index);
      } else {
        onCodeChange(code.slice(0, Math.max(0, index - 1)) + code.slice(index));
        focusAt(index - 1);
      }
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const extracted = extractCode(event.clipboardData.getData("text"));
    if (!extracted) return;
    event.preventDefault();
    onCodeChange(extracted);
    focusAt(extracted.length);
  };

  return (
    <div
      key={shake}
      className={cn(
        "flex items-center gap-1.5",
        shake > 0 && "room-shake"
      )}
    >
      {Array.from({ length: CODE_LENGTH }, (_, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          value={code[index] ?? ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.currentTarget.select()}
          aria-label={`Room code character ${index + 1} of ${CODE_LENGTH}`}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={1}
          className={cn(
            "h-12 min-w-0 flex-1 rounded-[12px] border bg-[color:var(--tint)] text-center font-mono text-20 font-semibold uppercase text-ink outline-none transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus-visible:shadow-focus",
            invalid
              ? "border-[color:var(--danger)]"
              : "border-[color:var(--hairline)]"
          )}
        />
      ))}
    </div>
  );
}

function AvatarStack({ members }: { members: Preview["members"] }) {
  return (
    <span className="flex items-center">
      {members.slice(0, 4).map((member, index) => (
        <span
          key={`${member.name ?? "member"}-${index}`}
          className="-ml-1.5 inline-flex size-6 items-center justify-center overflow-hidden rounded-full border border-[color:var(--card)] bg-[color:var(--track)] text-[10px] font-semibold text-ink-2 first:ml-0"
        >
          {member.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={member.image}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            (member.name ?? "?").slice(0, 1).toUpperCase()
          )}
        </span>
      ))}
    </span>
  );
}

export function RoomDialog({
  open,
  tab,
  initialCode,
  onOpenChange,
  onTabChange,
}: {
  open: boolean;
  tab: Tab;
  initialCode?: string;
  onOpenChange: (open: boolean) => void;
  onTabChange: (tab: Tab) => void;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [created, setCreated] = useState<{ code: string; name: string } | null>(
    null
  );

  const [code, setCode] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [lookup, setLookup] = useState<
    "idle" | "checking" | "invalid" | "valid"
  >("idle");
  const [joinError, setJoinError] = useState("");
  const [joining, setJoining] = useState(false);
  const [shake, setShake] = useState(0);

  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const tabsRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Seed the join boxes from an invite link.
  useEffect(() => {
    if (!open) return;
    const seed = extractCode(initialCode ?? "");
    if (!seed) return;
    const frame = requestAnimationFrame(() => setCode(seed));
    return () => cancelAnimationFrame(frame);
  }, [open, initialCode]);

  // Look the room up once a full code is present.
  useEffect(() => {
    if (!open || tab !== "join" || created) return;

    if (code.length < MIN_CODE) {
      const frame = requestAnimationFrame(() => {
        setLookup("idle");
        setPreview(null);
      });
      return () => cancelAnimationFrame(frame);
    }

    const fullLength = code.length === CODE_LENGTH;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setJoinError("");
      setLookup("checking");
      try {
        const response = await fetch(
          `/api/rooms/lookup?code=${encodeURIComponent(code)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          setPreview(null);
          if (fullLength) {
            setLookup("invalid");
            setShake((value) => value + 1);
            setJoinError("That code does not match a room.");
          } else {
            setLookup("idle");
          }
          return;
        }
        const data = await response.json();
        setPreview(data.room as Preview);
        setLookup("valid");
      } catch {
        if (!controller.signal.aborted) {
          setPreview(null);
          setLookup(fullLength ? "invalid" : "idle");
        }
      }
    }, fullLength ? 300 : 800);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [code, open, tab, created]);

  // Sliding pill for the Create/Join switch.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const active = tabsRef.current?.querySelector<HTMLElement>(
        '[data-active="true"]'
      );
      if (active) setPill({ left: active.offsetLeft, width: active.offsetWidth });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, tab, created]);

  const reset = useCallback(() => {
    setName("");
    setCode("");
    setPreview(null);
    setLookup("idle");
    setJoinError("");
    setCreateError("");
    setCreated(null);
    setConfirmDiscard(false);
    setCreating(false);
    setJoining(false);
  }, []);

  const closeNow = useCallback(() => {
    reset();
    onOpenChange(false);
  }, [reset, onOpenChange]);

  const dirty =
    !created &&
    ((tab === "create" && name.trim().length > 0) ||
      (tab === "join" && code.length > 0));

  const requestClose = useCallback(() => {
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    closeNow();
  }, [dirty, closeNow]);

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setCreateError("Give your room a name.");
      return;
    }
    if (trimmed.length > 32) {
      setCreateError("Keep the name to 32 characters.");
      return;
    }

    setCreating(true);
    setCreateError("");
    try {
      const response = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomName: trimmed }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setCreateError(
          typeof data.error === "string"
            ? data.error
            : "Could not create the room."
        );
        return;
      }
      invalidateCache("rooms");
      setCreated({ code: data.roomCode as string, name: trimmed });
    } catch {
      setCreateError("Could not create the room.");
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async () => {
    if (code.length < MIN_CODE || joining) return;

    setJoining(true);
    setJoinError("");
    try {
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode: code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setJoinError(
          typeof data.error === "string" ? data.error : "Could not join that room."
        );
        setShake((value) => value + 1);
        return;
      }
      invalidateCache("rooms");
      const target = (data.roomCode as string) ?? code;
      reset();
      onOpenChange(false);
      router.push(`/rooms/${target}`);
    } catch {
      setJoinError("Could not join that room.");
      setShake((value) => value + 1);
    } finally {
      setJoining(false);
    }
  };

  const pasteFromClipboard = async () => {
    const text = await readClipboard();
    const extracted = extractCode(text ?? "");
    if (!extracted) {
      setJoinError("Nothing to paste. Copy a room code or invite link first.");
      return;
    }
    setJoinError("");
    setCode(extracted);
  };

  const openRoom = () => {
    if (!created) return;
    const target = created.code;
    reset();
    onOpenChange(false);
    router.push(`/rooms/${target}`);
  };

  const createForm = (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="room-name"
            className="text-12 font-medium text-ink-2"
          >
            Room name
          </label>
          <span
            className={cn(
              "text-[11px] tabular-nums",
              name.length >= 32 ? "text-[color:var(--danger)]" : "text-ink-3"
            )}
          >
            {name.length}/32
          </span>
        </div>
        <input
          id="room-name"
          value={name}
          maxLength={32}
          onChange={(event) => {
            setName(event.target.value);
            setCreateError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") void handleCreate();
          }}
          placeholder="e.g. Mission IAS"
          className="mt-2 h-11 w-full rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] px-3 text-16 text-ink placeholder:text-ink-3 md:text-14 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
        />
        {createError ? (
          <p role="alert" className="mt-1.5 text-12 font-medium text-[color:var(--danger)]">
            {createError}
          </p>
        ) : null}
      </div>

      <div className="mt-1 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={requestClose}
          className="inline-flex h-11 items-center rounded-pill px-4 text-14 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating || name.trim().length === 0}
          className="inline-flex h-11 items-center gap-2 rounded-[16px] bg-[color:var(--accent)] px-5 text-14 font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        >
          {creating ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Create room
        </button>
      </div>
    </div>
  );

  const joinForm = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-12 font-medium text-ink-2">Room code</span>
        <button
          type="button"
          onClick={pasteFromClipboard}
          className="text-12 font-medium text-[color:var(--accent)] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:shadow-focus"
        >
          Paste from clipboard
        </button>
      </div>

      <CodeBoxes
        code={code}
        onCodeChange={(next) => {
          setCode(next);
          setJoinError("");
        }}
        shake={shake}
        invalid={lookup === "invalid"}
      />

      <p className="text-[11px] text-ink-3">
        Codes are 8 characters. Older rooms may use 6.
      </p>

      {lookup === "checking" ? (
        <p className="flex items-center gap-2 text-12 text-ink-2">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Checking code…
        </p>
      ) : null}

      {preview && lookup === "valid" ? (
        <div className="rounded-[18px] border border-[color:var(--hairline)] bg-[color:var(--tint)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-14 font-semibold text-ink">
                {preview.name}
              </p>
              <p className="mt-0.5 truncate text-12 text-ink-2">
                Hosted by {preview.hostName ?? "a Kraked member"}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-[color:var(--mint)]/20 px-2 py-0.5 text-[11px] font-medium text-[#0b7a5a] dark:text-[color:var(--mint)]">
              <Check className="size-3" aria-hidden="true" />
              Valid code
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2 text-12 text-ink-2">
            <AvatarStack members={preview.members} />
            <span>
              {preview.memberCount}{" "}
              {preview.memberCount === 1 ? "member" : "members"}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {preview.studyingNow > 0
                ? `${preview.studyingNow} studying now`
                : "Nobody studying right now"}
            </span>
          </div>

          {preview.alreadyMember ? (
            <p className="mt-3 text-12 font-medium text-[color:var(--accent)]">
              You are already a member of this room.
            </p>
          ) : null}
        </div>
      ) : null}

      {joinError ? (
        <p role="alert" className="text-12 font-medium text-[color:var(--danger)]">
          {joinError}
        </p>
      ) : null}

      <div className="mt-1 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={requestClose}
          className="inline-flex h-11 items-center rounded-pill px-4 text-14 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleJoin}
          disabled={code.length < MIN_CODE || joining}
          className="inline-flex h-11 items-center gap-2 rounded-[16px] bg-[color:var(--accent)] px-5 text-14 font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        >
          {joining ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Join room
        </button>
      </div>
    </div>
  );

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="room-dialog-overlay fixed inset-0 z-50 bg-[rgba(4,18,40,0.45)] backdrop-blur-[16px]" />

        <DialogPrimitive.Content
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            if (confirmDiscard) {
              setConfirmDiscard(false);
              return;
            }
            requestClose();
          }}
          onPointerDownOutside={(event) => {
            event.preventDefault();
            if (confirmDiscard) {
              setConfirmDiscard(false);
              return;
            }
            requestClose();
          }}
          className="room-dialog-content fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-[28px] border border-[color:var(--hairline)] bg-card p-6 text-ink shadow-[0_-16px_48px_-24px_rgba(6,40,100,0.45)] focus-visible:outline-none md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(92vw,30rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[28px] md:p-7"
        >
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[color:var(--hairline)] md:hidden" />

          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="text-20 font-semibold text-ink">
                Study rooms
              </DialogPrimitive.Title>
              <p className="mt-1 text-12 text-ink-2">
                {created
                  ? "Share it with your study group."
                  : "Create a room or join one with a code."}
              </p>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="-mr-2 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          {created ? (
            <div className="mt-6">
              <ShareRoom
                code={created.code}
                roomName={created.name}
                onDone={closeNow}
                onOpen={openRoom}
                onToast={showToast}
              />
            </div>
          ) : (
            <>
              <div
                ref={tabsRef}
                className="relative mt-5 flex rounded-pill bg-[color:var(--tint)] p-1"
              >
                {pill ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1 left-0 rounded-pill bg-white shadow-[0_1px_2px_rgba(6,40,100,0.12)] transition-[transform,width] duration-200 ease-out dark:bg-white/20 dark:shadow-none"
                    style={{
                      width: `${pill.width}px`,
                      transform: `translateX(${pill.left}px)`,
                    }}
                  />
                ) : null}
                {(["create", "join"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    data-active={tab === value}
                    aria-pressed={tab === value}
                    onClick={() => onTabChange(value)}
                    className={cn(
                      "relative z-10 flex-1 rounded-pill px-4 py-2 text-14 font-medium capitalize transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                      tab === value
                        ? "text-[color:var(--accent)] dark:text-white"
                        : "text-ink-2 hover:text-ink dark:text-white/70"
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <AnimatedHeight>
                  <div
                    key={tab}
                    className="animate-[room-step-in_200ms_ease-out]"
                  >
                    {tab === "create" ? createForm : joinForm}
                  </div>
                </AnimatedHeight>
              </div>
            </>
          )}

          {confirmDiscard ? (
            <div className="mt-5 rounded-[16px] border border-[color:var(--hairline)] bg-[color:var(--tint)] p-3">
              <p className="text-12 text-ink-2">
                Discard this draft and close the dialog?
              </p>
              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="inline-flex h-9 items-center rounded-pill px-3 text-12 font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={closeNow}
                  className="inline-flex h-9 items-center rounded-pill px-3 text-12 font-medium text-[color:var(--danger)] transition-colors hover:bg-[color:var(--danger)]/10 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Discard
                </button>
              </div>
            </div>
          ) : null}
        </DialogPrimitive.Content>

        {toast ? (
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center">
            <div
              role="status"
              aria-live="polite"
              className="rounded-pill bg-[#08233d] px-4 py-2 text-12 font-medium text-white shadow-lift animate-[room-toast-in_180ms_ease-out] dark:bg-white dark:text-[#08233d]"
            >
              {toast}
            </div>
          </div>
        ) : null}
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
