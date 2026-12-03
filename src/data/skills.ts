import type { Skill, SkillCategory, SkillLevel } from '../types';

export const categories: SkillCategory[] = ['Programming', 'Data Analytics', 'Web Technologies', 'Additional'];

export const levels: Record<SkillLevel, { label: string; description: string }> = {
  practical: { label: 'Practical', description: 'Used hands-on' },
  developing: { label: 'Developing', description: 'Being strengthened now' },
  interest: { label: 'Interest', description: 'Exploring' },
};

/** Review the `level` of each skill and adjust it to match your own assessment. */
export const skills: Skill[] = [
  { name: 'Python', category: 'Programming', level: 'practical', note: 'Central to my data work, with an interest in automation.' },
  { name: 'C++', category: 'Programming', level: 'practical', note: 'From software and game development.' },
  { name: 'Java', category: 'Programming', level: 'practical', note: 'From software development.' },
  { name: 'Power BI', category: 'Data Analytics', level: 'developing', note: 'Dashboards and reporting, a current training focus.' },
  { name: 'Excel', category: 'Data Analytics', level: 'practical', note: 'Organising, checking and summarising data.' },
  { name: 'Data Cleaning', category: 'Data Analytics', level: 'developing', note: 'Handling gaps, duplicates and inconsistent formats.' },
  { name: 'Data Visualization', category: 'Data Analytics', level: 'developing', note: 'Presenting patterns so they can be acted on.' },
  { name: 'SQL', category: 'Data Analytics', level: 'developing', note: 'An area of continued learning.' },
  { name: 'AI / ML', category: 'Data Analytics', level: 'interest', note: 'An area of interest and continued learning.' },
  { name: 'HTML', category: 'Web Technologies', level: 'practical', note: 'Structure for web interfaces.' },
  { name: 'CSS', category: 'Web Technologies', level: 'practical', note: 'Layout and visual styling.' },
  { name: 'JavaScript', category: 'Web Technologies', level: 'practical', note: 'Interactivity on the web.' },
  { name: 'Blender', category: 'Additional', level: 'practical', note: '3D modelling.' },
  { name: 'Unreal Engine', category: 'Additional', level: 'practical', note: 'Game development.' },
  { name: 'Problem Solving', category: 'Additional', level: 'practical', note: 'Analytical thinking applied across all of the above.' },
];
