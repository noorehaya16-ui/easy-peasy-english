const { L, ul, pn, pics, rib, logo, at, page, whyPage } = require('./common.js');
const C = L.CAST;

const sky = () => `<div class="bg" style="background:linear-gradient(#8fd3f7 0%,#dff3fc 22%,#a7d96a 23%,#8cc84f 100%)"></div>`;
const flowers = (n = 8) => Array.from({ length: n }, (_, i) => at(L.flower(18 + (i % 3) * 5, ['#f06292', '#fff', '#ffb74d', '#ba68c8'][i % 4]), `left:${20 + i * (600 / n)}px;bottom:${3 + (i % 3) * 4}px;opacity:.9`)).join('');
const tiles = (arr, col, o = '') => `<div class="letters" style="--lc:${col}">${arr.map(t => `<span class="lt ${o}">${t}</span>`).join('')}</div>`;
const dlg = (arr, col) => `<ul class="dlg" style="--pc:${col}">${arr.map(([q, a]) => `<li><span class="q">&ldquo;${q}&rdquo;</span><span class="a">&rarr; &ldquo;${a}&rdquo;</span></li>`).join('')}</ul>`;
const cup = L.icon('trophy', 58);
const flash = (l, ic, col) => `<div class="flash" style="--fc:${col}"><b>${l}</b>${L.icon(ic, 46)}</div>`;
const bub = (t, col, r = false) => `<span class="bubble ${r ? 'r' : ''}" style="--pc:${col}">${t}</span>`;
const duo = (kl, kr, bl, br, h = 200, top2 = 62) => `<div class="push" style="position:relative;height:${h}px;margin-top:6px"><div style="position:absolute;left:-4px;bottom:0">${kl}</div><div style="position:absolute;right:-4px;bottom:0">${kr}</div><div style="position:absolute;left:4px;top:0">${bl}</div><div style="position:absolute;right:4px;top:${top2}px">${br}</div></div>`;
const dot = c => `<span style="display:block;width:38px;height:38px;border-radius:50%;background:${c};box-shadow:inset -5px -6px 0 rgba(0,0,0,.14),0 2px 3px rgba(0,0,0,.2)"></span>`;

// ---------- Cover ----------
function cover() {
  const bgc = `<div class="bg" style="background:radial-gradient(circle at 50% 0%,#fff 0%,#fbf3f7 55%,#f6e9f1 100%)"></div>`;
  const deco =
    at(L.cloudSvg(74), 'left:112px;top:14px') + at(L.starDeco(52), 'right:32px;top:26px') + at(L.icon('book', 68), 'left:22px;top:60px;transform:rotate(-14deg)') + at(L.heart(24), 'right:60px;top:130px') +
    at(`<svg width="130" height="40" viewBox="0 0 130 40"><path d="M2 8q30 -14 60 6t64 6" stroke="#c2185b" stroke-width="2.5" fill="none" stroke-dasharray="7 6"/></svg>`, 'left:14px;top:12px') +
    at(`<svg width="90" height="90" viewBox="0 0 90 90"><path d="M4 20q36 -14 50 20t30 36" stroke="#3a2a52" stroke-width="2.5" fill="none" stroke-dasharray="7 6"/></svg>`, 'right:0;top:56px');
  const clouds = `<div class="abs" style="left:0;right:0;top:470px;height:300px;background:linear-gradient(#cfe8f8,#e9f6fd 70%,transparent)"></div>` + at(L.cloudSvg(170, .95), 'left:-30px;top:480px') + at(L.cloudSvg(150, .95), 'right:-24px;top:520px');
  const ground = `<div class="abs" style="left:0;right:0;bottom:0;height:170px;background:linear-gradient(#f9e2b8,#f2cf93)"></div>`;
  const title = `<div class="abs" style="left:0;right:0;top:172px;text-align:center;text-transform:uppercase;font-family:Fredoka;font-weight:700;line-height:.98">
    <div style="font-size:80px;color:#3b1f4f">English</div>
    <div style="font-size:62px;color:#b3295c">Language &amp;</div>
    <div style="font-size:60px;color:#3b1f4f">Phonics Course</div>
    <div style="font-size:54px;color:#b3295c">For Kids Ages</div></div>`;
  const ban = at(`<div style="background:#a9275a;color:#fff;font:700 50px/1 Fredoka;padding:6px 52px 10px;border-radius:6px;box-shadow:0 5px 0 rgba(0,0,0,.18);border:3px dashed rgba(255,255,255,.7);outline:5px solid #a9275a;white-space:nowrap">(3&ndash;5 Years)</div>`, 'left:50%;top:482px;transform:translateX(-50%)');
  const pill = at(`<div style="background:#3b1f4f;color:#fff;font:700 18px/1 Fredoka;padding:9px 20px;border-radius:20px;text-transform:uppercase;white-space:nowrap">Course Duration (12 Weeks)</div>`, 'left:50%;top:566px;transform:translateX(-50%)');
  const easel = at(`<div style="width:104px;height:140px;background:#fff;border:6px solid #b57a3c;border-radius:6px;padding:10px 6px;text-align:center;font:700 15px/1.1 Fredoka;color:#fb8c00;box-shadow:0 3px 6px rgba(0,0,0,.2)">LET&rsquo;S<br><span style="color:#43a047">LEARN</span><br><span style="color:#1e88e5">&amp;</span><br><span style="color:#d81b60">HAVE FUN!</span></div><div style="width:6px;height:50px;background:#b57a3c;margin:0 auto"></div>`, 'right:-4px;top:566px;transform:scale(.82);transform-origin:top right');
  const kids =
    at(C.boy1({ size: 164, armL: 'up', armR: 'hold', shirt: '#43a047' }), 'left:30px;top:640px') +
    at(C.girl1({ size: 176, armL: 'point', armR: 'hold', shirt: '#ec407a' }), 'left:218px;top:622px') +
    at(C.boy2({ size: 164, armL: 'hold', armR: 'hold', shirt: '#fbc02d' }), 'left:410px;top:640px');
  const props =
    at(L.icon('blocks', 84), 'left:10px;top:790px') + at(L.icon('book', 70), 'left:138px;top:812px') +
    at(`<div class="flash" style="--fc:#43a047;width:68px;height:88px"><b>Aa</b>${L.icon('apple', 40)}</div>`, 'left:240px;top:796px;transform:rotate(-6deg)') +
    at(`<div class="flash" style="--fc:#1e88e5;width:68px;height:88px"><b>Bb</b>${L.icon('ball', 40)}</div>`, 'left:330px;top:800px;transform:rotate(4deg)') +
    at(`<div class="flash" style="--fc:#fb8c00;width:68px;height:88px"><b>Cc</b>${L.icon('cat', 40)}</div>`, 'left:420px;top:798px;transform:rotate(-3deg)') +
    at(L.icon('crayons', 84), 'right:14px;top:800px');
  return page(`${bgc}${clouds}${ground}${deco}${at(logo(150), 'left:50%;top:26px;transform:translateX(-50%)')}${title}${ban}${pill}${easel}${kids}${props}`);
}

