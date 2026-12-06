import BlogPost from '@/components/site/BlogPost';
import { getBlogPost, getBlogPosts, getPortfolio } from '@/lib/backend';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.filter((post) => post.slug).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  
  if (!post) {
    return {
      title: 'Article Not Found - Mazba Uddin Saif',
      description: 'The requested blog post was not found on this site.',
    };
  }

  // Create clean text description from markdown
  const description = post.markdownContent
    ? post.markdownContent.replace(/[#*`_\[\]()]/g, '').slice(0, 150) + '...'
    : 'Technical blog post from Mazba Uddin Saif';

  return {
    title: `${post.title} - Mazba Uddin Saif`,
    description,
    openGraph: {
      title: post.title,
      description,
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    }
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [postData, data] = await Promise.all([getBlogPost(slug), getPortfolio()]);

  return (
    <BlogPost
      sidebarData={data?.sidebar}
      postData={postData}
      enableAnalytics={data?.enableAnalytics}
      siteTheme={data?.siteTheme}
    />
  );
}
