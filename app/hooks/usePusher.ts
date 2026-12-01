"use client";

import type { Channel } from "pusher-js";
import { useEffect, useState } from "react";

import { getPusherClient } from "@/app/lib/pusher-client";

export function usePusher(channelName: string) {
  const [channel, setChannel] = useState<Channel | null>(null);
  const [connected, setConnected] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const pusher = getPusherClient();
    const ch = pusher.subscribe(channelName);

    const onStateChange = (states: { current: string }) => {
      setConnected(states.current === "connected");
    };
    const onSubscribed = () => setSubscribed(true);
    const onSubscriptionError = () => setSubscribed(false);

    pusher.connection.bind("state_change", onStateChange);
    ch.bind("pusher:subscription_succeeded", onSubscribed);
    ch.bind("pusher:subscription_error", onSubscriptionError);

    // Defer state updates so the effect body never sets state synchronously.
    const timer = setTimeout(() => {
      setChannel(ch);
      setConnected(pusher.connection.state === "connected");
      setSubscribed(ch.subscribed);
    }, 0);

    return () => {
      clearTimeout(timer);
      pusher.connection.unbind("state_change", onStateChange);
      ch.unbind("pusher:subscription_succeeded", onSubscribed);
      ch.unbind("pusher:subscription_error", onSubscriptionError);
      ch.unsubscribe();
      // The socket stays open for the next room.
    };
  }, [channelName]);

  return { channel, connected, subscribed };
}
