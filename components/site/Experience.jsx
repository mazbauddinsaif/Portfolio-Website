'use client';
import { FiArrowRight } from 'react-icons/fi';
import { decodeEntities } from './ui/text';
import { isNow, lead, whenOf } from './ui/steps';

/* Orra-style step timeline: a dot on a hairline per organisation, the role
   in the italic serif under the name. The first four organisations get a
   step each; older ones drop to one-line rows underneath. */
const MAX_STEPS = 4;

export default function Experience({ experience, sidebar, showDownloadPDF = true }) {
  if (!experience?.length) return null;
  const steps = experience.slice(0, MAX_STEPS);
  const minor = experience.slice(MAX_STEPS);

  return (
    <>
      {sidebar && (
        <div className="print-only print-header">
          <p className="print-name">{sidebar.name}</p>
          <p className="print-title">{sidebar.title}</p>
          <div className="print-contact">
            <span>{sidebar.email}</span>
            <span>·</span>
            <span>{sidebar.phoneDisplay}</span>
            <span>·</span>
            <span>{sidebar.location}</span>
          </div>
        </div>
      )}
      <section id="experience" className="o-sec">
        <div className="o-wrap">
          <div className="o-head">
            <h2 className="o-title o-display">
              Where I <span className="o-serif">work.</span>
            </h2>
            {showDownloadPDF !== false && (
              <button
                type="button"
                onClick={() => window.print()}
                className="o-btn o-ghost print-hide"
                data-track-click="download_resume_pdf"
              >
                Download CV
                <span className="o-dot" aria-hidden="true">
                  <FiArrowRight />
                </span>
              </button>
            )}
          </div>
          <div className="o-steps">
            {steps.map((org, i) => {
              const roles = org.roles?.length ? org.roles : [{ role: '', period: org.period }];
              const name = decodeEntities(org.organization).trim();
              return (
                <div key={i} className={`o-step print-avoid-break${isNow(org.period) ? ' is-now' : ''}`}>
                  <div className="o-when o-mono">{whenOf(org.period || roles[0]?.period)}</div>
                  <h3>
                    {org.url ? (
                      <a href={org.url} target="_blank" rel="noopener noreferrer">
                        {name}
                      </a>
                    ) : (
                      name
                    )}
                  </h3>
                  {roles.map((r, k) => (
                    <div key={k} className={k ? 'o-role-gap' : undefined}>
                      {r.role && <div className="o-role">{decodeEntities(r.role)}</div>}
                      {r.description && <p>{lead(r.description)}</p>}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          {minor.length > 0 && (
            <div className="o-minor">
              {minor.map((org, i) => (
                <div key={i}>
                  {decodeEntities(org.organization).trim()}
                  {org.roles?.[0]?.role ? ` · ${decodeEntities(org.roles[0].role)}` : ''}
                  <span className="o-mono">{whenOf(org.period)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
