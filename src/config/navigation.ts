export const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Analytics Lab' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;

/** Sections that don't have their own nav item highlight another one. */
export const navAlias: Record<string, string> = { education: 'journey' };

/** Order in which the background changes formation while scrolling. */
export const sceneSections = ['home', 'about', 'skills', 'projects', 'lab', 'journey', 'education', 'contact'];
