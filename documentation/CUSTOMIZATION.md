# Customization

Run `npm run build` after any change.

| To change | Edit |
| --- | --- |
| Name, titles, intro, about text, links, email, resume path, form endpoint | `src/config/profile.ts` |
| Navigation | `src/config/navigation.ts` |
| Colours | `@theme` in `src/styles/global.css`, `src/config/theme.ts`, `src/three/materials/shaders.ts`, `src/charts/ChartControls/surface.ts` |
| Skills and their levels | `src/data/skills.ts` |
| Education | `src/data/education.ts` |
| Career path and learning stages | `src/data/journey.ts` |
| Datasets | `src/data/analytics.ts` |

## New skill
Add an object to `skills` with `name`, `category`, `level` (`practical`, `developing` or `interest`) and `note`.

## New achievement or certification
Add `{ title, detail, url }` to `profile.achievements`. The block appears once the list is not empty.

## New dataset
Add a `MatrixDataset` (columns and rows of numbers) to `matrixDatasets`. Set `demo: false` and a truthful
`source` only for real data. Visitors can also open their own CSV in the lab; it stays in their browser.

## Resume
Save it as `public/resume/Mohak-Mittal-Resume.pdf`, then build. The buttons become real downloads.
On GitHub Pages, upload the generated `resume/` folder along with `index.html`.

## Contact form
Set `profile.formEndpoint` to a service that accepts a JSON POST. With no endpoint, no form is shown.
