# PAPER FOX THEATRE — every combo grows a tail: counter the puppet's face-up intent to light all nine tails

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/paper-fox-theatre/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/paper-fox-theatre/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

One paper theatre, one great fox. **The Paper Fox** — a nine-tailed
puppet on visible strings — duels nine rival puppets across nine acts.
Every combo you play **grows a tail**: pair, run, suit-chain, trio and
trio-flush light tails one by one behind her, and the lit tails are
your multiplier made visible. The rival's **intent is face-up**
(suit + power to beat), and the counter-suit breaks it for +4 — so
every hand is a small puzzle, never a guess.

## The counting board (all honest, all from the code)

- **144 cards** — 4 suits told apart by shape *and* colour (Ember
  flame, Leaf, Tide drop, Moon crescent) × ranks 1–12 × 3 finishes
  (Plain, Gilt +2, Starred +3); cost 0–3, power printed big
- **9 rival puppets** — Moth the Usher to the Moon Itself, each with
  its own paper-cut silhouette, spoken dare and rising intent power
- **24 charms** — 8 families × 3 tiers (power, tails, hearts, draw,
  counter, score, time, shield), drafted 1-of-3 after each act
- **9 acts** — 90-second act timer, 24 hearts carry over, best score
  and progress persist in `localStorage`

## How a duel works

1. The puppet's intent sits face-up: suit, power to beat, and the
   counter-suit named. Its hand backs sit beside it.
2. Select 1–3 cards within 3 energy. The preview names your combo —
   SOLO ×1, PAIR ×2, RUN / SUIT CHAIN / TRIO ×3, TAIL RUN ×4,
   TRIO FLUSH ×5 — and whether the counter lands.
3. Win the exchange and tails light behind the fox; score is power ×
   combo. Lose and hearts burn. Win the act, draft a charm, and the
   next puppet takes the stage. Light all nine tails against the Moon
   Itself to win the night.

## Run it

Open `game/index.html` in a desktop browser — static, no network.
Click cards or press 1–7, Enter plays. `?screen=play|title|win|loss`
stages each frame. `node verify.mjs` runs the headless checks
(200 simulated duels, combo/counter rules, honest counts).
`MAKEFUN_OUTPUT_DIR=out node main.ts` builds the make.fun dossier.
