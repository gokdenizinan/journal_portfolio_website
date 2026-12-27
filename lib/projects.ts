export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectMedia = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Wide images sit under the text; phone screenshots sit beside it. */
  shape: 'wide' | 'phone';
  caption?: string;
};

export type Project = {
  title: string;
  slug?: string;
  /** One or two sentences shown on the homepage. */
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  appStoreUrl?: string;
  /** Extra outbound links, e.g. individual pull requests. */
  extraLinks?: ProjectLink[];
  iconClassName?: string;
  published: string;
  /** Featured projects get a full case-study card; the rest go in the compact list. */
  tier: 'featured' | 'other';
  /** Featured only: kind of work, then place and time, one line each. */
  context?: string[];
  /** Featured only: concrete outcomes, three at most. */
  highlights?: string[];
  /** Featured only: an image of the real thing (screenshot or diagram). */
  media?: ProjectMedia;
};

// Featured projects render in the order they appear here.
export const projects: Project[] = [
  {
    title: 'HugSelect Django UI',
    slug: 'hugselect-django-ui',
    context: ['Research', 'Wageningen University & Research', '2026'],
    description:
      'A decision-support tool that helps researchers choose Hugging Face foundation models and explains why each candidate fits, over a 69,000-record Elasticsearch snapshot.',
    highlights: [
      'Built the interface and explanation layer: criterion-level explanations, model comparison, Decision Stress sensitivity views and PDF decision records.',
      'First author of the software paper, in minor revision at SoftwareX.',
      'Reproducible release with 147 automated tests, a Docker end-to-end run and a public package on Zenodo.',
    ],
    technologies: ['Python', 'Django', 'Elasticsearch', 'Decision Support'],
    media: {
      src: '/projects/hugselect-pipeline.png',
      alt: 'HugSelect pipeline: an offline knowledge base built from Hugging Face metadata and community evidence feeds an online engine that extracts requirements, ranks models, checks availability and explains the results.',
      width: 1593,
      height: 585,
      shape: 'wide',
      caption: 'From Hugging Face metadata to an explained, ranked shortlist.',
    },
    githubUrl: 'https://github.com/gokdenizinan/hugselect-django-ui',
    iconClassName: 'hugselect-icon',
    published: '2026-09-11',
    tier: 'featured',
  },
  {
    title: 'Momentum Grids',
    slug: 'momentum-grids',
    context: ['Product', 'iOS and web', '2026 – present'],
    description:
      'A habit tracker that shows each habit as a year-long grid. Designed, built and shipped end to end; on the App Store since September 2026.',
    highlights: [
      'Native SwiftUI app with widgets, Live Activities, Siri shortcuts and offline sync.',
      'Django REST API shared by the iOS app, the web app and a terminal CLI.',
      '1,800+ automated tests and CI-gated releases; English and Turkish, Dynamic Type and VoiceOver.',
    ],
    technologies: ['SwiftUI', 'Django', 'PostgreSQL', 'iOS'],
    media: {
      src: '/projects/momentum-grids-quest.jpg',
      alt: "Momentum Grids home screen: a pixel-art weekly quest, 'The cattle of the Sun', with health and XP bars and a week of progress, above today's habits.",
      width: 598,
      height: 1300,
      shape: 'phone',
    },
    liveUrl: 'https://momentumgrids.com/',
    appStoreUrl: 'https://apps.apple.com/app/momentumgrids/id6797536141',
    iconClassName: 'momentum-grids-icon',
    published: '2026-07-15',
    tier: 'featured',
  },
  {
    title: 'CrossPoint Reader & Free-Ink SDK',
    slug: 'crosspoint-free-ink',
    context: ['Open source', 'Embedded C++', '2026'],
    description:
      'Contributions to open-source firmware for ESP32-C3 e-readers: Bluetooth keyboard input and university (eduroam) Wi-Fi.',
    highlights: [
      'BLE HID keyboards with LE Secure Connections passkey pairing, Boot Protocol and NKRO report parsing.',
      'WPA2-Enterprise Wi-Fi (PEAP/MSCHAPv2, EAP-TTLS) with optional CA pinning, tested on campus eduroam.',
      'Verified on real Xteink X4 hardware; three pull requests under review.',
    ],
    technologies: ['C++', 'ESP32-C3', 'BLE HID', 'WPA2-Enterprise'],
    iconClassName: 'crosspoint-icon',
    extraLinks: [
      { label: 'Bluetooth PR', href: 'https://github.com/crosspoint-reader/crosspoint-reader/pull/4692' },
      { label: 'Wi-Fi PR', href: 'https://github.com/crosspoint-reader/crosspoint-reader/pull/4693' },
      { label: 'SDK PR', href: 'https://github.com/Free-Ink/freeink-sdk/pull/241' },
    ],
    published: '2026-12-02',
    tier: 'featured',
  },
  {
    title: 'Momentum Terminal',
    description:
      'Open-source terminal companion to Momentum Grids: a full-window focus timer whose sessions sync with the iOS and web apps. One Python file, installed with Homebrew.',
    technologies: ['Python', 'CLI', 'Homebrew'],
    githubUrl: 'https://github.com/gokdenizinan/momentum-cli',
    published: '2026-11-18',
    tier: 'other',
  },
  {
    title: 'mimir.',
    description:
      'Self-hosted e-book library with a web reader. A book opens where you left off, on a Kobo, a KOReader/CrossPoint device or in the browser.',
    technologies: ['Python', 'FastAPI', 'SQLite', 'Docker'],
    githubUrl: 'https://github.com/gokdenizinan/mimir',
    published: '2026-12-03',
    tier: 'other',
  },
  {
    title: 'Music Chord Finder',
    slug: 'music-chord-finder',
    description:
      'Python CLI that identifies major, minor, diminished and augmented chords, including inversions, from typed notes.',
    technologies: ['Python', 'CLI', 'Music Theory'],
    githubUrl: 'https://github.com/gokdenizinan/music-chord-finder.git',
    published: '2026-07-08',
    tier: 'other',
  },
  {
    title: 'CarDatabase',
    description: 'Team project: a database app for vehicle records with CRUD, search and filtering.',
    technologies: ['PHP', 'Python', 'SQL'],
    githubUrl: 'https://github.com/Gorkem345/CarDatabase',
    published: '2026-07-06',
    tier: 'other',
  },
  {
    title: 'SmartCalendar',
    description:
      'Team project at Wageningen University: a multi-user scheduler that finds meeting times from shared calendars.',
    technologies: ['Java', 'GUI'],
    githubUrl: 'https://github.com/scarlettcsung/scheduler-app',
    published: '2026-06-01',
    tier: 'other',
  },
];

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.tier === 'featured');
}

export function getOtherProjects(): Project[] {
  return projects
    .filter((project) => project.tier === 'other')
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
}

/** Links shown under a project, internal case study first. */
export function getProjectLinks(project: Project): (ProjectLink & { external: boolean })[] {
  const links: (ProjectLink & { external: boolean })[] = [];

  if (project.slug) links.push({ label: 'Case study →', href: `/${project.slug}.html`, external: false });
  if (project.appStoreUrl) links.push({ label: 'App Store ↗', href: project.appStoreUrl, external: true });
  if (project.liveUrl) links.push({ label: 'Web app ↗', href: project.liveUrl, external: true });
  if (project.githubUrl) links.push({ label: 'Code ↗', href: project.githubUrl, external: true });
  for (const link of project.extraLinks ?? []) {
    links.push({ label: `${link.label} ↗`, href: link.href, external: true });
  }

  return links;
}
