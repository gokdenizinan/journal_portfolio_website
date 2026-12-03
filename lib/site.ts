export const site = {
  name: 'Gökdeniz İnan',
  title: 'Gökdeniz İnan — Computer Science & Economics, Sabancı University',
  description:
    'Computer Science & Economics student at Sabancı University. Research software at Wageningen University & Research, an iOS app on the App Store, and open-source embedded work.',
  url: 'https://gokdenizinan.com',
  email: 'gokdeniz.inan@sabanciuniv.edu',
  github: 'https://github.com/gokdenizinan',
  linkedin: 'https://www.linkedin.com/in/gokdenizinan/',
  cvPdf: '/cv_gokdeniz.pdf',
  portrait: '/gokdeniz-inan.jpg',
};

export const navItems = [
  { href: '/index.html#research', label: 'Research', match: 'research' },
  { href: '/index.html#work', label: 'Work', match: 'work' },
  { href: '/writings.html', label: 'Writings', match: 'writings' },
  { href: '/music.html', label: 'Music', match: 'music' },
  { href: '/index.html#about', label: 'About', match: 'about' },
  { href: '/cv.html', label: 'CV', match: 'cv' },
] as const;

/** Hash targets on the homepage that the navbar highlights and scrolls to. */
export const homeSections = ['research', 'work', 'about'] as const;