// ---------- End goals ----------
function goals() {
  const bg = `<div class="bg" style="background:linear-gradient(#e9f4ff,#fdf4fb 50%,#eefbe6)"></div>`;
  const deco = at(L.sunFace(72), 'left:6px;top:6px') + at(L.rainbow(190), 'left:70px;top:10px') + at(L.icon('rocket', 70), 'right:70px;top:4px') + at(L.balloon(48, '#fb8c00'), 'right:6px;top:4px') + at(L.starDeco(22, '#9575cd'), 'left:290px;top:14px');
  const ban = `<div style="margin-top:46px">${rib('End Goals By Week 12', '', '#5e35b1', '#4527a0')}</div>`;
  const g = (n, col, tint, title, body) => `<div class="pn fx" style="--pc:${col};--pt:${tint};background:${tint};border-radius:16px;padding:9px 9px;min-height:186px"><div style="display:flex;gap:6px;align-items:flex-start"><span style="flex:none;width:26px;height:26px;border-radius:50%;background:${col};color:#fff;font:700 16px/26px Fredoka;text-align:center">${n}</span><h4 style="font:700 14.5px/1.12 Fredoka;color:${col};margin:0">${title}</h4></div>${body}</div>`;
  const card = (l, col) => `<span style="width:44px;height:52px;border:2.5px solid ${col};border-radius:8px;background:#fff;text-align:center;font:700 20px/1 Fredoka;color:${col};padding-top:4px;display:inline-block">${l}</span>`;
  const g1 = `<div style="display:flex;gap:5px;justify-content:center;margin-top:8px">${card('Aa', '#43a047')}${card('Bb', '#1e88e5')}${card('Cc', '#fb8c00')}</div><div style="margin-top:6px">${tiles(['sh', 'ch', 'th', 'ng'], '#5e35b1', 'sm')}</div>`;
  const g2 = `<div style="display:flex;flex-direction:column;gap:2px;margin-top:6px"><div style="display:flex;align-items:flex-end;gap:4px">${C.boy1({ size: 52, armL: 'up' })}<div style="margin-bottom:22px"><span class="bubble wrap" style="--pc:#43a047;font-size:11.5px">Hello! How are you?</span></div></div><div style="display:flex;align-items:flex-end;justify-content:flex-end;gap:4px"><div style="margin-bottom:22px"><span class="bubble wrap r" style="--pc:#d81b60;font-size:11.5px">I am fine, thank you!</span></div>${C.girl1({ size: 52, armR: 'up' })}</div></div>`;
  const g3 = `<div style="display:flex;gap:6px;align-items:flex-end;margin-top:10px"><div>${C.teacherH({ size: 76, armR: 'point' })}</div><div style="flex:1;background:#fffdf3;border:2px solid #d9c9a3;border-radius:6px;padding:6px 7px;font:700 11.5px/1.5 Nunito;color:#26323d"><b style="color:#1e88e5">1.</b> Take your book.<br><b style="color:#1e88e5">2.</b> Open the page.<br><b style="color:#1e88e5">3.</b> Point to the picture.</div></div><div class="push" style="display:flex;justify-content:center;gap:12px;margin-top:6px">${L.icon('book', 44)}${L.icon('pencil', 44)}</div>`;
  const g4 = `<div style="display:flex;gap:6px;align-items:flex-end;margin-top:10px"><div>${C.boy2({ size: 66, armR: 'point' })}</div><div style="display:flex;flex-direction:column;gap:8px;flex:1;align-items:flex-start">${bub('I like apples.', '#fb8c00')}${bub('This is my toy.', '#fb8c00')}${bub('I am happy!', '#fb8c00')}</div></div>`;
  const g5 = `<div style="display:flex;gap:6px;align-items:flex-end;margin-top:10px"><div>${C.girl3({ size: 62, armL: 'hold', armR: 'hold' })}</div><div style="display:flex;flex-direction:column;gap:5px;flex:1;align-items:flex-start">${bub('Please.', '#d81b60')}${bub('Thank you.', '#d81b60')}${bub('Excuse me.', '#d81b60')}${bub('I need help.', '#d81b60')}</div></div>`;
  const g6 = `<div style="display:flex;gap:6px;align-items:center;margin-top:12px"><div>${C.boy3({ size: 64, armL: 'hold', armR: 'hold' })}</div><div style="flex:1;text-align:center;font:700 44px/1 Fredoka;color:#26a69a"><span style="border-bottom:3px dashed #26a69a">A</span> <span style="border-bottom:3px dashed #26a69a">a</span></div></div><div class="push" style="display:flex;justify-content:center;gap:10px;margin-top:6px">${L.icon('pencil', 44)}${L.icon('crayons', 44)}</div>`;
  const learn = (n, label, col) => `<div style="text-align:center;width:92px"><div style="width:56px;height:56px;border-radius:50%;border:3px solid ${col};background:#fff;margin:0 auto;display:flex;align-items:center;justify-content:center">${n}</div><div style="font:800 11.5px/1.15 Nunito;color:#26323d;margin-top:4px">${label}</div></div>`;
  const wk = `<div style="text-align:center;margin-top:8px"><span style="display:inline-block;background:#7b3fb0;color:#fff;font:700 20px/1 Fredoka;text-transform:uppercase;padding:7px 28px;border-radius:8px;box-shadow:0 3px 0 rgba(0,0,0,.2)">What Kids Will Learn</span></div>
   <div style="display:flex;justify-content:space-between;margin-top:8px">${learn(L.icon('headphones', 38), 'Listening Skills', '#fb8c00')}${learn(L.icon('chat', 38), 'Speaking (Structured Dialogues)', '#43a047')}${learn(L.icon('book', 40), 'Vocabulary Building', '#1e88e5')}${learn(`<span style="font:700 23px Fredoka;color:#7b3fb0">ABc</span>`, 'Phonics Mastery', '#7b3fb0')}${learn(L.icon('happy', 38), 'Social Skills &amp; Manners', '#d81b60')}${learn(L.icon('star', 38), 'Confidence &amp; Fun!', '#e91e63')}</div>`;
  const info = `<div class="grid" style="grid-template-columns:1fr .8fr 1.5fr;margin-top:10px">
    ${pn('Level:', '#fb8c00', `<p>Pre-A1 (Cambridge Starters equivalent)</p>`, { tint: '#fff8ec' })}
    ${pn('Duration:', '#43a047', `<p style="font-size:16px">12 Weeks</p>`, { tint: '#f1faed' })}
    ${pn('Focus:', '#1e88e5', `<p>Listening, speaking (structured dialogues), phonics, colours, shapes, fruits, vegetables, animals, social skills and confidence.</p>`, { tint: '#eef6ff' })}</div>`;
  return page(`${bg}${deco}<div class="in" style="padding-top:8px">${ban}
   <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:6px">
     ${g(1, '#7b3fb0', '#f5effb', 'Recognise All 42 Letter Sounds &amp; Blend Words', g1)}
     ${g(2, '#43a047', '#eef8ec', 'Use Structured English Dialogues Confidently', g2)}
     ${g(3, '#1e88e5', '#eaf3fd', 'Follow 2&ndash;3 Step Classroom Instructions', g3)}
     ${g(4, '#fb8c00', '#fff4e6', 'Speak In Short Natural Sentences', g4)}
     ${g(5, '#d81b60', '#fdeaf2', 'Use Manners &amp; Express Needs In English', g5)}
     ${g(6, '#00897b', '#e6f6f3', 'Develop Fine Motor Skills &amp; Writing Readiness', g6)}
   </div>${wk}${info}</div>`);
}

