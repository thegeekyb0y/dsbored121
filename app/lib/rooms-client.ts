import { invalidateCache } from "@/lib/client-cache";

export type JoinRoomResult =
  | { ok: true; roomCode: string }
  | { ok: false; error: string };

/**
 * Joins a room and invalidates the cached list. Shared by the dialog and the
 * empty-state inline code form so both report the same errors.
 */
export async function joinRoom(code: string): Promise<JoinRoomResult> {
  try {
    const response = await fetch("/api/rooms/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode: code.trim().toUpperCase() }),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        ok: false,
        error:
          typeof data.error === "string"
            ? data.error
            : "Could not join that room.",
      };
    }

    invalidateCache("rooms");
    return {
      ok: true,
      roomCode: typeof data.roomCode === "string" ? data.roomCode : code,
    };
  } catch {
    return { ok: false, error: "Could not join that room." };
  }
}
