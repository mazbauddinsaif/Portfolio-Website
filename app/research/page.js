import ResearchGallery from '@/components/site/ResearchGallery';
import { getPortfolio } from '@/lib/backend';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Research — Mazba Uddin Saif',
  description: 'Research projects and ongoing investigations.',
};

export default async function ResearchPage() {
  const data = await getPortfolio();

  return <ResearchGallery data={data} kind="research" />;
}