// ---------- Week pages ----------
function week(d) {
  const kidsTop = at(d.kL, 'left:-2px;top:36px') + at(d.kR, 'right:-2px;top:36px');
  const deco = (d.deco || '') + at(L.sunFace(70), 'right:70px;top:-6px') + at(L.cloudSvg(70, .9), 'left:90px;top:4px');
  const header = `<div style="margin:32px 62px 0">${rib(d.t1, d.t2, d.col, d.dark)}</div><div class="theme" style="--tc:${d.col};margin-top:-2px">Theme: <b>${d.theme}</b></div>`;
  const main = `<div class="grid" style="grid-template-columns:1.08fr 1.06fr .9fr;flex:1;min-height:0;margin-top:2px">
     ${pn('Speaking &amp; Vocabulary:', d.col, d.vocab, { cls: 'fx mainpn', style: 'grid-row:1/3' })}
     ${pn('Dialogue Focus<br><span style="font-weight:600;font-size:12px">(' + (d.mastery ? 'Mastery' : 'Rotational') + '):</span>', d.col, d.dialogue, { cls: 'fx mainpn', style: 'grid-row:1/3' })}
     ${d.right}
   </div>`;
  const bot = `<div class="grid" style="grid-template-columns:${d.botCols || '1fr 1fr 1fr'};height:${d.botH || 168}px">${d.bottom.join('')}</div>`;
  return page(`${sky()}${deco}${flowers(9)}<div class="in" style="padding-top:4px">${header}${main}${bot}</div>${kidsTop}`);
}
const sideR = (o = {}) => o;
const right2 = (a, b) => a + b;
const weeks = [];

