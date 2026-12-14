import { decodeEntities } from './ui/text';

/* Endless strip of the tools from the skills matrix. The office and design
   apps in the last category are left out: they are not what the strip sells. */
export default function Marquee({ skillsMatrix }) {
  const tools = [
    ...new Set(
      (skillsMatrix || [])
        .filter((c) => !/productivity|design/i.test(c.category || ''))
        .flatMap((c) => c.skills || [])
        .map(decodeEntities)
    ),
  ];
  if (!tools.length) return null;

  return (
    <div className="o-marquee print-hide" aria-label="Tools I work with">
      <div className="o-track">
        {[0, 1].map((copy) =>
          tools.map((t) => (
            <span key={`${copy}-${t}`} aria-hidden={copy === 1 || undefined}>
              {t}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
