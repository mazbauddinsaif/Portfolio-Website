'use client';
import { useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { decodeEntities } from './ui/text';

/* Closing block: availability (only when switched on in the panel), the big
   title, contact facts and the message form, which posts to /api/contact. */
export default function Contact({ contact, sidebar }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState('idle');
  const status = contact?.currentStatus;
  const socials = sidebar?.socials || [];

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(String(res.status));
      setForm({ name: '', email: '', message: '' });
      setState('sent');
    } catch {
      setState('error');
    }
  };

  const note = {
    sending: 'Sending…',
    sent: 'Thanks, your message is on its way. I will reply by email.',
    error: 'That did not send. Please try again, or email me directly.',
  }[state];

  return (
    <section id="contact" className="o-sec o-contact print-hide">
      <div className="o-wrap">
        {status?.available && status.label && (
          <div className="o-avail">
            <i aria-hidden="true" />
            {decodeEntities(status.label)}
          </div>
        )}
        <h2 className="o-close-title o-display">
          Let&apos;s build <span className="o-serif">something.</span>
        </h2>
        <div className="o-contact-grid">
          <div className="o-facts">
            {sidebar?.email && (
              <div>
                Email <a href={`mailto:${sidebar.email}`}>{sidebar.email}</a>
              </div>
            )}
            {sidebar?.phoneDisplay && (
              <div>
                Phone <a href={`tel:${sidebar.phone || sidebar.phoneDisplay}`}>{sidebar.phoneDisplay}</a>
              </div>
            )}
            {sidebar?.location && (
              <div>
                Based in <span>{decodeEntities(sidebar.location)}</span>
              </div>
            )}
            {socials.length > 0 && (
              <div>
                Elsewhere
                <span>
                  {socials.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ' · '}
                      <a href={s.url} target="_blank" rel="noopener noreferrer" data-track-click={`social_${s.label || s.icon}`}>
                        {s.label || s.icon}
                      </a>
                    </span>
                  ))}
                </span>
              </div>
            )}
          </div>
          <form onSubmit={submit} className="o-form">
            <div className="o-f2">
              <label>
                Name
                <input required name="name" autoComplete="name" value={form.name} onChange={set('name')} />
              </label>
              <label>
                Email
                <input required type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} />
              </label>
            </div>
            <label>
              Message
              <textarea required name="message" value={form.message} onChange={set('message')} />
            </label>
            <div className="o-form-foot">
              <button className="o-btn" type="submit" disabled={state === 'sending'} data-track-click="contact_send">
                Send message
                <span className="o-dot" aria-hidden="true">
                  <FiArrowRight />
                </span>
              </button>
              <span className="o-sent" aria-live="polite">
                {note}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