// W1-2
weeks.push(week({
  t1: 'Week 1&ndash;2:', t2: 'First English + Short Vowels &amp; Basic Consonants', col: '#d81b60', dark: '#ad1457', theme: 'My First English Sounds &amp; Manners',
  deco: at(L.rainbow(210), 'left:150px;top:-8px'),
  kL: C.boy2({ size: 92, armL: 'up' }), kR: C.girl1({ size: 92, armR: 'up' }),
  vocab: `<ul><li>Greetings &amp; manners:</li></ul><div style="display:flex;flex-wrap:wrap;gap:8px 6px;margin:2px 0 4px 10px">${bub('Hello', '#d81b60')}${bub('Bye', '#d81b60')}${bub('Please', '#d81b60')}${bub('Thank You', '#d81b60')}</div>
    <ul style="margin-top:12px"><li>Family: Mama, Papa</li></ul>
    <div class="pics" style="margin-top:2px"><figure>${C.mama({ size: 78, armR: 'up' })}<figcaption>Mama</figcaption></figure><figure>${C.papa({ size: 78, armL: 'up' })}<figcaption>Papa</figcaption></figure></div>
    <ul class="push" style="margin-top:8px"><li>Objects: Ball, Cat, Dog</li></ul>${pics([['ball', 'Ball'], ['cat', 'Cat'], ['dog', 'Dog']], 50)}`,
  dialogue: `${dlg([['Hello! How are you?', 'I am fine, thank you.'], ['What is your name?', 'My name is _.'], ['Can you help me?', 'Yes, of course.'], ['May I come in?', 'Yes, come in.']], '#d81b60')}
    ${duo(C.boy1({ size: 92, armL: 'up' }), C.girl1({ size: 92, armR: 'up' }), bub('Hello!', '#d81b60'), bub('I&rsquo;m fine!', '#d81b60', true), 150, 40)}`,
  right: pn('Phonics:', '#d81b60', `<p style="margin-bottom:5px">Week 1</p>${tiles(['a', 'e', 'i', 'o', 'u'], '#d81b60')}<p style="margin:12px 0 5px">Week 2</p>${tiles(['b', 'c', 'd', 'f', 'g'], '#3949ab')}<div class="push" style="display:flex;gap:6px;justify-content:center">${flash('a', 'apple', '#e53935')}${flash('b', 'ball', '#1e88e5')}</div>`, { cls: 'fx mainpn', style: 'grid-row:1/3' }),
  bottom: [
    pn('Social Skill:', '#43a047', `<p>Using polite words &amp; turn-taking</p><div style="display:flex;justify-content:center;gap:2px;margin-top:4px">${C.boy1({ size: 62, armR: 'hold' })}${C.boy2({ size: 62, armL: 'hold' })}</div>`),
    pn('Home Use Phrases:', '#1e88e5', `<p>&ldquo;Water please&rdquo;<br>&ldquo;Thank you, Mama&rdquo;</p><div style="display:flex;align-items:flex-end;gap:2px">${L.icon('bottle', 52)}${C.girl2({ size: 62, armL: 'up' })}</div>`),
    pn('Activities:', '#fb8c00', `<p>Sound hunt, flashcards, hello song, role-play dialogues</p><div style="display:flex;gap:6px;margin-top:4px;align-items:center">${L.icon('car', 52)}<span class="lt sm" style="--lc:#fb8c00">A</span><span class="lt sm" style="--lc:#1e88e5">B</span></div>`),
    pn('Learning Outcomes:', '#8e24aa', `<p>Child greets and responds in English with manners</p><div style="text-align:right">${cup}</div>`),
  ],
  botCols: '1fr 1.05fr 1.1fr .95fr',
}));

