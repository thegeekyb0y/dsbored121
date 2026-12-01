"use client";

import PusherClient from "pusher-js";

let client: PusherClient | null = null;

/**
 * One Pusher connection per browser tab, reused across rooms and SPA
 * navigation. Creating a client per mount meant a fresh WebSocket and a fresh
 * auth round-trip on every room visit, and events could be missed while the
 * new socket connected.
 */
export function getPusherClient(): PusherClient {
  if (client) return client;

  client = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    channelAuthorization: {
      transport: "ajax",
      endpoint: "/api/pusher/auth",
      customHandler: (params, callback) => {
        fetch("/api/pusher/auth", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            socket_id: params.socketId,
            channel_name: params.channelName,
          }).toString(),
        })
          .then((response) =>
            response.ok
              ? response.json()
              : Promise.reject(new Error(`auth failed (${response.status})`))
          )
          .then((data) => callback(null, data))
          .catch((error) => callback(error as Error, null));
      },
    },
  });

  return client;
}
