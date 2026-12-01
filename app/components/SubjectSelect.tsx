"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Command } from "cmdk";
import { cachedJson, invalidateCache } from "@/lib/client-cache";
import { subjectColor as colorFor } from "@/lib/subject-colors";
import { Check, ChevronDown, Plus, Search, X } from "kubai-icons-react/line";
import { toast } from "sonner";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function SubjectChip({
  subject,
  selected,
  onSelect,
  onRemove,
}: {
  subject: string;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  return (
    <span
      className={cn(
        "group inline-flex items-center gap-1 rounded-pill border pl-2.5 pr-1 py-1 text-mono transition-colors",
        selected
          ? "border-accent-brand/40 bg-accent-brand/10 text-text"
          : "border-line bg-surface-2 text-text-2 hover:text-text"
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        className="inline-flex items-center gap-1.5 focus-visible:outline-none"
        aria-pressed={selected}
      >
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: colorFor(subject) }}
          aria-hidden="true"
        />
        {subject}
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${subject}`}
        className="inline-flex size-5 items-center justify-center rounded-full text-text-3 opacity-0 transition-[opacity,color,background-color] hover:bg-surface-3 hover:text-text focus-visible:opacity-100 focus-visible:outline-none group-hover:opacity-100"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </span>
  );
}

interface SubjectSelectProps {
  value: string;
  onChange: (value: string) => void;
  /** Pill-only variant for the timer header. */
  compact?: boolean;
  disabled?: boolean;
}

export default function SubjectSelect({
  value,
  onChange,
  compact = false,
  disabled = false,
}: SubjectSelectProps) {
  const { data: session } = useSession();
  const [subjects, setSubjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);

  const loadedRef = useRef(false);

  // The list is only needed once the picker opens; fetching on mount cost a
  // request on every dashboard visit.
  useEffect(() => {
    if (!session?.user || !open || loadedRef.current) return;
    loadedRef.current = true;

    let cancelled = false;
    cachedJson<{ customSubjects?: string[] }>(
      "subjects",
      "/api/user/subjects",
      60_000
    ).then((data) => {
      if (!cancelled && data) setSubjects(data.customSubjects ?? []);
    });

    return () => {
      cancelled = true;
    };
  }, [session, open]);

  const trimmed = query.trim();
  const filtered = useMemo(() => {
    if (!trimmed) return subjects;
    return subjects.filter((subject) =>
      subject.toLowerCase().includes(trimmed.toLowerCase())
    );
  }, [subjects, trimmed]);

  const exists = subjects.some(
    (subject) => subject.toLowerCase() === trimmed.toLowerCase()
  );
  const canCreate = trimmed.length > 0 && !exists;

  const choose = (subject: string) => {
    onChange(subject);
    setOpen(false);
    setQuery("");
  };

  const create = async () => {
    if (!canCreate || saving) return;
    if (trimmed.length > 50) {
      toast.error("Subject names are limited to 50 characters.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/user/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Could not add the subject.");
        return;
      }
      invalidateCache("subjects");
      setSubjects(data.customSubjects ?? []);
      choose(trimmed);
    } catch {
      toast.error("Could not add the subject.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (subject: string) => {
    const previous = subjects;
    setSubjects((current) => current.filter((item) => item !== subject));
    if (value === subject) onChange("");

    try {
      const response = await fetch("/api/user/subjects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject }),
      });
      if (!response.ok) throw new Error("Failed to remove subject");
      const data = await response.json();
      invalidateCache("subjects");
      setSubjects(data.customSubjects ?? []);
    } catch {
      setSubjects(previous);
      if (value === subject) onChange(subject);
      toast.error("Could not remove the subject.");
    }
  };

  return (
    <div className={cn("flex w-full flex-col gap-3", compact && "w-auto")}>
      {compact ? null : (
        <p className="text-label font-medium text-text">What are you studying?</p>
      )}

      <Popover
        open={disabled ? false : open}
        onOpenChange={(next) => {
          if (!disabled) setOpen(next);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={value ? `Subject: ${value}` : "Add a subject"}
            disabled={disabled}
            className={cn(
              "transition-[border-color,box-shadow,color] duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              compact
                ? "inline-flex h-9 max-w-[220px] items-center gap-2 rounded-pill border border-[color:var(--hairline)] bg-card px-3 text-12 text-ink-2 dark:border-white/20 dark:bg-white/10 dark:text-white/80"
                : "flex h-11 w-full items-center justify-between gap-2 rounded-card border border-line bg-surface px-3 text-left hover:border-line-strong",
              disabled && "cursor-default"
            )}
          >
            {value ? (
              <span className="inline-flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: colorFor(value) }}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "truncate",
                    compact ? "text-12" : "text-label text-text"
                  )}
                >
                  {value}
                </span>
              </span>
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5",
                  compact ? "text-12" : "text-label text-text-3"
                )}
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add subject
              </span>
            )}
            {disabled ? null : (
              <ChevronDown
                className="size-4 shrink-0 opacity-60"
                aria-hidden="true"
              />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] p-0"
        >
          <Command shouldFilter={false} className="rounded-panel">
            <div className="flex items-center gap-2 border-b border-line px-3">
              <Search className="size-4 shrink-0 text-text-3" aria-hidden="true" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Search or create a subject…"
                maxLength={50}
                className="h-11 w-full bg-transparent text-16 text-text placeholder:text-text-3 md:text-label focus:outline-none"
              />
            </div>
            <Command.List className="max-h-64 overflow-y-auto p-1.5">
              {filtered.length === 0 && !canCreate ? (
                <p className="px-2.5 py-6 text-center text-mono text-text-3">
                  No subjects yet. Type a name to add one.
                </p>
              ) : null}

              {filtered.length > 0 ? (
                <Command.Group heading="Your subjects" className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-text-3">
                  {filtered.map((subject) => (
                    <Command.Item
                      key={subject}
                      value={subject}
                      onSelect={() => choose(subject)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-card px-2.5 py-2 text-label text-text-2 data-[selected=true]:bg-surface-2 data-[selected=true]:text-text"
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: colorFor(subject) }}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate">{subject}</span>
                      {value === subject ? (
                        <Check
                          className="size-3.5 text-accent-brand"
                          aria-hidden="true"
                        />
                      ) : null}
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {canCreate ? (
                <Command.Item
                  value={`create-${trimmed}`}
                  onSelect={create}
                  className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-card px-2.5 py-2 text-label text-text data-[selected=true]:bg-surface-2"
                >
                  <Plus className="size-4 text-accent-brand" aria-hidden="true" />
                  <span className="truncate">
                    Create “{trimmed}”
                  </span>
                  {saving ? (
                    <span className="ml-auto text-mono text-text-3">Saving…</span>
                  ) : null}
                </Command.Item>
              ) : null}
            </Command.List>
          </Command>
        </PopoverContent>
      </Popover>

      {compact ? null : subjects.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {subjects.map((subject) => (
            <SubjectChip
              key={subject}
              subject={subject}
              selected={value === subject}
              onSelect={() => choose(subject)}
              onRemove={() => remove(subject)}
            />
          ))}
        </div>
      ) : (
        <p className="text-mono text-text-3">
          No subjects yet — your first one will appear here.
        </p>
      )}
    </div>
  );
}
