// PAPER FOX THEATRE — stage, duel flow, draft, persistence.
(function () {
  'use strict';
  var C = window.FoxCards, A = window.FoxArt;
  var q = new URLSearchParams(location.search);
  var seed = parseInt(q.get('seed') || '7', 10);
  var rand = C.rng(seed * 7919 + 13);
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('paperfox.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('paperfox.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var S = {
    screen: q.get('screen') || 'title',
    act: Math.min(9, Math.max(1, parseInt(q.get('act') || '1', 10))),
    hearts: 24, score: 0, tails: 0, time: 90, energy: 3,
    deck: [], hand: [], discard: [], intent: null, selected: [],
    charms: [], mods: {}, log: [], burst: '', timer: null, over: false
  };
  if (q.get('screen') === 'play') { S.score = 412; S.tails = 7; S.hearts = 19; S.time = 47; }
  if (q.get('screen') === 'win') { S.score = 1894; S.tails = 9; S.act = 9; }
  if (q.get('screen') === 'loss') { S.score = 638; S.tails = 3; S.hearts = 0; }

  function el(id) { return document.getElementById(id); }
  function puppet() { return C.PUPPETS[S.act - 1]; }
  function cardHTML(c, cls, extra) {
    var s = C.suitOf(c.suit);
    return '<button class="card ' + (cls || '') + '" data-id="' + c.id + '" ' + (extra || '') +
      ' style="--suit:' + s.color + ';--soft:' + s.soft + '" aria-label="' + c.name + ' power ' + c.power + '">' +
      '<span class="cost" title="cost">' + c.cost + '</span>' +
      '<span class="rank">' + c.rank + '</span>' +
      '<svg viewBox="-18 -18 36 36" class="suit">' + A.suitShape(s.shape, s.color, 1) + '</svg>' +
      '<span class="cname">' + c.name + '</span>' +
      '<span class="power">⚔ ' + c.power + (c.finish !== 'plain' ? ' · ' + c.finish : '') + '</span></button>';
  }
  function backHTML(cls) {
    return '<div class="card back ' + (cls || '') + '"><span class="back-fox">🦊</span><span>PAPER<br>FOX</span></div>';
  }
  function newAct() {
    var p = puppet();
    var suits = C.SUITS;
    var isuit = suits[Math.floor(rand() * 4)];
    S.intent = { suit: isuit.id, rank: Math.min(12, 4 + S.act), power: p.power,
      name: 'Intent', finish: 'plain', id: 'intent', cost: 0 };
    S.energy = 3; S.time = 90 + (S.mods.time || 0) * 20; S.selected = [];
    while (S.hand.length < 5 + (S.mods.draw || 0)) drawOne();
    S.log = ['ACT ' + S.act + ' — ' + p.name + ' takes the stage',
      'INTENT face-up: ' + isuit.name + ' ' + S.intent.power + ' — counter with ' +
      C.SUITS.filter(function (s) { return s.counters === isuit.id; })[0].name];
  }
  function drawOne() {
    if (!S.deck.length) { S.deck = C.shuffle(S.discard.length ? S.discard : C.buildDeck(), rand); S.discard = []; }
    S.hand.push(S.deck.pop());
  }
  function startRun() {
    S.act = 1; S.hearts = 24; S.score = 0; S.tails = 0; S.charms = []; S.mods = {};
    S.deck = C.shuffle(C.buildDeck(), rand); S.hand = []; S.discard = []; S.over = false;
    S.screen = 'play'; newAct(); render(); tick();
  }
  function tick() {
    clearInterval(S.timer);
    S.timer = setInterval(function () {
      if (S.screen !== 'play' || S.over) return;
      S.time--; if (S.time <= 0) { loseHeart('The lantern went out!'); S.time = 90; }
      var t = el('timer'); if (t) t.textContent = S.time + 's';
    }, 1000);
  }
  function loseHeart(why) {
    if (S.mods.shield > 0) { S.mods.shield--; S.log.unshift('CURTAIN SHIELD blocked the loss'); return; }
    S.hearts -= 3; S.log.unshift(why + ' −3 ♥');
    if (S.hearts <= 0) { S.hearts = 0; S.screen = 'loss'; S.over = true; saveBest(); }
  }
  function saveBest() {
    var best = store.get('best', 0);
    if (S.score > best) store.set('best', S.score);
    store.set('act', S.act);
  }
  function playSelected() {
    var cards = S.hand.filter(function (c) { return S.selected.indexOf(c.id) >= 0; });
    if (!cards.length) { S.burst = 'Pick 1–3 cards first!'; render(); return; }
    var cost = cards.reduce(function (a, c) { return a + c.cost; }, 0);
    if (cost > S.energy) { S.burst = 'Not enough energy (' + cost + ' > ' + S.energy + ')'; render(); return; }
    var r = C.resolve(cards, S.intent, S.mods);
    S.hand = S.hand.filter(function (c) { return S.selected.indexOf(c.id) < 0; });
    S.discard = S.discard.concat(cards); S.selected = [];
    S.tails = r.tails;
    if (r.win) {
      S.score += r.score;
      S.burst = r.combo.name + ' ×' + r.combo.mult + ' = +' + r.score + ' — TAIL ' + r.tails + ' LIT!';
      S.log.unshift('WON vs ' + puppet().name + ': ' + r.total + ' ≥ ' + S.intent.power +
        (r.counters ? ' (counter +' + r.counterBonus + ')' : ''));
      saveBest();
      if (S.act >= 9) { S.screen = 'win'; S.over = true; render(); return; }
      S.screen = 'draft';
    } else {
      S.burst = r.total + ' < ' + S.intent.power + ' — the puppet bows, you bleed';
      loseHeart(puppet().name + ' wins the exchange');
      while (S.hand.length < 5) drawOne();
      if (S.screen === 'play') newIntentOnly();
    }
    render();
  }
  function newIntentOnly() {
    var p = puppet(); var isuit = C.SUITS[Math.floor(rand() * 4)];
    S.intent = { suit: isuit.id, rank: Math.min(12, 4 + S.act), power: p.power, name: 'Intent', finish: 'plain', id: 'intent', cost: 0 };
    S.energy = 3;
  }
  function draftChoices() {
    var pool = C.CHARMS.filter(function (c) { return S.charms.indexOf(c.id) < 0; });
    return C.shuffle(pool, rand).slice(0, 3);
  }
  var choices = [];
  function pickCharm(id) {
    var ch = C.CHARMS.filter(function (c) { return c.id === id; })[0];
    S.charms.push(id); S.mods[ch.family] = (S.mods[ch.family] || 0) + 1;
    if (ch.family === 'heart') S.hearts = Math.min(30, S.hearts + 3);
    S.act++; S.screen = 'play'; newAct();
    S.log.unshift('CHARM drafted: ' + ch.name + ' (' + ch.note + ')');
    render(); tick();
  }

  function hud() {
    return '<div class="hud">' +
      '<div class="hud-box act">ACT <b>' + S.act + '/9</b></div>' +
      '<div class="hud-box">♥ <b>' + S.hearts + '</b></div>' +
      '<div class="hud-box">★ <b>' + S.score + '</b></div>' +
      '<div class="hud-box">⏱ <b id="timer">' + S.time + 's</b></div>' +
      '<div class="hud-box tails">TAILS LIT <b>' + S.tails + '/9</b></div></div>';
  }
  function render() {
    var app = el('app'); var p = puppet();
    if (S.screen === 'title') {
      app.innerHTML = '<section class="stage title-screen">' +
        '<div class="fox-wrap big">' + A.fox(9, 'win') + '</div>' +
        '<div class="title-copy"><h1>PAPER FOX<br>THEATRE</h1>' +
        '<p class="tag">Every combo grows a tail. Counter the puppet’s face-up intent, ' +
        'light all <b>nine tails</b>, and out-bow the Moon Itself.</p>' +
        '<ul class="rules"><li>🃏 <b>144 cards</b> — 4 suits by shape + colour, ranks 1–12, 3 finishes</li>' +
        '<li>🎭 <b>9 rival puppets</b>, intent face-up — counter-suit breaks it</li>' +
        '<li>✨ <b>24 charms</b> drafted 1-of-3 between acts · best ★ ' + store.get('best', 0) + '</li></ul>' +
        '<button class="cta" id="start">▶ RAISE THE CURTAIN</button>' +
        '<p class="keys">Click 1–3 cards (energy 3) · pair / run / suit-chain grow tails · Enter = play</p></div></section>';
      el('start').onclick = startRun; return;
    }
    if (S.screen === 'win' || S.screen === 'loss') {
      var win = S.screen === 'win';
      app.innerHTML = '<section class="stage end-screen">' +
        '<div class="fox-wrap big">' + A.fox(win ? 9 : S.tails, win ? 'win' : 'loss') + '</div>' +
        '<div class="title-copy"><h1>' + (win ? 'NINE TAILS!<br>THE MOON BOWS' : 'THE CURTAIN<br>FALLS') + '</h1>' +
        '<p class="tag">' + (win ? 'Every tail lit, every puppet out-bowed. The Paper Fox takes her bow under a rain of paper stars.'
          : 'The strings go slack at Act ' + S.act + '. ' + p.name + ' keeps the stage — tonight.') + '</p>' +
        '<div class="end-stats"><span>★ SCORE <b>' + S.score + '</b></span><span>TAILS <b>' + (win ? 9 : S.tails) + '/9</b></span>' +
        '<span>ACT <b>' + S.act + '/9</b></span><span>BEST <b>' + Math.max(store.get('best', 0), S.score) + '</b></span></div>' +
        '<button class="cta" id="again">↻ ENCORE — PLAY AGAIN</button></div></section>';
      el('again').onclick = startRun; return;
    }
    if (!S.intent) { S.deck = C.shuffle(C.buildDeck(), rand); newAct(); }
    if (S.screen === 'play' && q.get('screen') === 'play' && !S.staged) {
      // Deterministic rich moment for the cover frame: act 4, chain ready.
      S.staged = true; S.act = 4; p = puppet();
      S.intent = { suit: 'ember', rank: 8, power: 15, name: 'Intent', finish: 'plain', id: 'intent', cost: 0 };
      var want = ['moon-4-gilt', 'moon-5-plain', 'moon-6-starred', 'tide-9-plain', 'ember-2-plain'];
      var all = C.buildDeck();
      S.hand = want.map(function (id) { return all.filter(function (c) { return c.id === id; })[0]; });
      S.selected = ['moon-4-gilt', 'moon-5-plain', 'moon-6-starred'];
      S.burst = 'TAIL RUN 4-5-6 ×4 — Moon counters Ember!';
      S.time = 47; S.log = ['TAIL 7 LIT — run 4-5-6, counter bonus +4', 'ACT 4 — Cat Who Counts: “Nine lives. Count them.”',
        'CHARM: Tail Ribbon I · Counter Bell I'];
      S.charms = ['combo1', 'counter1'];
    }
    var isuit = C.suitOf(S.intent.suit);
    var counterSuit = C.SUITS.filter(function (s) { return s.counters === S.intent.suit; })[0];
    var selCards = S.hand.filter(function (c) { return S.selected.indexOf(c.id) >= 0; });
    var preview = selCards.length ? C.resolve(selCards, S.intent, S.mods) : null;
    app.innerHTML = '<section class="stage">' +
      '<header class="topbar"><span class="logo">🦊 PAPER FOX THEATRE</span>' + hud() + '</header>' +
      '<div class="board">' +
        '<div class="fox-wrap">' + A.fox(S.tails, 'play') +
          '<div class="fox-name">THE PAPER FOX<br><small>' + S.tails + ' of 9 tails lit — combos grow tails</small></div></div>' +
        '<div class="centre">' +
          '<div class="rival"><div class="puppet-wrap">' + A.puppet(p) + '</div>' +
            '<div class="rival-copy"><div class="rival-name">' + p.name + '</div>' +
            '<div class="dare">“' + p.dare + '”</div>' +
            '<div class="opp-hand">' + backHTML('mini') + backHTML('mini') + backHTML('mini') +
            '<span class="opp-label">rival hand</span></div></div>' +
            '<div class="intent" style="--suit:' + isuit.color + ';--soft:' + isuit.soft + '">' +
              '<span class="intent-label">⚠ INTENT — BEAT ' + S.intent.power + '</span>' +
              '<svg viewBox="-18 -18 36 36" class="intent-suit">' + A.suitShape(isuit.shape, isuit.color, 1.15) + '</svg>' +
              '<b>' + isuit.name + ' ' + S.intent.power + '</b>' +
              '<span class="counter-hint">counter with ' + counterSuit.name + ' (+4)</span></div></div>' +
          (S.burst ? '<div class="burst">' + S.burst + '</div>' : '<div class="burst dim">Select 1–3 cards — pair, run or suit-chain grows tails</div>') +
          '<div class="hand">' + S.hand.map(function (c) {
            return cardHTML(c, S.selected.indexOf(c.id) >= 0 ? 'selected' : '');
          }).join('') + '</div>' +
          '<div class="actions"><span class="energy">ENERGY ' + '●'.repeat(S.energy) + '○'.repeat(Math.max(0, 3 - S.energy)) + '</span>' +
            (preview ? '<span class="preview">' + preview.combo.name + ' ×' + preview.combo.mult +
              ' · power ' + preview.total + (preview.counters ? ' (counter!)' : '') +
              ' → ' + (preview.win ? 'WINS +' + preview.score : 'loses') + '</span>' : '') +
            '<button class="cta small" id="play">▶ PLAY ' + (selCards.length || '') + ' CARD' + (selCards.length === 1 ? '' : 'S') + '</button>' +
            '<button class="ghost" id="draw">Draw</button></div>' +
        '</div>' +
        '<aside class="side"><div class="side-title">STAGE NOTES</div>' +
          S.log.slice(0, 4).map(function (l) { return '<div class="note">' + l + '</div>'; }).join('') +
          '<div class="side-title">CHARMS (' + S.charms.length + ')</div>' +
          (S.charms.length ? S.charms.map(function (id) {
            var ch = C.CHARMS.filter(function (c) { return c.id === id; })[0];
            return '<div class="charm">✦ ' + ch.name + '<small>' + ch.note + '</small></div>';
          }).join('') : '<div class="note dim">Win an act to draft 1 of 3</div>') +
          '<div class="deckline">Deck ' + S.deck.length + ' · Discard ' + S.discard.length +
          '<br>Best ★ ' + store.get('best', 0) + ' · progress saved</div></aside>' +
      '</div>' +
      (S.screen === 'draft' ? draftHTML() : '') +
      '</section>';
    Array.prototype.forEach.call(document.querySelectorAll('.hand .card'), function (node) {
      node.onclick = function () {
        var id = node.getAttribute('data-id');
        var i = S.selected.indexOf(id);
        if (i >= 0) S.selected.splice(i, 1);
        else if (S.selected.length < 3) S.selected.push(id);
        render();
      };
    });
    el('play').onclick = playSelected;
    el('draw').onclick = function () { if (S.hand.length < 7) { drawOne(); render(); } };
    if (S.screen === 'draft') {
      Array.prototype.forEach.call(document.querySelectorAll('.draft-card'), function (node) {
        node.onclick = function () { pickCharm(node.getAttribute('data-id')); };
      });
    }
  }
  function draftHTML() {
    if (!choices.length) choices = draftChoices();
    var html = '<div class="draft"><div class="draft-box"><h2>ACT WON — DRAFT A CHARM</h2>' +
      '<p>Choose 1 of 3 · Act ' + (S.act + 1) + ': ' + C.PUPPETS[S.act].name + ' waits</p><div class="draft-row">' +
      choices.map(function (ch) {
        return '<button class="draft-card" data-id="' + ch.id + '"><span class="draft-ico">✦</span>' +
          '<b>' + ch.name + '</b><small>' + ch.note + '</small></button>';
      }).join('') + '</div></div></div>';
    choices = [];
    return html;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && S.screen === 'play') playSelected();
    if (e.key >= '1' && e.key <= '7' && S.screen === 'play') {
      var c = S.hand[parseInt(e.key, 10) - 1]; if (!c) return;
      var i = S.selected.indexOf(c.id);
      if (i >= 0) S.selected.splice(i, 1); else if (S.selected.length < 3) S.selected.push(c.id);
      render();
    }
  });
  render();
})();
