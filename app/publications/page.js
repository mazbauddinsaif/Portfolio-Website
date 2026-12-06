import ResearchGallery from '@/components/site/ResearchGallery';
import { getPortfolio } from '@/lib/backend';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Publications — Mazba Uddin Saif',
  description: 'Publications, papers and book contributions.',
};

export default async function PublicationsPage() {
  const data = await getPortfolio();

  return <ResearchGallery data={data} kind="publications" />;
}
