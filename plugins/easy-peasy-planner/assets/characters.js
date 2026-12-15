/* Easy Peasy Planner characters: original SVG friends, ice-cream colours. window.EPPChars.svg(name, expression) */
(function () {
'use strict';
var INK = '#4a2f55', SKIN = '#f3c9a5';
function eyes(ex, ink) {
  ink = ink || INK;
  if (ex === 'happy') return '<path d="M38 60q7-9 14 0M68 60q7-9 14 0" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  var r = ex === 'wow' ? 7.5 : 5.5;
  return '<g class="epp-blink"><circle cx="45" cy="61" r="' + r + '" fill="' + ink + '"/><circle cx="75" cy="61" r="' + r + '" fill="' + ink + '"/><circle cx="47" cy="58.6" r="2" fill="#fff"/><circle cx="77" cy="58.6" r="2" fill="#fff"/></g>';
}
function mouth(ex, ink) {
  ink = ink || INK;
  if (ex === 'wow') return '<ellipse cx="60" cy="80" rx="6" ry="8" fill="#7a2748"/>';
  if (ex === 'think') return '<path d="M52 80q8-3 16 0" stroke="' + ink + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  if (ex === 'happy' || ex === 'wave') return '<path d="M48 74q12 14 24 0z" fill="#7a2748"/><path d="M53 79q7 5 14 0" fill="#ff9ec4"/>';
  return '<path d="M50 75q10 9 20 0" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
}
function cheeks() { return '<circle cx="36" cy="72" r="6" fill="#ff9ec4" opacity=".5"/><circle cx="84" cy="72" r="6" fill="#ff9ec4" opacity=".5"/>'; }
function hand(ex, c) { return ex === 'wave' ? '<g class="epp-wave"><circle cx="104" cy="84" r="9" fill="' + c + '"/><circle cx="104" cy="84" r="9" fill="none" stroke="rgba(0,0,0,.08)"/></g>' : ''; }
function think(ex) { return ex === 'think' ? '<circle cx="100" cy="22" r="3" fill="#d6c6ff"/><circle cx="106" cy="12" r="5" fill="#d6c6ff"/>' : ''; }

var C = {
  peasy: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#7a4a8c"/>'
      + '<circle cx="26" cy="34" r="15" fill="#ffb3cf"/><circle cx="94" cy="34" r="15" fill="#ffb3cf"/><circle cx="26" cy="34" r="8" fill="#ffd9e8"/><circle cx="94" cy="34" r="8" fill="#ffd9e8"/>'
      + '<circle cx="60" cy="62" r="42" fill="#ffb3cf"/><ellipse cx="60" cy="76" rx="24" ry="17" fill="#ffeaf2"/>'
      + '<g transform="translate(84 22) rotate(18)"><ellipse cx="-9" cy="0" rx="11" ry="7" fill="#bc3265"/><ellipse cx="9" cy="0" rx="11" ry="7" fill="#bc3265"/><circle r="4.5" fill="#8c2149"/></g>'
      + eyes(ex) + cheeks() + '<ellipse cx="60" cy="70" rx="3.2" ry="2.4" fill="#e0709f"/>' + mouth(ex) + hand(ex, '#ffb3cf') + think(ex);
  },
  minty: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#b9d8ff"/>'
      + '<ellipse cx="42" cy="18" rx="10" ry="26" fill="#a9ecd4"/><ellipse cx="78" cy="18" rx="10" ry="26" fill="#a9ecd4"/><ellipse cx="42" cy="20" rx="5" ry="18" fill="#e3f9f0"/><ellipse cx="78" cy="20" rx="5" ry="18" fill="#e3f9f0"/>'
      + '<circle cx="60" cy="66" r="40" fill="#a9ecd4"/><ellipse cx="60" cy="78" rx="22" ry="15" fill="#e3f9f0"/>'
      + eyes(ex) + cheeks() + '<ellipse cx="60" cy="71" rx="3.4" ry="2.5" fill="#e0709f"/>' + mouth(ex) + hand(ex, '#a9ecd4') + think(ex);
  },
  blu: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#fff3c4"/>'
      + '<path d="M50 24q-4-14 4-18 2 10 6 14 2-10 10-12-2 12-4 18z" fill="#9ec5f7"/>'
      + '<circle cx="60" cy="64" r="42" fill="#b9d8ff"/><circle cx="22" cy="74" r="12" fill="#9ec5f7"/><circle cx="98" cy="74" r="12" fill="#9ec5f7"/><ellipse cx="60" cy="72" rx="26" ry="22" fill="#e8f2ff"/>'
      + eyes(ex) + cheeks() + '<path d="M52 70h16l-8 11z" fill="#ffc46b"/>' + (ex === 'wow' ? '<ellipse cx="60" cy="88" rx="4" ry="3" fill="#7a2748"/>' : '') + hand(ex, '#9ec5f7') + think(ex);
  },
  kiki: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#a9ecd4"/>'
      + '<path d="M22 50L26 12l30 22z" fill="#d6c6ff"/><path d="M98 50L94 12 64 34z" fill="#d6c6ff"/><path d="M30 40l1-16 13 10z" fill="#ffd9e8"/><path d="M90 40l-1-16-13 10z" fill="#ffd9e8"/>'
      + '<circle cx="60" cy="64" r="41" fill="#d6c6ff"/><ellipse cx="60" cy="76" rx="22" ry="16" fill="#f1eaff"/>'
      + '<path d="M54 40l2 9M60 38v10M66 40l-2 9" stroke="#b9a3f5" stroke-width="3" stroke-linecap="round"/>'
      + eyes(ex) + cheeks() + '<path d="M56 69h8l-4 5z" fill="#e0709f"/>' + mouth(ex)
      + '<path d="M30 76l-16-3M30 80l-16 3M90 76l16-3M90 80l16 3" stroke="#b9a3f5" stroke-width="2" stroke-linecap="round"/>' + hand(ex, '#d6c6ff') + think(ex);
  },
  leo: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#bff0dd"/>'
      + '<circle cx="60" cy="62" r="52" fill="#ffb067"/><circle cx="28" cy="22" r="13" fill="#ffd0ae"/><circle cx="92" cy="22" r="13" fill="#ffd0ae"/><circle cx="28" cy="22" r="6" fill="#ffe9d6"/><circle cx="92" cy="22" r="6" fill="#ffe9d6"/>'
      + '<circle cx="60" cy="64" r="38" fill="#ffd9b3"/><ellipse cx="60" cy="77" rx="20" ry="14" fill="#fff0e0"/>'
      + eyes(ex) + cheeks() + '<path d="M55 69h10l-5 6z" fill="#c9566f"/>' + mouth(ex) + hand(ex, '#ffd9b3') + think(ex);
  },
  honey: function (ex) {
    return '<ellipse cx="60" cy="112" rx="32" ry="18" fill="#ffd0ae"/>'
      + '<path d="M54 24q-6-12 2-16 1 8 5 12 3-9 9-10-1 11-4 16z" fill="#ffd05a"/>'
      + '<circle cx="60" cy="64" r="42" fill="#ffe08f"/><circle cx="21" cy="76" r="12" fill="#ffd05a"/><circle cx="99" cy="76" r="12" fill="#ffd05a"/><ellipse cx="60" cy="74" rx="26" ry="20" fill="#fff3c4"/>'
      + eyes(ex) + cheeks() + '<path d="M52 70h16l-8 11z" fill="#ff9d5c"/>' + (ex === 'wow' ? '<ellipse cx="60" cy="88" rx="4" ry="3" fill="#7a2748"/>' : '') + hand(ex, '#ffd05a') + think(ex);
  }
};
window.EPPChars = {
  names: Object.keys(C),
  labels: { peasy: 'Peasy', minty: 'Minty', blu: 'Blu', honey: 'Honey', kiki: 'Kiki', leo: 'Leo' },
  svg: function (name, ex) { var f = C[name]; return f ? '<svg class="epp-char-svg" viewBox="0 -10 120 134" role="img" aria-label="' + name + '">' + f(ex || 'smile') + '</svg>' : ''; }
};
})();