// W3-4
weeks.push(week({
  t1: 'Week 3&ndash;4:', t2: 'Colours, Shapes &amp; Early Sound Building', col: '#2e7d32', dark: '#1b5e20', theme: 'My Colourful World',
  deco: at(L.rainbow(200), 'left:150px;top:-8px') + at(L.kite(52), 'right:6px;top:140px;transform:rotate(12deg)'),
  kL: C.boy4({ size: 92, armL: 'up' }) + at(L.balloon(34, '#ef5350'), 'left:80px;top:-20px') + at(L.balloon(34, '#fdd835'), 'left:104px;top:-28px'), kR: C.girl3({ size: 92, armR: 'up' }),
  vocab: `<ul><li>Colours: Red, Blue, Yellow, Green</li></ul>
    <div class="pics" style="margin-top:2px">${[['#e53935', 'Red'], ['#1e88e5', 'Blue'], ['#fdd835', 'Yellow'], ['#43a047', 'Green']].map(([c, n]) => `<figure>${dot(c)}<figcaption>${n}</figcaption></figure>`).join('')}</div>
    <ul style="margin-top:10px"><li>Shapes: Circle, Square, Triangle, Star</li></ul>${pics([['circle', 'Circle'], ['square', 'Square'], ['triangle', 'Triangle'], ['starShape', 'Star']], 40)}
    <ul class="push" style="margin-top:10px"><li>Simple sentences:</li></ul><div style="display:flex;flex-direction:column;gap:8px;margin:0 0 6px 10px;align-items:flex-start">${bub('This is a circle.', '#2e7d32')}${bub('It is red.', '#2e7d32')}</div>`,
  dialogue: `${dlg([['Can I have that pencil?', 'Here you go.'], ['What colour is it?', 'It is blue.'], ['Is it a square?', 'No, it is a circle.']], '#2e7d32')}
    <div style="margin:auto 0">${pics([['pencil', ''], ['crayons', '']], 70)}</div>
    ${duo(C.boy4({ size: 96, armR: 'up' }), C.girl3({ size: 96, armL: 'hold' }), bub('Pencil, please.', '#2e7d32'), bub('Here you go!', '#2e7d32', true), 170, 42)}`,
  right: pn('Phonics:', '#2e7d32', `${tiles(['h', 'j', 'k', 'l', 'm'], '#e53935', 'sm')}<div style="height:6px"></div>${tiles(['n', 'p', 'q', 'r', 's'], '#2e7d32', 'sm')}<div class="push" style="display:flex;gap:4px;justify-content:center">${flash('h', 'cat', '#e53935')}${flash('k', 'starShape', '#1e88e5')}</div>`, { cls: 'fx' }) +
    pn('Fine Motor:', '#2e7d32', `<p>Tracing letters, playdough letters</p><div style="display:flex;gap:8px;justify-content:center;margin-top:2px"><span style="font:700 60px/1 Fredoka;color:#fff;-webkit-text-stroke:3.5px #ef5350">A</span><span style="font:700 60px/1 Fredoka;color:#26a69a">a</span></div>`),
  bottom: [
    pn('Home Use Phrases:', '#1e88e5', `<div style="display:flex;gap:4px;align-items:flex-end"><div>${C.boy1({ size: 66, armR: 'up' })}</div><p style="margin-bottom:6px">&ldquo;I want this&rdquo;<br>&ldquo;Give me, please&rdquo;</p></div>`),
    pn('Activities:', '#fb8c00', `<p>Colour hunt, shape sorting, phonics flashcards, sound games</p><div style="display:flex;gap:5px;margin-top:4px"><span class="lt sm" style="--lc:#e53935">Hh</span><span class="lt sm" style="--lc:#1e88e5">Jj</span><span class="lt sm" style="--lc:#43a047">Kk</span></div>`),
    pn('Learning Outcomes:', '#8e24aa', `<p>Child names colours and shapes, and connects sounds with objects correctly</p><div style="text-align:right;margin-top:-4px">${cup}</div>`),
  ],
  botCols: '1fr 1.15fr 1fr',
}));

// W5-6
weeks.push(week({
  t1: 'Week 5&ndash;6:', t2: 'Full Alphabet + Digraphs Intro', col: '#5e35b1', dark: '#4527a0', theme: 'My Fun Sounds &amp; Animals',
  deco: at(L.rainbow(160), 'left:60px;top:76px') + at(L.rainbow(160), 'right:130px;top:76px;transform:scaleX(-1)'),
  kL: C.boy2({ size: 92, armL: 'up' }), kR: C.girl4({ size: 92, armR: 'up' }),
  vocab: `<ul><li>Animals: Fish, Duck, Rabbit, Frog</li></ul>${pics([['fish', 'Fish'], ['duck', 'Duck'], ['rabbit', 'Rabbit'], ['frog', 'Frog']], 40)}
    <ul class="push" style="margin-top:10px"><li>Describing: Big, Small, Nice</li></ul>
    <div style="display:flex;justify-content:space-around;margin-top:8px;align-items:flex-end">${[['Big', 74, '#e53935'], ['Small', 46, '#43a047'], ['Nice', 58, '#ec407a']].map(([w, s, c]) => `<div style="text-align:center">${bub(w, '#5e35b1')}<div style="margin-top:14px">${C.boy1({ size: s, armL: 'up', shirt: c })}</div></div>`).join('')}</div>`,
  dialogue: `${dlg([['Do you like fish?', 'Yes, I do.'], ['Can I play?', 'Yes, let&rsquo;s play.']], '#5e35b1')}
    <div style="margin:auto 0">${pics([['fish', ''], ['duck', '']], 80)}</div>
    ${duo(C.girl4({ size: 96, armR: 'hold' }), C.boy2({ size: 96, armL: 'hold' }), bub('I like fish!', '#5e35b1'), bub('Let&rsquo;s play!', '#5e35b1', true), 190, 40)}`,
  right: pn('Phonics:', '#5e35b1', `${tiles(['t', 'v', 'w', 'x', 'y', 'z'], '#5e35b1', 'sm')}<div style="height:8px"></div>${tiles(['sh', 'ch', 'th', 'ng', 'qu'], '#d81b60', 'sm')}<div class="push" style="display:flex;gap:6px;justify-content:center">${flash('sh', 'fish', '#d81b60')}${flash('ch', 'chair', '#1e88e5')}</div>`, { cls: 'fx' }) +
    pn('Social Skill:', '#5e35b1', `<p>Asking &amp; sharing politely</p><div style="display:flex;justify-content:center;gap:2px;margin-top:3px">${C.girl2({ size: 62, armR: 'hold' })}${C.boy3({ size: 62, armL: 'hold' })}</div>`),
  bottom: [
    pn('Home Use Phrases:', '#1e88e5', `<div style="display:flex;gap:4px;align-items:flex-end"><div>${C.girl1({ size: 66, armR: 'hold' })}</div><p style="margin-bottom:6px">&ldquo;I like this&rdquo;<br>&ldquo;Can I play?&rdquo;</p></div>`),
    pn('Activities:', '#fb8c00', `<p>Puppet play, phonics games, animal sound games, sound storytelling</p><div style="display:flex;gap:6px;margin-top:3px">${L.icon('duck', 48)}${L.icon('rabbit', 48)}</div>`),
    pn('Learning Outcomes:', '#8e24aa', `<p>Child uses polite English in play</p><div style="text-align:right">${cup}</div>`),
  ],
  botCols: '1fr 1.2fr .9fr',
}));

