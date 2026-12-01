import { pusherServer } from "@/app/lib/pusher";

export type RoomEvent = {
  channel: string;
  name: string;
  data: Record<string, unknown>;
};

/**
 * Pushes one event to many room channels with Pusher's batch endpoint (up to
 * ten events per HTTP call) instead of one request per room. A Pusher outage
 * must never fail the study action that triggered the event.
 */
export async function triggerRoomEvents(events: RoomEvent[]): Promise<void> {
  if (events.length === 0) return;

  const batches: Promise<unknown>[] = [];
  for (let i = 0; i < events.length; i += 10) {
    batches.push(
      pusherServer.triggerBatch(events.slice(i, i + 10)).catch((error) => {
        console.error("Pusher batch trigger failed:", error);
      })
    );
  }

  await Promise.all(batches);
}
