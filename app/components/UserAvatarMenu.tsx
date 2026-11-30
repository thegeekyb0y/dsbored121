"use client";

import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { ChevronDown, LogOut, User } from "kubai-icons-react/line";
import { getAvatarById } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function UserAvatarMenu({
  variant = "default",
  compact = false,
}: {
  variant?: "default" | "gradient";
  compact?: boolean;
}) {
  const onGradient = variant === "gradient";
  const { data: session } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [avatarId, setAvatarId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAvatar = async () => {
      if (session?.user?.email) {
        try {
          const res = await fetch("/api/user/profile");
          const data = await res.json();
          if (data.user?.avatarId) {
            setAvatarId(data.user.avatarId);
          }
        } catch (error) {
          console.error("Failed to fetch avatar:", error);
        }
      }
    };
    fetchAvatar();
  }, [session]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  if (!session?.user) return null;

  const customAvatar = avatarId ? getAvatarById(avatarId) : null;
  const avatarSrc = customAvatar?.src || session.user.image;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={cn(
          "flex items-center gap-2 rounded-card px-2 py-1.5 text-left transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
          compact ? "w-auto justify-center p-0" : "w-full",
          onGradient ? "text-white/85 hover:bg-white/10" : "hover:bg-surface-2"
        )}
      >
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={session.user.name || "User"}
            width={32}
            height={32}
            className={cn(
              "size-8 shrink-0 rounded-full object-cover ring-1",
              onGradient ? "ring-white/30" : "ring-line"
            )}
            unoptimized
          />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-3 text-label font-semibold text-text">
            {session.user.name?.[0] || "U"}
          </span>
        )}
        {compact ? null : (
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-label",
              onGradient ? "text-white/85" : "text-text-2"
            )}
          >
            {session.user.name || "Account"}
          </span>
        )}
        {compact ? null : (
          <ChevronDown
            aria-hidden="true"
            className={cn(
            "size-4 shrink-0 transition-transform duration-[var(--duration-ui)]",
            onGradient ? "text-white/60" : "text-text-3",
              isOpen && "rotate-180"
            )}
          />
        )}
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-panel border border-line bg-surface"
        >
          <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
            {avatarSrc ? (
              <Image
                src={avatarSrc}
                alt={session.user.name || "User"}
                width={40}
                height={40}
                className="size-10 rounded-full object-cover ring-1 ring-line"
                unoptimized
              />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-full bg-surface-3 text-label font-semibold text-text">
                {session.user.name?.[0] || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-label font-semibold text-text">
                {session.user.name || "User"}
              </p>
              <p className="truncate text-mono text-text-3">
                {session.user.email}
              </p>
            </div>
          </div>

          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                router.push("/profile");
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-card px-3 py-2 text-left text-label text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <User className="size-4" aria-hidden="true" />
              Edit profile
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                signOut();
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-card px-3 py-2 text-left text-label text-[color:var(--danger)] transition-colors hover:bg-danger/10 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
