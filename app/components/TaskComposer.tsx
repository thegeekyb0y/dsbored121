"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  LoaderCircle,
  Plus,
  X,
} from "kubai-icons-react/line";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SlidingPill } from "@/components/ui/sliding-pill";
import { morphOriginFromElement, morphStyle, type MorphOrigin } from "@/lib/morph";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import { cn } from "@/lib/utils";

type TaskPriority = "low" | "medium" | "high";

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

const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "#2f9e44" },
  { value: "medium", label: "Medium", color: "#f08c00" },
  { value: "high", label: "High", color: "#e03131" },
];

interface TaskComposerProps {
  title: string;
  onTitleChange: (value: string) => void;
  priority: TaskPriority;
  onPriorityChange: (value: TaskPriority) => void;
  dueDate: Date | null;
  onDueDateChange: (value: Date | null) => void;
  adding: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function TaskComposer({
  title,
  onTitleChange,
  priority,
  onPriorityChange,
  dueDate,
  onDueDateChange,
  adding,
  onSubmit,
}: TaskComposerProps) {
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<MorphOrigin>();
  const [inlineDateOpen, setInlineDateOpen] = useState(false);
  const [composerDateOpen, setComposerDateOpen] = useState(false);
  const { containerRef: priorityTrackRef, pill: priorityPill } =
    useSlidingPill(`${priority}:${open ? "open" : "closed"}`);

  const formRef = useRef<HTMLFormElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);

  const openComposer = () => {
    setOrigin(morphOriginFromElement(formRef.current, 544));
    setInlineDateOpen(false);
    setOpen(true);
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setComposerDateOpen(false);
  };

