import type { CvEntry } from './cv';

/** Education and research, newest first. Projects and activities live in lib/cv.ts. */
export const cvPlaces: CvEntry[] = [
  {
    role: 'Student Researcher',
    company: 'Wageningen University & Research, Information Technology Group',
    period: 'Summer 2026',
    weeks: '2026-07-01/2026-09-15',
    items: [
      'Built the Django application that turns a request in plain language and MoSCoW priorities into structured criteria, and ranks models from an Elasticsearch snapshot of 69,000 Hugging Face records.',
      'Implemented explainable decision views: criterion-level explanations, comparison, Decision Stress sensitivity analysis and PDF decision records.',
      'Validated the release for reproducibility with automated tests, Docker end-to-end runs and a public package archived on Zenodo.',
      'First author of the HugSelect paper, in minor revision at SoftwareX.',
    ],
  },
  {
    role: 'Erasmus exchange semester',
    company: 'Wageningen University & Research, Netherlands',
    period: 'Spring 2026',
    weeks: '2026-02-09/2026-06-28',
    items: ['Software Engineering, Data and AI Ethics, Statistical Modelling and Data Management, all with grade A.'],
  },
  {
    role: 'BSc Computer Science and Engineering',
    company: 'Sabancı University, Istanbul. Double major in Economics, minor in Finance',
    period: '2023 to 2028',
    weeks: '2023-09-04/2028-06-30',
    items: ['GPA 3.96 / 4.0, High Honor every semester.', 'Half scholarship for academic excellence.'],
  },
  {
    role: 'High school diploma',
    company: 'Izmir Private Turkish College, Marmaris Campus',
    period: '2018 to 2022',
    items: ['Played trumpet in the school band, at school ceremonies and public events.'],
  },
];

export const cvSkills = [
  { name: 'Programming', items: ['Python', 'C++', 'Java', 'SQL', 'R', 'Swift'] },
  {
    name: 'Frameworks and tools',
    items: ['SwiftUI', 'Django', 'FastAPI', 'PostgreSQL', 'MySQL', 'Elasticsearch', 'Docker', 'Git', 'RStudio'],
  },
  { name: 'Design and making', items: ['ArcGIS Pro', 'Rhino3D', 'Grasshopper', '3D printing'] },
  { name: 'Languages', items: ['Turkish (native)', 'English (C1)', 'German (A2)'] },
];

export const cvCertificates = [
  { name: "CS50's Introduction to Programming with Python", by: 'Harvard University' },
  { name: 'Financial Markets', by: 'Yale University, Coursera' },
];
