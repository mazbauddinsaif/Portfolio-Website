'use client';
import { useSyncExternalStore } from 'react';

/* Live Dhaka time, 12-hour with AM or PM. Empty on the server and during
   hydration (the static HTML cannot know the visitor's moment), then ticks. */
const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Dhaka',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

function subscribe(cb) {
  const t = setInterval(cb, 15000);
  return () => clearInterval(t);
}

export default function DhakaClock() {
  const now = useSyncExternalStore(subscribe, () => fmt.format(new Date()), () => '');
  return (
    <span className="o-clock o-mono" title="My local time in Dhaka">
      <b>{now || '--:-- --'}</b>
      <span className="o-clock-txt"> · Dhaka</span>
    </span>
  );
}
