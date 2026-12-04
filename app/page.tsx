import Link from 'next/link';
import { FeaturedProjects, OtherProjects } from '@/components/ProjectList';
import { SectionHeader } from '@/components/SectionHeader';
import { SmallNoteCard } from '@/components/SmallNoteCard';
import { WritingCard } from '@/components/WritingCard';
import { revealDelay } from '@/lib/styles';
import { getLatestFeaturedEssays, getSmallNotes } from '@/lib/writings';
import { site } from '@/lib/site';

const heroFacts = [
  { value: 'SoftwareX', label: 'First-author paper, in minor revision' },
  { value: 'Wageningen', label: 'Student researcher, summer 2026' },
  { value: 'App Store', label: 'Momentum Grids, live since Sept 2026' },
  { value: '3.96 / 4.0', label: 'GPA, High Honor every semester' },
];

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  image: `${site.url}${site.portrait}`,
  email: `mailto:${site.email}`,
  description: site.description,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Sabancı University' },
  sameAs: [site.github, site.linkedin],
};

export default function HomePage() {
  const latestWritings = getLatestFeaturedEssays(3);
  const latestNote = getSmallNotes()[0];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
      />

      <section className="hero" id="home">
        <div className="hero-inner">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="hero-status reveal-up" style={revealDelay('0ms')}>
                Open to research internships, summer 2027
              </p>
              <h1 className="hero-name reveal-up" style={revealDelay('60ms')}>
                {site.name}
              </h1>
              <p className="hero-lead reveal-up" style={revealDelay('120ms')}>
                I study <strong>Computer Science &amp; Engineering</strong>, with a double major in{' '}
                <strong>Economics</strong>, at Sabancı University. I build research software, native apps and
                embedded tools, and write about how systems work.
              </p>
              <div className="hero-cta reveal-up" style={revealDelay('180ms')}>
                <a href={site.cvPdf} className="btn-primary" download="Gokdeniz-Inan-CV.pdf">
                  Download CV <span aria-hidden="true">↓</span>
                </a>
                <a href="#work" className="btn-ghost">
                  Selected work
                </a>
              </div>
              <ul className="hero-links reveal-up" style={revealDelay('240ms')}>
                <li>
                  <a href={site.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
              </ul>
            </div>
            <figure className="hero-photo reveal-up" style={revealDelay('120ms')}>
              <img src={site.portrait} width={720} height={900} alt={`Portrait of ${site.name}`} />
            </figure>
          </div>
          <ul className="hero-facts reveal-up" style={revealDelay('300ms')}>
            {heroFacts.map((fact) => (
              <li key={fact.value}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="research">
        <div className="container">
          <SectionHeader label="Research & Education" href="/cv.html" linkLabel="Full CV →" />
          <ol className="timeline-list">
            <li className="timeline-item reveal-up">
              <p className="timeline-when">Summer 2026</p>
              <div className="timeline-body">
                <h3>Student Researcher</h3>
                <p className="timeline-org">Information Technology Group, Wageningen University &amp; Research</p>
                <p>
                  Worked on HugSelect, a decision-support tool for choosing Hugging Face foundation models. I built its
                  interface and explanation layer and validated the reproducible release.
                </p>
                <div className="timeline-pub">
                  <span className="pub-badge">Paper</span>
                  <div>
                    <p className="pub-title">
                      HugSelect: An Evidence-Driven Multi-Criteria Decision-Support Tool for Hugging Face Model
                      Selection
                    </p>
                    <p className="pub-authors">
                      <strong>G. İnan</strong>, A. C. Adalı, K. E. Bennin, B. Tekinerdogan, S. Farshidi
                    </p>
                    <p className="pub-venue">
                      First-author software paper, <em>SoftwareX</em>, in minor revision · Software on Zenodo:{' '}
                      <a href="https://doi.org/10.5281/zenodo.22210820" target="_blank" rel="noopener noreferrer">
                        10.5281/zenodo.22210820
                      </a>
                    </p>
                  </div>
                </div>
                <div className="timeline-links">
                  <Link href="/hugselect-django-ui.html">Case study →</Link>
                  <a href="https://github.com/gokdenizinan/hugselect-django-ui" target="_blank" rel="noopener noreferrer">
                    Code ↗
                  </a>
                </div>
              </div>
            </li>
            <li className="timeline-item reveal-up">
              <p className="timeline-when">Spring 2026</p>
              <div className="timeline-body">
                <h3>Erasmus Exchange Semester</h3>
                <p className="timeline-org">Wageningen University &amp; Research, Netherlands</p>
              </div>
            </li>
            <li className="timeline-item reveal-up">
              <p className="timeline-when">2023 – 2028</p>
              <div className="timeline-body">
                <h3>BSc Computer Science &amp; Engineering, double major in Economics</h3>
                <p className="timeline-org">Sabancı University, Istanbul · Minor in Finance</p>
                <p className="timeline-facts">
                  <span>GPA 3.96 / 4.0</span>
                  <span>High Honor every semester</span>
                  <span>Half scholarship for academic excellence</span>
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section section-dark" id="work">
        <div className="container">
          <SectionHeader label="Selected Work" light />
          <FeaturedProjects />
          <OtherProjects />
        </div>
      </section>

      <section className="section" id="writings-preview">
        <div className="container">
          <SectionHeader label="Latest Writings" href="/writings.html" linkLabel="View all →" />
          <div className="posts-grid">
            {latestWritings.map((writing) => (
              <WritingCard key={writing.slug} writing={writing} />
            ))}
          </div>
        </div>
      </section>

      <section className="section small-notes-preview">
        <div className="container">
          <SectionHeader label="Small Notes" href="/writings.html#small-notes" linkLabel="View notes →" />
          <div className="small-notes-grid">{latestNote ? <SmallNoteCard note={latestNote} /> : null}</div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <div className="about-grid">
            <div className="about-left">
              <span className="section-label">About</span>
              <h2 className="about-title">
                Curious about
                <br />
                <em>how things work.</em>
              </h2>
            </div>
            <div className="about-right">
              <p>
                I like projects that go all the way through: from a research prototype to a tested, reproducible
                release; from a SwiftUI screen to the Django API behind it; from a Bluetooth specification to firmware
                running on a real device.
              </p>
              <p>
                Studying computer science and economics together shapes how I work: I care about how a system is built
                and about the decisions people make with it. Alongside code, I write explainers on everyday technology
                and notes on music theory.
              </p>
              <p>
                I&apos;m based in <strong>Istanbul</strong> and looking for <strong>research internships for summer
                2027</strong>. Email is the quickest way to reach me.
              </p>
              <div className="about-links">
                <a href={`mailto:${site.email}`} className="btn-primary">
                  Email me
                </a>
                <Link href="/cv.html" className="btn-ghost">
                  View CV
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
