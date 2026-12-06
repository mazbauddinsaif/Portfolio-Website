'use client';
import { useMemo, useSyncExternalStore } from 'react';

/* Month-start timestamps, so the snapshot is stable between renders. During the
   server render and hydration React uses the server snapshot (the build date,
   inlined as BUILD_STAMP by next.config.js), so the HTML matches; right after
   hydration it switches to the real current date. */
const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1).getTime();
const noop = () => () => {};
const clientSnapshot = () => monthStart(new Date());
const serverSnapshot = () => monthStart(new Date(Number(process.env.BUILD_STAMP) || 0));

export function useNow() {
  const ms = useSyncExternalStore(noop, clientSnapshot, serverSnapshot);
  return useMemo(() => new Date(ms), [ms]);
}

export function CurrentYear() {
  return useNow().getFullYear();
}
