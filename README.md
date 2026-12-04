# Mohak Mittal: Data Analytics Portfolio

**Quick look:** double-click `index.html` in this folder (no install needed).

## Publish on GitHub Pages

1. Create a **public** repository on GitHub.
2. Choose **Add file > Upload files**, drag in everything inside this folder, then commit. GitHub takes up to 100 files per upload, so use two uploads if asked.
   (`index.html` alone is enough to show the site; `assets/images/` adds the sharing image.)
3. Open **Settings > Pages**. Under *Build and deployment* choose **Deploy from a branch**,
   branch **main**, folder **/ (root)**, then **Save**.
4. Wait a few minutes. The address appears on the same page, usually
   `https://mohak-mittal.github.io/REPOSITORY-NAME/`.

After editing anything in `src/`, run `npm run build` to regenerate `index.html`, then upload it again.
The HTML source template is `src/template.html`.

## Develop locally

Requires Node.js 20 or newer.

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production build in dist/
    npm run preview    # http://localhost:4173
    npm run typecheck

Stack: React, TypeScript, Tailwind CSS, D3, esbuild, Lucide icons (via react-icons),
with a custom WebGL engine and custom animation code.
Three.js, React Three Fiber, GSAP, Framer Motion, Recharts and Vite are not used.

Edit personal details in `src/config/profile.ts`, projects in `src/data/projects.ts`,
skills in `src/data/skills.ts`. Resume: see `public/resume/README.md`.
Fonts: Inter is bundled (SIL OFL); Space Grotesk loads from Google Fonts when online.

More guides are in `documentation/`.
