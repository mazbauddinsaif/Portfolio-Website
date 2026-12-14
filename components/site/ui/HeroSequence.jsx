'use client';
import { useImperativeHandle, useRef } from 'react';

/* A scroll-scrubbed portrait. Takes any number of frame URLs (4 cut-outs today,
   a longer turn-around sequence later) and crossfades between neighbours as
   the caller feeds it progress from 0 to 1. Styles are written straight to the
   images so a scroll frame never re-renders React. */
export default function HeroSequence({ frames, alt, ref, className = '' }) {
  const imgs = useRef([]);

  useImperativeHandle(
    ref,
    () => ({
      render(p) {
        const f = Math.min(1, Math.max(0, p)) * (frames.length - 1);
        imgs.current.forEach((img, k) => {
          // Hold each frame, then blend only through the middle 40% of the
          // step, so a resting scroll never shows two faces at once.
          const o = Math.min(1, Math.max(0, 0.5 + (0.5 - Math.abs(f - k)) * 2.5));
          if (img) img.style.opacity = o.toFixed(3);
        });
      },
    }),
    [frames.length]
  );

  return (
    <div className={className}>
      {frames.map((src, k) => (
        // Plain <img>: the frames are small local WebPs that must all be in the
        // DOM at once for the crossfade, which next/image's lazy loading fights.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={(el) => {
            imgs.current[k] = el;
          }}
          src={src}
          alt={k === 0 ? alt : ''}
          aria-hidden={k === 0 ? undefined : true}
          fetchPriority={k === 0 ? 'high' : 'low'}
          decoding="async"
          style={{ opacity: k === 0 ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
