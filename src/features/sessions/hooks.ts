import { useEffect, useState, useSyncExternalStore } from "react";
import { newId } from "@/lib/format";

interface PresenceMessage {
  type: "hello" | "here" | "bye";
  sessionId: string;
  tabId: string;
}

/** True while the same session is open in another tab of this browser. */
export function useOpenInOtherTab(sessionId: string): boolean {
  const [others, setOthers] = useState(0);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const tabId = newId();
    const channel = new BroadcastChannel("magenta-demo-presence");
    const peers = new Set<string>();
    const say = (type: PresenceMessage["type"]) =>
      channel.postMessage({ type, sessionId, tabId } satisfies PresenceMessage);

    channel.onmessage = (event: MessageEvent<PresenceMessage>) => {
      const message = event.data;
      if (message.sessionId !== sessionId || message.tabId === tabId) return;
      if (message.type === "bye") {
        peers.delete(message.tabId);
      } else {
        peers.add(message.tabId);
        if (message.type === "hello") say("here");
      }
      setOthers(peers.size);
    };

    say("hello");
    const leave = () => say("bye");
    window.addEventListener("pagehide", leave);
    return () => {
      leave();
      window.removeEventListener("pagehide", leave);
      channel.close();
      setOthers(0);
    };
  }, [sessionId]);

  return others > 0;
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

const WIDE_QUERY = "(min-width: 1280px)";

function subscribeWide(callback: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** True when the three-zone layout fits (the context panel sits beside the conversation). */
export function useIsWide(): boolean {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true,
  );
}
