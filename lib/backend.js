// Build-time access to the backend API. Every page is rendered to static HTML during
// `next build`, so a visit never waits on the backend (which sleeps on the free tier).
// If the backend cannot be reached after the retries, the build fails on purpose and
// Vercel keeps serving the last good deploy. GitHub data is the exception: it is
// optional, so getGithub resolves to null (with a warning) instead of failing the build.

const TOTAL_BUDGET_MS = 90_000;
const ATTEMPT_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 3;
// Worst case per page process: ping <= WAKE_BUDGET_MS (45 s; no ping starts after the budget and
// each ping timeout is cut to what is left), then fetch tries 3 x 20 s + 2 s + 4 s waits = 66 s,
// so about 111 s, under Next's 120 s staticPageGenerationTimeout (next.config.js) with 9 s spare.
const WAKE_BUDGET_MS = 45_000;
const WAKE_ATTEMPT_TIMEOUT_MS = 15_000;
const GITHUB_BUDGET_MS = 30_000;

export function backendUrl() {
  const url = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    if (process.env.VERCEL) {
      throw new Error('Build stopped: set BACKEND_API_URL (or NEXT_PUBLIC_API_URL) in the Vercel project settings.');
    }
    return 'http://localhost:5000';
  }
  return url.replace(/\/+$/, '');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cache = new Map();

// The free-tier backend sleeps when idle and can take over a minute to wake. Ping it once
// per build process, before the first fetch, and keep trying for up to WAKE_BUDGET_MS.
// If it never answers we carry on, and the real fetches then fail the build on purpose.
let wakePromise;
function wakeBackend() {
  if (!wakePromise) wakePromise = wake();
  return wakePromise;
}

async function wake() {
  const base = backendUrl(); // throws at once on Vercel when no URL is set
  const started = Date.now();
  let delay = 2000;
  for (let attempt = 1; ; attempt++) {
    let reason;
    const left = WAKE_BUDGET_MS - (Date.now() - started);
    try {
      const res = await fetch(`${base}/ping?build=${process.env.BUILD_STAMP}`, {
        cache: 'force-cache',
        signal: AbortSignal.timeout(Math.min(WAKE_ATTEMPT_TIMEOUT_MS, left)),
      });
      if (res.ok) return;
      reason = `status ${res.status}`;
    } catch (error) {
      reason = error?.message;
    }
    if (Date.now() - started + delay >= WAKE_BUDGET_MS) {
      console.warn(`Backend did not wake within ${Math.round((Date.now() - started) / 1000)}s (${reason}); fetching anyway.`);
      return;
    }
    if (attempt === 1) console.warn(`Backend still asleep (${reason}), retrying the ping for up to ${WAKE_BUDGET_MS / 1000}s.`);
    await sleep(delay);
    delay = Math.min(delay * 2, 10_000);
  }
}

async function request(path, { allowNotFound, budget = TOTAL_BUDGET_MS }) {
  await wakeBackend();
  const sep = path.includes('?') ? '&' : '?';
  const url = `${backendUrl()}${path}${sep}build=${process.env.BUILD_STAMP}`;
  const started = Date.now();
  let delay = 2000;
  let lastError;

  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        cache: 'force-cache',
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
      if (res.ok) return await res.json();
      if (allowNotFound && res.status === 404) return null;
      lastError = new Error(`status ${res.status}`);
    } catch (error) {
      lastError = error;
    }

    if (attempt >= MAX_ATTEMPTS || Date.now() - started + delay >= budget) break;
    if (attempt === 1) console.warn(`GET ${path} failed (${lastError?.message}), retrying.`);
    await sleep(delay);
    delay = Math.min(delay * 2, 15_000);
  }

  throw new Error(
    `Build stopped: the backend did not answer GET ${path} after ${Math.round(
      (Date.now() - started) / 1000
    )}s (${lastError?.message}). Check BACKEND_API_URL and that the backend is running.`
  );
}

// One request per path per build process, shared by the layout and every page.
function get(path, opts = {}) {
  if (!cache.has(path)) cache.set(path, request(path, opts));
  return cache.get(path);
}

export const getPortfolio = () => get('/api/portfolio');
export const getGithub = () => {
  const path = '/api/portfolio/github';
  if (!cache.has(path)) {
    cache.set(
      path,
      request(path, { budget: GITHUB_BUDGET_MS }).catch((error) => {
        console.warn(`GitHub data skipped, building without it: ${error.message}`);
        return null;
      })
    );
  }
  return cache.get(path);
};
export const getBlogPosts = async () => {
  const posts = await get('/api/blog');
  return Array.isArray(posts) ? posts : [];
};
export const getBlogPost = (slug) =>
  get(`/api/blog/${encodeURIComponent(slug)}`, { allowNotFound: true });
