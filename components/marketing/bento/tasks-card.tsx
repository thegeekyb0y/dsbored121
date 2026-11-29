"use client";

import { useState } from "react";
import { Check, Flame, Plus } from "lucide-react";

import { BentoCard } from "@/components/marketing/bento/bento-card";
import { cn } from "@/lib/utils";

type Task = { id: number; label: string; done: boolean };

const INITIAL: Task[] = [
  { id: 1, label: "Finish problem set 4", done: true },
  { id: 2, label: "Review integration rules", done: false },
  { id: 3, label: "Read chapter 7 notes", done: false },
];

export function TasksCard({ className }: { className?: string }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL);
  const [draft, setDraft] = useState("");

  const done = tasks.filter((task) => task.done).length;
  const pct = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);

  const toggle = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const add = () => {
    const label = draft.trim();
    if (!label) return;
    setTasks((current) => [...current, { id: Date.now(), label, done: false }]);
    setDraft("");
  };

  return (
    <BentoCard
      accent="var(--bento-teal)"
      label="03 — Tasks"
      title="A plan you can see"
      body="Tick tasks off during the session. The counter and bar update as you go."
      className={className}
    >
      <div className="flex items-center justify-between text-mono text-bento-ink-2">
        <span>
          <span className="font-mono font-semibold tabular-nums text-bento-ink">
            {done}
          </span>{" "}
          of {tasks.length} done
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4dd] px-2.5 py-1 text-[#8a5a00]">
          <Flame className="size-3" aria-hidden="true" /> 7 days
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dbeafe]">
        <span
          className="block h-full rounded-full bg-bento-teal transition-[width] duration-500 ease-[var(--ease-out)]"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="mt-3 flex flex-1 flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={task.done}
              onClick={() => toggle(task.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus",
                task.done
                  ? "border-[#cdedd9] bg-[#eafaf1]"
                  : "border-bento-line bg-white hover:bg-bento-tint"
              )}
            >
              <span
                className={cn(
                  "inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                  task.done
                    ? "border-transparent bg-bento-green text-white"
                    : "border-[#b8cbdd] bg-white text-transparent"
                )}
              >
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              <span
                className={cn(
                  "truncate text-label transition-colors duration-200",
                  task.done
                    ? "text-[#2f7a52] line-through"
                    : "text-bento-ink"
                )}
              >
                {task.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
        className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-[#c3d4e4] px-3 py-2 transition-colors duration-200 focus-within:border-bento-teal"
      >
        <Plus className="size-3.5 shrink-0 text-bento-ink-2" aria-hidden="true" />
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a task and press Enter"
          aria-label="Add a task"
          className="w-full bg-transparent text-label text-bento-ink placeholder:text-bento-ink-2/80 focus:outline-none"
        />
      </form>
    </BentoCard>
  );
}
