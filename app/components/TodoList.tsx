"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  isBefore,
  isToday,
  isTomorrow,
  format,
  startOfDay,
} from "date-fns";
import {
  Calendar as CalendarIcon,
  LoaderCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash,
  ListTodo,
} from "kubai-icons-react/line";
import { toast } from "sonner";

import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Priority = "low" | "medium" | "high";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
}

type Filter = "all" | "today" | "upcoming" | "done";

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
  { value: "done", label: "Done" },
];

function normalisePriority(value: unknown): Priority {
  const normalised = String(value ?? "medium").toLowerCase();
  return normalised === "high" || normalised === "low" ? normalised : "medium";
}

function normaliseTodo(todo: {
  id: string;
  title: string;
  completed: boolean;
  priority?: unknown;
  dueDate?: string | null;
}): Todo {
  return {
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    priority: normalisePriority(todo.priority),
    dueDate: todo.dueDate ?? null,
  };
}

function formatDue(date: Date) {
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, "d MMM");
}

const PRIORITY_COLOR: Record<Priority, string> = {
  high: "#e03131",
  medium: "#f08c00",
  low: "#2f9e44",
};

// Excalidraw-style pastels: the whole row takes the priority colour, mixed
// with the card so it still reads correctly in dark mode.
const PRIORITY_TINT: Record<Priority, { background: string; border: string }> = {
  high: {
    background: "var(--priority-high)",
    border: "#e03131",
  },
  medium: {
    background: "var(--priority-medium)",
    border: "#f08c00",
  },
  low: {
    background: "var(--priority-low)",
    border: "#2f9e44",
  },
};

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 capitalize">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: PRIORITY_COLOR[priority] }}
      />
      {priority}
    </span>
  );
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [adding, setAdding] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [duePopoverId, setDuePopoverId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const cancelledEdit = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/todos");
        const data = await response.json();
        if (!cancelled) {
          setTodos((data.todos ?? []).map(normaliseTodo));
        }
      } catch {
        if (!cancelled) toast.error("Could not load your tasks.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    const todayStart = startOfDay(new Date());

    const overdueTodos: Todo[] = [];
    const todayTodos: Todo[] = [];
    const upcomingTodos: Todo[] = [];
    const doneTodos: Todo[] = [];

    for (const todo of todos) {
      if (todo.completed) {
        doneTodos.push(todo);
        continue;
      }
      if (!todo.dueDate) {
        upcomingTodos.push(todo);
        continue;
      }
      const due = new Date(todo.dueDate);
      if (isBefore(due, todayStart)) overdueTodos.push(todo);
      else if (isToday(due)) todayTodos.push(todo);
      else upcomingTodos.push(todo);
    }

    const sort = (items: Todo[]) =>
      [...items].sort((a, b) => {
        const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        if (aDue !== bDue) return aDue - bDue;
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      });

    return {
      overdue: sort(overdueTodos),
      today: sort(todayTodos),
      upcoming: sort(upcomingTodos),
      done: sort(doneTodos),
    };
  }, [todos]);

  const counts = {
    all: todos.length,
    today: groups.overdue.length + groups.today.length,
    upcoming: groups.upcoming.length,
    done: groups.done.length,
  };

  const visibleGroups = useMemo(() => {
    if (filter === "done") {
      return [{ key: "done", label: "Done", items: groups.done }];
    }
    if (filter === "today") {
      return [
        { key: "overdue", label: "Overdue", items: groups.overdue },
        { key: "today", label: "Today", items: groups.today },
      ];
    }
    if (filter === "upcoming") {
      return [{ key: "upcoming", label: "Upcoming", items: groups.upcoming }];
    }
    return [
      { key: "overdue", label: "Overdue", items: groups.overdue },
      { key: "today", label: "Today", items: groups.today },
      { key: "upcoming", label: "Upcoming", items: groups.upcoming },
      { key: "done", label: "Done", items: groups.done },
    ];
  }, [filter, groups]);

  const visibleCount = visibleGroups.reduce(
    (total, group) => total + group.items.length,
    0
  );

  const openCount = todos.filter((todo) => !todo.completed).length;

  const handleAdd = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || adding) return;

    setAdding(true);
    const tempId = `temp-${Date.now()}`;
    const payload = {
      title: trimmed,
      priority,
      dueDate: dueDate ? dueDate.toISOString() : null,
    };
    const optimistic: Todo = {
      id: tempId,
      title: trimmed,
      completed: false,
      priority,
      dueDate: payload.dueDate,
    };

    setTodos((current) => [optimistic, ...current]);
    setTitle("");
    setDueDate(null);

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to add task");
      const data = await response.json();
      setTodos((current) =>
        current.map((todo) =>
          todo.id === tempId ? normaliseTodo(data.todo) : todo
        )
      );
    } catch {
      setTodos((current) => current.filter((todo) => todo.id !== tempId));
      toast.error("Could not add the task.");
    } finally {
      setAdding(false);
    }
  };

  const toggleTodo = async (todo: Todo) => {
    const next = !todo.completed;
    setTodos((current) =>
      current.map((item) =>
        item.id === todo.id ? { ...item, completed: next } : item
      )
    );

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: next }),
      });
      if (!response.ok) throw new Error("Failed to update task");
    } catch {
      setTodos((current) =>
        current.map((item) =>
          item.id === todo.id ? { ...item, completed: !next } : item
        )
      );
      toast.error("Could not update the task.");
    }
  };

  const updateTitle = async (todo: Todo, value: string) => {
    const trimmed = value.trim();
    setEditingId(null);
    if (!trimmed || trimmed === todo.title) return;

    const previous = todo.title;
    setTodos((current) =>
      current.map((item) =>
        item.id === todo.id ? { ...item, title: trimmed } : item
      )
    );

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (!response.ok) throw new Error("Failed to rename task");
    } catch {
      setTodos((current) =>
        current.map((item) =>
          item.id === todo.id ? { ...item, title: previous } : item
        )
      );
      toast.error("Could not rename the task.");
    }
  };

  const updateDueDate = async (todo: Todo, date: Date | null) => {
    setDuePopoverId(null);
    const next = date ? date.toISOString() : null;
    const previous = todo.dueDate;
    setTodos((current) =>
      current.map((item) =>
        item.id === todo.id ? { ...item, dueDate: next } : item
      )
    );

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dueDate: next }),
      });
      if (!response.ok) throw new Error("Failed to reschedule task");
    } catch {
      setTodos((current) =>
        current.map((item) =>
          item.id === todo.id ? { ...item, dueDate: previous } : item
        )
      );
      toast.error("Could not change the due date.");
    }
  };

  const removeTodo = async (todo: Todo) => {
    const previous = todos;
    setTodos((current) => current.filter((item) => item.id !== todo.id));

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete task");

      toast("Task deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              const response = await fetch("/api/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: todo.title,
                  priority: todo.priority,
                  dueDate: todo.dueDate,
                }),
              });
              if (!response.ok) throw new Error("Failed to restore task");
              const data = await response.json();
              setTodos((current) => [normaliseTodo(data.todo), ...current]);
            } catch {
              toast.error("Could not restore the task.");
            }
          },
        },
      });
    } catch {
      setTodos(previous);
      toast.error("Could not delete the task.");
    }
  };

  return (
    <section
      aria-label="Tasks"
      className="card-surface rounded-[28px] border border-[color:var(--line)] bg-card p-6 text-ink shadow-card sm:p-8 dark:shadow-none"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-12 font-medium uppercase tracking-[0.14em] text-ink-2">Tasks</p>
          <p className="mt-2 text-16 text-ink">
            {loading ? (
              <span
                aria-hidden="true"
                className="inline-block h-4 w-28 animate-pulse rounded-card bg-[color:var(--skeleton)] align-middle motion-reduce:animate-none"
              />
            ) : (
              <>
                {openCount === 0 ? "Nothing open" : `${openCount} open`}
                <span className="text-ink-2">{" \u00b7 "}{counts.done} done</span>
              </>
            )}
          </p>
        </div>

        <div className="inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto sm:gap-1 rounded-pill bg-[color:var(--surface-2)] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1 rounded-pill px-1.5 text-[11px] transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus sm:px-2.5 sm:text-12",
                filter === item.value
                  ? "segment-active font-medium"
                  : "text-[color:var(--ink-2)] hover:text-[color:var(--ink)]"
              )}
            >
              {item.label}
              {loading ? (
                <span
                  aria-hidden="true"
                  className="hidden h-2.5 w-3 animate-pulse rounded-pill bg-[color:var(--skeleton)] motion-reduce:animate-none sm:inline-block"
                />
              ) : (
                <span className="hidden tabular-nums opacity-80 sm:inline">
                  {counts[item.value]}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      <form onSubmit={handleAdd} className="mt-6 rounded-panel bg-[color:var(--surface-2)] p-2 ring-1 ring-inset ring-[color:var(--line)]">
        <div className="flex items-center gap-2">
          <Plus className="ml-2 size-4 shrink-0 text-ink-2" aria-hidden="true" />
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a task"
            aria-label="Task title"
            maxLength={500}
            className="h-10 min-w-0 flex-1 bg-transparent text-16 text-ink placeholder:text-ink-2 md:text-14 focus:outline-none"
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
            onValueChange={(value) => setPriority(value as Priority)}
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

          <Popover open={dateOpen} onOpenChange={setDateOpen}>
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
                  setDueDate(date);
                  setDateOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      </form>

      {loading ? (
        <div className="mt-6 flex flex-col gap-2">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-[12px] bg-[color:var(--surface-2)] px-3 py-2.5"
            >
              <Skeleton className="size-5 rounded-[7px]" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-2.5 w-28" />
              </div>
              <Skeleton className="hidden h-5 w-14 rounded-pill sm:block" />
            </div>
          ))}
        </div>
      ) : visibleCount === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-panel bg-[color:var(--surface-2)] px-6 py-10 text-center">
          <ListTodo className="size-5 text-ink-3" aria-hidden="true" />
          <p className="text-14 font-medium text-ink">
            {filter === "all"
              ? "No tasks yet"
              : `Nothing in ${filter === "done" ? "done" : filter}`}
          </p>
          <p className="text-12 text-ink-2">
            Add one above, then tick it off during a session.
          </p>
        </div>
      ) : (
        <div className="mt-2 flex flex-col">
          {visibleGroups.map((group) =>
            group.items.length === 0 ? null : (
              <div key={group.key}>
                <div className="mt-4 flex items-center justify-between">
                  <h3 className="text-12 font-medium uppercase tracking-[0.14em] text-ink-2">
                    {group.label}
                  </h3>
                  <span className="text-12 font-medium tabular-nums text-ink-2">
                    {group.items.length}
                  </span>
                </div>

                <ul className="mt-2 flex flex-col gap-2">
                  {group.items.map((todo) => {
                    const due = todo.dueDate ? new Date(todo.dueDate) : null;
                    const overdue =
                      due && !todo.completed && isBefore(due, startOfDay(new Date()));

                    return (
                      <li
                        key={todo.id}
                        className="task-row group flex items-start gap-3 rounded-[12px] border-l-[3px] px-3 py-2.5 transition-[filter] duration-[var(--duration-ui)] hover:brightness-[0.97]"
                        style={
                          todo.completed
                            ? {
                                backgroundColor: "var(--card)",
                                borderLeftColor: "var(--hairline)",
                              }
                            : {
                                backgroundColor:
                                  PRIORITY_TINT[todo.priority].background,
                                borderLeftColor: PRIORITY_TINT[todo.priority].border,
                              }
                        }
                      >
                        <Checkbox
                          checked={todo.completed}
                          onCheckedChange={() => toggleTodo(todo)}
                          aria-label={
                            todo.completed
                              ? `Mark ${todo.title} as open`
                              : `Complete ${todo.title}`
                          }
                          className="mt-0.5 border-[color:var(--ink-3)] data-[state=checked]:border-[color:var(--accent)] data-[state=checked]:bg-[color:var(--accent)]"
                        />

                        <div className="min-w-0 flex-1">
                          {editingId === todo.id ? (
                            <input
                              autoFocus
                              value={editTitle}
                              onChange={(event) => setEditTitle(event.target.value)}
                              onBlur={() => {
                                if (cancelledEdit.current) {
                                  cancelledEdit.current = false;
                                  return;
                                }
                                void updateTitle(todo, editTitle);
                              }}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  event.currentTarget.blur();
                                }
                                if (event.key === "Escape") {
                                  cancelledEdit.current = true;
                                  setEditingId(null);
                                }
                              }}
                              aria-label="Task title"
                              maxLength={500}
                              className="h-8 w-full rounded-[10px] border border-[color:var(--line)] bg-[color:var(--surface)] px-2 text-16 text-ink focus-visible:outline-none md:text-14 focus-visible:shadow-focus"
                            />
                          ) : (
                            <p
                              className={cn(
                                "truncate text-14",
                                todo.completed
                                  ? "text-ink-2 line-through"
                                  : "text-ink"
                              )}
                            >
                              {todo.title}
                            </p>
                          )}

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-12 text-ink-2">
                            <PriorityBadge priority={todo.priority} />
                            <span aria-hidden="true" className="opacity-50">
                              ·
                            </span>

                            <Popover
                              open={duePopoverId === todo.id}
                              onOpenChange={(open) =>
                                setDuePopoverId(open ? todo.id : null)
                              }
                            >
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-pill transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                                    overdue
                                      ? "text-[color:var(--danger)]"
                                      : "hover:text-ink"
                                  )}
                                >
                                  <CalendarIcon
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  {due
                                    ? overdue
                                      ? `Overdue · ${formatDue(due)}`
                                      : formatDue(due)
                                    : "Add date"}
                                </button>
                              </PopoverTrigger>
                              <PopoverContent>
                                <Calendar
                                  value={due}
                                  onSelect={(date) => updateDueDate(todo, date)}
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              aria-label={`Actions for ${todo.title}`}
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-2 transition-[opacity,background-color,color] duration-[var(--duration-ui)] hover:bg-[color:var(--surface-2)] hover:text-ink focus-visible:opacity-100 focus-visible:outline-none focus-visible:shadow-focus md:opacity-0 md:group-hover:opacity-100"
                            >
                              <MoreHorizontal
                                className="size-4"
                                aria-hidden="true"
                              />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={() => {
                                setEditTitle(todo.title);
                                setEditingId(todo.id);
                              }}
                            >
                              <Pencil className="size-4" aria-hidden="true" />
                              Edit title
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-[color:var(--danger)] data-[highlighted]:text-[color:var(--danger)]"
                              onSelect={() => removeTodo(todo)}
                            >
                              <Trash className="size-4" aria-hidden="true" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}
