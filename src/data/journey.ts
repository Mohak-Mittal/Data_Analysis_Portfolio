/** Career journey shown as the 3D path in "About". No dates on purpose; add real ones if you wish. */
export const careerPath = [
  { id: 'bca', title: 'Computer Applications', tag: 'Completed', text: 'Completed a Bachelor of Computer Applications (BCA).' },
  { id: 'dev', title: 'Software & Game Development', tag: 'Additional strength', text: 'Experience with C++, Java, HTML, CSS, JavaScript, Unreal Engine and Blender.' },
  { id: 'shift', title: 'A Turn Toward Data', tag: 'Direction', text: 'Chose Data Analytics as my professional career direction.' },
  { id: 'training', title: 'Data Analytics Training', tag: 'Current', text: 'Pursuing professional training at Excellence Technology, Mohali.' },
  { id: 'next', title: 'What Comes Next', tag: 'Ongoing', text: 'Continuing with SQL, AI and machine learning, and automation.' },
];

/** Learning journey. `stage` is a qualitative step (index into `stages`), not a percentage. */
export const stages = ['Exploring', 'Learning', 'Practising', 'Applying'];

export const learning = [
  { topic: 'Python', stage: 2, focus: 'Using Python for data analysis and automation.', next: 'Document analysis work as public case studies.' },
  { topic: 'Data Analytics', stage: 1, focus: 'Professional training in progress at Excellence Technology.', next: 'Apply each concept to a complete dataset.' },
  { topic: 'Power BI', stage: 2, focus: 'Building dashboards and clear visual reporting.', next: 'Publish dashboard walkthroughs with screenshots.' },
  { topic: 'SQL', stage: 1, focus: 'Continued learning in querying and shaping data.', next: 'Practise on multi-table questions.' },
  { topic: 'AI and Machine Learning', stage: 0, focus: 'An area of interest I am exploring.', next: 'Strengthen the statistics underneath it.' },
];
