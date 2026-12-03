export interface Link { label: string; url: string }

export type ProjectStatus = 'placeholder' | 'in-progress' | 'completed' | 'planned';

export interface Project {
  id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  summary: string;
  /** Leave a field as an empty string / empty list to show an "awaiting details" note. */
  problem: string;
  dataset: string;
  tools: string[];
  cleaning: string[];
  approach: string[];
  findings: string[];
  /** Real screenshots only. Paths are relative to /public, e.g. "assets/images/sales.png". */
  screenshots: { src: string; alt: string; width: number; height: number }[];
  /** Optional real chart values from the project. */
  charts: { title: string; unit: string; source: string; points: { label: string; value: number }[] }[];
  repoUrl: string;
  motif: 'bars' | 'lines' | 'scatter' | 'grid' | 'orbit';
}

export type SkillLevel = 'practical' | 'developing' | 'interest';
export type SkillCategory = 'Programming' | 'Data Analytics' | 'Web Technologies' | 'Additional';

export interface Skill {
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  note: string;
}
