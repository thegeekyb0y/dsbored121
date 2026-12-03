"use client";

import { useRef } from "react";

import { CODE_LENGTH, extractCode } from "@/app/lib/room-code-client";
import { cn } from "@/lib/utils";

interface RoomCodeBoxesProps {
  code: string;
  onCodeChange: (next: string) => void;
  shake?: number;
  invalid?: boolean;
  className?: string;
}

/**
 * One-character inputs for a room code. Used by the create/join dialog and the
 * empty rooms hero. Handles typing, backspace, arrows, focus and paste as one
 * code string.
 */
export function RoomCodeBoxes({
  code,
  onCodeChange,
  shake = 0,
  invalid = false,
  className,
}: RoomCodeBoxesProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const focusAt = (index: number) => {
    const element =
      refs.current[Math.max(0, Math.min(CODE_LENGTH - 1, index))];
    element?.focus();
    element?.select();
  };

  const handleChange = (index: number, raw: string) => {
    const char = raw
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(-1)
      .toUpperCase();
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
        onCodeChange(
          code.slice(0, Math.max(0, index - 1)) + code.slice(index)
        );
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
        shake > 0 && "room-shake",
        className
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
            "h-12 min-w-0 flex-1 rounded-[12px] border bg-[color:var(--surface-2)] text-center font-mono text-20 font-semibold uppercase text-[color:var(--ink)] outline-none transition-colors duration-[var(--duration-ui)] focus:border-[color:var(--accent)] focus-visible:shadow-focus",
            invalid
              ? "border-[color:var(--danger)]"
              : "border-[color:var(--line)]"
          )}
        />
      ))}
    </div>
  );
}
