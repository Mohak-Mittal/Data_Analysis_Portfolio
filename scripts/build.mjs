/** Build, dev server and preview server (esbuild + Tailwind CSS compiler). */
import * as esbuild from 'esbuild';
import { compile } from 'tailwindcss';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const mode = process.argv[2] ?? 'build';
const dev = mode === 'dev';
const out = path.join(root, dev ? '.dev' : 'dist');
const port = Number(process.env.PORT) || (mode === 'preview' ? 4173 : 5173);

async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : path.join(dir, e.name))))).flat();
}

async function css() {
  const compiler = await compile(await readFile(path.join(root, 'src/styles/global.css'), 'utf8'), {
    base: path.join(root, 'src/styles'),
    loadStylesheet: async (id, base) => {
      const file = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: await readFile(file, 'utf8') };
    },
  });
  const sources = (await files(path.join(root, 'src'))).filter((f) => f.endsWith('.tsx'));
  const candidates = new Set();
  for (const f of sources) for (const t of (await readFile(f, 'utf8')).split(/[\s"'`<>{}=;]+/)) if (t) candidates.add(t);
  const result = compiler.build([...candidates]);
  return (await esbuild.transform(result, { loader: 'css', minify: !dev })).code;
}

async function build() {
  const started = Date.now();
  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, 'assets'), { recursive: true });
  await cp(path.join(root, 'public'), out, { recursive: true, filter: (f) => !f.endsWith('README.md') });

  const { profile } = await loadProfile();
  const hasResume = existsSync(path.join(root, 'public', profile.resumePath));

  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: ['src/main.tsx'],
    bundle: true, splitting: true, format: 'esm', target: 'es2022', jsx: 'automatic',
    outdir: path.join(out, 'assets/js'),
    entryNames: '[name]-[hash]', chunkNames: 'chunk-[hash]',
    minify: !dev, sourcemap: dev, metafile: true, legalComments: 'none',
    define: { 'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production'), __HAS_RESUME__: String(hasResume) },
    logLevel: 'warning',
  });
  const entry = Object.entries(result.metafile.outputs).find(([, o]) => o.entryPoint === 'src/main.tsx')[0];

  const style = await css();
  const cssName = `app-${createHash('sha256').update(style).digest('hex').slice(0, 8)}.css`;
  await writeFile(path.join(out, 'assets', cssName), style);

  const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '/') : '';
  let html = (await readFile(path.join(root, 'src/template.html'), 'utf8'))
    .replace('%CSS%', `assets/${cssName}`)
    .replace('%JS%', path.relative(out, path.resolve(root, entry)).split(path.sep).join('/'))
    .replaceAll('%SITE_URL%', site);
  if (site) html = html.replace('</head>', `  <link rel="canonical" href="${site}" />\n    <meta property="og:url" content="${site}" />\n  </head>`);
  if (dev) html = html.replace('</body>', `<script>new EventSource('/__reload').onmessage=()=>location.reload()</script></body>`);
  await writeFile(path.join(out, 'index.html'), html);

  if (!dev) await standalone(style, hasResume, profile);

  console.log(`Built ${path.basename(out)}/ in ${Date.now() - started} ms. Resume: ${hasResume ? 'found' : 'not added yet'}.`);
}

/** Self-contained index.html in the project root: works on GitHub Pages and by double-click. */
async function standalone(style, hasResume, profile) {
  const bundle = await esbuild.build({
    absWorkingDir: root, entryPoints: ['src/main.tsx'], bundle: true, format: 'iife', target: 'es2022', jsx: 'automatic',
    minify: true, write: false, outdir: 'unused', legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"', __HAS_RESUME__: String(hasResume) },
  });
  let inline = style;
  for (const [match, name] of style.matchAll(/url\(["']?fonts\/([\w-]+\.woff)["']?\)/g)) {
    const data = await readFile(path.join(root, 'public/assets/fonts', name));
    inline = inline.replace(match, () => `url(data:font/woff;base64,${data.toString('base64')})`);
  }
  const js = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const icon = `data:image/svg+xml,${encodeURIComponent(await readFile(path.join(root, 'public/favicon.svg'), 'utf8'))}`;
  const html = (await readFile(path.join(root, 'src/template.html'), 'utf8'))
    .replace(/\s*<link rel="preload"[^>]*>/, '')
    .replace('href="favicon.svg"', () => `href="${icon}"`)
    .replace('<link rel="stylesheet" href="%CSS%" />', () => `<style>${inline}</style>`)
    .replace('<script type="module" src="%JS%"></script>', () => `<script>${js}</script>`)
    .replaceAll('%SITE_URL%', '');
  await writeFile(path.join(root, 'index.html'), html);
  // Images are separate files, so mirror them next to the root index.html.
  await cp(path.join(root, 'public/assets/images'), path.join(root, 'assets/images'), { recursive: true, filter: (f) => !f.endsWith('README.md') });
  // GitHub Pages serves the repository root, so the resume must exist there too.
  if (hasResume) {
    await mkdir(path.join(root, path.dirname(profile.resumePath)), { recursive: true });
    await cp(path.join(root, 'public', profile.resumePath), path.join(root, profile.resumePath));
  }
}

async function loadProfile() {
  const r = await esbuild.build({ absWorkingDir: root, entryPoints: ['src/config/profile.ts'], bundle: true, format: 'esm', write: false });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`);
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain', '.json': 'application/json', '.map': 'application/json', '.glb': 'model/gltf-binary' };
const clients = new Set();

function serve() {
  createServer(async (req, res) => {
    try {
      const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (dev && url === '/__reload') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
        res.write('\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
      }
      let file = path.join(out, path.normalize(url));
      if (file !== out && !file.startsWith(out + path.sep)) { res.writeHead(403).end(); return; }
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); }
  }).listen(port, () => console.log(`${dev ? 'Dev' : 'Preview'} server: http://localhost:${port}`));
}

if (mode === 'preview') {
  if (!existsSync(path.join(out, 'index.html'))) { console.error('No build found. Run `npm run build` first.'); process.exit(1); }
  serve();
} else if (dev) {
  await build().catch((e) => console.error(e.message));
  serve();
  let timer, running = Promise.resolve();
  const changed = () => { clearTimeout(timer); timer = setTimeout(() => { running = running.then(build).then(() => clients.forEach((c) => c.write('data: reload\n\n'))).catch((e) => console.error(e.message)); }, 150); };
  for (const dir of ['src', 'public']) watch(path.join(root, dir), { recursive: true }, changed);
} else {
  await build();
}
