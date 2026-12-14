'use client';
import { useState } from 'react';
import { decodeEntities } from './ui/text';

/* Short answers built only from backend data; a question whose answer is not
   in the data is not asked. */
const plain = (html) => decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

function buildFaqs({ contact, sidebar, skillsMatrix, experience, achievements }) {
  const out = [];
  const status = contact?.currentStatus;
  if (status?.available && status.label) out.push(['Are you open to work?', `Yes. ${decodeEntities(status.label)}.`]);
  if (sidebar?.location) {
    const tz = /dhaka|bangladesh/i.test(sidebar.location) ? ' (UTC+6)' : '';
    out.push(['Where are you based?', `${decodeEntities(sidebar.location)}${tz}.`]);
  }
  const groups = (skillsMatrix || []).filter((c) => !/productivity|design/i.test(c.category || '') && c.skills?.length);
  if (groups.length) {
    out.push([
      'What do you work with?',
      groups
        .slice(0, 3)
        .map((c) => `${decodeEntities(c.category)}: ${c.skills.slice(0, 5).map(decodeEntities).join(', ')}.`)
        .join(' '),
    ]);
  }
  const teaching = (experience || []).find(
    (o) => /present|now/i.test(o.period || '') && (o.roles || []).some((r) => /instructor|teacher|tutor/i.test(r.role || ''))
  );
  if (teaching) {
    const desc = plain((teaching.roles || []).map((r) => r.description).join(' '));
    const students = desc.match(/(\d[\d,]*)\s*\+?\s*students/i);
    out.push([
      'Do you still teach?',
      `Yes, at ${decodeEntities(teaching.organization).trim()}${students ? `, where I have taught more than ${students[1]} students` : ''}.`,
    ]);
  }
  const cats = (achievements || []).filter((c) => !c.hidden);
  const total = cats.reduce((s, c) => s + (c.certs || []).filter((k) => !k.hidden).length, 0);
  if (total) {
    const groupNames = [...new Set(cats.map((c) => decodeEntities(c.group).toLowerCase()).filter(Boolean))];
    out.push([
      'Can I see your certificates?',
      `All ${total} are in the Achievements gallery${groupNames.length ? `, grouped into ${groupNames.join(', ')}` : ''}.`,
    ]);
  }
  return out;
}

export default function Faq(props) {
  const faqs = buildFaqs(props);
  const [open, setOpen] = useState(0);
  if (!faqs.length) return null;

  return (
    <section id="faq" className="o-sec print-hide">
      <div className="o-wrap o-faq">
        <h2 className="o-title o-display">
          Good to <span className="o-serif">know.</span>
        </h2>
        <div>
          {faqs.map(([q, a], i) => (
            <div key={q} className={`o-qa${open === i ? ' is-open' : ''}`}>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {q}
                <span className="o-plus" aria-hidden="true" />
              </button>
              <div className="o-a" id={`faq-a-${i}`}>
                <div>{a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
