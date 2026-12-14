import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

/* Pill button with the round arrow dot. Internal hrefs go through next/link so
   /play and anchors never reload the page. */
export default function OrraButton({ href, children, ghost = false, className = '', ...rest }) {
  const cls = `o-btn${ghost ? ' o-ghost' : ''} ${className}`;
  const inner = (
    <>
      {children}
      <span className="o-dot" aria-hidden="true">
        <FiArrowRight />
      </span>
    </>
  );
  if (!href) {
    return (
      <button type="button" className={cls} {...rest}>
        {inner}
      </button>
    );
  }
  if (/^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  );
}
