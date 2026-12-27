/**
 * `weeks` lights up squares in the CV calendar: `from/to` dates, or `from/now`
 * for something still going on. Leave it out when the dates aren't known.
 */
export type CvEntry = {
  role: string;
  company: string;
  period: string;
  weeks?: string;
  items: string[];
};

export const cvProjects: CvEntry[] = [
  {
    role: "mimir.",
    company: "Self-Hosted E-Book Library — Python, FastAPI, SQLite, Docker",
    period: "Dec 2026",
    weeks: "2026-12-01/now",
    items: [
      "Built a self-hosted e-book library and sync backend uniting Kobo Stock Nickel Sync API (4.38+ OIDC, entitlements, KEPUB delivery), KOReader/CrossPoint KOSync, and OPDS behind a drag-and-drop web UI.",
      "Built a web reader that uses the same KoboSpan positions as a Kobo and asks which position to keep when another device has moved the book.",
      "Automated EPUB-to-KEPUB conversion (kepubify), cover extraction, spine indexing, and partial-MD5 hash matching for both newly uploaded and pre-existing side-loaded books.",
      "Designed a bidirectional DOM-aware EPUB/KEPUB position translator mapping CrossPoint XPaths to KoboSpan anchors via visible-character offsets and spine-shift reconciliation.",
    ],
  },
  {
    role: "CrossPoint Reader & Free-Ink SDK",
    company:
      "Open-Source Pull Requests (under review) — C++, ESP32-C3, ESP-IDF, NimBLE",
    period: "Dec 2026",
    weeks: "2026-12-01/now",
    items: [
      "Implemented BLE HID keyboard support (Free-Ink/freeink-sdk#241, crosspoint-reader#4692): LE Secure Connections with live 6-digit MITM passkey display, Just-Works fallback, RPA identity bonding, Boot Protocol (0x2A22), split-report NKRO bitmap parsing, and 780 passing host unit tests.",
      "Added generic WPA2-Enterprise (802.1X) Wi-Fi support (crosspoint-reader#4693): automatic Enterprise AP detection, PEAP/MSCHAPv2 and EAP-TTLS, optional SD-card CA pinning and RADIUS domain verification, NVS credential isolation, and GoogleTest coverage.",
      "Verified both stacks end-to-end on real Xteink X4 (ESP32-C3) hardware with a Logitech MX Keys S and university eduroam/campus RADIUS infrastructure.",
    ],
  },
  {
    role: "HugSelect Django UI",
    company:
      "Wageningen University — Python, Django, Elasticsearch, Hugging Face",
    period: "Summer 2026",
    weeks: "2026-07-01/2026-09-15",
    items: [
      "Developed an evidence-driven multi-criteria decision-support tool for selecting Hugging Face foundation models.",
      "Connected Django views, Elasticsearch retrieval over 69,000 model records, criterion-level explanations, model comparison, Decision Stress analysis, and PDF decision records.",
      "Validated the release with automated tests, reproducibility checks, and a public package archived on Zenodo.",
      "First author of the HugSelect paper, currently in minor revision at SoftwareX.",
    ],
  },
  {
    role: "Personalized 3D-Printed Shoe Insoles",
    company: "Sabanci University — Rhino3D, Grasshopper, LIDAR, 3D Printing",
    period: "Spring 2025",
    weeks: "2025-02-10/2025-06-15",
    items: [
      "Designed personalized shoe insoles using LIDAR-based foot scanning and parametric modeling.",
      "Developed 3D models in Rhino3D and Grasshopper, optimizing pressure distribution with lattice structures.",
      "Improved comfort and biomechanical support compared to traditional insoles.",
    ],
  },
  {
    role: "SmartCalendar",
    company: "Wageningen University — Java, team project",
    period: "Spring 2026",
    weeks: "2026-02-09/2026-06-28",
    items: [
      "Built a multi-user scheduling system that identifies optimal meeting times from shared calendar data.",
      "Implemented event management features including invitations, notifications, and dynamic updates.",
      "Designed authentication, role-based access, and calendar integration for admin and user workflows.",
    ],
  },
  {
    role: "CarDatabase",
    company: "Database Application — PHP, Python, HTML, SQL",
    period: "2026",
    items: [
      "Built a car database application for managing vehicle records with CRUD operations.",
      "Added search and filtering workflows to make car data easier to browse and maintain.",
      "Worked with database-backed views and backend scripts for data management workflows.",
    ],
  },
  {
    role: "Momentum Grids",
    company: "iOS App & Web Service — SwiftUI, Django, PostgreSQL",
    period: "Jul 2026 — Ongoing",
    weeks: "2026-07-01/now",
    items: [
      "Designed, built and released an iOS habit tracker that shows each habit as a year-long grid; on the App Store since September 2026.",
      "Native SwiftUI app with widgets, Live Activities, Siri shortcuts and offline sync, backed by a Django REST API shared with the web app.",
      "Behaviour-change design without fragile streaks: days can be frozen for illness or travel, and progress stays visible.",
      "Accessibility and localisation: Dynamic Type, VoiceOver, English and Turkish; 1,800+ automated tests and CI-gated releases.",
      "Momentum Terminal: an open-source command-line companion for focus timers and daily habits, synced with the app and the website; one dependency-free Python file, installed with Homebrew.",
    ],
  },
  {
    role: "Music Chord Finder",
    company: "Python CLI — Music Theory, Input Parsing, Pattern Matching",
    period: "2026 — v1 complete, v2 in progress",
    weeks: "2026-07-06/2026-07-21",
    items: [
      "Built a command-line app that identifies basic major, minor, diminished, and augmented chords from user-entered notes.",
      "Implemented note normalization, input validation, interval calculation, and inversion recognition.",
      "Completed Version 1 and started a Version 2 roadmap focused on clearer CLI instructions, repeated input flow, help/exit commands, and improved result formatting.",
    ],
  },
];

export const cvActivities: CvEntry[] = [
  {
    role: "Sabanci Seahawks Ultimate Frisbee Team Player",
    company: "Sabanci University — Istanbul, Turkey",
    period: "Sept 2024 — May 2025",
    weeks: "2024-09-16/2025-05-31",
    items: [
      "Competed and trained as part of the university's Ultimate Frisbee team.",
      "Developed teamwork, strategic thinking, and physical endurance through regular practices.",
    ],
  },
  {
    role: "Student Volunteer",
    company: "Sabanci University Civic Involvement Projects — Istanbul, Turkey",
    period: "Feb 2024 — Jun 2024",
    weeks: "2024-02-12/2024-06-15",
    items: [
      "Delivered educational activities to primary school students on global and daily life topics.",
      "Designed engaging learning experiences through interactive activities and small projects.",
    ],
  },
  {
    role: "Group Leader",
    company: "UniMates",
    period: "Oct 2025 — Jan 2026",
    weeks: "2025-10-01/2026-01-31",
    items: [
      "Led a student initiative supporting incoming students' adaptation to university life.",
      "Organized social events and managed communication channels to build an inclusive community.",
    ],
  },
];
