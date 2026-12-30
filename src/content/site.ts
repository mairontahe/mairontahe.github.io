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
  /** Shown when the role's row is opened. */
  details?: RoleDetails;
};

export type RoleDetails = {
  /** Paragraphs about the team, product and responsibilities. */
  about: string[];
  /** Short skill names, shown as tags. */
  competencies: string[];
  /** Notable results or projects, one sentence each. */
  highlights: string[];
};

export type Certificate = {
  title: string;
  /** Who issued it; omit when unknown. */
  issuer?: string;
  /** When it was earned, such as `Apr 2021`, or a course's span. */
  period: string;
  /** The credential ID; omit until it is known. */
  credentialId?: string;
  /** Where the certificate can be verified. Rows with one show a "Verify" link. */
  url?: string;
};

export type SiteContent = {
  name: { first: string; last: string };
  location: string;
  /** Path or URL of a portrait photo, such as `/portrait.jpg` in `public/`. Omit to show a monogram card. */
  portrait?: string;
  disciplines: Discipline[];
  /**
   * Line breaks (`\n`) in `lead` are shown as separate rows. Phrases in `body` wrapped in `**`
   * are underlined.
   */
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
  certificates: Certificate[];
  /** Tools and techniques, shown in the Experience ribbon. */
  skills: string[];
  contact: {
    heading: string;
    action: string;
    url: string;
    email: string;
    /** A resume PDF in `public/`, linked under the email. Omit to hide the link. */
    resume?: { label: string; url: string };
  };
  socials: { label: string; url: string }[];
};

/** The year shown in copyright notices, read once when the page loads. */
export const copyrightYear = new Date().getFullYear();

