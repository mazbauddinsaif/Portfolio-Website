import { FiExternalLink, FiGithub } from 'react-icons/fi';
import Rows from './ui/Rows';
import { decodeEntities } from './ui/text';

/* Selected work: GitHub repos switched on in the panel, hand-added projects,
   then research and publications. Each row opens to a short summary with its
   links. Everything comes from the backend at build time. */

function formatRepoName(name) {
  return name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const yearOf = (s) => String(s || '').match(/\d{4}/)?.[0] || '';

function Links({ links }) {
  const shown = links.filter((l) => l.href);
  if (!shown.length) return null;
  return (
    <span className="o-row-links">
      {shown.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" data-track-click={l.track}>
          {l.icon} {l.label}
        </a>
      ))}
    </span>
  );
}

function summary(text, links) {
  return (
    <>
      {text && <p>{decodeEntities(text)}</p>}
      <Links links={links} />
    </>
  );
}

function workItems(portfolio, github, research, publications) {
  const items = [];
  const username = portfolio?.github?.username;

  if (username && github?.enabled) {
    const overrides = github.repoOverrides || {};
    (github.repositories || [])
      .filter((repo) => overrides[repo.name]?.active !== false)
      .forEach((repo) => {
        const ov = overrides[repo.name] || {};
        const demo = ov.demoUrl !== undefined ? ov.demoUrl : repo.homepage || '';
        items.push({
          key: `gh-${repo.name}`,
          title: ov.title || formatRepoName(repo.name),
          type: ov.category || repo.language || 'Project',
          year: yearOf(repo.updatedAt),
          more: summary(ov.description || repo.description, [
            { href: repo.url, label: 'GitHub', icon: <FiGithub />, track: `project_github_${repo.name}` },
            { href: demo, label: 'Live', icon: <FiExternalLink />, track: `project_demo_${repo.name}` },
          ]),
        });
      });
  }

  (portfolio?.projects || []).forEach((p, i) => {
    items.push({
      key: `p-${i}`,
      title: decodeEntities(p.title),
      type: p.category ? decodeEntities(p.category) : 'Project',
      year: yearOf(p.year || p.date),
      more: summary(p.description, [
        { href: p.githubUrl, label: 'GitHub', icon: <FiGithub /> },
        { href: p.demoUrl, label: 'Live', icon: <FiExternalLink /> },
      ]),
    });
  });

  (research || [])
    .filter((r) => !r.hidden)
    .forEach((r, i) =>
      items.push({ key: `r-${i}`, title: decodeEntities(r.title), type: 'Research', year: yearOf(r.date || r.year), href: '/research' })
    );

  (publications || [])
    .filter((p) => !p.hidden)
    .forEach((p, i) =>
      items.push({
        key: `pub-${i}`,
        title: decodeEntities(p.title),
        type: decodeEntities(p.type || 'Publication'),
        year: yearOf(p.date),
        href: '/publications',
      })
    );

  return items;
}

export default function Projects({ portfolio, github, research, publications }) {
  const items = workItems(portfolio, github, research, publications);
  if (!items.length) return null;

  return (
    <section id="projects" className="o-sec print-hide">
      <div className="o-wrap">
        <div className="o-head">
          <h2 className="o-title o-display">
            Selected <span className="o-serif">work.</span>
          </h2>
          <p>Projects from my GitHub, then the books I have written for. Open a row for a short summary.</p>
        </div>
        <Rows items={items} />
      </div>
    </section>
  );
}
