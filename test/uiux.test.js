const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('app container uses dynamic viewport height with vh fallback', () => {
    assert.match(html, /#app-container \{[^}]*height: 100vh; height: 100dvh;/);
});

test('bottom nav respects the device safe area', () => {
    assert.match(html, /\.bottom-nav \{[^}]*env\(safe-area-inset-bottom/);
});

test('profile reset keeps the tier-badge element fetchProfileData writes to', () => {
    // Regression: openUserProfile() used to overwrite #profile-username innerHTML,
    // destroying #tier-badge and making fetchProfileData throw -> "Failed to load."
    const reset = html.match(/profile-username'\)\.innerHTML = `[^`]*`/);
    assert.ok(reset, 'profile username reset found');
    assert.match(reset[0], /id="tier-badge"/);
    assert.match(html, /if \(!tierEl\) return;/);
});

test('search input is debounced with a live status region', () => {
    assert.match(html, /onkeyup="debouncedSearch\(\)"/);
    assert.match(html, /id="search-results-status"[^>]*aria-live="polite"/);
    assert.match(html, /searchDebounceTimer = setTimeout/);
});

test('modal close buttons meet the 44px touch target and are labelled', () => {
    assert.match(html, /button\[onclick\^="closeModal"\] \{ min-width: 44px; min-height: 44px; \}/);
    const closes = html.match(/<button onclick="closeModal\([^"]*\)" aria-label="Close dialog"/g) || [];
    assert.ok(closes.length >= 6, `expected >=6 labelled close buttons, got ${closes.length}`);
});

test('empty states offer a path into the Studio instead of a dead end', () => {
    const ctas = html.match(/DROP YOUR FIRST VIDEO/g) || [];
    assert.ok(ctas.length >= 3, `expected >=3 empty-state CTAs, got ${ctas.length}`);
});

test('feed and grid videos preload metadata so a first frame shows', () => {
    assert.match(html, /<video playsinline loop preload="metadata"/);
    assert.match(html, /muted preload="metadata"><\/video>/);
});
