"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

/** Window origin on the client, "" during SSR — avoids setState-in-effect. */
export function useOrigin(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => "",
  );
}
