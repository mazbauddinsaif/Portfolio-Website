'use client';
import { useEffect, useState } from 'react';
import { jumpTo, useActiveSection } from './useActiveSection';

/* Progress ticks on the right edge: one per section on the page, the current
   one long and in the accent. Hover shows the section name. */
const LABELS = {
  hero: 'Intro',
  about: 'About',
  projects: 'Work',
  experience: 'Experience',
  education: 'Education',
  achievements: 'Achievements',
  certificates: 'Certificates',
  blog: 'Writing',
  faq: 'FAQ',
  contact: 'Contact',
};

export default function Rail() {
  const active = useActiveSection();
  const [ids, setIds] = useState([]);

  // Which sections exist depends on the data (and the opened gallery), so the
  // list is read from the page and kept current as it changes.
  useEffect(() => {
    const read = () =>
      setIds([...document.querySelectorAll('main section[id]')].map((s) => s.id).filter((id) => LABELS[id]));
    read();
    const mo = new MutationObserver(read);
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true });
    return () => mo.disconnect();
  }, []);

  if (!ids.length) return null;
  return (
    <nav className="o-rail print-hide" aria-label="Page progress">
      {ids.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(e) => jumpTo(e, id)}
          className={active === id ? 'is-on' : undefined}
          aria-label={LABELS[id]}
          aria-current={active === id ? 'true' : undefined}
        >
          <span>{LABELS[id]}</span>
        </a>
      ))}
    </nav>
  );
}
