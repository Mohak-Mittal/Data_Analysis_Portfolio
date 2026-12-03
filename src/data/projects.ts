import type { Project } from '../types';
import { profile } from '../config/profile';

/**
 * PROJECT DATA
 * Add a project by adding an object to this array (see documentation/ADDING_PROJECTS.md).
 * Empty fields render as "awaiting details" notes. Never fill them with invented results.
 * Leave repoUrl empty until a real repository exists.
 */
const blank = { problem: '', dataset: '', cleaning: [], approach: [], findings: [], screenshots: [], charts: [], repoUrl: '' };

export const projects: Project[] = [
  {
    ...blank,
    id: 'power-bi-marketing-dashboard',
    title: 'Power BI Marketing Analytics Dashboard',
    category: 'Business intelligence',
    status: 'placeholder',
    summary: 'Entry reserved for a Power BI dashboard on marketing data. Case study details are still to be added.',
    tools: ['Power BI'],
    motif: 'bars',
  },
  {
    ...blank,
    id: 'python-data-analysis',
    title: 'Python Data Analysis Projects',
    category: 'Python',
    status: 'placeholder',
    summary: 'Entry reserved for analysis work written in Python. Case study details are still to be added.',
    tools: ['Python'],
    motif: 'lines',
  },
  {
    ...blank,
    id: 'sales-data-analysis',
    title: 'Sales Data Analysis',
    category: 'Analysis',
    status: 'placeholder',
    summary: 'Entry reserved for a sales analysis. Dataset, method and findings are still to be added.',
    tools: ['Excel', 'Power BI'],
    motif: 'grid',
  },
  {
    ...blank,
    id: 'data-cleaning-eda',
    title: 'Data Cleaning and Exploratory Analysis',
    category: 'Data preparation',
    status: 'placeholder',
    summary: 'Entry reserved for a cleaning and exploratory analysis walkthrough. Details are still to be added.',
    tools: ['Python', 'Excel'],
    motif: 'scatter',
  },
  {
    ...blank,
    id: 'future-analytics',
    title: 'Future Analytics Projects',
    category: 'Roadmap',
    status: 'planned',
    summary: 'Space for what comes next, with SQL and AI/ML among the areas I am continuing to learn.',
    tools: ['SQL', 'Python'],
    motif: 'orbit',
  },
];

export const fallbackRepo = profile.links.github;

export const statusLabel: Record<Project['status'], string> = {
  placeholder: 'Details pending',
  'in-progress': 'In progress',
  completed: 'Completed',
  planned: 'Planned',
};
