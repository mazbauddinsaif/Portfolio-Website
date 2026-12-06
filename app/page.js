import SiteShell from '@/components/site/SiteShell';
import { getBlogPosts, getGithub, getPortfolio } from '@/lib/backend';

export const dynamic = 'force-static';

export default async function HomePage() {
  const [data, github, posts] = await Promise.all([getPortfolio(), getGithub(), getBlogPosts()]);

  return <SiteShell data={data} github={github} posts={posts} />;
}