// W7-8
weeks.push(week({
  t1: 'Week 7&ndash;8:', t2: 'Blends &amp; Sound Combinations', col: '#1565c0', dark: '#0d47a1', theme: 'Action &amp; Play World',
  deco: at(L.icon('tree', 80), 'left:-14px;top:150px') + at(L.icon('tree', 80), 'right:-14px;top:150px'),
  kL: C.boy2({ size: 92, armL: 'up', armR: 'up' }), kR: C.girl2({ size: 92, armL: 'up', armR: 'up' }),
  vocab: `<ul><li>Actions: Jump, Run, Clap, Hop</li></ul>
    <div class="pics" style="margin-top:2px;gap:6px 14px">${[['Jump', C.boy1({ size: 66, armL: 'up', armR: 'up' })], ['Run', C.boy3({ size: 66, armL: 'hip', armR: 'up' })], ['Clap', C.girl3({ size: 66, armL: 'hold', armR: 'hold' })], ['Hop', C.girl2({ size: 66, armL: 'up', armR: 'hip' })]].map(([n, k]) => `<figure>${k}<figcaption>${n}</figcaption></figure>`).join('')}</div>
    <ul class="push" style="margin-top:10px"><li>Toys: Car, Teddy, Blocks</li></ul>${pics([['car', 'Car'], ['bear', 'Teddy'], ['blocks', 'Blocks']], 50)}`,
  dialogue: `${dlg([['Let&rsquo;s play together.', 'Yes, let&rsquo;s go!'], ['You are my friend.', 'You are my friend too.'], ['Can you jump?', 'Yes, I can.']], '#1565c0')}
    <div style="margin:auto 0">${pics([['ball', ''], ['car', '']], 72)}</div>
    ${duo(C.boy1({ size: 100, armR: 'up', shirt: '#fbc02d' }), C.boy3({ size: 100, armL: 'up', shirt: '#1e88e5' }), bub('Let&rsquo;s go!', '#1565c0'), bub('My friend!', '#1565c0', true), 190, 40)}`,
  right: pn('Phonics:', '#1565c0', `${tiles(['st', 'bl', 'gr', 'fr', 'pl'], '#1565c0', 'sm')}<div style="height:8px"></div>${tiles(['ck', 'ee', 'oo', 'all', 'ing'], '#e53935', 'sm')}<div class="push" style="display:flex;gap:6px;justify-content:center">${flash('st', 'starShape', '#1565c0')}${flash('bl', 'blocks', '#43a047')}</div>`, { cls: 'fx' }) +
    pn('Fine Motor:', '#1565c0', `<p>Tracing blends, bead threading</p><div style="display:flex;align-items:center;gap:6px"><span class="lt" style="--lc:#fb8c00;background:#ffe0b2">st</span>${L.icon('beads', 84)}</div>`),
  bottom: [
    pn('Home Use Phrases:', '#1e88e5', `<div style="display:flex;gap:4px;align-items:flex-end"><div>${C.boy2({ size: 66, armR: 'hold' })}</div><p style="margin-bottom:6px">&ldquo;I am playing&rdquo;<br>&ldquo;Look at this&rdquo;</p></div>`),
    pn('Activities:', '#fb8c00', `<p>Action games, bead building, sound matching</p><div style="display:flex;gap:5px;margin-top:5px"><span class="lt sm" style="--lc:#fb8c00;background:#ffe0b2">st</span><span class="lt sm" style="--lc:#43a047;background:#dcedc8">bl</span><span class="lt sm" style="--lc:#e53935;background:#ffcdd2">gr</span></div>`),
    pn('Learning Outcomes:', '#8e24aa', `<p>Child starts combining sounds into words</p><div style="text-align:right">${cup}</div>`),
  ],
  botCols: '1fr 1.1fr 1fr',
}));

