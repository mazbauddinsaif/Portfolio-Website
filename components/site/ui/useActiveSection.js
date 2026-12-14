'use client';
import { useEffect, useState } from 'react';

/* The id of the home-page section whose top has passed 45% of the viewport.
   Shared by the nav (which link is filled) and the progress rail (which tick
   is long). Returns null off the home page, where there are no sections. */
export function useActiveSection() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const secs = document.querySelectorAll('main section[id]');
      let id = null;
      secs.forEach((s) => {
        if (s.getBoundingClientRect().top < window.innerHeight * 0.45) id = s.id;
      });
      setActive(id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return active;
}

/* Same-page anchor jump without a reload; off the home page the link just
   navigates to /#id as normal. */
export function jumpTo(e, id) {
  if (window.location.pathname !== '/') return;
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
  window.history.pushState(null, '', id === 'top' ? '/' : `/#${id}`);
}
