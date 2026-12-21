import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = 'dist-pages';
const html = fs.readFileSync(`${root}/index.html`, 'utf8');
fs.writeFileSync(`${root}/404.html`, html);
fs.writeFileSync(`${root}/.nojekyll`, '');
for (const dir of fs.readdirSync('app', { withFileTypes: true })) {
  if (dir.isDirectory() && fs.existsSync(`app/${dir.name}/page.tsx`)) {
    fs.mkdirSync(`${root}/${dir.name}`, { recursive: true });
    fs.writeFileSync(`${root}/${dir.name}/index.html`, html);
  }
}

function filesIn(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = path.posix.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(name) : [name.slice(root.length + 1)];
  });
}
const shell = [
  'index.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png',
  'icon-512.png', 'icon-maskable-512.png', ...filesIn(`${root}/assets`),
];
const hash = createHash('sha256');
for (const file of shell) hash.update(fs.readFileSync(`${root}/${file}`));
const version = hash.digest('hex').slice(0, 16);

// Cache only the application shell, never directory data or external requests.
fs.writeFileSync(`${root}/sw.js`, `
const scope = self.registration.scope;
const prefix = 'freshroute-shell:' + scope + ':';
const cacheName = prefix + '${version}';
const shell = ${JSON.stringify(shell)}.map(file => new URL(file, scope).href);
const entry = new URL('index.html', scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(entry, { ignoreVary: true });
      return cached ? new Response(cached.body, { status: 200, headers: cached.headers }) : Response.error();
    }));
  } else if (shell.includes(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(request.url, { ignoreVary: true })) || fetch(request)));
  }
});
`);
