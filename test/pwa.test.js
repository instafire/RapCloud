const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.AUTH_SECRET = ['pwa', 'test', 'signing', 'value', '0123456789', 'abcdef0123'].join('-');
const { buildApp } = require('../server');
const { JsonStore } = require('../lib/store');

test('PWA surface: root-scope service worker, manifest, and icons resolve', async (t) => {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rapr-pwa-'));
    const app = buildApp({ store: new JsonStore(rootDir) });
    const server = await new Promise((resolve) => {
        const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    t.after(() => {
        server.close();
        fs.rmSync(rootDir, { recursive: true, force: true });
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    // Service worker must be served from the root path so its scope is '/'.
    const sw = await fetch(`${base}/sw.js`);
    assert.equal(sw.status, 200);
    assert.equal(sw.headers.get('service-worker-allowed'), '/');
    assert.match(sw.headers.get('content-type'), /javascript/);
    assert.match(await sw.text(), /rapr-v2/);

    // Manifest is served and every icon it references exists over HTTP.
    const manifestRes = await fetch(`${base}/assets/manifest.json`);
    assert.equal(manifestRes.status, 200);
    const manifest = await manifestRes.json();
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
    for (const icon of manifest.icons) {
        const iconRes = await fetch(`${base}${icon.src}`);
        assert.equal(iconRes.status, 200, `icon ${icon.src} should resolve`);
        assert.match(iconRes.headers.get('content-type'), /image\/png/);
    }

    // The social preview image referenced by index.html must resolve too.
    const og = await fetch(`${base}/assets/og-image.png`);
    assert.equal(og.status, 200);
    assert.match(og.headers.get('content-type'), /image\/png/);

    // The page must register the root-scope worker, not the /assets/ one.
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.match(html, /serviceWorker\.register\('\/sw\.js'\)/);
    assert.doesNotMatch(html, /serviceWorker\.register\('\/assets\/sw\.js'\)/);
});
