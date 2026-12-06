import { backendUrl } from '@/lib/backend';

// The only dynamic route: the pages are static, the contact form posts here and this
// forwards to the backend so the panel's Message Desk still receives the message.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX = { name: 200, email: 320, message: 5000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (
    !name || !email || !message ||
    name.length > MAX.name || email.length > MAX.email || message.length > MAX.message ||
    !EMAIL.test(email)
  ) {
    return Response.json({ error: 'Please check the form and try again.' }, { status: 400 });
  }

  try {
    const res = await fetch(`${backendUrl()}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
      cache: 'no-store',
      // Covers a cold start of the free-tier backend.
      signal: AbortSignal.timeout(50_000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Contact forward failed:', error);
    return Response.json({ error: 'Message could not be sent.' }, { status: 502 });
  }
}
