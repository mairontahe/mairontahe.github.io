// Every visible piece of portfolio copy lives here. Components only render it.
// Sourced from the owner's LinkedIn profile; LinkedIn is the main point of contact.

export type Discipline = {
  title: string;
  summary: string;
};

export type Stat = {
  value: number;
  suffix: string;
  label: string;
};

export type Role = {
  title: string;
  company: string;
  /** The company's website. Rows without one are not links. */
  url?: string;
  period: string;
  duration: string;
  location?: string;
  summary?: string;
};

export type Section = {
  id: string;
  label: string;
};

export type SiteContent = {
  name: { first: string; last: string };
  location: string;
  /** Path or URL of a portrait photo, such as `/portrait.jpg` in `public/`. Omit to show a monogram card. */
  portrait?: string;
  disciplines: Discipline[];
  bio: { lead: string; body: string[] };
  stats: Stat[];
  experience: Role[];
  /** Broad areas of practice, shown in the footer. */
  capabilities: string[];
  /**
   * About's focus details: the main areas of work, and areas known well enough to contribute to
   * but not in depth.
   */
  focus: {
    main: { label: string; areas: string[] };
    familiar: { label: string; areas: string[] };
  };
  /** Tools and techniques, shown in the Experience ribbon. */
  skills: string[];
  contact: { heading: string; action: string; url: string };
  socials: { label: string; url: string }[];
};

/** The year shown in copyright notices, read once when the page loads. */
export const copyrightYear = new Date().getFullYear();

export const sections: Section[] = [
  { id: 'top', label: 'Top' },
  { id: 'about', label: 'About' },
  { id: 'stats', label: 'Stats' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

const linkedIn = 'https://www.linkedin.com/in/mairon-tahe/';

export const site: SiteContent = {
  name: { first: 'Mairon', last: 'Tähe' },
  location: 'Tartu, Estonia / Remote',
  portrait: '/portrait.jpg',
  disciplines: [
    {
      title: 'Front End Engineer',
      summary:
        'Four years of building and improving products with React and TypeScript, contributing to broader system design and AI-related context engineering.',
    },
    {
      title: 'Data Operations',
      summary:
        'ML training cycles, data analytics and annotation workflow development, including helping establish a team focused on streamlining machine learning processes.',
    },
  ],
  bio: {
    lead: "I'm a software engineer from Tartu, with past experience in product development and machine learning teams.",
    body: [
      'Over the past four years I have built and improved products, developing front-end solutions while contributing to broader system design, occasionally including context engineering.  experience is in Identity Verification and E-commerce.',
      'I have also spent considerable time on back-end and DevOps work: designing database schemas, APIs, CI/CD and monitoring.',
      'My goal is to deliver high-quality software, drawing on both front-end and back-end development and a strong foundation in machine learning.',
    ],
  },
  stats: [
    { value: 4, suffix: '+', label: 'Years building software' },
    { value: 6, suffix: '+', label: 'Years in product and ML teams' },
    { value: 4, suffix: '', label: 'Roles at Miros and Veriff' },
  ],
  experience: [
    {
      title: 'Front End Engineer',
      company: 'Miros',
      url: 'https://miros.ai',
      period: '2024 – 2025',
      duration: '1 yr 10 mos',
      location: 'Tartu, Estonia (Remote)',
      summary: 'Product development, context engineering, database schema design and CI/CD.',
    },
    {
      title: 'Frontend Developer',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2021 – 2023',
      duration: '2 yrs',
      location: 'Tartu, Estonia',
      summary: 'Product development in the Data Annotation and Verification Tools team.',
    },
    {
      title: 'Data Annotation Specialist',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2019 – 2021',
      duration: '2 yrs',
      location: 'Tallinn, Estonia',
      summary: 'Annotation dataset management, data analysis and optimizing ML training processes.',
    },
    {
      title: 'Verification Specialist',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2019',
      duration: '8 mos',
      location: 'Tallinn, Estonia',
    },
  ],
  capabilities: ['Front-end', 'Back-end & DevOps', 'Machine learning'],
  focus: {
    main: { label: 'Main focus', areas: ['Front-end', 'Back-end'] },
    familiar: { label: 'Also familiar with', areas: ['DevOps', 'Machine learning'] },
  },
  skills: [
    'React',
    'TypeScript',
    'GraphQL',
    'PostgreSQL',
    'Python',
    'SQL',
    'CI/CD',
    'Figma',
    'Context engineering',
    'MLOps',
    'Data analysis',
  ],
  contact: {
    heading: "Let's build something worth remembering.",
    action: 'Connect on LinkedIn',
    url: linkedIn,
  },
  socials: [{ label: 'LinkedIn', url: linkedIn }],
};
