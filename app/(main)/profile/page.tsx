"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Save, User } from "lucide-react";

import { AVATARS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [userStatus, setUserStatus] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");

  // Fetch existing data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (status === "authenticated") {
        try {
          const res = await fetch("/api/user/profile");
          const data = await res.json();
          if (data.user) {
            setName(data.user.name || "");
            setBio(data.user.bio || "");
            setUserStatus(data.user.status || "");
            setSelectedAvatar(data.user.avatarId || AVATARS[0].id);
          }
        } catch (error) {
          console.error("Failed to load profile", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchProfile();
  }, [status]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio,
          status: userStatus,
          avatarId: selectedAvatar,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      await update();
      router.refresh();
      alert("Profile updated!");
    } catch {
      alert("Error saving profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex h-60 items-center justify-center text-14 text-ink-3">
        Loading…
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto mt-16 w-full max-w-sm rounded-[28px] bg-card p-8 text-center text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
        <p className="text-14 text-ink-2">Please log in to edit your profile.</p>
        <button
          type="button"
          onClick={() => router.push("/api/auth/signin")}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-pill bg-[color:var(--accent)] px-5 text-14 font-medium text-white transition-[filter] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus"
        >
          Log in
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl py-6 md:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="inline-flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft className="size-5" />
          </button>
          <h1 className="text-32 font-semibold text-ink">Edit profile</h1>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex h-11 items-center gap-2 rounded-pill bg-[color:var(--accent)] px-5 text-14 font-medium text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            "Saving…"
          ) : (
            <>
              <Save className="size-4" />
              Save changes
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section className="card-surface rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
            <h2 className="flex items-center gap-2 text-16 font-semibold text-ink">
              <User className="size-5 text-ink-2" />
              Choose an avatar
            </h2>

            <div className="mt-6 grid grid-cols-4 gap-4 sm:grid-cols-5">
              {AVATARS.map((avatar) => {
                const selected = selectedAvatar === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedAvatar(avatar.id)}
                    className={cn(
                      "group relative aspect-square overflow-hidden rounded-full border-[3px] transition-[border-color,transform] duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                      selected
                        ? "border-[color:var(--accent)]"
                        : "border-transparent hover:border-[color:var(--hairline)]"
                    )}
                  >
                    <Image
                      src={avatar.src}
                      alt={avatar.label}
                      fill
                      className="object-cover transition-transform duration-200 group-hover:scale-105"
                      sizes="(max-width: 768px) 25vw, 15vw"
                    />
                    {selected ? (
                      <span className="absolute inset-0 bg-[color:var(--accent)]/15" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div>
          <section className="card-surface space-y-5 rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
            <div>
              <label
                htmlFor="display-name"
                className="mb-2 block text-12 font-medium text-ink-2"
              >
                Display name
              </label>
              <input
                id="display-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-11 w-full rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] px-3 text-16 text-ink placeholder:text-ink-3 md:text-14 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-12 font-medium text-ink-2"
              >
                Status
              </label>
              <input
                id="status"
                type="text"
                value={userStatus}
                onChange={(e) => setUserStatus(e.target.value)}
                placeholder="e.g. Grinding algorithms"
                className="h-11 w-full rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] px-3 text-16 text-ink placeholder:text-ink-3 md:text-14 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />
              <p className="mt-1.5 text-12 text-ink-3">
                Visible to others in study rooms.
              </p>
            </div>

            <div>
              <label
                htmlFor="bio"
                className="mb-2 block text-12 font-medium text-ink-2"
              >
                Bio
              </label>
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself…"
                className="min-h-[120px] w-full resize-none rounded-card border border-[color:var(--hairline)] bg-[color:var(--tint)] p-3 text-16 text-ink placeholder:text-ink-3 md:text-14 transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