// W9-10
weeks.push(week({
  t1: 'Week 9&ndash;10:', t2: 'Advanced Phonics &amp; Word Building', col: '#ef6c00', dark: '#e65100', theme: 'My Daily Life &amp; Food',
  deco: at(L.rainbow(200), 'left:150px;top:-8px'),
  kL: C.boy3({ size: 92, armL: 'up' }), kR: C.girl1({ size: 92, armR: 'up' }),
  vocab: `<ul><li>Fruits: Apple, Banana, Mango</li></ul>${pics([['apple', 'Apple'], ['banana', 'Banana'], ['mango', 'Mango']], 46)}
    <ul style="margin-top:6px"><li>Vegetables: Carrot, Tomato, Potato</li></ul>${pics([['carrot', 'Carrot'], ['tomato', 'Tomato'], ['potato', 'Potato']], 46)}
    <ul class="push" style="margin-top:6px"><li>Feelings: Happy, Sad, Tired</li></ul>${pics([['happy', 'Happy'], ['sad', 'Sad'], ['tired', 'Tired']], 40)}`,
  dialogue: `${dlg([['Are you hungry?', 'Yes, I am.'], ['What do you want?', 'I want a mango, please.'], ['Thank you!', 'You&rsquo;re welcome!']], '#ef6c00')}
    <div style="margin:auto 0">${pics([['mango', ''], ['apple', '']], 66)}</div>
    ${duo(C.boy3({ size: 92, armR: 'hold' }), C.girl1({ size: 92, armL: 'hold' }), bub('Thank you!', '#ef6c00'), bub('Welcome!', '#ef6c00', true), 190, 40)}`,
  right: pn('Phonics:', '#ef6c00', `${tiles(['a_e', 'i_e', 'o_e', 'u_e', 'ar'], '#ef6c00', 'sm')}<div style="height:8px"></div>${tiles(['br', 'cr', 'dr', 'tr', 'sm'], '#c62828', 'sm')}<div class="push" style="display:flex;gap:6px;justify-content:center">${flash('a_e', 'cake', '#ef6c00')}${flash('ar', 'car', '#c62828')}</div>`, { cls: 'fx' }) +
    pn('Social Skill:', '#ef6c00', `<p>Expressing needs &amp; feelings</p><div style="display:flex;justify-content:center;gap:0;margin-top:3px">${C.boy1({ size: 54 })}${C.girl2({ size: 54 })}${C.boy2({ size: 54 })}</div>`),
  bottom: [
    pn('Home Use Phrases:', '#1e88e5', `<div style="display:flex;gap:4px;align-items:flex-end"><div>${C.boy3({ size: 66, armR: 'hold' })}</div><p style="margin-bottom:6px">&ldquo;I am hungry&rdquo;<br>&ldquo;No, thank you&rdquo;</p></div>`),
    pn('Activities:', '#fb8c00', `<p>Food role-play, phonics games, feeling chart</p><div style="display:flex;gap:6px;margin-top:5px">${L.icon('happy', 42)}${L.icon('sad', 42)}${L.icon('tired', 42)}</div>`),
    pn('Learning Outcomes:', '#8e24aa', `<p>Child speaks short sentences confidently</p><div style="text-align:right">${cup}</div>`),
  ],
}));

// W11-12
weeks.push(week({
  t1: 'Week 11&ndash;12:', t2: 'Final Blends + Revision + Confidence', col: '#6a1b9a', dark: '#4a148c', theme: 'My School &amp; My World', mastery: true,
  deco: at(L.rainbow(200), 'left:150px;top:-8px'),
  kL: at(L.icon('school', 100), 'left:-10px;top:-8px') + C.boy1({ size: 70, armL: 'up' }) , kR: C.girl3({ size: 80, armR: 'up' }),
  vocab: `<ul><li>School: Bag, Book, Chair, Teacher</li></ul><div class="pics" style="gap:8px 22px">${[['bag', 'Bag'], ['book', 'Book'], ['chair', 'Chair']].map(([n, l]) => `<figure>${L.icon(n, 62)}<figcaption>${l}</figcaption></figure>`).join('')}<figure>${C.teacherH({ size: 62, armR: 'up' })}<figcaption>Teacher</figcaption></figure></div>
    <ul class="push" style="margin-top:10px"><li>Review: Colours, shapes, animals, fruits, vegetables, actions</li></ul>${pics([['circle', ''], ['elephant', ''], ['apple', ''], ['starShape', '']], 40)}`,
  dialogue: `${dlg([['Hello! What is your name?', 'My name is _.'], ['Can I help?', 'Thank you!'], ['How old are you?', 'I am _.']], '#6a1b9a')}
    <div style="margin:auto 0">${pics([['book', ''], ['bag', '']], 72)}</div>
    ${duo(C.boy4({ size: 92, armR: 'hold' }), C.girl3({ size: 92, armL: 'hold' }), bub('Can I help?', '#6a1b9a'), bub('Thank you!', '#6a1b9a', true), 190, 40)}`,
  right: pn('Phonics:', '#6a1b9a', `${tiles(['sn', 'sp', 'sw', 'tw', 'cl'], '#6a1b9a', 'sm')}<div class="push" style="display:flex;gap:6px;justify-content:center">${flash('sn', 'bear', '#6a1b9a')}${flash('cl', 'cloud', '#1e88e5')}</div>`, { cls: 'fx' }) +
    pn('Final Review:', '#6a1b9a', `<p>All 42 sounds, blends &amp; digraphs</p><div style="text-align:center">${L.icon('starShape', 54)}</div>`),
  bottom: [`<div class="pn" style="--pc:#6a1b9a;grid-column:1/-1;display:flex;gap:10px;align-items:center;padding:6px 12px">
      <div>${C.boy1({ size: 96, armR: 'point', armL: 'hold' })}</div>
      <div style="flex:1;text-align:center"><h4 style="font:700 20px/1.1 Fredoka;color:#6a1b9a;margin-bottom:4px">Final Project:</h4><div style="font:700 20px/1.1 Fredoka;color:#26323d;margin-bottom:8px">30-Sec &ldquo;Show &amp; Tell&rdquo;</div>
      <div style="font:800 16px/1.35 Nunito;color:#26323d">&ldquo;My name is _. I am _. I like _.&rdquo;</div></div>
      <div style="text-align:center">${L.icon('easel', 68)}</div>
      <div>${C.girl1({ size: 96, armR: 'hold', armL: 'up' })}</div></div>`],
  botCols: '1fr', botH: 138,
}));

