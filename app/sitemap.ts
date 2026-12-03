import type { MetadataRoute } from 'next';
import { projects } from '@/lib/projects';
import { site } from '@/lib/site';
import { getAllWritings } from '@/lib/writings';

// Required by `output: 'export'` (used for non-Vercel builds).
export const dynamic = 'force-static';

// Paths match each page's canonical URL (without the legacy .html suffix).
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: site.url, priority: 1 },
    { url: `${site.url}/cv`, priority: 0.9 },
    { url: `${site.url}/writings`, priority: 0.6 },
    { url: `${site.url}/music`, priority: 0.4 },
  ];

  const projectPages: MetadataRoute.Sitemap = projects
    .filter((project) => project.slug)
    .map((project) => ({
      url: `${site.url}/${project.slug}`,
      lastModified: project.published,
      priority: 0.8,
    }));

  const writingPages: MetadataRoute.Sitemap = getAllWritings().map((writing) => ({
    url: `${site.url}/${writing.slug}`,
    lastModified: writing.date,
    priority: 0.5,
  }));

  return [...pages, ...projectPages, ...writingPages];
}
