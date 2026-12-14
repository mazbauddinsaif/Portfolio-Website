import Rows from './ui/Rows';
import { decodeEntities } from './ui/text';

/* The three newest posts as rows; each opens its post page. */
const fmt = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });

export default function Blog({ posts }) {
  const latest = [...(posts || [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);
  if (!latest.length) return null;

  const items = latest.map((p) => ({
    key: p._id || p.slug,
    title: decodeEntities(p.title),
    type: p.tags?.[0] ? decodeEntities(p.tags[0]) : 'Article',
    year: p.createdAt ? fmt.format(new Date(p.createdAt)) : '',
    href: `/blog/${p.slug}`,
  }));

  return (
    <section id="blog" className="o-sec print-hide">
      <div className="o-wrap">
        <div className="o-head">
          <h2 className="o-title o-display">
            Latest <span className="o-serif">writing.</span>
          </h2>
          <p>The newest posts from my blog.</p>
        </div>
        <Rows items={items} />
      </div>
    </section>
  );
}