/** The page's sections in order; a section's place here is the number shown beside its label. */
export const sections = [
  { id: 'top', label: 'Top' },
  { id: 'about', label: 'About' },
  { id: 'stats', label: 'Stats' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

const linkedIn = 'https://www.linkedin.com/in/mairon-tahe/';

export const site: SiteContent = {
  name: { first: 'Mairon', last: 'Tähe' },
  location: 'Tartu, Estonia',
  portrait: '/portrait.jpg',
  disciplines: [
    {
      title: 'Front End Engineer',
      summary:
        'Over five years of building & improving products with React & TypeScript, from early prototypes to features customers use every day.',
    },
    {
      title: 'Data Operations',
      summary:
        'Data annotation & analytics with a dedicated tool for iterative ML model training; helping establish a dedicated data team to further improve workflows.',
    },
  ],
  bio: {
    lead: "I'm a software engineer from Tartu,\n with 5 years of experience in Product and\n Machine Learning teams.",
    body: [
      "I've built customer-facing products & internal tools behind them, commonly using React, TypeScript & Python. Oftentimes, a feature implementation would include databases, APIs, monitoring & deployments, all of which I'm happy to help with.",
      'Worked on a product discovery platform, with full ownership of its front end for over a year, building micro-frontends embedded in e\u2011commerce websites. Helped to reduce customer integration from **several days to a few hours**. Split a monolithic front end into services that deploy in **5–10 minutes, instead of 30–45**. Products that I contributed to brought retailers positive results, such as **4.8x higher conversion** & **31%\u00a0GMV\u00a0uplift**.',
      'Before that, I was developing & maintaining applications for Identity Verification, data annotation & document database. Most notably, I took an in-house annotation tool from proof of concept to production-ready application & designed how its data was stored. This tool helped **improve accuracy in annotation datasets & ultimately model outputs**, provided trimmed annotation payloads for **faster data fetching vs large file exports**, ultimately improving processes around model training.',
    ],
  },
  stats: [
    { value: 5, suffix: '+', label: 'Years building software' },
    { value: 6, suffix: '+', label: 'Years in Product & Engineering teams' },
    { value: 4, suffix: '', label: 'Roles at Miros & Veriff' },
  ],
  experience: [
    {
      title: 'Front End Engineer',
      company: 'Miros',
      url: 'https://miros.ai',
      period: '2024 – 2025',
      duration: '1 yr 10 mos',
      location: 'Tartu, Estonia (Remote)',
      summary: 'Product development, AI-assisted development, database schema design & CI/CD.',
      details: {
        about: [
          'Built & maintained micro-frontends embedded in e\u2011commerce websites, helping shoppers find the products they are looking for.',
          'Held full ownership of the front end for over a year, from customer integrations to production releases. Helped reduce our side of customer integration from several days to a few hours, partly by making product configuration modular.',
          'Moved the front end to ArgoCD as part of a company-wide migration, with automatic staging releases & on-demand production releases.',
          'Supported the back-end team with database schema changes & migrations. Worked with Product, Design & the machine learning team to build visual proofs of concept for experiments that became products for our customers.',
        ],
        competencies: [
          'Product development',
          'AI-assisted development',
          'Database schema design',
          'TypeScript',
          'React',
          'Figma',
          'PostgreSQL',
          'GraphQL',
          'CI/CD',
          'Monitoring',
          'On-call',
        ],
        highlights: [
          'Contributed to product discovery features that delivered 4.8x higher conversion, a 31% GMV uplift & 30% more repeat customers across different retailers.',
          'Split a monolithic front end into independently deployable services, cutting a typical deployment from 30–45 minutes to 5–10.',
        ],
      },
    },
    {
      title: 'Frontend Developer',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2021 – 2023',
      duration: '2 yrs',
      location: 'Tartu, Estonia',
      summary: 'Product development in the Data Annotation & Verification Tools teams.',
      details: {
        about: [
          'Built & maintained internal tools: annotation tool, document database, Identity Verification apps etc.',
          'Contributed to state-of-the-art ML models: Performed analysis on datasets, wrote documentation around processes & improved database structure for annotations. As a result, models got more accurate, data fetching got faster & hardware requirements were lowered.',
          'Supported Operations teams by developing Identity Verification applications suitable for their needs.',
        ],
        competencies: [
          'Product development',
          'DB schemas & migrations',
          'TypeScript',
          'React',
          'Figma',
          'PostgreSQL',
          'GraphQL',
          'Python',
          'CI/CD',
          'Monitoring',
          'On-call',
        ],
        highlights: [
          'Took the annotation tool from proof of concept to a production tool, first as its main developer and then with a dedicated team. This tool helped the ML & associated teams to save time, increase accuracy in datasets, trimmed payloads for ML & simplified processes.',
          'Designed its database so that annotations could be queried from properly indexed tables and deprecated earlier versions, replacing large file exports. This led to faster processing times, cleaner datasets & streamlined operations.',
        ],
      },
    },
    {
      title: 'Data Annotation Specialist',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2019 – 2021',
      duration: '2 yrs',
      location: 'Tallinn, Estonia',
      summary: 'Data annotation for classification & extraction models.',
      details: {
        about: [
          'Annotated & analysed data for document classification, data extraction & segmentation models, including contributing to document coverage that now spans 12,500+ document types.',
          'Helped set up data-compliant processes for storing, retaining & remotely accessing sensitive training data.',
        ],
        competencies: [
          'Data Annotation',
          'Data Analysis',
          'Data Compliance',
          'MLOps',
          'Python',
          'SQL',
          'Jupyter notebook',
          'Looker / Redash',
        ],
        highlights: [
          'Helped hire, train & organise a new Data Operations team, writing documentation and teaching topics such as databases, annotations, Identity Verification & Fraud detection.',
          'Became sole developer of internal annotation tools, alongside daily work, which led to a full-time engineering role.',
        ],
      },
    },
    {
      title: 'Verification Specialist',
      company: 'Veriff',
      url: 'https://www.veriff.com',
      period: '2019',
      duration: '8 mos',
      location: 'Tallinn, Estonia',
      details: {
        about: ["Verified customers' identities following the company's internal guidelines."],
        competencies: ['Identity Verification'],
        highlights: ['Supported machine learning teams with data annotation projects.'],
      },
    },
  ],
  capabilities: ['Front end', 'Back end & DevOps', 'Machine learning'],
  focus: {
    main: { label: 'Main focus', areas: ['Front end', 'Back end'] },
    familiar: {
      label: 'Also familiar with',
      areas: ['DevOps', 'Machine learning'],
    },
  },
  skills: [
    'React',
    'TypeScript',
    'Figma',
    'GraphQL / REST',
    'PostgreSQL',
    'Python',
    'CI/CD',
    'Docker',
    'MLOps',
    'Agentic workflows',
    'Data analysis',
  ],
  contact: {
    heading: "Let's build something worth remembering.",
    action: 'Connect on LinkedIn',
    url: linkedIn,
    email: 'mairon@murena.io',
    // Add public/resume.pdf, then uncomment to show the "Download resume" link.
    // resume: { label: 'Download resume', url: '/resume.pdf' },
  },
  certificates: [
    {
      title: 'React in-depth: course for experienced JavaScript users',
      issuer: 'Aurora Development OÜ',
      period: 'Sep 2026 – Nov 2026',
    },
    {
      title: 'Typescript - Learn the fundamentals',
      issuer: 'Coursera',
      period: 'Apr 2021',
      credentialId: 'AJHBQFZ8DXQ6',
      url: 'https://www.coursera.org/account/accomplishments/certificate/AJHBQFZ8DXQ6',
    },
  ],
  socials: [{ label: 'LinkedIn', url: linkedIn }],
};
