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

import { Button } from "@/components/ui/button";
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

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "rounded-pill px-2 py-0.5 text-mono capitalize",
        priority === "high" && "bg-danger/10 text-danger",
        priority === "medium" && "bg-warning/10 text-warning",
        priority === "low" && "bg-surface-2 text-text-3"
      )}
    >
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
    <section className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-title font-semibold text-text">Tasks</h2>
          <p className="mt-1 text-mono text-text-3">
            {openCount === 0
              ? "Nothing open"
              : `${openCount} open · ${counts.done} done`}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-pill bg-surface-2 p-1">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-mono transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                filter === item.value
                  ? "bg-surface text-text"
                  : "text-text-2 hover:text-text"
              )}
            >
              {item.label}
              <span className="tabular-nums opacity-60">{counts[item.value]}</span>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-panel border border-line bg-surface-2/60 p-3"
      >
        <div className="flex items-center gap-2">
          <Plus className="size-4 shrink-0 text-text-3" aria-hidden="true" />
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a task and press Enter"
            aria-label="Task title"
            maxLength={500}
            className="h-9 w-full bg-transparent text-body text-text placeholder:text-text-3 focus:outline-none"
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Select
            value={priority}
            onValueChange={(value) => setPriority(value as Priority)}
          >
            <SelectTrigger className="h-9 w-32" aria-label="Priority">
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
                className="inline-flex h-9 items-center gap-2 rounded-card border border-line bg-surface px-3 text-label text-text-2 transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <CalendarIcon className="size-4" aria-hidden="true" />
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

          <Button
            type="submit"
            size="sm"
            className="ml-auto"
            disabled={!title.trim() || adding}
          >
            {adding ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            Add task
          </Button>
        </div>
      </form>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-card border border-line px-3 py-3"
            >
              <Skeleton className="size-5" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleCount === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-panel border border-dashed border-line px-6 py-10 text-center">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-surface-2 text-text-3">
            <ListTodo className="size-5" aria-hidden="true" />
          </span>
          <p className="text-label font-medium text-text">
            {filter === "all"
              ? "No tasks yet"
              : `Nothing in ${filter === "done" ? "done" : filter}`}
          </p>
          <p className="text-mono text-text-3">
            Add one above, then tick it off during a session.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleGroups.map((group) =>
            group.items.length === 0 ? null : (
              <div key={group.key}>
                <div className="flex items-center justify-between px-1 pb-2">
                  <h3 className="text-mono uppercase tracking-[0.14em] text-text-3">
                    {group.label}
                  </h3>
                  <span className="text-mono tabular-nums text-text-3">
                    {group.items.length}
                  </span>
                </div>

                <ul className="flex flex-col gap-2">
                  {group.items.map((todo) => {
                    const due = todo.dueDate ? new Date(todo.dueDate) : null;
                    const overdue =
                      due && !todo.completed && isBefore(due, startOfDay(new Date()));

                    return (
                      <li
                        key={todo.id}
                        className="group flex items-start gap-3 rounded-card border border-line bg-surface px-3 py-2.5 transition-colors hover:bg-surface-2/50"
                      >
                        <Checkbox
                          checked={todo.completed}
                          onCheckedChange={() => toggleTodo(todo)}
                          aria-label={
                            todo.completed
                              ? `Mark ${todo.title} as open`
                              : `Complete ${todo.title}`
                          }
                          className="mt-0.5"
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
                              className="h-8 w-full rounded-card border border-line bg-surface px-2 text-label text-text focus-visible:outline-none focus-visible:shadow-focus"
                            />
                          ) : (
                            <p
                              className={cn(
                                "truncate text-label",
                                todo.completed
                                  ? "text-text-3 line-through"
                                  : "text-text"
                              )}
                            >
                              {todo.title}
                            </p>
                          )}

                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <PriorityBadge priority={todo.priority} />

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
                                    "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-mono transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus",
                                    overdue
                                      ? "bg-danger/10 text-danger"
                                      : "text-text-3"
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
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-card text-text-3 opacity-0 transition-[opacity,background-color,color] duration-[var(--duration-ui)] hover:bg-surface-2 hover:text-text focus-visible:opacity-100 focus-visible:outline-none focus-visible:shadow-focus group-hover:opacity-100"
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
