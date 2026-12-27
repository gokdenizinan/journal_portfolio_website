import Link from 'next/link';
import { HabitDemo, PinTicker, RankControls, RankLabels, TypeDemo } from '@/components/CellDemos';
import { Stage } from '@/components/Stage';
import { projectScenes, writingScenes } from '@/lib/cells/drawings';
import { getOtherProjects, getProjectLinks, projects, type Project } from '@/lib/projects';
import { getLatestFeaturedEssays, getSmallNotes } from '@/lib/writings';
import { site } from '@/lib/site';
import styles from './home.module.css';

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

function findProject(slug: string): Project {
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Project ${slug} is missing from lib/projects.ts`);
  return project;
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <p className={styles.links}>
      {getProjectLinks(project).map((link) =>
        link.external ? (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ) : (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ),
      )}
    </p>
  );
}

export default function HomePage() {
  const hugselect = findProject('hugselect-django-ui');
  const momentum = findProject('momentum-grids');
  const crosspoint = findProject('crosspoint-free-ink');
  const latestWritings = getLatestFeaturedEssays(3);
  const latestNote = getSmallNotes()[0];
  const writings = latestNote ? [...latestWritings, latestNote] : latestWritings;

  return (
    <main className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero} id="home" data-ground="paper">
        <div className={styles.heroCopy}>
          <h1>
            <span>Gökdeniz</span> <span>İnan</span>
          </h1>
          <p className={styles.lead}>
            I study computer science and economics at Sabancı University. I build research software, native apps and
            firmware for small devices, and write about how things work.
          </p>
          <p className={styles.actions}>
            <a href={site.cvPdf} className="btn-primary" download="Gokdeniz-Inan-CV.pdf">
              Download CV
            </a>
            <a href="#research" className="btn-ghost">
              See the work
            </a>
          </p>
          <p className={styles.open}>Open to research internships, summer 2027</p>
        </div>
        <Stage scene="portrait" className={styles.portrait} label="Portrait of Gökdeniz İnan, drawn with small squares.">
          <img src={site.portrait} width={720} height={900} alt="" className={styles.portraitPhoto} />
        </Stage>
        <p className={styles.hint}>
          This portrait and every drawing below are made of the same few thousand squares. Press and hold to blow them
          apart.
        </p>
      </section>

      <section className={styles.chapter} id="research" data-chapter data-ground="yellow" aria-labelledby="hugselect">
        <div className={styles.side}>
          <Stage
            scene="hug"
            className={styles.board}
            label="Drawings made of squares: a smiling face hugging one selected model, a request form with must, should and could, a ranked bar chart, and a paper."
          >
            <RankLabels />
          </Stage>
        </div>
        <div className={styles.beats}>
          <div className={styles.beat} data-beat="hug">
            <Stage scene="hug" className={styles.inline} label="A smiling face hugging one selected model, drawn with squares." />
            <p className={styles.kind}>Research, Wageningen University, 2026</p>
            <h2 id="hugselect">HugSelect</h2>
            <p>
              Hugging Face lists far more models than anyone can compare by hand. HugSelect helps researchers choose,
              working from a snapshot of 69,000 of them.
            </p>
          </div>
          <div className={styles.beat} data-beat="request">
            <Stage scene="request" className={styles.inline} label="A request form made of squares, with one wish marked must, one should and one could." />
            <h3>Say what you need</h3>
            <p>
              You describe the task in your own words and mark what you must, should or could have. Hard limits remove
              models. Softer wishes only change their order.
            </p>
          </div>
          <div className={styles.beat} data-beat="rank">
            <Stage scene="rank" className={styles.inline} label="Five made-up models as bars, ranked.">
              <RankLabels />
            </Stage>
            <h3>Get a short list, with reasons</h3>
            <p>Every place in the ranking can be traced back to a criterion. Change the must-have and see what moves.</p>
            <RankControls />
            <p className={styles.small}>Toy example with five made-up models.</p>
          </div>
          <div className={styles.beat} data-beat="paper">
            <Stage scene="paper" className={styles.inline} label="The first page of a paper, drawn with squares." />
            <h3>Then write it down</h3>
            <p>
              I built the interface and the explanation layer, and I am first author of the software paper, in minor
              revision at <em>SoftwareX</em>. The release has 147 automated tests and is archived on{' '}
              <a href="https://doi.org/10.5281/zenodo.22210820" target="_blank" rel="noopener noreferrer">
                Zenodo
              </a>
              .
            </p>
            <ProjectLinks project={hugselect} />
          </div>
        </div>
      </section>

      <section
        className={`${styles.chapter} ${styles.flip}`}
        id="work"
        data-chapter
        data-ground="ember"
        aria-labelledby="momentum"
      >
        <div className={styles.side}>
          <Stage
            scene="habit"
            className={styles.board}
            label="Drawings made of squares: a phone showing a reading habit with one square per day, a whole year of days, and a pixel-art scene from the app with a soldier facing a bull."
          />
        </div>
        <div className={styles.beats}>
          <div className={styles.beat} data-beat="habit">
            <Stage scene="habit" className={styles.inline} label="A phone showing a reading habit, one square per day." />
            <p className={styles.kind}>iPhone app and web, 2026 to now</p>
            <h2 id="momentum">Momentum Grids</h2>
            <p>Every day you keep a habit fills one square. On its own it doesn&apos;t look like much.</p>
            <HabitDemo />
          </div>
          <div className={styles.beat} data-beat="year">
            <Stage scene="year" className={styles.inline} label="A whole year of days as squares." />
            <h3>A year of them does</h3>
            <p>
              A missed day stays a missed day. It never resets the rest, and days off for illness or travel can be
              frozen, shown here in blue. I designed and built the SwiftUI app, the Django API behind it and more than
              1,800 automated tests.
            </p>
          </div>
          <div className={styles.beat} data-beat="quest">
            <Stage scene="quest" className={styles.inline} label="A pixel-art scene from the app: a soldier facing a bull." />
            <h3>And some of them fight a bull</h3>
            <p>
              Each week is an island with an opponent, and every habit you complete is a strike. This is the real scene
              from the app, one square per pixel. It has been on the App Store since September 2026, in English and
              Turkish.
            </p>
            <ProjectLinks project={momentum} />
          </div>
        </div>
      </section>

      <section className={styles.chapter} data-chapter data-ground="screen" aria-labelledby="crosspoint">
        <div className={styles.side}>
          <Stage
            scene="pin"
            className={styles.board}
            label="An e-paper screen made of squares. It shows a six-digit pairing code, then the text you type, then a Wi-Fi symbol with the word eduroam."
          />
        </div>
        <div className={styles.beats}>
          <div className={styles.beat} data-beat="pin">
            <Stage scene="pin" className={styles.inline} label="An e-paper screen showing a six-digit pairing code." />
            <PinTicker />
            <p className={styles.kind}>Open source, embedded C++, 2026</p>
            <h2 id="crosspoint">CrossPoint &amp; Free-Ink</h2>
            <p>
              Open firmware for small e-paper readers. I taught it to pair with full Bluetooth keyboards, with a fresh
              six-digit code each time.
            </p>
          </div>
          <div className={styles.beat} data-beat="type">
            <Stage scene="type" className={styles.inline} label="An e-paper screen showing the text you type." />
            <h3>So you can type on a book</h3>
            <p>
              Wi-Fi passwords, sync addresses, searches: any text field takes a real keyboard now, with English and
              Turkish layouts.
            </p>
            <TypeDemo />
          </div>
          <div className={styles.beat} data-beat="wifi">
            <Stage scene="wifi" className={styles.inline} label="An e-paper screen showing a Wi-Fi symbol and the word eduroam." />
            <h3>And take it to campus</h3>
            <p>
              University networks don&apos;t use a shared password, so the reader could not join them. I added
              WPA2-Enterprise support and tested it on eduroam with a real device. All three pull requests are open and
              under review.
            </p>
            <ProjectLinks project={crosspoint} />
          </div>
        </div>
      </section>

      <section className={styles.index} data-chapter data-line="0.5" data-ground="blue" aria-labelledby="more">
        <h2 id="more">More things I made</h2>
        <div className={styles.indexGrid}>
          <ul className={styles.rows}>
            {getOtherProjects().map((project) => (
              <li key={project.title} data-beat={projectScenes[project.title] ?? 'book'} data-hover>
                <Stage
                  scene={projectScenes[project.title] ?? 'book'}
                  className={styles.inline}
                  label={`A small drawing for ${project.title}.`}
                />
                <h3>{project.title}</h3>
                <div>
                  <p>{project.description}</p>
                  <p className={styles.tech}>{project.technologies.join(', ')}</p>
                  <ProjectLinks project={project} />
                </div>
              </li>
            ))}
          </ul>
          <div className={styles.indexSide}>
            <Stage scene="book" className={styles.glyph} label="A small drawing for each project in the list." />
          </div>
        </div>
      </section>

      <section
        className={`${styles.index} ${styles.writings}`}
        data-chapter
        data-line="0.5"
        data-ground="paper"
        aria-labelledby="writing"
      >
        <h2 id="writing">Things I wrote down</h2>
        <div className={styles.indexGrid}>
          <div className={styles.indexSide}>
            <Stage scene="airtag" className={styles.glyph} label="A small drawing for each article in the list." />
          </div>
          <ul className={styles.rows}>
            {writings.map((writing) => (
              <li key={writing.slug} data-beat={writingScenes[writing.slug] ?? 'airtag'} data-hover>
                <Stage
                  scene={writingScenes[writing.slug] ?? 'airtag'}
                  className={styles.inline}
                  label={`A small drawing for “${writing.title}”.`}
                />
                <Link href={`/${writing.slug}.html`}>
                  <h3>{writing.title}</h3>
                  <p>{writing.description}</p>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/writings.html" className={styles.all}>
                All writings
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className={styles.about} id="about" data-ground="paper" aria-labelledby="about-title">
        <h2 id="about-title">All the way through</h2>
        <div className={styles.aboutGrid}>
          <div className={styles.aboutCopy}>
            <p>
              I like projects that go from one end to the other: from a research prototype to a tested release, from a
              SwiftUI screen to the API behind it, from a Bluetooth specification to firmware on a real device.
            </p>
            <p>
              Studying computer science and economics together shapes how I work. I care about how a system is built, and
              about the decisions people make with it.
            </p>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>2023 to 2028</dt>
              <dd>
                <strong>Sabancı University, Istanbul</strong>
                BSc Computer Science and Engineering, double major in Economics, minor in Finance. GPA 3.96 / 4.0, High
                Honor every semester.
              </dd>
            </div>
            <div>
              <dt>Summer 2026</dt>
              <dd>
                <strong>Wageningen University &amp; Research</strong>
                Student researcher, Information Technology Group.
              </dd>
            </div>
            <div>
              <dt>Spring 2026</dt>
              <dd>
                <strong>Wageningen University &amp; Research</strong>
                Erasmus exchange semester.
              </dd>
            </div>
          </dl>
        </div>
        <Link href="/cv.html" className="btn-ghost">
          See the full CV, week by week
        </Link>
      </section>

      <section className={styles.end} data-ground="blue" aria-labelledby="end-title">
        <Stage scene="summer" className={styles.summer} label="The year 2027, written in squares." />
        <div className={styles.endCopy}>
          <h2 id="end-title">I&apos;m looking for a research internship for the summer.</h2>
          <a href={`mailto:${site.email}`} className={styles.mail}>
            {site.email}
          </a>
        </div>
      </section>
    </main>
  );
}
