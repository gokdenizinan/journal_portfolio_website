import type { Metadata } from 'next';
import Link from 'next/link';
import { MomentumTerminalWindow } from '@/components/MomentumTerminalWindow';
import { ReadingProgress } from '@/components/ReadingProgress';
import { Stage } from '@/components/Stage';
import { projects } from '@/lib/projects';
import { revealDelay } from '@/lib/styles';

const project = projects.find((item) => item.slug === 'momentum-grids');

const stack = [
  {
    title: 'iPhone and iPad app',
    note: 'Native Swift, iOS 17+',
    items: ['SwiftUI', 'WidgetKit widgets', 'Live Activities', 'App Intents and Siri', 'StoreKit 2', 'Sign in with Apple and Google', 'Offline sync'],
  },
  {
    title: 'Backend and API',
    note: 'One service for the app, widgets and web',
    items: ['Django', 'REST API', 'PostgreSQL (Neon)', 'Vercel', 'Server-side subscription checks'],
  },
  {
    title: 'Quality and reach',
    note: 'Shipped through review, not just built',
    items: ['GitHub Actions CI', 'Preview → production releases', 'English and Turkish', 'Dynamic Type and VoiceOver', 'No ads or trackers'],
  },
];

const stats = [
  { value: 'Sep 2026', label: 'First App Store release' },
  { value: '1,800+', label: 'Automated tests, server and iOS' },
  { value: '640+', label: 'Commits, July – November 2026' },
];

export const metadata: Metadata = {
  title: 'Momentum Grids',
  description:
    'An iOS habit tracker that shows each habit as a year-long grid: a SwiftUI app, a Django REST API and a tested release process, on the App Store since September 2026.',
  alternates: {
    canonical: '/momentum-grids',
  },
};

export default function MomentumGridsPage() {
  if (!project) {
    throw new Error('Momentum Grids project metadata is missing.');
  }

  return (
    <main>
      <ReadingProgress />
      <header className="post-header has-stage" data-ground="ember">
        <div className="container">
          <div>
          <a href="/index.html#work" className="back-link reveal-up" style={revealDelay('0ms')}>
            Back to projects
          </a>
          <div className="post-header-meta reveal-up" style={revealDelay('60ms')}>
            {project.technologies.map((technology) => (
              <span className="post-tag" key={technology}>
                {technology}
              </span>
            ))}
            <span className="post-date">Product · 2026 – present</span>
          </div>
          <h1 className="post-heading reveal-up" style={revealDelay('120ms')}>
            {project.title}
          </h1>
          <p className="post-lede reveal-up" style={revealDelay('180ms')}>
            A habit tracker that shows each habit as a year-long grid. I designed, built and shipped it end to end: the
            SwiftUI app, the Django API behind it, and the release process.
          </p>
          <div className="post-actions reveal-up" style={revealDelay('240ms')}>
            {project.appStoreUrl ? (
              <Link href={project.appStoreUrl} className="btn-primary" target="_blank" rel="noopener">
                View on the App Store
              </Link>
            ) : null}
            <Link href={project.liveUrl ?? 'https://momentumgrids.com/'} className="btn-ghost" target="_blank" rel="noopener">
              Open the web app
            </Link>
          </div>
          </div>
          <Stage scene="year" className="post-stage" label="A year of days as squares: orange for completed, blue for frozen, dark for missed." />
        </div>
      </header>

      <article className="post-content">
        <div className="container container-narrow">
          <div className="post-phone-pair">
            <figure>
              <img
                src="/projects/momentum-grids-quest.jpg"
                width={598}
                height={1300}
                alt="Home screen with a pixel-art weekly quest, 'The cattle of the Sun', showing health and XP bars and the week's progress above today's habits."
              />
              <figcaption>Home: the weekly quest above today&apos;s habits.</figcaption>
            </figure>
            <figure>
              <img
                src="/projects/momentum-grids-habit.jpg"
                width={598}
                height={1300}
                alt="Habit detail for Morning pages with streak, yearly total and a six-month grid of completed days."
              />
              <figcaption>Habit detail: the grid makes the pattern visible.</figcaption>
            </figure>
          </div>

          <h2>The problem</h2>
          <p>
            Building a habit happens in small moments, so progress is hard to see while you are in the middle of it. A
            missed day can feel bigger than a week of effort, and most trackers make it worse by resetting a streak to
            zero.
          </p>

          <h2>What I built</h2>
          <div className="post-stack">
            {stack.map((group) => (
              <section key={group.title}>
                <h3>{group.title}</h3>
                <p>{group.note}</p>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <h2 id="terminal">Momentum Terminal</h2>
          <p>
            Most of my studying happens at a laptop, so I also built a companion command-line app. I pick a course,
            start a focus timer from the terminal, and the session is saved to the same account as the iPhone app and
            the website: a timer started here shows up on the phone, and the other way round.
          </p>
          <MomentumTerminalWindow />
          <ul>
            <li>
              <strong>One file, no dependencies.</strong> A single Python 3.9+ script using only the standard library,
              installed with Homebrew on macOS and Linux.
            </li>
            <li>
              <strong>Same API as the app.</strong> It talks to the Django REST API behind the iOS app, so focus
              sessions per course and habit logs stay in one place.
            </li>
            <li>
              <strong>Browser sign-in.</strong> The terminal shows a short code that is approved in the
              browser; refresh tokens are rotated under a file lock so two commands never race. 255 automated tests.
            </li>
          </ul>
          <p>
            <code className="terminal-install">brew install gokdenizinan/tap/momentum</code>
            <br />
            <Link
              href="https://github.com/gokdenizinan/momentum-cli"
              className="text-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              Source code on GitHub
            </Link>
          </p>

          <h2>Design decisions</h2>
          <ul>
            <li>
              <strong>No fragile streaks.</strong> Days can be frozen for illness or travel, and the year grid keeps the
              work visible after a gap instead of resetting it.
            </li>
            <li>
              <strong>Habits that fit real routines.</strong> Yes/no habits, counted habits such as glasses of water or
              pages read, and routines that chain one habit after another.
            </li>
            <li>
              <strong>A quest to keep it playful.</strong> Each week is an island with a challenge; every habit completed
              that day counts as a strike, and progress earns levels and XP.
            </li>
            <li>
              <strong>Accessible and localised from the start.</strong> Dynamic Type, VoiceOver, and full English and
              Turkish versions across the app, widgets and Siri shortcuts.
            </li>
          </ul>

          <h2>In numbers</h2>
          <ul className="post-stats">
            {stats.map((stat) => (
              <li key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>

          <div className="related-link-card">
            <span className="small-note-kicker">Try it</span>
            <h2>Start with one square</h2>
            <p>
              Pick one habit you would like to make more consistent, record it for a few weeks, and let the grid show
              the progress that is easy to miss day by day.
            </p>
            <div className="post-actions related-writing-actions">
              {project.appStoreUrl ? (
                <Link href={project.appStoreUrl} className="btn-primary" target="_blank" rel="noopener">
                  Get the iOS app
                </Link>
              ) : null}
              <Link href={project.liveUrl ?? 'https://momentumgrids.com/'} className="btn-ghost" target="_blank" rel="noopener">
                Try it on the web
              </Link>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
