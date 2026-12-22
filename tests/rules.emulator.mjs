// Access rules against the Firebase emulator. Run from the repo:
//   npx firebase-tools@13 emulators:exec --only database --project demo-bunker "node --test tests/rules.emulator.mjs"
// Needs firebase@12 and @firebase/rules-unit-testing@5 (NODE_PATH-style location in FB_MODULES).
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const req = createRequire(process.env.FB_MODULES ? pathToFileURL(process.env.FB_MODULES + '/') : import.meta.url);
const { initializeTestEnvironment, assertSucceeds: ok, assertFails: no } = req('@firebase/rules-unit-testing');
const { ref, get, set, update, remove, serverTimestamp: TS } = req('firebase/database');

const env = await initializeTestEnvironment({ projectId: 'demo-bunker', database: { host: '127.0.0.1', port: 9000, rules: readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8') } });
const db = (u) => env.authenticatedContext(u).database();
const R = (u, p = '') => ref(db(u), 'rooms/1234' + (p && '/' + p));
const member = (name, over = {}) => ({ name, at: Date.now(), on: true, ...over });
async function room({ beat = Date.now(), state = 'play', created = Date.now() } = {}) {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled((c) => set(ref(c.database(), 'rooms/1234'), {
    meta: { host: 'h', created, beat, state }, members: { h: member('H'), a: member('A'), b: member('B') },
    public: '{}', secret: 'all', hands: { h: 'hh', a: 'ha', b: 'hb' }, actions: { b: { x1: '{"type":"vote"}' } },
  }));
}
test.after(() => env.cleanup());

test('a player reads the table and their own hand, nothing else', async () => {
  await room();
  await ok(get(R('a', 'public'))); await ok(get(R('a', 'members'))); await ok(get(R('a', 'hands/a')));
  await no(get(R('a', 'hands/b'))); await no(get(R('a', 'hands'))); await no(get(R('a', 'secret'))); await no(get(R('a', 'actions'))); await no(get(R('a', 'actions/b'))); await no(get(R('a')));
});
test('an outsider sees only that the room exists', async () => {
  await room();
  await ok(get(R('z', 'meta')));
  for (const p of ['public', 'members', 'hands/a', 'secret', 'actions', '']) await no(get(R('z', p)));
  await no(get(ref(db('z'), 'rooms')));
  await no(get(ref(env.unauthenticatedContext().database(), 'rooms/1234/meta')));
});
test('a player cannot change the game', async () => {
  await room();
  for (const p of ['public', 'secret', 'hands/a', 'hands/b', 'meta/host', 'meta/state']) await no(set(R('a', p), 'x'));
  await no(remove(R('a'))); await no(remove(R('a', 'members/b'))); await no(set(R('a', 'junk'), 1));
});
test('actions: own name only, once, short', async () => {
  await room();
  await ok(set(R('a', 'actions/a/n1'), '{"type":"open"}'));
  await no(set(R('a', 'actions/b/n2'), '{"type":"open"}')); await no(set(R('a', 'actions/a/n1'), '{}')); await no(remove(R('a', 'actions/a/n1')));
  await no(set(R('a', 'actions/a/n3'), 'x'.repeat(600))); await no(set(R('z', 'actions/z/n4'), '{}'));
});
test('joining: only in the lobby, with a sane name', async () => {
  await room({ state: 'lobby' });
  await ok(set(R('c', 'members/c'), { name: 'Cəmil', at: TS(), on: true }));
  await no(set(R('d', 'members/d'), { name: '', at: TS(), on: true })); await no(set(R('d', 'members/d'), { name: 'x'.repeat(17), at: TS(), on: true })); await no(set(R('d', 'members/e'), member('E')));
  await ok(remove(R('c', 'members/c')));
  await room();
  await no(set(R('c', 'members/c'), { name: 'C', at: TS(), on: true }));
  await ok(update(R('a', 'members/a'), { on: false, off: TS() })); await ok(update(R('a', 'members/a'), { on: true, off: null }));
  await no(update(R('c', 'members/c'), { on: true, off: null }));
});
test('takeover: refused while the host is alive, allowed after 15 s, first one wins', async () => {
  await room({ beat: Date.now() - 5000 }); await no(update(R('a', 'meta'), { host: 'a', beat: TS() }));
  await room({ beat: Date.now() - 16000 });
  await no(update(R('z', 'meta'), { host: 'z', beat: TS() })); await no(update(R('a', 'meta'), { host: 'b', beat: TS() }));
  await ok(update(R('a', 'meta'), { host: 'a', beat: TS() })); await no(update(R('b', 'meta'), { host: 'b', beat: TS() }));
  await no(set(R('h', 'public'), 'old host')); await ok(get(R('a', 'secret'))); await ok(set(R('a', 'public'), 'new host'));
});
test('the host writes everything in one go, hands over only to a member, and closes the room', async () => {
  await room();
  await ok(update(R('h'), { public: 'p', secret: 's', 'hands/a': 'x', 'meta/state': 'lobby', 'actions/b/x1': null }));
  await no(update(R('h', 'meta'), { host: 'z', beat: TS() })); await ok(update(R('h', 'meta'), { host: 'b', beat: TS() }));
  await room(); await ok(remove(R('h')));
  await no(update(R('a', 'members/a'), { on: false, off: TS() }));
});
test('a new room: free code or one older than a day', async () => {
  const fresh = (u) => ({ meta: { host: u, created: TS(), beat: TS(), state: 'lobby' }, members: { [u]: { name: 'N', at: TS(), on: true } }, public: 'p', secret: 's' });
  await room(); await no(set(R('n'), fresh('n')));
  await room({ created: Date.now() - 25 * 3600e3 }); await ok(set(R('n'), fresh('n'))); await no(get(R('a', 'public')));
  await env.clearDatabase(); await ok(set(R('n'), fresh('n'))); await no(set(ref(db('n'), 'rooms/abcd'), fresh('n')));
});
