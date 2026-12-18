const L = require('./lib.js');

const CSS = `
@font-face{font-family:Fredoka;font-weight:600;src:url(fonts/fredoka-latin-600-normal.woff2)}
@font-face{font-family:Fredoka;font-weight:700;src:url(fonts/fredoka-latin-700-normal.woff2)}
@font-face{font-family:Nunito;font-weight:600;src:url(fonts/nunito-latin-600-normal.woff2)}
@font-face{font-family:Nunito;font-weight:700;src:url(fonts/nunito-latin-700-normal.woff2)}
@font-face{font-family:Nunito;font-weight:800;src:url(fonts/nunito-latin-800-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:816px 1056px;margin:0}
html,body{width:816px;background:#fff;font-family:Nunito,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:816px;height:1056px;position:relative;background:#fff;overflow:hidden;break-after:page;page-break-after:always}
.frame{position:absolute;left:20px;top:20px;right:20px;bottom:20px;border:4px solid #7b3fb0}
.card{position:absolute;left:88px;top:78px;width:640px;height:904px;overflow:hidden;box-shadow:5px 7px 16px rgba(0,0,0,.30),0 0 4px rgba(0,0,0,.12)}
.bg{position:absolute;inset:0}
.abs{position:absolute}
.in{position:absolute;inset:0;padding:14px 14px 12px;display:flex;flex-direction:column;gap:9px}
.fh{font-family:Fredoka,sans-serif}

/* ribbon title */
.ribw{position:relative;isolation:isolate;margin:0 16px}
.rib{position:relative;text-align:center;font-family:Fredoka;font-weight:700;color:#fff;text-transform:uppercase;line-height:1.04;padding:11px 20px 13px;border-radius:12px;background:var(--rc);box-shadow:0 5px 0 rgba(0,0,0,.20),inset 0 -5px 0 rgba(0,0,0,.07);letter-spacing:.2px}
.rib .big{display:block;font-size:34px}
.rib .sub{display:block;font-size:22px}
.ribw::before,.ribw::after{content:'';position:absolute;top:14px;width:36px;height:calc(100% - 6px);background:var(--rd);z-index:-1}
.ribw::before{left:-20px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,30% 50%)}
.ribw::after{right:-20px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,70% 50%);transform:scaleX(-1)}
.theme{margin:0 auto;background:#fff;border-radius:22px;padding:6px 22px;font:800 18px/1.15 Nunito;color:#1d2530;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.14)}
.theme b{color:var(--tc);font-weight:800}

/* panels */
.pn{background:#fff;border:2.5px solid var(--pc,#7b3fb0);border-radius:14px;padding:8px 9px 9px;position:relative;overflow:hidden}
.mainpn>h4{min-height:40px}
.mainpn>ul:not(.dlg){margin-top:auto!important}
.mainpn>h4+ul:not(.dlg){margin-top:0!important}
.bubble.wrap{white-space:normal;max-width:112px;text-align:center;line-height:1.15}
.pn>h4{font:700 16.5px/1.1 Fredoka;color:var(--pc,#7b3fb0);margin-bottom:5px}
.pn.c>h4{text-align:center}
.pn ul{list-style:none}
.pn li{font:700 13px/1.27 Nunito;color:#26323d;padding-left:12px;position:relative;margin:2.5px 0}
.pn li::before{content:'';position:absolute;left:1px;top:.5em;width:5.5px;height:5.5px;border-radius:50%;background:var(--pc,#7b3fb0)}
.pn p{font:700 13px/1.3 Nunito;color:#26323d}
.pn.tint{background:var(--pt,#fff)}
.pics{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:flex-end;justify-content:center;margin-top:6px}
.pics figure{display:flex;flex-direction:column;align-items:center;font:800 12px Nunito;color:#26323d;text-align:center}
.pics figcaption{margin-top:1px}
.row{display:flex;gap:10px}
.fx{display:flex;flex-direction:column}
.push{margin-top:auto!important}
.flash{width:70px;height:92px;background:#fff;border:3px solid var(--fc);border-radius:10px;text-align:center;box-shadow:0 3px 5px rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;padding-top:4px}
.flash b{font:700 26px/1 Fredoka;color:var(--fc)}
.grid{display:grid;gap:10px}
.bubble{position:relative;display:inline-block;white-space:nowrap;background:#fff;border:2px solid var(--pc,#7b3fb0);border-radius:14px;padding:4px 10px;font:800 13px/1.2 Nunito;color:#26323d;box-shadow:0 2px 4px rgba(0,0,0,.08)}
.bubble::after{content:'';position:absolute;left:18px;bottom:-8px;width:10px;height:10px;background:#fff;border-right:2px solid var(--pc,#7b3fb0);border-bottom:2px solid var(--pc,#7b3fb0);transform:rotate(45deg)}
.bubble.r::after{left:auto;right:18px}
.dlg{list-style:none}
.dlg li{padding-left:0!important;margin:5px 0!important}
.dlg li::before{display:none}
.dlg .q{display:block;font:800 14px/1.25 Nunito;color:#26323d}
.dlg .a{display:block;font:700 13.5px/1.25 Nunito;color:var(--pc);padding-left:12px}
.chip{display:inline-block;font:800 12px Nunito;background:var(--pt,#eee);color:var(--pc);border-radius:10px;padding:3px 9px;margin:2px 2px}
.ph{font:800 12px/1.3 Nunito;color:#26323d}
.letters{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
.lt{min-width:40px;height:44px;padding:0 7px;border:2.5px solid var(--lc,#7b3fb0);border-radius:10px;background:#fff;color:var(--lc,#7b3fb0);font:700 26px/39px Fredoka;text-align:center}
.lt.sm{font-size:21px;min-width:34px;height:38px;line-height:33px;padding:0 5px}
.badge{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%}
.logo-mark{width:var(--w);height:calc(var(--w)*.98);background:url(logo.png) no-repeat;background-size:calc(var(--w)*3.88) auto;background-position:calc(var(--w)*-.105) calc(var(--w)*-.105)}
.logo-text{width:var(--w);height:calc(var(--w)*.34);background:url(logo.png) no-repeat;background-size:calc(var(--w)*1.52) auto;background-position:calc(var(--w)*-.495) calc(var(--w)*-.075)}
`;

