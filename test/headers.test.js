const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.AUTH_SECRET = ['headers', 'test', 'signing', 'value', '0123456789', 'abcdef0123'].join('-');
const { buildApp } = require('../server');
const { JsonStore } = require('../lib/store');

test('security headers are set on app responses', async (t) => {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rapr-headers-'));
    const app = buildApp({ store: new JsonStore(rootDir) });
    const server = await new Promise((resolve) => {
        const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    t.after(() => {
        server.close();
        fs.rmSync(rootDir, { recursive: true, force: true });
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    for (const route of ['/api/health', '/']) {
        const res = await fetch(`${base}${route}`);
        assert.equal(res.status, 200, `${route} should respond 200`);
        assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
        assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
        assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
        assert.match(res.headers.get('permissions-policy') || '', /geolocation=\(\)/);
        await res.text();
    }
});
