'use client';
import { useEffect, useRef, useState } from 'react';
import { FiArrowDown } from 'react-icons/fi';
import HeroSequence from './ui/HeroSequence';
import OrraButton from './ui/OrraButton';
import { decodeEntities } from './ui/text';

/* Portrait frames, scrubbed by scroll: a six-step head turn, crossfaded
   between neighbours. Add or replace frames here; HeroSequence takes any count. */
const HERO_FRAMES = Array.from({ length: 6 }, (_, i) => `/hero/turn/f0${i + 1}.webp`);

const TILT = (-6 * Math.PI) / 180;
const TC = Math.cos(TILT);
const TS = Math.sin(TILT);

function firstSentence(html) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const m = plain.match(/^.*?[.!?](\s|$)/);
  return decodeEntities((m ? m[0] : plain).trim());
}

/* "Software Developer | Instructor" -> bold "Software developer" + serif "& instructor." */
function splitTitle(title) {
  const [lead, ...rest] = String(title || 'Software Developer').split('|').map((s) => s.trim()).filter(Boolean);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  return { lead: cap(lead), tail: rest.length ? `& ${rest.join(' & ').toLowerCase()}.` : '' };
}

export default function Hero({ sidebar, about, skillsMatrix }) {
  const cards = (skillsMatrix || []).filter((c) => c?.skills?.length);
  const N = cards.length;
  const { lead, tail } = splitTitle(sidebar?.title);
  const intro = firstSentence(about?.paragraphs?.[0]);
  const first = (sidebar?.name || 'Portfolio').split(' ')[0];

  const heroRef = useRef(null);
  const cardRefs = useRef([]);
  const seqRef = useRef(null);
  const hintRef = useRef(null);
  const [swapping, setSwapping] = useState(false);
  const [shown, setShown] = useState(0);

  // Orbit + portrait: scroll progress through the tall hero, smoothed with a lerp.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = 0;
    let cur = 0;
    let raf = 0;
    let lastIdx = -1;
    let swapTimer = 0;

    // Panel text blurs out, swaps, then blurs back in when the front card changes.
    const showCard = (i) => {
      clearTimeout(swapTimer);
      if (reduce || lastIdx === -1) {
        setShown(i);
        return;
      }
      setSwapping(true);
      swapTimer = setTimeout(() => {
        setShown(i);
        setSwapping(false);
      }, 220);
    };

    const progress = () => {
      const span = hero.offsetHeight - window.innerHeight;
      if (span <= 0) return 0;
      return Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / span));
    };

    const render = (p) => {
      const w = window.innerWidth;
      const phone = w < 900;
      const rx = phone ? Math.min(w * 0.36, 180) : Math.min(w * 0.3, 420);
      const ry = rx * (phone ? 0.42 : 0.28);
      const steps = p * Math.max(0, N - 1);
      const front = ((Math.round(steps) % N) + N) % N;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const th = (i - steps) * ((2 * Math.PI) / N);
        const depth = (Math.cos(th) + 1) / 2;
        const ex = Math.sin(th) * rx;
        const ey = Math.cos(th) * ry;
        const x = ex * TC + ey * TS;
        const y = -ex * TS + ey * TC;
        const s = 0.55 + 0.5 * depth;
        el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s})`;
        el.style.opacity = (0.18 + 0.82 * Math.pow(depth, 1.6)).toFixed(3);
        el.style.zIndex = String(depth > 0.5 ? 30 + Math.round(depth * 10) : 10 + Math.round(depth * 10));
        el.classList.toggle('is-front', i === front);
      });
      seqRef.current?.render(p);
      if (hintRef.current) hintRef.current.style.opacity = p > 0.03 ? '0' : '1';
      if (front !== lastIdx) {
        showCard(front);
        lastIdx = front;
      }
    };

    const loop = () => {
      cur = reduce ? target : cur + (target - cur) * 0.12;
      render(cur);
      raf = Math.abs(target - cur) > 0.0005 ? requestAnimationFrame(loop) : 0;
    };
    const onScroll = () => {
      target = progress();
      if (!raf) raf = requestAnimationFrame(loop);
    };

    target = cur = progress();
    render(cur);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(swapTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [N]);

  const goToCard = (i) => {
    const hero = heroRef.current;
    if (!hero || N < 2) return;
    const span = hero.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: hero.offsetTop + span * (i / (N - 1)), behavior: reduce ? 'instant' : 'smooth' });
  };

  const card = cards[shown];
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <>
      <section
        id="hero"
        ref={heroRef}
        className="o-hero print-hide"
        style={{ height: `${100 + Math.max(1, N - 1) * 80}vh` }}
      >
        <div className="o-stage">
          <div className="o-giant o-display" aria-hidden="true">
            {first}
          </div>
          <h1 className="o-h1 o-display">
            {lead} {tail && <span className="o-serif">{tail}</span>}
          </h1>
          <div className="o-hint" ref={hintRef} aria-hidden="true">
            Scroll to turn the orbit <FiArrowDown />
          </div>
          <div className="o-orbit">
            {cards.map((c, i) => (
              <button
                type="button"
                key={c.category}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="o-card"
                onClick={() => goToCard(i)}
                aria-label={`${c.category}: ${c.skills.join(', ')}`}
              >
                <span className="o-n o-mono">{pad(i + 1)}</span>
                <span className="o-card-h">{decodeEntities(c.category)}</span>
                <span className="o-chips">
                  {c.skills.slice(0, 4).map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </span>
              </button>
            ))}
          </div>
          <HeroSequence
            ref={seqRef}
            frames={HERO_FRAMES}
            alt={sidebar?.name || 'Portrait'}
            className="o-portrait"
          />
          {card && (
            <div className={`o-panel${swapping ? ' is-out' : ''}`} aria-live="polite">
              <div className="o-count o-mono">
                <b>{pad(shown + 1)}</b> / {pad(N)}
              </div>
              <h2>{decodeEntities(card.category)}</h2>
              <p>{card.skills.join(', ')}.</p>
            </div>
          )}
          <div className="o-side">
            {intro && <p>{intro}</p>}
            <div className="o-btns">
              <OrraButton href="/#projects" data-track-click="hero_see_work">
                See my work
              </OrraButton>
              <OrraButton href="/play" ghost data-track-click="hero_play_with_me">
                Play chess with me
              </OrraButton>
            </div>
          </div>
        </div>
      </section>
      <div className="o-wrap o-hero-phone print-hide">
        {intro && <p>{intro}</p>}
        <div className="o-btns">
          <OrraButton href="/#projects" data-track-click="hero_see_work">
            See my work
          </OrraButton>
          <OrraButton href="/play" ghost data-track-click="hero_play_with_me">
            Play chess
          </OrraButton>
        </div>
      </div>
    </>
  );
}