// ---------- Methods page ----------
function methods() {
  const bg = `<div class="bg" style="background:linear-gradient(#8fd3f7,#e6f6fd 35%,#b8e07c 36%,#8cc84f)"></div>`;
  const deco = at(L.rainbow(580), 'left:30px;top:6px;opacity:.9') + at(L.icon('tree', 100), 'left:-10px;top:560px') + at(L.icon('tree', 110), 'right:-14px;top:540px') + at(L.cloudSvg(80), 'left:20px;top:40px') + at(L.cloudSvg(80), 'right:20px;top:60px') + flowers(10);
  const big = (color, title, text, ic) => `<div style="display:flex;align-items:center;gap:10px;background:#fff;border:3px solid ${color};border-radius:16px;padding:12px 16px 12px 12px;position:relative"><div style="flex:none;width:64px;height:64px;border-radius:50%;border:3px solid ${color};background:#fff;display:flex;align-items:center;justify-content:center;margin-left:-28px;box-shadow:0 2px 5px rgba(0,0,0,.15)">${ic}</div><div><div style="font:700 20px/1.1 Fredoka;color:${color}">${title}</div><div style="font:800 15px/1.25 Nunito;color:#26323d">${text}</div></div></div>`;
  const meth = (ic, col, t, s, k, extra = '') => `<div style="display:flex;align-items:center;gap:10px;background:#fff;border:2.5px solid ${col};border-radius:14px;padding:6px 10px 6px 8px;margin-bottom:7px"><div style="flex:none;width:46px;height:46px;border-radius:50%;background:${col};display:flex;align-items:center;justify-content:center">${ic}</div><div style="flex:1"><div style="font:700 17px/1.1 Fredoka;color:${col}">${t}</div><div style="font:700 13px/1.2 Nunito;color:#26323d">&rarr; ${s}${extra}</div></div><div>${k}</div></div>`;
  const wh = (n, s = 28) => L.icon(n, s);
  return page(`${bg}${deco}<div class="in" style="padding:48px 14px 12px 42px;gap:16px">
    ${big('#7b3fb0', 'Parent Update:', '1-minute progress video + phonics review', wh('phone', 40))}
    ${big('#43a047', 'Activities:', 'Storytelling, revision games, graduation song', wh('blocks', 40))}
    ${big('#fb8c00', 'Parent Win:', 'Child introduces themselves confidently', wh('trophy', 40))}
    <div style="margin:8px auto 0"><div style="background:#7b3fb0;color:#fff;font:700 24px/1 Fredoka;text-transform:uppercase;padding:9px 42px;border-radius:6px;box-shadow:0 4px 0 rgba(0,0,0,.2)">Teaching Methods</div></div>
    <div>
     ${meth(wh('speech', 30), '#d81b60', 'Songs &amp; Rhymes + Stories', 'Memory &amp; pronunciation', C.girl2({ size: 50, armR: 'up' }))}
     ${meth(`<span style="font:700 16px Fredoka;color:#1e88e5;background:#fff;border-radius:6px;padding:0 4px">Aa</span>`, '#1e88e5', 'Phonics Flashcards', 'Sound recognition', `<div style="width:50px;height:60px;border:3px solid #1e88e5;border-radius:8px;text-align:center;font:700 18px/1 Fredoka;color:#1e88e5;padding-top:2px">Aa${L.icon('apple', 30)}</div>`)}
     ${meth(wh('chat', 30), '#7b3fb0', 'Role-Play Dialogues', 'Speaking confidence', C.boy1({ size: 50, armL: 'up' }), ' <b style="color:#d81b60">(core method)</b>')}
     ${meth(wh('blocks', 30), '#43a047', 'Games', 'Active learning', C.girl3({ size: 50, armL: 'hold' }))}
     ${meth(wh('phone', 30), '#00897b', 'Weekly 1-Minute Video', 'Real-life practice', L.icon('phone', 48))}
    </div>
    <div style="margin:2px auto 0;background:linear-gradient(#b27a3d,#8d5d2c);border:3px solid #6d4620;border-radius:12px;padding:7px 28px;text-align:center;font:700 27px/1.1 Fredoka;box-shadow:0 4px 8px rgba(0,0,0,.25)"><span style="color:#ffcdd2">Learn</span> <span style="color:#fff">&middot;</span> <span style="color:#c5e1a5">Speak</span> <span style="color:#fff">&middot;</span> <span style="color:#90caf9">Shine</span><div style="background:#d81b60;color:#fff;font:700 16px/1 Fredoka;padding:5px 14px;border-radius:6px;margin:5px -16px -3px">Confident Today, Bright Tomorrow!</div></div>
   </div>`);
}

module.exports = () => [cover(), goals(), ...weeks, methods(), whyPage('park')];
