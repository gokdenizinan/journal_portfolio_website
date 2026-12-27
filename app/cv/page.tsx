import type { Metadata } from 'next';
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { WeekStrip } from '@/components/WeekStrip';
import { cvActivities, cvProjects, type CvEntry } from '@/lib/cv';
import { cvCertificates, cvPlaces, cvSkills } from '@/lib/cvSections';
import { site } from '@/lib/site';
import styles from './cv.module.css';

export const metadata: Metadata = {
  title: 'CV',
  description: 'Computer Science and Economics student. Education, research, and projects by Gökdeniz İnan.',
  alternates: { canonical: '/cv' },
};

const projectLinks: Record<string, { href: string; label: string }> = {
  'mimir.': { href: 'https://github.com/gokdenizinan/mimir', label: 'Code' },
  'CrossPoint Reader & Free-Ink SDK': { href: '/crosspoint-free-ink.html', label: 'Case study' },
  'HugSelect Django UI': { href: '/hugselect-django-ui.html', label: 'Case study' },
  SmartCalendar: { href: 'https://github.com/scarlettcsung/scheduler-app', label: 'Code' },
  CarDatabase: { href: 'https://github.com/Gorkem345/CarDatabase', label: 'Code' },
  'Momentum Grids': { href: '/momentum-grids.html', label: 'Case study' },
  'Music Chord Finder': { href: '/music-chord-finder.html', label: 'Case study' },
};

/** Strongest first. A project that isn't listed yet goes to the top. */
const projectOrder = [
  'HugSelect Django UI',
  'Momentum Grids',
  'CrossPoint Reader & Free-Ink SDK',
  'mimir.',
  'SmartCalendar',
  'Music Chord Finder',
  'Personalized 3D-Printed Shoe Insoles',
  'CarDatabase',
];

/** "Jul 2026 — Ongoing" reads as "Jul 2026 to now". */
const plainPeriod = (period: string) =>
  period.replace(' — Ongoing', ' to now').replace(/ — (?=[A-Z][a-z]+ \d{4}$)/, ' to ').replace(' — ', ', ');

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function Entry({ entry }: { entry: CvEntry }) {
  const link = projectLinks[entry.role];
  const [first, ...rest] = entry.items;

  return (
    <li id={slug(entry.role)} className={styles.entry} data-beat="weeks" data-arg={entry.weeks ?? ''} data-hover>
      <p className={styles.period}>{plainPeriod(entry.period)}</p>
      {entry.weeks ? (
        <Stage scene="weekline" className={styles.weekline} label={`The weeks of ${entry.role}, marked in a calendar.`} />
      ) : null}
      <div>
        <h3>{entry.role}</h3>
        <p className={styles.company}>{entry.company.replace(' — ', '. ')}</p>
        <p>{first}</p>
        {rest.length ? (
          <details>
            <summary>{rest.length === 1 ? 'One more detail' : `${rest.length} more details`}</summary>
            <ul>
              {rest.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        ) : null}
        {link ? (
          link.href.startsWith('https:') ? (
            <a href={link.href} className={styles.link} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ) : (
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
          )
        ) : null}
      </div>
    </li>
  );
}

function Section({ id, title, entries }: { id: string; title: string; entries: CvEntry[] }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <ol>
        {entries.map((entry) => (
          <Entry key={entry.role} entry={entry} />
        ))}
      </ol>
    </section>
  );
}

export default function CvPage() {
  const projects = [...cvProjects].sort((a, b) => projectOrder.indexOf(a.role) - projectOrder.indexOf(b.role));
  const weeks = [...cvPlaces, ...projects, ...cvActivities].flatMap((entry) =>
    entry.weeks ? [{ id: slug(entry.role), name: entry.role, weeks: entry.weeks }] : [],
  );

  return (
    <main className={styles.page}>
      <header className={styles.hero} data-ground="paper">
        <div>
          <h1>{site.name}</h1>
          <p className={styles.lead}>
            Computer science and economics student.{' '}
            <span className={styles.aboutSquares}>
              Every square is one week since I started university in September 2023. The orange one is this week, and the
              small ones are still to come.
            </span>
          </p>
          <p className={styles.actions}>
            <a className="btn-primary" href={site.cvPdf} download="Gokdeniz-Inan-CV.pdf">
              Download CV (PDF)
            </a>
            <a className="btn-ghost" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
        </div>
        <Stage
          scene="life"
          className={styles.life}
          label="A block of squares, one per week from September 2023 to June 2028. Past weeks are solid, future weeks are small dots."
        />
      </header>

      <div className={styles.body} data-chapter data-line="0.55" data-ground="paper">
        <WeekStrip entries={weeks} />
        <Section id="journey" title="Study and research" entries={cvPlaces} />
        <Section id="projects" title="Projects" entries={projects} />
        <Section id="activities" title="Outside the screen" entries={cvActivities} />
      </div>

      <section id="skills" className={styles.skills} data-ground="blue" aria-labelledby="skills-title">
        <h2 id="skills-title">What I work with</h2>
        <dl>
          {cvSkills.map((group) => (
            <div key={group.name}>
              <dt>{group.name}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
          {cvCertificates.map((certificate) => (
            <div key={certificate.name}>
              <dt>Certificate</dt>
              <dd>
                {certificate.name}
                <span>{certificate.by}</span>
              </dd>
            </div>
          ))}
          <div>
            <dt>Off the clock</dt>
            <dd>Music (trumpet, guitar, piano), Latin dance, interface design, financial markets</dd>
          </div>
        </dl>
        <p className={styles.actions}>
          <a className="btn-primary" href={site.cvPdf} download="Gokdeniz-Inan-CV.pdf">
            Download CV (PDF)
          </a>
          <a className="btn-ghost" href={`mailto:${site.email}`}>
            Write to me
          </a>
        </p>
      </section>
    </main>
  );
}
