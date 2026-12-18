const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.AUTH_SECRET = ['battles', 'view', 'test'].join('-');
const { buildApp } = require('../server');
const { JsonStore } = require('../lib/store');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('battles has a dedicated view wired into switchView and Explore', () => {
    assert.match(html, /id="view-battles"/);
    assert.match(html, /id="battles-list"/);
    assert.match(html, /onclick="switchView\('battles'\)"[^>]*>.*?BATTLES/s);
    assert.match(html, /if \(view === 'battles'\) loadBattlesView/);
    assert.match(html, /function loadBattlesView\(status\)/);
    assert.match(html, /function renderBattleCard\(b\)/);
});

test('battles view vote buttons call the real cast_vote action', () => {
    // The old modal VOTE button only showed a toast ("use the cast_vote action").
    assert.match(html, /action: 'cast_vote', battle_id: battleId, entry_username: entryUsername/);
    assert.match(html, /onclick="castBattleVote\(/);
    assert.doesNotMatch(html, /showToast\('Voting: use the cast_vote action'/);
});

async function withServer(fn) {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rapr-battles-'));
    const store = new JsonStore(rootDir);
    const app = buildApp({ store });
    const server = await new Promise((resolve) => {
        const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    try {
        await fn(`http://127.0.0.1:${server.address().port}`, store);
    } finally {
        await new Promise((resolve) => server.close(resolve));
        fs.rmSync(rootDir, { recursive: true, force: true });
    }
}

test('battle lifecycle behind the view: create, join, vote, auto-close at 10 votes', async () => {
    await withServer(async (baseUrl, store) => {
        store.createUser('artist1', 'password-one');
        store.createUser('artist2', 'password-two');
        const battle = store.createBattle({ artist1: 'artist1', artist2: 'artist2' });
        assert.equal(battle.success ?? true, true);
        const id = battle.battle?.id || battle.id || store.listBattles()[0].id;
        let res = store.joinBattle(id, 'artist1', 'https://example.com/a.mp4');
        assert.equal(res.success, true);
        res = store.joinBattle(id, 'artist2', 'https://example.com/b.mp4');
        assert.equal(res.success, true);
        const listed = store.listBattles('voting');
        assert.equal(listed.length, 1);
        assert.equal(listed[0].entry_count, 2);
        for (let i = 0; i < 10; i += 1) {
            store.createUser(`voter${i}`, 'password-x');
            res = store.castBattleVote(`voter${i}`, id, 'artist1');
            assert.equal(res.success, true);
        }
        const closed = store.listBattles('closed');
        assert.equal(closed.length, 1);
        assert.equal(closed[0].winner, 'artist1');
        // HTTP surface the view uses (interact requires a bearer token)
        const authRes = await fetch(`${baseUrl}/api/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'register', username: 'spectator', password: 'spectator-pass' })
        });
        const auth = await authRes.json();
        assert.ok(auth.token, 'registered spectator gets a token');
        const httpRes = await fetch(`${baseUrl}/api/interact?action=list_battles`, {
            headers: { Authorization: `Bearer ${auth.token}` }
        });
        assert.equal(httpRes.status, 200);
        const battles = await httpRes.json();
        assert.equal(battles[0].artist1_name, 'artist1');
        assert.equal(battles[0].vote_count, 10);
    });
});
