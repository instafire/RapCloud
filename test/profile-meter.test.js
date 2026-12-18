const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// Extract the pure helper from the page and exercise it directly.
const match = html.match(/function profileCompletion\(data\) \{[\s\S]*?\n    \}/);
assert.ok(match, 'profileCompletion helper present in index.html');
const profileCompletion = new Function(`${match[0]}; return profileCompletion;`)();

test('profile completion meter is wired into the own-profile render path', () => {
    assert.match(html, /state\.viewingProfileUser === state\.currentUser/);
    assert.match(html, /className = 'profile-completion'/);
    assert.match(html, /meterEl\.onclick = \(\) => openEditProfile\(\)/);
    assert.match(html, /NEXT: \$\{escapeHtml\(comp\.next\)\}/);
});

test('profileCompletion scores an empty profile at 0 with photo as next step', () => {
    const comp = profileCompletion({ avatar: 'https://ui-avatars.com/api/?name=x', bio: 'New Artist', header: '', header_gradient: '', links: [], collab_profile: null });
    assert.equal(comp.pct, 0);
    assert.equal(comp.next, 'ADD A PROFILE PHOTO');
});

test('profileCompletion scores a full profile at 100', () => {
    const comp = profileCompletion({
        avatar: 'https://example.com/me.png',
        bio: 'Bars from the 6ix.',
        header: 'https://example.com/h.png',
        header_gradient: '',
        links: [{ platform: 'Spotify', url: 'https://example.com' }],
        collab_profile: { looking: true, genres: ['jerk'] }
    });
    assert.equal(comp.pct, 100);
    assert.equal(comp.next, 'PROFILE COMPLETE');
});

test('profileCompletion weights steps and reports the first missing one', () => {
    const comp = profileCompletion({
        avatar: 'https://example.com/me.png',
        bio: 'Real bio.',
        header: '',
        header_gradient: '',
        links: [],
        collab_profile: { looking: false, genres: [] }
    });
    assert.equal(comp.pct, 50);
    assert.equal(comp.next, 'SET A HEADER');
});
