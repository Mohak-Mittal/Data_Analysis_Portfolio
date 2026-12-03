/**
 * CENTRAL PROFILE CONFIGURATION
 * Edit personal information here. Skills live in src/data/skills.ts, education in
 * src/data/education.ts and projects in src/data/projects.ts.
 * Empty strings are treated as "not provided yet" and shown as clear placeholders.
 */
export const profile = {
  name: 'Mohak Mittal',
  firstName: 'Mohak',
  lastName: 'Mittal',
  role: 'Data Analyst',
  professionalTitle: 'Aspiring Data Analyst | Python | Power BI | Data Visualization | Analytical Problem Solving',
  tagline: 'Turning Data Into Decisions.',
  intro:
    'I explore data, uncover meaningful patterns and transform complex information into clear, actionable insights.',
  aboutLead:
    'A computer applications graduate moving deliberately into data analytics, with a builder’s habit of taking a problem apart until it makes sense.',
  about: [
    'I completed a Bachelor of Computer Applications (BCA) and have chosen Data Analytics as my professional direction. I am currently pursuing Data Analytics training at Excellence Technology, Mohali.',
    'My interest is in the path from raw data to a decision: cleaning it, questioning it, visualising it and explaining what it does and does not show. Python and Power BI are at the centre of that work, alongside Excel.',
    'Earlier work in software and game development, with C++, Java, web technologies, Unreal Engine and Blender, is an additional technical strength. It shapes how I structure problems, debug them and think about the person reading the result.',
    'I keep learning continuously, currently building further in SQL and exploring AI and machine learning and automation.',
  ],
  principles: [
    { title: 'Question first', text: 'Define what needs deciding before opening the dataset.' },
    { title: 'Clean with care', text: 'Make every transformation traceable and explainable.' },
    { title: 'Show it clearly', text: 'Choose the chart that makes the honest reading the easy one.' },
  ],
  links: {
    github: 'https://github.com/Mohak-Mittal',
    linkedin: 'https://www.linkedin.com/in/mohak-mittal92/',
  },
  /** Add your public email address, e.g. 'name@example.com'. */
  email: '',
  /** Relative to /public. See public/resume/README.md. */
  resumePath: 'resume/Mohak-Mittal-Resume.pdf',
  /**
   * Contact form: set to a real form endpoint that accepts a JSON POST (e.g. your own API or a
   * form service). While empty, no form is rendered, so nothing can pretend to send.
   */
  formEndpoint: '',
  closing: 'If you are looking for someone who is curious about data and serious about learning, I would like to hear from you.',
  /** Add genuine achievements or certifications only. The block stays hidden while empty. */
  achievements: [] as { title: string; detail: string; url?: string }[],
};