const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
const pn = (title, color, body, o = {}) =>
  `<div class="pn ${o.cls || ''}" style="--pc:${color};--pt:${o.tint || '#fff'};${o.style || ''}">${title ? `<h4>${title}</h4>` : ''}${body}</div>`;
const pics = (arr, size = 52) => `<div class="pics">${arr.map(([n, label]) => `<figure>${L.icon(n, size)}${label ? `<figcaption>${label}</figcaption>` : ''}</figure>`).join('')}</div>`;
const rib = (big, sub, color, dark) =>
  `<div class="ribw" style="--rc:${color};--rd:${dark}"><div class="rib"><span class="big">${big}</span>${sub ? `<span class="sub">${sub}</span>` : ''}</div></div>`;
const logo = (w = 130) => `<div style="display:flex;flex-direction:column;align-items:center;gap:${Math.round(w * .06)}px"><div class="logo-mark" style="--w:${w * .42}px"></div><div class="logo-text" style="--w:${w}px"></div></div>`;
const at = (html, css) => `<div class="abs" style="${css}">${html}</div>`;

const page = (cardInner, cardStyle = '') =>
  `<section class="page"><div class="frame"></div><div class="card" style="${cardStyle}">${cardInner}</div></section>`;

const doc = (pages, title) =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>${pages.join('')}</body></html>`;

// Shared "Why Kids Love Learning With Us" page (the owner's six selling points, kept as in the originals)
function whyPage(theme = 'park') {
  const cards = [
    ['Convenient Classes', '#7b3fb0', L.CAST.boy3({ size: 78, armL: 'up', shirt: '#1e88e5' }), 'Short, engaging sessions that keep kids excited, not bored.'],
    ['Female Teachers', '#d81b60', L.CAST.teacher({ size: 78, armR: 'point', armL: 'hold' }), 'Caring, qualified female teachers provide step-by-step guidance in live online classes.'],
    ['Certificate', '#43a047', L.icon('certificate', 74), 'Free E-Certificate on completion. A proud achievement your child can show at school.'],
    ['Course Outline', '#1565c0', L.icon('clipboard', 74), 'See the plan before you start. We share the full course outline so you know what your child will learn.'],
    ['Activity Learning', '#fb8c00', L.icon('blocks', 74), 'Kids pick up skills through games, activities and real practice.'],
    ['Individual Attention', '#00897b', L.CAST.mama({ size: 70, armL: 'hold' }) , 'Dedicated attention for every learner. We make sure your child feels seen, heard and supported.'],
  ];
  const card = (c, i) => `<div style="position:relative;background:#fff;border:2.5px solid ${c[1]};border-radius:16px;padding:0 9px 26px;text-align:center;box-shadow:0 3px 8px rgba(0,0,0,.14)">
    <div style="background:${c[1]};color:#fff;font:700 15px/1.05 Fredoka;text-transform:uppercase;margin:-2.5px -9px 6px;padding:8px 6px 7px;border-radius:14px 14px 10px 10px">${c[0]}</div>
    <div style="width:112px;height:112px;margin:6px auto 8px;border-radius:50%;background:${c[1]}22;display:flex;align-items:center;justify-content:center;overflow:hidden">${c[2]}</div>
    <p style="font:700 12.6px/1.32 Nunito;color:#26323d;min-height:70px">${c[3]}</p>
    <div style="position:absolute;left:50%;bottom:-14px;margin-left:-14px;width:28px;height:28px;border-radius:50%;background:${c[1]};color:#fff;font:700 14px/28px Fredoka;border:2.5px solid #fff">0${i + 1}</div></div>`;
  const bgs = {
    park: `<div class="bg" style="background:linear-gradient(#7fd1f5,#d4f1fb 40%,#b8e27c 41%,#8bc34a)"></div>`,
    class: `<div class="bg" style="background:linear-gradient(#fff3d6,#ffe9b8 55%,#c98f55 56%,#b87d44)"></div>`,
    teen: `<div class="bg" style="background:linear-gradient(#fff6dc,#ffe7ae 60%,#c28645 61%,#a8723a)"></div>`,
  };
  const deco = {
    park: at(L.rainbow(220), 'left:30px;top:2px') + at(L.sunFace(78), 'right:22px;top:6px') + at(L.icon('tree', 90), 'left:2px;top:130px') + at(L.icon('tree', 80), 'right:0;top:150px') + at(L.balloon(38, '#ef5350'), 'left:40px;top:470px') + at(L.balloon(38, '#42a5f5'), 'left:70px;top:476px'),
    class: at(L.icon('globe', 76), 'left:10px;top:10px') + at(L.icon('bag', 70), 'right:12px;top:16px') + at(L.icon('book', 70), 'left:6px;top:620px') + at(L.icon('pencil', 70), 'right:8px;top:620px'),
    teen: at(L.icon('globe', 76), 'left:10px;top:10px') + at(L.icon('rocket', 74), 'right:12px;top:10px') + at(L.icon('bulb', 62), 'left:8px;top:610px') + at(L.icon('book', 66), 'right:8px;top:616px'),
  };
  const inner = `${bgs[theme]}${deco[theme]}
   <div class="in" style="padding-top:26px">
     <div style="margin:0 auto;background:#fff;border:3px dashed #9fb4d9;border-radius:34px;padding:10px 34px 8px;text-align:center;box-shadow:0 3px 8px rgba(0,0,0,.15)">
       <div style="font:700 34px/1 Fredoka;color:#14264d;text-transform:uppercase">Why Kids Love</div>
       <div style="font:700 40px/1 Fredoka;text-transform:uppercase"><span style="color:#e53935">L</span><span style="color:#fb8c00">E</span><span style="color:#fdd835">A</span><span style="color:#43a047">R</span><span style="color:#1e88e5">N</span><span style="color:#5e35b1">I</span><span style="color:#d81b60">N</span><span style="color:#00897b">G</span></div>
       <div style="font:700 34px/1 Fredoka;color:#14264d;text-transform:uppercase">With Us</div>
       <div style="display:inline-block;background:#d81b60;color:#fff;font:700 13px Fredoka;padding:3px 16px;border-radius:8px;margin-top:5px">Fun Today, Bright Future Tomorrow!</div>
     </div>
     <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:26px;gap:12px 10px">${cards.slice(0, 3).map(card.bind(null)).join('')}</div>
     <div style="margin:30px auto 10px;background:linear-gradient(#a8743a,#8d5d2c);border:3px solid #6d4620;border-radius:10px;padding:9px 20px;text-align:center;font:700 17px/1.25 Fredoka;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35);box-shadow:0 4px 8px rgba(0,0,0,.25)">Building Skills.<br>Boosting Confidence.<br>Brightening Futures.</div>
     <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px;gap:12px 10px">${cards.slice(3).map((c, i) => card(c, i + 3)).join('')}</div>
   </div>`;
  return page(inner);
}

module.exports = { L, CSS, ul, pn, pics, rib, logo, at, page, doc, whyPage };
