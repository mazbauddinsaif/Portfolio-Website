import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import PlayChess from '@/components/site/PlayChess';
import Nav from '@/components/site/Nav';
import Footer from '@/components/site/Footer';
import ThemeScope from '@/components/site/ThemeScope';
import { getPortfolio } from '@/lib/backend';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Play Chess — Mazba Uddin Saif',
  description: 'Play a game of chess against Mazba Uddin Saif’s browser chess engine.',
};

export default async function PlayPage() {
  const data = await getPortfolio();

  return (
    <ThemeScope theme={data?.siteTheme}>
      <Nav name={data?.sidebar?.name} />
      <main className="mx-auto w-full max-w-7xl px-5 pt-28 pb-20 md:px-10">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium tracking-wider text-ink-muted uppercase transition-colors hover:text-accent-text"
        >
          <FiArrowLeft size={13} /> Back to Portfolio
        </Link>

        <header className="mb-12">
          <p className="eyebrow mb-3">Play With Me</p>
          <h1 className="display text-4xl sm:text-6xl">Care for a game?</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted">
            You are white, I am black. The engine runs entirely in your browser — negamax with
            alpha-beta pruning, no server round trips. Pick a difficulty and drag a piece to begin.
          </p>
        </header>

        <PlayChess />
      </main>
      <Footer sidebar={data?.sidebar} />
    </ThemeScope>
  );
}
