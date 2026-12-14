import { decodeEntities } from './ui/text';
import { isNow, lead, whenOf } from './ui/steps';

/* Same step timeline as Experience. The degree is the first sentence of the
   description; the second sentence, when there is one, sits under it. */
function sentences(html) {
  const first = lead(html);
  const rest = lead(decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(first.length));
  return [first.replace(/\.$/, ''), rest];
}

export default function Education({ education }) {
  if (!education?.length) return null;

  return (
    <section id="education" className="o-sec">
      <div className="o-wrap">
        <div className="o-head">
          <h2 className="o-title o-display">
            What I <span className="o-serif">studied.</span>
          </h2>
        </div>
        <div className="o-steps">
          {education.map((e, i) => {
            const [degree, note] = sentences(e.description);
            return (
              <div key={i} className={`o-step print-avoid-break${isNow(e.period) ? ' is-now' : ''}`}>
                <div className="o-when o-mono">{whenOf(e.period)}</div>
                <h3>{decodeEntities(e.institution)}</h3>
                {degree && <div className="o-role">{degree}</div>}
                {note && <p>{note}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
