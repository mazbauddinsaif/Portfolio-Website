'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiMenu, FiX } from 'react-icons/fi';
import ThemeToggle from './ThemeToggle';
import DhakaClock from './ui/DhakaClock';
import OrraButton from './ui/OrraButton';
import { jumpTo, useActiveSection } from './ui/useActiveSection';

/* Absolute hrefs so the nav also works from /play and /blog/[slug]. Sections
   without their own link light up the nearest one (Education under
   Experience, FAQ under Writing). */
const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'blog', label: 'Writing' },
  { id: 'contact', label: 'Contact' },
];
const PARENT = { education: 'experience', certificates: 'achievements', faq: 'blog' };

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join('')
    .toUpperCase();
}

export default function Nav({ name = 'Portfolio' }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const on = PARENT[active] || active;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (e, id) => {
    jumpTo(e, id);
    setOpen(false);
  };

  return (
    <>
      <header className={`o-nav print-hide${scrolled ? ' is-scrolled' : ''}`}>
        <Link href="/" className="o-brand" aria-label="Back to top" onClick={(e) => go(e, 'top')}>
          {initials(name)}
        </Link>
        <nav className="o-links" aria-label="Sections">
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              onClick={(e) => go(e, l.id)}
              className={on === l.id ? 'is-on' : undefined}
              aria-current={on === l.id ? 'true' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="o-nav-r">
          <DhakaClock />
          <ThemeToggle className="o-icon-btn" />
          <button
            type="button"
            className="o-icon-btn o-menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <FiX /> : <FiMenu />}
          </button>
          <OrraButton
            href="/#contact"
            className="o-nav-cta"
            onClick={(e) => go(e, 'contact')}
            data-track-click="nav_lets_talk"
          >
            Get in touch
          </OrraButton>
        </div>
      </header>
      <div className={`o-sheet print-hide${open ? ' is-open' : ''}`} aria-hidden={!open}>
        {LINKS.map((l, i) => (
          <Link
            key={l.id}
            href={`/#${l.id}`}
            onClick={(e) => go(e, l.id)}
            tabIndex={open ? 0 : -1}
            className={on === l.id ? 'is-on' : undefined}
          >
            {l.label} <span className="o-muted o-mono">{String(i + 1).padStart(2, '0')}</span>
          </Link>
        ))}
        <Link href="/play" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
          Play chess with me <span className="o-muted o-mono">↗</span>
        </Link>
      </div>
    </>
  );
}
