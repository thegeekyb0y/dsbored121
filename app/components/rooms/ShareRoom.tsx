"use client";

import { useEffect, useState } from "react";
import { Check, Share2 } from "kubai-icons-react/line";

import { CopyButton } from "@/app/components/rooms/CopyButton";
import { copyText } from "@/lib/clipboard";

export function ShareRoom({
  code,
  roomName,
  onDone,
  onOpen,
  onToast,
}: {
  code: string;
  roomName: string;
  onDone: () => void;
  onOpen: () => void;
  onToast: (message: string) => void;
}) {
  const [inviteUrl, setInviteUrl] = useState("");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setInviteUrl(`${window.location.origin}/join/${code}`);
      setCanShare(typeof navigator !== "undefined" && "share" in navigator);
    });
    return () => cancelAnimationFrame(frame);
  }, [code]);

  const share = async () => {
    const url = inviteUrl || `${window.location.origin}/join/${code}`;
    if (canShare) {
      try {
        await navigator.share({
          title: `Join ${roomName} on Kraked`,
          text: `Study with me in ${roomName}. Room code ${code}.`,
          url,
        });
        return;
      } catch {
        // The user cancelled or sharing failed; fall back to copying.
      }
    }
    const ok = await copyText(url);
    onToast(ok ? "Invite link copied to clipboard" : "Press Ctrl+C to copy the link");
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center text-center">
        <span className="relative inline-flex size-14 items-center justify-center rounded-full bg-[color:var(--mint)] text-[#08233d]">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[color:var(--mint)]/50 animate-[room-ripple_700ms_ease-out_forwards]"
          />
          <Check className="relative size-7" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-20 font-semibold text-ink">Room created</h3>
        <p className="mt-1 text-12 text-ink-2">
          {roomName} is ready. Share the code or the link.
        </p>
      </div>

      <div className="mt-6 rounded-[18px] border border-[color:var(--line)] bg-[color:var(--surface-2)] p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-2">
          Room code
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="select-all font-mono text-32 font-semibold tracking-[0.18em] text-ink">
            {code}
          </p>
          <CopyButton
            iconOnly
            value={code}
            label="Copy code"
            copiedLabel="Code copied"
            toastMessage="Code copied to clipboard"
            onToast={onToast}
          />
        </div>
      </div>

      <div className="mt-3 rounded-[18px] border border-[color:var(--line)] bg-[color:var(--surface)] p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-2">
          Invite link
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 truncate text-14 text-ink">
            {inviteUrl || `kraked.app/join/${code}`}
          </p>
          <CopyButton
            value={inviteUrl || `${code}`}
            label="Copy link"
            copiedLabel="Link copied"
            toastMessage="Invite link copied to clipboard"
            onToast={onToast}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={share}
          className="inline-flex h-11 items-center gap-2 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface-2)] px-4 text-14 font-medium text-ink transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--surface-3)] focus-visible:outline-none focus-visible:shadow-focus"
        >
          <Share2 className="size-4" aria-hidden="true" />
          Share
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDone}
            className="inline-flex h-11 items-center rounded-pill px-4 text-14 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--surface-2)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
          >
            Done
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex h-11 items-center rounded-[16px] bg-[color:var(--accent)] px-5 text-14 font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
          >
            Open room
          </button>
        </div>
      </div>
    </div>
  );
}
