// PAPER FOX THEATRE — layered paper-puppet illustration (inline SVG).
(function (root) {
  'use strict';
  function suitShape(shape, color, s) {
    s = s || 1;
    var inner = {
      flame: '<path d="M0,-14 C7,-6 11,0 8,7 C5,13 -5,13 -8,7 C-11,0 -6,-5 0,-14 Z" fill="' + color + '"/><path d="M0,-5 C4,0 5,4 2,8 C0,10 -3,9 -4,6 C-5,2 -2,-2 0,-5Z" fill="#ffd166"/>',
      leaf: '<path d="M0,-14 C10,-8 12,4 4,12 C-4,15 -12,8 -11,-2 C-10,-10 -5,-13 0,-14Z" fill="' + color + '"/><path d="M0,-11 C0,-2 0,6 -2,12" stroke="#eaf7ea" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
      drop: '<path d="M0,-15 C6,-6 11,0 11,6 A11,11 0 1 1 -11,6 C-11,0 -6,-6 0,-15Z" fill="' + color + '"/><ellipse cx="-4" cy="5" rx="3" ry="5" fill="#bdeaf7" transform="rotate(-18 -4 5)"/>',
      crescent: '<path d="M8,-13 A14,14 0 1 0 8,13 A11,11 0 1 1 8,-13Z" fill="' + color + '"/><circle cx="7" cy="-6" r="2.6" fill="#ffd166"/><circle cx="10" cy="4" r="1.8" fill="#ffd166"/>'
    }[shape];
    return '<g transform="scale(' + s + ')">' + inner + '</g>';
  }
  // One great tail: layered paper flame with bands, tip and pattern dots.
  function tail(angle, len, lit, i) {
    var body = lit ? '#f07f2e' : '#d9c7ae';
    var mid = lit ? '#f6a24b' : '#e4d6bf';
    var tip = lit ? '#fff3df' : '#efe6d4';
    var band = lit ? '#c94f1e' : '#c3b096';
    return '<g transform="rotate(' + angle + ' 0 0)">' +
      '<path d="M0,0 C-26,-' + len * 0.35 + ' -20,-' + len * 0.8 + ' 0,-' + len +
      ' C20,-' + len * 0.8 + ' 26,-' + len * 0.35 + ' 0,0Z" fill="' + body + '" stroke="#8a4a1f" stroke-width="2.5"/>' +
      '<path d="M0,-' + len * 0.18 + ' C-16,-' + len * 0.45 + ' -13,-' + len * 0.78 + ' 0,-' + len * 0.96 +
      ' C13,-' + len * 0.78 + ' 16,-' + len * 0.45 + ' 0,-' + len * 0.18 + 'Z" fill="' + mid + '"/>' +
      '<path d="M-13,-' + len * 0.62 + ' Q0,-' + len * 0.52 + ' 13,-' + len * 0.62 + ' L10,-' + len * 0.74 +
      ' Q0,-' + len * 0.66 + ' -10,-' + len * 0.74 + 'Z" fill="' + band + '" opacity="0.85"/>' +
      '<path d="M0,-' + len + ' C9,-' + len * 0.88 + ' 11,-' + len * 0.8 + ' 8,-' + len * 0.72 +
      ' Q0,-' + len * 0.8 + ' -8,-' + len * 0.72 + ' C-11,-' + len * 0.8 + ' -9,-' + len * 0.88 + ' 0,-' + len + 'Z" fill="' + tip + '"/>' +
      (lit ? '<circle cx="-6" cy="-' + len * 0.4 + '" r="3" fill="#ffe1b8"/><circle cx="7" cy="-' + len * 0.3 + '" r="2.4" fill="#ffe1b8"/>' : '') +
      '<text x="0" y="-' + (len + 8) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' +
      (lit ? '#c94f1e' : '#a08b6d') + '">' + (i + 1) + '</text></g>';
  }
  // The Paper Fox herself: nine tails, layered fur, collar of bells, fan.
  function fox(litTails, mood) {
    var tails = '';
    var angles = [-72, -54, -36, -18, 0, 18, 36, 54, 72];
    var lens = [150, 185, 215, 235, 245, 235, 215, 185, 150];
    for (var i = 0; i < 9; i++) tails += tail(angles[i], lens[i], i < litTails, i);
    var eye = mood === 'loss'
      ? '<path d="M-34,-118 l14,10 M-20,-118 l-14,10" stroke="#33231a" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M20,-118 l14,10 M34,-118 l-14,10" stroke="#33231a" stroke-width="4" stroke-linecap="round"/>'
      : '<ellipse cx="-27" cy="-112" rx="7" ry="10" fill="#33231a"/><ellipse cx="27" cy="-112" rx="7" ry="10" fill="#33231a"/>' +
        '<circle cx="-29" cy="-116" r="2.6" fill="#fff"/><circle cx="25" cy="-116" r="2.6" fill="#fff"/>' +
        '<path d="M-40,-128 Q-27,-136 -14,-128 M14,-128 Q27,-136 40,-128" stroke="#8a4a1f" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var mouth = mood === 'win'
      ? '<path d="M-20,-66 Q0,-48 20,-66 Q12,-52 0,-52 Q-12,-52 -20,-66Z" fill="#7a2e1d"/><path d="M-14,-63 l5,8 5,-8 M4,-63 l5,8 5,-8" fill="#fff"/>'
      : mood === 'loss'
        ? '<path d="M-16,-56 Q0,-66 16,-56" stroke="#7a2e1d" stroke-width="4" fill="none" stroke-linecap="round"/>'
        : '<path d="M-18,-64 Q0,-50 18,-64" stroke="#7a2e1d" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<path d="M8,-59 l4,9 5,-8" fill="#fff" stroke="#d8c9b8"/>';
    return '<svg viewBox="-230 -300 460 340" class="fox-svg" aria-label="The Paper Fox, ' + litTails + ' of nine tails lit">' +
      '<g class="tails">' + tails + '</g>' +
      // puppet strings
      '<path d="M-58,-196 L-120,-300 M58,-196 L120,-300 M-88,-40 L-180,-300 M88,-40 L180,-300" stroke="#8a6d4f" stroke-width="2" stroke-dasharray="5 4"/>' +
      // body: layered paper robe with wave pattern
      '<path d="M-62,34 C-70,-30 -48,-72 0,-76 C48,-72 70,-30 62,34 Q0,52 -62,34Z" fill="#147d9e" stroke="#0d4a5e" stroke-width="3"/>' +
      '<path d="M-62,10 Q-31,-8 0,10 Q31,-8 62,10 L62,34 Q0,52 -62,34Z" fill="#1b9aaa"/>' +
      '<path d="M-48,-28 Q-24,-44 0,-28 Q24,-44 48,-28" stroke="#bdeaf7" stroke-width="4" fill="none"/>' +
      '<path d="M0,-76 L-20,-30 L0,-14 L20,-30Z" fill="#fff3df"/>' +
      // paws + fan
      '<g transform="translate(74,-18) rotate(18)"><path d="M0,0 L-44,-52 A66,66 0 0 1 44,-52Z" fill="#c94f6d" stroke="#8e2f47" stroke-width="3"/>' +
      '<path d="M0,0 L-30,-58 M0,0 L0,-66 M0,0 L30,-58" stroke="#f3c6d3" stroke-width="3"/><circle cx="0" cy="-38" r="9" fill="#ffd166"/></g>' +
      '<ellipse cx="-70" cy="-6" rx="17" ry="24" fill="#f07f2e" stroke="#8a4a1f" stroke-width="3" transform="rotate(24 -70 -6)"/>' +
      '<ellipse cx="70" cy="2" rx="16" ry="22" fill="#f07f2e" stroke="#8a4a1f" stroke-width="3" transform="rotate(-20 70 2)"/>' +
      // ears
      '<path d="M-52,-146 L-88,-232 L-8,-182Z" fill="#f07f2e" stroke="#8a4a1f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M52,-146 L88,-232 L8,-182Z" fill="#f07f2e" stroke="#8a4a1f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-52,-164 L-74,-216 L-24,-182Z" fill="#7b4fa6"/><path d="M52,-164 L74,-216 L24,-182Z" fill="#7b4fa6"/>' +
      '<path d="M-66,-196 l10,14 M66,-196 l-10,14" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="-52" cy="-178" r="4" fill="#ffd166"/><circle cx="52" cy="-178" r="4" fill="#ffd166"/>' +
      // head: layered cheeks, forehead tuft, muzzle
      '<path d="M0,-196 C46,-196 68,-162 64,-122 C86,-112 74,-84 50,-82 C44,-58 24,-44 0,-44 C-24,-44 -44,-58 -50,-82 C-74,-84 -86,-112 -64,-122 C-68,-162 -46,-196 0,-196Z" fill="#f58a3c" stroke="#8a4a1f" stroke-width="3"/>' +
      '<path d="M-64,-122 C-86,-112 -74,-84 -50,-82 C-58,-98 -62,-110 -64,-122Z" fill="#fff3df"/>' +
      '<path d="M64,-122 C86,-112 74,-84 50,-82 C58,-98 62,-110 64,-122Z" fill="#fff3df"/>' +
      '<path d="M-16,-196 L0,-218 L8,-198 L20,-214 L22,-192 Q0,-184 -16,-196Z" fill="#f6a24b" stroke="#8a4a1f" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M-36,-88 Q0,-104 36,-88 Q30,-56 0,-46 Q-30,-56 -36,-88Z" fill="#fff6e8"/>' +
      '<path d="M-11,-88 Q0,-96 11,-88 Q8,-76 0,-76 Q-8,-76 -11,-88Z" fill="#33231a"/>' +
      '<circle cx="-48" cy="-92" r="9" fill="#f2a65a" opacity="0.8"/><circle cx="48" cy="-92" r="9" fill="#f2a65a" opacity="0.8"/>' +
      '<path d="M-52,-140 q6,6 12,0 M40,-140 q6,6 12,0" stroke="#c96a2b" stroke-width="3" fill="none"/>' +
      eye + mouth +
      // collar of bells
      '<path d="M-38,-46 Q0,-30 38,-46 L34,-32 Q0,-18 -34,-32Z" fill="#c94f1e"/>' +
      '<circle cx="-24" cy="-30" r="7" fill="#ffd166" stroke="#b8860b" stroke-width="2"/>' +
      '<circle cx="0" cy="-24" r="8" fill="#ffd166" stroke="#b8860b" stroke-width="2"/>' +
      '<circle cx="24" cy="-30" r="7" fill="#ffd166" stroke="#b8860b" stroke-width="2"/>' +
      '</svg>';
  }
  // Rival puppets: distinct silhouettes per kind, paper-cut style.
  function puppet(p) {
    var ears = {
      moth: '<ellipse cx="-34" cy="-30" rx="26" ry="40" fill="' + p.hue + '" opacity="0.75" transform="rotate(-30 -34 -30)"/><ellipse cx="34" cy="-30" rx="26" ry="40" fill="' + p.hue + '" opacity="0.75" transform="rotate(30 34 -30)"/><path d="M-8,-58 Q-24,-84 -40,-88 M8,-58 Q24,-84 40,-88" stroke="#5b4a3a" stroke-width="4" fill="none"/>',
      frog: '<circle cx="-26" cy="-56" r="15" fill="' + p.hue + '" stroke="#3a6b3a" stroke-width="3"/><circle cx="26" cy="-56" r="15" fill="' + p.hue + '" stroke="#3a6b3a" stroke-width="3"/><circle cx="-26" cy="-58" r="6" fill="#223"/><circle cx="26" cy="-58" r="6" fill="#223"/>',
      owl: '<path d="M-40,-44 L-48,-78 L-14,-58Z M40,-44 L48,-78 L14,-58Z" fill="' + p.hue + '" stroke="#5b3a22" stroke-width="3"/><circle cx="-18" cy="-34" r="15" fill="#fff3df"/><circle cx="18" cy="-34" r="15" fill="#fff3df"/><circle cx="-18" cy="-34" r="7" fill="#223"/><circle cx="18" cy="-34" r="7" fill="#223"/><path d="M-7,-16 L0,-6 L7,-16Z" fill="#e8a13a"/>',
      cat: '<path d="M-42,-40 L-50,-80 L-12,-56Z M42,-40 L50,-80 L12,-56Z" fill="' + p.hue + '" stroke="#7a4a1f" stroke-width="3"/><path d="M-44,-22 h-22 M44,-22 h22 M-42,-12 l-20,6 M42,-12 l20,6" stroke="#7a4a1f" stroke-width="3"/>',
      bear: '<circle cx="-38" cy="-52" r="17" fill="' + p.hue + '" stroke="#4a2e1e" stroke-width="3"/><circle cx="38" cy="-52" r="17" fill="' + p.hue + '" stroke="#4a2e1e" stroke-width="3"/><circle cx="-38" cy="-52" r="8" fill="#d9b48f"/><circle cx="38" cy="-52" r="8" fill="#d9b48f"/>',
      crane: '<path d="M0,-62 L64,-40 L2,-34Z" fill="#e8a13a" stroke="#9c6a1e" stroke-width="2.5"/><circle cx="-6" cy="-72" r="9" fill="#c94f6d"/><path d="M-30,-66 Q0,-88 30,-66" stroke="#8a8578" stroke-width="5" fill="none"/>',
      wolf: '<path d="M-40,-42 L-52,-86 L-10,-58Z M40,-42 L52,-86 L10,-58Z" fill="' + p.hue + '" stroke="#3d4656" stroke-width="3"/><path d="M-16,-8 L0,16 L16,-8 Q0,-16 -16,-8Z" fill="#e8ecf2"/><path d="M-8,-4 l4,9 4,-9 M2,-4 l4,9 4,-9" fill="#fff"/>',
      queen: '<path d="M-44,-52 L-30,-88 L-12,-60 L0,-94 L12,-60 L30,-88 L44,-52Z" fill="#ffd166" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"/><path d="M-40,-30 Q0,-52 40,-30 L40,-8 Q0,-26 -40,-8Z" fill="#33231a"/><ellipse cx="-18" cy="-24" rx="8" ry="5" fill="#fff"/><ellipse cx="18" cy="-24" rx="8" ry="5" fill="#fff"/>',
      moon: '<path d="M34,-78 A62,62 0 1 0 34,34 A48,48 0 1 1 34,-78Z" fill="' + p.hue + '" stroke="#b89b3e" stroke-width="3"/><circle cx="-38" cy="-52" r="5" fill="#fff"/><circle cx="44" cy="-20" r="4" fill="#fff"/><circle cx="30" cy="30" r="5" fill="#fff"/>'
    }[p.kind] || '';
    var face = (p.kind === 'owl' || p.kind === 'queen' || p.kind === 'moon') ? '' :
      '<ellipse cx="-17" cy="-30" rx="6" ry="8" fill="#223"/><ellipse cx="17" cy="-30" rx="6" ry="8" fill="#223"/>' +
      '<circle cx="-19" cy="-33" r="2" fill="#fff"/><circle cx="15" cy="-33" r="2" fill="#fff"/>' +
      '<path d="M-14,-8 Q0,2 14,-8" stroke="#43302a" stroke-width="4" fill="none" stroke-linecap="round"/>';
    return '<svg viewBox="-95 -105 190 165" class="puppet-svg" aria-label="' + p.name + '">' +
      '<path d="M-30,-70 L-70,-105 M30,-70 L70,-105" stroke="#8a6d4f" stroke-width="2" stroke-dasharray="5 4"/>' +
      ears +
      (p.kind === 'moon' ? '' : '<ellipse cx="0" cy="-26" rx="46" ry="44" fill="' + p.hue + '" stroke="#5b4a3a" stroke-width="3"/>') +
      '<ellipse cx="0" cy="-8" rx="24" ry="18" fill="#fff6e8" opacity="0.9"/>' + face +
      '<path d="M-34,52 C-38,20 -20,8 0,8 C20,8 38,20 34,52 Q0,62 -34,52Z" fill="#7b4fa6" stroke="#4a2e66" stroke-width="3"/>' +
      '<circle cx="0" cy="26" r="8" fill="#ffd166" stroke="#b8860b" stroke-width="2"/></svg>';
  }
  root.FoxArt = { suitShape: suitShape, fox: fox, puppet: puppet };
})(typeof window !== 'undefined' ? window : globalThis);
