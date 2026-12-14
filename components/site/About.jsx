'use client';
import { useEffect, useRef } from 'react';
import { decodeEntities } from './ui/text';

const DEFAULT_ROLES = ['Instructor', 'Software Developer', 'Competitive Programmer', 'Blogger'];

/* The statement reads first in faint ink, then lights word by word as it
   scrolls through the viewport, so the eye follows one line at a time. */
const LEAD = 'I write efficient, optimised and scalable software, and I teach the';
const ACCENT = 'maths and physics behind it.';

function paragraphsOf(about) {
  return (about?.paragraphs || [])
    .flatMap((p) => String(p).split(/<\/p>\s*<p>|<p>|<\/p>/))
    .map((p) => decodeEntities(p.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()))
    .filter(Boolean);
}

export default function About({ about }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = [...el.querySelectorAll('.o-w')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const k = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const lit = reduce ? words.length : Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (!about) return null;
  const roles = about.roles?.length ? about.roles : DEFAULT_ROLES;
  // Study, problem solving and current focus. The certificate-count paragraph
  // is left out because the Achievements counters show the live number.
  const paras = paragraphsOf(about).filter((p) => !/certification/i.test(p)).slice(0, 3);
  const words = (s, serif) =>
    s.split(' ').map((w, i) => (
      <span key={`${serif}-${i}`}>
        <span className="o-w">{w}</span>{' '}
      </span>
    ));

  return (
    <section id="about" className="o-sec">
      <div className="o-wrap">
        <p className="o-statement" ref={ref}>
          {words(LEAD, 0)}
          <span className="o-serif">{words(ACCENT, 1)}</span>
        </p>
        <div className="o-about-grid">
          <div className="o-roles">
            {roles.map((r) => (
              <span key={r}>{decodeEntities(r)}</span>
            ))}
          </div>
          <div>
            {paras.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
