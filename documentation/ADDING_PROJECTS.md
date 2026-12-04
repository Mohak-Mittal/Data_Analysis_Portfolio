# Adding projects

Edit `src/data/projects.ts` and add an object:

    {
      ...blank,
      id: 'my-project',               // used in the address: #/projects/my-project
      title: 'My Project',
      category: 'Analysis',
      status: 'completed',            // placeholder | in-progress | completed | planned
      summary: 'One or two sentences.',
      problem: '', dataset: '',
      tools: ['Python'],
      cleaning: [], approach: [], findings: [],
      repoUrl: 'https://github.com/Mohak-Mittal/REPOSITORY',
      motif: 'bars',                  // bars | lines | scatter | grid | orbit
    }

## Dashboard screenshots
Put images in `public/assets/images/`, then add:

    screenshots: [{ src: 'assets/images/dashboard.png', alt: 'What it shows', width: 1600, height: 900 }]

The first screenshot replaces the cover art. The build copies images to `assets/images/` next to the
root `index.html`; upload that folder to GitHub Pages as well.

## Charts
    charts: [{ title: 'Orders by region', unit: 'orders', source: 'Where the numbers come from',
               points: [{ label: 'North', value: 0 }] }]

Only add values and findings from work you actually did.
