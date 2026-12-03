import Link from 'next/link';
import {
  getFeaturedProjects,
  getOtherProjects,
  getProjectLinks,
  type Project,
  type ProjectMedia,
} from '@/lib/projects';

function ProjectLinks({ project, className }: { project: Project; className: string }) {
  return (
    <div className={className}>
      {getProjectLinks(project).map((link) =>
        link.external ? (
          <a key={link.href} href={link.href} className="project-link" target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ) : (
          <Link key={link.href} href={link.href} className="project-link">
            {link.label}
          </Link>
        ),
      )}
    </div>
  );
}

function ProjectFigure({ media }: { media: ProjectMedia }) {
  return (
    <figure className={media.shape === 'phone' ? 'feature-phone' : 'feature-figure'}>
      <img src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" />
      {media.caption ? <figcaption>{media.caption}</figcaption> : null}
    </figure>
  );
}

function ProjectTitle({ project }: { project: Project }) {
  return project.slug ? <Link href={`/${project.slug}.html`}>{project.title}</Link> : project.title;
}

export function FeaturedProjects() {
  return (
    <div className="feature-list">
      {getFeaturedProjects().map((project, index) => (
        <article
          className={`feature-card reveal-up${project.media?.shape === 'phone' ? ' has-phone' : ''}`}
          key={project.title}
        >
          <div className="feature-meta">
            <span className="feature-number">{String(index + 1).padStart(2, '0')}</span>
            {project.context?.length ? (
              <p className="feature-context">
                {project.context.map((part) => (
                  <span key={part}>{part}</span>
                ))}
              </p>
            ) : null}
          </div>
          <div className="feature-body">
            <div className="project-title-row">
              {project.iconClassName ? (
                <span className={`project-icon ${project.iconClassName}`} aria-hidden="true" />
              ) : null}
              <h3 className="project-title">
                <ProjectTitle project={project} />
              </h3>
            </div>
            <p className="feature-desc">{project.description}</p>
            {project.highlights?.length ? (
              <ul className="feature-highlights">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            ) : null}
            {project.media?.shape === 'wide' ? <ProjectFigure media={project.media} /> : null}
            <div className="project-tags">
              {project.technologies.map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>
            <ProjectLinks project={project} className="feature-links" />
          </div>
          {project.media?.shape === 'phone' ? <ProjectFigure media={project.media} /> : null}
        </article>
      ))}
    </div>
  );
}

export function OtherProjects() {
  return (
    <div className="other-projects">
      <h3 className="other-projects-title">Other projects</h3>
      <ul className="other-projects-list">
        {getOtherProjects().map((project) => (
          <li className="other-project reveal-up" key={project.title}>
            <h4 className="other-project-name">
              <ProjectTitle project={project} />
            </h4>
            <p className="other-project-desc">{project.description}</p>
            <p className="other-project-tech">{project.technologies.join(' · ')}</p>
            <ProjectLinks project={project} className="other-project-links" />
          </li>
        ))}
      </ul>
    </div>
  );
}
