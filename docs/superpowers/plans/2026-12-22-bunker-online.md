# Bunker Online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 4–16 people in one room play Bunker, each on their own phone, inside Oyun Gecəsi.

**Architecture:** A pure rules engine (`bunker-logic.js` + `bunker-specials.js`) holds one state object `S`. The room creator's phone runs it, and commits three things to Firebase Realtime Database: a public view, one private view per player, and `S` itself (host-readable only, so another phone can take over). Every phone, the host's included, draws only from the public view and its own private view.

**Tech Stack:** Vanilla JS without a build step, Firebase JS SDK (modular, loaded from gstatic on demand), `qrcode-generator` (MIT, vendored), `node --test`, Firebase emulators.

**Spec:** `docs/superpowers/specs/2026-12-22-bunker-online-design.md`

## Global Constraints

- All interface text is Azerbaijani. Player names are always escaped with `App.esc`.
- Players 4–16; seats = `floor(n / 2)`; 8 rounds: Peşə, Biologiya, Sağlamlıq, Hobbi, Fobiya, Baqaj, Xarakter, Fakt.
- Vote at the end of a round while `alive − seats > 8 − round`.
- Times: speech 60 s, discussion 120 or 180 s (default 180), card windows 15 s, tie defence 30 s, last word 30 s, final 180 s, reading a new card 20 s.
- 18+ cards are off by default. No special card in round 1; one special per player per round.
- Offline for more than 30 s before "Ötür"/"Oyundan çıxar"; host silent for more than 15 s before takeover.
- No unopened card, unused special or uncounted vote may appear in the public view.
- The other 9 games keep working offline; Firebase and the card file load only when Bunker opens.
- Nothing is committed or pushed until the user asks.

## Review Focus

1. The host is voted out, or leaves: the game continues and their controls still work (Tasks 2, 4).
2. A phone sleeps in the middle of its own turn or vote: it returns to the same seat; others are never stuck for good (Tasks 2, 4).
3. A double tap or a late action (vote after the count, "Bitdi" after the turn moved): ignored, never applied to the next player (Task 2).
4. A vote where someone has nobody they may vote for (alliance, immunity, two players left): counted as blank, not waited for (Task 2).
5. A special aimed at a card that is gone (stolen baggage, discarded phobia): the button is off with a reason (Task 3).

## Files

| File | Responsibility |
|---|---|
| `bunker-cards.json` | rules text and cards, copied from the user's file |
| `bunker-logic.js` | state, phases, votes, views; no DOM, no network |
| `bunker-specials.js` | the 47 special cards |
| `bunker-net.js` | Firebase: rooms, presence, host loop, takeover |
| `bunker-config.js` | the user's Firebase config (`null` until provided) |
| `bunker.js` | screens |
| `database.rules.json`, `firebase.json` | access rules, emulator setup |
| `tests/bunker-*.test.js` | tests |
| `app.js`, `index.html`, `sw.js`, `styles.css` | home card, script tags, cache only same-origin files, styles |

---

### Task 1: Card data

**Files:** Create `bunker-cards.json`; Test `tests/bunker-cards.test.js`

**Produces:** `{ rules: [{section, text}], cards: { [kind]: [{ id, title, adult, sub, text, ... }] } }`. `sub` holds Təcrübə / Yaş / Dərəcə / Kim lazımdır; Fəlakət also has `years` (number), `alive`, `outside`; "Təcrübə: " prefix removed.

- [x] Test: 511 cards, 12 kinds, ids unique per kind, every title non-empty, `years` is a number, and each kind without 18+ cards is still enough for 16 players (Xüsusi ≥ 32, the 8 characteristics ≥ 16)
- [x] Convert the file; run `node --test tests/`; expect pass

### Task 2: Game flow

**Files:** Create `bunker-logic.js`; Test `tests/bunker-logic.test.js`

**Produces:**
- `lobby() → S`, `syncLobby(S, uids)`, `start(S, names, cards, ctx)`, where `ctx = { now, rnd, offline: Set<uid>, host: uid }`
- `act(S, uid, action, ctx) → null | string` (string = refusal shown to the player)
- `tick(S, ctx) → boolean` (true when the phase moved)
- `publicView(S)`, `handView(S, uid)`
- Actions: `open`, `done`, `pass`, `vote {to}`, `judge {yes}`, `use {id, args}`, `show {id}`, `leave`; host only: `next`, `pause`, `resume`, `more`, `skip {uid}`, `kick {uid}`, `move {uid, by}`, `set {adult, talk}`, `again`
- Phases: `lobby → setup → deal → turn → talk → prevote → vote → reveal → (tie → vote → reveal) → out → … → final → judge → future → end`

- [x] Tests: vote rounds equal the paper table for every n in 4–16; host cannot `next` during `turn`, `vote`, `out` or `final`; host cannot skip or kick an online player; host gets cards, votes, is voted out, and the game still ends; double `done` and late `vote` are refused; tie → defence → revote → lot; blank vote when nobody is allowed; judges' tie means failure; public view never contains a closed card id, an unused special id or a pending vote; pause keeps the remaining time
- [x] Implement; run; expect pass

### Task 3: The 47 special cards

**Files:** Create `bunker-specials.js`; Test `tests/bunker-specials.test.js`

**Produces:** `SPECIALS[id] = { when: 'turn'|'pre'|'post'|'out', from?, steps(S, me), run(S, me, args, ctx) }`; `why(S, uid, id) → null | string`; `options(S, uid, id)`

- [x] Tests: one per card, asserting its effect; `from` rounds as printed on the cards; second special in a round refused; 5,000 random full games for n = 4–16 with random specials: always reach `end`, survivors ≤ seats, no card lost or duplicated
- [x] Implement; run; expect pass

### Task 4: Rooms

**Files:** Create `bunker-net.js`, `bunker-config.js`, `database.rules.json`, `firebase.json`; Modify `sw.js`; Test `tests/bunker-rules.test.js`

**Data:** `rooms/{code}`: `meta {host, created, beat, state}`, `members/{uid} {name, at, on, off}`, `public`, `hands/{uid}`, `secret`, `actions/{uid}/{id}`. Views are stored as JSON strings, because the database drops empty lists.

**Produces:** `BunkerNet.connect()`, `create(name)`, `join(code, name)`, `resume()`, `send(action)`, `takeOver()`, `giveHost(uid)`, `leave()`, `close()`, `on(fn)`; `fn` receives `{ uid, code, meta, members, pub, hand, now, isHost }`

- [x] Rules tests in the emulator: a player cannot read another's hand, `secret` or others' actions; cannot write `public`; cannot act as another player; cannot join after the start; takeover refused at 5 s of silence, allowed after 15 s; an outsider reads only `meta`
- [x] Implement; `sw.js` caches only same-origin requests
- [x] Run in the emulator; expect pass

### Task 5: Screens

**Files:** Create `bunker.js`, `qrcode.js` (vendored); Modify `app.js`, `index.html`, `styles.css`, `sw.js`

- [x] Entry, lobby (code, QR, share, order, settings), setup, round, table of everyone's cards, own cards, specials picker, vote, reveal, last word, final, result; host strip on the host's phone; takeover button; sound only on the host's phone; wake lock
- [x] Home card "Bunker" and `?b=1234` links
- [x] Browser check at 360×640 with no horizontal overflow

### Task 6: Whole game with several phones

- [x] Four browser tabs against the emulator: a full game to the result screen
- [x] Reload one tab mid-game: same seat, same cards
- [x] Close the host's tab: another tab takes over and the game finishes
- [x] Other games still open; offline shell still loads
