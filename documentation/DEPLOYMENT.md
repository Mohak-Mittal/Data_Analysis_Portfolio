# Deployment

## GitHub Pages
1. Create a public repository and upload the contents of this folder.
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.

The root `index.html` is self-contained. Also upload `assets/images/` (sharing image and screenshots)
and `resume/` once you add a resume.

For a link preview image on LinkedIn and similar sites, build with your address:

    SITE_URL=https://mohak-mittal.github.io/REPOSITORY/ npm run build

On Windows PowerShell: `$env:SITE_URL="https://..."; npm run build`

## Netlify, Vercel or any static host
Build command `npm run build`, publish directory `dist`.