  const handleComposerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || adding) return;
    onSubmit(event);
    setOpen(false);
  };

  return (
    <>
      <form
        ref={formRef}
        onSubmit={onSubmit}
        className="mt-6 rounded-panel bg-[color:var(--surface-2)] p-2 ring-1 ring-inset ring-[color:var(--line)]"
      >
        <div className="flex items-center gap-2">
          <Plus className="ml-2 size-4 shrink-0 text-ink-2" aria-hidden="true" />
          <input
            ref={inlineInputRef}
            value={title}
            readOnly
            onClick={openComposer}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openComposer();
              }
            }}
            placeholder="Add a task"
            aria-label="Add a task"
            aria-haspopup="dialog"
            maxLength={500}
            className="h-10 min-w-0 flex-1 cursor-pointer rounded-[8px] bg-transparent text-16 text-ink placeholder:text-ink-2 focus-visible:outline-none focus-visible:shadow-focus md:text-14"
          />
          <button
            type="submit"
            aria-label="Add task"
            disabled={!title.trim() || adding}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-white transition-[filter,opacity] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40"
          >
            {adding ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-1.5 px-2 pb-1">
          <Select
            value={priority}
            onValueChange={(value) => onPriorityChange(value as TaskPriority)}
          >
            <SelectTrigger
              className="h-8 w-auto gap-1.5 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface)] px-2.5 text-12 text-ink-2 shadow-none"
              aria-label="Priority"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Popover open={inlineDateOpen} onOpenChange={setInlineDateOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface)] px-2.5 text-12 text-ink-2 transition-colors duration-[var(--duration-ui)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
              >
                <CalendarIcon className="size-3.5" aria-hidden="true" />
                {dueDate ? format(dueDate, "d MMM") : "Due date"}
              </button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                value={dueDate}
                onSelect={(date) => {
                  onDueDateChange(date);
                  setInlineDateOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      </form>

      <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="dialog-overlay fixed inset-0 z-50" />

          <DialogPrimitive.Content
            data-morph-dialog
            style={morphStyle(origin)}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              composerInputRef.current?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              inlineInputRef.current?.focus();
            }}
            className="task-dialog-content fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-[28px] border border-[color:var(--line)] bg-[color:var(--card)] p-0 text-ink shadow-[0_-16px_48px_-24px_rgba(6,40,100,0.45)] focus-visible:outline-none md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(92vw,34rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[28px]"
          >
            <div className="sticky top-0 z-10 bg-[image:var(--dialog-header-gradient)] px-6 pb-5 pt-6 md:px-7">
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/40 md:hidden" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <DialogPrimitive.Title className="text-20 font-semibold text-white">
                    New task
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-1 text-12 text-white/80">
                    Capture it now, finish it later.
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close task composer"
                  className="-mr-2 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors duration-[var(--duration-ui)] hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,0.45)]"
                >
                  <X className="size-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>
            </div>

            <form onSubmit={handleComposerSubmit} className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-7 md:pb-7">
              <label
                htmlFor="task-composer-title"
                className="text-12 font-medium text-ink-2"
              >
                Task
              </label>
              <input
                id="task-composer-title"
                ref={composerInputRef}
                value={title}
                onChange={(event) => onTitleChange(event.target.value)}
                placeholder="What needs doing?"
                maxLength={500}
                className="mt-2 h-12 w-full rounded-card border border-[color:var(--line)] bg-[color:var(--surface-2)] px-4 text-20 font-medium text-ink transition-colors duration-[var(--duration-ui)] placeholder:text-ink-2 focus:border-[color:var(--accent)] focus:outline-none focus-visible:shadow-focus"
              />

              <div className="mt-5">
                <p className="text-12 font-medium text-ink-2">Priority</p>
                <div
                  ref={priorityTrackRef}
                  role="group"
                  aria-label="Task priority"
                  className="segment-track relative mt-2 flex items-center gap-1 rounded-pill p-1"
                >
                  <SlidingPill pill={priorityPill} />
                  {PRIORITIES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      data-active={priority === option.value}
                      aria-pressed={priority === option.value}
                      onClick={() => onPriorityChange(option.value)}
                      className={`relative z-10 inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-pill px-3 text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus ${cn(
                        priority === option.value
                          ? "text-white"
                          : "text-ink-2 hover:text-ink"
                      )}`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: option.color }}
                      />
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-12 font-medium text-ink-2">Due date</p>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    type="button"
                    aria-expanded={composerDateOpen}
                    onClick={() => setComposerDateOpen((value) => !value)}
                    className="inline-flex h-10 items-center gap-2 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface-2)] px-3.5 text-12 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <CalendarIcon className="size-4" aria-hidden="true" />
                    {dueDate ? format(dueDate, "d MMM yyyy") : "No due date"}
                  </button>
                  {dueDate ? (
                    <button
                      type="button"
                      onClick={() => onDueDateChange(null)}
                      className="text-12 font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>

                <div className="mt-3">
                  <AnimatedHeight>
                    {composerDateOpen ? (
                      <div className="rounded-panel border border-[color:var(--line)] bg-[color:var(--surface)] p-2">
                        <Calendar
                          value={dueDate}
                          onSelect={(date) => {
                            onDueDateChange(date);
                            setComposerDateOpen(false);
                          }}
                        />
                      </div>
                    ) : null}
                  </AnimatedHeight>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2">
                <span className="mr-auto hidden text-[11px] text-ink-2 sm:block">
                  Enter to add
                </span>
                <DialogPrimitive.Close asChild>
                  <button
                    type="button"
                    className="inline-flex h-11 items-center rounded-pill px-4 text-14 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--surface-2)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    Cancel
                  </button>
                </DialogPrimitive.Close>
                <button
                  type="submit"
                  disabled={!title.trim() || adding}
                  className="inline-flex h-11 items-center gap-2 rounded-[16px] bg-[color:var(--accent)] px-5 text-14 font-semibold text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-[color:var(--surface-3)] disabled:text-[color:var(--ink-3)] disabled:hover:scale-100 disabled:hover:brightness-100"
                >
                  {adding ? (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus className="size-4" aria-hidden="true" />
                  )}
                  Add task
                </button>
              </div>
            </form>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
