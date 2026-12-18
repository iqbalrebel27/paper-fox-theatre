// PAPER FOX THEATRE — card data + pure duel logic (browser + Node).
(function (root) {
  'use strict';
  // Four suits: shape AND colour, each counters the next in the wheel.
  var SUITS = [
    { id: 'ember', name: 'Ember', shape: 'flame', color: '#e4572e', soft: '#ffe3d3', counters: 'leaf' },
    { id: 'leaf', name: 'Leaf', shape: 'leaf', color: '#2e933c', soft: '#dcf2dc', counters: 'tide' },
    { id: 'tide', name: 'Tide', shape: 'drop', color: '#147d9e', soft: '#d7f0f7', counters: 'moon' },
    { id: 'moon', name: 'Moon', shape: 'crescent', color: '#7b4fa6', soft: '#ecdef7', counters: 'ember' }
  ];
  var FINISHES = [
    { id: 'plain', name: 'Plain', bonus: 0, note: '' },
    { id: 'gilt', name: 'Gilt', bonus: 2, note: '+2 gilt' },
    { id: 'starred', name: 'Starred', bonus: 3, note: '+3 starred' }
  ];
  var NAMES = {
    ember: ['Cinder', 'Lantern', 'Bonfire', 'Spark', 'Hearth', 'Torch', 'Ember', 'Forge', 'Comet', 'Blaze', 'Phoenix', 'Sun'],
    leaf: ['Sprout', 'Fern', 'Acorn', 'Willow', 'Clover', 'Bamboo', 'Ivy', 'Maple', 'Thistle', 'Juniper', 'Rowan', 'Elder'],
    tide: ['Ripple', 'Shell', 'Current', 'Pearl', 'Wave', 'Harbour', 'Rain', 'Lagoon', 'Tide', 'Whale', 'Storm', 'Ocean'],
    moon: ['Moth', 'Crescent', 'Dream', 'Owl', 'Veil', 'Comet', 'Mirror', 'Lullaby', 'Eclipse', 'Star', 'Night', 'Queen']
  };
  // 4 suits x 12 ranks x 3 finishes = 144 cards, every one distinct.
  function buildDeck() {
    var deck = [];
    SUITS.forEach(function (s) {
      for (var r = 1; r <= 12; r++) {
        FINISHES.forEach(function (f) {
          deck.push({
            id: s.id + '-' + r + '-' + f.id, suit: s.id, rank: r,
            finish: f.id, name: NAMES[s.id][r - 1] + ' ' + s.name,
            cost: r <= 4 ? 0 : r <= 8 ? 1 : r <= 11 ? 2 : 3,
            power: r + f.bonus
          });
        });
      }
    });
    return deck;
  }
  // Nine rival puppets, one per act, each with a spoken dare.
  var PUPPETS = [
    { name: 'Moth the Usher', kind: 'moth', hue: '#b8a6d9', power: 9, dare: 'Mind the lamps, little fox.' },
    { name: 'Frog of the Pit', kind: 'frog', hue: '#7fc97f', power: 11, dare: 'Croak louder than that!' },
    { name: 'Madame Owl', kind: 'owl', hue: '#a67c52', power: 13, dare: 'I have seen your hand, dear.' },
    { name: 'Cat Who Counts', kind: 'cat', hue: '#e0a458', power: 15, dare: 'Nine lives. Count them.' },
    { name: 'Bear in Velvet', kind: 'bear', hue: '#8a5a44', power: 17, dare: 'The curtain is MINE.' },
    { name: 'Crane of Reeds', kind: 'crane', hue: '#d9d3c3', power: 19, dare: 'One leg. No mercy.' },
    { name: 'Wolf Stagehand', kind: 'wolf', hue: '#7d8aa0', power: 21, dare: 'I pull the strings here.' },
    { name: 'Queen of Masks', kind: 'queen', hue: '#c94f6d', power: 23, dare: 'Every mask is a lie, fox.' },
    { name: 'The Moon Itself', kind: 'moon', hue: '#e8d98a', power: 26, dare: 'Grow all nine tails, or fade.' }
  ];
  // 24 charms: 8 families x 3 tiers, drafted 1-of-3 between acts.
  var CHARMS = [];
  [['power', 'Paper Fang', '+2 power'], ['combo', 'Tail Ribbon', '+1 tail lit'],
   ['heart', 'Velvet Heart', '+3 hearts'], ['draw', 'Spare String', '+1 card drawn'],
   ['counter', 'Counter Bell', '+3 counter bonus'], ['score', 'Golden Ticket', '+25% score'],
   ['time', 'Slow Lantern', '+20s timer'], ['shield', 'Curtain Shield', 'block 1 loss']]
    .forEach(function (fam) {
      for (var t = 1; t <= 3; t++) CHARMS.push({
        id: fam[0] + t, family: fam[0], tier: t,
        name: fam[1] + ' ' + ['I', 'II', 'III'][t - 1], note: fam[2]
      });
    });

  function suitOf(id) { return SUITS.filter(function (s) { return s.id === id; })[0]; }
  // Combo detection: pair / run / chain (same suit) / flush-suit / trio.
  function comboOf(cards) {
    if (!cards.length) return { name: '—', mult: 1, tails: 0 };
    var ranks = cards.map(function (c) { return c.rank; }).sort(function (a, b) { return a - b; });
    var sameSuit = cards.every(function (c) { return c.suit === cards[0].suit; });
    var run = cards.length >= 3 && ranks.every(function (r, i) { return i === 0 || r === ranks[i - 1] + 1; });
    var pair = ranks.some(function (r, i) { return i > 0 && r === ranks[i - 1]; });
    var trio = ranks.length === 3 && ranks[0] === ranks[2];
    if (trio && sameSuit) return { name: 'TRIO FLUSH', mult: 5, tails: 5 };
    if (run && sameSuit) return { name: 'TAIL RUN ' + ranks.join('-'), mult: 4, tails: 4 };
    if (run) return { name: 'RUN ' + ranks.join('-'), mult: 3, tails: 3 };
    if (sameSuit && cards.length === 3) return { name: 'SUIT CHAIN', mult: 3, tails: 3 };
    if (trio) return { name: 'TRIO', mult: 3, tails: 3 };
    if (pair) return { name: 'PAIR', mult: 2, tails: 2 };
    if (sameSuit && cards.length === 2) return { name: 'SUIT PAIR', mult: 2, tails: 2 };
    return { name: cards.length > 1 ? 'NO COMBO' : 'SOLO', mult: 1, tails: 1 };
  }
  // Resolve a play against the puppet's face-up intent card.
  function resolve(cards, intent, mods) {
    mods = mods || {};
    var combo = comboOf(cards);
    var base = cards.reduce(function (a, c) { return a + c.power; }, 0);
    var counters = cards.some(function (c) { return suitOf(c.suit).counters === intent.suit; });
    var counterBonus = counters ? 4 + (mods.counter || 0) : 0;
    var total = base + counterBonus + (mods.power || 0);
    var tails = Math.min(9, combo.tails + (mods.combo || 0) + (counters ? 1 : 0));
    var score = Math.round(total * combo.mult * (1 + (mods.score || 0) * 0.25));
    return {
      base: base, counterBonus: counterBonus, counters: counters, total: total,
      combo: combo, tails: tails, score: score, win: total >= intent.power
    };
  }
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(deck, rand) {
    var d = deck.slice();
    for (var i = d.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t;
    }
    return d;
  }
  var api = { SUITS: SUITS, FINISHES: FINISHES, PUPPETS: PUPPETS, CHARMS: CHARMS,
    buildDeck: buildDeck, comboOf: comboOf, resolve: resolve, suitOf: suitOf,
    rng: rng, shuffle: shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FoxCards = api;
})(typeof window !== 'undefined' ? window : globalThis);
