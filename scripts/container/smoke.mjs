// Smoke-tests a built portfolio image: starts it the way a host would (read-only, non-root,
// no capabilities), then checks the served pages, caching and security headers.
// Usage: node scripts/container/smoke.mjs <image>
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const image = process.argv[2];
if (!image) {
  console.error('Usage: node scripts/container/smoke.mjs <image>');
  process.exit(2);
}

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

const container = docker(
  'run',
  '--detach',
  '--read-only',
  '--tmpfs',
  '/tmp:size=16m',
  '--cap-drop',
  'ALL',
  '--security-opt',
  'no-new-privileges:true',
  '--publish',
  '127.0.0.1::8080',
  image,
);

async function waitForHealth(base) {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      if ((await fetch(`${base}/healthz`)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('The container did not become healthy within 10 seconds.');
}

try {
  const port = docker('port', container, '8080/tcp').split('\n')[0].split(':').at(-1);
  const base = `http://127.0.0.1:${port}`;
  await waitForHealth(base);

  assert.equal(docker('exec', container, 'id', '-u'), '1000', 'runs as UID 1000');

  const home = await fetch(base);
  assert.equal(home.status, 200, 'home page is served');
  const html = await home.text();
  assert.match(html, /<div id="root"><\/div>/, 'home page is the built app');
  assert.equal(home.headers.get('cache-control'), 'no-cache', 'HTML is revalidated');
  assert.match(home.headers.get('content-security-policy') ?? '', /default-src 'self'/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('server'), null, 'server header is hidden');

  const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  assert.ok(script, 'home page references a bundled script');
  const asset = await fetch(`${base}${script}`);
  assert.equal(asset.status, 200, 'bundled script is served');
  assert.match(asset.headers.get('cache-control') ?? '', /immutable/, 'assets are cached');

  assert.equal((await fetch(`${base}/assets/missing.js`)).status, 404, 'missing asset is 404');
  assert.equal((await fetch(`${base}/favicon.svg`)).status, 200, 'public files are served');
  assert.equal((await fetch(`${base}/some/page`)).status, 200, 'unknown paths load the app');

  console.log(`Smoke test passed for ${image}`);
} catch (error) {
  console.error(docker('logs', container));
  throw error;
} finally {
  docker('rm', '--force', container);
}
