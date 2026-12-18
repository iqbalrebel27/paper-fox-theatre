// Headless verification: honest counts, combo/counter rules, AI sims.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('./game/src/cards.js');

let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + label); if (!cond) fails++; };

const deck = C.buildDeck();
ok(deck.length === 144, '144 cards');
ok(new Set(deck.map(c => c.id)).size === 144, 'all card ids distinct');
ok(C.PUPPETS.length === 9, '9 puppets');
ok(new Set(C.PUPPETS.map(p => p.kind)).size === 9, '9 distinct puppet silhouettes');
ok(C.CHARMS.length === 24, '24 charms');
ok(C.SUITS.length === 4 && new Set(C.SUITS.map(s => s.shape)).size === 4, '4 suits, 4 shapes');
ok(C.SUITS.every(s => C.suitOf(s.counters)), 'counter wheel closed');

const byId = id => deck.find(c => c.id === id);
const run = C.resolve([byId('moon-4-gilt'), byId('moon-5-plain'), byId('moon-6-starred')],
  { suit: 'ember', power: 15 }, {});
ok(run.combo.name.startsWith('TAIL RUN') && run.combo.mult === 4, 'tail run x4: ' + run.combo.name);
ok(run.counters && run.counterBonus === 4, 'moon counters ember +4');
ok(run.win && run.tails === 5, 'cover play wins, 5 tails (run4+counter1)');
ok(C.comboOf([byId('ember-7-plain'), byId('leaf-7-plain')]).name === 'PAIR', 'pair detected');
ok(C.comboOf([byId('moon-3-plain'), byId('moon-3-gilt'), byId('moon-3-starred')]).name === 'TRIO FLUSH', 'trio flush x5');
ok(C.comboOf([byId('ember-2-plain')]).mult === 1, 'solo x1');

// 200 simulated full runs: greedy bot picks best affordable play each act.
let wins = 0, acts = 0;
for (let seed = 1; seed <= 200; seed++) {
  const rand = C.rng(seed * 31 + 7);
  let shoe = C.shuffle(C.buildDeck(), rand), hand = [], hearts = 24, mods = {};
  const draw = () => { if (!shoe.length) shoe = C.shuffle(C.buildDeck(), rand); hand.push(shoe.pop()); };
  let cleared = true;
  for (let act = 1; act <= 9; act++) {
    acts++;
    const p = C.PUPPETS[act - 1];
    const intent = { suit: C.SUITS[Math.floor(rand() * 4)].id, power: p.power };
    while (hand.length < 5) draw();
    let best = null;
    for (let i = 0; i < hand.length; i++)
      for (let j = i; j < hand.length; j++)
        for (let k = j; k < hand.length; k++) {
          const cards = [...new Set([hand[i], hand[j], hand[k]])];
          if (cards.reduce((a, c) => a + c.cost, 0) > 3) continue;
          const r = C.resolve(cards, intent, mods);
          if (!best || r.total > best.r.total) best = { cards, r };
        }
    hand = hand.filter(c => !best.cards.includes(c));
    if (best.r.win) {
      const ch = C.CHARMS[Math.floor(rand() * C.CHARMS.length)];
      mods[ch.family] = (mods[ch.family] || 0) + 1;
      if (ch.family === 'heart') hearts = Math.min(30, hearts + 3);
    } else {
      hearts -= 3;
      if (hearts <= 0) { cleared = false; break; }
      act--; // retry the act with a fresh intent
    }
    while (hand.length < 5) draw();
  }
  if (cleared) wins++;
}
ok(acts > 1800, 'simulated acts: ' + acts);
console.log('SIM 200 runs: ' + wins + ' cleared all 9 acts, ' + (200 - wins) + ' fell');
ok(wins > 20 && wins < 200, 'win rate sane (not trivial, not impossible)');
console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
process.exit(fails ? 1 : 0);
