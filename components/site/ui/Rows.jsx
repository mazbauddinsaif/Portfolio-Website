'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

/* Numbered list rows that fill with the accent on hover. A row with `more`
   opens in place to show it; a row with `href` is a link. */
function Row({ i, title, type, year, more, href }) {
  const [open, setOpen] = useState(false);
  const meta = [type, year].filter(Boolean).join(' · ');
  const body = (
    <>
      <span className="o-row-fill" aria-hidden="true" />
      <span className="o-num o-mono">{String(i + 1).padStart(2, '0')}</span>
      <div>
        <h3>{title}</h3>
        {meta && <span className="o-sub">{meta}</span>}
      </div>
      <span className="o-type">{type}</span>
      <span className="o-yr o-mono">{year}</span>
      <span className="o-arrow" aria-hidden="true">
        <FiArrowRight />
      </span>
    </>
  );

  if (href) {
    const external = /^https?:/.test(href);
    return external ? (
      <a className="o-row" href={href} target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    ) : (
      <Link className="o-row" href={href}>
        {body}
      </Link>
    );
  }

  return (
    <div className={`o-row${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="o-row-hit"
        aria-expanded={open}
        aria-label={`${title}: ${open ? 'hide' : 'show'} summary`}
        onClick={() => setOpen(!open)}
      />
      {body}
      <div className="o-more">
        <div>{more}</div>
      </div>
    </div>
  );
}

export default function Rows({ items }) {
  if (!items?.length) return null;
  return (
    <div className="o-rows">
      {items.map(({ key, ...it }, i) => (
        <Row key={key || i} i={i} {...it} />
      ))}
    </div>
  );
}
