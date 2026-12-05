// Build-time access to the backend API. Every page is rendered to static HTML during
// `next build`, so a visit never waits on the backend (which sleeps on the free tier).
// If the backend cannot be reached after the retries, the build fails on purpose and
// Vercel keeps serving the last good deploy.

const TOTAL_BUDGET_MS = 90_000;
const ATTEMPT_TIMEOUT_MS = 20_000;

export function backendUrl() {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:5000'
  ).replace(/\/+$/, '');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cache = new Map();

async function request(path, { allowNotFound }) {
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

    if (Date.now() - started + delay >= TOTAL_BUDGET_MS) break;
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
export const getGithub = () => get('/api/portfolio/github');
export const getBlogPosts = async () => {
  const posts = await get('/api/blog');
  return Array.isArray(posts) ? posts : [];
};
export const getBlogPost = (slug) =>
  get(`/api/blog/${encodeURIComponent(slug)}`, { allowNotFound: true });
