import type { Metadata } from 'next';
import Link from 'next/link';
import { ReadingProgress } from '@/components/ReadingProgress';
import { Stage } from '@/components/Stage';
import { projects } from '@/lib/projects';
import { revealDelay } from '@/lib/styles';

const project = projects.find((item) => item.slug === 'crosspoint-free-ink');

const pullRequests = [
  {
    label: 'crosspoint-reader#4692',
    title: 'Bluetooth keyboard text input and live pairing PIN',
    href: 'https://github.com/crosspoint-reader/crosspoint-reader/pull/4692',
  },
  {
    label: 'crosspoint-reader#4693',
    title: 'WPA2-Enterprise (PEAP / EAP-TTLS, eduroam) Wi-Fi',
    href: 'https://github.com/crosspoint-reader/crosspoint-reader/pull/4693',
  },
  {
    label: 'freeink-sdk#241',
    title: 'LE Secure Connections pairing, Boot Protocol and NKRO keyboards',
    href: 'https://github.com/Free-Ink/freeink-sdk/pull/241',
  },
];

export const metadata: Metadata = {
  title: 'CrossPoint Reader & Free-Ink SDK',
  description:
    project?.description ??
    'Open-source firmware contributions for ESP32-C3 e-readers: Bluetooth keyboard input and eduroam Wi-Fi.',
  alternates: {
    canonical: '/crosspoint-free-ink',
  },
};

export default function CrossPointFreeInkPage() {
  if (!project) {
    throw new Error('CrossPoint project metadata is missing.');
  }

  return (
    <main>
      <ReadingProgress />
      <header className="post-header has-stage" data-ground="screen">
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
            <span className="post-date">Open source · 2026</span>
          </div>
          <h1 className="post-heading reveal-up" style={revealDelay('120ms')}>
            {project.title}
          </h1>
          <p className="post-lede reveal-up" style={revealDelay('180ms')}>
            Bluetooth keyboard input and university Wi-Fi for an open-source e-reader firmware running on the ESP32-C3.
          </p>
          <div className="post-actions reveal-up" style={revealDelay('240ms')}>
            <a href="#status" className="btn-primary">
              View the pull requests 
            </a>
          </div>
          </div>
          <Stage scene="wifi" className="post-stage" label="An e-paper screen made of squares showing a Wi-Fi symbol and the word eduroam." />
        </div>
      </header>

      <article className="post-content">
        <div className="container container-narrow">
          <h2>Overview</h2>
          <p>
            CrossPoint Reader is open-source firmware for small e-paper readers such as the Xteink X4, which runs on an
            ESP32-C3 microcontroller. It builds on the Free-Ink SDK, which provides the hardware layer. I contributed two
            features across both projects: typing on a full Bluetooth keyboard, and joining WPA2-Enterprise networks
            such as eduroam.
          </p>

          <h2>Bluetooth keyboards</h2>
          <p>
            The SDK&apos;s Bluetooth host was built around simple page-turner remotes that pair with &quot;Just
            Works&quot;. Modern full keyboards such as the Logitech MX Keys S expect LE Secure Connections, rotate their
            addresses for privacy, and often send N-key-rollover reports instead of the classic 8-byte boot report.
          </p>
          <p>In the SDK (freeink-sdk#241) I added:</p>
          <ul>
            <li>
              LE Secure Connections with MITM protection: a fresh random 6-digit passkey per pairing, with a Just-Works
              fallback so existing page-turner remotes keep working.
            </li>
            <li>Identity-address bonding, so keyboards that use Resolvable Private Addresses reconnect after sleep.</li>
            <li>
              A preference for the HID Boot Keyboard Input characteristic (0x2A22), plus a Report Map parser that decodes
              NKRO bitmap and variable-offset layouts for keyboards that ignore Protocol Mode.
            </li>
          </ul>
          <p>In the firmware (crosspoint-reader#4692) I used that to:</p>
          <ul>
            <li>Show the live 6-digit pairing PIN in Bluetooth settings while a keyboard is pairing.</li>
            <li>
              Type into any text field, such as Wi-Fi passwords, sync URLs or search, translating HID key usages into
              text with US QWERTY and Turkish Q layouts chosen from the interface language.
            </li>
            <li>Hand the radio from Wi-Fi to Bluetooth while typing, and restore Wi-Fi afterwards.</li>
          </ul>

          <h2>University Wi-Fi (WPA2-Enterprise)</h2>
          <p>
            Campus networks like eduroam use 802.1X authentication rather than a shared password, so the reader could not
            join them. In crosspoint-reader#4693 I added generic WPA2-Enterprise support without hard-coding any
            institution:
          </p>
          <ul>
            <li>Enterprise networks are detected during a scan and prompt for a username and password.</li>
            <li>PEAP/MSCHAPv2 works with no configuration; EAP-TTLS and a custom outer identity are also supported.</li>
            <li>
              An optional trust profile on the SD card adds CA certificate pinning, RADIUS server domain checks and
              certificate time checks.
            </li>
            <li>
              Credentials are stored in the device&apos;s NVS storage and never written to the SD card, and the profile
              and certificates are protected from the web file manager and plugins.
            </li>
          </ul>

          <h2>Verification</h2>
          <p>
            Both stacks are covered by host unit tests that run without hardware (more than 770 checks in the SDK
            keyboard host, plus new GoogleTest suites for the Wi-Fi configuration and protected paths). I also tested
            them on a real Xteink X4: pairing and typing with a Logitech MX Keys S, and joining a university eduroam
            network against its RADIUS server. Two later keyboard fixes (numeric keypad mapping and split-report Shift)
            are host-tested and still waiting for a hardware run.
          </p>

          <h2 id="status">Status</h2>
          <p>
            <strong>Status:</strong> all three pull requests are open and under review (December 2026).
          </p>
          <ul className="pr-list">
            {pullRequests.map((pr) => (
              <li key={pr.href}>
                <a href={pr.href} target="_blank" rel="noopener noreferrer">
                  {pr.label}
                </a>
                <span>{pr.title}</span>
              </li>
            ))}
          </ul>

          <div className="related-link-card">
            <span className="small-note-kicker">Related</span>
            <h2>Reading across devices</h2>
            <p>
              The same e-reader is one of the clients of mimir, my self-hosted e-book library that keeps
              reading progress in sync between Kobo, KOReader/CrossPoint and the browser.
            </p>
            <div className="post-actions related-writing-actions">
              <Link href="https://github.com/gokdenizinan/mimir" className="btn-primary" target="_blank" rel="noopener">
                mimir. on GitHub
              </Link>
              <Link href="/cv.html" className="btn-ghost">
                See it in my CV
              </Link>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
