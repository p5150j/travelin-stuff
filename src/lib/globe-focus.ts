"use client";

import { useSyncExternalStore } from "react";

/**
 * Which city the /cities globe is looking at, shared between the globe and the
 * Stops list under it ("Show on the globe"). null = the whole route.
 */
let focus: string | null = null;
const listeners = new Set<() => void>();

export function setGlobeFocus(city: string | null) {
  if (city === focus) return;
  focus = city;
  listeners.forEach((l) => l());
}

export function useGlobeFocus() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => focus,
    () => null,
  );
}
