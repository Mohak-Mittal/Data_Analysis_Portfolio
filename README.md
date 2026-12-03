# Mohak Mittal: Data Analytics Portfolio (progress build)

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
