"use client";

import { useState, useEffect } from "react";
import {
  Trash2,
  Plus,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
} from "lucide-react";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: "HIGH" | "MEDIUM" | "LOW";
  dueDate: string | null;
}

type Priority = "HIGH" | "MEDIUM" | "LOW";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/todos")
      .then((res) => res.json())
      .then((data) => {
        setTodos(data.todos || []);
        setLoading(false);
      });
  }, []);

  const handleAdd = async () => {
    if (!newTodo.trim()) return;

    const tempId = Date.now().toString();
    const optimisticTodo: Todo = {
      id: tempId,
      title: newTodo,
      completed: false,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    setTodos([optimisticTodo, ...todos]);
    setNewTodo("");
    setDueDate("");

    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: optimisticTodo.title,
          priority,
          dueDate,
        }),
      });

      if (res.ok) {
        const { todo } = await res.json();
        setTodos((prev) => prev.map((t) => (t.id === tempId ? todo : t)));
      }
    } catch {
      // Removed unused 'e'
      setTodos((prev) => prev.filter((t) => t.id !== tempId));
    }
  };

  const toggleComplete = async (id: string, currentStatus: boolean) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !currentStatus } : t))
    );

    await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !currentStatus }),
    });
  };

  const deleteTodo = async (id: string) => {
    const backup = [...todos];
    setTodos((prev) => prev.filter((t) => t.id !== id));

    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    if (!res.ok) setTodos(backup);
  };

  const getPriorityColor = (p: string) => {
    if (p === "HIGH") return "text-danger border-danger/40 bg-danger/10";
    if (p === "LOW")
      return "text-success border-success/40 bg-success/10";
    return "text-warning border-warning/40 bg-warning/10";
  };

  return (
    <div className="h-full flex flex-col bg-surface border border-line p-6 rounded-panel shadow-card overflow-hidden">
      <h3 className="text-title font-semibold text-text mb-4 flex items-center gap-2">
        <CheckCircle2 className="w-6 h-6 text-success" />
        Tasks
      </h3>

      {/* Input Area */}
      <div className="flex flex-col gap-3 mb-6 p-4 bg-surface-2 rounded-lg border border-line">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add a new task..."
          className="bg-transparent border-b border-line p-2 text-text focus-visible:shadow-focus outline-none placeholder:text-text-3"
        />

        <div className="flex gap-3 items-center">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="bg-surface-2 text-xs text-text px-3 py-1.5 rounded border border-line outline-none focus-visible:shadow-focus"
          >
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="bg-surface-2 text-xs text-text px-3 py-1.5 rounded border border-line outline-none focus-visible:shadow-focus"
          />

          <button
            onClick={handleAdd}
            className="ml-auto bg-accent-brand p-2 rounded-full text-white hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {loading ? (
          <p className="text-center text-text-3 py-4">Loading tasks...</p>
        ) : todos.length === 0 ? (
          <div className="text-center text-text-3 py-8 flex flex-col items-center">
            <CheckCircle2 className="w-12 h-12 mb-2 opacity-20" />
            <p>No tasks yet. Stay focused!</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              className={`group flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
                todo.completed
                  ? "bg-surface-2 border-transparent opacity-60"
                  : "bg-surface-2 border-line hover:border-line hover:bg-surface"
              }`}
            >
              <button
                onClick={() => toggleComplete(todo.id, todo.completed)}
                className="text-text-3 hover:text-success transition-colors"
              >
                {todo.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-success" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <p
                  className={`truncate ${
                    todo.completed ? "line-through text-text-3" : "text-text"
                  }`}
                >
                  {todo.title}
                </p>
                <div className="flex gap-2 mt-1 text-[10px] uppercase tracking-wider font-bold">
                  <span
                    className={`px-1.5 py-0.5 rounded border ${getPriorityColor(
                      todo.priority
                    )}`}
                  >
                    {todo.priority}
                  </span>
                  {todo.dueDate && (
                    <span className="flex items-center gap-1 text-text-3">
                      <CalendarIcon className="w-3 h-3" />
                      {new Date(todo.dueDate).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 text-text-3 hover:text-red-400 transition-opacity p-2"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
