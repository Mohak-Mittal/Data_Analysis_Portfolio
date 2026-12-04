# Setup

Requires Node.js 20 or newer.

    npm install
    npm run dev        # http://localhost:5173, reloads on save
    npm run build      # writes dist/ and the single-file index.html
    npm run preview    # serves dist/ at http://localhost:4173
    npm run typecheck

`npm run typecheck` uses the compact React declarations in `src/types/react-shim.d.ts`.
To use the official ones, install `@types/react` and `@types/react-dom`, then delete that file.

Add `?webgl=off` to the address to preview the no-WebGL fallback.
