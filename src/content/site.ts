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
  /** Shown when the role's row is opened. Search for "Placeholder" to find text still to write. */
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

export const sections: Section[] = [
  { id: 'top', label: 'Top' },
  { id: 'about', label: 'About' },
  { id: 'stats', label: 'Stats' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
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
    lead: "I'm a software engineer from Tartu with four years of front-end experience in Product and Machine Learning teams.",
    body: [
      'I have owned and maintained three customer-facing products, at times as the sole contributor, and was one of the founding developers of an in-house annotation tool that powered machine learning model training. The work spans microfrontends embedded in e\u2011commerce websites, internal identity verification tools and broader system design, most often in React and TypeScript, with LLM context engineering in recent projects.',
      "I've also spent considerable time on back-end and DevOps work: database schemas, APIs, CI/CD and monitoring. Earlier I worked on ML training cycles, data analytics and annotation workflows, and helped set up a team to streamline machine learning processes.",
      'My goal is to deliver high-quality software, drawing on both front-end and back-end development and a strong foundation in machine learning.',
    ],
  },
  stats: [
    { value: 4, suffix: '+', label: 'Years building software' },
    { value: 6, suffix: '+', label: 'Years in Product and Engineering teams' },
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
      details: {
        about: [
          'Built and maintained microfrontends embedded in e\u2011commerce websites, helping shoppers find the products they are looking for.',
          'Extracted services from a monolithic architecture into standalone systems, so each one carries only the dependencies it needs.',
          'Refactored CI settings, so that each microfrontend could be deployed independently.',
          'Supported the back-end team with database schema changes and migrations. Worked with Product, Design and the machine learning team to build visual proofs of concept for experiments that could become products for our customers.',
        ],
        competencies: [
          'Product development',
          'Context engineering (LLM)',
          'Database schema design',
          'On-call',
          'Typescript',
          'React',
          'Figma',
          'PostgreSQL',
          'GraphQL',
          'CI/CD',
        ],
        highlights: [
          'Owned and maintained three customer-facing products, at times as the sole contributor.',
          "Refactored the microfrontends' configuration into modular settings, making it easy to match each product to a customer's website.",
          'Moved the entire front-end stack to ArgoCD for better control over deployments.',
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
      summary: 'Product development in the Data Annotation and Verification Tools teams.',
      details: {
        about: [
          'As part of the Data Annotation team, developed and maintained the annotation tool that powered iterative machine learning model training.',
          'With the Verification Tools team, built and maintained internal tools supporting identity verification (IDV) processes.',
          'Occasionally worked on data migrations and database schema design.',
        ],
        competencies: [
          'Product development',
          'DB schemas & migrations',
          'On-call',
          'TypeScript',
          'React',
          'Figma',
          'PostgreSQL',
          'GraphQL',
          'Python',
          'CI/CD',
        ],
        highlights: [
          'One of the founding developers of the in-house annotation tool, chosen over open-source alternatives.',
          "Designed and implemented the annotation tool's database architecture, beyond my front-end role.",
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
      summary: 'Data annotation for classification and extraction models.',
      details: {
        about: [
          'Annotated, managed and analyzed data in an iterative machine learning model training cycle, supporting the data scientists.',
        ],
        competencies: [
          'Data Annotation',
          'Data Analysis',
          'Data Compliance',
          'MLOPS',
          'Python',
          'SQL',
          'Jupyter notebook',
          'Looker / Redash',
        ],
        highlights: [
          'Helped form the Data Operations team to further streamline machine learning processes.',
          'Built legally compliant processes around data management.',
          'Grew into the Frontend Developer role, supporting the same teams as an individual contributor.',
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
  capabilities: ['Front-end', 'Back-end & DevOps', 'Machine learning'],
  focus: {
    main: { label: 'Main focus', areas: ['Front-end', 'Back-end'] },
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
