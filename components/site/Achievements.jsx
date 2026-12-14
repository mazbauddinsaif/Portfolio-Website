'use client';
import { useEffect, useRef, useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import CertGallery from './CertGallery';
import { decodeEntities } from './ui/text';

/* Four big counters, six highlights, and the full gallery behind "See all".
   Every number is read from the backend text; a counter whose number is not
   found is left out rather than guessed. */

const plain = (html) => decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

function counters({ certs, about, experience }) {
  const aboutText = plain((about?.paragraphs || []).join(' '));
  const workText = plain(
    (experience || []).flatMap((o) => (o.roles || []).map((r) => r.description)).join(' ')
  );
  const out = [];
  if (certs) out.push({ to: certs, label: 'certificates and awards, from district to national level' });
  const students = workText.match(/(\d[\d,]*)\s*\+?\s*students/i);
  if (students) {
    const org = (experience || []).find((o) => /students/i.test(plain((o.roles || []).map((r) => r.description).join(' '))));
    out.push({
      to: Number(students[1].replace(/,/g, '')),
      suffix: '+',
      label: `students taught${org ? ` at ${decodeEntities(org.organization).trim()}` : ''}`,
    });
  }
  const rank = aboutText.match(/ranked\s+(\d+)(st|nd|rd|th)\s+in\s+the\s+([^,.]+)/i);
  if (rank) out.push({ to: Number(rank[1]), suffix: rank[2], label: `place in the ${rank[3].trim()}` });
  const scholarship = aboutText.match(/(\d+)%\s*([a-z-]+\s+)?scholarship/i);
  if (scholarship) out.push({ to: Number(scholarship[1]), suffix: '%', label: 'merit scholarship on tuition' });
  return out;
}

function Counter({ to, suffix, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        el.textContent = '0';
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <div className="o-counter">
      <div className="o-big o-display">
        <span ref={ref}>{to}</span>
        {suffix && <small>{suffix}</small>}
      </div>
      <p>{label}</p>
    </div>
  );
}

export default function Achievements({ achievements: raw, about, experience }) {
  const [all, setAll] = useState(false);
  const cats = (raw || [])
    .filter((c) => !c.hidden)
    .map((c) => ({ ...c, certs: (c.certs || []).filter((k) => !k.hidden) }))
    .filter((c) => c.certs.length);
  if (!cats.length) return null;

  const total = cats.reduce((s, c) => s + c.certs.length, 0);
  const stats = counters({ certs: total, about, experience });
  // The headline certificate of each of the first six categories.
  const highlights = cats.slice(0, 6).map((c) => c.certs[0]);

  return (
    <>
      <section id="achievements" className="o-sec print-hide">
        <div className="o-wrap">
          <div className="o-head">
            <h2 className="o-title o-display">
              By the <span className="o-serif">numbers.</span>
            </h2>
            <button
              type="button"
              className="o-btn o-ghost"
              aria-expanded={all}
              aria-controls="certificates"
              onClick={() => setAll(!all)}
              data-track-click="achievements_see_all"
            >
              {all ? 'Hide certificates' : `See all ${total} certificates`}
              <span className="o-dot" aria-hidden="true">
                <FiArrowRight />
              </span>
            </button>
          </div>
          <div className="o-counters">
            {stats.map((s) => (
              <Counter key={s.label} {...s} />
            ))}
          </div>
          <div className="o-highlights">
            {highlights.map((c, i) => (
              <div key={i}>
                {decodeEntities(c.cardTitle || c.title)}
                <span className="o-mono">{c.year}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {all && <CertGallery achievements={raw} />}
    </>
  );
}
